/* Tutorial Cube au niveau 100 : 10 000 AP (avec le bonus d'AP), versés une seule fois, y compris en rattrapage (checkforBonuses, méthode 3406 du jeu). */
import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { applyIdleNguAction } from "../src/idle-ngu-actions.js";
import { syncIdleNguState, apWithBonusV1 } from "../src/idle-ngu-bonus.js";

const ctx = { bosses: 4 };
const neuf = () => normalizeIdleNguState(undefined, ctx, 1_000_000);

/* 1) cube monté à 100 par une action d'Aventure : versé tout de suite */
{
  let s = neuf();
  const avant = s.currencies.ap;
  s = applyIdleNguAction(s, { action: "adventure", adventure: { action: "addItem", definitionId: "tutorialCube", level: 100 } }, ctx, 1_000_000).state;
  assert.equal(s.adventure.unlockFlags.tutorialCubeMaxed, true);
  assert.equal(s.currencies.ap - avant, apWithBonusV1(s, 10000));
  assert.ok(s.currencies.ap - avant >= 10000);
  const apres = s.currencies.ap;
  s = syncIdleNguState(s, ctx, 1_000_600);
  assert.equal(s.currencies.ap, apres, "jamais deux fois");
}

/* 2) rattrapage : cube fini avant le correctif (drapeau posé, AP jamais versés) */
{
  let s = neuf();
  s.adventure.unlockFlags.tutorialCubeMaxed = true;
  s.adventure.setRewards.ap = 10000;
  delete s.records.apTutorialCubeV1;
  const avant = s.currencies.ap;
  s = syncIdleNguState(s, ctx, 1_000_500);
  const gagne = s.currencies.ap - avant;
  assert.ok(gagne >= 10000, "rattrapage à la première synchro");
  /* relecture depuis la sauvegarde (JSON) puis plusieurs synchros : idempotent */
  s = syncIdleNguState(JSON.parse(JSON.stringify(s)), ctx, 1_001_000);
  s = syncIdleNguState(JSON.parse(JSON.stringify(s)), ctx, 1_500_000);
  assert.equal(s.currencies.ap - avant, gagne);
}

/* 3) cube pas fini : rien */
{
  let s = neuf();
  s = syncIdleNguState(s, ctx, 1_000_500);
  assert.equal(s.currencies.ap, 0);
}
console.log("OK idle-tutorial-cube-ap-v1");
