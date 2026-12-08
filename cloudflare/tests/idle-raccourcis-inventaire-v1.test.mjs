import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-12-08) : raccourcis d'inventaire du jeu (ItemController::OnPointerClick / Update, Character::Update menus 4 et 39) : Maj + clic protège, Ctrl + clic consomme / jette,
 * survol + A / D seulement si le réglage est activé (désactivé par défaut), touches 1 à 0 = pages du sac, flèches = salon des barbes.
 */
const appels = [];
const ecoutes = {};
const stockage = new Map();
const inventaire = [
  { id: "pendant", definitionId: "forestPendant", level: 100 },
  { id: "liquide", definitionId: "mysteriousRedLiquid", level: 0, consumable: true },
  { id: "boost", definitionId: "boostPower1", kind: "boost", level: 0 },
  { id: "casque", definitionId: "casque", level: 3 },
  { id: "protege", definitionId: "casque", level: 3, locked: true }
];
const aventure = { inventory: inventaire, itemCatalog: { forestPendant: { evolutionTo: "ascended" } }, cube: { unlocked: false } };
const noter = (nom) => (...a) => appels.push([nom, ...a].join(":"));
const REG = {
  idleEtat: { systemes: {} }, idleMenuActifV28: "aventure",
  aventureMetaIdleV47_: () => aventure,
  deblocageParObjetIdleV1_: () => null,
  transformerObjetAdventureIdleV4_: noter("transformer"),
  consommerObjetSkillAdventureIdleV4_: noter("boire"),
  boosterCubeAdventureIdleV47_: noter("cube"),
  supprimerObjetAdventureIdleV165_: noter("jeter"),
  basculerVerrouObjetAdventureIdleV165_: noter("verrou"),
  changerPageSacV1_: noter("page")
};
let sousSouris = null;
let pages = 3;
let onglets = [];
const contexte = {
  localStorage: { getItem: (k) => (stockage.has(k) ? stockage.get(k) : null), setItem: (k, v) => stockage.set(k, String(v)) },
  __SOREAL_IDLE_REG__: REG,
  __actionMetaV47__: (p) => appels.push("meta:" + p.mode + ":" + (p.targetId || p.itemId)),
  __SOREAL_IDLE_BARBES_PAGE_V1__: { choisir: noter("salon") },
  document: {
    addEventListener: (t, f) => { (ecoutes[t] = ecoutes[t] || []).push(f); },
    querySelectorAll: (s) => (s === ".barbes-onglet-v1" ? onglets : []),
    querySelector: () => (pages > 1 ? { textContent: "Page 1 / " + pages } : null),
    getElementById: () => ({}),
    elementFromPoint: () => sousSouris
  }
};
contexte.window = contexte;
for (const f of ["raccourcis-clavier-v1.js", "raccourcis-inventaire-v1.js"]) vm.runInNewContext(readFileSync("cloudflare/public/modules/" + f, "utf8"), contexte);
const vider = () => appels.splice(0);
const api = contexte.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__;

/* Ctrl + clic : transformer, sinon utiliser, sinon Cube, sinon corbeille ; jamais un objet protégé. */
assert.equal(api.consommer("pendant"), "transformer");
assert.equal(api.consommer("liquide"), "utiliser");
assert.equal(api.consommer("boost"), "jeter");
aventure.cube.unlocked = true;
assert.equal(api.consommer("boost"), "cube");
assert.equal(api.consommer("casque"), "jeter");
assert.equal(api.consommer("protege"), "");
assert.deepEqual(vider(), ["transformer:pendant", "boire:liquide", "jeter:boost", "cube:boost", "jeter:casque"]);

/* Maj + clic et Ctrl + clic passent avant les gestes du sac ; un clic simple n'est pas touché. */
const carte = (id) => { const el = { getAttribute: () => id }; el.closest = (s) => (s.startsWith(".soreal-idle-v138-bag-card") ? el : {}); return el; };
const pointeur = (id, extra) => { const ev = { button: 0, target: carte(id), preventDefault() { this.p = true; }, stopImmediatePropagation() {}, ...extra }; for (const f of ecoutes.pointerdown) f(ev); return ev; };
assert.ok(!pointeur("casque", {}).p);
assert.ok(pointeur("casque", { shiftKey: true }).p);
pointeur("protege", { shiftKey: true });
pointeur("casque", { ctrlKey: true });
assert.deepEqual(vider(), ["verrou:casque:true", "verrou:protege:false", "jeter:casque"]);

/* Cartes (DeckPodUI::OnPointerClick) : Maj + clic protège, Ctrl + clic jette (jamais une carte protégée) ; clic simple et boutons de la carte intacts. */
const meta = [];
contexte.__actionMetaV47__ = (p) => meta.push(p.action + ":" + p.mode + ":" + p.cardId);
const carteDeck = (id, protegee, surBouton) => {
  const el = { getAttribute: (n) => (n === "data-card-id" ? id : n === "data-card-protegee" ? (protegee ? "1" : "0") : null) };
  return { closest: (s) => (s === "button" ? (surBouton ? {} : null) : s === ".cv1-case[data-card-id]" ? el : null) };
};
const surCarte = (cible, extra) => { const ev = { button: 0, target: cible, preventDefault() { this.p = true; }, stopImmediatePropagation() {}, ...extra }; for (const f of ecoutes.pointerdown) f(ev); return ev; };
assert.ok(!surCarte(carteDeck("carte-1", false), {}).p);
assert.ok(!surCarte(carteDeck("carte-1", false, true), { ctrlKey: true }).p);
assert.ok(surCarte(carteDeck("carte-1", false), { shiftKey: true }).p);
surCarte(carteDeck("carte-1", false), { ctrlKey: true });
surCarte(carteDeck("carte-2", true), { metaKey: true });
surCarte(carteDeck("carte-2", true), { shiftKey: true });
assert.deepEqual(meta, ["cards:protect:carte-1", "cards:yeet:carte-1", "cards:protect:carte-2"]);
assert.ok(readFileSync("cloudflare/public/modules/cards-page-v1.js", "utf8").includes('data-card-protegee="'));
contexte.__actionMetaV47__ = (p) => appels.push("meta:" + p.mode + ":" + (p.targetId || p.itemId));

/* Survol + A / D : désactivé par défaut. */
const clavier = (code) => { const ev = { code, target: { tagName: "DIV" }, preventDefault() { this.defaultPrevented = true; } }; for (const f of ecoutes.keydown) f(ev); return ev; };
for (const f of ecoutes.pointermove) f({ clientX: 5, clientY: 5 });
sousSouris = { closest: (s) => (s === ".soreal-idle-v151-inventory-columns" ? {} : { getAttribute: (n) => (n === "data-item-id" ? "casque" : null), closest: () => ({}) }) };
assert.equal(api.simples(), false);
clavier("KeyA"); clavier("KeyD");
assert.deepEqual(vider(), []);
api.definirSimples(true);
assert.equal(stockage.get("soreal_idle_raccourcis_inventaire_simples_v1"), "1");
clavier("KeyA"); clavier("KeyD");
assert.deepEqual(vider(), ["meta:boostAll:casque", "meta:mergeAll:casque"]);
sousSouris = null;

/* Pages du sac : 1 à 0, seulement celles qui existent. */
clavier("Digit2"); clavier("Digit3"); clavier("Digit4"); clavier("Digit0");
assert.deepEqual(vider(), ["page:2", "page:3"]);
pages = 1; clavier("Digit2"); assert.deepEqual(vider(), []);

/* Barbes : les flèches passent à l'autre salon ; un seul salon : rien. */
REG.idleMenuActifV28 = "beards";
const onglet = (r, choisi) => ({ getAttribute: (n) => (n === "data-ressource" ? r : String(choisi)) });
onglets = [onglet("energy", true), onglet("magic", false)];
assert.ok(clavier("ArrowRight").defaultPrevented);
assert.deepEqual(vider(), ["salon:magic"]);
onglets = [onglet("energy", true)];
assert.ok(!clavier("ArrowLeft").defaultPrevented);

assert.ok(readFileSync("cloudflare/public/modules/ui-aventure-2-v1.js", "utf8").includes("deblocageParObjetIdleV1_:deblocageParObjetIdleV1_"));
const index = readFileSync("cloudflare/public/index.html", "utf8");
assert.ok(index.includes("/modules/raccourcis-inventaire-v1.js?v=") && index.includes("/modules/reglages-confort-v1.js?v="));
console.log("idle-raccourcis-inventaire-v1: OK");
