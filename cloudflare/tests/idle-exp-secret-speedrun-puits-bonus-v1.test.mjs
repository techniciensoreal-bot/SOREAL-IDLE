/* EXP du secret de speedrun (checkSpeedrunSecret, méthode 2680 : addExp(200)) et du bonus unique 1E12 du Money Pit (tier4TotalReward, 1611 : addExp(100)) : avec les bonus d'EXP. */
import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, rebirthIdleNguState } from "../src/idle-ngu-progression.js";

const ctx = { bosses: 301 };
const avecBonus = (s) => { s.difficulty = "difficile"; s.systems.wishes.unlocked = true; s.systems.wishes.data.tracks["61"].level = 67; return s; };   /* x1,335 */

{
  let s = avecBonus(normalizeIdleNguState({ difficulty: "difficile" }, ctx, 1_000_000));
  s.currencies.experience = 0;
  let t = 1_000_000;
  for (let i = 0; i < 3; i += 1) { s.runStartedAt = t; t += 10 * 60 * 1000; s = rebirthIdleNguState(s, ctx, t); }
  assert.equal(s.records.speedrunBonusClaimed, 1);
  assert.equal(s.currencies.experience, 267, "200 x 1,335");
}

{
  let s = avecBonus(normalizeIdleNguState({ difficulty: "difficile" }, ctx, 1_000_000));
  s.systems.moneyPit.unlocked = true;
  s.records.moneyPitOneTimeMask = 7;
  s.currencies.gold = 1e12;
  s.currencies.experience = 0;
  const alea = Math.random;
  Math.random = () => 0;
  let r;
  try { r = applyIdleNguAction(s, { action: "moneyPit" }, ctx, 10_000_000); } finally { Math.random = alea; }
  const duJet = Number(r.result.reward.experience || 0);
  assert.equal(r.state.currencies.experience - duJet, 133, "100 x 1,335, partie entière");
  assert.equal(r.state.systems.moneyPit.data.rewardsTotal.experience - duJet, 133, "le total affiché compte l'EXP réellement versée");
}
console.log("OK idle-exp-secret-speedrun-puits-bonus-v1");
