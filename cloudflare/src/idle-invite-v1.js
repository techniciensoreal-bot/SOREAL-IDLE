/*
 * SOREAL IDLE — jouer SANS compte Google (Norman, 2026-12-19 : « qu'on doive introduire un pseudo et on puisse jouer ; lier le compte Google sert à récupérer sa partie sur un autre appareil »).
 *
 * Un nouveau joueur choisit un pseudo : le serveur lui crée une identité d'INVITÉ (une adresse fictive `invite-<16 hex>@invite.soreal.idle`, jamais montrée) et une clé secrète que l'appareil garde
 * (le serveur n'en retient que l'empreinte SHA-256) : avec elle l'appareil rouvre sa session tout seul, sans compte. Le jeu local, les sauvegardes, le pseudo, le classement... fonctionnent
 * comme pour un joueur Google : l'invité est un joueur « externe » (il a le droit de jouer, le jeu n'est plus jamais fermé).
 * Lier un compte Google (Réglages) ajoute l'adresse Google aux adresses de la même partie (table idle_liaisons) : ouvrir le jeu avec Google, sur n'importe quel appareil, retrouve cette partie.
 * Les joueurs qui jouent déjà avec Google ne voient AUCUNE différence : sans ligne dans idle_liaisons rien ne change pour eux (createGoogleSessionV1).
 * Si l'adresse Google possède déjà SA propre partie, le joueur choisit laquelle garder ; l'autre est mise de côté 30 JOURS (sauvegarde « liaison-ecrasee ») puis disparaît, et sa ligne ne répond plus à
 * aucune adresse (comme pour le choix d'appareil, voir idle-local-sync-v1.js).
 */
import { sqlRows } from "./core/sqlite-core.js";
import { normaliserPseudoIdleV1, assurerTableProfilsIdleV1 } from "./idle-profile-v1.js";
import { sauvegarderSiBesoinLocalV1 } from "./idle-local-sync-v1.js";

export const DOMAINE_INVITE_V1 = "invite.soreal.idle";
const sv = (v) => String(v == null ? "" : v).trim();
/* Colonnes (0 = première) de la feuille JOUEURS : EMAIL_PRINCIPAL 19, EMAIL_CONNEXION 20 en numérotation 1 ; boss vaincus 15, renaissances 25 (voir idle-local-sync-v1.js). */
const COL_EMAIL_PRINCIPAL = 18;
const COL_EMAIL_CONNEXION = 19;
const COL_BOSS_VAINCUS = 14;
const COL_RENAISSANCES = 24;

export function estAdresseInviteIdleV1(email) {
  return sv(email).toLowerCase().endsWith("@" + DOMAINE_INVITE_V1);
}

export function assurerTablesInviteIdleV1(sql) {
  sql.exec("CREATE TABLE IF NOT EXISTS idle_invites(cle_hash TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL)");
  sql.exec("CREATE TABLE IF NOT EXISTS idle_liaisons(google_email TEXT PRIMARY KEY, invite_email TEXT NOT NULL UNIQUE, canonique TEXT NOT NULL, created_at INTEGER NOT NULL)");
}

function octetsHexV1(octets) {
  return Array.from(octets, (o) => o.toString(16).padStart(2, "0")).join("");
}

export async function empreinteCleInviteIdleV1(cle) {
  const octets = new TextEncoder().encode("soreal-idle-invite:" + sv(cle));
  return octetsHexV1(new Uint8Array(await crypto.subtle.digest("SHA-256", octets)));
}

export function cleInviteValideIdleV1(cle) {
  return /^[0-9a-f]{32,64}$/.test(sv(cle));
}

/* Liaison de cette adresse (Google OU invité) : { googleEmail, inviteEmail, canonique } ou null. */
export function liaisonPourAdresseIdleV1(coord, email) {
  const e = sv(email).toLowerCase();
  if (!e) return null;
  assurerTablesInviteIdleV1(coord.sql);
  const l = sqlRows(coord.sql.exec("SELECT google_email,invite_email,canonique FROM idle_liaisons WHERE google_email=? OR invite_email=? LIMIT 1", e, e))[0];
  return l ? { googleEmail: l.google_email, inviteEmail: l.invite_email, canonique: l.canonique } : null;
}

/*
 * Utilisateur de session d'un invité : adresse principale = l'adresse de LA PARTIE (l'invitée, ou celle de Google si le joueur a gardé la partie Google), autre adresse en plus quand le compte est lié.
 * `invite: true` ne change rien aux droits (externe) ; il sert à l'interface (proposer de lier Google).
 */
export function utilisateurInviteIdleV1(coord, emailInvite) {
  const liaison = liaisonPourAdresseIdleV1(coord, emailInvite);
  const principal = liaison ? liaison.canonique : emailInvite;
  const autre = liaison ? (principal === liaison.googleEmail ? liaison.inviteEmail : liaison.googleEmail) : "";
  const emails = [principal].concat(autre ? [autre] : []);
  return { email: principal, emailConnexion: liaison ? liaison.googleEmail : principal, emails, prenom: "Joueur", name: "", role: "externe", externe: true, invite: true, idleTrophee: false };
}

/* Utilisateur de session d'une connexion Google, SI le compte est lié à une partie d'invité ; sinon null (le comportement d'avant, inchangé). */
export function utilisateurGoogleLieIdleV1(coord, emailGoogle, nom) {
  const liaison = liaisonPourAdresseIdleV1(coord, emailGoogle);
  if (!liaison || liaison.googleEmail !== sv(emailGoogle).toLowerCase()) return null;
  const principal = liaison.canonique;
  const autre = principal === liaison.googleEmail ? liaison.inviteEmail : liaison.googleEmail;
  return { email: principal, emailConnexion: liaison.googleEmail, emails: [principal, autre], prenom: "Joueur", name: sv(nom).slice(0, 80), role: "externe", externe: true, idleTrophee: false };
}

/* Crée l'identité d'invité : pseudo vérifié (unique), profil, clé (empreinte). Retourne { ok, email, pseudo } ou { ok:false, code, message }. */
export async function creerInviteIdleV1(coord, { cle, pseudo }, maintenant) {
  if (!cleInviteValideIdleV1(cle)) return { ok: false, code: "INVITE_CLE_INVALIDE", message: "Clé invalide." };
  const verifie = normaliserPseudoIdleV1(pseudo);
  if (!verifie.ok) return verifie;
  assurerTablesInviteIdleV1(coord.sql);
  assurerTableProfilsIdleV1(coord.sql);
  const empreinte = await empreinteCleInviteIdleV1(cle);
  if (sqlRows(coord.sql.exec("SELECT 1 AS x FROM idle_invites WHERE cle_hash=?", empreinte))[0]) return { ok: false, code: "INVITE_CLE_DEJA_UTILISEE", message: "Clé déjà utilisée." };
  if (sqlRows(coord.sql.exec("SELECT email FROM idle_profiles WHERE pseudo_key=?", verifie.cle))[0]) return { ok: false, code: "PSEUDO_PRIS", message: "Ce pseudo est déjà pris." };
  const alea = crypto.getRandomValues(new Uint8Array(8));
  const email = "invite-" + octetsHexV1(alea) + "@" + DOMAINE_INVITE_V1;
  coord.sql.exec("INSERT INTO idle_invites(cle_hash,email,created_at) VALUES(?,?,?)", empreinte, email, maintenant);
  coord.sql.exec("INSERT INTO idle_profiles(email,pseudo,pseudo_key,externe,google_name,first_seen,updated_at) VALUES(?,?,?,1,'',?,?)", email, verifie.pseudo, verifie.cle, maintenant, maintenant);
  return { ok: true, email, pseudo: verifie.pseudo };
}

export async function adresseInvitePourCleIdleV1(coord, cle) {
  if (!cleInviteValideIdleV1(cle)) return "";
  assurerTablesInviteIdleV1(coord.sql);
  const l = sqlRows(coord.sql.exec("SELECT email FROM idle_invites WHERE cle_hash=?", await empreinteCleInviteIdleV1(cle)))[0];
  return l ? sv(l.email) : "";
}

/* Ligne de joueur (index dans JOUEURS) qui répond à cette adresse, ou 0. */
function indexLigneParAdresse(coord, email) {
  const e = sv(email).toLowerCase();
  if (!e) return 0;
  const r = sqlRows(coord.sql.exec("SELECT row_index FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index>=2 AND (lower(trim(json_extract(row_json,'$[" + COL_EMAIL_PRINCIPAL + "]')))=? OR lower(trim(json_extract(row_json,'$[" + COL_EMAIL_CONNEXION + "]')))=?) ORDER BY row_index LIMIT 1", e, e))[0];
  return r ? Number(r.row_index) : 0;
}

function lireLigne(coord, index) {
  const l = sqlRows(coord.sql.exec("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", index))[0];
  if (!l) return null;
  try { return { json: l.row_json, cells: JSON.parse(l.row_json) }; } catch (_) { return null; }
}

function resumeLigne(ligne) {
  const c = ligne ? ligne.cells : [];
  return { bossVaincus: Number(c[COL_BOSS_VAINCUS]) || 0, renaissances: Number(c[COL_RENAISSANCES]) || 0 };
}

/* La partie perdante : mise de côté 30 jours, puis sa ligne ne répond plus à aucune adresse (adresses d'archive), son pseudo est libéré. */
function mettreDeCoteLigne(coord, index, emailProprietaire, maintenant) {
  const ligne = lireLigne(coord, index);
  if (!ligne) return;
  sauvegarderSiBesoinLocalV1(coord, emailProprietaire, ligne.json, maintenant, "liaison-ecrasee");
  const archive = "archive-" + maintenant + "-" + index + "@" + DOMAINE_INVITE_V1;
  const cells = ligne.cells.slice();
  cells[COL_EMAIL_PRINCIPAL] = archive;
  cells[COL_EMAIL_CONNEXION] = archive;
  coord.sql.exec("UPDATE idle_catalog SET row_json=?,updated_at=? WHERE sheet_name='JOUEURS' AND row_index=?", JSON.stringify(cells), maintenant, index);
  try { coord.sql.exec("UPDATE idle_players SET email_primary=?,email_login=? WHERE source_row=?", archive, archive, index); } catch (_) { /* table de lecture rapide absente : rien à tenir à jour */ }
  coord.sql.exec("DELETE FROM idle_profiles WHERE email=?", sv(emailProprietaire).toLowerCase());
}

/*
 * Lie un compte Google (déjà vérifié par le Worker) à la partie de l'invité. choix : "" (premier appel), "invite" (garder la partie d'invité) ou "google" (garder la partie du compte Google).
 * Réponse : { ok:true, lie:true, garde } quand c'est fait ; { ok:true, conflit:{ invite:{…}, google:{…} } } quand les deux comptes ont une partie et que le joueur doit choisir ; { ok:false, code }.
 */
export function lierInviteGoogleIdleV1(coord, { emailInvite, emailGoogle, choix }, maintenant) {
  const inv = sv(emailInvite).toLowerCase();
  const goo = sv(emailGoogle).toLowerCase();
  if (!estAdresseInviteIdleV1(inv)) return { ok: false, code: "INVITE_REQUIS" };
  if (!goo || !goo.includes("@") || estAdresseInviteIdleV1(goo)) return { ok: false, code: "GOOGLE_REQUIS" };
  assurerTablesInviteIdleV1(coord.sql);
  const dejaInvite = liaisonPourAdresseIdleV1(coord, inv);
  if (dejaInvite) return dejaInvite.googleEmail === goo ? { ok: true, lie: true, garde: dejaInvite.canonique === goo ? "google" : "invite", dejaFait: true } : { ok: false, code: "INVITE_DEJA_LIE" };
  if (liaisonPourAdresseIdleV1(coord, goo)) return { ok: false, code: "GOOGLE_DEJA_LIE" };
  const indexInvite = indexLigneParAdresse(coord, inv);
  const indexGoogle = indexLigneParAdresse(coord, goo);
  const ligneInvite = indexInvite ? lireLigne(coord, indexInvite) : null;
  const ligneGoogle = indexGoogle ? lireLigne(coord, indexGoogle) : null;
  let canonique = inv;
  let garde = "invite";
  if (ligneInvite && ligneGoogle) {
    /* Deux parties : le joueur choisit (rien n'est modifié tant qu'il n'a pas choisi). */
    if (choix !== "invite" && choix !== "google") return { ok: true, conflit: { invite: resumeLigne(ligneInvite), google: resumeLigne(ligneGoogle) } };
    if (choix === "google") {
      mettreDeCoteLigne(coord, indexInvite, inv, maintenant);
      canonique = goo;
      garde = "google";
    } else {
      mettreDeCoteLigne(coord, indexGoogle, goo, maintenant);
    }
  } else if (ligneGoogle && !ligneInvite) {
    /* Seul le compte Google a une partie : l'invité (qui n'a encore rien joué) reprend la partie Google, son pseudo provisoire est libéré. */
    canonique = goo;
    garde = "google";
    coord.sql.exec("DELETE FROM idle_profiles WHERE email=?", inv);
  }
  coord.sql.exec("INSERT INTO idle_liaisons(google_email,invite_email,canonique,created_at) VALUES(?,?,?,?)", goo, inv, canonique, maintenant);
  return { ok: true, lie: true, garde };
}

/* Pour l'interface (Réglages) : cette adresse d'invité est-elle liée à un compte Google ? */
export function etatLiaisonInviteIdleV1(coord, emailInvite) {
  const l = liaisonPourAdresseIdleV1(coord, emailInvite);
  return { lie: Boolean(l), googleEmail: l ? l.googleEmail : "" };
}

