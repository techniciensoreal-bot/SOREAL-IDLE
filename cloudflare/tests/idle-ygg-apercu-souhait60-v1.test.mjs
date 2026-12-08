/* L'aperçu du Fruit of MacGuffin α compte le souhait 60, comme la consommation (FruitController::consumeMacguffinFruit 5071 : totalFruitGuffbonus). */
import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { apercuYggFruitV1 } from "../src/idle-ngu-systemes.js";
import { IDLE_NGU_YGG_FRUITS } from "../src/idle-ngu-catalogues.js";

const ctx = { bosses: 301 };
const def = IDLE_NGU_YGG_FRUITS.find((f) => f.effect === "macguffinAlpha");
const apercu = (niveau) => {
  const s = normalizeIdleNguState({ difficulty: "extreme" }, ctx, 1_000_000);
  s.difficulty = "extreme";
  s.systems.wishes.unlocked = true;
  s.systems.wishes.data.tracks["60"] = Object.assign({}, s.systems.wishes.data.tracks["60"], { level: niveau });
  return apercuYggFruitV1(s, def, { tier: 24, growthHours: 24, firstHarvestThisRun: false }).eat.effets[0][1];
};
const sans = apercu(0);
const avec = apercu(5);
assert.ok(sans > 0);
assert.ok(avec >= Math.floor(sans * 2) - 1 && avec > sans, "souhait 60 niveau 5 : x2 (" + sans + " -> " + avec + ")");
console.log("OK idle-ygg-apercu-souhait60-v1");
