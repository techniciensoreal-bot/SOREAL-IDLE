import assert from "node:assert/strict";
import { normalizeIdleAdventureStateV47, applyIdleAdventureActionV47, advanceTitanAutoKillV1 } from "../src/idle-adventure-v47.js";
import { facteurHomardPapierV1 } from "../src/idle-adventure-combat.js";
import { normalizeIdleNguState, advanceIdleNguState } from "../src/idle-ngu-progression.js";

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

// --- AdventureController::manageFight (Auto-Kill en ligne) appelle LootDrop::zoneNDrop : canne garantie de Walderp, puis MacGuffins et record d'Or (ctx.apresAutoKill). ---
{
  const etat = normalizeIdleAdventureStateV47({});
  etat.unlockFlags.walderpFinalDefeated = true;
  etat.titans.t5 = { kills: 7, nextAt: 0, autoKill: true };
  const recus = [];
  sansHasard(0.5, () => advanceTitanAutoKillV1(etat, { bosses: 300, enLigne: true, stats: FORT, wishLevels: {}, apresAutoKill: (k) => recus.push(k) }, 60, 10_000_000));
  assert.ok(etat.dernierButinAutoKill.objets.some((o) => o.definitionId === "wanderersCane"), "canne garantie");
  assert.equal(recus.length, 1);
  assert.ok(recus[0].id === "t5" && recus[0].gold > 0 && recus[0].name);
  const absent = normalizeIdleAdventureStateV47({});
  absent.unlockFlags.walderpFinalDefeated = true;
  absent.titans.t5 = { kills: 7, nextAt: 0 };
  advanceTitanAutoKillV1(absent, { bosses: 300, enLigne: false, stats: FORT, wishLevels: {}, apresAutoKill: () => assert.fail("hors ligne : ni MacGuffin ni record") }, 6 * 3600, 100_000_000);
  assert.ok(absent.titans.t5.kills > 7);
}
// --- Le record d'Or de la Machine temporelle suit un Auto-Kill en ligne (goldDrop -> setbaseGold). ---
{
  const ctx = { bosses: 100, adventurePower: 1e9, adventureToughness: 1e9 };
  const s = normalizeIdleNguState(null, ctx, 1000);
  s.adventure.autoKillTitansEnabled = true;
  const r = advanceIdleNguState(s, 60, ctx, 61_000);
  assert.ok(r.systems.timeMachine.data.bestGoldThisRun > 0);
  assert.ok(/^t[0-9]$/.test(r.systems.timeMachine.data.bestGoldMob.titan), "le titan au plus gros butin est retenu");
}

// --- Les récompenses de l'Auto-Kill (EXP, AP, Or) arrivent dans les monnaies, en ligne comme au retour d'une absence (aucune n'est comptée deux fois). ---
for (const secondes of [60, 36000]) {
  const ctx = { bosses: 100, adventurePower: 1e9, adventureToughness: 1e9 };
  const s = normalizeIdleNguState(null, ctx, 1000);
  s.adventure.autoKillTitansEnabled = true;
  const r = advanceIdleNguState(s, secondes, ctx, 1000 + secondes * 1000);
  const p = r.adventure.permanent;
  assert.ok(p.ap > 0 && r.currencies.ap === p.ap, "AP versés");
  assert.equal(r.currencies.gold, p.gold, "Or versé");
  assert.equal(r.currencies.experience, p.experience, "EXP versée une seule fois");
}

// --- Perk 34 : l'Auto-Kill en ligne lit le compteur de victoires sans l'avancer ; hors ligne, 3 x niveau - compteur victoires rapportent la moitié entière en plus. ---
{
  const neuf = () => { const e = normalizeIdleAdventureStateV47({}); e.titans.t1 = { kills: 1, nextAt: 0, autoKill: true }; return e; };
  const ctx = { bosses: 58, stats: FORT, wishLevels: {}, titanExpBonusKills: 3 };
  const enLigne = neuf();
  advanceTitanAutoKillV1(enLigne, { ...ctx, enLigne: true }, 60, 10_000_000);
  assert.equal(enLigne.titans.t1.rebirthKills || 0, 0);
  assert.equal(enLigne.permanent.experience, 52.5, "aucun combat ce Rebirth : +50 %");
  const absent = neuf();
  advanceTitanAutoKillV1(absent, { ...ctx, enLigne: false }, 10 * 3600, 100_000_000);
  const n = absent.titans.t1.rebirthKills;
  assert.ok(n > 3);
  assert.equal(absent.permanent.experience, 35 * n + 17 * 3, "3 victoires bonifiées de floor(35 / 2)");
}

// --- THE BEAST hors ligne : compté sur la version sélectionnée, sans valider ses drapeaux de version. ---
{
  const e = normalizeIdleAdventureStateV47({});
  e.titans.t6 = { kills: 1, nextAt: 0, version: "brutal" };
  e.unlockFlags.titan6Unlocked = true;
  advanceTitanAutoKillV1(e, { bosses: 300, difficulty: "difficile", enLigne: false, stats: FORT, wishLevels: {} }, 24 * 3600, 100_000_000);
  assert.ok(e.titans.t6.difficultyKills?.brutal > 0, "version sélectionnée");
  assert.ok(!e.unlockFlags.beastBrutalDefeated && !e.unlockFlags.beastDefeated_brutal);
}

// --- ROCK LOBSTER (titan11AddToughnessHP) : Robustesse et PV x3 par objet « Paper » manquant (arme principale, plastron, accessoires ; pas la seconde arme). ---
{
  const e = normalizeIdleAdventureStateV47({});
  e.inventory.push({ id: "a", definitionId: "gaudy:weapon" }, { id: "b", definitionId: "bread:chest" }, { id: "c", definitionId: "scrap:paper" });
  assert.equal(facteurHomardPapierV1(e), 27);
  e.equipment.weapon2 = "a";
  assert.equal(facteurHomardPapierV1(e), 27, "seconde arme ignorée");
  e.equipment.weapon = "a";
  e.equipment.chest = "b";
  assert.equal(facteurHomardPapierV1(e), 3);
  e.equipment.accessories = ["c"];
  assert.equal(facteurHomardPapierV1(e), 1);
}

console.log("idle-titans-jeu-1260-v1 : OK");
