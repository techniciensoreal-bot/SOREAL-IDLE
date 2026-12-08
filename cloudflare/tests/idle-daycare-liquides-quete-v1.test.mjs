import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  idleAdventureAddItemV1,
  idleAdventureEquipItemV1,
  idleAdventureItemAtLevelV47
} from "../src/idle-adventure-v47.js";
import { idleDaycarePlaceV1, idleDaycareRemoveV1, idleDaycareSnapshotV1, idleDaycareBaseHoursV1 } from "../src/idle-daycare-v1.js";

/*
 * Garderie comme le jeu (build 1260, InventoryController::swapDaycare 3643) : liquides et objets de quête acceptés (daycareRate : 24 h rouge et violet, 48 h objets de quête),
 * une arme portée en seconde arme n'est pas dans le sac et ne peut pas être déposée.
 */
const s = createIdleAdventureStateV47();
s.dualWieldRatio = 0.5;
const donne = (def) => idleAdventureAddItemV1(s, idleAdventureItemAtLevelV47(def, 0));
const data = { slots: [] };
const facteurs = { slots: 5, timeFactor: 1, speedMultiplier: 1 };

const rouge = donne("mysteriousRedLiquid"), violet = donne("mysteriousPurpleLiquid");
const quete = idleAdventureAddItemV1(s, { id: "q1", definitionId: "quest:sewers", wikiItemId: 278, name: "Bits of String", kind: "quest", zone: "sewers", set: "", slot: "quest", level: 100, power: 0, toughness: 0, special: 0, locked: false });
const arme = donne("forest:weapon");
assert.equal(idleDaycareBaseHoursV1(rouge), 24);
assert.equal(idleDaycareBaseHoursV1(violet), 24);
assert.equal(idleDaycareBaseHoursV1(quete), 48);

idleAdventureEquipItemV1(s, arme.id, "weapon2");
assert.throws(() => idleDaycarePlaceV1(s, data, arme.id, facteurs), /OBJET_EQUIPE/);
const proposes = idleDaycareSnapshotV1(data, s, facteurs).inventory.map((o) => o.id);
assert.ok([rouge, violet, quete].every((o) => proposes.includes(String(o.id))));
assert.ok(!proposes.includes(String(arme.id)));

for (const o of [rouge, violet, quete]) idleDaycarePlaceV1(s, data, o.id, facteurs);
assert.equal(data.slots.length, 3);
assert.equal(Boolean(s.questMaxed?.sewers), false);
idleDaycareRemoveV1(s, data, quete.id, facteurs);
assert.equal(s.questMaxed.sewers, true, "objet de quête sorti au niveau 100");
assert.ok(s.inventory.some((o) => o.id === quete.id));
console.log("idle-daycare-liquides-quete-v1: OK");
