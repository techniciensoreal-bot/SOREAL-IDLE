import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { normalizeIdleNguState, idleNguSnapshot, idleNguRebirthTimeFactor, calculateIdleNguNextNumber } from "../src/idle-ngu-progression.js";

/*
 * Audit de la page Renaissance (Norman, 2026-11-29 : « vérifie que chaque chiffre indiqué est correct »), contre le code du jeu (build 1260, lu dans l'IL) :
 * Rebirth::calculateTimeMulti, Rebirth::calculateNextMultis, RebirthPowerDisplay::Update, AllNGUController::numberBonus (deux versions), Rebirth::minRebirthTime.
 */

// ---------- 1. Rebirth::calculateTimeMulti : tous les paliers, tels que lus dans l'IL (secondes) ----------
function tempsJeu(t) {
  if (t < 60) return t / 34359738368 / 3600;
  if (t < 120) return t / 33554432 / 3600;
  if (t < 180) return t / 518144 / 3600;
  if (t < 240) return t / 16192 / 3600;
  if (t < 300) return t / 2048 / 3600;
  if (t < 420) return t / 512 / 3600;
  if (t < 600) return t / 128 / 3600;
  if (t < 720) return t / 32 / 3600;
  if (t < 900) return t / 8 / 3600;
  if (t < 1800) return t / 4 / 3600;
  if (t < 3600) return t / 2 / 3600;
  return 1 + t / 172800;
}
const live = vm.runInNewContext("var window=this;" + readFileSync("cloudflare/public/modules/rebirth-live-v1.js", "utf8").replace("setInterval(function(){if(!document.hidden)maj();},1000);", "") + ";window.__SOREAL_IDLE_REBIRTH_LIVE_V1__", { document: { hidden: true, getElementById: () => null }, setInterval() {}, console });
const proche = (a, b, m) => assert.ok(Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(b)) + 1e-300, m + " : " + a + " ≠ " + b);
for (const t of [1, 30, 59.9, 60, 90, 119.9, 120, 150, 179.9, 180, 200, 239.9, 240, 299, 300, 419, 420, 599, 600, 719, 720, 899, 900, 1799, 1800, 3599, 3600, 7200, 86400, 400000]) {
  proche(idleNguRebirthTimeFactor(t), tempsJeu(t), "moteur, t = " + t + " s");
  proche(live.facteurTemps(t), tempsJeu(t), "suivi en direct, t = " + t + " s");
}

// ---------- 2. Rebirth::calculateNextMultis : NUMBER = 1 + produit de tous les facteurs ----------
{
  const e = { bosses: 140, lastBosses: 90, runSeconds: 2464, lastRunSeconds: 5000, hasPreviousRun: true, attackTrainingLevels: 25000, bloodMagicBonus: 7, nguNumberBonus: 3, beardNumberBonus: 1.5, yggNumberBonus: 2, macguffinNumberBonus: 1.25, hacksNumberBonus: 4, difficulty: "normal" };
  const r = calculateIdleNguNextNumber(e);
  const attendu = 1 + Math.pow(2, 140) * Math.pow(2, 90) * tempsJeu(5000) * (Math.floor(25000 / 10000) + 1) * 1.25 * tempsJeu(2464) * 2 * 7 * 1.5 * 3 * 4;
  proche(r.nextNumber / attendu, 1, "NUMBER = 1 + produit (Normal)");
  const evil = calculateIdleNguNextNumber({ ...e, difficulty: "difficile" });
  proche(evil.factors.currentBossFactor / Math.pow(1.5, 140), 1, "Evil : 1,5 par boss");
  const sad = calculateIdleNguNextNumber({ ...e, difficulty: "extreme", sadisticBossMultiplierBonus: 0.03 });
  proche(sad.factors.currentBossFactor / Math.pow(1.23, 140), 1, "Sadistic : 1,2 + bonus par boss");
}

// ---------- 3. le jeu AFFICHE le NGU NUMBER sans le facteur temps ; le moteur envoie les deux, avec les coefficients ----------
const ctx = { bosses: 100 };
const etat = normalizeIdleNguState({ difficulty: "extreme" }, ctx, 0);
etat.systems.ngu.data.ngus.normal.number.level = 400;
etat.systems.ngu.data.ngus.evil.number.level = 5000;
etat.systems.ngu.data.ngus.sadistic.number.level = 90000;
const MIN = 60000;
const s1 = idleNguSnapshot(etat, ctx, 12 * MIN).rebirth;
const tm1 = tempsJeu(12 * 60);
const complet = (1 + 400 * 0.01) * (1 + Math.pow(5000, 0.3) * 62.95 / 100) * (1 + Math.pow(90000, 0.2) * 125.6 / 100);
assert.ok(Math.abs(s1.preview.nguNumberBonusAffiche / complet - 1) < 1e-9, "effet affiché = celui du jeu SANS facteur temps");
assert.ok(Math.abs(s1.preview.nguNumberBonus / s1.preview.nguNumberBonusAffiche - 1) > 0.01, "le facteur du produit (avec temps) diffère de l'affiché");
assert.equal(s1.preview.nguNumberCoefs.length, 3, "un coefficient par palier actif");
// le suivi en direct (13 minutes plus tard) retombe exactement sur ce que le moteur calcule à cet instant
const s2 = idleNguSnapshot(etat, ctx, 25 * MIN).rebirth;
const prevu = live.prochainNombre({ preview: s1.preview, nextNumber: s1.nextNumber, number: 1 }, tempsJeu(25 * 60), 1, null);
assert.ok(Math.abs(prevu / s2.nextNumber - 1) < 1e-9, "suivi en direct = moteur (" + prevu + " / " + s2.nextNumber + ")");
// et l'ancienne règle de trois ne le faisait pas
const ancienne = s1.nextNumber * tempsJeu(25 * 60) / tm1;
assert.ok(Math.abs(ancienne / s2.nextNumber - 1) > 0.05, "l'ancienne règle de trois se trompait de plus de 5 % avec un NGU NUMBER élevé");

// ---------- 4. interface : phrase (seuil 17 boss battus), arrondi au pair, format du temps, durée minimale ----------
const REG = { idleNombre_: (v) => Number(v) || 0, idleEntier_: (v) => Math.floor(Number(v) || 0), formatGrandNombreIdleV70_: (v, d) => String(Number(v).toFixed(d == null ? 0 : d)), entetePageIdleV28_: () => "", idleEtat: { renaissance: { debloquee: true } } };
const fenetre = { __SOREAL_IDLE_REG__: REG, document: { addEventListener() {}, getElementById: () => null, querySelector: () => null }, console, setTimeout, localStorage: { getItem: () => null, setItem() {} } };
fenetre.window = fenetre;
vm.runInNewContext(readFileSync("cloudflare/public/modules/ui-renaissance-v1.js", "utf8"), fenetre, { filename: "ui-renaissance-v1.js" });
const C = fenetre.__SOREAL_IDLE_RENAISSANCE_CALCULS_V1__;
assert.equal(C.phraseNombre(10, 50, 16), "", "16 boss battus : la phrase reste vide (bossID < 17 dans le jeu)");
assert.ok(C.phraseNombre(10, 50, 17).includes("fois plus grand"), "17 boss battus : la phrase apparaît");
assert.equal(C.arrondiAuPair(2.5), 2, "Math.Round du jeu : 2,5 -> 2");
assert.equal(C.arrondiAuPair(3.5), 4, "3,5 -> 4");
assert.equal(C.arrondiAuPair(4.4), 4);
assert.equal(C.arrondiAuPair(4.6), 5);
assert.equal(C.facteurTempsAffiche(0.34218277777), "0.34218277777", "sous 1 : 11 décimales (« 0.00000000000 »)");
assert.equal(C.facteurTempsAffiche(1.0208), "1.02", "à partir de 1 : 2 décimales (« 0.00 »)");
assert.equal(C.dureeMinimale(180), "3 minutes");
assert.equal(C.dureeMinimale(120), "2 minutes");
assert.equal(C.dureeMinimale(150), "2 min 30 s");
assert.equal(C.dureeMinimale(undefined), "3 minutes", "valeur absente : 180 s");
const src = readFileSync("cloudflare/public/modules/temps-rebirth-v1.js", "utf8");
assert.ok(src.includes("minimumRebirthSeconds"), "le menu attendu suit la durée minimale du moteur (souhait 20)");
// le moteur envoie la durée minimale réduite par le souhait 20
const w = normalizeIdleNguState({ difficulty: "normal" }, ctx, 0);
assert.equal(idleNguSnapshot(w, ctx, 5000).rebirth.minimumRebirthSeconds, 180);
console.log("idle-renaissance-audit-chiffres-v1: OK");
