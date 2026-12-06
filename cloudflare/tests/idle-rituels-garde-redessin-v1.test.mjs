import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Audit des rituels (Norman, 2026-12-06) : « les boules de la sangsue ne sortent plus… fais pareil pour chacun des autres rituels ».
 * Classe de bug : un redessin de la page (morph) réécrit le style de la scène et retire ce que le script a ajouté (conteneurs, attributs de tracé). Gardes :
 *  1. tout élément créé par script dans une scène est protégé (data-morph-garder) ou recréé à chaque pas ;
 *  2. tout élément dont le script écrit les attributs (jet du fil barbelé, canal de sang) porte data-morph-vivant ;
 *  3. toute variable CSS posée par script sur la scène est classée : restituée par le gabarit, par le pas de mise à jour, par un crochet après redessin ou par le module de garde (une nouvelle variable fait échouer ce test tant qu'elle n'est pas classée).
 */
const src = readFileSync("cloudflare/public/modules/sang-rituel-decor-v1.js", "utf8");
const garde = readFileSync("cloudflare/public/modules/sang-rituel-garde-v1.js", "utf8");
const html = readFileSync("cloudflare/public/index.html", "utf8");

/* 2. éléments dont le script écrit les attributs */
assert.ok(/<svg class="bm-jet-fil" data-morph-vivant/.test(src), "le jet du fil barbelé (d, stroke-width, viewBox posés par script) est vivant");
assert.ok(/<svg class="bm-tube-fond" data-morph-vivant/.test(src), "le canal de sang de la sangsue est vivant");

/* 1. éléments créés par script */
const crees = [...src.matchAll(/document\.createElement\('([a-z]+)'\)/g)].length;
assert.ok(crees <= 6, "nouvel élément créé par script : le protéger du redessin (data-morph-garder) puis mettre à jour ce test (" + crees + ")");
assert.ok(/className='bm-paquets-sortie'[^;]*;[^;]*;so\.setAttribute\('data-morph-garder',''\)/.test(src.replace(/\n/g, "")), "conteneur de sortie protégé");

/* 3. variables CSS de la scène posées par script */
const classees = {
  "--chute": "gabarit (scene) : même valeur recalculée à chaque rendu",
  "--bm-t": "rythme() : relue et reposée à chaque pas, dans la même tâche que le redessin",
  "--bm-pas": "module de garde (sc.__S)",
  "--bm-jet-t": "module de garde (sc.__jetT)",
  "--sg-s": "sangTrace (crochet après redessin)",
  "--sg-ox": "sangTrace (crochet après redessin)",
  "--sg-oy": "sangTrace (crochet après redessin)",
  "--sg-socle-h": "sangTrace (crochet après redessin)",
};
const posees = new Set([...src.matchAll(/sc\.style\.setProperty\('(--[a-z0-9-]+)'/g)].map((m) => m[1]));
for (const v of posees) assert.ok(classees[v], "variable CSS de scène non classée : " + v + " (la remettre après chaque redessin, puis la classer ici)");
assert.ok(/sc\.__jetT=duree\.toFixed\(2\)\+'s'/.test(src), "la durée du jet est mémorisée sur la scène");
assert.ok(/__SOREAL_IDLE_APRES_REDESSIN_V1__/.test(garde), "le module de garde s'inscrit après redessin");
assert.ok(html.indexOf("sang-rituel-garde-v1.js") > html.indexOf("sang-rituel-decor-v1.js"), "module de garde chargé dans index.html");

/* le module de garde remet les variables effacées par un redessin, sans toucher à celles qui sont en place */
function scene(extra) {
  const v = new Map();
  return Object.assign({ style: { getPropertyValue: (k) => v.get(k) || "", setProperty: (k, x) => v.set(k, x) }, v }, extra);
}
const win = {};
const sc1 = scene({ __S: 1.25, __jetT: "1.5s" });
const sc2 = scene({ __S: 0.5, __jetT: "0.9s" });
sc2.v.set("--bm-pas", "9s");
const doc = { querySelectorAll: () => [sc1, sc2] };
vm.runInNewContext(garde, { window: win, document: doc });
win.__SOREAL_IDLE_APRES_REDESSIN_V1__.forEach((f) => f());
assert.equal(sc1.v.get("--bm-pas"), "1.250s");
assert.equal(sc1.v.get("--bm-jet-t"), "1.5s");
assert.equal(sc2.v.get("--bm-pas"), "9s", "une valeur déjà en place n'est pas réécrite");
assert.equal(sc2.v.get("--bm-jet-t"), "0.9s");

console.log("idle-rituels-garde-redessin-v1: OK");
