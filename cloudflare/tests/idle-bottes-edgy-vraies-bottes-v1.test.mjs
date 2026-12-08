import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  idleAdventureAddItemV1,
  idleAdventureEquipItemV1,
  idleAdventureItemAtLevelV47,
  normalizeIdleAdventureStateV47
} from "../src/idle-adventure-v47.js";

/*
 * Left / Right Edgy Boot (objets 216 et 219 du jeu build 1260) : ItemNameDesc.type = 3, des bottes ordinaires. Une seule à la fois, jamais en accessoire (swapBoots 3637, swapAcc 3642).
 */
function neuf() {
  const s = createIdleAdventureStateV47();
  s.bonusSlots = { inventory: 0, accessory: 4 };
  return s;
}
const donne = (s, def, niveau = 0) => idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47(def, niveau));

{
  const s = neuf();
  const g = donne(s, "edgyboots:left"), d = donne(s, "edgyboots:right");
  assert.ok(g && d);
  assert.throws(() => idleAdventureEquipItemV1(s, g.id, "accessory"), /SLOT_INVALIDE/);
  idleAdventureEquipItemV1(s, g.id, "boots");
  assert.equal(s.equipment.boots, g.id);
  idleAdventureEquipItemV1(s, d.id, "boots");
  assert.equal(s.equipment.boots, d.id, "une seule paire de bottes à la fois");
  assert.deepEqual(s.equipment.accessories, []);
}

/* Ancienne partie : les deux bottes portées en accessoires. La première passe aux pieds, l'autre retourne au sac ; les configurations suivent ; rien n'est détruit. */
{
  const s = neuf();
  const g = donne(s, "edgyboots:left", 20), d = donne(s, "edgyboots:right", 5), a = donne(s, "lootyMcLootFace");
  s.equipment.accessories = [g.id, a.id, d.id];
  s.inventoryAuto = { loadouts: [{ accessories: [d.id, a.id] }] };
  const n = normalizeIdleAdventureStateV47(s);
  assert.equal(n.equipment.boots, g.id);
  assert.deepEqual(n.equipment.accessories, [a.id]);
  assert.ok([g, d, a].every((o) => n.inventory.some((x) => x.id === o.id)));
  assert.ok(n.inventorySlots.includes(d.id), "la seconde botte est dans le sac");
  assert.equal(n.inventoryAuto.loadouts[0].boots, d.id);
  assert.deepEqual(n.inventoryAuto.loadouts[0].accessories, [a.id]);
  assert.deepEqual(normalizeIdleAdventureStateV47(n).equipment, n.equipment, "idempotent");
}

/* Bottes déjà portées : la botte en accessoire retourne simplement au sac. */
{
  const s = neuf();
  const b = donne(s, "forest:boots"), g = donne(s, "edgyboots:left");
  s.equipment.boots = b.id;
  s.equipment.accessories = [g.id];
  const n = normalizeIdleAdventureStateV47(s);
  assert.equal(n.equipment.boots, b.id);
  assert.deepEqual(n.equipment.accessories, []);
  assert.ok(n.inventorySlots.includes(g.id));
}
console.log("idle-bottes-edgy-vraies-bottes-v1: OK");
