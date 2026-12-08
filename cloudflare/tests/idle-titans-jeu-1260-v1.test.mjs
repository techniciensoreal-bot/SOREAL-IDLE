import assert from "node:assert/strict";
import { normalizeIdleAdventureStateV47, applyIdleAdventureActionV47 } from "../src/idle-adventure-v47.js";

/* Titans alignés sur le code du jeu (NGU Idle build 1260, 2026-12-08). Chaque bloc cite la méthode IL. */
const sansHasard = (valeur, f) => {
  const vrai = Math.random;
  Math.random = () => valeur;
  try { return f(); } finally { Math.random = vrai; }
};
const FORT = { power: 1e40, toughness: 1e40, regen: 1e40 };

// --- LootDrop::zone14Drop : tant que l'Anneau d'Avidité n'a jamais été obtenu il est garanti, et son tirage à 2 % a lieu en plus. ---
{
  const etat = normalizeIdleAdventureStateV47({});
  etat.unlockFlags.ringOfApathyMaxed = true;
  const r = sansHasard(0, () => applyIdleAdventureActionV47(etat, { action: "titan", titan: "t4" }, { bosses: 300, stats: FORT }, 1000));
  const avidite = r.result.drops.filter((o) => o && o.definitionId === "uug:ringGreed");
  assert.equal(avidite.length, 2, "garanti + tirage à 2 % réussi : deux anneaux");
}

// --- LootDrop::zone26Drop : King Looty tombe au niveau 8 fixe, sans le bonus de niveau des défis No Rebirth (le pendentif de la même liste le reçoit). ---
{
  const etat = normalizeIdleAdventureStateV47({});
  etat.unlockFlags.titan8Unlocked = true;
  const r = sansHasard(0, () => applyIdleAdventureActionV47(etat, { action: "titan", titan: "godmother", difficulty: "easy" }, { bosses: 300, difficulty: "difficile", stats: FORT, titanLootLevelBonus: 1 }, 1000));
  const niveau = (id) => r.result.drops.find((o) => o && o.definitionId === id)?.level;
  assert.equal(niveau("kingLooty"), 8);
  assert.equal(niveau("ascendedX4Pendant"), 9);
}

console.log("idle-titans-jeu-1260-v1 : OK");
