import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { normalizeIdleNguState, applyIdleNguAction, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/*
 * Panneau client « Automatisation de l'inventaire » (modules/inventory-auto-v1.js) rendu depuis un
 * vrai snapshot serveur : verrous, déblocages après achat, actions envoyées, chargement par index.html.
 */
const actions = [];
const noop = () => {};
const document = { getElementById: () => null, addEventListener: noop, querySelectorAll: () => [], head: { appendChild: noop }, createElement: () => ({}) };
const window = { document, addEventListener: noop, __actionMetaV47__: (p) => actions.push(p), confirm: () => true };
/* le panneau d'options est repliable (fermé par défaut) : ces vérifications lisent son contenu, donc panneau ouvert */
const sandbox = { window, document, performance: { now: () => 0 }, setTimeout: () => 0, localStorage: { getItem: () => "1", setItem() {} } };
vm.runInNewContext(readFileSync("cloudflare/public/modules/inventory-auto-v1.js", "utf8"), sandbox);
const api = window.__SOREAL_IDLE_INVENTORY_AUTO_V1__;
assert.ok(api && typeof api.panneau === "function", "module chargé");

const ctx = { bosses: 100 };
const t0 = 5_000_000;
{
  const snap = idleNguSnapshot(normalizeIdleNguState({}, ctx, t0), ctx, t0);
  const html = api.panneau({ systemes: snap });
  assert.match(html, /Automatisation de l’inventaire/);
  /* ANTI-SPOIL (2026-10-01) : une amélioration non obtenue n'apparaît pas du tout (ni cadenas, ni condition, ni prix, ni achat en place). */
  assert.doesNotMatch(html, /🔒|verrouill|Auto Merge|Auto Boost|Boutique|Challenge|4G|Sellout/, "rien de verrouillé n'est révélé");
  assert.doesNotMatch(html, /Slots d’automerge|Configurations d’équipement|Filtre de butin|Transformation des boosts/, "sections encore vides masquées");
  assert.doesNotMatch(html, /\/ 8|\/ 10/, "aucun dénominateur révélateur");
}
{
  const snap = idleNguSnapshot(normalizeIdleNguState({}, ctx, t0), ctx, t0);
  const html = api.panneau({ systemes: snap });
  assert.doesNotMatch(html, /Minuteur/, "minuteur d'automatisation masqué tant qu'aucune automatisation n'est obtenue");
}
{
  let s = normalizeIdleNguState({}, ctx, t0);
  s.currencies.experience = 5000;
  for (const item of ["autoMerge", "basicLootFilter", "loadoutSlots", "inventoryMergeSlot"]) s = applyIdleNguAction(s, { action: "buyExpShop", item }, ctx, t0).state;
  const snap = idleNguSnapshot(s, ctx, t0);
  const html = api.panneau({ systemes: snap });
  /* Norman (2026-11-12) : Auto Merge / Auto Boost sont au-dessus du cadre du sac (barre), les configurations dans la zone du sac (bande) : plus dans ce panneau. */
  assert.doesNotMatch(html, /Minuteur|Configurations d’équipement|Auto Merge|Auto Boost/, "plus de case d'automatisation ni de configuration dans le panneau");
  assert.doesNotMatch(html, /Achat « Auto Merge »/);
  assert.match(html, /Slots d’automerge · 1</);
  const barre = api.barre({ systemes: snap });
  assert.match(barre, /Auto Merge/, "case Auto Merge au-dessus du sac une fois achetée");
  assert.doesNotMatch(barre, /Auto Boost/, "Auto Boost : rien tant qu'il n'est pas débloqué (anti-spoil)");
  assert.equal((barre.match(/type="checkbox"/g) || []).length, 1, "une case par automatisation débloquée");
  assert.equal(api.barre({ systemes: idleNguSnapshot(normalizeIdleNguState({}, ctx, t0), ctx, t0) }), "", "rien du tout tant qu'aucune automatisation n'est obtenue");
  /* 2026-09-24 : réglage « consommer les boosts recyclés » (Build History 2018, build .367), coché par défaut. */
  assert.match(html, /<input type="checkbox" class="sw-in" checked onchange="window\.__inventaireAutoReglageV1__\('consumeRecycled',this\.checked\)">[\s\S]*♻️/);
}
window.__inventaireAutoReglageV1__("autoMerge", true);
window.__inventaireAutoFiltreTypeV1__("head", true);
window.__inventaireAutoConfigV1__("equiper", 1);
window.__inventaireAutoReglageV1__("consumeRecycled", false);
assert.deepEqual(JSON.parse(JSON.stringify(actions)), [
  { action: "inventoryAuto", mode: "settings", autoMerge: true },
  { action: "inventoryAuto", mode: "lootFilterType", slot: "head", filtered: true },
  { action: "inventoryAuto", mode: "loadoutApply", index: 1 },
  { action: "inventoryAuto", mode: "settings", consumeRecycled: false }
]);

const index = readFileSync("cloudflare/public/index.html", "utf8");
/* 2026-09-24 : ?v=1 -> ?v=2 (case « consumeRecycled » ajoutée au panneau), puis ?v=3 (le panneau passe après le Coffre). */
assert.ok(index.includes('<script defer src="/modules/inventory-auto-v1.js?v='), "module inventory-auto chargé en defer");
assert.ok(index.indexOf("/modules/inventory-auto-v1.js") < index.indexOf("/soreal-idle-ui.js"), "chargé avant le monolithe, comme les autres modules");

/* 2026-09-24 (Norman) : le Coffre vient avant toutes les options (filtre de butin, etc.). */
{
  const src = readFileSync("cloudflare/public/modules/inventory-auto-v1.js", "utf8");
  assert.ok(src.includes("soreal-idle-coffre-titre-v1"), "le panneau se place après la section Coffre");
  assert.ok(src.includes("repere.parentNode.insertBefore(bloc,repere.nextSibling)"), "inséré juste après le repère (Coffre, à défaut le sac)");
  assert.ok(!src.includes("colonnes.parentNode.insertBefore(bloc,colonnes.nextSibling)"), "plus d'insertion directe sous le sac");
}

/* Raccourcis liés à la position des touches (Norman, 2026-12-04) : sur AZERTY, Q booste tout, D fusionne tout, A / Z / E transforment ; un QWERTY garde A, D, Q / W / E. */
{
  const ecoutes = {}, envois = [];
  const doc = { ...document, getElementById: (id) => (id === "soreal-idle-v138-bag-section" ? {} : null), addEventListener: (n, fn) => { ecoutes[n] = fn; } };
  const w = { document: doc, addEventListener: noop, __actionMetaV47__: (p) => envois.push(p) };
  vm.runInNewContext(readFileSync("cloudflare/public/modules/inventory-auto-v1.js", "utf8"), { ...sandbox, window: w, document: doc, navigator: {} });
  w.__SOREAL_IDLE_INVENTORY_AUTO_V1__.etat({ systemes: { adventure: { inventory: [{ id: "b", kind: "boost" }, { id: "e", kind: "equipment" }] } } });
  const cliquer = (code, key, id) => {
    ecoutes.keydown({ code, key, target: {} });
    const el = { closest: () => true, hasAttribute: () => false, getAttribute: () => id };
    ecoutes.pointerdown({ target: { closest: () => el }, preventDefault: noop, stopImmediatePropagation: noop });
    ecoutes.keyup({ code, key });
  };
  cliquer("KeyA", "q", "e"); cliquer("KeyD", "d", "e"); cliquer("KeyQ", "a", "b"); cliquer("KeyW", "z", "b"); cliquer("KeyE", "e", "b");
  assert.deepEqual(envois.map((p) => p.mode + ":" + (p.type || "")), ["boostAll:", "mergeAll:", "transformBoost:power", "transformBoost:toughness", "transformBoost:special"]);
  assert.equal(w.__SOREAL_IDLE_TOUCHE_V1__("KeyA"), "Q", "AZERTY : booster tout s'écrit Q");
  assert.equal(w.__SOREAL_IDLE_TOUCHE_V1__("KeyQ"), "A");
  cliquer("KeyQ", "q", "b");
  assert.equal(w.__SOREAL_IDLE_TOUCHE_V1__("KeyQ"), "Q", "clavier QWERTY reconnu à la première frappe");
}

console.log("idle-inventory-auto-client ok");
