import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  applyIdleAdventureActionV47,
  idleAdventureAddItemV1,
  idleAdventureApplyBoostItemV1,
  idleAdventureCubeBoostItemV1,
  idleAdventureBoostV1,
  idleAdventureItemAtLevelV47
} from "../src/idle-adventure-v47.js";
import { idleInventoryTransformBoostV1 } from "../src/idle-inventory-auto-v1.js";

/*
 * Objet protégé : ni consommé ni transformé, même si un client le demande (jeu build 1260 : removable exigé par consumeItem 3794, transformBoost 3802-3804, boost glissé 3647).
 */
const s = createIdleAdventureStateV47();
const cible = idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47("forest:weapon", 0));
const boost = idleAdventureAddItemV1(s, idleAdventureBoostV1("power", 1));
boost.locked = true;
assert.throws(() => idleAdventureApplyBoostItemV1(s, boost.id, cible.id, {}), /OBJET_VERROUILLE/);
assert.throws(() => idleAdventureCubeBoostItemV1(s, boost.id, {}), /OBJET_VERROUILLE/);
assert.throws(() => idleInventoryTransformBoostV1(s, boost.id, "toughness", { boostTransformUnlocked: true, boostTransformFree: true }), /OBJET_VERROUILLE/);

for (const [def, action] of [["mysteriousRedLiquid", "consumeSkillItem"], ["wandoos98", "useUnlockItem"]]) {
  const o = idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47(def, 0));
  o.locked = true;
  assert.throws(() => applyIdleAdventureActionV47(s, { action, itemId: o.id, id: o.id }, {}, 1), /OBJET_VERROUILLE/, def);
}
console.log("idle-objet-protege-non-consomme-v1: OK");
