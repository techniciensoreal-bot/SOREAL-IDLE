import assert from "node:assert/strict";
import { normalizeIdleNguState, advanceIdleNguState } from "../src/idle-ngu-progression.js";

/*
 * Farm d'Aventure hors ligne (2026-12-08) : l'Or, l'EXP et les AP des ennemis tués pendant l'absence sont versés dans les monnaies, comme après un kill en ligne
 * (signalé par l'audit des titans : ils restaient dans adventure.permanent).
 */
const ctx = { bosses: 60, bestGold: 1e12, adventurePower: 1e30 };
const T = 1_000_000;
const hasard = Math.random; Math.random = () => 0.05;
try {
  let s = normalizeIdleNguState({}, ctx, T);
  s.adventure.permanent.adventurePower = 1e15; s.adventure.permanent.adventureToughness = 1e15; s.adventure.permanent.adventureHp = 1e15;
  s.adventure.selectedZone = "sewers"; s.adventure.lastCombatZone = "sewers"; s.adventure.zone.encounters.sewers = 1;
  const avant = { gold: s.currencies.gold, ap: s.currencies.ap, exp: s.currencies.experience, p: { ...s.adventure.permanent } };
  s = advanceIdleNguState(s, 3600, ctx, T + 3_600_000);
  const r = s.adventure.lastAutoFarmSummaryV1;
  const d = (k) => (Number(s.adventure.permanent[k]) || 0) - (Number(avant.p[k]) || 0);
  console.log("kills", r && r.kills, "| gagné par l'Aventure : or", d("gold"), "ap", d("ap"), "exp", d("experience"), "| versé : or", s.currencies.gold - avant.gold, "ap", s.currencies.ap - avant.ap, "exp", s.currencies.experience - avant.exp);
  assert.ok(r && r.kills > 100, "le farm hors ligne a tourné");
  assert.ok(d("gold") > 0 && s.currencies.gold - avant.gold >= d("gold") * 0.999, "l'Or du farm est versé");
  if (d("ap") > 0) assert.ok(s.currencies.ap - avant.ap >= d("ap"), "les AP des boss sont versés");
  if (d("experience") > 0) assert.ok(s.currencies.experience - avant.exp >= 1, "l'EXP est versée");
} finally { Math.random = hasard; }
console.log("idle-farm-hors-ligne-recompenses-v1: OK");
