// Norman (2026-12-30) : une application hors ligne restée ancienne a renvoyé sa partie et effacé des chats, un portrait et une victoire contre Walderp.
// Le serveur refuse désormais tout envoi d'un moteur sous le minimum (idle-moteur-construction-v1.js), garde la partie refusée 30 jours et ne touche pas à la sienne.
// La référence ci-contre rappelle de monter le numéro quand le jeu se met à garder quelque chose de nouveau.
import "./_comptes-test.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { SorealIdleCoordinatorV1 } from "../src/index-idle-coordinator-v1.js";
import { exporterPourMoteurLocalV1, listerSauvegardesLocalesV1 } from "../src/idle-local-sync-v1.js";
import { MOTEUR_CONSTRUCTION_V1, MOTEUR_MINIMUM_V1 } from "../src/idle-moteur-construction-v1.js";
import { IDLE_DAYCARE_SKINS_V1 } from "../src/idle-daycare-skins-v1.js";
import { baseState } from "../src/idle-ngu-etat.js";

const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...b) { const st = db.prepare(q); if (/^\s*(select|pragma|with)/i.test(q)) return st.all(...b); st.run(...b); return []; } };
db.exec("CREATE TABLE IF NOT EXISTS legacy_rows(source_key TEXT,row_index INTEGER,values_json TEXT,imported_at INTEGER)");
const coord = new SorealIdleCoordinatorV1({ storage: { sql } }, {});
for (let i = 0; i < 15; i += 1) sql.exec("INSERT INTO migration_sources(source_key,status) VALUES(?,?)", "idle:s" + i, "DONE");
const src = fs.readFileSync(new URL("../tools/local-dev-server.mjs", import.meta.url), "utf8");
const HEADERS_ = new Function(src.match(/const HEADERS_ = (\[.*?\]);/)[1].replace(/^/, "return "))();
const feuille = (nom, lignes) => lignes.forEach((l, i) => sql.exec("INSERT INTO idle_catalog(sheet_name,row_index,row_json,updated_at) VALUES(?,?,?,?)", nom, i + 1, JSON.stringify(l), Date.now()));
feuille("JOUEURS", [HEADERS_]);
feuille("IDLE_BOUTIQUE", [["Type", "CoutBase", "Croissance", "BonusParNiveau"], ["production", 20, 1.6, 1], ["capacite", 20, 1.6, 1], ["puissance", 20, 1.6, 1]]);
const user = { email: "admin@soreal.test", emailConnexion: "admin@soreal.test", emails: ["admin@soreal.test"], prenom: "Norman" };
const T = coord.consumeLaunchTicketV1(coord.createLaunchTicketV1({ source: "tv", user }).ticket).sessionToken;
coord.runStandaloneSessionOperationV1({ sessionToken: T, operation: "obtenirEtatSorealIdle", args: [T] });
const e0 = exporterPourMoteurLocalV1(coord, T, "tel");
const ligne = JSON.parse(e0.joueurs.ligne);
const lireLigne = () => sql.exec("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", e0.joueurs.index)[0].row_json;
const pousser = async (corps) => (await coord.fetch(new Request("https://x/__soreal-idle-v1/local-push", { method: "POST", body: JSON.stringify({ sessionToken: T, appareil: "tel", depuis: e0.serveurAt, ...corps }) }))).json();

const envoi = ligne.slice(); envoi[15] = new Date(Date.now() + 5000).toISOString(); envoi[14] = 7;
const avant = lireLigne();
for (const moteur of [undefined, 0, MOTEUR_MINIMUM_V1 - 1]) {
  for (const extra of [{}, { choixAppareil: true }, { importPartie: true }]) {
    const r = await pousser({ cells: envoi, moteur, ...extra });
    assert.equal(r.ok, false, "envoi d'un moteur ancien refusé");
    assert.equal(r.error, "IDLE_MOTEUR_ANCIEN");
    assert.equal(r.conflit, true, "les anciennes pages s'arrêtent sur leur écran Recharger");
    assert.equal(lireLigne(), avant, "la partie du serveur n'est pas touchée");
  }
}
assert.equal(listerSauvegardesLocalesV1(coord, user.email).filter((s) => s.motif === "moteur-ancien").length, 1, "la partie refusée est gardée, une fois par jour");
assert.equal((await pousser({ cells: envoi, sauvegardeSeule: true })).ok, true, "une sauvegarde seule passe (jamais appliquée)");
const ok = await pousser({ cells: envoi, moteur: MOTEUR_CONSTRUCTION_V1, choixAppareil: true });
assert.equal(ok.ecrit, true, "le moteur actuel écrit");
assert.ok(MOTEUR_CONSTRUCTION_V1 >= MOTEUR_MINIMUM_V1);

/* Les trois envois possibles joignent le numéro. */
const lire = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");
assert.match(lire("../local/moteur-local-worker.js"), /moteur: MOTEUR_CONSTRUCTION_V1/);
assert.match(lire("../public/modules/apk-synchro-v1.js"), /moteur:etat\.moteur&&etat\.moteur\.construction/);
assert.match(lire("../../desktop/src/liaison.mjs"), /moteur: locale\.moteur/);

/* Rappel : ce que le jeu garde a changé → monter MOTEUR_CONSTRUCTION_V1 et MOTEUR_MINIMUM_V1, puis mettre la référence à jour. */
const forme = (o) => Object.keys(o).sort();
const etat = baseState(0);
const garde = {
  construction: MOTEUR_MINIMUM_V1,
  chatsDaycare: IDLE_DAYCARE_SKINS_V1.map((s) => s.id).sort(),
  etat: forme(etat),
  records: forme(etat.records || {})
};
const ref = new URL("./references/moteur-construction-v1.json", import.meta.url);
if (process.argv.includes("--ecrire")) fs.writeFileSync(ref, JSON.stringify(garde, null, 2) + "\n");
assert.deepEqual(garde, JSON.parse(fs.readFileSync(ref, "utf8")), "le jeu garde quelque chose de nouveau : monter les numéros d'idle-moteur-construction-v1.js (un ancien moteur l'effacerait), puis « node tests/idle-moteur-ancien-refuse-v1.test.mjs --ecrire »");
console.log("OK moteur ancien refusé");
