import "./_comptes-test.mjs";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SorealIdleCoordinatorV1 } from "../src/index-idle-coordinator-v1.js";
import { estAdresseInviteIdleV1 } from "../src/idle-invite-v1.js";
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
const cle = (n) => ({ a: "a", d: "d" }[n]).repeat(32);
const route = async (chemin, corps) => coordinator.fetch(new Request("https://idle.test/__soreal-idle-v1/" + chemin, { method: "POST", body: JSON.stringify(corps) })).then((r) => r.json());

/* Norman (2026-12-20) : l'administrateur voit qui a joué, en trois catégories (ouvriers, Google relié « pseudo + adresse », sans adresse « pseudo seul »). */
sessionApp(ADMIN, "Norman");
const zoe = sessionGoogle("zoe@gmail.com", "Zoé Martin");
appeler(zoe, "obtenirAccesSorealIdle");   /* le profil n'existe qu'une fois la partie jouée */
const alice = await coordinator.creerInviteSessionV1({ cle: cle("a"), pseudo: "Alice" });
const bob = await coordinator.creerInviteSessionV1({ cle: cle("d"), pseudo: "Bob le Brave" });
assert.equal(coordinator.lierInviteGoogleSessionV1({ sessionToken: bob.sessionToken, email: "bob@gmail.com" }).ok, true);

const r = await route("joueurs-admin", {});
assert.equal(r.ok, true);
assert.deepEqual(r.ouvriers.map((x) => x.nom), ["Norman"], "ouvrier : son prénom");
assert.deepEqual(r.google.map((x) => [x.nom, x.email]), [["Bob le Brave", "bob@gmail.com"], ["Zoé Martin", "zoe@gmail.com"]], "Google relié : pseudo (ou nom Google) + adresse ; l'invité relié ne compte qu'une fois");
assert.deepEqual(r.invites, [{ nom: "Alice" }], "sans adresse : pseudo seulement, rien d'autre");
assert.ok(!JSON.stringify(r.invites).includes("@") && !JSON.stringify(r.ouvriers).includes("@"), "aucune adresse hors de la catégorie Google");

/* Route publique : administrateur seul. */
const entree = (await import("node:fs")).readFileSync(new URL("../src/idle-worker-entry-v1.js", import.meta.url), "utf8");
assert.ok(/pathname === "\/api\/v1\/admin\/joueurs"\) \{\s*if \(!\(await idleEstAdminV1\(request, env\)\)\) return idleJsonV1\(\{ ok: false, error: "SOREAL_IDLE_ADMIN_REQUIS" \}, 403\)/.test(entree), "route réservée à l'administrateur");
const mod = (await import("node:fs")).readFileSync(new URL("../public/modules/joueurs-admin-v1.js", import.meta.url), "utf8");
assert.ok(mod.includes("Ouvriers de Soreal") && mod.includes("/api/v1/admin/joueurs") && mod.includes("pageHtml"), "module client : trois catégories, lecture serveur, carte du menu Admin");
assert.ok((await import("node:fs")).readFileSync(new URL("../public/modules/admin-histoires-v1.js", import.meta.url), "utf8").includes("__SOREAL_IDLE_JOUEURS_ADMIN_V1__"), "carte dans le menu Admin");
console.log("idle-joueurs-admin-v1: OK");
