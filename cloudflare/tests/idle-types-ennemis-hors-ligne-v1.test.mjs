import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { jouerCombatAvecTypeHorsLigneV1, typeEnnemiAvecEffetHorsLigneV1 } from "../src/idle-adventure-types-hors-ligne.js";
import { lireSrc } from "./_src-sources.mjs";

/*
 * Types d'ennemis HORS LIGNE (Norman, 2026-12-02) : le farm rejoue les cycles du jeu (poison, chargeur, paralysie, rapide, grandisseur, explosion) tour par tour, avec les MÊMES constantes
 * que le client (mobs-types-v1.js). Ce test refait le même combat avec le vrai module client (aléa moyen = 0,5) et exige le même total de dégâts et la même durée.
 */
const window = {};
vm.runInNewContext(readFileSync(new URL("../public/modules/mobs-types-v1.js", import.meta.url), "utf8"), { window });
const M = window.SorealMobTypesV1;

function reference(type, { puissance, degats, I, tuer }) {
  M.reinit();
  const fight = { active: true, mobType: type, mobPower: puissance };
  let temps = 1.5 * I, perdu = 0, fin = tuer;
  for (let i = 0; i < 4000 && temps < fin; i++) {
    const exploser = M.types(fight).exploder;
    const r = exploser ? { saute: false, mult: M.constantes.explosionMult, poisonDegats: 0, paralyse: false } : M.tourEnnemi(fight, 0.5, temps * 1000);
    if (!r.saute) perdu += degats * r.mult;
    perdu += r.poisonDegats;
    if (r.paralyse) fin += 2;
    temps += M.intervalleEnnemiMs(fight, I * 1000, temps * 1000) / 1000;
  }
  return { perdu, fin };
}

for (const type of ["poison", "poison/paralyze", "charger", "paralyze", "rapid", "grower", "exploder"]) {
  const p = { puissance: 1000, degats: 100, I: type === "exploder" ? 5 : 1, tuer: 90 };
  const ref = reference(type, p);
  const r = jouerCombatAvecTypeHorsLigneV1({ type, puissance: p.puissance, degatsCoup: p.degats, intervalle: p.I, tempsTuer: p.tuer, pv: 1e15, pvMax: 1e15, regenSec: 0 });
  assert.equal(r.mort, false, type + " : survit avec une vie énorme");
  assert.ok(Math.abs((1e15 - r.pv) - ref.perdu) < 1e-3, type + " : même total de dégâts que le module client (" + (1e15 - r.pv) + " contre " + ref.perdu + ")");
  assert.equal(r.tempsKill, ref.fin, type + " : même durée de combat (paralysie : +2 s)");
}

// Un ennemi normal n'a aucun effet de type.
assert.equal(typeEnnemiAvecEffetHorsLigneV1("normal"), false);
assert.equal(typeEnnemiAvecEffetHorsLigneV1(""), false);
assert.equal(typeEnnemiAvecEffetHorsLigneV1("titan"), false);
assert.equal(typeEnnemiAvecEffetHorsLigneV1("exploder"), true);

// Explosion : un coup x1000 tue un joueur qui survivrait à un coup ordinaire, mais seulement si le combat dure jusqu'au compte à rebours (1,5 x l'intervalle).
const ex = (tuer) => jouerCombatAvecTypeHorsLigneV1({ type: "exploder", puissance: 33, degatsCoup: 33, intervalle: 5, tempsTuer: tuer, pv: 5000, pvMax: 5000, regenSec: 0 });
assert.equal(ex(3).mort, false, "tué avant l'explosion : rien ne se passe (wiki : « enough Power to kill any exploder »)");
assert.equal(ex(10).mort, true, "l'explosion x1000 (33 000) tue un joueur de 5 000 PV");
assert.equal(ex(10).tMort, 7.5, "elle part à 1,5 x l'intervalle");

// Le poison fait mourir un joueur que les coups seuls laisseraient en vie.
const poison = jouerCombatAvecTypeHorsLigneV1({ type: "poison", puissance: 1000, degatsCoup: 50, intervalle: 1, tempsTuer: 12, pv: 2000, pvMax: 2000, regenSec: 0 });
assert.equal(poison.mort, false);
assert.ok(2000 - poison.pv >= 50 * 11 + 6 * 200, "les ticks de poison (20 % de la Puissance) s'ajoutent aux coups");

// Paralysie : le joueur ne frappe pas pendant 2 s, le combat dure 2 s de plus.
const para = jouerCombatAvecTypeHorsLigneV1({ type: "paralyze", puissance: 100, degatsCoup: 10, intervalle: 1, tempsTuer: 10, pv: 1e6, pvMax: 1e6, regenSec: 0 });
assert.equal(para.tempsKill, 12, "paralysie : +2 s");

// Un combat sans fin rend la main au calcul de masse.
assert.equal(jouerCombatAvecTypeHorsLigneV1({ type: "grower", puissance: 1, degatsCoup: 0, intervalle: 0.1, tempsTuer: 1e9, pv: 1, pvMax: 1, regenSec: 0 }).repli, true);

// Câblage dans le farm.
const combat = lireSrc("idle-adventure-combat.js");
assert.ok(combat.includes("jouerCombatAvecTypeHorsLigneV1({type:typeMob") && combat.includes("typeEnnemiAvecEffetHorsLigneV1(typeMob)"), "le farm hors ligne rejoue les types d'ennemis");
console.log("idle-types-ennemis-hors-ligne-v1: OK");
