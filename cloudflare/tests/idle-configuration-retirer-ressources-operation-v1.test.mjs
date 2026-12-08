import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SorealIdleCoordinatorV1 } from "../src/index-idle-coordinator-v1.js";
import { runSorealIdleOperation } from "../src/idle-sqlite-runtime.js";

/*
 * Vraie opération : changer de configuration avec « retirer les ressources allouées » vide l'Entraînement de base (jeu : equipLoadout 3686), rend l'énergie à la réserve,
 * puis l'Insta Training Cap replace ses 6 par barre ouverte. Réglage éteint : rien ne bouge.
 */
const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...b) { const st = db.prepare(q); if (/^\s*(select|pragma|with)/i.test(q)) return st.all(...b); st.run(...b); return []; } };
db.exec("CREATE TABLE IF NOT EXISTS legacy_rows(source_key TEXT,row_index INTEGER,values_json TEXT,imported_at INTEGER)");
new SorealIdleCoordinatorV1({ storage: { sql } }, {});
for (let i = 0; i < 15; i += 1) sql.exec("INSERT INTO migration_sources(source_key,status) VALUES(?,?)", "idle:s" + i, "DONE");
const HEADERS = ["ID","Nom","Niveau","XP","Énergie","Énergie max","Prod/s","Force","Endurance","Organisation","Puissance","Boss actuel","PV boss","PV boss max","Boss vaincus","Dernière synchro","Public","Rang","Email principal","Email connexion","Pièces","Inventaire JSON","Équipement JSON","Améliorations JSON","Renaissances","Essence renaissance","PV joueur","PV joueur max","KO jusqu'à","Zone aventure","Progression aventure JSON","Points aventure","Dernière action aventure","Matériaux","Collection JSON","Date début","Capacité inventaire","Stats JSON"];
const feuille = (nom, lignes) => lignes.forEach((l, i) => sql.exec("INSERT INTO idle_catalog(sheet_name,row_index,row_json,updated_at) VALUES(?,?,?,?)", nom, i + 1, JSON.stringify(l), Date.now()));
feuille("JOUEURS", [HEADERS]);
feuille("IDLE_BOUTIQUE", [["Type", "CoutBase", "Croissance", "BonusParNiveau"], ["production", 20, 1.6, 1], ["capacite", 20, 1.6, 1], ["puissance", 20, 1.6, 1]]);
const user = { email: "technicien.soreal@gmail.com", emailConnexion: "technicien.soreal@gmail.com", emails: ["technicien.soreal@gmail.com"], prenom: "Norman" };
const op = (nom, ...args) => runSorealIdleOperation(sql, nom, ["local", ...args], user);
const lire = () => op("obtenirEtatSorealIdle");
const agir = (action) => { const r = op("agirProgressionSorealIdle", action); assert.ok(r.ok, JSON.stringify(r).slice(0, 400)); return r.joueur; };

lire();
const modifier = (f) => {
  const l = sql.exec("select rowid as id,row_json from idle_catalog where sheet_name='JOUEURS' and row_index>1")[0];
  const a = JSON.parse(l.row_json); const st = JSON.parse(a[37] || "{}");
  f(a, st);
  a[37] = JSON.stringify(st);
  db.prepare("update idle_catalog set row_json=? where rowid=?").run(JSON.stringify(a), l.id);
};
modifier((a, st) => {
  const m = (st.metaNgu = st.metaNgu || {});
  m.bonuses = Object.assign({}, m.bonuses, { expShop: Object.assign({}, m.bonuses?.expShop, { loadoutSlots: 1 }) });
  m.selloutShop = Object.assign({}, m.selloutShop, { purchases: { instaTrainingCap: 1 } });
});
let j = lire().joueur;
const cube = j.systemes.adventure.inventory.find((o) => o.definitionId === "tutorialCube");
assert.ok(cube);
agir({ action: "adventure", adventure: { action: "equip", id: cube.id, slot: "accessory" } });
agir({ action: "inventoryAuto", mode: "loadoutSave", index: 0 });

const placer = () => modifier((a, st) => {
  st.entrainementBase.skills.attaque_passive.allocation = 30;
  st.entrainementBase.skills.blocage.allocation = 0;
  a[4] = 5;
  if (st.metaNgu.resources?.energy) st.metaNgu.resources.energy.current = 5;
});
const alloc = (joueur, id) => joueur.basicTraining.skills.find((x) => x.id === id).allocation;

placer();
j = agir({ action: "inventoryAuto", mode: "loadoutApply", index: 0 });
assert.equal(alloc(j, "attaque_passive"), 30, "réglage éteint : rien n'est retiré");

agir({ action: "inventoryAuto", mode: "settings", unassignWhenSwapping: true });
placer();
j = agir({ action: "inventoryAuto", mode: "loadoutApply", index: 0 });
assert.equal(alloc(j, "attaque_passive"), 6);
const replacee = alloc(j, "attaque_passive") + alloc(j, "blocage");
assert.ok(j.energie >= 5 + 30 - replacee, "l'énergie revient à la réserve (moins ce que l'Insta Training Cap replace) : " + j.energie);
j = lire().joueur;
assert.equal(alloc(j, "attaque_passive"), 6, "tient à la synchro suivante");
console.log("idle-configuration-retirer-ressources-operation-v1: OK");
