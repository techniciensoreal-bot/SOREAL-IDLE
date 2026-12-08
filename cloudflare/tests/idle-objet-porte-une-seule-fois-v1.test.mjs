import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  idleAdventureAddItemV1,
  idleAdventureEquipItemV1,
  idleAdventureItemAtLevelV47,
  normalizeIdleAdventureStateV47
} from "../src/idle-adventure-v47.js";
import { applyIdleInventoryAutoActionV1 } from "../src/idle-inventory-auto-v1.js";

/*
 * Un même objet n'est jamais porté deux fois (jeu build 1260 : alreadyEquipped 3657, appelé par swapWeapon 3638, swapWeapon2 3639, swapAcc 3642).
 */
function neuf() {
  const s = createIdleAdventureStateV47();
  s.dualWieldRatio = 0.5;
  s.bonusSlots = { inventory: 0, accessory: 4 };
  return s;
}
const donne = (s, def, niveau = 0) => idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47(def, niveau));

{
  const s = neuf();
  const a = donne(s, "lootyMcLootFace"), b = donne(s, "lootyMcLootFace");
  idleAdventureEquipItemV1(s, a.id, "accessory");
  assert.throws(() => idleAdventureEquipItemV1(s, b.id, "accessory"), /OBJET_DEJA_EQUIPE/);
  assert.deepEqual(s.equipment.accessories, [a.id]);
  const w1 = donne(s, "forest:weapon"), w2 = donne(s, "forest:weapon");
  idleAdventureEquipItemV1(s, w1.id, "weapon");
  assert.throws(() => idleAdventureEquipItemV1(s, w2.id, "weapon2"), /OBJET_DEJA_EQUIPE/);
  assert.throws(() => idleAdventureEquipItemV1(s, w2.id, "weapon"), /OBJET_DEJA_EQUIPE/);
  /* le même exemplaire se déplace librement entre les deux cases d'arme */
  idleAdventureEquipItemV1(s, w1.id, "weapon2");
  idleAdventureEquipItemV1(s, w1.id, "weapon");
  assert.equal(s.equipment.weapon, w1.id);
}

/* Sauvegarde déjà dans ce cas : l'exemplaire en trop retourne au sac, le meilleur reste, rien n'est détruit. */
{
  const s = neuf();
  const a = donne(s, "lootyMcLootFace", 3), b = donne(s, "lootyMcLootFace", 40), c = donne(s, "forest:weapon", 10), d = donne(s, "forest:weapon", 90);
  s.equipment.accessories = [a.id, b.id];
  s.equipment.weapon = c.id;
  s.equipment.weapon2 = d.id;
  const n = normalizeIdleAdventureStateV47(s);
  assert.deepEqual(n.equipment.accessories, [b.id]);
  assert.equal(n.equipment.weapon, c.id, "l'arme principale reste");
  assert.equal(n.equipment.weapon2, "");
  assert.ok([a, b, c, d].every((o) => n.inventory.some((x) => x.id === o.id)), "rien n'est détruit");
  assert.ok(n.inventorySlots.includes(a.id) && n.inventorySlots.includes(d.id), "les exemplaires en trop sont dans le sac");
  assert.deepEqual(normalizeIdleAdventureStateV47(n).equipment, n.equipment, "idempotent");
}

/* Configuration : le set pose SON exemplaire à la place de l'autre exemplaire porté ; désactiver rend l'équipement d'avant. */
{
  const s = neuf();
  const a = donne(s, "lootyMcLootFace", 1), b = donne(s, "lootyMcLootFace", 2);
  const env = { loadoutSlots: 2 };
  idleAdventureEquipItemV1(s, b.id, "accessory");
  const state = { adventure: s };
  applyIdleInventoryAutoActionV1(state, { mode: "loadoutSave", index: 0 }, env);
  state.adventure.equipment.accessories = [a.id];
  applyIdleInventoryAutoActionV1(state, { mode: "loadoutApply", index: 0 }, env);
  assert.deepEqual(state.adventure.equipment.accessories, [b.id]);
  applyIdleInventoryAutoActionV1(state, { mode: "loadoutApply", index: 0 }, env);
  assert.deepEqual(state.adventure.equipment.accessories, [a.id]);
}
console.log("idle-objet-porte-une-seule-fois-v1: OK");
