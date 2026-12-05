import assert from "node:assert/strict";
import { createIdleAdventureStateV47, idleAdventureEquipItemV1 } from "../src/idle-adventure-v47.js";
import { retirerAnneauxEnTropV1 } from "../src/idle-adventure-inventaire.js";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";

/*
 * Norman (2026-12-05) : « corrige comme dans le jeu » : un 5e accessoire entrait avec 4 emplacements, parce que les anneaux d'UUG ne comptaient pas.
 * Dans le jeu (build 1260) ce sont des accessoires ordinaires : ils prennent un emplacement ; ceux déjà portés en trop retournent dans le sac, rien n'est perdu.
 */
const acc = (id, set) => ({ id, definitionId: set ? set + ":" + id : id, set, slot: set ? id : "accessory", kind: set ? "equipment" : "special", level: 0, name: id });

{
  const s = createIdleAdventureStateV47();
  s.inventory = [acc("a"), acc("b"), acc("ringGreed", "uug")];
  idleAdventureEquipItemV1(s, "a", "accessory");
  idleAdventureEquipItemV1(s, "b", "accessory");
  assert.throws(() => idleAdventureEquipItemV1(s, "ringGreed", "accessory"), /EMPLACEMENT_ACCESSOIRE_PLEIN/);
  assert.deepEqual(s.equipment.accessories, ["a", "b"]);
}
{
  const s = createIdleAdventureStateV47();
  s.inventory = [acc("ringGreed", "uug"), acc("a"), acc("b"), acc("ringMight", "uug")];
  s.equipment.accessories = ["ringGreed", "a", "b", "ringMight"];
  assert.equal(retirerAnneauxEnTropV1(s), 2);
  assert.deepEqual(s.equipment.accessories, ["a", "b"], "les anneaux en trop sortent, les autres accessoires restent");
  assert.equal(s.inventory.length, 4, "rien n'est détruit");
  assert.equal(retirerAnneauxEnTropV1(s), 0);
}
{
  /* Au chargement d'une ancienne partie, par le vrai moteur ; sous la limite, les anneaux restent portés. */
  const base = normalizeIdleNguState({}, { bosses: 120 }, 1000);
  base.adventure.inventory = [acc("a"), acc("ringGreed", "uug"), acc("ringMight", "uug")];
  base.adventure.equipment.accessories = ["a", "ringGreed", "ringMight"];
  const apres = normalizeIdleNguState(base, { bosses: 120 }, 2000);
  assert.deepEqual(apres.adventure.equipment.accessories, ["a", "ringGreed"]);
  assert.equal(apres.adventure.inventory.length, 3);
}
console.log("idle-anneaux-prennent-un-emplacement-v1 ok");
