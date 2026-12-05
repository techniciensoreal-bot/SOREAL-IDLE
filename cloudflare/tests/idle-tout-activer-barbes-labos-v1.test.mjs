import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, rebirthIdleNguState } from "../src/idle-ngu-progression.js";

/* Norman (2026-12-05) : « Désactiver / Activer toutes les barbes » et « … tous les labos » ; la reprise remet les derniers activés. */
const ctx = { bosses: 100 }, t = 5_000_000;
const depart = () => {
  const s = normalizeIdleNguState({}, ctx, t);
  s.systems.beards.unlocked = true;
  s.systems.diggers.unlocked = true;
  return s;
};
const agir = (s, p) => applyIdleNguAction(s, p, ctx, t).state;

/* Barbes : on reprend la dernière choisie, pas la première de la liste. */
{
  let s = depart();
  s = agir(s, { action: "selectTrack", system: "beards", track: "defense" });
  s = agir(s, { action: "toggleAllBeards", active: false });
  assert.deepEqual(s.systems.beards.data.activeTracks, []);
  assert.equal(s.systems.beards.active, false);
  s = normalizeIdleNguState(JSON.parse(JSON.stringify(s)), ctx, t);
  s = agir(s, { action: "toggleAllBeards", active: true });
  assert.deepEqual(s.systems.beards.data.activeTracks, ["defense"], "la mémoire survit à la sauvegarde");
  assert.equal(s.systems.beards.active, true);
}
/* Barbes sans souvenir : la première débloquée, dans la limite des emplacements. */
{
  const s = agir(depart(), { action: "toggleAllBeards", active: true });
  assert.equal(s.systems.beards.data.activeTracks.length, 1);
}
/* Système éteint avec une ancienne liste : un clic relance cette barbe au lieu de la retirer. */
{
  let s = depart();
  s.systems.beards.data.activeTracks = ["attack"];
  s.systems.beards.active = false;
  s = agir(s, { action: "selectTrack", system: "beards", track: "attack" });
  assert.deepEqual(s.systems.beards.data.activeTracks, ["attack"]);
  assert.equal(s.systems.beards.active, true);
}

/* Labos : mêmes labos, mêmes niveaux, y compris après un Rebirth (qui les éteint). */
const avecOr = (s) => {
  s.systems.timeMachine.unlocked = true;
  s.systems.timeMachine.data.speedLevel = 1000;
  s.systems.timeMachine.data.goldLevel = 1000;
  s.systems.timeMachine.data.bestGoldThisRun = 1e30;
  s.systems.timeMachine.active = true;
  return s;
};
{
  let s = avecOr(depart());
  s.currencies.gold = 1e40;
  for (let i = 0; i < 3; i += 1) s = agir(s, { action: "upgradeDigger", digger: "stats" });
  s = agir(s, { action: "setDiggerLevel", digger: "stats", level: 2 });
  s = agir(s, { action: "toggleDigger", digger: "stats", active: true });
  s = agir(s, { action: "toggleAllDiggers", active: false });
  assert.equal(s.systems.diggers.data.diggers.stats.active, false);
  s = agir(s, { action: "setDiggerLevel", digger: "stats", level: 3 });
  s = avecOr(s);
  s = agir(s, { action: "toggleAllDiggers", active: true });
  assert.equal(s.systems.diggers.data.diggers.stats.active, true);
  assert.equal(s.systems.diggers.data.diggers.stats.runLevel, 2, "le niveau de travail d'avant");
  assert.equal(s.systems.diggers.data.diggers.drop.active, false);

  const apres = rebirthIdleNguState(s, { ...ctx, runSeconds: 3600 }, t + 3_600_000);
  const etat = apres.state || apres;
  assert.equal(etat.systems.diggers.data.diggers.stats.active, false);
  assert.deepEqual(etat.systems.diggers.data.lastActive, [{ id: "stats", level: 2 }], "mémoire gardée au Rebirth");
}
/* Aucun labo ouvert : refus. */
assert.throws(() => agir(depart(), { action: "toggleAllDiggers", active: true }), /DIGGER_NON_ACHETE/);

console.log("idle-tout-activer-barbes-labos-v1: OK");
