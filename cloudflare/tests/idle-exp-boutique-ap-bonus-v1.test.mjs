/* EXP achetée en AP : tous les bonus d'EXP puis partie entière (ArbitraryController, méthodes 857 / 859 / 861 -> Character::addExp). */
import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { applyIdleNguAction } from "../src/idle-ngu-actions.js";
import { idleNguBonuses } from "../src/idle-ngu-bonus.js";

const ctx = { bosses: 301 };
let s = normalizeIdleNguState(undefined, ctx, 1_000_000);
s.currencies.ap = 1_000_000;
s.difficulty = "difficile";
s.systems.wishes.unlocked = true;
s.systems.wishes.data.tracks["61"] = { level: 67 };   /* x1,335 */
for (const [id, base] of [["exp200", 200], ["exp500", 500], ["exp2000", 2000]]) {
  const avant = s.currencies.experience;
  const m = idleNguBonuses(s).xpMultiplier;
  assert.ok(m > 1.3, "bonus d'EXP actif");
  const r = applyIdleNguAction(s, { action: "sellShopBuy", itemId: id }, ctx, 1_000_000);
  s = r.state;
  assert.equal(s.currencies.experience - avant, Math.floor(base * m + 1e-9), id);
  assert.equal(r.result.experience, Math.floor(base * m + 1e-9));
}
console.log("OK idle-exp-boutique-ap-bonus-v1");
