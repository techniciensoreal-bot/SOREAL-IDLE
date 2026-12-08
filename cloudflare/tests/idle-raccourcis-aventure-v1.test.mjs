import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { applyIdleNguAction, normalizeIdleNguState } from "../src/idle-ngu-progression.js";

/*
 * Norman (2026-12-08) : « Corrige tout comme le vrai jeu ». Raccourcis de Character::Update (build 1260) : attaques et zones sur la page Aventure, clic droit sur les flèches de zone,
 * touche F (reprendre la 3e ressource). Jamais pendant une saisie, une fenêtre ouverte ou avec Ctrl / Alt / Cmd ; R et T gardent leur rôle partout ailleurs que sur la page Aventure.
 */
const appels = [];
const ecoutes = {};
let modale = null;
let sousSouris = null;
const REG = {
  idleEtat: {}, idleMenuActifV28: "aventure", idleVueAventureV1: "zones",
  aventureMetaIdleV47_: () => ({ selectedZone: REG.zone, zones: [{ id: "safe", unlocked: true }, { id: "z1", unlocked: true }, { id: "z2", unlocked: true }, { id: "z3", unlocked: false }] }),
  selectionnerZoneAdventureIdleV47_: (id) => { appels.push("zone:" + id); REG.zone = id; },
  utiliserCompetenceAdventureIdleV3_: (id) => appels.push("skill:" + id),
  basculerIdleModeAdventureIdleV3_: () => appels.push("idle"),
  zone: "z1"
};
const contexte = {
  PAGE_ACTIVE: "idle",
  document: {
    addEventListener: (type, f) => { (ecoutes[type] = ecoutes[type] || []).push(f); },
    querySelectorAll: () => (modale ? [modale] : []),
    elementFromPoint: () => sousSouris
  }
};
contexte.window = contexte;
contexte.window.__SOREAL_IDLE_REG__ = REG;
vm.runInNewContext(readFileSync("cloudflare/public/modules/raccourcis-clavier-v1.js", "utf8"), contexte);

function touche(code, extra = {}) {
  const ev = { code, target: { tagName: "DIV" }, preventDefault() { this.defaultPrevented = true; }, ...extra };
  for (const f of ecoutes.keydown) f(ev);
  return ev;
}
const vider = () => appels.splice(0);

/* Correspondance exacte du jeu (positions d'un clavier américain). */
const attendu = { KeyW: "regular", KeyE: "strong", KeyR: "parry", KeyT: "piercing", KeyY: "ultimate", KeyA: "block", KeyS: "defensiveBuff", KeyD: "heal", KeyF: "offensiveBuff", KeyG: "charge", KeyH: "ultimateBuff", KeyZ: "paralyze", KeyX: "hyperRegen", KeyC: "beastMode", KeyV: "megaBuff", KeyB: "ohShit" };
for (const [code, id] of Object.entries(attendu)) {
  assert.ok(touche(code).defaultPrevented);
  assert.deepEqual(vider(), ["skill:" + id], code);
}
touche("KeyQ");
assert.deepEqual(vider(), ["idle"]);

/* Flèches : pas à pas, sans boucler, jamais vers une zone fermée. */
touche("ArrowRight"); assert.deepEqual(vider(), ["zone:z2"]);
touche("ArrowRight"); assert.deepEqual(vider(), []);
touche("ArrowLeft"); touche("ArrowLeft"); touche("ArrowLeft"); assert.deepEqual(vider(), ["zone:z1", "zone:safe"]);
REG.idleVueAventureV1 = "titans";
touche("ArrowRight"); assert.deepEqual(vider(), [], "pas de flèches sur la vue Titans");
REG.idleVueAventureV1 = "zones";

/* Jamais pendant une saisie, une fenêtre, une répétition, avec Ctrl / Alt / Cmd, ni sur une autre page. */
for (const extra of [{ target: { tagName: "INPUT" } }, { target: { tagName: "TEXTAREA" } }, { target: { tagName: "DIV", isContentEditable: true } }, { ctrlKey: true }, { altKey: true }, { metaKey: true }, { repeat: true }]) {
  assert.ok(!touche("KeyR", extra).defaultPrevented);
}
assert.ok(!touche("F5").defaultPrevented);
modale = { getClientRects: () => [{}] };
touche("KeyW");
modale = { getClientRects: () => [] };
assert.deepEqual(vider(), [], "une fenêtre ouverte bloque les raccourcis");
touche("KeyW"); assert.deepEqual(vider(), ["skill:regular"], "une fenêtre masquée ne bloque rien");
modale = null;
REG.idleMenuActifV28 = "combat";
touche("KeyW"); touche("ArrowRight"); assert.deepEqual(vider(), []);
REG.idleMenuActifV28 = "aventure";

/* Souris sur l'inventaire (même page chez SOREAL) : ses cinq touches lui reviennent. */
for (const f of ecoutes.pointermove) f({ pointerType: "mouse", clientX: 10, clientY: 10 });
sousSouris = { closest: (s) => (s === ".soreal-idle-v151-inventory-columns" ? {} : null) };
for (const code of ["KeyA", "KeyD", "KeyQ", "KeyW", "KeyE"]) touche(code);
assert.deepEqual(vider(), []);
touche("KeyS"); assert.deepEqual(vider(), ["skill:defensiveBuff"]);
sousSouris = null;

/* Clic droit sur les flèches : Zone sûre à gauche, zone la plus haute ouverte à droite. */
const gauche = {}, droite = {};
const picker = { querySelectorAll: () => [gauche, droite] };
for (const b of [gauche, droite]) b.closest = (s) => (s === ".soreal-idle-zone-arrow-v1" ? b : picker);
const clicDroit = (b) => { const ev = { target: b, preventDefault() { this.p = true; }, stopPropagation() {} }; for (const f of ecoutes.contextmenu) f(ev); return ev; };
REG.zone = "z1";
assert.ok(clicDroit(droite).p); assert.deepEqual(vider(), ["zone:z2"]);
clicDroit(gauche); assert.deepEqual(vider(), ["zone:safe"]);

/* Touches R / T / F de reprise : rien sur la page Aventure, F demande la 3e ressource seulement si elle est découverte. */
const ui = readFileSync("cloudflare/public/modules/ui-aventure-2-v1.js", "utf8");
const bloc = ui.slice(ui.indexOf("function installerRaccourcisReprendreIdleV1_"), ui.indexOf("function rendreSetsIdleV25_"));
const envois = [];
let reprendre = null;
const ctx2 = {
  PAGE_ACTIVE: "idle", SOREAL_SESSION: "s", toastIdleV5_: () => {},
  document: { addEventListener: (_t, f) => { reprendre = f; } },
  REG: { idleMenuActifV28: "hacks", idleEtat: { systemes: { ressourcesDecouvertes: {}, resourceInfo: { magic: {} } } } }
};
ctx2.window = { __actionMetaV47__: (p) => envois.push(p.resource) };
vm.runInNewContext(bloc + "\ninstallerRaccourcisReprendreIdleV1_();", ctx2);
const appuyer = (key) => reprendre({ key, target: { tagName: "DIV" }, preventDefault() {} });
appuyer("f"); assert.deepEqual(envois, [], "3e ressource pas découverte : F ne fait rien");
ctx2.REG.idleEtat.systemes.ressourcesDecouvertes.r3 = true;
appuyer("f"); appuyer("r"); appuyer("t");
assert.deepEqual(envois.splice(0), ["r3", "energy", "magic"]);
ctx2.REG.idleMenuActifV28 = "aventure";
appuyer("f"); appuyer("r"); appuyer("t");
assert.deepEqual(envois, [], "page Aventure : R, T et F sont des attaques");

/* Moteur : F rend toute la Resource 3 des Hacks et des souhaits, refusée tant qu'elle n'est pas découverte. */
const contexteNgu = { bosses: 4 };
const neuf = normalizeIdleNguState({}, contexteNgu, 1_000_000);
assert.throws(() => applyIdleNguAction(neuf, { action: "reclaimResource", resource: "r3" }, contexteNgu, 1_000_000), /RESSOURCE_INVALIDE/);
neuf.systems.hacks.unlocked = true;
neuf.systems.hacks.allocation.r3 = 7;
neuf.resources.r3.cap = 100;
neuf.resources.r3.current = 3;
const apres = applyIdleNguAction(neuf, { action: "reclaimResource", resource: "r3" }, contexteNgu, 1_000_000);
const etat = apres.state || apres;
assert.equal(etat.systems.hacks.allocation.r3, 0);
assert.ok(etat.resources.r3.current >= 10);

assert.ok(readFileSync("cloudflare/public/index.html", "utf8").includes("/modules/raccourcis-clavier-v1.js?v="));
console.log("idle-raccourcis-aventure-v1: OK");
