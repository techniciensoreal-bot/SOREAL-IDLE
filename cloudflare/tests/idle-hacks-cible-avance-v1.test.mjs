import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, advanceIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/* IL 3161, 3194-3196, 3205/3210 : cible par hack, avance automatique de la Resource 3 (en ligne), cible au prochain jalon. */
const T0 = 1_000_000;
const ctx = { bosses: 300 };
const act = (s, p) => applyIdleNguAction(s, p, ctx, T0).state;
const neuf = () => {
  const s = normalizeIdleNguState({ difficulty: "difficile" }, ctx, T0);
  s.systems.hacks.unlocked = true;
  s.resources.r3.cap = 1e9;
  s.resources.r3.current = 1e9;
  s.resources.r3.power = 1e6;
  return s;
};
const hack = (s, id) => s.systems.hacks.data.tracks[id];
const snapHacks = (s) => idleNguSnapshot(s, ctx, T0).systems.find((x) => x.id === "hacks");

/* Bornes de saisie et prochain jalon (Attack/Defense : 10 niveaux par jalon ; EXP : 75). */
{
  let s = neuf();
  s = act(s, { action: "setHackTarget", track: "attackDefense", value: -7 });
  assert.equal(hack(s, "attackDefense").target, -1);
  s = act(s, { action: "setHackTarget", track: "attackDefense", value: 1e12 });
  assert.ok(hack(s, "attackDefense").target < 1e12, "bornée au niveau maximum");
  s = act(s, { action: "setHackTarget", track: "attackDefense", value: 0 });
  hack(s, "attackDefense").level = 13;
  s = act(s, { action: "setHackNextMilestone", track: "attackDefense" });
  assert.equal(hack(s, "attackDefense").target, 20);
  s = act(s, { action: "setHackNextMilestone", track: "attackDefense" });
  assert.equal(hack(s, "attackDefense").target, 30, "un second appui vise le jalon d'après");
  assert.equal(snapHacks(s).avanceAuto, true, "activée par défaut");
}

/* La cible atteinte, la ressource passe au hack suivant dont la cible n'est pas atteinte. */
{
  let s = neuf();
  s = act(s, { action: "setHackTarget", track: "attackDefense", value: 3 });
  s = act(s, { action: "setHackTarget", track: "adventureStats", value: -1 });
  s = act(s, { action: "allocateHack", track: "attackDefense", value: 1e9 });
  const placee = hack(s, "attackDefense").r3;
  assert.ok(placee > 0);
  s = advanceIdleNguState(s, 60, ctx, T0 + 60_000);
  assert.equal(hack(s, "attackDefense").level, 3, "arrêté à la cible");
  assert.equal(hack(s, "attackDefense").r3, 0);
  assert.equal(hack(s, "adventureStats").r3, 0, "cible -1 : sauté");
  assert.equal(hack(s, "timeMachineSpeed").r3, placee);
  assert.ok(hack(s, "timeMachineSpeed").level > 0);
  assert.equal(snapHacks(s).tracks.find((t) => t.id === "attackDefense").info.cibleAtteinte, true);
  /* Un hack à sa cible ne reçoit plus rien. */
  s = act(s, { action: "allocateHack", track: "attackDefense", value: 1000 });
  assert.equal(hack(s, "attackDefense").r3, 0);
}

/* Case décochée : la ressource redevient libre. */
{
  let s = neuf();
  s = act(s, { action: "setHackAdvance", enabled: false });
  s = act(s, { action: "setHackTarget", track: "attackDefense", value: 2 });
  s = act(s, { action: "allocateHack", track: "attackDefense", value: 1e9 });
  const libre = s.resources.r3.current;
  const placee = hack(s, "attackDefense").r3;
  s = advanceIdleNguState(s, 60, ctx, T0 + 60_000);
  assert.equal(hack(s, "attackDefense").level, 2);
  assert.equal(s.systems.hacks.allocation.r3, 0);
  assert.equal(hack(s, "adventureStats").r3 || 0, 0);
  assert.ok(s.resources.r3.current >= libre + placee - 1e-6 || s.resources.r3.current >= s.resources.r3.cap * 0.999);
  assert.equal(snapHacks(s).avanceAuto, false);
}

/* Sans cible (0) : rien ne change, le hack continue. */
{
  let s = neuf();
  s = act(s, { action: "allocateHack", track: "attackDefense", value: 1e9 });
  s = advanceIdleNguState(s, 60, ctx, T0 + 60_000);
  assert.ok(hack(s, "attackDefense").level > 3);
  assert.ok(hack(s, "attackDefense").r3 > 0);
}
console.log("idle-hacks-cible-avance-v1 : OK");
