/*
 * Fil d'actualité de SOREAL IDLE (Norman, 2026-10-01) : « une manière de voir ce que les gens font dans leur jeu : Mickaël vient de tuer
 * <boss>, Sébastien a débloqué le trophée <trophée>, Sylvain farme dans les égouts, Maxence a terrassé <titan>… pour rendre le jeu plus
 * vivant, et pouvoir voir ces informations dans tous les menus (texte défilant). »
 *
 * Les événements sont DÉDUITS de l'état du joueur à chacun de ses battements (toutes les ~20 s, voir battementSorealIdle) : on compare un
 * instantané (boss, trophées, titans, défis, Rebirths) avec le précédent. Aucune opération du jeu n'est modifiée, et seuls les joueurs
 * dont le jeu est ouvert produisent des événements. Le premier battement d'un joueur ne fait que mémoriser son état (jamais de rafale).
 *
 * Confidentialité : le nom affiché est le même qu'au classement/chat (jamais l'adresse e-mail) ; un joueur qui s'est retiré du classement
 * (stats.classementVisible === false) n'apparaît pas non plus dans le fil.
 * Anti-spoil (AGENTS.md règle n°2) : le serveur stocke le détail brut (n° de boss, nom du titan…) ; c'est le CLIENT qui ne l'affiche que si
 * le lecteur l'a déjà découvert (sinon « a vaincu un boss », « a débloqué un trophée »…), comme pour le chat.
 */
import { sqlRows } from "./core/sqlite-core.js";
import { idleDevEstEmailPartieTestV1 } from "./idle-dev-save-slots-v1.js";
import { idleNguTimeMachineGrossGoldPerSecond } from "./idle-ngu-progression.js";

export const IDLE_FLUX_MAX_LIGNES_V1 = 400;
export const IDLE_FLUX_DUREE_MAX_MS_V1 = 48 * 3600 * 1000;
export const IDLE_FLUX_LIMITE_LECTURE_V1 = 40;
/* Un joueur qui change de zone de farm n'est annoncé qu'une fois toutes les 3 minutes au plus. */
export const IDLE_FLUX_DELAI_FARM_MS_V1 = 3 * 60 * 1000;
/* Jamais plus de ce nombre d'événements par battement et par joueur (un gros rattrapage ne doit pas inonder le fil). */
export const IDLE_FLUX_MAX_PAR_BATTEMENT_V1 = 6;
/*
 * « En direct » = ce qui se passe maintenant (Norman, 2026-10-02 : « je joue, Dylan J. joue aussi… aucun message de rattrapage »). Un événement n'est
 * publié que si le joueur était déjà en jeu au battement précédent (moins de 90 s, comme la présence « en ligne ») : au retour d'une absence
 * (onglet fermé, jeu en arrière-plan, téléphone verrouillé), ce qu'il a accompli entre-temps est mémorisé SANS être annoncé. Et un lecteur ne reçoit
 * que des événements de moins de 90 s : jamais ceux qui ont eu lieu avant son arrivée ou pendant son absence.
 */
export const IDLE_FLUX_FRAICHEUR_MS_V1 = 90 * 1000;
/* Un joueur n'est annoncé « connecté » qu'une fois toutes les 5 minutes au plus (un onglet qui se reconnecte en boucle ne doit pas inonder le bandeau). */
export const IDLE_FLUX_DELAI_CONNEXION_MS_V1 = 5 * 60 * 1000;
/* Boss en cours de combat : un boss n'est annoncé qu'une fois toutes les 3 minutes. Plus aucune annonce de « menu visité » (Norman, 2026-10-31 : En direct ne rapporte que des ACTIONS, jamais le menu où se trouve le joueur). */
export const IDLE_FLUX_DELAI_BOSS_MS_V1 = 3 * 60 * 1000;
/* Boosts versés dans une pièce : une annonce par minute au plus. */
export const IDLE_FLUX_DELAI_BOOST_MS_V1 = 60 * 1000;
/* Cube de l'infini nourri (Norman, 2026-12-12 : « diminue les notifications en direct ») : une annonce toutes les 10 minutes au plus, à part de celle des pièces. */
export const IDLE_FLUX_DELAI_CUBE_MS_V1 = 10 * 60 * 1000;
/* Magie placée dans un rituel : une annonce par minute au plus (réglages en rafale, « tout allouer »). */
export const IDLE_FLUX_DELAI_RITUEL_MS_V1 = 60 * 1000;
/* Énergie ou Magie ajoutée à la Machine temporelle (Norman, 2026-11-08) : une annonce par minute au plus, avec l'Or par seconde qu'elle produit. */
export const IDLE_FLUX_DELAI_TM_OR_MS_V1 = 60 * 1000;
/* Énigmes, Day of the Tentacle (Norman, 2026-11-24 : « des phrases dans En direct quand des joueurs gagnent de l'AP dans DOTT, et de temps en temps le total déjà récupéré, seulement pour celui qui joue ») :
   une annonce de gain au plus toutes les 90 s (le gain annoncé cumule ce qui est arrivé entre-temps) ; le total n'est dit que si le joueur a gagné de l'AP dans DOTT depuis moins de 5 minutes (il joue), au plus toutes les 15 minutes. */
export const IDLE_FLUX_DELAI_DOTT_MS_V1 = 90 * 1000;
export const IDLE_FLUX_DOTT_JEU_MS_V1 = 5 * 60 * 1000;
export const IDLE_FLUX_DELAI_DOTT_TOTAL_MS_V1 = 15 * 60 * 1000;

/* audit 2026-10-13 : le schéma n'est créé qu'une fois par connexion SQL (avant : des instructions DDL à chaque battement et à chaque synchro) */
const __fluxPretV1 = new WeakSet();
export function assurerFluxV1(sql) {
  if (sql && typeof sql === "object" && __fluxPretV1.has(sql)) return;
  sql.exec("CREATE TABLE IF NOT EXISTS idle_flux(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, email TEXT NOT NULL, nom TEXT NOT NULL, type TEXT NOT NULL, donnees TEXT NOT NULL DEFAULT '{}')");
  sql.exec("CREATE TABLE IF NOT EXISTS idle_flux_etat(email TEXT PRIMARY KEY, etat TEXT NOT NULL, maj INTEGER NOT NULL)");
  if (sql && typeof sql === "object") __fluxPretV1.add(sql);
}

import { nombreV1 } from "./idle-outils-v1.js";   /* outil commun (identique à l'ancienne définition locale) */
const N = nombreV1;
const nom_ = (f, x) => { try { return String((typeof f === "function" ? f(x) : "") || "").slice(0, 80); } catch (_e) { return ""; } };

/*
 * Instantané des jalons d'un joueur, lu dans sa ligne (record de boss + stats.metaNgu). Tout est réduit à des identifiants et des compteurs.
 */
export function instantaneJoueurV1({ bossVaincus = 0, stats = null } = {}) {
  const m = stats && typeof stats === "object" && stats.metaNgu && typeof stats.metaNgu === "object" ? stats.metaNgu : {};
  const succes = Object.keys((m.systems && m.systems.achievements && m.systems.achievements.data && m.systems.achievements.data.unlocked) || {}).sort();
  const titans = {};
  const brutsTitans = (m.adventure && m.adventure.titans) || {};
  for (const [id, t] of Object.entries(brutsTitans)) {
    /* Les tués par Auto-Kill (t.autoKills) ne comptent pas : « En direct » ne montre que ce que le joueur fait lui-même. */
    const k = Math.max(0, Math.floor(N(t && t.kills, 0)) - Math.floor(N(t && t.autoKills, 0)));
    if (k > 0) titans[id] = k;
  }
  const defis = {};
  const ch = m.challenge || {};
  for (const [id, n] of Object.entries(ch.completions || {})) if (N(n) > 0) defis["normal:" + id] = Math.floor(N(n));
  for (const tier of ["difficile", "extreme"]) {
    for (const [id, n] of Object.entries((ch.completionsTier && ch.completionsTier[tier]) || {})) if (N(n) > 0) defis[tier + ":" + id] = Math.floor(N(n));
  }
  /* Défi en cours (Norman, 2026-10-02 : « annoncer quand quelqu'un lance un défi ») et sets d'équipement complétés (« quand il complète un set »). */
  const defiActif = String((m.challenge && m.challenge.active) || "");
  const sets = Object.keys((m.adventure && m.adventure.completedSets) || {}).filter((id) => m.adventure.completedSets[id]).sort();
  /* Achats en boutique (Norman, 2026-10-02 : « voir quand quelqu'un effectue un achat dans 1 des boutiques ») : un compteur par boutique (EXP Shop, Boutique AP), jamais le détail. */
  const somme = (o) => Object.values(o && typeof o === "object" ? o : {}).reduce((t, v) => t + Math.max(0, Math.floor(N(v, 0))), 0);
  /* Un compteur PAR ARTICLE (id -> nombre acheté) : l'événement dit ce qui a été acheté (Norman, 2026-10-03 : « on voit l'achat des autres joueurs, oublie le sans spoil »). */
  const parArticle = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).map(([id, v]) => [id, Math.max(0, Math.floor(N(v, 0)))]).filter(([, v]) => v > 0));
  const achats = { exp: parArticle(m.bonuses && m.bonuses.expShop), sellout: parArticle(m.selloutShop && m.selloutShop.purchases) };
  /* Récompense de connexion (Norman, 2026-10-03 : « quand quelqu'un récupère sa récompense journalière, ça doit apparaître dans En Direct »). Seuls les clics de récupération comptent (l'octroi de lancement n'incrémente pas totalReclames). */
  const cal = (m.records && m.records.loginCalendar) || {};
  const calendrier = { reclames: Math.max(0, Math.floor(N(cal.totalReclames, 0))), ap: Math.max(0, Math.floor(N(cal.totalAp, 0))), serie: Math.max(0, Math.floor(/^\d{4}-\d{2}-\d{2}$/.test(String(cal.dernierJour || "")) ? Number(String(cal.dernierJour).slice(8, 10)) : N(cal.serie, 0))) };
  /* Fuites et défaites contre un boss (Norman, 2026-10-04 : « écrire quand un joueur prend la fuite ou qu'il perd contre un boss ») : compteurs tenus par le moteur de combat, jamais le détail. */
  const bossFuites = Math.max(0, Math.floor(N(stats && stats.fluxBossFuites, 0)));
  const bossDefaites = Math.max(0, Math.floor(N(stats && stats.fluxBossDefaites, 0)));
  const bossDernier = Math.max(0, Math.floor(N(stats && stats.fluxBossDernier, 0)));
  /* Essais (clics sur Fight) par boss, tenus par le moteur de combat : numéro de boss -> nombre d'essais (au plus six boss). */
  const bossEssais = {};
  if (stats && stats.fluxEssais && typeof stats.fluxEssais === "object" && !Array.isArray(stats.fluxEssais)) {
    for (const [cle, v] of Object.entries(stats.fluxEssais).slice(0, 12)) { const n = Math.floor(N(cle, 0)), e = Math.floor(N(v, 0)); if (n > 0 && e > 0) bossEssais[n] = Math.min(9999, e); }
  }
  /* Sorts de Blood Magic lancés (records.bloodSpellsCast / bloodSpellLast) et cinématiques vues (stats.fluxHistoires, tenu par marquerVusSorealIdle) : compteurs seuls. */
  const sorts = Math.max(0, Math.floor(N(m.records && m.records.bloodSpellsCast, 0)));
  const sortDernier = Math.max(0, Math.floor(N(m.records && m.records.bloodSpellLast, 0)));
  const histoires = Math.max(0, Math.floor(N(stats && stats.fluxHistoires, 0)));
  /* Magie placée dans chaque rituel de Blood Magic (Norman, 2026-10-16 : « s'ils placent de la magie dans les rituels, ça doit écrire une phrase en rapport ») : identifiant -> magie placée (entier), seulement > 0. */
  const rituels = {};
  for (const [id, r] of Object.entries((m.systems && m.systems.bloodMagic && m.systems.bloodMagic.data && m.systems.bloodMagic.data.rituals) || {})) {
    const mg = Math.floor(N(r && r.magic, 0));
    if (/^[A-Za-z0-9_]{1,30}$/.test(id) && mg > 0) rituels[id] = mg;
  }
  const tf = (m.adventure && m.adventure.titanFlux) || {};
  /* Boosts versés dans une pièce / dans le Cube de l'infini (Norman, 2026-10-09) : compteurs tenus par le moteur (adventure.boostFlux), jamais le détail. */
  const bf = (m.adventure && m.adventure.boostFlux) || {};
  const boostCube = Math.max(0, Math.floor(N(bf.cube, 0)));
  const boostPieces = Math.max(0, Math.floor(N(bf.piece, 0)));
  const boostDernier = String(bf.last || "").replace(/[^A-Za-z0-9_\-]/g, "").slice(0, 80);
  const idSur = (v) => String(v || "").replace(/[^A-Za-z0-9_:\-]/g, "").slice(0, 80);
  const transformations = Math.max(0, Math.floor(N(bf.transform, 0)));
  const transformDe = idSur(bf.transformDe);
  const transformVers = idSur(bf.transformVers);
  const nukes = Math.max(0, Math.floor(N(stats && stats.fluxNukes, 0)));
  const nukeDernier = Math.max(0, Math.floor(N(stats && stats.fluxNukeDernier, 0)));
  const titanCombats = Math.max(0, Math.floor(N(tf.starts, 0)));
  const titanPertes = Math.max(0, Math.floor(N(tf.losses, 0)));
  const titanFuites = Math.max(0, Math.floor(N(tf.flees, 0)));
  const titanDernier = String(tf.last || "");
  /*
   * Trou sans fond et roue quotidienne (Norman, 2026-10-04 : « quand on balance son or dans le trou, ça doit être inscrit dans En direct, ainsi que la récompense ; pareil pour la roue »). Le dernier jet est lu dans
   * l'historique du système (le plus récent d'abord) ; un jet nouveau = l'heure du dernier lancer a avancé (puits) ou le compteur de tours a augmenté (roue).
   */
  const puits = (m.systems && m.systems.moneyPit && m.systems.moneyPit.data) || {};
  const roue = (m.systems && m.systems.dailySpin && m.systems.dailySpin.data) || {};
  const recompenseSure = (r) => {
    const o = {};
    if (!r || typeof r !== "object") return o;
    for (const [k, v] of Object.entries(r)) {
      if (/^[A-Za-z0-9_]{1,30}$/.test(k) && Number.isFinite(+v)) o[k] = +v;
      else if (k === "items" && v && typeof v === "object") o.items = Math.max(0, Math.floor(Object.values(v).reduce((t, x) => t + (Number.isFinite(+x) ? +x : 0), 0)));
    }
    return o;
  };
  const dernierPuits = Array.isArray(puits.history) && puits.history[0] ? puits.history[0] : null;
  const dernierRoue = Array.isArray(roue.history) && roue.history[0] ? roue.history[0] : null;
  /*
   * Progrès des autres systèmes (Norman, 2026-10-25 : « dans En direct il y a plein de choses qu'on ne voit pas : jamais la Machine temporelle, Wandoos, NGU, les Mineurs d'or ; ITOPOD pourrait donner l'étage où sont les autres ; l'Entraînement avancé… ça doit être vivant ») :
   * niveaux et étages lus dans l'état du joueur (jamais le détail), comparés plus bas par PALIERS (trois par dizaine) pour ne pas écrire à chaque niveau.
   */
  const sys = (id) => (m.systems && m.systems[id] && m.systems[id].data) || {};
  const entier = (v) => Math.max(0, Math.floor(N(v, 0)));
  const tm = sys("timeMachine");
  const tmVitesse = entier(tm.speedLevel);
  const tmOr = entier(tm.goldLevel);
  /*
   * Actions dans la Machine temporelle (Norman, 2026-11-08 : « dans les messages en direct, combien d'or par seconde la machine temporelle produit chez un joueur quand il fait des actions dans le menu : 1,37 Qa par exemple ») : l'Énergie et la Magie placées
   * dans la machine (entiers) et l'Or brut par seconde qu'elle produit (le même chiffre que « Brut … /s » dans son menu), lus dans l'état du joueur ; jamais d'erreur ici si l'état est incomplet.
   */
  const tmSysteme = (m.systems && m.systems.timeMachine) || {};
  const tmAlloc = entier(tmSysteme.allocation && tmSysteme.allocation.energy) + entier(tmSysteme.allocation && tmSysteme.allocation.magic);
  let tmGps = 0;
  try { tmGps = tmSysteme.unlocked ? Math.max(0, Math.floor(N(idleNguTimeMachineGrossGoldPerSecond(m), 0))) : 0; } catch (_e) { tmGps = 0; }
  /*
   * Fruits d'Yggdrasil mangés / récoltés (Norman, 2026-11-14) : un compteur par fruit (records.fruitFlux, tenu par le moteur) ; un fruit seul est nommé, plusieurs fruits d'un coup font un message de groupe.
   * Autres menus (Norman, 2026-11-14 : « une raison de faire un message dans chaque menu, sans flooder ») : des totaux de niveaux ou de compteurs, comparés plus bas par PALIERS (trois par dizaine), jamais le détail.
   */
  const compteFruits = (o) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([id]) => /^[A-Za-z0-9_]{1,30}$/.test(id)).map(([id, v]) => [id, entier(v)]).filter(([, v]) => v > 0));
  const ff = (m.records && m.records.fruitFlux) || {};
  const fruitsMange = compteFruits(ff.eat), fruitsRecolte = compteFruits(ff.harvest);
  const sommeNiveaux = (o) => Object.values(o && typeof o === "object" ? o : {}).reduce((t, x) => t + entier(x && x.level), 0);
  const jalons = {
    augmentations: Object.values(sys("augmentations").pairs || {}).reduce((t, x) => t + entier(x && x.level) + entier(x && x.upgradeLevel), 0),
    beards: sommeNiveaux(sys("beards").tracks),
    hacks: sommeNiveaux(sys("hacks").tracks),
    wishes: sommeNiveaux(sys("wishes").tracks),
    cartes: entier(sys("cards").stats && sys("cards").stats.spawned),
    repas: entier(sys("cooking").mealsEaten),
    garderie: Array.isArray(sys("daycare").slots) ? sys("daycare").slots.length : 0,
    macguffins: Array.isArray(sys("macguffins").inventory) ? sys("macguffins").inventory.length : 0,
    /* Entraînement de base (total des niveaux), Atouts et Manies (niveaux achetés). */
    entrainement: sommeNiveaux(stats && stats.entrainementBase && stats.entrainementBase.skills),
    atouts: Object.values(sys("perks").levels || {}).reduce((t, x) => t + entier(x), 0),
    manies: Object.values(sys("quirks").levels || {}).reduce((t, x) => t + entier(x), 0)
  };
  const qs = sys("questing");
  const quetes = entier(qs.stats && qs.stats.majorCompleted) + entier(qs.stats && qs.stats.minorCompleted);
  const queteDerniere = qs.lastReward ? { majeure: Boolean(qs.lastReward.major), qp: entier(qs.lastReward.qp), auto: Boolean(qs.lastReward.auto) } : null;
  const aboboJeu = (sys("scummvm").jeux && sys("scummvm").jeux.abobo) || {};
  const abobo = { medailles: Array.isArray(aboboJeu.ordre) ? aboboJeu.ordre.length : 0, ap: entier(aboboJeu.apCredite) };
  const cuisineExp = Math.max(0, N(sys("cooking").totalExpGainPct, 0));
  const wd = sys("wandoos");
  const wandoosOs = String(wd.os || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 12);
  const wandoosNiveau = entier(wd.dumpEnergyLevel) + entier(wd.dumpMagicLevel);
  const nguD = sys("ngu");
  const nguListe = Object.values((nguD.ngus && nguD.ngus[nguD.tier || "normal"]) || {});
  const nguTotal = nguListe.reduce((t, x) => t + entier(x && x.level), 0);
  const nguMax = nguListe.reduce((t, x) => Math.max(t, entier(x && x.level)), 0);
  const diggersListe = Object.values(sys("diggers").diggers || {});
  const diggersActifs = diggersListe.filter((x) => x && x.active).length;
  /* Labos au travail : identifiant -> niveau de travail (pour dire QUEL labo vient de se mettre au travail). */
  const laboActifsListe = {};
  for (const [id, x] of Object.entries(sys("diggers").diggers || {})) if (x && x.active && /^[A-Za-z0-9_]{1,30}$/.test(id)) laboActifsListe[id] = entier(x.runLevel);
  const diggersNiveaux = diggersListe.reduce((t, x) => t + Math.max(entier(x && x.maxLevel), entier(x && x.runLevel)), 0);
  const tourEtage = entier(sys("tower").highestFloor);
  const avanceNiveaux = Object.values(sys("advancedTraining").tracks || {}).reduce((t, x) => t + Math.max(entier(x && x.level), entier(x && x.tempLevel)), 0);
  /* AP gagnés dans Day of the Tentacle (crédits + bonus de fin), lus dans l'état d'Énigmes ; jamais le détail. */
  const dottJeu = (sys("scummvm").jeux && sys("scummvm").jeux.dott) || {};
  const dottAp = entier(dottJeu.apCredite) + entier(dottJeu.bonus);
  const puitsAt = Math.max(0, Math.floor(N(puits.lastTossAt, 0)));
  const puitsJet = dernierPuits ? { cout: Math.max(0, N(dernierPuits.cost, 0)), recompense: recompenseSure(dernierPuits.reward), boost: Boolean(dernierPuits.boost) } : null;
  const roueN = Math.max(0, Math.floor(N(roue.totalSpins, 0)));
  const roueJet = dernierRoue ? { recompense: recompenseSure(dernierRoue.reward) } : null;
  return {
    quetes,
    queteDerniere,
    abobo,
    cuisineExp,
    dottAp,
    tmVitesse,
    tmOr,
    tmAlloc,
    tmGps,
    wandoosOs,
    wandoosNiveau,
    nguTotal,
    nguMax,
    diggersActifs,
    laboActifsListe,
    fruitsMange,
    fruitsRecolte,
    jalons,
    diggersNiveaux,
    tourEtage,
    avanceNiveaux,
    cinematiques: entier(m.records && m.records.cinematiquesVues),
    cinematiqueDerniere: entier(m.records && m.records.cinematiqueDerniere),
    nukes,
    nukeDernier,
    boostCube,
    transformations,
    transformDe,
    transformVers,
    boostPieces,
    boostDernier,
    puitsAt,
    puitsJet,
    roueN,
    roueJet,
    titanCombats,
    titanPertes,
    titanFuites,
    titanDernier,
    sorts,
    sortDernier,
    histoires,
    rituels,
    bossFuites,
    bossDefaites,
    bossDernier,
    bossEssais,
    achats,
    calendrier,
    defiActif,
    /* Dernier défi terminé et le temps qu'il a fallu (Norman, 2026-10-05 : « dis après combien de temps le défi a été complété ») : durée mesurée par le moteur, en secondes. */
    defiDernier: (ch.lastCompletion && ch.lastCompletion.completed) ? { id: String(ch.lastCompletion.completed), tier: String(ch.lastCompletion.tier || "normal"), s: Math.max(0, Math.round(N(ch.lastCompletion.elapsedMs, 0) / 1000)) } : null,
    sets,
    /* Record permanent (jamais remis à 0 par un Rebirth) : seul un boss JAMAIS vaincu auparavant est annoncé, pas les boss refaits à chaque run. */
    bossMax: Math.max(0, Math.floor(N(m.records && m.records.highestBoss, 0))),
    succes,
    titans,
    defis,
    rebirths: Math.max(0, Math.floor(N(m.records && m.records.totalRebirths, 0))),
    /* Durée du dernier run, fixée par le Rebirth lui-même (0 après un Rebirth qui change de difficulté ou lance un défi : alors rien n'est annoncé). */
    dureeRun: Math.max(0, Math.round(N(m.rebirth && m.rebirth.lastRunSeconds, 0)))
  };
}

/*
 * Événements entre deux instantanés. noms = { boss(n), succes(id), titan(id) } renvoient les noms d'origine. Retourne au plus
 * IDLE_FLUX_MAX_PAR_BATTEMENT_V1 événements { type, donnees }.
 */
export function evenementsV1(avant, apres, noms = {}) {
  if (!avant || !apres) return [];
  const nom = (f, x) => { try { return String((typeof f === "function" ? (Array.isArray(x) ? f(...x) : f(x)) : "") || "").slice(0, 80); } catch (_e) { return ""; } };
  const ev = [];
  /* Ancien instantané sans record (compteur de run) : pas de comparaison cette fois-ci, pour ne rien annoncer à tort. */
  if (Number.isFinite(avant.bossMax) && apres.bossMax > avant.bossMax) ev.push({ type: "boss", donnees: Object.assign({ boss: apres.bossMax, nom: nom(noms.boss, apres.bossMax) }, apres.bossEssais && apres.bossEssais[apres.bossMax] > 0 ? { essais: apres.bossEssais[apres.bossMax] } : {}) });
  const connus = new Set(avant.succes || []);
  const nouveauxSucces = (apres.succes || []).filter((id) => !connus.has(id));
  /* Plusieurs trophées au même battement : chacun porte SON total (un lecteur qui ne les connaît pas lisait sinon plusieurs fois la même phrase « un trophée (45 au total) »). */
  const totalAvant = (apres.succes || []).length - nouveauxSucces.length;
  nouveauxSucces.slice(0, 3).forEach((id, i) => ev.push({ type: "succes", donnees: { id, nom: nom(noms.succes, id), total: totalAvant + i + 1 } }));
  for (const [id, kills] of Object.entries(apres.titans || {})) {
    if (kills > N((avant.titans || {})[id], 0)) ev.push({ type: "titan", donnees: { id, nom: nom(noms.titan, id), n: kills } });
  }
  for (const [cle, n] of Object.entries(apres.defis || {})) {
    if (n > N((avant.defis || {})[cle], 0)) {
      const [tier, id] = cle.split(":");
      const dd = apres.defiDernier;
      ev.push({ type: "defi", donnees: Object.assign({ id, tier, completion: n }, dd && dd.id === id && dd.tier === tier && dd.s > 0 ? { duree: dd.s } : {}) });
    }
  }
  /* Défi lancé : aucun défi actif au battement précédent (instantané d'avant ce jalon : pas de comparaison, rien annoncé à tort). */
  if (typeof avant.defiActif === "string" && avant.defiActif === "" && apres.defiActif) ev.push({ type: "defiLance", donnees: { id: apres.defiActif } });
  /* Set complété : jamais un set déjà complété avant (instantané d'avant ce jalon : pas de comparaison). */
  if (Array.isArray(avant.sets)) {
    const dejaFaits = new Set(avant.sets);
    for (const id of (apres.sets || []).filter((x) => !dejaFaits.has(x)).slice(0, 2)) ev.push({ type: "set", donnees: { id, nom: nom(noms.set, id), total: apres.sets.length } });
  }
  /* Achat en boutique : un événement par boutique dont le compteur d'achats a augmenté (instantané d'avant ce jalon : pas de comparaison, rien annoncé à tort). */
  if (avant.achats && typeof avant.achats === "object" && apres.achats) {
    for (const boutique of ["exp", "sellout"]) {
      const a = avant.achats[boutique];
      const b = apres.achats[boutique];
      if (!a || typeof a !== "object" || !b || typeof b !== "object") continue; /* ancien instantané (compteur seul) : pas de comparaison */
      for (const [id, n] of Object.entries(b)) {
        if (n > N(a[id], 0)) ev.push({ type: "achat", donnees: { boutique, id, n: n - N(a[id], 0), nom: nom(noms.achat, [boutique, id]) } });
      }
    }
  }
  /* Récompense de connexion récupérée : jamais d'annonce depuis un instantané d'avant ce jalon (pas de comparaison possible). */
  if (avant.calendrier && typeof avant.calendrier === "object" && apres.calendrier && apres.calendrier.reclames > N(avant.calendrier.reclames, 0)) {
    ev.push({ type: "calendrier", donnees: { jour: apres.calendrier.serie, ap: Math.max(0, apres.calendrier.ap - N(avant.calendrier.ap, 0)) } });
  }
  /* Fuite / défaite contre un boss : jamais depuis un instantané d'avant ce jalon (pas de comparaison, rien annoncé à tort). Le boss est celui du dernier combat arrêté. */
  if (Number.isFinite(avant.bossFuites) && apres.bossFuites > avant.bossFuites) ev.push({ type: "fuite", donnees: { boss: apres.bossDernier, nom: nom(noms.boss, apres.bossDernier) } });
  if (Number.isFinite(avant.bossDefaites) && apres.bossDefaites > avant.bossDefaites) ev.push({ type: "defaite", donnees: { boss: apres.bossDernier, nom: nom(noms.boss, apres.bossDernier) } });
  /* Sort de sang lancé / cinématique regardée : jamais depuis un instantané d'avant ce jalon (pas de comparaison). Le sort est identifié par son rang (1 à 5), l'affichage dépend du lecteur. */
  if (Number.isFinite(avant.titanCombats) && apres.titanCombats > avant.titanCombats) ev.push({ type: "titanCombat", donnees: { id: apres.titanDernier, nom: nom(noms.titan, apres.titanDernier) } });
  if (Number.isFinite(avant.titanPertes) && apres.titanPertes > avant.titanPertes) ev.push({ type: "titanPerdu", donnees: { id: apres.titanDernier, nom: nom(noms.titan, apres.titanDernier) } });
  if (Number.isFinite(avant.titanFuites) && apres.titanFuites > avant.titanFuites) ev.push({ type: "titanFuite", donnees: { id: apres.titanDernier, nom: nom(noms.titan, apres.titanDernier) } });
  /* Boosts : jamais depuis un instantané d'avant ce jalon. Cube : combien de boosts ; pièce : laquelle (identifiant de définition, nommé côté lecteur seulement s'il la connaît). */
  if (Number.isFinite(avant.boostCube) && apres.boostCube > avant.boostCube) ev.push({ type: "cube", donnees: { n: apres.boostCube - avant.boostCube } });
  /* Nuke : jamais depuis un instantané d'avant ce jalon ; le nombre de boss tués par le bouton est toujours annoncé. */
  if (Number.isFinite(avant.nukes) && apres.nukes > avant.nukes && apres.nukeDernier > 0) ev.push({ type: "nuke", donnees: { n: apres.nukeDernier } });
  /* Objet transformé : jamais depuis un instantané d'avant ce jalon ; l'objet de départ et celui obtenu ne sont nommés que s'ils sont connus du lecteur. */
  if (Number.isFinite(avant.transformations) && apres.transformations > avant.transformations) ev.push({ type: "transformation", donnees: { de: apres.transformDe, vers: apres.transformVers } });
  if (Number.isFinite(avant.boostPieces) && apres.boostPieces > avant.boostPieces) ev.push({ type: "piece", donnees: { def: apres.boostDernier, n: apres.boostPieces - avant.boostPieces } });
  /* Puits / roue : jamais depuis un instantané d'avant ce jalon (pas de comparaison, rien annoncé à tort). */
  if (Number.isFinite(avant.puitsAt) && apres.puitsAt > avant.puitsAt && apres.puitsJet) ev.push({ type: "puits", donnees: apres.puitsJet });
  if (Number.isFinite(avant.roueN) && apres.roueN > avant.roueN && apres.roueJet) ev.push({ type: "roue", donnees: apres.roueJet });
  if (Number.isFinite(avant.sorts) && apres.sorts > avant.sorts) ev.push({ type: "sort", donnees: { sort: apres.sortDernier } });
  if (Number.isFinite(avant.histoires) && apres.histoires > avant.histoires) ev.push({ type: "histoire", donnees: {} });
  /* Magie placée dans un rituel : jamais depuis un instantané d'avant ce jalon ; seulement une AUGMENTATION (en retirer ne s'annonce pas), un seul rituel par battement ; le lecteur ne le voit nommé que s'il le connaît. */
  if (avant.rituels && typeof avant.rituels === "object" && apres.rituels) {
    const id = Object.keys(apres.rituels).find((k) => apres.rituels[k] > N(avant.rituels[k], 0));
    if (id) ev.push({ type: "rituel", donnees: { id } });
  }
  /* Progrès des systèmes : un événement par PALIER franchi (trois par dizaine à partir de 10) ; jamais au tout premier instantané (champ absent). */
  const palier = (n) => (N(n, 0) < 10 ? 0 : Math.floor(3 * Math.log10(N(n, 0))));
  const monte = (cle) => Number.isFinite(avant[cle]) && palier(apres[cle]) > palier(avant[cle]);
  /* Énergie ou Magie AJOUTÉE à la machine (en retirer ne s'annonce pas) : l'Or brut par seconde qu'elle produit ; jamais depuis un instantané d'avant ce jalon, jamais à 0 Or par seconde. */
  if (Number.isFinite(avant.tmAlloc) && apres.tmAlloc > avant.tmAlloc && apres.tmGps > 0) ev.push({ type: "tmOr", donnees: { gps: apres.tmGps } });
  if (monte("tmVitesse")) ev.push({ type: "tm", donnees: { quoi: "vitesse", n: apres.tmVitesse } });
  else if (monte("tmOr")) ev.push({ type: "tm", donnees: { quoi: "or", n: apres.tmOr } });
  if (typeof avant.wandoosOs === "string" && avant.wandoosOs && apres.wandoosOs && apres.wandoosOs !== avant.wandoosOs) ev.push({ type: "wandoosOs", donnees: { os: apres.wandoosOs } });
  else if (monte("wandoosNiveau")) ev.push({ type: "wandoos", donnees: { n: apres.wandoosNiveau } });
  if (Number.isFinite(avant.nguTotal) && avant.nguTotal === 0 && apres.nguTotal > 0) ev.push({ type: "ngu", donnees: { debut: true, n: apres.nguMax } });
  else if (monte("nguTotal")) ev.push({ type: "ngu", donnees: { n: apres.nguMax, total: apres.nguTotal } });
  if (Number.isFinite(avant.diggersActifs) && apres.diggersActifs > avant.diggersActifs) {
    /* QUEL labo vient de se mettre au travail (un seul : il est nommé ; plusieurs : message de groupe). */
    const nouveaux = avant.laboActifsListe && apres.laboActifsListe ? Object.keys(apres.laboActifsListe).filter((id) => !(id in avant.laboActifsListe)) : [];
    ev.push({ type: "diggers", donnees: Object.assign({ actifs: apres.diggersActifs }, nouveaux.length === 1 ? { id: nouveaux[0], niveau: apres.laboActifsListe[nouveaux[0]] } : {}) });
  }
  else if (monte("diggersNiveaux")) ev.push({ type: "diggersNiveau", donnees: { n: apres.diggersNiveaux } });
  /*
   * Fruits d'Yggdrasil (Norman, 2026-11-14) : un seul fruit consommé depuis le battement précédent = message nominatif ; plusieurs (même fruit plusieurs fois ou fruits différents) = un message de GROUPE.
   * Jamais depuis un instantané d'avant ce jalon (champ absent) ; au plus un message par battement.
   */
  if (avant.fruitsMange && avant.fruitsRecolte && apres.fruitsMange && apres.fruitsRecolte) {
    const diff = (x, y) => Object.keys(y).map((id) => [id, N(y[id], 0) - N(x[id], 0)]).filter(([, d]) => d > 0);
    const mange = diff(avant.fruitsMange, apres.fruitsMange).map(([id, d]) => [id, d, "eat"]);
    const recolte = diff(avant.fruitsRecolte, apres.fruitsRecolte).map(([id, d]) => [id, d, "harvest"]);
    const tous = mange.concat(recolte);
    const total = tous.reduce((t, x) => t + x[1], 0);
    if (total === 1) ev.push({ type: "fruit", donnees: { id: tous[0][0], mode: tous[0][2] } });
    else if (total > 1) ev.push({ type: "fruits", donnees: { n: total, k: new Set(tous.map((x) => x[0])).size } });
  }
  /*
   * Un jalon par menu (Norman, 2026-11-14) : totaux de niveaux franchissant un PALIER (trois par dizaine), jamais à chaque niveau ; garderie et MacGuffins : à chaque nouvel objet (rares).
   * Un seul message de jalon par battement (le plus avancé du battement), pour ne rien inonder.
   */
  if (avant.jalons && apres.jalons) {
    for (const quoi of ["augmentations", "beards", "hacks", "wishes", "cartes", "repas", "entrainement"]) {
      if (Number.isFinite(avant.jalons[quoi]) && palier(apres.jalons[quoi]) > palier(avant.jalons[quoi])) { ev.push({ type: "jalon", donnees: Object.assign({ quoi, n: apres.jalons[quoi] }, quoi === "repas" && apres.cuisineExp > 0 ? { exp: apres.cuisineExp } : {}) }); break; }
    }
    for (const quoi of ["garderie", "macguffins", "atouts", "manies"]) {
      if (Number.isFinite(avant.jalons[quoi]) && apres.jalons[quoi] > avant.jalons[quoi]) ev.push({ type: "jalon", donnees: { quoi, n: apres.jalons[quoi] } });
    }
  }
  /* Quête terminée à la main (jamais une quête enchaînée toute seule) ; médaille d'Abobo's Big Adventure. */
  if (Number.isFinite(avant.quetes) && apres.quetes > avant.quetes && apres.queteDerniere && !apres.queteDerniere.auto) ev.push({ type: "quete", donnees: { majeure: apres.queteDerniere.majeure, qp: apres.queteDerniere.qp, n: apres.quetes } });
  if (avant.abobo && apres.abobo && apres.abobo.medailles > N(avant.abobo.medailles, 0)) ev.push({ type: "abobo", donnees: { medailles: apres.abobo.medailles, ap: apres.abobo.ap } });
  if (Number.isFinite(avant.tourEtage) && apres.tourEtage > avant.tourEtage && Math.floor(apres.tourEtage / 10) > Math.floor(avant.tourEtage / 10)) ev.push({ type: "tour", donnees: { etage: apres.tourEtage } });
  if (Number.isFinite(avant.cinematiques) && apres.cinematiques > avant.cinematiques && apres.cinematiqueDerniere > 0) ev.push({ type: "cinematique", donnees: { id: apres.cinematiqueDerniere } });
  if (monte("avanceNiveaux")) ev.push({ type: "avance", donnees: { n: apres.avanceNiveaux } });
  if (apres.rebirths > avant.rebirths) ev.push({ type: "rebirth", donnees: apres.dureeRun > 0 ? { n: apres.rebirths, duree: apres.dureeRun } : { n: apres.rebirths } });
  return ev.slice(0, IDLE_FLUX_MAX_PAR_BATTEMENT_V1);
}

function lireEtatV1(sql, email) {
  const r = sqlRows(sql.exec("SELECT etat,maj FROM idle_flux_etat WHERE email=?", email))[0];
  if (!r) return null;
  try { return Object.assign(JSON.parse(r.etat), { __maj: Number(r.maj) || 0 }); } catch (_e) { return null; }
}

/*
 * UNE SEULE FOIS PAR ÉVÈNEMENT (Norman, 2026-12-25 : « je vois qu'il a eu le trophée plusieurs fois »). La ligne du joueur peut REVENIR en arrière (la copie de l'appareil, poussée après un calcul fait par le serveur, ne contient pas encore un trophée
 * que le serveur avait déjà vu) : le jalon « réapparaissait » et s'annonçait à nouveau. Ce qui ne s'obtient qu'une fois dans une partie est donc mémorisé sans jamais redescendre (trophées, sets, record de boss, titans, défis, Renaissances).
 * Seule une remise à zéro complète du compte efface cette mémoire (oublierJalonsFluxV1).
 */
function memoireJalonsV1(precedent, instantane) {
  if (!precedent) return instantane;
  const m = Object.assign({}, instantane);
  for (const cle of ["succes", "sets"]) {
    if (Array.isArray(precedent[cle])) m[cle] = Array.from(new Set(precedent[cle].concat(instantane[cle] || []))).sort();
  }
  for (const cle of ["bossMax", "rebirths"]) if (Number.isFinite(precedent[cle])) m[cle] = Math.max(precedent[cle], N(instantane[cle], 0));
  for (const cle of ["titans", "defis"]) {
    const o = Object.assign({}, instantane[cle]);
    for (const [id, n] of Object.entries(precedent[cle] || {})) o[id] = Math.max(N(o[id], 0), N(n, 0));
    m[cle] = o;
  }
  return m;
}

/* Remise à zéro complète d'un compte : la nouvelle partie annonce de nouveau ses trophées (la marque « remiseAZero », jamais lue par personne, sépare l'ancienne partie de la nouvelle pour le filtre des doublons ; rien n'est supprimé du fil). */
export function oublierJalonsFluxV1(sql, { email, nom = "Joueur" }) {
  assurerFluxV1(sql);
  const cle = String(email || "").trim().toLowerCase();
  if (!cle) return;
  sql.exec("DELETE FROM idle_flux_etat WHERE email=?", cle);
  sql.exec("INSERT INTO idle_flux(at,email,nom,type,donnees) VALUES((SELECT COALESCE(MAX(at),0) FROM idle_flux),?,?,?,?)", cle, String(nom).slice(0, 80), "remiseAZero", "{}");
}

/* Ce qui identifie un évènement qui n'arrive qu'une fois (les autres types sont répétables et toujours montrés). */
const UNIQUES_V1 = {
  succes: (d) => d.id,
  boss: (d) => d.boss,
  set: (d) => d.id,
  defi: (d) => d.id && [d.tier, d.id, d.completion].join(":"),
  titan: (d) => d.id && [d.id, d.n].join(":"),
  rebirth: (d) => d.n,
  calendrier: (d) => d.jour
};

/* Doublons DÉJÀ enregistrés : seule la première ligne d'un même évènement est montrée (rien n'est supprimé). */
function sansDoublonsV1(sql, rows) {
  if (!rows.some((r) => UNIQUES_V1[r.type])) return rows;
  const vus = new Set();
  const doublons = new Set();
  const types = Object.keys(UNIQUES_V1).concat("remiseAZero").map((t) => "'" + t + "'").join(",");
  for (const r of sqlRows(sql.exec("SELECT id,email,type,donnees FROM idle_flux WHERE type IN (" + types + ") ORDER BY id"))) {
    if (r.type === "remiseAZero") {
      for (const k of vus) if (k.startsWith(r.email + "|")) vus.delete(k);
      continue;
    }
    let ident;
    try { ident = UNIQUES_V1[r.type](JSON.parse(r.donnees)); } catch (_e) { continue; }
    if (ident === undefined || ident === null || ident === "") continue;
    const cle = r.email + "|" + r.type + "|" + ident;
    if (vus.has(cle)) doublons.add(Number(r.id));
    else vus.add(cle);
  }
  return rows.filter((r) => !doublons.has(Number(r.id)));
}

/*
 * Compare l'instantané du joueur au précédent, enregistre les événements et mémorise le nouvel état. visible=false : rien n'est publié (l'état
 * est tout de même mémorisé, pour ne pas rattraper d'un coup au retour dans le classement). activite = activité normalisée du battement.
 */
export function enregistrerJalonsV1(sql, { email, nom, visible = true, instantane, activite = null, noms = {}, now = Date.now() }) {
  assurerFluxV1(sql);
  const cle = String(email || "").trim().toLowerCase();
  if (!cle || !instantane) return 0;
  /* Partie d'essai (partie B) : rien n'est jamais annoncé, et ce qui l'aurait été avant est effacé. */
  if (idleDevEstEmailPartieTestV1(cle)) { sql.exec("DELETE FROM idle_flux WHERE email LIKE '%+partie_@%'"); return 0; }
  const precedent = lireEtatV1(sql, cle);
  const etat = Object.assign({}, memoireJalonsV1(precedent, instantane), {
    farmZone: precedent ? N(precedent.farmZone, 0) : 0,
    farmAt: precedent ? N(precedent.farmAt, 0) : 0,
    bossVu: precedent ? N(precedent.bossVu, 0) : 0,
    bossVuAt: precedent ? N(precedent.bossVuAt, 0) : 0,
    boostAt: precedent ? N(precedent.boostAt, 0) : 0,
    cubeAt: precedent ? N(precedent.cubeAt, 0) : 0,
    accidentVu: precedent ? N(precedent.accidentVu, 0) : 0,
    nettoyeVu: precedent ? N(precedent.nettoyeVu, 0) : 0,
    nettoyeApVu: precedent ? N(precedent.nettoyeApVu, 0) : 0,
    rituelAt: precedent ? N(precedent.rituelAt, 0) : 0,
    tmOrAt: precedent ? N(precedent.tmOrAt, 0) : 0,
    dottVuAp: precedent && Number.isFinite(precedent.dottVuAp) ? N(precedent.dottVuAp, 0) : N(instantane.dottAp, 0),   /* premier passage : le total actuel sert de point de départ, rien n'est annoncé en rattrapage */
    dottAt: precedent ? N(precedent.dottAt, 0) : 0,
    dottJeuAt: precedent ? N(precedent.dottJeuAt, 0) : 0,
    dottTotalAt: precedent ? N(precedent.dottTotalAt, 0) : 0
  });
  let ajoutes = 0;
  /* Absence : le dernier battement date de plus de 90 s -> pas d'annonce de rattrapage, seulement la mémorisation du nouvel état. */
  const enDirect = Boolean(precedent) && now - N(precedent.__maj, 0) <= IDLE_FLUX_FRAICHEUR_MS_V1;
  if (precedent && visible && enDirect) {
    const evenements = evenementsV1(precedent, instantane, noms);
    /* Farm : annoncé seulement quand la zone change, au plus toutes les 10 minutes. */
    if (activite && activite.t === "farm" && N(activite.zoneId) > 0 && N(activite.zoneId) !== N(precedent.farmZone, 0) && now - N(precedent.farmAt, 0) >= IDLE_FLUX_DELAI_FARM_MS_V1) {
      evenements.push({ type: "farm", donnees: { zoneId: N(activite.zoneId), zoneNom: String(activite.zoneNom || "").slice(0, 60) } });
      etat.farmZone = N(activite.zoneId);
      etat.farmAt = now;
    }
    /* Boss en cours de combat : annoncé quand le boss change (au plus toutes les 3 minutes) ; une victoire ou une fuite dans le même battement l'emporte. */
    if (activite && activite.t === "boss" && N(activite.boss) > 0) {
      if (N(activite.boss) !== N(precedent.bossVu, 0) && now - N(precedent.bossVuAt, 0) >= IDLE_FLUX_DELAI_BOSS_MS_V1 && !evenements.some((e) => e.type === "boss" || e.type === "fuite" || e.type === "defaite")) {
        evenements.push({ type: "bossCombat", donnees: { boss: N(activite.boss), nom: nom_(noms.boss, N(activite.boss)) } });
        etat.bossVu = N(activite.boss);
        etat.bossVuAt = now;
      }
    }
    /* Le Coffre du joueur s'est chié dessus (accident aléatoire côté jeu) : annoncé une fois par accident, jamais deux fois le même numéro. */
    if (activite && N(activite.accident) > 0 && N(activite.accident) !== N(precedent.accidentVu, 0)) {
      evenements.push({ type: "accident", donnees: {} });
      etat.accidentVu = N(activite.accident);
    }
    /* Le joueur a nettoyé le Coffre (Norman, 2026-10-22) : annoncé une fois par nettoyage, jamais deux fois le même numéro. */
    if (activite && N(activite.nettoye) > 0 && N(activite.nettoye) !== N(precedent.nettoyeVu, 0)) {
      evenements.push({ type: "nettoyage", donnees: {} });
      etat.nettoyeVu = N(activite.nettoye);
    }
    /* Récompense en AP du nettoyage (Coffre ou Valise, Norman, 2026-10-31) : une annonce par nettoyage, avec le gain ; elle remplace l'annonce simple du même battement. */
    if (activite && N(activite.nettoyeApN) > 0 && N(activite.nettoyeApN) !== N(precedent.nettoyeApVu, 0)) {
      for (let i = evenements.length - 1; i >= 0; i -= 1) if (evenements[i].type === "nettoyage") evenements.splice(i, 1);
      evenements.push({ type: "nettoyageAp", donnees: { ap: N(activite.nettoyeAp), lieu: activite.nettoyeLieu === "valise" ? "valise" : "coffre", rare: activite.nettoyeRare === true } });
      etat.nettoyeApVu = N(activite.nettoyeApN);
    }
    /* Day of the Tentacle (Norman, 2026-11-24) : gain d'AP annoncé (au plus toutes les 90 s, le gain cumule ce qui est arrivé depuis la dernière annonce), puis, de temps en temps, le total déjà récupéré par un joueur qui est en train de jouer. */
    {
      const total = N(instantane.dottAp, 0);
      const vu = N(etat.dottVuAp, 0);
      let gainAnnonce = false;
      if (total > vu) {
        etat.dottJeuAt = now;
        if (now - N(precedent.dottAt, 0) >= IDLE_FLUX_DELAI_DOTT_MS_V1) {
          evenements.push({ type: "dottAp", donnees: { gain: total - vu, total } });
          etat.dottVuAp = total;
          etat.dottAt = now;
          if (N(etat.dottTotalAt, 0) === 0) etat.dottTotalAt = now;   /* le premier « total » vient 15 minutes après le début de la partie */
          gainAnnonce = true;
        }
      } else if (total < vu) {
        etat.dottVuAp = total;   /* partie remise à zéro */
      }
      if (!gainAnnonce && total > 0 && now - N(etat.dottJeuAt, 0) <= IDLE_FLUX_DOTT_JEU_MS_V1 && now - N(precedent.dottTotalAt, 0) >= IDLE_FLUX_DELAI_DOTT_TOTAL_MS_V1) {
        evenements.push({ type: "dottTotal", donnees: { total } });
        etat.dottTotalAt = now;
      }
    }
    /* Les boosts s'enchaînent vite (automatisation) : au plus une annonce de boost par minute (la dernière l'emporte), sans quoi le fil serait noyé. */
    const sortie = evenements.filter((e) => {
      if (e.type === "rituel") return now - N(precedent.rituelAt, 0) >= IDLE_FLUX_DELAI_RITUEL_MS_V1;
      if (e.type === "tmOr") return now - N(precedent.tmOrAt, 0) >= IDLE_FLUX_DELAI_TM_OR_MS_V1;
      if (e.type === "cube") return now - N(precedent.cubeAt, 0) >= IDLE_FLUX_DELAI_CUBE_MS_V1;
      if (e.type !== "piece") return true;
      if (now - N(precedent.boostAt, 0) < IDLE_FLUX_DELAI_BOOST_MS_V1) return false;
      return true;
    });
    if (sortie.some((e) => e.type === "piece")) etat.boostAt = now;
    if (sortie.some((e) => e.type === "cube")) etat.cubeAt = now;
    if (sortie.some((e) => e.type === "rituel")) etat.rituelAt = now;
    if (sortie.some((e) => e.type === "tmOr")) etat.tmOrAt = now;
    evenements.length = 0;
    evenements.push(...sortie);
    for (const e of evenements.slice(0, IDLE_FLUX_MAX_PAR_BATTEMENT_V1)) {
      sql.exec("INSERT INTO idle_flux(at,email,nom,type,donnees) VALUES(?,?,?,?,?)", now, cle, String(nom || "Joueur").slice(0, 80), e.type, JSON.stringify(e.donnees));
      ajoutes += 1;
    }
  } else {
    /* Pas d'annonce (première fois, absence, retrait du classement) : on mémorise seulement l'état courant, pour ne rien annoncer en rattrapage. */
    if (activite && activite.t === "farm" && N(activite.zoneId) > 0) {
      etat.farmZone = N(activite.zoneId);
      etat.farmAt = now;
    }
    if (activite && activite.t === "boss" && N(activite.boss) > 0) { etat.bossVu = N(activite.boss); etat.bossVuAt = now; }
    /* Un accident survenu pendant une absence n'est jamais annoncé en rattrapage. */
    if (activite && N(activite.accident) > 0) etat.accidentVu = N(activite.accident);
    if (activite && N(activite.nettoye) > 0) etat.nettoyeVu = N(activite.nettoye);
    if (activite && N(activite.nettoyeApN) > 0) etat.nettoyeApVu = N(activite.nettoyeApN);
    etat.dottVuAp = N(instantane.dottAp, 0);   /* ce qui a été gagné pendant une absence n'est jamais annoncé en rattrapage */
  }
  sql.exec("INSERT OR REPLACE INTO idle_flux_etat(email,etat,maj) VALUES(?,?,?)", cle, JSON.stringify(etat), now);
  if (ajoutes) {
    sql.exec("DELETE FROM idle_flux WHERE at < ?", now - IDLE_FLUX_DUREE_MAX_MS_V1);
    const dernier = Number(sqlRows(sql.exec("SELECT MAX(id) AS id FROM idle_flux"))[0].id) || 0;
    sql.exec("DELETE FROM idle_flux WHERE id <= ?", dernier - IDLE_FLUX_MAX_LIGNES_V1);
  }
  return ajoutes;
}

/*
 * Connexion d'un joueur (Norman, 2026-10-02 : « quand quelqu'un se connecte, on doit le voir passer »). Appelée au premier battement d'une présence (voir
 * battementV1 : nouvelle présence ou absence de plus de 90 s). Publie « connexion » sauf si ce joueur a déjà été annoncé il y a moins de 5 minutes.
 */
export function enregistrerConnexionFluxV1(sql, { email, nom, visible = true, now = Date.now() }) {
  assurerFluxV1(sql);
  const cle = String(email || "").trim().toLowerCase();
  if (!cle || !visible) return 0;
  if (idleDevEstEmailPartieTestV1(cle)) { sql.exec("DELETE FROM idle_flux WHERE email LIKE '%+partie_@%'"); return 0; }
  const derniere = sqlRows(sql.exec("SELECT MAX(at) AS at FROM idle_flux WHERE email=? AND type='connexion'", cle))[0];
  if (derniere && derniere.at != null && now - Number(derniere.at) < IDLE_FLUX_DELAI_CONNEXION_MS_V1) return 0;
  sql.exec("INSERT INTO idle_flux(at,email,nom,type,donnees) VALUES(?,?,?,?,?)", now, cle, String(nom || "Joueur").slice(0, 80), "connexion", "{}");
  return 1;
}

export function lireFluxV1(sql, { apresId = 0, limite = IDLE_FLUX_LIMITE_LECTURE_V1, email = "", seulementFrais = false, now = Date.now() } = {}) {
  assurerFluxV1(sql);
  const moi = String(email || "").trim().toLowerCase();
  const after = Math.max(0, Math.floor(Number(apresId) || 0));
  const max = Math.max(1, Math.min(IDLE_FLUX_LIMITE_LECTURE_V1, Math.floor(Number(limite) || IDLE_FLUX_LIMITE_LECTURE_V1)));
  /* seulementFrais (lecture « en direct » du bandeau) : jamais d'historique, seulement ce qui date de moins de IDLE_FLUX_FRAICHEUR_MS_V1. */
  const rows = seulementFrais
    ? sqlRows(sql.exec("SELECT id,at,email,nom,type,donnees FROM idle_flux WHERE id > ? AND at >= ? AND email NOT LIKE '%+partie_@%' AND type NOT IN ('visite','remiseAZero') ORDER BY id LIMIT ?", after, now - IDLE_FLUX_FRAICHEUR_MS_V1, max))
    : after > 0
    ? sqlRows(sql.exec("SELECT id,at,email,nom,type,donnees FROM idle_flux WHERE id > ? AND email NOT LIKE '%+partie_@%' AND type NOT IN ('visite','remiseAZero') ORDER BY id LIMIT ?", after, max))
    : sqlRows(sql.exec("SELECT id,at,email,nom,type,donnees FROM (SELECT id,at,email,nom,type,donnees FROM idle_flux WHERE email NOT LIKE '%+partie_@%' AND type NOT IN ('visite','remiseAZero') ORDER BY id DESC LIMIT ?) ORDER BY id", max));
  return sansDoublonsV1(sql, rows).map((r) => {
    let donnees = {};
    try { donnees = JSON.parse(r.donnees); } catch (_e) { /* détail illisible : événement sans détail */ }
    return { id: Number(r.id), at: Number(r.at), nom: r.nom, type: r.type, donnees, moi: r.email === moi };
  });
}

export function dernierIdFluxV1(sql) {
  assurerFluxV1(sql);
  const r = sqlRows(sql.exec("SELECT MAX(id) AS id FROM idle_flux"))[0];
  return Number(r && r.id) || 0;
}
