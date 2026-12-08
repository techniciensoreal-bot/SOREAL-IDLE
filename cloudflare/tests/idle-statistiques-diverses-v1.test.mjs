import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { idleStatsBreakdownV1 } from "../src/idle-stats-breakdown-v1.js";
import { idleSelloutShopBuyV1 } from "../src/idle-sellout-shop-v1.js";
import { gagnerOrV1, totalApGagneV1, suivreTotauxV1, depenserApV1, noterPlusGrosCoupV1, titansVaincusV1, bossVaincusTotalV1 } from "../src/idle-totaux-v1.js";
import { NB_COLONNES_PARTIE_V1, COL_STATS_JSON_PARTIE_V1, creerFichierPartieV1, preparerLignePartieV1 } from "../src/idle-partie-fichier-v1.js";

/*
 * Page « Statistiques diverses » complétée comme MiscStatsDisplay::updateMiscStats du jeu (build 1260) :
 * boss vaincus au total, plus gros coup, AP total gagné, Or total gagné (idle-totaux-v1.js).
 */
const T = 1_000_000;
const frais = () => normalizeIdleNguState({}, {}, T);

// 1. Partie neuve : rien à montrer (une statistique à zéro, donc d'un système pas découvert, n'apparaît pas).
assert.equal(idleStatsBreakdownV1(frais()).panneaux.divers, undefined);

// 2. Partie d'avant les compteurs : seulement ce qui est certain (Or en stock + jeté au Trou, AP en stock).
{
  const s = frais();
  delete s.records.totalGoldEarned; delete s.records.totalApEarned; delete s.records.apVu; delete s.records.highestHit;
  s.currencies.gold = 500; s.currencies.ap = 40;
  s.systems.moneyPit.data.totalGoldTossed = 1000;
  suivreTotauxV1(s);
  assert.equal(s.records.totalGoldEarned, 1500);
  assert.equal(s.records.totalApEarned, 40);
  assert.equal(s.records.highestHit || 0, 0);
}

// 3. Or : chaque versement compte, une dépense ne retire rien.
{
  const s = frais();
  gagnerOrV1(s, 250);
  s.currencies.gold -= 200;
  gagnerOrV1(s, 10);
  suivreTotauxV1(s);
  assert.equal(s.records.totalGoldEarned, 260);
}

// 4. AP : les hausses du solde comptent, la dépense (dont la Boutique AP) ne retire rien.
{
  const s = frais();
  s.currencies.ap = 100; suivreTotauxV1(s);
  const avant = totalApGagneV1(s);
  s.currencies.ap += 30;
  depenserApV1(s, 120);
  s.currencies.ap += 5; suivreTotauxV1(s);
  assert.equal(totalApGagneV1(s), avant + 35);
  suivreTotauxV1(s);
  assert.equal(totalApGagneV1(s), avant + 35, "une observation de plus ne compte rien deux fois");
  assert.equal(typeof idleSelloutShopBuyV1, "function");
}

// 5. Plus gros coup : ne monte que, jamais une valeur invalide ; envoyé avec la fin d'un combat (victoire ou défaite).
{
  const s = frais();
  for (const v of [120.9, 50, "abc", Infinity, -3]) noterPlusGrosCoupV1(s, v);
  assert.equal(s.records.highestHit, 120);

  const ctx = { bosses: 300 };
  const agir = (etat, adventure, t) => applyIdleNguAction(etat, { action: "adventure", adventure }, ctx, t).state;
  let e = frais();
  e.records.highestBoss = 50;
  e = agir(e, { action: "selectZone", zone: "forest" }, T + 1000);
  e = agir(e, { action: "startZoneFight" }, T + 1100);
  e = agir(e, { action: "resolveZoneFight", plusGrosCoup: 777 }, T + 20_000);
  assert.equal(e.records.highestHit, 777, "victoire : coup noté");
  e = agir(e, { action: "startZoneFight" }, T + 40_000);
  e = agir(e, { action: "loseZoneFight", plusGrosCoup: 999 }, T + 60_000);
  assert.equal(e.records.highestHit, 999, "défaite : coup noté aussi");
}

// 6. Titans comptés comme le jeu : Walderp seulement à la forme finale, ni Tippi, ni le Traitor.
assert.equal(titansVaincusV1({ titans: { t1: { kills: 2 }, t5: { kills: 4 } } }), 2);
assert.equal(titansVaincusV1({ titans: { t5: { kills: 6 }, tippi: { kills: 3 }, traitor: { kills: 1 } } }), 2);

// 7. Boss vaincus au total : au moins une victoire par boss jusqu'au record, plus les victoires comptées.
assert.equal(bossVaincusTotalV1(undefined, 12), 12);
assert.equal(bossVaincusTotalV1({ 1: 5, 2: 1 }, 3), 7);
assert.equal(bossVaincusTotalV1({}, 0), 0);

// 8. La page : ordre du jeu, seulement les lignes qui valent quelque chose.
{
  const s = frais();
  s.records.totalRebirths = 2; s.records.highestBoss = 5; s.records.highestHit = 88; s.records.totalExpEarned = 10;
  s.currencies.ap = 7; suivreTotauxV1(s);
  gagnerOrV1(s, 99);
  const d = idleStatsBreakdownV1(s, { victoiresBoss: { 1: 3 } }).panneaux.divers.divers;
  assert.deepEqual(d.map((x) => [x.l, x.v]), [["Renaissances totales", 2], ["Boss vaincus au total", 7], ["Plus haut boss vaincu", 5], ["Plus gros coup porté", 88], ["EXP totale gagnée", 10], ["AP total gagné", 7], ["Or total gagné", 99]]);
}

// 9. Chargement d'une partie par fichier : les compteurs ne sont pas pris pour des dates, même proches d'un horodatage.
{
  const instant = 1.8e12;
  const records = { totalGoldEarned: instant + 5, totalApEarned: instant - 7, apVu: instant, highestHit: instant + 1 };
  const cells = Array.from({ length: NB_COLONNES_PARTIE_V1 }, () => "");
  cells[COL_STATS_JSON_PARTIE_V1] = JSON.stringify({ metaNgu: { records } });
  const f = creerFichierPartieV1(cells, instant);
  const prep = preparerLignePartieV1(cells, f, instant + 86_400_000);
  assert.deepEqual(JSON.parse(prep.cells[COL_STATS_JSON_PARTIE_V1]).metaNgu.records, records);
}

console.log("idle-statistiques-diverses-v1: OK");
