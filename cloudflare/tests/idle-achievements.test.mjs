import assert from "node:assert/strict";
import {
  IDLE_ACHIEVEMENTS_V1,
  idleAchievementV1,
  idleAchievementsBpV1,
  idleAchievementsApMultiplierV1,
  normalizeIdleAchievementsDataV1,
  idleAchievementBossRequisV1
} from "../src/idle-achievements-v1.js";
import {
  normalizeIdleNguState,
  advanceIdleNguState,
  applyIdleNguAction,
  rebirthIdleNguState,
  idleNguSnapshot
} from "../src/idle-ngu-progression.js";
import { applyIdleAdventureActionV47, normalizeIdleAdventureStateV47 } from "../src/idle-adventure-v47.js";

/*
 * Achievements (2026-09-24) -- page "Achievements" du miroir NGU-Wiki, bonus AP
 * (pages "Arbitrary Points" et "Yggdrasil"), secret de Rebirth (page "Rebirths").
 */

// ---- Catalogue : 153 succès, valeurs de chaque ligne du wiki ----
assert.equal(IDLE_ACHIEVEMENTS_V1.length, 153, "As of build 0.423 there are 153 achievements");
assert.equal(IDLE_ACHIEVEMENTS_V1.filter((a) => !a.secret).length, 135);
assert.equal(IDLE_ACHIEVEMENTS_V1.filter((a) => a.secret).length, 18);
assert.equal(new Set(IDLE_ACHIEVEMENTS_V1.map((a) => a.id)).size, 153, "ids uniques");
/* Le tableau achievementBP du jeu (153 valeurs) totalise 5825 (le wiki en comptait 5815 : Boss 190 et 230 faux). */
assert.equal(IDLE_ACHIEVEMENTS_V1.reduce((s, a) => s + a.bp, 0), 5825);
for (const [id, bp] of [
  ["energyPower_10", 5], ["energyPower_300000000", 50], ["magicPower_3", 5], ["magicPower_100000000", 50],
  ["energyCap_10000", 5], ["energyCap_1000000000000", 50], ["magicCap_30000", 5], ["magicCap_1000000000000", 50],
  ["energyBars_3", 5], ["magicBars_100000000", 50], ["boss_10", 5], ["boss_60", 25], ["boss_190", 50], ["boss_230", 55], ["boss_240", 55], ["boss_300", 60],
  ["rebirth_1", 5], ["rebirth_1000", 40], ["rebirth_10000", 60],
  ["secretNguMenu", 100], ["secretAtCorner", 60], ["secretSpeedrun", 20], ["secretBeastV4", 25], ["secretEvil", 25]
]) assert.equal(idleAchievementV1(id)?.bp, bp, id);
/* Audit 2026-11-14 : plus aucun succès non suivi (explosif survécu et titans sans coup sont maintenant mesurés, voir idle-succes-secrets-obtenables-v1). */
for (const id of ["secretExploder", "secretNoHitGrb", "secretNoHitWalderp"]) {
  assert.equal(idleAchievementV1(id).tracked, true, `${id} : suivi, donc obtenable`);
}
assert.deepEqual(normalizeIdleAchievementsDataV1({ unlocked: { boss_10: 5, inconnu: 1, secretExploder: 2 } }), { unlocked: { boss_10: 5, secretExploder: 2 } });

// ---- Déblocage à la synchro, permanence, facteur AP ----
{
  let s = normalizeIdleNguState({}, { bosses: 0 }, 0);
  s = advanceIdleNguState(s, 0, { bosses: 0 }, 1000);
  assert.equal(idleAchievementsBpV1(s), 0, "partie neuve : aucun succès");
  s = advanceIdleNguState(s, 0, { bosses: 100 }, 2000);
  /* Boss 10..100 : 5+10+15+20+25+25+30+30+35+35 = 230 BP. */
  assert.equal(idleAchievementsBpV1(s), 230);
  assert.equal(idleAchievementsApMultiplierV1(s), 1.023, "+1 % / 100 BP");
  assert.equal(s.systems.achievements.data.unlocked.boss_100, 2000);
  s = advanceIdleNguState(s, 0, { bosses: 3 }, 3000);
  assert.equal(idleAchievementsBpV1(s), 230, "un succès ne se perd jamais");
  s.resources.energy.power = 30;
  s.systems.ngu.unlocked = true;
  s = advanceIdleNguState(s, 0, { bosses: 3 }, 4000);
  assert.equal(idleAchievementsBpV1(s), 230 + 5 + 10 + 100, "Energy Power 10 et 30 + menu NGU");
  const snap = idleNguSnapshot(s, { bosses: 3 }, 4000);
  assert.equal(snap.achievements.bp, 345);
  /* Page des succès (Norman, 2026-10-10) : tous les trophées sont envoyés ; ce qui n'est pas encore visible est masqué PAR LE SERVEUR (ni nom ni seuil) avec le boss à tuer pour le voir. */
  const liste = snap.achievements.list;
  assert.equal(liste.length, 153, "tous les succès du catalogue");
  assert.equal(liste.find((a) => a.id === "secretNguMenu").unlocked, true);
  const cache = liste.filter((a) => !a.unlocked && a.voirApresBoss > 0);
  assert.ok(cache.length > 10 && cache.every((a) => a.name === undefined && a.threshold === undefined), "objectifs masqués : ni nom ni seuil dans la réponse");
  assert.ok(liste.filter((a) => a.unlocked).every((a) => typeof a.name === "string"), "un succès obtenu garde son nom");
  assert.equal(liste.find((a) => a.id === "secretBeastV1").voirApresBoss, 132, "le boss à tuer est toujours donné");
  const requis = (id) => idleAchievementBossRequisV1(idleAchievementV1(id));
  assert.equal(requis("magicPower_3"), 37);
  assert.equal(requis("energyPower_10"), 0, "énergie : visible dès le départ");
  assert.equal(requis("boss_100"), 90, "boss N : boss N-10");
  assert.equal(requis("boss_10"), 0);
  assert.equal(requis("rebirth_1"), 4);
  assert.equal(requis("secretNoHitUug"), 100);
  assert.ok(IDLE_ACHIEVEMENTS_V1.every((a) => Number.isFinite(requis(a.id)) && requis(a.id) >= 0), "chaque succès a un boss requis");
  /* Norman (2026-10-10) : « Boss vaincus » = jamais le numéro d'un boss non vaincu (que des ???) ; les trophées « menu Yggdrasil / NGU / Barbes » ne se dévoilent qu'une fois obtenus. */
  const masques = liste.filter((a) => a.group === "boss" && !a.unlocked);
  assert.ok(masques.length > 10 && masques.every((a) => a.bossMasque === true && a.name === undefined && a.threshold === undefined), "boss non vaincus : ni nom, ni seuil, ni numéro");
  assert.ok(liste.filter((a) => a.group === "boss" && a.unlocked).every((a) => typeof a.name === "string" && !a.bossMasque), "un boss vaincu garde son nom");
  const yggMenu = liste.find((a) => a.id === "secretYggdrasilMenu");
  assert.ok(!yggMenu.unlocked && yggMenu.name === undefined, "menu Yggdrasil non débloqué : rien n'est dit");
}

// ---- Evil, Walderp, The Beast V1..V4 ----
{
  let s = normalizeIdleNguState({}, { bosses: 0 }, 0);
  s.difficulty = "difficile";
  s.adventure.unlockFlags.walderpFinalDefeated = true;
  s.adventure.unlockFlags.beastBrutalDefeated = true; /* ancien drapeau = V4 */
  s = advanceIdleNguState(s, 0, { bosses: 0 }, 1000);
  const u = s.systems.achievements.data.unlocked;
  assert.ok(u.secretEvil !== undefined && u.secretWalderpFinal !== undefined && u.secretBeastV4 !== undefined);
  assert.equal(u.secretBeastV1, undefined);
}
{
  const ctx = { bosses: 132, stats: { power: 1e13, toughness: 1e13 } };
  const adv = normalizeIdleAdventureStateV47({});
  adv.unlockFlags.titan6Unlocked = true; /* la Bête n'existe qu'une fois le secret trouvé (titan6Unlocked, 2026-11-16) */
  const r = applyIdleAdventureActionV47(adv, { action: "titan", titan: "t6", difficulty: "normal" }, ctx, 1000);
  assert.equal(r.state.unlockFlags.beastDefeated_normal, true, "The Beast V2 = palier Normal");
  assert.equal(r.state.unlockFlags.beastDefeated_easy, undefined);
}

// ---- Bonus AP commun : Money Pit (+ succès), ITOPOD exclu ----
{
  const ctx = { bosses: 37, bestGold: 0 };
  const tous = Object.fromEntries(IDLE_ACHIEVEMENTS_V1.filter((a) => a.tracked).map((a) => [a.id, 1]));
  let s = normalizeIdleNguState({}, ctx, 1_000_000);
  s.currencies.gold = 1e9;
  s.systems.achievements.data.unlocked = tous;
  s = normalizeIdleNguState(s, ctx, 1_000_000);
  assert.equal(idleAchievementsBpV1(s), 5825);   // tous les succès sont suivis (audit 2026-11-14)
  const r = applyIdleNguAction(s, { action: "moneyPit" }, ctx, 1_000_000);
  /* floor(log10(1e9)) = 9 ; x 1,5825 -> 14. */
  assert.equal(r.result.reward.ap, 14);
}

{
  /* Page Arbitrary Points : les kills de l'ITOPOD ne reçoivent aucun bonus AP. */
  const ctx = { adventurePower: 1e6, adventureToughness: 1e6, bosses: 100 };
  const tous = Object.fromEntries(IDLE_ACHIEVEMENTS_V1.filter((a) => a.tracked).map((a) => [a.id, 1]));
  const tour = (avecSucces, fibo = 0) => {
    let s = normalizeIdleNguState({}, ctx, 1_000_000);
    s.systems.tower.unlocked = true;
    s.systems.tower.active = true;
    if (fibo) s.systems.perks.data.levels[94] = fibo;
    if (avecSucces) s.systems.achievements.data.unlocked = Object.assign({}, tous);
    s.systems.tower.data.highestFloor = 5;   /* jeu : hors ligne, l'étage optimal est borné par l'étage le plus haut atteint (audit IL 2026-11-21) */
    s = normalizeIdleNguState(s, ctx, 1_000_000);
    /* Seule la tour est mesurée : les AP des Auto-Kill de titans (versés dans la monnaie) sont écartés. */
    for (const id of ["t1", "t2", "t3", "t4"]) s.adventure.titans[id] = { kills: 0, nextAt: 9e15 };
    const ap0 = s.currencies.ap;
    s = advanceIdleNguState(s, 5 * 100, ctx, 2_000_000);
    assert.equal(s.systems.tower.data.kills, 100);
    return s.currencies.ap - ap0;
  };
  const sans = tour(false);
  assert.ok(sans > 0, "l'ITOPOD donne de l'AP");
  assert.equal(tour(true), sans, "succès sans effet sur l'AP de l'ITOPOD");
  /* Fibonacci 88 -> 89 : seul le palier "+2% Bonus to AP earnings" change, sans effet ici. */
  assert.equal(tour(false, 89), tour(false, 88), "Fibonacci 89 sans effet sur l'AP de l'ITOPOD");
}

// ---- Secret de Rebirth : 3 Rebirths de suite < 30 min avec boss 37 ----
{
  const MIN = 60_000;
  let s = normalizeIdleNguState({}, { bosses: 37 }, 0);
  const exp0 = s.currencies.experience;
  const power0 = s.resources.energy.power;
  let t = 0;
  const reborn = (bosses, minutes) => { t += minutes * MIN; s = rebirthIdleNguState(s, { bosses }, t); };
  reborn(37, 10);
  reborn(37, 29);
  assert.equal(s.records.speedrunStreak, 2);
  reborn(36, 10); /* boss 36 : la série repart de zéro */
  assert.equal(s.records.speedrunStreak, 0);
  reborn(40, 10);
  reborn(40, 31); /* 31 min : trop long */
  assert.equal(s.records.speedrunStreak, 0);
  assert.equal(s.records.speedrunBonusClaimed, 0);
  reborn(37, 5);
  reborn(37, 5);
  reborn(37, 5);
  assert.equal(s.records.speedrunBonusClaimed, 1);
  assert.equal(s.currencies.experience - exp0, 200, "200 EXP");
  assert.equal(s.resources.energy.power - power0, 1, "1 Energy Power");
  reborn(37, 5);
  reborn(37, 5);
  reborn(37, 5);
  assert.equal(s.currencies.experience - exp0, 200, "bonus unique");
  s = advanceIdleNguState(s, 0, { bosses: 0 }, t);
  assert.ok(s.systems.achievements.data.unlocked.secretSpeedrun !== undefined);
  assert.ok(s.systems.achievements.data.unlocked.rebirth_10 !== undefined, "11 Rebirths -> Rebirth 10 times!");
}

console.log("idle-achievements: OK");
