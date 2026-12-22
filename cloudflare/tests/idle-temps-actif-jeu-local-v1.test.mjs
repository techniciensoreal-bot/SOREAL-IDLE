import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { SorealIdleCoordinatorV1 } from "../src/index-idle-coordinator-v1.js";
import { exporterPourMoteurLocalV1, recevoirDuMoteurLocalV1 } from "../src/idle-local-sync-v1.js";

/* Temps de jeu actif (Norman, 2026-12-22) : compté par le serveur seul, un envoi du jeu local (valeur ancienne) ne le ramène jamais en arrière. */
const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...b) { const st = db.prepare(q); if (/^\s*(select|pragma|with)/i.test(q)) return st.all(...b); st.run(...b); return []; } };
db.exec("CREATE TABLE IF NOT EXISTS legacy_rows(source_key TEXT,row_index INTEGER,values_json TEXT,imported_at INTEGER)");
const coord = new SorealIdleCoordinatorV1({ storage: { sql } }, {});
for (let i = 0; i < 15; i += 1) sql.exec("INSERT INTO migration_sources(source_key,status) VALUES(?,?)", "idle:s" + i, "DONE");
const src = fs.readFileSync(new URL("../tools/local-dev-server.mjs", import.meta.url), "utf8");
const HEADERS_ = new Function(src.match(/const HEADERS_ = (\[.*?\]);/)[1].replace(/^/, "return ")) ();
HEADERS_.splice(0, 0); // en-têtes tels que le serveur de test les pose
const feuille = (nom, lignes) => lignes.forEach((l, i) => sql.exec("INSERT INTO idle_catalog(sheet_name,row_index,row_json,updated_at) VALUES(?,?,?,?)", nom, i + 1, JSON.stringify(l), Date.now()));
feuille("JOUEURS", [HEADERS_]);
feuille("IDLE_BOUTIQUE", [["Type", "CoutBase", "Croissance", "BonusParNiveau"], ["production", 20, 1.6, 1], ["capacite", 20, 1.6, 1], ["puissance", 20, 1.6, 1]]);

const user = { email: "technicien.soreal@gmail.com", emailConnexion: "technicien.soreal@gmail.com", emails: ["technicien.soreal@gmail.com"], prenom: "Norman" };
const autre = { email: "autre@example.com", emailConnexion: "autre@example.com", emails: ["autre@example.com"], prenom: "Autre" };
const jeton = (u) => coord.consumeLaunchTicketV1(coord.createLaunchTicketV1({ source: "tv", user: u }).ticket).sessionToken;
const T = jeton(user);
coord.runStandaloneSessionOperationV1({ sessionToken: T, operation: "obtenirEtatSorealIdle", args: [T] });

// Export : la ligne du joueur + les catalogues, jamais la ligne d'un autre joueur.
const exp = exporterPourMoteurLocalV1(coord, T);
assert.equal(exp.ok, true);
const ligne = JSON.parse(exp.joueurs.ligne);
const lire = () => JSON.parse(sql.exec("SELECT row_json FROM idle_catalog WHERE sheet_name='JOUEURS' AND row_index=?", exp.joueurs.index)[0].row_json);
const actif = () => JSON.parse(lire()[37]).tempsActifSec || 0;
/* Le serveur a crédité 5 000 s après l'export : la page envoie encore son ancienne valeur. */
const credite = lire(); const st = JSON.parse(credite[37]); st.tempsActifSec = 5000; credite[37] = JSON.stringify(st);
sql.exec("UPDATE idle_catalog SET row_json=? WHERE sheet_name='JOUEURS' AND row_index=?", JSON.stringify(credite), exp.joueurs.index);
const envoi = ligne.slice(); envoi[15] = new Date(Date.now() + 2000).toISOString(); envoi[10] = 222;
assert.equal(recevoirDuMoteurLocalV1(coord, { sessionToken: T, cells: envoi }).ecrit, true);
assert.equal(lire()[10], 222, "la progression de la page est enregistrée");
assert.equal(actif(), 5000, "le temps actif du serveur est gardé");
/* Une valeur plus grande venue de la page n'est pas perdue. */
const plus = lire(); const st2 = JSON.parse(plus[37]); st2.tempsActifSec = 9000; plus[37] = JSON.stringify(st2); plus[15] = new Date(Date.now() + 4000).toISOString();
assert.equal(recevoirDuMoteurLocalV1(coord, { sessionToken: T, cells: plus }).ecrit, true);
assert.equal(actif(), 9000);
console.log("idle-temps-actif-jeu-local-v1: OK");
