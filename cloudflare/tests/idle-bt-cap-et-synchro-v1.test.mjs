/*
 * Basic Training, boutons comme dans le jeu (build 1260, relu 2026-12-08) :
 * - Cap (4359) : l'énergie de la barre est rendue, puis la barre prend le cap s'il reste plus que le cap, sinon ceil(cap / ceil(cap / libre)) ;
 * - « Sync Training » (4355 / 4357 / 4359, éteint par défaut) : +, − et Cap agissent aussi sur la compétence de même rang de l'autre colonne ; un + prend au plus la moitié du libre par colonne.
 */
import assert from "node:assert/strict";
import { lireUiComplet, extraireFonction } from "./_ui-sources.mjs";

const ui = lireUiComplet();
assert.ok(ui.includes("window.__syncBasicTrainingIdleV1__=function(actif){"), "interrupteur branché");
const pont = ui.slice(ui.indexOf("window.__syncBasicTrainingIdleV1__=function(actif){"));
const source = "const CLE_SYNC_BT_V1='soreal_idle_bt_sync_v1';\n" +
  ["capPoseBasicTrainingIdleV1_", "syncBasicTrainingActifIdleV1_", "jumelleBasicTrainingIdleV1_", "ajusterBasicTrainingIdleV120_"].map((x) => extraireFonction(ui, x)).join("\n") +
  "\n" + pont.slice(0, pont.indexOf("};") + 2);

function lancer({ sync, libre, entree, action, skills, id }) {
  const coffre = new Map(sync ? [["soreal_idle_bt_sync_v1", "1"]] : []);
  const localStorage = { getItem: (k) => (coffre.has(k) ? coffre.get(k) : null), setItem: (k, v) => coffre.set(k, v), removeItem: (k) => coffre.delete(k) };
  const idleEtat = { energie: libre, energieMax: 1e9 };
  const entier = (v) => Math.max(0, Math.floor(Number(v) || 0));
  const noms = ["window", "localStorage", "idleEtat", "idleEntier_", "basicTrainingIdleV120_", "skillBasicTrainingParIdIdleV120_", "inputBasicTrainingIdleV120_", "capBasicTrainingLocalIdleV120_",
    "messageFlottantIdleV32_", "jouerEffetAudioIdleV199_", "totalAllocationBasicTrainingIdleV120_", "allocationMetaEnergieIdleV1_", "rafraichirBasicTrainingIdleV120_", "rafraichirEnergieEtBoutonsIdleV9_", "programmerEnvoiBasicTrainingIdleV120_"];
  const fenetre = {};
  const f = new Function(...noms, source + "\nreturn ajusterBasicTrainingIdleV120_;")(fenetre, localStorage, idleEtat, entier, () => ({ skills }), (x) => skills.find((s) => s.id === x), () => entree, (s) => s.cap,
    () => {}, () => {}, () => skills.reduce((a, s) => a + s.allocation, 0), () => 0, () => {}, () => {}, () => {});
  f(id || "a0", action);
  return { alloc: skills.map((s) => s.allocation), libre: idleEtat.energie, fenetre, coffre };
}
const base = (a = 0, d = 0, defOuverte = true) => [
  { id: "a0", group: "attack", unlocked: true, allocation: a, cap: 100 },
  { id: "d0", group: "defense", unlocked: defOuverte, allocation: d, cap: 300 }
];

/* Cap */
assert.deepEqual(lancer({ action: "cap", libre: 500, entree: 1, skills: base() }).alloc, [100, 0], "plus que le cap : le cap");
assert.deepEqual(lancer({ action: "cap", libre: 60, entree: 1, skills: base() }).alloc, [50, 0], "cap 100, 60 libres : 50 (10 restent libres)");
assert.equal(lancer({ action: "cap", libre: 60, entree: 1, skills: base() }).libre, 10);
assert.deepEqual(lancer({ action: "cap", libre: 0, entree: 1, skills: base(2329) }).alloc, [100, 0], "surplus : la barre redescend au cap");
assert.deepEqual(lancer({ action: "cap", libre: 0, entree: 1, skills: base() }).alloc, [0, 0]);
assert.deepEqual(lancer({ action: "cap", libre: 100, entree: 1, skills: base() }).alloc, [100, 0]);

/* Sans synchro : l'autre colonne ne bouge pas */
assert.deepEqual(lancer({ action: "plus", libre: 500, entree: 400, skills: base() }).alloc, [400, 0]);
/* Avec synchro */
assert.deepEqual(lancer({ sync: true, action: "plus", libre: 500, entree: 400, skills: base() }).alloc, [250, 250], "au plus la moitié chacune");
assert.deepEqual(lancer({ sync: true, action: "plus", libre: 500, entree: 40, skills: base() }).alloc, [40, 40]);
assert.deepEqual(lancer({ sync: true, action: "plus", libre: 500, entree: 400, skills: base(0, 0, false) }).alloc, [250, 0], "compétence jumelle fermée : ignorée");
assert.deepEqual(lancer({ sync: true, action: "moins", libre: 0, entree: 50, skills: base(80, 20) }).alloc, [30, 0]);
assert.deepEqual(lancer({ sync: true, action: "cap", libre: 1000, entree: 1, skills: base() }).alloc, [100, 300]);
assert.deepEqual(lancer({ sync: true, action: "cap", libre: 1000, entree: 1, skills: base(), id: "d0" }).alloc, [100, 300], "dans les deux sens");
assert.deepEqual(lancer({ sync: true, action: "zero", libre: 0, entree: 1, skills: base(80, 20) }).alloc, [0, 20], "« 0 » reste propre à sa barre");

/* Réglage : éteint par défaut, préférence liée au compte */
const r = lancer({ action: "zero", libre: 0, entree: 1, skills: base() });
r.fenetre.__syncBasicTrainingIdleV1__(true);
assert.equal(r.coffre.get("soreal_idle_bt_sync_v1"), "1");
r.fenetre.__syncBasicTrainingIdleV1__(false);
assert.equal(r.coffre.has("soreal_idle_bt_sync_v1"), false);
assert.ok(ui.includes("Synchroniser attaque et défense"));
console.log("idle-bt-cap-et-synchro-v1 : OK");
