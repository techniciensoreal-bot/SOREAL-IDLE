import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/* Norman (2026-12-08) : interrupteur des bulles d'aide comme le jeu (TooltipToggle, build 1260) ; activé par défaut, les fiches d'objets restent. */
const stockage = new Map();
const contexte = {
  localStorage: { getItem: (k) => (stockage.has(k) ? stockage.get(k) : null), setItem: (k, v) => stockage.set(k, String(v)) },
  document: { addEventListener: () => {} }
};
contexte.window = contexte;
vm.runInNewContext(readFileSync("cloudflare/public/modules/sans-bulles-v1.js", "utf8"), contexte);
const api = contexte.__SOREAL_IDLE_SANS_BULLES_V1__;
assert.equal(api.aideActive(), true);
api.definirAide(false);
assert.equal(api.aideActive(), false);
assert.equal(stockage.get("soreal_idle_bulles_aide_v1"), "0");

vm.runInNewContext(readFileSync("cloudflare/public/modules/reglages-confort-v1.js", "utf8"), contexte);
assert.ok(contexte.__SOREAL_IDLE_REGLAGES_CONFORT_V1__.html({}).includes("Bulles d’aide"));

for (const f of ["ui-magie-energie-v1.js", "inventory-configs-v1.js"]) assert.ok(readFileSync("cloudflare/public/modules/" + f, "utf8").includes("!aide.aideActive()"), f);
console.log("idle-bulles-aide-v1: OK");
