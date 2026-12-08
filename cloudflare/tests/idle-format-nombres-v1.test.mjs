import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-12-08) : choix du format des nombres comme le jeu (NumberDisplaySettings, build 1260). Lettres par défaut ; ingénieur et scientifique
 * écrivent le nombre en entier sous le million, puis en exposant.
 */
const stockage = new Map();
const contexte = { localStorage: { getItem: (k) => (stockage.has(k) ? stockage.get(k) : null), setItem: (k, v) => stockage.set(k, String(v)) } };
contexte.window = contexte;
vm.runInNewContext(readFileSync("cloudflare/public/modules/number-format-v1.js", "utf8"), contexte);
const f = contexte.__SOREAL_IDLE_NUMBER_FORMAT_V1__;

assert.equal(f.mode(), "lettres");
assert.equal(f.grandNombre(1500000), "1.5M");

f.definirMode("ingenieur");
assert.equal(stockage.get("soreal_idle_format_nombres_v1"), "ingenieur");
assert.equal(f.grandNombre(999), "999");
assert.equal(f.grandNombre(123456), "123.456");
assert.equal(f.grandNombre(1500000), "1.500E+6");
assert.equal(f.grandNombre(12345678), "12.346E+6");
assert.equal(f.grandNombre(2.5e100), "25.000E+99");

f.definirMode("scientifique");
assert.equal(f.grandNombre(123456), "123.456");
assert.equal(f.grandNombre(12345678), "1.235E+007");
assert.equal(f.grandNombre(2.5e100), "2.500E+100");
assert.equal(f.combat(5e9), "5.000E+009");
assert.equal(f.enLettres(1500000), "1.5M", "les champs de saisie restent en lettres");

f.definirMode("n'importe quoi");
assert.equal(f.mode(), "lettres");

/* Un champ de saisie accepte aussi l'écriture en exposant. */
const boutique = readFileSync("cloudflare/public/modules/boutique-exp-page-v1.js", "utf8");
const debut = boutique.indexOf("function idleExpLireNombreSaisieIdleV1_");
const lire = vm.runInNewContext("(" + boutique.slice(debut, boutique.indexOf("function idleExpAchatsDepuisSaisieIdleV1_")) + ")", { window: contexte, IDLE_EXP_SUFFIXES_V1: ["", "K", "M"] });
assert.equal(lire("1,5E+6"), 1500000);
assert.equal(lire("30K"), 30000);

/* Le bloc des Réglages propose les trois formats. */
const reglages = readFileSync("cloudflare/public/modules/reglages-confort-v1.js", "utf8");
vm.runInNewContext(reglages, contexte);
const html = contexte.__SOREAL_IDLE_REGLAGES_CONFORT_V1__.html({});
for (const libelle of ["Lettres", "Ingénieur", "Scientifique"]) assert.ok(html.includes(libelle), libelle);
console.log("idle-format-nombres-v1: OK");
