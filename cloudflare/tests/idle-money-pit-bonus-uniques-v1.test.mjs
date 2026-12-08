import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-12-08) : bonus uniques du trou (PitController::totalReward, build 1260) : annoncés quand ils tombent, et le +10 Puissance / +10 Robustesse
 * du premier palier compte dans les totaux affichés.
 */
const moteur = readFileSync("cloudflare/src/idle-ngu-snapshot.js", "utf8").replace(/\r\n/g, "\n");
const debut = moteur.indexOf("function moneyPitAjouterBonusUniquesV1");
const ajouter = vm.runInNewContext("(" + moteur.slice(debut, moteur.indexOf("function moneyPitAjouterTotauxV1")) + ")", {
  MONEY_PIT_ONE_TIME_BONUSES_V1: [{ gold: 1e8, adventureHp: 100, adventureRegen: 1, adventurePower: 10, adventureToughness: 10 }],
  num: (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d)
});
const totaux = { adventureHp: 0, adventureRegen: 0, adventurePower: 5, adventureToughness: 0, energyBars: 0, magicBars: 0, experience: 0 };
ajouter(totaux, [1e8]);
assert.equal(totaux.adventurePower, 15);
assert.equal(totaux.adventureToughness, 10);
assert.equal(totaux.adventureHp, 100);

const client = readFileSync("cloudflare/public/modules/meta-progression-v130.js", "utf8").replace(/\r\n/g, "\n");
const i = client.indexOf("const IDLE_PIT_BONUS_UNIQUES_V1");
const vus = [];
const annoncer = vm.runInNewContext(client.slice(i, client.indexOf("function messageRefusLaboV1_", i)) + "\nannoncerBonusUniqueTrouIdleV1_", {
  window: { __SOREAL_IDLE_DIALOGUE_V1__: { alerter: (t) => vus.push(t) } }
});
annoncer({});
assert.equal(vus.length, 0);
annoncer({ oneTime: [1e8] });
assert.match(vus[0], /\+10 Puissance et \+10 Robustesse/);
for (const seuil of [1e10, 1e11, 1e12]) annoncer({ oneTime: [seuil] });
assert.equal(vus.length, 4);
assert.ok(client.includes("annoncerBonusUniqueTrouIdleV1_(res.resultat)"));
console.log("idle-money-pit-bonus-uniques-v1: OK");
