import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { retirerToutesRessourcesV1 } from "../src/idle-ngu-ressources.js";
import { normalizeIdleInventoryAutoV1, applyIdleInventoryAutoActionV1 } from "../src/idle-inventory-auto-v1.js";
import { createIdleAdventureStateV47 } from "../src/idle-adventure-v47.js";
import { lireSrc } from "./_src-sources.mjs";

/*
 * « Unassign when swapping » (jeu build 1260 : PlayerSettings.unassignWhenSwapping, éteint par défaut ; equipLoadout 3686 -> removeAllEnergyAndMagic 2129).
 */
assert.equal(Boolean(normalizeIdleInventoryAutoV1({}).unassignWhenSwapping), false, "éteint par défaut");
{
  const state = { adventure: createIdleAdventureStateV47() };
  applyIdleInventoryAutoActionV1(state, { mode: "settings", unassignWhenSwapping: true }, {});
  assert.equal(normalizeIdleInventoryAutoV1(state.adventure.inventoryAuto).unassignWhenSwapping, true);
  applyIdleInventoryAutoActionV1(state, { mode: "settings", unassignWhenSwapping: false }, {});
  assert.equal(Boolean(state.adventure.inventoryAuto.unassignWhenSwapping), false);
}

{
  const s = normalizeIdleNguState({}, { bosses: 300 }, 0);
  s.resources.energy.current = 0;
  const cap = s.resources.energy.cap;
  s.systems.timeMachine.allocation.energy = 10;
  s.systems.augmentations.allocation.energy = 5;
  retirerToutesRessourcesV1(s, { bosses: 300, basicTrainingEnergyAllocation: 7 });
  assert.equal(s.systems.timeMachine.allocation.energy, 0);
  assert.equal(s.systems.augmentations.allocation.energy, 0);
  assert.equal(s.resources.energy.current, Math.min(cap, 22), "10 + 5 + 7 de l'Entraînement de base");
  assert.equal(s.challenge.troll.reprises, 1, "le runtime vide l'Entraînement de base");
}

/* Câblage : seulement au changement de configuration et seulement si le réglage est allumé ; le runtime vide l'Entraînement de base dans la même opération. */
assert.ok(lireSrc("idle-ngu-actions.js").includes('=== "loadoutApply" && Boolean(state.adventure?.inventoryAuto?.unassignWhenSwapping)'));
assert.ok(lireSrc("idle-runtime-actions.js").includes("applique.result.ressourcesRetirees){\n      repriseEnergieTrollBasicV1(stats);") || lireSrc("idle-runtime-actions.js").includes("applique.result.ressourcesRetirees){\r\n      repriseEnergieTrollBasicV1(stats);"));
console.log("idle-configuration-retirer-ressources-v1: OK");
