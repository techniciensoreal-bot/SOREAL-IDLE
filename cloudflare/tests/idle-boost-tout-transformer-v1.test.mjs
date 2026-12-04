import assert from "node:assert/strict";
import fs from "node:fs";
import { idleInventoryTransformAllBoostsV1 } from "../src/idle-inventory-auto-v1.js";
import { createIdleAdventureStateV47, idleAdventureBoostV1 } from "../src/idle-adventure-v47.js";

/* Trois boutons « tout en une couleur » (Norman, 2026-12-04), récompense finale du défi des 100 niveaux. */
const boost = (id, type, force, plus = {}) => Object.assign(idleAdventureBoostV1(type, force), { id }, plus);
const sac = () => Object.assign(createIdleAdventureStateV47(), { inventory: [boost("a", "power", 5), boost("b", "toughness", 10, { level: 7 }), boost("c", "special", 2, { locked: true }), { id: "x", kind: "equipment" }] });

assert.throws(() => idleInventoryTransformAllBoostsV1(sac(), "power", { boostTransformUnlocked: true }), /TRANSFORMATION_BOOST_VERROUILLEE/, "dernière complétion exigée");
assert.throws(() => idleInventoryTransformAllBoostsV1(sac(), "rose", { boostTransformFree: true }), /TYPE_BOOST_INVALIDE/);
const s = sac();
const r = idleInventoryTransformAllBoostsV1(s, "power", { boostTransformFree: true });
assert.equal(r.transformed, 1, "le déjà orange et le verrouillé ne comptent pas");
assert.deepEqual(s.inventory.map((o) => o.id), ["a", "b", "c", "x"], "mêmes places");
assert.equal(s.inventory[1].boostType, "power");
assert.equal(s.inventory[1].strength, 10, "même palier");
assert.equal(s.inventory[1].level, 0, "le niveau repart à 0, comme avec Q/W/E");
assert.equal(s.inventory[2].boostType, "special", "verrouillé intact");

const ui = fs.readFileSync(new URL("../public/modules/ui-inventaire-v1.js", import.meta.url), "utf8");
assert.ok(ui.includes("!u.boostTransformFree)return ''"), "aucun bouton avant la récompense (anti-spoil)");
assert.ok(ui.includes("transformAll"));
console.log("idle-boost-tout-transformer-v1: OK");
