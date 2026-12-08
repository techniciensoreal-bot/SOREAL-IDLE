/* Potion β déjà active : refusée par le moteur (stock intact) et bouton éteint (méthodes 1007, 1013, 1019 du jeu). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { idleSelloutApplyEffectV1, idleSelloutUsePotionV1, createSelloutEffectsV1 } from "../src/idle-sellout-shop-v1.js";

for (const [id, cle] of [["energyPotionBeta", "energyPower"], ["magicPotionBeta", "magicPower"], ["resource3PotionBeta", "r3Power"]]) {
  const state = { selloutEffects: createSelloutEffectsV1({}) };
  idleSelloutApplyEffectV1(state, id, 2);
  idleSelloutUsePotionV1(state, id);
  assert.equal(state.selloutEffects.beta[cle], true);
  assert.throws(() => idleSelloutUsePotionV1(state, id), /POTION_DEJA_ACTIVE/);
  assert.equal(state.selloutEffects.stock[id], 1, "la seconde potion reste dans la valise");
}
/* les potions minutées se cumulent toujours */
{
  const state = { selloutEffects: createSelloutEffectsV1({}) };
  idleSelloutApplyEffectV1(state, "energyPotionAlpha", 2);
  idleSelloutUsePotionV1(state, "energyPotionAlpha");
  idleSelloutUsePotionV1(state, "energyPotionAlpha");
  assert.equal(state.selloutEffects.remaining.energyPower, 7200);
}
const valise = readFileSync(new URL("../public/modules/valise-v1.js", import.meta.url), "utf8");
assert.ok(valise.includes("dejaActive(p.id)") && valise.includes("dejaActive(id)"), "boutons éteints dans la valise et sa fiche");
console.log("OK idle-potion-beta-deja-active-v1");
