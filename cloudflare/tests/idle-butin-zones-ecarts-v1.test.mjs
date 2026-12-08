import assert from "node:assert/strict";
import "../src/idle-ngu-progression.js"; // ordre d'import : évite le cycle idle-adventure-v47 <-> butin
import {
  createIdleAdventureStateV47,
  applyIdleAdventureActionV47,
  IDLE_ADVENTURE_ZONES
} from "../src/idle-adventure-v47.js";

/* Écarts de butin relevés contre le jeu (IL, build 1260, 2026-12-08). Source à côté de chaque bloc. */
const avecAlea = (valeur, fn) => {
  const avant = Math.random;
  Math.random = () => valeur;
  try { return fn(); } finally { Math.random = avant; }
};
const kill = (zoneId, boss, alea, ctx = {}) => {
  const z = IDLE_ADVENTURE_ZONES.find((x) => x.id === zoneId);
  const c = { bosses: Math.max(300, z.boss), difficulty: "extreme", difficultyPeaks: { normal: 301, difficile: 301, extreme: 301 }, ...ctx };
  let s = createIdleAdventureStateV47();
  s.inventory = s.inventory.filter((i) => i.definitionId !== "tutorialCube");
  return avecAlea(alea, () => {
    s = applyIdleAdventureActionV47(s, { action: "selectZone", zone: zoneId }, c, 1).state;
    return applyIdleAdventureActionV47(s, { action: "zoneKill" }, { ...c, forceBoss: boss }, 2);
  });
};

// LootDrop::zone12Drop (AVSP) : EXP du boss = Min(0,1 ; 0,01 x facteur de butin), 10 EXP.
assert.equal(kill("avsp", true, 0.05, { dropMultiplier: 100 }).result.experience, 10, "AVSP : le plafond de l'EXP du boss est 10 %, pas 1 %");
assert.equal(kill("avsp", true, 0.101, { dropMultiplier: 100 }).result.experience, 0, "AVSP : au-dessus de 10 %, rien");

console.log("idle-butin-zones-ecarts-v1: OK");
