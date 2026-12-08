import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { normalizeIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/* IL 4856-4863 : filtres (abordables, non terminés, difficulté) et tris (coût de base, coût total) de la liste des souhaits ; réglages liés au compte. */
const ctx = { bosses: 300 };
const s = normalizeIdleNguState({ difficulty: "difficile" }, ctx, 1_000_000);
for (const id of Object.keys(s.systems)) s.systems[id].unlocked = true;
s.records.highestBoss = 400;
for (const k of ["energy", "magic", "r3"]) { s.resources[k].cap = 1e16; s.resources[k].current = 1e16; s.resources[k].power = 1e6; }
const pistes = idleNguSnapshot(s, ctx, 1_000_000).systems.find((x) => x.id === "wishes").tracks;
assert.ok(pistes.some((p) => p.abordable), "des souhaits abordables");
assert.ok(pistes.some((p) => !p.abordable), "d'autres hors de portée");
assert.ok(pistes.every((p) => !p.horsDifficulte));

const stock = new Map();
let dernier = null;
const window = {
  __SOREAL_IDLE_META_HOST_V130__: {
    idleHtml_: (v) => String(v == null ? "" : v), idleNombre_: (v) => Number(v) || 0, idleEntier_: (v) => Math.floor(Number(v) || 0),
    formatGrandNombreIdleV70_: (v) => String(v), entetePageIdleV28_: (t) => t, rafraichirMenuRacineIdleV28_: () => { dernier = true; }
  },
  __SOREAL_IDLE_META_PARTAGE_V130__: {
    systemeMetaParIdIdleV130_: () => sys, libelleRessourceMetaIdleV130_: (r) => r, dureeLongueNguIdleV1_: () => "", capRessourceMetaIdleV1_: () => 0
  }
};
const localStorage = { getItem: (k) => (stock.has(k) ? stock.get(k) : null), setItem: (k, v) => stock.set(k, v) };
vm.runInNewContext(readFileSync(new URL("../public/modules/wishes-page-v1.js", import.meta.url), "utf8"), { window, localStorage });
const wish = (id, level, extra) => ({ id, name: "w" + id, levels: 10, speedDivider: extra.d, state: { level }, ...extra });
const sys = { state: { unlocked: true }, tracks: [wish("1", 0, { d: 300, abordable: true }), wish("2", 10, { d: 100 }), wish("3", 9, { d: 200, abordable: true }), wish("4", 0, { d: 50, horsDifficulte: true })] };
const rendre = () => window.__SOREAL_IDLE_WISHES_PAGE_V1__.pageWishesIdleV1_({ systemes: { wishSlots: { slots: [], slotCount: 1 } } });
const ordre = (html) => [...html.split("<details")[1].matchAll(/#(\d) · /g)].map((m) => m[1]).join("");

assert.equal(ordre(rendre()), "1234", "tout décoché au départ (Wishes::.ctor)");
window.__filtrerSouhaitsIdleV1__("tri", "base");
assert.equal(ordre(rendre()), "4231");
window.__filtrerSouhaitsIdleV1__("tri", "total");
assert.equal(ordre(rendre()), "2341", "coût total restant : maximum = 0");
window.__filtrerSouhaitsIdleV1__("tri", "");
window.__filtrerSouhaitsIdleV1__("abordables", true);
assert.equal(ordre(rendre()), "13");
window.__filtrerSouhaitsIdleV1__("abordables", false);
window.__filtrerSouhaitsIdleV1__("nonMax", true);
window.__filtrerSouhaitsIdleV1__("difficulte", true);
assert.equal(ordre(rendre()), "13");
assert.ok(dernier, "la page est redessinée");
assert.ok(stock.has("soreal_idle_wishes_filtres_v1"), "clé liée au compte");
console.log("idle-wish-filtres-tris-v1 : OK");
