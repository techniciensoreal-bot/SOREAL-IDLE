import assert from "node:assert/strict";
import { normalizeIdleNguState, advanceIdleNguState } from "../src/idle-ngu-progression.js";

/* Norman (2026-11-28) : pendant le defi des 100 niveaux (comme 24 Hour et Troll), l'avancee hors ligne est coupee ET le compteur « Temps ecoule » ne defile plus. */
const T0 = 1_000_000_000_000;
for (const id of ["hundredLevels", "twentyFourHours", "troll"]) {
  const s = normalizeIdleNguState({}, { bosses: 10 }, T0);
  s.challenge.active = id;
  s.challenge.startedAt = T0;
  const apres = advanceIdleNguState(s, 3600, { bosses: 10 }, T0 + 3600_000);
  const ecoule = (T0 + 3600_000 - apres.challenge.startedAt) / 1000;
  assert.equal(ecoule, 0, id + " : une heure hors ligne ne compte pas au chrono");
}
/* un defi qui n'est pas « sans hors ligne » garde son chrono */
{
  const s = normalizeIdleNguState({}, { bosses: 10 }, T0);
  s.challenge.active = "basic"; s.challenge.startedAt = T0;
  const apres = advanceIdleNguState(s, 3600, { bosses: 10 }, T0 + 3600_000);
  assert.equal(apres.challenge.startedAt, T0, "basic : chrono inchange");
}
/* « Facteur de temps de Renaissance » : le temps hors ligne d'un defi sans hors ligne n'entre pas dans le temps de la Renaissance (Norman, 2026-11-28) */
for (const id of ["hundredLevels", "twentyFourHours", "troll"]) {
  const s = normalizeIdleNguState({}, { bosses: 10 }, T0);
  s.challenge.active = id; s.challenge.startedAt = T0; s.runStartedAt = T0;
  const apres = advanceIdleNguState(s, 3600, { bosses: 10 }, T0 + 3600_000);
  assert.equal((T0 + 3600_000 - apres.runStartedAt) / 1000, 0, id + " : une heure hors ligne n'entre pas dans le temps de la Renaissance");
}
{
  const s = normalizeIdleNguState({}, { bosses: 10 }, T0);
  s.challenge.active = ""; s.runStartedAt = T0;
  const apres = advanceIdleNguState(s, 3600, { bosses: 10 }, T0 + 3600_000);
  assert.equal(apres.runStartedAt, T0, "hors defi : le temps de la Renaissance est inchange");
}
/* « Calque le comportement du jeu » (Norman, 2026-12-08, Character::addOfflineProgress) : les échéances en heure réelle ne profitent pas de l'absence ; le tour quotidien et le Muffin, si. */
{
  const s = normalizeIdleNguState({}, { bosses: 10 }, T0);
  s.challenge.active = "troll"; s.challenge.startedAt = T0;
  s.systems.moneyPit.data.nextAt = T0 + 600_000;
  s.systems.moneyPit.data.lastTossAt = T0 - 60_000;
  s.systems.dailySpin.data.readyAt = T0 + 600_000;
  s.adventure.titans = { ...s.adventure.titans, essai: { nextAt: T0 + 900_000 } };
  s.selloutEffects = { ...s.selloutEffects, remaining: { macguffinMuffin: 7200 } };
  const apres = advanceIdleNguState(s, 3600, { bosses: 10 }, T0 + 3600_000);
  assert.equal(apres.systems.moneyPit.data.nextAt, T0 + 4200_000, "Money Pit : il reste le même temps d'attente");
  assert.equal(apres.systems.moneyPit.data.lastTossAt, T0 + 3540_000, "Money Pit : dernier lancer décalé aussi");
  assert.equal(apres.adventure.titans.essai?.nextAt, T0 + 4500_000, "Titan : même attente qu'avant l'absence");
  assert.equal(apres.systems.dailySpin.data.readyAt, T0 + 600_000, "tour quotidien : il avance pendant l'absence");
  assert.equal(apres.selloutEffects.remaining.macguffinMuffin, 3600, "Muffin : il s'écoule");
}
console.log("idle-defi-chrono-hors-ligne-v1: OK");
