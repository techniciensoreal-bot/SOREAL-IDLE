import assert from "node:assert/strict";
import {
  createIdleAdventureStateV47,
  idleAdventureAddItemV1,
  idleAdventureEquipItemV1,
  idleAdventureItemAtLevelV47
} from "../src/idle-adventure-v47.js";
import "../src/idle-ngu-progression.js";
import { moneyPitMonterNiveauxV1 } from "../src/idle-ngu-snapshot.js";

/*
 * Money Pit « tout monter » comme le jeu (build 1260, InventoryController::allLevelUp 3653 : seconde arme comprise, puis checkIfMaxxedAll 3655) : une pièce arrivée à 100 entre dans la collection.
 */
const adv = createIdleAdventureStateV47();
adv.dualWieldRatio = 0.5;
const donne = (def, niveau) => idleAdventureAddItemV1(adv, idleAdventureItemAtLevelV47(def, niveau));
const a = donne("forest:weapon", 99), b = donne("pirate:cutlass", 40);
idleAdventureEquipItemV1(adv, a.id, "weapon");
idleAdventureEquipItemV1(adv, b.id, "weapon2");
const state = { adventure: adv, systems: {} };
assert.ok(Number(adv.itemList["forest:weapon"].maxLevel) < 100);
assert.equal(moneyPitMonterNiveauxV1(state, "levelUpAll"), 2);
assert.equal(a.level, 100);
assert.equal(b.level, 41, "la seconde arme monte aussi");
assert.equal(adv.itemList["forest:weapon"].maxLevel, 100, "enregistré dans la collection");

/* Seconde arme verrouillée : elle ne monte pas. */
adv.dualWieldRatio = 0;
moneyPitMonterNiveauxV1(state, "levelUpAll");
assert.equal(b.level, 41);
console.log("idle-money-pit-niveaux-collection-v1: OK");
