import "./_comptes-test.mjs";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SorealIdleCoordinatorV1 } from "../src/index-idle-coordinator-v1.js";
import { estAdresseInviteIdleV1 } from "../src/idle-invite-v1.js";

/*
 * Norman (2026-12-19) : jouer SANS compte Google (pseudo seul), lier Google plus tard pour retrouver sa partie ailleurs ; les joueurs Google d'avant ne voient aucune différence ; le jeu n'est plus jamais fermé.
 */
const ADMIN = "admin@soreal.test";
const db = new DatabaseSync(":memory:");
const sql = {
  exec(query, ...bindings) {
    const statement = db.prepare(query);
    if (/^\s*(select|pragma|with)/i.test(query)) return statement.all(...bindings);
    statement.run(...bindings);
    return [];
  }
};
db.exec("CREATE TABLE IF NOT EXISTS legacy_rows(source_key TEXT,row_index INTEGER,values_json TEXT,imported_at INTEGER)");
const coordinator = new SorealIdleCoordinatorV1({ storage: { sql } }, {});
for (let i = 0; i < 15; i += 1) sql.exec("INSERT INTO migration_sources(source_key,status) VALUES(?,?)", "idle:s" + i, "DONE");
const HEADERS = ["ID","Nom","Niveau","XP","Énergie","Énergie max","Prod/s","Force","Endurance","Organisation","Puissance","Boss actuel","PV boss","PV boss max","Boss vaincus","Dernière synchro","Public","Rang","Email principal","Email connexion","Pièces","Inventaire JSON","Équipement JSON","Améliorations JSON","Renaissances","Essence renaissance","PV joueur","PV joueur max","KO jusqu'à","Zone aventure","Progression aventure JSON","Points aventure","Dernière action aventure","Matériaux","Collection JSON","Date début","Capacité inventaire","Stats JSON"];
sql.exec("INSERT INTO idle_catalog(sheet_name,row_index,row_json,updated_at) VALUES('JOUEURS',1,?,?)", JSON.stringify(HEADERS), Date.now());

function sessionApp(email, prenom, extra = {}) {
  const ticket = coordinator.createLaunchTicketV1({ source: "tv", user: { email, emailConnexion: email, emails: [email], prenom, ...extra } });
  assert.equal(ticket.ok, true);
  return coordinator.consumeLaunchTicketV1(ticket.ticket).sessionToken;
}
function sessionGoogle(email, nom) {
  const r = coordinator.createGoogleSessionV1({ email, nom, sub: "s-" + email });
  assert.equal(r.ok, true);
  return r.sessionToken;
}
function appeler(token, operation, args = []) {
  return coordinator.runStandaloneSessionOperationV1({ sessionToken: token, operation, args: [token, ...args] });
}

const cle = (n) => ({ a: "a", b: "b", c: "c", d: "d", e: "e", f: "f", g: "1", h: "2" }[n]).repeat(32);
const route = async (chemin, corps) => coordinator.fetch(new Request("https://idle.test/__soreal-idle-v1/" + chemin, { method: "POST", body: JSON.stringify(corps) })).then((r) => r.json());
const ligneDe = (email) => db.prepare("SELECT row_index,row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index>=2 AND (lower(json_extract(row_json,'$[18]'))=? OR lower(json_extract(row_json,'$[19]'))=?)").get(email, email);

// 1. création : pseudo valide, unique, clé obligatoire
{
  const refus = await coordinator.creerInviteSessionV1({ cle: "xyz", pseudo: "Alice" });
  assert.equal(refus.code, "INVITE_CLE_INVALIDE");
  assert.equal((await coordinator.creerInviteSessionV1({ cle: cle("a"), pseudo: "ab" })).code, "PSEUDO_TROP_COURT");
  const a = await coordinator.creerInviteSessionV1({ cle: cle("a"), pseudo: "Alice" });
  assert.equal(a.ok, true);
  assert.equal(a.pseudo, "Alice");
  assert.equal((await coordinator.creerInviteSessionV1({ cle: cle("b"), pseudo: "alice" })).code, "PSEUDO_PRIS", "pseudo unique");
  assert.equal((await coordinator.creerInviteSessionV1({ cle: cle("a"), pseudo: "Autre" })).code, "INVITE_CLE_DEJA_UTILISEE");
  // l'invité joue tout de suite : accès toujours ouvert, jamais d'adresse montrée
  const acces = appeler(a.sessionToken, "obtenirAccesSorealIdle");
  assert.equal(acces.autorise, true, "un invité joue sans compte");
  appeler(a.sessionToken, "definirAutoBossSuivantSorealIdle", [true]);
  const id = appeler(a.sessionToken, "obtenirIdentiteSorealIdle");
  assert.equal(id.invite, true);
  assert.equal(id.lie, false);
  assert.equal(id.email, "", "l'adresse fictive n'est jamais montrée");
  assert.equal(id.pseudo, "Alice");
  assert.equal(id.nomAffiche, "Alice");
}

// 2. reconnexion silencieuse par la clé (jamais de nouvelle connexion)
{
  const r = await coordinator.connecterInviteSessionV1({ cle: cle("a") });
  assert.equal(r.ok, true);
  assert.equal(appeler(r.sessionToken, "obtenirIdentiteSorealIdle").pseudo, "Alice", "même joueur, même partie");
  assert.equal((await coordinator.connecterInviteSessionV1({ cle: cle("c") })).code, "INVITE_INCONNU");
  assert.equal((await coordinator.connecterInviteSessionV1({ cle: "" })).ok, false);
  const stocke = db.prepare("SELECT cle_hash FROM idle_invites").all().map((l) => l.cle_hash).join();
  assert.ok(!stocke.includes(cle("a")), "le serveur ne garde que l'empreinte de la clé");
}

// 3. les joueurs Google d'avant : aucune différence tant qu'aucune liaison n'existe
{
  const zoe = sessionGoogle("zoe.joueuse@gmail.com", "Zoé Dupont");
  assert.equal(appeler(zoe, "obtenirAccesSorealIdle").autorise, true);
  const u = coordinator.standaloneSessionV1(zoe).user;
  assert.deepEqual({ ...u }, { email: "zoe.joueuse@gmail.com", emailConnexion: "zoe.joueuse@gmail.com", emails: ["zoe.joueuse@gmail.com"], prenom: "Joueur", name: "Zoé Dupont", role: "externe", externe: true, idleTrophee: false });
  const id = appeler(zoe, "obtenirIdentiteSorealIdle");
  assert.equal(id.invite, false);
  assert.equal(id.email, "zoe.joueuse@gmail.com");
}

// 4. liaison sans conflit : la partie de l'invité devient celle du compte Google
{
  const b = await coordinator.creerInviteSessionV1({ cle: cle("d"), pseudo: "Bob le Brave" });
  appeler(b.sessionToken, "definirAutoBossSuivantSorealIdle", [true]);
  const ligneAvant = ligneDe(coordinator.standaloneSessionV1(b.sessionToken).user.email).row_index;
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: b.sessionToken, email: "bob@gmail.com" }).garde, "invite");
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: b.sessionToken, email: "autre@gmail.com" }).code, "INVITE_DEJA_LIE");
  const g = sessionGoogle("bob@gmail.com", "Bob Martin");
  const u = coordinator.standaloneSessionV1(g).user;
  assert.equal(u.externe, true);
  assert.ok(u.emails.includes("bob@gmail.com"));
  assert.ok(u.emails.some(estAdresseInviteIdleV1), "la même partie répond aux deux adresses");
  assert.equal(appeler(g, "obtenirIdentiteSorealIdle").pseudo, "Bob le Brave", "pseudo de la partie gardé");
  assert.equal(ligneDe(coordinator.standaloneSessionV1(b.sessionToken).user.email).row_index, ligneAvant, "aucune ligne créée ni déplacée par la liaison");
  const b2 = await coordinator.connecterInviteSessionV1({ cle: cle("d") });
  assert.equal(appeler(b2.sessionToken, "obtenirIdentiteSorealIdle").lie, true);
  assert.equal(appeler(b2.sessionToken, "obtenirIdentiteSorealIdle").email, "bob@gmail.com");
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: (await coordinator.creerInviteSessionV1({ cle: cle("e"), pseudo: "Eve la Fee" })).sessionToken, email: "bob@gmail.com" }).code, "GOOGLE_DEJA_LIE");
}

// 5. liaison avec deux parties : le joueur choisit, l'autre est gardée 30 jours
{
  const zed = sessionGoogle("zed@gmail.com", "Zed");
  appeler(zed, "definirAutoBossSuivantSorealIdle", [true]);
  const ligneGoogle = ligneDe("zed@gmail.com").row_index;
  const c = await coordinator.creerInviteSessionV1({ cle: cle("f"), pseudo: "Cora la Rapide" });
  appeler(c.sessionToken, "definirAutoBossSuivantSorealIdle", [true]);
  const emailInvite = coordinator.standaloneSessionV1(c.sessionToken).user.email;
  const ligneInvite = ligneDe(emailInvite).row_index;
  assert.notEqual(ligneInvite, ligneGoogle);
  const demande = coordinator.lierInviteGoogleSessionV1({ sessionToken: c.sessionToken, email: "zed@gmail.com" });
  assert.equal(demande.ok, true);
  assert.ok(demande.conflit && demande.conflit.invite && demande.conflit.google, "sans choix, rien n'est modifié : les deux résumés sont donnés");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM idle_liaisons").get().n, 1, "aucune liaison créée avant le choix (seule celle du test 4)");
  const fait = coordinator.lierInviteGoogleSessionV1({ sessionToken: c.sessionToken, email: "zed@gmail.com", choix: "invite" });
  assert.equal(fait.garde, "invite");
  assert.equal(ligneDe(emailInvite).row_index, ligneInvite, "la partie de l'invité est gardée");
  const zed2 = sessionGoogle("zed@gmail.com", "Zed");
  assert.equal(coordinator.standaloneSessionV1(zed2).user.email, emailInvite, "le compte Google ouvre maintenant la partie de l'invité");
  const sauvegarde = db.prepare("SELECT motif FROM idle_sauvegardes_locales WHERE motif='liaison-ecrasee'").all();
  assert.equal(sauvegarde.length, 1, "l'autre partie est mise de côté (30 jours)");
  const reste = db.prepare("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?").get(ligneGoogle);
  assert.ok(JSON.parse(reste.row_json)[18].startsWith("archive-"), "la partie écartée ne répond plus à aucune adresse");
}
{
  const gil = sessionGoogle("gil@gmail.com", "Gil");
  appeler(gil, "definirAutoBossSuivantSorealIdle", [true]);
  const ligneGoogle = ligneDe("gil@gmail.com").row_index;
  const h = await coordinator.creerInviteSessionV1({ cle: cle("g"), pseudo: "Hugo Dupré" });
  appeler(h.sessionToken, "definirAutoBossSuivantSorealIdle", [true]);
  const fait = coordinator.lierInviteGoogleSessionV1({ sessionToken: h.sessionToken, email: "gil@gmail.com", choix: "google" });
  assert.equal(fait.garde, "google");
  const h2 = await coordinator.connecterInviteSessionV1({ cle: cle("g") });
  assert.equal(coordinator.standaloneSessionV1(h2.sessionToken).user.email, "gil@gmail.com", "l'invité joue maintenant la partie Google");
  assert.equal(ligneDe("gil@gmail.com").row_index, ligneGoogle);
}
// 6. seul le compte Google a une partie : l'invité (qui n'a rien joué) la reprend
{
  const ida = sessionGoogle("ida@gmail.com", "Ida");
  appeler(ida, "definirAutoBossSuivantSorealIdle", [true]);
  const i = await coordinator.creerInviteSessionV1({ cle: cle("h"), pseudo: "Ivan le Fou" });
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: i.sessionToken, email: "ida@gmail.com" }).garde, "google");
}

// 7. rien d'autre qu'un invité ne peut lier
{
  const zoe = sessionGoogle("zoe.joueuse@gmail.com", "Zoé Dupont");
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: zoe, email: "x@gmail.com" }).code, "INVITE_REQUIS");
  assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: "faux", email: "x@gmail.com" }).ok, false);
}

// 8. l'ancien interrupteur d'accès public n'existe plus dans l'interface ; l'opération reste, sans effet
{
  const admin = sessionApp(ADMIN, "Norman");
  assert.deepEqual({ ...appeler(admin, "definirAccesPublicSorealIdle", [false]) }, { ok: true, accesPublic: true });
}
console.log("idle-invite-v1 : ok");
