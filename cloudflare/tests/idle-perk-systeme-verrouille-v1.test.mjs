/* Un atout d'un système verrouillé ne s'achète pas (ItopodPerkUIController::doClick, méthodes 476 / 478). */
import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { IDLE_PERKS_CATALOG_V1 } from "../src/idle-perks-v1.js";
import { systemesRequisPerkV1 } from "../src/idle-perks-systemes-v1.js";

const ctx = { bosses: 100 };
const perk = IDLE_PERKS_CATALOG_V1.find((p) => systemesRequisPerkV1(p).join() === "macguffins");
assert.ok(perk, "un atout lié aux seuls MacGuffins");
const depart = (ouvert) => {
  const s = normalizeIdleNguState({ difficulty: "extreme" }, ctx, 1_000_000);
  s.difficulty = "extreme";
  s.systems.perks.unlocked = true;
  s.currencies.pp = 1e9;
  if (ouvert) { s.systems.macguffins.unlocked = true; s.adventure.unlockFlags.walderpFinalDefeated = true; }
  return s;
};
for (const action of ["buyPerk", "buyPerkMax"]) {
  assert.throws(() => applyIdleNguAction(depart(false), { action, perkId: perk.id }, ctx, 1_000_000), /SYSTEME_VERROUILLE/, action);
  const r = applyIdleNguAction(depart(true), { action, perkId: perk.id }, ctx, 1_000_000);
  assert.ok(r.state.systems.perks.data.levels[perk.id] >= 1, action + " : système ouvert");
}
console.log("OK idle-perk-systeme-verrouille-v1");
