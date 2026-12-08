/* « Custom All » : puissance, plafond et barres d'un coup (EnergyPurchases 2424, 2425, 2429 ; Magic 2486, 2487, 2482 ; Resource3 2809, 2810, 2805). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";

const ctx = { bosses: 301 };
const depart = () => {
  const s = normalizeIdleNguState({}, ctx, 2_000_000);
  s.resources.energy.cap = 200000;
  s.currencies.experience = 1e9;
  return s;
};
const tout = (s, resource, quantities) => applyIdleNguAction(s, { action: "buyResourceCustomAll", resource, quantities }, ctx, 2_000_000);
const un = (s, stat, quantity) => applyIdleNguAction(s, { action: "buyResource", resource: "energy", stat, quantity }, ctx, 2_000_000);

{
  const q = { power: 3, cap: 2, bars: 4 };
  const groupe = tout(depart(), "energy", q);
  let separe = depart();
  for (const stat of ["power", "cap", "bars"]) separe = un(separe, stat, q[stat]).state;
  for (const stat of ["power", "cap", "bars", "speed", "spentExp"]) assert.equal(groupe.state.resources.energy[stat], separe.resources.energy[stat], stat);
  assert.equal(groupe.state.currencies.experience, separe.currencies.experience, "somme des prix");
  assert.equal(1e9 - groupe.state.currencies.experience, groupe.result.cost);
}
{
  const s = depart();
  s.currencies.experience = 10;
  assert.throws(() => tout(s, "energy", { power: 1, cap: 1, bars: 1 }), /EXP_INSUFFISANTE/, "jamais d'achat partiel");
}
{
  const s = depart();
  s.resources.energy.cap = 1000;
  assert.throws(() => tout(s, "energy", { power: 1, cap: 1, bars: 1 }), /ACHAT_VERROUILLE_BOSS/, "plafond de 100 000 exigé");
}
assert.throws(() => applyIdleNguAction(normalizeIdleNguState({}, { bosses: 0 }, 2_000_000), { action: "buyResourceCustomAll", resource: "magic", quantities: {} }, { bosses: 0 }, 2_000_000), /MAGIC_VERROUILLEE/);
const ui = readFileSync(new URL("../public/modules/boutique-exp-page-v1.js", import.meta.url), "utf8");
assert.ok(ui.includes("window.__acheterCustomAllIdleV1__=") && ui.includes("if(!ouverts)return '';"), "carte absente tant que les trois achats ne sont pas ouverts");
console.log("OK idle-exp-custom-all-v1");
