import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/*
 * Audit de la sangsue (Norman, 2026-12-06) : « les boules passent dans son ventre mais on ne les voit pas sortir ; je dois changer de menu et revenir ».
 * Causes : (1) le conteneur des boules de sortie (.bm-paquets-sortie) est créé par le script ; un redessin de la page le retirait et sangChemin ne le recréait pas tant que le style du conteneur des boules était valide ;
 * (2) la sortie ne partait que sur l'événement CSS onanimationiteration, sans secours. Gardes : le conteneur est protégé et recréé, sortieCaillot se répare seule, l'horloge du niveau déclenche aussi la sortie.
 */
const src = readFileSync("cloudflare/public/modules/sang-rituel-decor-v1.js", "utf8");
const coupe = (a, b) => { const i = src.indexOf(a); const j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, "bloc introuvable : " + a); return src.slice(i, j); };

/* sangChemin : le conteneur de sortie est protégé du redessin et vérifié AVANT le mémo du chemin */
const chemin = coupe("function sangChemin(sc,cont,K){", "function sangMesure(sc){");
assert.ok(/so\.setAttribute\('data-morph-garder',''\)/.test(chemin), "le conteneur de sortie porte data-morph-garder");
assert.ok(chemin.indexOf("bm-paquets-sortie") < chemin.indexOf("if(cont.__chemin===cle"), "le conteneur de sortie est (re)créé avant le mémo du chemin");
assert.ok(/so\.style\.left&&so\.style\.getPropertyValue\('--bm-chemin'\)/.test(chemin), "le mémo vérifie aussi le style du conteneur de sortie");

/* sortieCaillot : se répare seule quand le conteneur ou les mesures manquent, puis joue la sortie */
const fn = coupe("function sortieCaillot(sc){", "function sangsue(sc,sec,actif){");
const fabrique = new Function("performance", "document", "PAQ_CASES", "sangChemin", fn + "\nreturn sortieCaillot;");
function monde({ avecSortie }) {
  const classes = new Set();
  const enfants = [];
  const so = { classList: { contains: (c) => c === "bm-paquets-sortie", add() {}, remove() {} }, appendChild: (q) => enfants.push(q) };
  const cont = { __sortie: avecSortie ? { d0: 10, d1: 20 } : undefined, nextElementSibling: avecSortie ? so : null };
  const sc = {
    __vis: true, __cleAt: 0, __flux: false, __sortieMs: 0,
    classList: { contains: (c) => classes.has(c), add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
    querySelector: (s) => (s === ".bm-paquets-corps" ? cont : null),
    offsetWidth: 1,
  };
  let reparations = 0;
  const sangChemin = (_sc, c) => { reparations++; c.nextElementSibling = so; c.__sortie = { d0: 10, d1: 20 }; };
  const doc = { hidden: false, createElement: () => ({ className: "", animate: () => ({}), parentNode: null }) };
  const perf = { now: () => 5000 };
  return { sc, enfants, classes, reparations: () => reparations, sortie: fabrique(perf, doc, 6, sangChemin) };
}
{
  const m = monde({ avecSortie: false });
  m.sortie(m.sc);
  assert.equal(m.reparations(), 1, "conteneur de sortie perdu : reconstruit");
  assert.equal(m.enfants.length, 1, "la boule de sortie est bien posée après la réparation");
  assert.ok(m.classes.has("bm-pisse"), "le jet tombe");
}
{
  const m = monde({ avecSortie: true });
  m.sortie(m.sc);
  assert.equal(m.reparations(), 0, "rien à réparer : aucune reconstruction");
  assert.equal(m.enfants.length, 1);
}

/* sangsue : l'horloge du niveau déclenche la sortie si l'événement CSS s'est perdu (sans doublon : sortieCaillot ignore 400 ms) */
const pas = coupe("function sangsue(sc,sec,actif){", "/* Le jet de la sangsue part");
assert.ok(/pvu>0\.6&&pw<0\.4/.test(pas) && /sortieCaillot\(sc\)/.test(pas.slice(pas.indexOf("pvu>0.6"))), "sortie déclenchée par le passage de l'avancement du niveau à zéro");
assert.ok(/sc\.__sortieMs>tPassage-300/.test(pas), "pas de doublon avec la sortie déjà jouée par l'événement CSS");

console.log("idle-sangsue-sortie-robuste-v1: OK");
