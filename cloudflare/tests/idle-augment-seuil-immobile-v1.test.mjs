/*
 * Augmentations (relu dans le jeu, build 1260, 2026-12-08 : 1096 à 1099) : une progression par tick de 1e-9 ou moins vaut 0. Un niveau qui demanderait environ 231 jours
 * (2e7 s) ou plus n'avance pas du tout, et aucun Or n'est prélevé.
 */
import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, advanceIdleNguState } from "../src/idle-ngu-progression.js";
import { augmentationSecondsForNextLevel, augmentationSecondsBrutNextLevel } from "../src/idle-ngu-ressources.js";
import { IDLE_NGU_AUGMENTATIONS } from "../src/idle-ngu-catalogues.js";

const ctx = { bosses: 120 };
const T = 1_000_000;
const def = IDLE_NGU_AUGMENTATIONS.find((d) => d.id === "scissors");
function depart(energie) {
  let s = normalizeIdleNguState({}, ctx, T);
  s.adventure.unlockItems.aNumber = true;
  s.systems.augmentations.unlocked = true;
  s.resources.energy.cap = 1e9; s.resources.energy.current = 1e9; s.resources.energy.power = 1;
  s.currencies.gold = 1e30;
  return applyIdleNguAction(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: energie }, ctx, T).state;
}
/* Durée d'un niveau 1 avec 1 d'énergie, pour viser de part et d'autre du seuil. */
const k = augmentationSecondsForNextLevel(depart(1), def, false, 1);
assert.ok(Number.isFinite(k) && k > 0);
const seuil = 0.02 / 9.999999717180685e-10;
const niveauLent = Math.ceil(seuil / k) + 1;   /* niveau visé dont la durée dépasse le seuil avec 1 d'énergie */

{
  const s = depart(1);
  s.systems.augmentations.data.pairs.scissors.level = niveauLent;
  assert.equal(augmentationSecondsForNextLevel(s, def, false), Infinity);
  assert.equal(augmentationSecondsBrutNextLevel(s, def, false), Infinity);
  const apres = advanceIdleNguState(s, 3600, ctx, T + 3_600_000);
  assert.equal(apres.systems.augmentations.data.pairs.scissors.progress, 0, "aucune progression");
  assert.equal(apres.currencies.gold, 1e30, "aucun Or prélevé");
}
{
  const s = depart(1);
  s.systems.augmentations.data.pairs.scissors.level = Math.max(1, Math.floor(seuil / k / 2));
  assert.ok(Number.isFinite(augmentationSecondsForNextLevel(s, def, false)), "sous le seuil : la barre avance");
}
console.log("idle-augment-seuil-immobile-v1 : OK");
