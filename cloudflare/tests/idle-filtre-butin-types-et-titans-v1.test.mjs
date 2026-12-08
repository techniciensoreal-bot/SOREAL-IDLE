import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  idleAdventureAddItemV1,
  idleAdventureBoostV1,
  idleAdventureItemAtLevelV47
} from "../src/idle-adventure-v47.js";
import {
  IDLE_LOOT_FILTER_TYPES_V1,
  applyIdleInventoryAutoActionV1,
  idleInventoryIdsV1,
  idleInventoryProcessNewDropsV1
} from "../src/idle-inventory-auto-v1.js";

/*
 * Filtre de butin comme le jeu (build 1260, ItemNameDesc::makeLoot 3811 / makeTitanLoot 3812) : boosts Power, Toughness, Special et Divers filtrables par type ;
 * le butin des titans n'est filtré par type qu'avec « filtrer les titans » (éteint par défaut, PlayerSettings.filterTitan) ; le filtre d'un objet précis s'y applique toujours.
 */
const env = { lootFilterBasic: true, lootFilterImproved: true };

function essai(types, titanLoot, { filterTitan = false, objets = [] } = {}) {
  const state = { adventure: createIdleAdventureStateV47() };
  for (const t of types) applyIdleInventoryAutoActionV1(state, { mode: "lootFilterType", slot: t, filtered: true }, env);
  if (filterTitan) applyIdleInventoryAutoActionV1(state, { mode: "settings", filterTitan: true }, env);
  for (const def of objets) {
    state.adventure.itemList[def] = { seen: true };   /* seuls les objets déjà découverts sont proposés */
    applyIdleInventoryAutoActionV1(state, { mode: "lootFilterItem", definitionId: def, filtered: true }, env);
  }
  const s = state.adventure;
  const avant = idleInventoryIdsV1(s);
  const nouveaux = {
    power: idleAdventureAddItemV1(s, idleAdventureBoostV1("power", 1)),
    toughness: idleAdventureAddItemV1(s, idleAdventureBoostV1("toughness", 1)),
    special: idleAdventureAddItemV1(s, idleAdventureBoostV1("special", 1)),
    liquide: idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47("mysteriousRedLiquid", 0)),
    papier: idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47("scrap:paper", 0)),
    arme: idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47("forest:weapon", 0))
  };
  idleInventoryProcessNewDropsV1(s, avant, { ...env, titanLoot });
  return Object.keys(nouveaux).filter((k) => !s.inventory.some((o) => o.id === nouveaux[k].id)).sort();
}

for (const t of ["boostPower", "boostToughness", "boostSpecial", "misc"]) assert.ok(IDLE_LOOT_FILTER_TYPES_V1.includes(t), t);
assert.deepEqual(essai(["boostPower"], false), ["power"]);
assert.deepEqual(essai(["boostToughness"], false), ["toughness"]);
assert.deepEqual(essai(["boostSpecial"], false), ["special"]);
assert.deepEqual(essai(["misc"], false), ["liquide", "papier"]);
assert.deepEqual(essai(["weapon", "accessory"], false), ["arme"], "le papier est « divers », pas un accessoire");

/* Titans : éteint par défaut. */
assert.deepEqual(essai(["boostPower", "weapon", "misc"], true), []);
assert.deepEqual(essai(["boostPower", "weapon"], true, { filterTitan: true }), ["arme", "power"]);
assert.deepEqual(essai(["boostPower"], true, { objets: ["forest:weapon"] }), ["arme"], "le filtre d'un objet précis vaut aussi pour les titans");

/* La bascule exige le filtre acheté, et s'éteint. */
{
  const state = { adventure: createIdleAdventureStateV47() };
  assert.throws(() => applyIdleInventoryAutoActionV1(state, { mode: "settings", filterTitan: true }, {}), /FILTRE_BASIQUE_VERROUILLE/);
  applyIdleInventoryAutoActionV1(state, { mode: "settings", filterTitan: true }, env);
  assert.equal(state.adventure.inventoryAuto.filterTitan, true);
  applyIdleInventoryAutoActionV1(state, { mode: "settings", filterTitan: false }, env);
  assert.equal(Boolean(state.adventure.inventoryAuto.filterTitan), false);
}
console.log("idle-filtre-butin-types-et-titans-v1: OK");
