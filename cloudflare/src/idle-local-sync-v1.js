/*
 * Jeu local (Norman, 2026-10-19) : le moteur tourne dans la page ; le serveur ne fait plus que
 *  - FOURNIR au démarrage la ligne du joueur et les feuilles de catalogue (exporterPourMoteurLocalV1),
 *  - RECEVOIR la progression (recevoirDuMoteurLocalV1) pour les classements et « En direct » : ligne du joueur, événements du flux, gains d'EXP.
 * Règles : l'identité (ID, nom, rang, e-mails) reste celle du serveur ; un état plus ancien que celui du serveur n'écrase jamais un état plus récent
 * (comparaison sur « Dernière synchro », colonne 16, jamais sur l'horloge de l'appareil seule) ; les événements sont rattachés au compte de la session.
 */
import { runSorealIdleOperation } from "./idle-sqlite-runtime.js";
import { assurerFluxV1 } from "./idle-flux-v1.js";
import { assurerGainsV1 } from "./idle-gains-v1.js";
import { idleDevSlotForUserV1, idleDevUserForSlotV1 } from "./idle-dev-save-slots-v1.js";
import { lireTextesV1, estCleEnV1 } from "./idle-textes-v1.js";
import { invaliderTrajectoireV1 } from "./idle-runtime-etat.js";
import { ETAT_VERSION_COURANTE, etatVersionDeLigneV1 } from "./idle-migrations-v1.js";
import { MOTEUR_MINIMUM_V1 } from "./idle-moteur-construction-v1.js";

const sv = (v) => String(v == null ? "" : v).trim();
const COL_DERNIERE_SYNCHRO = 15;            // colonne 16 (base 0)
const COLS_DU_SERVEUR = [0, 1, 17, 18, 19]; // ID, Nom, Rang, e-mail principal, e-mail de connexion
/*
 * Anti-triche (Norman, 2026-10-19) : « personne ne va essayer de tricher ; si ça détecte de la triche, ce sera un souci de ton anti-triche ». Donc :
 *  - MODE OBSERVATION : une anomalie est NOTÉE (table idle_alertes_locales, lisible par l'administrateur seul) et la progression est TOUJOURS acceptée ;
 *    seul un envoi malformé est refusé ;
 *  - peu de règles, toutes sans faux positif possible dans un jeu honnête : l'horloge de l'appareil ne peut pas annoncer une date lointaine dans le futur
 *    (avancer l'horloge ferait gagner du temps hors ligne) ; un compteur qui ne redescend jamais (renaissances) ne redescend pas ; les boss vaincus ne
 *    redescendent que par une renaissance.
 * Le rejeu complet des actions (journal) viendra si ces notes montrent un jour un vrai besoin.
 */
const TOLERANCE_HORLOGE_MS = 15 * 60 * 1000;
const COL_BOSS_VAINCUS = 14;
const COL_RENAISSANCES = 24;
const MAX_ALERTES = 500;

export function analyserEnvoiLocalV1(avant, apres, maintenantMs) {
  const alertes = [];
  const recu = enMs(apres[COL_DERNIERE_SYNCHRO]);
  if (Number.isFinite(recu) && recu > maintenantMs + TOLERANCE_HORLOGE_MS) {
    alertes.push({ code: "horloge_avance", detail: "synchro annoncée " + Math.round((recu - maintenantMs) / 60000) + " min dans le futur" });
  }
  if (Array.isArray(avant) && avant.length > COL_RENAISSANCES) {
    const renAvant = Number(avant[COL_RENAISSANCES]) || 0;
    const renApres = Number(apres[COL_RENAISSANCES]) || 0;
    if (renApres < renAvant) alertes.push({ code: "renaissances_recul", detail: renAvant + " -> " + renApres });
    else if (renApres === renAvant && (Number(apres[COL_BOSS_VAINCUS]) || 0) < (Number(avant[COL_BOSS_VAINCUS]) || 0)) {
      alertes.push({ code: "boss_vaincus_recul", detail: (Number(avant[COL_BOSS_VAINCUS]) || 0) + " -> " + (Number(apres[COL_BOSS_VAINCUS]) || 0) });
    }
  }
  return alertes;
}

function noterAlertes(coord, email, alertes) {
  if (!alertes.length) return;
  coord.sql.exec("CREATE TABLE IF NOT EXISTS idle_alertes_locales(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, email TEXT NOT NULL, code TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '')");
  for (const a of alertes) coord.sql.exec("INSERT INTO idle_alertes_locales(at,email,code,detail) VALUES(?,?,?,?)", Date.now(), email, a.code, a.detail);
  coord.sql.exec("DELETE FROM idle_alertes_locales WHERE id <= (SELECT COALESCE(MAX(id),0) FROM idle_alertes_locales) - ?", MAX_ALERTES);
}

export function lireAlertesLocalesV1(coord) {
  try {
    return coord.sqlAll("SELECT at,email,code,detail FROM idle_alertes_locales ORDER BY id DESC LIMIT 100");
  } catch (_) { return []; }
}

/*
 * Instant de la DERNIÈRE PROGRESSION réellement reçue du joueur (Norman, 2026-11-03 : l'application Android hors ligne affichait la même date pour la partie du serveur et celle du téléphone).
 * « Dernière synchro » (colonne 16) ne convient pas : le serveur la réécrit à chaque export (la lecture de l'état la met à « maintenant »). Cette table n'est écrite que par un envoi
 * ACCEPTÉ d'un appareil, une action de jeu passée par le serveur ou une restauration ; l'export la renvoie (progressionAt) pour que l'appareil compare de vraies dates.
 */
function assurerProgression(coord) {
  coord.sql.exec("CREATE TABLE IF NOT EXISTS idle_local_progression(email TEXT PRIMARY KEY, at INTEGER NOT NULL)");
  /* Qui a écrit cette progression (colonne ajoutée le 2026-12-03 : un appareil ne doit pas confondre sa propre écriture avec celle d'un autre). */
  if (!coord.sqlAll("PRAGMA table_info(idle_local_progression)").some((c) => c.name === "appareil")) coord.sql.exec("ALTER TABLE idle_local_progression ADD COLUMN appareil TEXT NOT NULL DEFAULT ''");
}
function noterProgression(coord, email, at, appareil = "") {
  if (!email || !Number.isFinite(at)) return;
  assurerProgression(coord);
  coord.sql.exec("INSERT OR REPLACE INTO idle_local_progression(email,at,appareil) VALUES(?,?,?)", email, Math.round(at), sv(appareil).slice(0, 64));
}
function lireProgression(coord, email) {
  try {
    assurerProgression(coord);
    const r = coord.sqlAll("SELECT at,appareil FROM idle_local_progression WHERE email=?", email)[0];
    return r && Number.isFinite(Number(r.at)) ? { at: Number(r.at), appareil: sv(r.appareil) } : { at: 0, appareil: "" };
  } catch (_) { return { at: 0, appareil: "" }; }
}

/*
 * Un seul appareil joue la partie à la fois (changement d'appareil, deux onglets) : à l'export, l'appareil qui démarre REVENDIQUE la partie ; un envoi d'un autre appareil
 * qui avait démarré AVANT cette revendication est refusé (« conflit »), au lieu d'écraser la progression de l'appareil le plus récent. Ce n'est pas de l'anti-triche.
 */
function assurerAppareils(coord) {
  coord.sql.exec("CREATE TABLE IF NOT EXISTS idle_local_appareils(email TEXT PRIMARY KEY, appareil TEXT NOT NULL, vu INTEGER NOT NULL)");
}
function revendiquer(coord, email, appareil, now) {
  if (!appareil) return;
  assurerAppareils(coord);
  coord.sql.exec("INSERT OR REPLACE INTO idle_local_appareils(email,appareil,vu) VALUES(?,?,?)", email, appareil, now);
}

/*
 * SAUVEGARDES DE SÉCURITÉ (Norman, 2026-10-19 : « les sauvegardes des gens peuvent se perdre ; tu dois avoir un backup »). Le jeu se calcule sur l'appareil et le serveur reçoit la ligne du
 * joueur : une erreur (le nuke du 2026-10-19 a ramené une partie au boss 1) ne doit JAMAIS être définitive. Avant d'écraser la ligne d'un compte, le serveur en garde une COPIE :
 *  - « initiale » : la première fois qu'un compte passe au jeu local (état d'avant le local, intact) ;
 *  - « quotidienne » : une par jour, conservées 30 jours ;
 *  - « periodique » : au plus une tous les quarts d'heure, les 48 dernières (12 h) ;
 *  - « avant-anomalie » : toujours, quand l'anti-triche note une anomalie ; « avant-restauration » : avant toute restauration.
 * Restauration par l'administrateur seul (restaurerSauvegardeLocaleV1) : la partie restaurée remplace la ligne ; les appareils en cours de jeu reçoivent « Partie reprise ailleurs ».
 */
const SAUVEGARDE_INTERVALLE_MS = 15 * 60 * 1000;
const SAUVEGARDE_RECENTES_MAX = 48;
const SAUVEGARDE_QUOTIDIENNES_MS = 30 * 24 * 3600 * 1000;

/*
 * CHOIX D'APPAREIL (Norman, 2026-10-30, application Android : « comme sur Steam ») : quand deux appareils ont chacun une partie propre, le joueur choisit laquelle garde ; l'autre est REMPLACÉE mais gardée 30 JOURS EXACTS en secours :
 *  - « avant-choix-appareil » : la partie du serveur, copiée juste avant d'être remplacée par celle de l'appareil choisie ;
 *  - « appareil-ecrase » : la partie de l'appareil, envoyée au serveur comme SAUVEGARDE SEULE (jamais appliquée) quand le joueur prend celle du serveur.
 * Ni la limite des 48 copies récentes ni la purge des quotidiennes ne les touchent ; elles ne partent qu'après 30 jours (purge à chaque nouvelle copie).
 * « liaison-ecrasee » (Norman, 2026-12-19) : la partie que le joueur n'a PAS gardée quand il lie son compte Google à une partie d'invité (idle-invite-v1.js), même durée de 30 jours.
 */
export const SAUVEGARDE_CHOIX_APPAREIL_MS = 30 * 24 * 3600 * 1000;
const MOTIFS_A_PART_SQL = "'quotidienne','initiale','avant-choix-appareil','appareil-ecrase','liaison-ecrasee','moteur-ancien'";

function assurerSauvegardes(coord) {
  coord.sql.exec("CREATE TABLE IF NOT EXISTS idle_sauvegardes_locales(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL, at INTEGER NOT NULL, motif TEXT NOT NULL, row_json TEXT NOT NULL)");
  coord.sql.exec("CREATE INDEX IF NOT EXISTS idx_idle_sauvegardes_locales_email ON idle_sauvegardes_locales(email,at)");
  /* Appareil à l'origine de la copie (colonne ajoutée plus tard : tables déjà créées complétées une fois). */
  const colonnes = coord.sqlAll("PRAGMA table_info(idle_sauvegardes_locales)");
  if (!colonnes.some((c) => c.name === "appareil")) coord.sql.exec("ALTER TABLE idle_sauvegardes_locales ADD COLUMN appareil TEXT NOT NULL DEFAULT ''");
}

function copier(coord, email, rowJson, motif, now, appareil = "") {
  assurerSauvegardes(coord);
  coord.sql.exec("INSERT INTO idle_sauvegardes_locales(email,at,motif,row_json,appareil) VALUES(?,?,?,?,?)", email, now, motif, rowJson, sv(appareil).slice(0, 64));
  coord.sql.exec("DELETE FROM idle_sauvegardes_locales WHERE email=? AND motif NOT IN (" + MOTIFS_A_PART_SQL + ") AND id NOT IN (SELECT id FROM idle_sauvegardes_locales WHERE email=? AND motif NOT IN (" + MOTIFS_A_PART_SQL + ") ORDER BY id DESC LIMIT ?)", email, email, SAUVEGARDE_RECENTES_MAX);
  coord.sql.exec("DELETE FROM idle_sauvegardes_locales WHERE email=? AND motif='quotidienne' AND at < ?", email, now - SAUVEGARDE_QUOTIDIENNES_MS);
  coord.sql.exec("DELETE FROM idle_sauvegardes_locales WHERE motif IN ('avant-choix-appareil','appareil-ecrase','liaison-ecrasee','moteur-ancien') AND at < ?", now - SAUVEGARDE_CHOIX_APPAREIL_MS);
}

/* Copie la ligne actuelle du serveur si le calendrier ci-dessus le demande (ou toujours, avec « motifForce »). */
export function sauvegarderSiBesoinLocalV1(coord, email, rowJson, now, motifForce = "", appareil = "") {
  if (!email || !rowJson) return false;
  assurerSauvegardes(coord);
  if (motifForce) { copier(coord, email, rowJson, motifForce, now, appareil); return true; }
  const derniere = coord.sqlAll("SELECT at FROM idle_sauvegardes_locales WHERE email=? ORDER BY at DESC LIMIT 1", email)[0];
  if (!derniere) { copier(coord, email, rowJson, "initiale", now); return true; }
  const debutJour = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
  const duJour = coord.sqlAll("SELECT 1 AS x FROM idle_sauvegardes_locales WHERE email=? AND motif='quotidienne' AND at>=? LIMIT 1", email, debutJour)[0];
  if (!duJour) { copier(coord, email, rowJson, "quotidienne", now); return true; }
  if (now - Number(derniere.at) >= SAUVEGARDE_INTERVALLE_MS) { copier(coord, email, rowJson, "periodique", now); return true; }
  return false;
}

function indexParEmail(coord, email) {
  const e = sv(email).toLowerCase();
  const r = coord.sqlAll("SELECT source_row FROM idle_players WHERE lower(email_primary)=? OR lower(email_login)=? LIMIT 1", e, e)[0];
  return r && Number(r.source_row) > 1 ? Number(r.source_row) : 0;
}

/*
 * Résumé d'Énigmes d'une ligne de joueur (administrateur : lecture seule des sauvegardes) : enregistrements `systems.scummvm.data.jeux` (unités vues, AP crédité, repère de courbe, bonus) et AP du joueur,
 * pour vérifier ce que le moteur a crédité (Norman, 2026-11-29 : AP de Saka sur la courbe à 348). Cherche la cellule qui porte l'état du jeu ; rien d'autre de la ligne n'est renvoyé.
 */
export function resumeScummvmLigneV1(cellules) {
  const lire = (o, profondeur) => {
    if (!o || typeof o !== "object" || profondeur > 4) return null;
    const sys = o.systems && typeof o.systems === "object" ? o.systems : null;
    const jeux = sys && sys.scummvm && sys.scummvm.data && sys.scummvm.data.jeux;
    if (jeux && typeof jeux === "object") return { jeux, ap: o.currencies && Number.isFinite(Number(o.currencies.ap)) ? Number(o.currencies.ap) : null };
    for (const k of Object.keys(o)) { const r = lire(o[k], profondeur + 1); if (r) return r; }
    return null;
  };
  for (const cellule of Array.isArray(cellules) ? cellules : []) {
    if (typeof cellule !== "string" || !cellule.includes('"scummvm"')) continue;
    let o = null;
    try { o = JSON.parse(cellule); } catch (_) { continue; }
    const r = lire(o, 0);
    if (r) return r;
  }
  return null;
}

export function listerSauvegardesLocalesV1(coord, email) {
  assurerSauvegardes(coord);
  return coord.sqlAll("SELECT id,at,motif,row_json,appareil FROM idle_sauvegardes_locales WHERE email=? ORDER BY at DESC LIMIT 200", sv(email).toLowerCase()).map((r, i) => {
    let c = [];
    try { c = JSON.parse(r.row_json); } catch (_) {}
    /* le résumé d'Énigmes relit toute la cellule d'état : seulement pour les 12 sauvegardes les plus récentes (coût borné) */
    return { id: Number(r.id), at: Number(r.at), motif: r.motif, appareil: sv(r.appareil), bossVaincus: Number(c[COL_BOSS_VAINCUS]) || 0, renaissances: Number(c[COL_RENAISSANCES]) || 0, derniereSynchro: c[COL_DERNIERE_SYNCHRO] || "", octets: r.row_json.length, scummvm: i < 12 ? resumeScummvmLigneV1(c) : null };
  });
}

/*
 * Temps de jeu ACTIF (classement) : seul le serveur le compte (battementSorealIdle) et l'écrit dans le « Stats JSON » de la ligne. La page envoie la valeur chargée à son démarrage : écrite telle quelle, elle
 * ramenait le compteur en arrière à chaque envoi (Norman, 2026-12-22 : « temps de jeu actif, le compteur est faux »). La plus grande des deux valeurs est gardée.
 */
function garderTempsActifV1(serveur, cells) {
  let srv = null, recu = null;
  try { srv = JSON.parse(serveur[37]); recu = JSON.parse(cells[37]); } catch (_) { return; }
  const connu = Number(srv && srv.tempsActifSec) || 0;
  if (!recu || connu <= (Number(recu.tempsActifSec) || 0)) return;
  recu.tempsActifSec = connu;
  cells[37] = JSON.stringify(recu);
}

export function restaurerSauvegardeLocaleV1(coord, email, id) {
  invaliderTrajectoireV1();
  const mail = sv(email).toLowerCase();
  assurerSauvegardes(coord);
  const copie = coord.sqlAll("SELECT row_json FROM idle_sauvegardes_locales WHERE email=? AND id=?", mail, Number(id))[0];
  if (!copie) return { ok: false, error: "IDLE_SAUVEGARDE_INTROUVABLE" };
  const index = indexParEmail(coord, mail);
  if (!index) return { ok: false, error: "IDLE_LIGNE_JOUEUR_INTROUVABLE" };
  const actuelle = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index)[0];
  const maintenant = Date.now();
  if (!actuelle) return { ok: false, error: "IDLE_LIGNE_JOUEUR_INTROUVABLE" };
  copier(coord, mail, actuelle.row_json, "avant-restauration", maintenant);
  let serveur = [];
  try { serveur = JSON.parse(actuelle.row_json); } catch (_) {}
  const cells = JSON.parse(copie.row_json);
  for (const c of COLS_DU_SERVEUR) cells[c] = serveur[c];
  garderTempsActifV1(serveur, cells);
  cells[COL_DERNIERE_SYNCHRO] = new Date(maintenant).toISOString();
  coord.sql.exec("UPDATE idle_catalog SET row_json=?,updated_at=? WHERE sheet_name='JOUEURS' AND row_index=?", JSON.stringify(cells), maintenant, index);
  noterProgression(coord, mail, maintenant, "__restauration__");
  revendiquer(coord, mail, "__restauration__", maintenant);   // tout appareil en cours de jeu reçoit « partie reprise ailleurs »
  return { ok: true, index, restauree: Number(id) };
}

/*
 * INTERRUPTEUR GÉNÉRAL du jeu local (Norman, 2026-10-19 : le jeu local est actif pour TOUS les joueurs, avec toutes les précautions). L'administrateur peut le COUPER sans redéployer
 * (POST /api/v1/local/interrupteur {actif:false}) : l'export refuse alors (« IDLE_LOCAL_DESACTIVE »), la page retombe sur le mode serveur au prochain chargement ; les parties
 * déjà poussées restent intactes. Rallumé par {actif:true}.
 */
function assurerReglages(coord) {
  coord.sql.exec("CREATE TABLE IF NOT EXISTS idle_local_reglages(cle TEXT PRIMARY KEY, valeur TEXT NOT NULL)");
}
export function localActifV1(coord) {
  assurerReglages(coord);
  const r = coord.sqlAll("SELECT valeur FROM idle_local_reglages WHERE cle='actif'")[0];
  return !(r && r.valeur === "0");
}
export function definirLocalActifV1(coord, actif) {
  assurerReglages(coord);
  coord.sql.exec("INSERT OR REPLACE INTO idle_local_reglages(cle,valeur) VALUES('actif',?)", actif ? "1" : "0");
  return { ok: true, actif: Boolean(actif) };
}

/*
 * Appareil resté en MODE SERVEUR (onglet ouvert avant la mise à jour, navigateur sans Worker) : ses actions modifient la ligne du joueur sur le serveur. Pour qu'un appareil en jeu
 * local ne l'écrase jamais avec un état plus ancien, toute action de jeu passée par le serveur REVENDIQUE la partie (« __serveur__ ») : l'appareil local reçoit alors « partie reprise
 * ailleurs » à son prochain envoi et se recharge sur l'état du serveur. Les simples lectures (état, synchro) ne revendiquent rien.
 */
export const OPERATIONS_DE_JEU_V1 = new Set([
  "agirProgressionSorealIdle", "definirAllocationsEntrainementSorealIdle", "definirAutoBossSuivantSorealIdle", "definirCombatBossSorealIdle",
  "renaitreSorealIdle", "sauvegarderDispositionInventaireSorealIdle", "selectionnerBossSorealIdle", "definirClassementVisibleSorealIdle", "nukerBossSorealIdle", "demarrerPartieSorealIdle",
  /* Ajoutées (vague 0) : elles écrivent la ligne du joueur et sont locales (LOCALES, moteur-local-v1.js) ; ici seulement pour un appareil resté en mode serveur : sans effet sur le mode local. */
  "marquerVusSorealIdle", "definirOrdreMenusSorealIdle", "enregistrerClicsSorealIdle",
]);
export function noterActionServeurV1(coord, user, operation) {
  if (!OPERATIONS_DE_JEU_V1.has(operation)) return false;
  const mail = emailsDe(effectif(user))[0] || "";
  if (!mail) return false;
  revendiquer(coord, mail, "__serveur__", Date.now());
  noterProgression(coord, mail, Date.now(), "__serveur__");
  return true;
}

const MAX_FLUX = 200;
const MAX_GAINS = 100;

/* « Dernière synchro » est une date ISO (ou des millisecondes) : toujours comparée en millisecondes. */
function enMs(v) {
  const n = Number(v);
  return Number.isFinite(n) && sv(v) !== "" ? n : Date.parse(sv(v));
}

function emailsDe(user) {
  const l = [user && user.email, user && user.emailConnexion].concat((user && user.emails) || []);
  return Array.from(new Set(l.map((e) => sv(e).toLowerCase()).filter(Boolean)));
}

/* Parties B et C (essai) : sa ligne est stockée sous l'adresse alias, comme le fait le moteur (trouverLigneJoueurSorealIdle_). */
function effectif(user) {
  const slot = idleDevSlotForUserV1(user);
  return slot !== "a" ? idleDevUserForSlotV1(user, slot) : user;
}

function indexLigneJoueur(coord, user) {
  for (const e of emailsDe(effectif(user))) {
    const r = coord.sqlAll("SELECT source_row FROM idle_players WHERE lower(email_primary)=? OR lower(email_login)=? LIMIT 1", e, e)[0];
    if (r && Number(r.source_row) > 1) return Number(r.source_row);
  }
  return 0;
}

/*
 * Textes modifiés par l'administrateur (chroniques et noms de boss, popups : table idle_textes du serveur) pour le moteur LOCAL (Norman, 2026-10-20 : « j'ai créé une voix pour le boss 99 et c'est toujours l'ancienne qui est lue »).
 * Sans eux le moteur local lisait le texte d'origine du catalogue, donc l'empreinte de l'ANCIENNE voix. Les champs réservés à l'administrateur (voixTextes, voixFaites) ne partent jamais.
 * Forme : [[cle, json, maj]] ; remplace TOUTE la table du moteur local (une suppression côté serveur disparaît aussi).
 */
export function textesPourMoteurLocalV1(coord, langue) {
  try {
    /* Langue du joueur (Norman, 2026-11-02) : en anglais SEULES les surcharges « :en » partent, en français seulement les autres ; une langue ne fuit jamais dans l'appareil de l'autre. */
    const en = langue === "en";
    return lireTextesV1(coord.sqlMoteur).filter((t) => estCleEnV1(t.cle) === en).map((t) => [t.cle, JSON.stringify(t.supprime ? { supprime: true, champs: {}, parle: {}, voix: [] } : { champs: t.champs, parle: t.parle, voix: t.voix }), Number(t.maj) || 0]);
  } catch (_e) {
    return [];
  }
}

export function exporterPourMoteurLocalV1(coord, sessionToken, appareil = "", lectureSeule = false, langue = "fr") {
  const s = coord.standaloneSessionV1(sessionToken);
  if (!s.ok) return { ok: false, error: s.error };
  if (!localActifV1(coord)) return { ok: false, error: "IDLE_LOCAL_DESACTIVE" };
  /* « Dernière synchro » AVANT la lecture ci-dessous (qui la met à « maintenant ») : repli de progressionAt pour un compte qui n'a encore rien envoyé depuis cette version. */
  let synchroAvant = "";
  /* [renaissances, boss vaincus, temps de jeu] AVANT cette lecture, qui ajoute le temps hors ligne : c'est avec eux que la page départage sa copie (Norman, 2026-12-07). */
  let progressionAvant = null;
  try {
    const i0 = indexLigneJoueur(coord, s.user);
    const l0 = i0 ? coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", i0)[0] : null;
    if (l0) {
      const c0 = JSON.parse(l0.row_json);
      synchroAvant = c0[COL_DERNIERE_SYNCHRO];
      let temps = 0;
      try { temps = Number(JSON.parse(c0[COL_STATS_JSON]).metaNgu.records.playSeconds) || 0; } catch (_e) { temps = 0; }
      progressionAvant = [Number(c0[24]) || 0, Number(c0[14]) || 0, temps];
    }
  } catch (_) { synchroAvant = ""; }
  /* Crée la ligne du joueur si c'est sa première visite, puis la lit. */
  const premiereLecture = runSorealIdleOperation(coord.sqlMoteur, "obtenirEtatSorealIdle", [sessionToken], s.user);
  /* Préférences du compte : envoyées AVEC l'export pour que la page décide de son rechargement (règle n°6) AVANT de démarrer le moteur, et non après (le démarrage complet était perdu : « le chargement ne se termine pas, puis un 2e chargement démarre »). */
  const uiPrefsCompte = { nom: sv(premiereLecture && premiereLecture.joueur && premiereLecture.joueur.nom), prefs: (premiereLecture && premiereLecture.joueur && premiereLecture.joueur.systemes && premiereLecture.joueur.systemes.uiPrefs) || {} };
  const index = indexLigneJoueur(coord, s.user);
  if (!index) return { ok: false, error: "IDLE_LIGNE_JOUEUR_INTROUVABLE" };
  const entete = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=1")[0];
  const ligne = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index)[0];
  if (!ligne) return { ok: false, error: "IDLE_LIGNE_JOUEUR_INTROUVABLE" };
  if (!lectureSeule) sauvegarderSiBesoinLocalV1(coord, emailsDe(effectif(s.user))[0] || "", ligne.row_json, Date.now());
  /* JAMAIS la feuille CLASSEMENT : c'est le registre des joueurs (adresse e-mail, nom, dernière vue de chacun). Elle était envoyée à tous les joueurs avec le catalogue (2026-10-28 : 21 adresses visibles dans la réponse et gardées dans l'appareil). Le classement reste au serveur (règle n°7). */
  const feuilles = coord.sqlAll("SELECT sheet_name,row_index,row_json FROM idle_catalog WHERE sheet_name NOT IN ('JOUEURS','CLASSEMENT') ORDER BY sheet_name,row_index")
    .map((r) => [r.sheet_name, Number(r.row_index), r.row_json]);
  const profils = emailsDe(effectif(s.user)).map((e) => coord.sqlAll("SELECT email,pseudo,pseudo_key,externe,google_name,prenom,first_seen,updated_at FROM idle_profiles WHERE email=?", e)[0]).filter(Boolean);
  const maintenant = Date.now();
  /* Lecture seule (restauration dans l'application Android hors ligne, 2026-10-30) : la partie du serveur est COPIÉE, jamais revendiquée par cet appareil ni écrasée. */
  if (!lectureSeule) revendiquer(coord, emailsDe(effectif(s.user))[0] || "", sv(appareil).slice(0, 64), maintenant);
  const mailProg = emailsDe(effectif(s.user))[0] || "";
  const notee = lireProgression(coord, mailProg);
  const noteeAt = notee.at;
  const avantMs = enMs(synchroAvant);
  const progressionAt = noteeAt > 0 ? noteeAt : (Number.isFinite(avantMs) && avantMs > 0 ? Math.min(avantMs, maintenant) : 0);
  return { ok: true, etatVersion: ETAT_VERSION_COURANTE, user: s.user, uiPrefsCompte, serveurAt: maintenant, progressionAt, progressionAppareil: notee.appareil, progressionAvant, textes: textesPourMoteurLocalV1(coord, langue), joueurs: { entete: entete ? entete.row_json : "[]", index, ligne: ligne.row_json }, feuilles, profils };
}

/* Records retirés par l'administrateur (table idle_records_retires) : un envoi qui porte encore EXACTEMENT la valeur retirée la voit remise à zéro (l'appareil la garde jusqu'à son prochain démarrage). */
const COL_STATS_JSON = 37;
export function appliquerRecordsRetiresV1(coord, email, cells) {
  let lignes = [];
  try { lignes = coord.sqlAll("SELECT valeur FROM idle_records_retires WHERE email=? AND code='combatLong'", email); } catch (_e) { return false; }
  if (!lignes.length || typeof cells[COL_STATS_JSON] !== "string") return false;
  let st = null;
  try { st = JSON.parse(cells[COL_STATS_JSON]); } catch (_e) { return false; }
  if (!st || typeof st !== "object") return false;
  const actuel = Number(st.combatBossPlusLongSec);
  if (!(actuel > 0) || !lignes.some((l) => Math.abs(Number(l.valeur) - actuel) < 1e-6)) return false;
  st.combatBossPlusLongSec = 0;
  st.combatBossPlusLongGagne = null;
  cells[COL_STATS_JSON] = JSON.stringify(st);
  return true;
}

/* Le « Stats JSON » (colonne 38) de la ligne reçue doit être une chaîne qui s'analyse en objet. */
function statsJsonLisibleV1(cells) {
  const v = cells[COL_STATS_JSON];
  if (typeof v !== "string" || v === "") return true;   /* absent : une ligne de service ou de test, pas une copie tronquée */
  try { const o = JSON.parse(v); return Boolean(o) && typeof o === "object" && !Array.isArray(o); } catch (_e) { return false; }
}

/*
 * Envoi d'un moteur trop ancien (idle-moteur-construction-v1.js) : jamais appliqué. Appelé par la route du serveur AVANT recevoirDuMoteurLocalV1 ; retourne null si l'envoi peut continuer.
 * « conflit » : les pages d'avant cette protection ne connaissent que lui ; elles s'arrêtent d'envoyer et affichent leur écran « Recharger », au lieu d'échouer sans un mot.
 * La partie refusée est gardée 30 jours (« moteur-ancien », au plus une par jour) : ce qui a été joué hors ligne n'est pas perdu. Une « sauvegarde seule » n'est jamais appliquée : elle passe.
 */
export function refuserMoteurAncienV1(coord, p) {
  if (!p || p.sauvegardeSeule === true || Number(p.moteur) >= MOTEUR_MINIMUM_V1) return null;
  const maintenant = Date.now();
  const s = coord.standaloneSessionV1(p.sessionToken);
  if (!s.ok) return null;   /* la réception répond elle-même à une session refusée */
  const index = indexLigneJoueur(coord, s.user);
  const mail = emailsDe(effectif(s.user))[0] || "";
  if (index && mail && Array.isArray(p.cells) && p.cells.length >= 30 && p.cells.length <= 200 && statsJsonLisibleV1(p.cells) && JSON.stringify(p.cells).length <= 1500000) {
    assurerSauvegardes(coord);
    if (!coord.sqlAll("SELECT 1 AS x FROM idle_sauvegardes_locales WHERE email=? AND motif='moteur-ancien' AND at>=? LIMIT 1", mail, maintenant - 24 * 3600 * 1000)[0]) {
      const actuelle = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index)[0];
      let serveur = [];
      try { serveur = JSON.parse(actuelle.row_json); } catch (_) {}
      const copie = p.cells.slice();
      for (const c of COLS_DU_SERVEUR) copie[c] = serveur[c];
      copier(coord, mail, JSON.stringify(copie), "moteur-ancien", maintenant, p.appareil);
    }
  }
  return { ok: false, conflit: true, ecrit: false, error: "IDLE_MOTEUR_ANCIEN", serveurAt: maintenant };
}

export function recevoirDuMoteurLocalV1(coord, p) {
  invaliderTrajectoireV1(); /* la ligne du joueur est écrite de l'extérieur : la trajectoire des multiplicateurs mise de côté n'est plus fiable */
  const s = coord.standaloneSessionV1(p && p.sessionToken);
  if (!s.ok) return { ok: false, error: s.error };
  const index = indexLigneJoueur(coord, s.user);
  if (!index) return { ok: false, error: "IDLE_LIGNE_JOUEUR_INTROUVABLE" };
  const cells = Array.isArray(p.cells) ? p.cells : null;
  const appareil = sv(p.appareil).slice(0, 64);
  /* Sauvegarde SEULE : la partie d'un appareil que le joueur a choisi de remplacer par celle du serveur. Jamais appliquée, ne revendique rien, ne compte pas comme un envoi ; gardée 30 jours (« appareil-ecrase »). */
  if (p.sauvegardeSeule === true) {
    if (!cells || cells.length < 30) return { ok: false, error: "IDLE_LOCAL_LIGNE_INVALIDE" };
    const actu = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index)[0];
    let srv = [];
    try { srv = JSON.parse(actu.row_json); } catch (_) {}
    const copie = cells.slice();
    for (const c of COLS_DU_SERVEUR) copie[c] = srv[c];
    copier(coord, emailsDe(effectif(s.user))[0] || "", JSON.stringify(copie), "appareil-ecrase", Date.now(), appareil);
    return { ok: true, sauvegardeSeule: true, ecrit: false, serveurAt: Date.now() };
  }
  if (appareil) {
    assurerAppareils(coord);
    const mail = emailsDe(effectif(s.user))[0] || "";
    const propre = coord.sqlAll("SELECT appareil,vu FROM idle_local_appareils WHERE email=?", mail)[0];
    if (propre && propre.appareil !== appareil && (Number.isFinite(Number(p.depuis)) ? Number(p.depuis) : 0) < Number(propre.vu)) return { ok: false, conflit: true, error: "IDLE_PARTIE_REPRISE_AILLEURS" };
    if (!propre || propre.appareil !== appareil) revendiquer(coord, mail, appareil, Date.now());
  }
  if (!cells || cells.length < 30) return { ok: false, error: "IDLE_LOCAL_LIGNE_INVALIDE" };
  /* Audit 2026-11-14 : une ligne dont le « Stats JSON » est tronqué ou illisible (copie IndexedDB coupée par un quota, fermeture brutale) était écrite telle quelle ; le moteur lit alors {} et remet la progression à zéro sans erreur. Refusée : le serveur garde sa bonne ligne. */
  if (!statsJsonLisibleV1(cells)) return { ok: false, error: "IDLE_LOCAL_LIGNE_INVALIDE" };
  /* Audit 2026-11-14 : bornes de forme (une vraie ligne fait ~45 Ko ; le moteur relit TOUT le catalogue à chaque appel, une ligne énorme ralentirait tous les joueurs) : au plus 200 cellules et 1,5 Mo au total. */
  if (cells.length > 200 || JSON.stringify(cells).length > 1500000) return { ok: false, error: "IDLE_LOCAL_LIGNE_INVALIDE" };
  const actuelle = coord.sqlAll("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index)[0];
  let serveur = [];
  try { serveur = JSON.parse(actuelle.row_json); } catch (_) {}
  const maintenantSrv = Date.now();
  let recu = enMs(cells[COL_DERNIERE_SYNCHRO]);
  let connu = enMs(serveur[COL_DERNIERE_SYNCHRO]);
  const alertes = analyserEnvoiLocalV1(serveur, cells, maintenantSrv);
  noterAlertes(coord, emailsDe(effectif(s.user))[0] || "", alertes);
  /*
   * Date future (audit anti-rollback, Norman, 2026-10-21) : la « dernière synchro » sert de version. Une date annoncée dans le futur était enregistrée telle quelle ; tout envoi honnête suivant paraissait « plus ancien » et était refusé pour toujours (la partie ne se sauvegardait plus, et au
   * rechargement la copie de l'appareil, plus ancienne que cette date, était écartée : retour en arrière). L'anomalie reste NOTÉE (observation), mais la date enregistrée est ramenée à l'heure du serveur, et une ligne déjà marquée dans le futur n'en bloque plus l'écriture.
   */
  /* Audit 2026-11-14 : une date illisible rendait la comparaison de dates sautée (NaN) et l'écriture acceptée ; la date enregistrée devient celle du serveur, comme pour une date future. */
  if (!Number.isFinite(recu)) { recu = maintenantSrv; cells[COL_DERNIERE_SYNCHRO] = new Date(maintenantSrv).toISOString(); }
  if (Number.isFinite(recu) && recu > maintenantSrv + TOLERANCE_HORLOGE_MS) { recu = maintenantSrv; cells[COL_DERNIERE_SYNCHRO] = new Date(maintenantSrv).toISOString(); }
  if (Number.isFinite(connu) && connu > maintenantSrv + TOLERANCE_HORLOGE_MS) connu = maintenantSrv - TOLERANCE_HORLOGE_MS;
  /*
   * Version de sauvegarde (idle-migrations-v1.js) : un envoi NORMAL dont l'état porte une `etatVersion` plus ancienne que celle de la ligne du serveur vient d'un client plus ancien que la sauvegarde : il ne l'écrase jamais (même réponse que « le serveur en détient un
   * plus récent » : reçu, refusé, `ecrit:false`). Ne concerne ni un choix d'appareil ni un import par fichier (restaurer une vieille partie reste permis : le moteur la migre) ; un envoi SANS version (page d'avant le registre) n'est pas écarté.
   */
  const versionRecue = etatVersionDeLigneV1(cells), versionServeur = etatVersionDeLigneV1(serveur);
  const versionTropAncienne = p.choixAppareil !== true && p.importPartie !== true && versionRecue > 0 && versionServeur > 0 && versionRecue < versionServeur;
  /*
   * Garde anti-retour (Norman, 2026-11-12 : la partie de Sébastien est revenue de 228 à 225 renaissances, une vieille copie de l'appareil a écrasé celle du serveur, acceptée parce que sa date était plus récente).
   * Le nombre de renaissances ne redescend jamais dans un jeu honnête : un envoi normal qui en compte MOINS que la ligne du serveur est une vieille partie. Il n'est pas appliqué ; il est gardé 30 jours
   * (« appareil-ecrase », rien n'est perdu), et la page reçoit « Partie reprise ailleurs » : elle se recharge sur la partie du serveur. Ne concerne ni un choix d'appareil ni un import par fichier (voulus par le joueur).
   */
  if (p.choixAppareil !== true && p.importPartie !== true && alertes.some((a) => a.code === "renaissances_recul")) {
    const copie = cells.slice();
    for (const c of COLS_DU_SERVEUR) copie[c] = serveur[c];
    copier(coord, emailsDe(effectif(s.user))[0] || "", JSON.stringify(copie), "appareil-ecrase", maintenantSrv, appareil);
    return { ok: false, conflit: true, error: "IDLE_PARTIE_REPRISE_AILLEURS", renaissancesRecul: true, serveurAt: maintenantSrv };
  }
  let ecrit = false;
  let progressionAt = 0;
  /* Choix d'appareil : le joueur a décidé que la partie de cet appareil REMPLACE celle du serveur, même si la date de la sienne est plus ancienne ; l'ancienne est gardée 30 jours (« avant-choix-appareil »). */
  const choix = p.choixAppareil === true;
  if (!versionTropAncienne && (choix || !(Number.isFinite(connu) && Number.isFinite(recu) && recu < connu))) {
    /* Copie de sécurité de la ligne actuelle AVANT de l'écraser (toujours, si l'anti-triche a noté une anomalie). */
    sauvegarderSiBesoinLocalV1(coord, emailsDe(effectif(s.user))[0] || "", actuelle.row_json, Date.now(), choix ? "avant-choix-appareil" : p.importPartie === true ? "avant-import" : (alertes.length ? "avant-anomalie" : ""), appareil);
    const fusion = cells.slice();
    for (const c of COLS_DU_SERVEUR) fusion[c] = serveur[c];
    garderTempsActifV1(serveur, fusion);
    appliquerRecordsRetiresV1(coord, emailsDe(effectif(s.user))[0] || "", fusion);
    coord.sql.exec("UPDATE idle_catalog SET row_json=?,updated_at=? WHERE sheet_name='JOUEURS' AND row_index=?", JSON.stringify(fusion), Date.now(), index);
    ecrit = true;
    progressionAt = Math.round(Number.isFinite(recu) ? Math.min(recu, maintenantSrv) : maintenantSrv);
    noterProgression(coord, emailsDe(effectif(s.user))[0] || "", progressionAt, appareil);
  }
  const cle = emailsDe(effectif(s.user))[0] || "";
  const nom = sv(s.user.prenom || "Joueur").slice(0, 80);
  assurerFluxV1(coord.sql);
  assurerGainsV1(coord.sql);
  let flux = 0;
  /* Nombre d'événements réellement pris (limites MAX_FLUX / MAX_GAINS) : la page n'acquitte que ceux-là, le reste repart à l'envoi suivant (audit anti-rollback, 2026-10-21). */
  const fluxPris = (Array.isArray(p.flux) ? p.flux : []).slice(0, MAX_FLUX);
  const gainsPris = (Array.isArray(p.gains) ? p.gains : []).slice(0, MAX_GAINS);
  const maintenantFlux = Date.now();
  for (const e of fluxPris) {
    if (!e || typeof e.type !== "string") continue;
    const at = Math.min(Number(e.at) || maintenantFlux, maintenantFlux + TOLERANCE_HORLOGE_MS), type = e.type.slice(0, 40), donnees = sv(e.donnees).slice(0, 4000) || "{}";
    /* Renvoi après une réponse perdue : un événement déjà reçu n'est pas enregistré deux fois. */
    if (coord.sqlAll("SELECT 1 AS x FROM idle_flux WHERE at=? AND email=? AND type=? AND donnees=? LIMIT 1", at, cle, type, donnees).length) continue;
    coord.sql.exec("INSERT INTO idle_flux(at,email,nom,type,donnees) VALUES(?,?,?,?,?)", at, cle, nom, type, donnees);
    flux += 1;
  }
  let gains = 0;
  for (const g of gainsPris) {
    if (!g) continue;
    const at = Number(g.at) || Date.now(), operation = sv(g.operation).slice(0, 120), avant = Number(g.avant) || 0, apres = Number(g.apres) || 0;
    if (coord.sqlAll("SELECT 1 AS x FROM idle_gains_exp WHERE at=? AND email=? AND operation=? AND avant=? AND apres=? LIMIT 1", at, cle, operation, avant, apres).length) continue;
    coord.sql.exec("INSERT INTO idle_gains_exp(at,email,nom,operation,avant,apres) VALUES(?,?,?,?,?,?)", at, cle, nom, operation, avant, apres);
    gains += 1;
  }
  return { ok: true, ecrit, progressionAt, etatVersion: ETAT_VERSION_COURANTE, etatPlusAncien: versionTropAncienne, flux, gains, fluxTraites: fluxPris.length, gainsTraites: gainsPris.length, alertes: alertes.length, serveurAt: Date.now() };
}
