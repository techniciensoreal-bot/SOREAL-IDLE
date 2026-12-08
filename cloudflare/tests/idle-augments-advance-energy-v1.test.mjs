import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, advanceIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/*
 * Norman (2026-10-10) : « dans Augmentations, on doit pouvoir faire Advance Energy ». Chaque piste a un niveau cible ; à l'atteinte, l'énergie passe à la piste suivante du même type
 * (Augment vers Augment, Upgrade vers Upgrade, en boucle : jeu 1054 / 1055, relu 2026-12-08) si Advance Energy est activé, sinon elle est rendue. La puissance des Augments n'est pas touchée.
 */
const ctx = { bosses: 120, bestGold: 1e12, adventurePower: 1e9 };
const T = 1_000_000;
function depart() {
  let s = normalizeIdleNguState({}, ctx, T);
  s.adventure.unlockItems.aNumber = true;
  s.systems.augmentations.unlocked = true;
  s.resources.energy.cap = 1e9; s.resources.energy.current = 1e9; s.resources.energy.power = 1e9;
  s.currencies.gold = 1e30;
  return s;
}
const act = (s, payload) => applyIdleNguAction(s, payload, ctx, T).state;
const pairs = (s) => s.systems.augmentations.data.pairs;

// Cible atteinte, sans Advance : l'énergie est rendue.
{
  let s = depart();
  s = act(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: 1e6 });
  assert.equal(pairs(s).scissors.energy, 1e6);
  s = act(s, { action: "setAugmentTarget", pair: "scissors", upgrade: false, value: 1 });
  assert.equal(pairs(s).scissors.target, 1);
  const avant = s.resources.energy.current;
  s = advanceIdleNguState(s, 600, ctx, T + 600_000);
  assert.ok(pairs(s).scissors.level >= 1, "le niveau cible est atteint");
  assert.equal(pairs(s).scissors.energy, 0, "énergie rendue à la cible");
  assert.ok(s.resources.energy.current >= avant, "l'énergie est revenue dans la réserve");
}

// Avec Advance : un Augment passe son énergie à l'Augment suivant (jamais à un Upgrade).
{
  let s = depart();
  s = act(s, { action: "setAugmentAdvance", enabled: true });
  assert.equal(s.systems.augmentations.data.advanceEnergy, true);
  s = act(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: 1e6 });
  s = act(s, { action: "setAugmentTarget", pair: "scissors", upgrade: false, value: 1 });
  s = advanceIdleNguState(s, 600, ctx, T + 600_000);
  const p = pairs(s);
  assert.ok(p.milk.energy >= 1e6 - 1, "l'énergie est passée à l'Augment suivant (obtenu : " + p.milk.energy + ")");
  assert.equal(p.scissors.upgradeEnergy + p.milk.upgradeEnergy, 0, "jamais à un Upgrade");
  assert.equal(p.scissors.energy, 0);
}

// Upgrade vers Upgrade ; après la dernière piste débloquée, retour à la première.
{
  const ids = Object.keys(pairs(depart()));
  const debloquees = idleNguSnapshot(depart(), ctx, T).augmentations.map((d) => d.id).filter((id) => ids.includes(id));
  const derniere = debloquees[debloquees.length - 1];
  let s = depart();
  s = act(s, { action: "setAugmentAdvance", enabled: true });
  pairs(s)[derniere].level = 5;
  s = act(s, { action: "allocateAugment", pair: derniere, upgrade: false, value: 1e6 });
  s = act(s, { action: "setAugmentTarget", pair: derniere, upgrade: false, value: 5 });
  assert.equal(pairs(s)[derniere].energy, 0);
  assert.ok(pairs(s).scissors.energy >= 1e6 - 1, "après la dernière (" + derniere + "), retour à la première");

  let u = depart();
  u = act(u, { action: "setAugmentAdvance", enabled: true });
  pairs(u).scissors.upgradeLevel = 3;
  u = act(u, { action: "allocateAugment", pair: "scissors", upgrade: true, value: 1e6 });
  u = act(u, { action: "setAugmentTarget", pair: "scissors", upgrade: true, value: 3 });
  assert.ok(pairs(u).milk.upgradeEnergy >= 1e6 - 1, "Upgrade vers Upgrade");
  assert.equal(pairs(u).milk.energy, 0);
}

// Une cible déjà atteinte ne garde pas l'énergie qu'on y place ; la réponse expose cibles et réglage.
{
  let s = depart();
  s = act(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: 1e6 });
  s = act(s, { action: "setAugmentTarget", pair: "scissors", upgrade: false, value: 1 });
  s = advanceIdleNguState(s, 600, ctx, T + 600_000);
  s = act(s, { action: "allocateAugment", pair: "scissors", upgrade: false, value: 5e5 });
  assert.equal(pairs(s).scissors.energy, 0, "cible atteinte : plus d'énergie gardée");
  const snap = idleNguSnapshot(s, ctx, T + 700_000);
  const def = snap.augmentations.find((d) => d.id === "scissors");
  assert.equal(def.target, 1);
  assert.equal(typeof def.upgradeTarget, "number");
  assert.equal(typeof snap.augmentationsAdvance, "boolean");
}
// Verrouillé : refusé.
{
  const s = normalizeIdleNguState({}, { bosses: 0 }, T);
  assert.throws(() => applyIdleNguAction(s, { action: "setAugmentAdvance", enabled: true }, { bosses: 0 }, T), /SYSTEME_VERROUILLE/);
}
console.log("idle-augments-advance-energy-v1: OK");
