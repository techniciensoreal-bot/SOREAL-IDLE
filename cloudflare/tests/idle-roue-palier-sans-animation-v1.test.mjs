import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-12-08) : roue comme le jeu (build 1260) : nombre de tours avant le palier suivant (DailyRewardController::spinsToNextTier)
 * et tirage sans animation (startNoBullshitSpin). Le tirage reste celui du moteur.
 */
const source = readFileSync("cloudflare/public/modules/roue-journaliere-v1.js", "utf8");
const contexte = { document: { querySelector: () => null }, setTimeout, clearTimeout };
contexte.window = contexte;
vm.runInNewContext(source, contexte);
const api = contexte.__SOREAL_IDLE_ROUE_V1__;

for (const [total, reste] of [[0, 7], [6, 1], [7, 7], [13, 1], [14, 16], [30, 30], [60, 60], [120, 60], [180, 185], [364, 1], [365, 0], [900, 0]]) {
  assert.equal(api.toursAvantPalier(total), reste, String(total));
}
assert.ok(source.includes("window.__lancerRoueIdleV1__(true)"));
assert.ok(source.includes("if(reduit||anim.rapide)"));
console.log("idle-roue-palier-sans-animation-v1: OK");
