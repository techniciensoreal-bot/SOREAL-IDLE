import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/*
 * Jeu (build 1260) : un objet « divers » (ItemNameDesc.type = 10 : déblocages, indices, ingrédients, trophées) ne se porte jamais (InventoryController::swapAcc 3642 exige le type 5).
 * Les anciennes parties qui en portaient un le retrouvent dans le sac, sans rien perdre.
 */
const R = "../src/";
await import(R + "idle-sqlite-runtime.js");
const obj = await import(R + "idle-adventure-objets.js");
const inv = await import(R + "idle-adventure-inventaire.js");
const sets = await import(R + "idle-adventure-sets.js");
const ref = JSON.parse(readFileSync(new URL("./references/objets-jeu-v1.json", import.meta.url), "utf8"));
const parId = new Map(ref.objets.map((o) => [o.id, o]));

/* 1. exactement les objets de type 10 du jeu sont non portables (consommables mis à part : déjà refusés) */
const defs = [];
for (const [setId, s] of Object.entries(sets.SETS)) for (const slot of s.slots) defs.push([`${setId}:${slot}`, inv.idleAdventureItemAtLevelV47(`${setId}:${slot}`, 0)]);
for (const id of Object.keys(sets.SPECIALS)) defs.push([id, obj.idleAdventureSpecialItemV1(id, 0)]);
for (const [def, it] of defs) {
  const g = parId.get(sets.IDLE_ADVENTURE_WIKI_ITEM_IDS_V1[def]);
  assert.ok(g, def);
  if (it.consumable) continue;
  assert.equal(inv.idleAdventureObjetNonPortableV1(it), g.type > 5, `${def} (type ${g.type} du jeu)`);
}

/* 2. équipement refusé */
for (const def of ["wandoos98", "heroicSigil", "scrap:paper"]) {
  const s = obj.createIdleAdventureStateV47();
  const o = obj.idleAdventureAddItemV1(s, inv.idleAdventureItemAtLevelV47(def, 0, "x"));
  assert.throws(() => obj.idleAdventureEquipItemV1(s, o.id, "accessory"), /EQUIPEMENT_INVALIDE/, def);
}

/* 3. ancienne partie : l'objet porté retourne au sac, l'accessoire normal reste */
{
  const s = obj.createIdleAdventureStateV47();
  const a = obj.idleAdventureAddItemV1(s, obj.idleAdventureSpecialItemV1("heroicSigil", 5));
  const b = obj.idleAdventureAddItemV1(s, inv.idleAdventureItemAtLevelV47("forest:pendant", 2, "p"));
  s.equipment.accessories = [a.id, b.id];
  const n = obj.normalizeIdleAdventureStateV47(s);
  assert.deepEqual(n.equipment.accessories, [b.id]);
  assert.equal(n.inventory.find((x) => x.id === a.id).level, 5, "objet conservé");
  assert.ok(n.inventorySlots.includes(a.id), "de retour dans une case du sac");
}
console.log("idle-objets-divers-non-portables-v1: OK");
