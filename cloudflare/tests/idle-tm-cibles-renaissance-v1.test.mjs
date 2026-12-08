/*
 * Machine temporelle (relu dans le jeu, build 1260, 2026-12-08) : les cibles de niveau survivent à la Renaissance (speedTarget / multiTarget ne sont écrits que par le
 * constructeur 4231 et la saisie 4284/4285) ; les niveaux, eux, repartent de la banque.
 */
import assert from "node:assert/strict";
import { normalizeIdleNguState, rebirthIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { tmApplyTargets } from "../src/idle-ngu-pistes.js";

const ctx = { bosses: 100 };
const s = normalizeIdleNguState({}, ctx, 0);
s.systems.timeMachine.unlocked = true;
s.systems.timeMachine.data.speedTarget = 120;
s.systems.timeMachine.data.goldTarget = 45;
s.systems.timeMachine.data.speedLevel = 77;
s.systems.timeMachine.data.goldLevel = 12;
const apres = rebirthIdleNguState(s, ctx, 3_600_000);
const d = (apres.state || apres).systems.timeMachine.data;
assert.equal(d.speedTarget, 120, "cible de vitesse gardée");
assert.equal(d.goldTarget, 45, "cible d'Or gardée");
assert.equal(d.speedLevel, 0, "le niveau repart de la banque (vide)");
assert.equal(d.goldLevel, 0);

/* Cible atteinte (jeu 4260 / 4261) : la ressource est rendue, la barre en cours est gardée. */
{
  const t = normalizeIdleNguState({}, ctx, 0);
  t.systems.timeMachine.unlocked = true;
  t.resources.energy.cap = 1000;
  t.resources.energy.current = 1000;
  let u = applyIdleNguAction(t, { action: "allocate", system: "timeMachine", resource: "energy", value: 500 }, ctx, 1000).state;
  const tm = u.systems.timeMachine;
  tm.data.speedLevel = 8;
  tm.data.speedProgress = 0.4;
  tm.data.speedTarget = 3;
  tmApplyTargets(u);
  assert.equal(tm.allocation.energy, 0, "énergie rendue");
  assert.equal(tm.data.speedProgress, 0.4, "barre gardée");
}
console.log("idle-tm-cibles-renaissance-v1 : OK");
