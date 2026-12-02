import assert from "node:assert/strict";
import { lireSrc } from "./_src-sources.mjs";
import { normalizeIdleAdventureStateV47, advanceAdventureZoneAutoFarmOfflineV1 } from "../src/idle-adventure-v47.js";

/*
 * Norman (2026-12-02, après l'audit du hors ligne : « fais comme sur le NGU idle ») : le farm d'Aventure hors ligne se comporte comme le combat en ligne.
 *  - un sac plein n'arrête plus rien (l'objet est perdu, les kills, l'Or et l'EXP continuent) ;
 *  - le butin suit la durée de l'absence jusqu'à 8 h (plus de plafond de 4 000 combats) ;
 *  - chaque ennemi rencontré est compté (Collection) ;
 *  - un combat se joue coup par coup (premier coup au bout d'un intervalle) ;
 *  - le filtre de butin, les quêtes, le record d'Or de la Time Machine et les MacGuffins passent après chaque kill.
 */
function etat(zone, avec = {}) {
  const s = normalizeIdleAdventureStateV47({});
  s.lastCombatZone = zone; s.selectedZone = zone; s.zone.encounters[zone] = 1;
  return Object.assign(s, avec);
}
const FORT = { bosses: 60, stats: { power: 1e30, toughness: 1e30, hp: 1e30, regen: 1e9 }, dropMultiplier: 1, dropMultiplierIncludesGear: true, goldMultiplier: 1, respawnReduction: 0 };
const HEURE = 3600;
const sansHasard = (f) => { const a = Math.random; Math.random = () => 0.9; try { return f(); } finally { Math.random = a; } };   /* jamais de boss, toujours le même ennemi */

// --- Un sac plein n'arrête PAS le farm : kills, Or et EXP continuent, les objets sont perdus comme en ligne. ---
{
  const s = etat("sewers");
  for (let i = 0; i < 24; i++) s.inventory.push({ id: "bourrage" + i, definitionId: "x", level: 0 });
  const r = advanceAdventureZoneAutoFarmOfflineV1(s, FORT, HEURE, 1);
  assert.ok(r.kills > 600, "sac plein : le farm continue (" + r.kills + " kills en 1 h)");
  assert.ok(r.gold > 0, "sac plein : l'Or continue");
  assert.ok(s.inventory.filter((o) => !String(o.id).startsWith("bourrage")).length <= 1, "sac plein : les objets sont perdus comme en ligne (seul le Cube du tutoriel, objet de déblocage hors capacité, passe)");
}

// --- Le butin suit la durée : 2 h = 2 x 1 h ; 8 h = 8 fois 1 h ; au-delà de 8 h, plus rien (choix de Norman, 2026-09-29). ---
sansHasard(() => {
  const k = (h) => advanceAdventureZoneAutoFarmOfflineV1(etat("sewers"), FORT, h * HEURE, 1).kills;
  assert.equal(k(1), 720, "un joueur qui tue en un coup : 4 s de réapparition + 1 s de coup = 5 s par kill, soit 720 par heure");
  assert.equal(k(2), 1440, "2 h = 2 x 1 h");
  assert.equal(k(8), 5760, "8 h = 8 x 1 h (plus de plafond de 4 000 combats)");
  assert.equal(k(24), 5760, "au-delà de 8 h, le farm ne grandit plus");
});

// --- Chaque ennemi tué est compté comme rencontré (mêmes compteurs que startZoneFight), Collection comprise. ---
{
  const s = etat("forest");
  const r = advanceAdventureZoneAutoFarmOfflineV1(s, FORT, HEURE, 1);
  const somme = (o) => Object.values(o || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const normaux = somme(s.zone.mobEncountersByIndex.forest), boss = somme(s.zone.bossEncountersByIndex.forest);
  assert.equal(normaux + boss, r.kills, "chaque kill est une rencontre par ennemi");
  assert.equal(s.zone.encounters.forest - 1, normaux, "rencontres de la zone (le 1 de départ est celui du test)");
  assert.equal(s.zone.bossEncounters.forest, boss, "rencontres de boss de la zone");
  assert.ok(Object.keys(s.zone.mobEncountersByIndex.forest).length > 3, "plusieurs ennemis différents rencontrés (diversité)");
}

// --- apresKill : appelé après CHAQUE kill, avec les identifiants d'objets d'avant le kill et l'ennemi tué. ---
sansHasard(() => {
  const s = etat("sewers");
  const appels = [];
  const r = advanceAdventureZoneAutoFarmOfflineV1(s, Object.assign({}, FORT, { apresKill: (res, ids, info) => appels.push({ gold: res.gold, ids, info }) }), 600, 1);
  assert.equal(appels.length, r.kills, "un appel par kill");
  assert.ok(appels[0].ids instanceof Set && appels[0].info.zone === "sewers" && typeof appels[0].info.mobName === "string", "identifiants d'avant et ennemi tué fournis");
  assert.ok(appels.every((a) => a.gold > 0), "l'Or du kill est transmis (record de la Time Machine)");
});

// --- Câblage dans la synchro : filtre après chaque kill, quêtes, record d'Or de la Time Machine, MacGuffins. ---
{
  const systemes = lireSrc("idle-ngu-systemes.js");
  assert.ok(systemes.includes("apresKill: apresKillFarm"), "la synchro fournit apresKill au farm");
  assert.ok(/idleInventoryProcessNewDropsV1\(state\.adventure, ids, envFarm\)/.test(systemes), "filtre de butin après chaque kill");
  assert.ok(systemes.includes("idleQuestingOnZoneKillV1(state, String(info.zone || \"\"), envQuetes)"), "objets de quête sur chaque kill de zone");
  assert.ok(systemes.includes("tmFarm.bestGoldThisRun = orKill"), "record d'Or d'un kill pour la Time Machine");
  assert.ok(systemes.includes("macguffinAfterAdventureV1(state, macguffinAvantFarm, null"), "compteur de kills de zone des MacGuffins");
  const combat = lireSrc("idle-adventure-combat.js");
  assert.ok(!/if\(inventoryUsedAdventureV1\(s\)>=capaciteFarm\)break/.test(combat), "plus d'arrêt au sac plein");
  assert.ok(!combat.includes("cycles<4000"), "plus de plafond de 4 000 combats");
}
console.log("idle-farm-hors-ligne-comme-en-ligne-v1: OK");
