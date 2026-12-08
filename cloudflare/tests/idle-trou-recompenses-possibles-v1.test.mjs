// Trou sans fond (Norman, 2026-11-02) : « suivant ce que le joueur a en stock, montre-lui les récompenses possibles pour son palier ».
// Le moteur envoie state.systemes.puitRecompenses = { tier, min, suivant, lots, ap } : palier de l'Or EN STOCK, lots lus à la source du tirage, aucune probabilité (le wiki n'en publie pas), anti-spoil (règle n°2).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { IDLE_MONEY_PIT_REWARDS_V1, IDLE_MONEY_PIT_SEUILS_V1, moneyPitSnapshotV1 } from "../src/idle-ngu-snapshot.js";

function etat(gold, debloques = []) {
  const s = normalizeIdleNguState({}, { bosses: 100 }, 1_000_000);
  s.systems.moneyPit.unlocked = true;
  for (const id of ["infinityCube", "wandoos", "yggdrasil", "daycare"]) s.systems[id].unlocked = false;
  for (const id of debloques) s.systems[id].unlocked = true;
  s.currencies.gold = gold;
  return s;
}
const TOUS = ["infinityCube", "wandoos", "yggdrasil", "daycare"];

// 1. palier de l'Or en stock = palier que le tirage utiliserait (mêmes seuils que le wiki : 1E5, 1E7, 1E9, 1E11, 1E13, 1E15, 1E18, 1E21, 1E24, 1E27, 1E30)
assert.deepEqual([...IDLE_MONEY_PIT_SEUILS_V1], [1e5, 1e7, 1e9, 1e11, 1e13, 1e15, 1e18, 1e21, 1e24, 1e27, 1e30]);
for (const [gold, tier] of [[0, 0], [99999, 0], [1e5, 1], [9.9e6, 1], [1e7, 2], [1e9, 3], [1e11, 4], [1e13, 5], [1e15, 6], [1e18, 7], [1e21, 8], [1e24, 9], [1e27, 10], [1e30, 11], [1e40, 11]]) {
  const sn = moneyPitSnapshotV1(etat(gold, TOUS));
  assert.equal(sn.tier, tier, `or ${gold} : palier ${tier}`);
  if (gold >= 1e5) {
    const r = applyIdleNguAction(etat(gold, TOUS), { action: "moneyPit" }, { bosses: 100 }, 10_000_000);
    assert.equal(r.result.tier, sn.tier, `or ${gold} : le tirage utilise le palier affiché`);
  }
}

// 2. tout débloqué : les lots envoyés sont EXACTEMENT ceux du tirage du palier (même ordre, mêmes valeurs ; l'EXP est multipliée par le bonus d'EXP, ici 1)
for (let tier = 1; tier <= 11; tier += 1) {
  const sn = moneyPitSnapshotV1(etat(IDLE_MONEY_PIT_SEUILS_V1[tier - 1], TOUS));
  assert.deepEqual(sn.lots, IDLE_MONEY_PIT_REWARDS_V1[tier], `palier ${tier} : lots`);
  assert.equal(sn.min, IDLE_MONEY_PIT_SEUILS_V1[tier - 1]);
  assert.equal(sn.suivant, tier < 11 ? IDLE_MONEY_PIT_SEUILS_V1[tier] : 0);
}
// chaque tirage possible est dans la liste annoncée
for (let tier = 1; tier <= 11; tier += 1) {
  const lots = moneyPitSnapshotV1(etat(IDLE_MONEY_PIT_SEUILS_V1[tier - 1], TOUS)).lots;
  const n = lots.length;
  for (let k = 0; k < n; k += 1) {
    const old = Math.random; Math.random = () => (k + 0.5) / n;
    let r;
    try { r = applyIdleNguAction(etat(IDLE_MONEY_PIT_SEUILS_V1[tier - 1], TOUS), { action: "moneyPit" }, { bosses: 100 }, 10_000_000); } finally { Math.random = old; }
    const lot = lots[k];
    if (lot.adventureStats) assert.equal(r.result.reward.adventureStats, lot.adventureStats);
    if (lot.adventureHp) assert.equal(r.result.reward.adventureHp, lot.adventureHp);
    if (lot.seeds) assert.equal(r.result.reward.seeds, lot.seeds);
    if (lot.boost) assert.equal(r.result.boost.strength, lot.boost);
  }
}

// 3. pas d'anti-spoil ici (Norman, 2026-12-08) : tous les lots du palier sont envoyés, que les systèmes soient ouverts ou non
{
  const sans = moneyPitSnapshotV1(etat(1e30, [])).lots;
  assert.equal(sans.length, IDLE_MONEY_PIT_REWARDS_V1[11].length, "une ligne par cas du palier");
  assert.ok(sans.some((l) => l.cubePower) && sans.some((l) => l.seeds) && sans.some((l) => l.wandoos) && sans.some((l) => l.levelUpDaycare), "Cube, graines, Wandoos et garderie sont nommés");
  assert.ok(!sans.some((l) => l.rien), "plus de ligne « Rien » de remplacement");
}

// 4. fidélité (règle n°1) : aucune probabilité inventée dans la réponse ; sous 100 000 Or ou Money Pit verrouillé : rien à montrer
{
  const sn = moneyPitSnapshotV1(etat(5e6, TOUS));
  assert.deepEqual(Object.keys(sn).sort(), ["ap", "lots", "min", "suivant", "tier"]);
  assert.ok(!JSON.stringify(sn).match(/poids|prob|chance|pct/i), "aucun poids ni pourcentage");
  const zero = moneyPitSnapshotV1(etat(1000, TOUS));
  assert.deepEqual(zero.lots, []);
  assert.equal(zero.ap, 0);
  const ferme = etat(1e9, TOUS); ferme.systems.moneyPit.unlocked = false;
  assert.equal(moneyPitSnapshotV1(ferme), null, "Money Pit verrouillé : rien n'est envoyé");
  // AP versé en plus du lot : floor(log10(or)) avec le bonus AP commun (wiki « The pit also rewards AP using the formula log10(gold) »)
  assert.ok(moneyPitSnapshotV1(etat(1e9, TOUS)).ap >= 9);
}

// 5. la pièce d'état est bien dans la réponse du moteur
const snap = readFileSync("cloudflare/src/idle-ngu-snapshot.js", "utf8");
assert.ok(snap.includes("puitRecompenses: moneyPitSnapshotV1(state, context),"), "champ de réponse ajouté (non cassant : rien n'est renommé ni retiré)");

console.log("idle-trou-recompenses-possibles-v1 : OK");

// 6. comme le jeu, le tirage porte sur TOUS les cas du palier ; le lot est annoncé et donné même si le système est fermé
function jeterCas(s, tier, k) {
  const old = Math.random; Math.random = () => (k + 0.5) / IDLE_MONEY_PIT_REWARDS_V1[tier].length;
  try { return applyIdleNguAction(s, { action: "moneyPit" }, { bosses: 100 }, 10_000_000); } finally { Math.random = old; }
}
{
  IDLE_MONEY_PIT_REWARDS_V1[11].forEach((lot, k) => {
    if (!(lot.cubePower || lot.cubeToughness || lot.cubeBoth || lot.wandoos || lot.seeds || lot.levelUpDaycare)) return;
    const s = etat(1e30, []);
    const avant = { cube: Number(s.adventure.cube.power) || 0, graines: Number(s.currencies.seeds) || 0 };
    const r = jeterCas(s, 11, k);
    const g = r.result.reward;
    if (lot.cubePower) { assert.equal(g.cubePower, lot.cubePower, "Cube annoncé"); assert.equal(r.state.adventure.cube.power, avant.cube + lot.cubePower); }
    if (lot.wandoos) assert.equal(g.wandoosLevels, lot.wandoos, "niveau d'OS annoncé");
    if (lot.seeds) {
      assert.equal(g.seeds, lot.seeds, "graines annoncées");
      assert.equal(Number(r.state.currencies.seeds), avant.graines + lot.seeds, "graines données");
      assert.equal(r.result.graineEnfuie, undefined);
    }
    if (lot.levelUpDaycare) {
      assert.equal(r.result.lotNul, "garderie", "garderie vide : lot nommé");
      assert.equal(r.state.systems.moneyPit.data.history[0].lotNul, "garderie");
    }
  });
  /* totaux : envoyés tels quels */
  const r = jeterCas(etat(1e30, []), 11, 0);
  assert.equal(r.state.systems.moneyPit.data.rewardsTotal.cubePower, 200);
}

// 7. la bulle « Lot remporté » nomme tout en clair, jamais une clé technique
{
  /* Le VRAI module, chargé, et la bulle appelée par le même chemin que dans la page. */
  const window = { __SOREAL_IDLE_META_HOST_V130__: { formatGrandNombreIdleV70_: String }, document: { querySelector() { return null; } } };
  window.window = window;
  vm.runInNewContext(readFileSync("cloudflare/public/modules/money-pit-page-v1.js", "utf8"), window);
  const metaSrc = readFileSync("cloudflare/public/modules/meta-progression-v130.js", "utf8").split(String.fromCharCode(13)).join("");
  const debut = metaSrc.indexOf("function formaterRecompenseIdleV1_(entree){");
  assert.ok(debut > 0, "la fonction de la bulle existe");
  const libelle = new Function("window", metaSrc.slice(debut, metaSrc.indexOf("function libelleRessourceMetaIdleV130_", debut)) + "return formaterRecompenseIdleV1_;")(window);
  const cles = ["adventurePower", "adventureToughness", "adventureHp", "adventureRegen", "levelUps", "experience", "seeds", "cubePower", "cubeToughness", "cubeBoth", "wandoosLevels", "ap"];
  for (const k of cles) assert.ok(!libelle({ reward: { [k]: 7 } }).includes(k), "clé brute affichée : " + k);
  assert.equal(libelle({ reward: { levelUps: 0 }, lotNul: "garderie" }), "Niveaux de garderie (garderie vide)");
}
console.log("idle-trou-recompenses-possibles-v1 (tous les lots nommés) : OK");
