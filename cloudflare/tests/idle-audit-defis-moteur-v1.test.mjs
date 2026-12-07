/* Audit des défis contre le jeu (2026-12-07) : chaque règle corrigée côté moteur. */
import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, rebirthIdleNguState, advanceIdleNguState } from "../src/idle-ngu-progression.js";
import { challengeAction, autoCompleteChallengeV1 } from "../src/idle-ngu-snapshot.js";
import { applyTrollEffectV1, createTrollStateV1, trollBossDividerV1 } from "../src/idle-ngu-systemes.js";
import { repriseEnergieTrollBasicV1 } from "../src/idle-basic-training.js";
import { idleEquipementEffectifV1 } from "../src/idle-adventure-v47.js";

const T = 1_800_000_000_000, ctx = { bosses: 10 };   /* sous la cible : le défi ne se valide pas tout seul */
const neuf = (active = "", tier = "normal") => {
  const s = normalizeIdleNguState({}, ctx, T);
  s.systems.challenges.unlocked = true;
  Object.assign(s.challenge, { active, activeTier: tier, startedAt: active ? T : 0 });
  s.runStartedAt = T - 3600_000;
  return s;
};

/* Difficulté figée pendant un défi, par les deux chemins. */
for (const active of ["basic", "noRebirth"]) {
  const s = neuf(active); s.difficulty = "difficile";
  assert.throws(() => applyIdleNguAction(s, { action: "difficulty", value: "normal" }, ctx, T), /DEFI_DIFFICULTE_INTERDITE/);
}
{ const s = neuf("basic"); s.difficulty = "difficile";
  assert.throws(() => rebirthIdleNguState(s, ctx, T, { difficulty: "normal" }), /DEFI_DIFFICULTE_INTERDITE/); }

/* No Augmentations : aucun chemin ne place d'énergie. */
{ const s = neuf("noAugmentations"); s.systems.augmentations.unlocked = true; s.resources.energy.current = 1000;
  assert.throws(() => applyIdleNguAction(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: 100 }, ctx, T), /DEFI_SANS_AUGMENTATIONS/); }

/* 24 heures : objectif plafonné à 300, échec enregistré. */
{ const s = neuf("twentyFourHours"); s.challenge.completions.twentyFourHours = 10;
  autoCompleteChallengeV1(s, { bosses: 0 }, T + 24 * 3600_000);
  assert.equal(s.challenge.active, "");
  assert.equal(s.challenge.lastFailure.id, "twentyFourHours");
  assert.equal(s.challenge.lastFailure.seq, 1); }

/* Blind : une Renaissance n'annule pas l'abandon différé ; son chrono n'avance pas hors ligne. */
{ const s = neuf("blind");
  challengeAction(s, { mode: "stop" }, ctx, T);
  const apres = rebirthIdleNguState(s, ctx, T + 1000);
  assert.ok((apres.state || apres).challenge.blindQuitAt > 0, "l'abandon reste programmé"); }
{ const s = neuf("blind"); s.updatedAt = T;
  const a = advanceIdleNguState(s, 3600, ctx, T + 3600_000);
  assert.equal(a.challenge.startedAt, T + 3600_000, "une heure d'absence : le chrono du Blind n'a pas bougé"); }

/* Troll : pas de troll pendant une absence ni dans une projection ; barres de la Time Machine gardées ; énergie de l'Entraînement de base reprise. */
{ const s = neuf("troll"); s.challenge.troll = createTrollStateV1(); s.challenge.troll.timer = 119; s.updatedAt = T;
  assert.equal(advanceIdleNguState(structuredClone(s), 3600, ctx, T + 3600_000).challenge.troll.count, 0, "absence : aucun troll");
  assert.equal(advanceIdleNguState(structuredClone(s), 10, { ...ctx, sansTroll: true }, T + 10_000).challenge.troll.count, 0, "projection : aucun troll");
  assert.equal(advanceIdleNguState(structuredClone(s), 10, ctx, T + 10_000).challenge.troll.count, 1); }
{ const s = neuf("troll"); const tm = s.systems.timeMachine.data; Object.assign(tm, { speedLevel: 9, speedProgress: 0.4, goldLevel: 3, goldProgress: 0.2 });
  applyTrollEffectV1(s, "timeMachine");
  assert.deepEqual([tm.speedLevel, tm.speedProgress, tm.goldLevel, tm.goldProgress], [0, 0.4, 0, 0.2]); }
{ const s = neuf("troll"); s.challenge.troll = createTrollStateV1();
  const stats = { metaNgu: s, entrainementBase: { skills: { attaquePassive: { allocation: 50 } } } };
  repriseEnergieTrollBasicV1(stats);
  assert.equal(stats.entrainementBase.skills.attaquePassive.allocation, 50, "aucun troll : rien ne bouge");
  applyTrollEffectV1(s, "energy");
  repriseEnergieTrollBasicV1(stats);
  assert.equal(stats.entrainementBase.skills.attaquePassive.allocation, 0);
  stats.entrainementBase.skills.attaquePassive.allocation = 7;
  repriseEnergieTrollBasicV1(stats);
  assert.equal(stats.entrainementBase.skills.attaquePassive.allocation, 7, "une reprise ne s'applique qu'une fois"); }
/* La division du multiplicateur de boss survit à l'abandon, tombe à la Renaissance. */
{ const s = neuf("troll"); s.challenge.trollDiviseur = 4;
  challengeAction(s, { mode: "stop" }, ctx, T);
  assert.equal(trollBossDividerV1(s), 4);
  const r = rebirthIdleNguState(s, ctx, T + 1000);
  assert.equal(trollBossDividerV1(r.state || r), 1); }

/* No Equipment : les stats permanentes de set restent. */
{ const e = idleEquipementEffectifV1({ challenge: { active: "noEquipment" }, adventure: { setRewards: { adventurePower: 5, adventureHp: 15, idleAttack: true }, cube: { power: 1000, toughness: 1000 }, idleAttackBonus: 0.2 } });
  assert.deepEqual([e.power, e.hp], [5, 15]);
  assert.ok(e.specials.dropChancePct > 0 && e.specials.goldDropsPct > 0, "paliers du Cube gardés");
  assert.ok(Math.abs(e.specials.idleAttackMultiplier - 1.8) < 1e-9); }

console.log("idle-audit-defis-moteur-v1: OK");
