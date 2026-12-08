/*
 * Rappels avant Renaissance (relu dans le jeu, build 1260, 2026-12-08 : RebirthReminders 2743 / 2745), montrés dans la fenêtre de Renaissance.
 * Anti-spoil (règle n°2) : rien sur un système fermé ni sur un titan pas encore accessible.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { normalizeIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";
import { rappelsRenaissanceV1 } from "../src/idle-ngu-snapshot.js";

const T = 10_000_000;
const vide = { puits: false, fruits: false, sang: 0, titans: [] };

/* Joueur neuf : aucun rappel. */
{
  const s = normalizeIdleNguState({}, { bosses: 0 }, T);
  assert.deepEqual(idleNguSnapshot(s, { bosses: 0 }, T).rebirth.rappels, vide);
}
const titans = [
  { id: "t1", name: "GRB", progressionUnlocked: true, state: { nextAt: 0 } },
  { id: "t2", name: "Grand Corrupted Tree", progressionUnlocked: true, state: { nextAt: T + 1 } },
  { id: "t3", name: "Jake From Accounting", progressionUnlocked: false, state: { nextAt: 0 } },
  { id: "t4", name: "UUG", progressionUnlocked: true, state: { nextAt: 0 } }
];
const s = normalizeIdleNguState({}, { bosses: 100 }, T);
s.systems.moneyPit.unlocked = true;
s.systems.moneyPit.data.tossesThisRun = 0;
s.systems.moneyPit.data.nextAt = 0;
s.currencies.gold = 5000;
s.systems.yggdrasil.unlocked = true;
s.systems.yggdrasil.data.fruits = { gold: { active: true, growthHours: 1.2 } };
s.systems.bloodMagic.unlocked = true;
s.systems.bloodMagic.data.spells = {};
s.currencies.blood = 42;
assert.deepEqual(rappelsRenaissanceV1(s, titans, T), { puits: true, fruits: true, sang: 42, titans: ["GRB"] });

s.currencies.gold = 1000;
s.systems.yggdrasil.data.fruits.gold.growthHours = 0.5;
s.systems.bloodMagic.data.spells.autoCounterfeitGold = true;
assert.deepEqual(rappelsRenaissanceV1(s, [], T), vide, "1 000 Or exactement, fruit pas mûr, sort automatique actif : rien");

/* Systèmes fermés : rien, même avec des restes dans la sauvegarde. */
s.currencies.gold = 5000;
s.systems.bloodMagic.data.spells = {};
s.systems.yggdrasil.data.fruits.gold.growthHours = 3;
for (const id of ["moneyPit", "yggdrasil", "bloodMagic"]) s.systems[id].unlocked = false;
assert.deepEqual(rappelsRenaissanceV1(s, [], T), vide);

/* La fenêtre : une ligne par rappel ; sans rappel, le message « rien à faire ». */
{
  const fenetre = {};
  const doc = { getElementById: () => ({}), createElement: () => ({}), head: { appendChild() {} } };
  vm.runInNewContext(fs.readFileSync("cloudflare/public/modules/renaissance-fenetre-v1.js", "utf8"), { window: fenetre, document: doc });
  const carte = (rappels) => fenetre.__SOREAL_IDLE_RENAISSANCE_FENETRE_V1__.carte({ gain: 2, actuel: 1, rapport: 2, refermes: [], fmt: String, rappels });
  const html = carte({ puits: true, fruits: true, sang: 42, titans: ["GRB"] });
  for (const t of ["Avant de renaître", "Money Pit : il attend ton Or.", "Yggdrasil : des fruits sont prêts", "il te reste 42 de Sang", "GRB est toujours disponible"]) assert.ok(html.includes(t), t);
  const rien = carte(vide);
  assert.ok(rien.includes("Rien d’autre à faire : tu peux renaître."));
  assert.ok(!/Money Pit|Yggdrasil|Sang/.test(rien), "rien de fermé n'est cité");
  assert.ok(!carte(undefined).includes("Avant de renaître"), "sans donnée (voyage d'un défi) : pas de bloc");
}
console.log("idle-rappels-renaissance-v1 : OK");
