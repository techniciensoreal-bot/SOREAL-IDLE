import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import { IDLE_NGU_DIGGERS } from "../src/idle-ngu-catalogues.js";

/*
 * Les savants des Labos : noms et potions (modules/labos-savants-v1.js) et dessin en pixel art (modules/labos-pixel-*.js), chargé à la première ouverture du menu.
 * L'ancien dessin SVG et ses images ont été retirés (Norman, 2026-12-25).
 */
const lire = (f) => readFileSync("cloudflare/public/" + f, "utf8");
const ids = IDLE_NGU_DIGGERS.map((d) => d.id);

// noms et potions, plus aucun dessin ni style
const ctx = { window: {} };
vm.runInNewContext(lire("modules/labos-savants-v1.js"), ctx);
const S = ctx.window.__SOREAL_IDLE_LABOS_SAVANTS_V1__;
assert.deepEqual(Object.keys(S), ["labos"]);
assert.equal(Object.keys(S.labos).sort().join(), ids.slice().sort().join());
for (const id of ids) assert.ok(S.labos[id].nom && S.labos[id].potion, id);
assert.ok(!/<svg|@keyframes|img\/mineurs/.test(lire("modules/labos-savants-v1.js")));
assert.ok(!existsSync("cloudflare/public/img/mineurs/labos"), "anciennes images retirées");

// chargement à la demande : seule la feuille de pixels (partagée avec la Magie du sang) est au démarrage
const index = lire("index.html");
const groupe = JSON.parse(index.match(/id="soreal-modules-differes-v1">([\s\S]*?)<\/script>/)[1]).labos;
assert.match(index, /<script defer src="\/modules\/labos-pixel-base-v1\.js\?v=\d+">/);
assert.ok(!/<script defer src="\/modules\/labos-pixel-(?!base)/.test(index));
assert.match(groupe[groupe.length - 1], /labos-pixel-v1\.js/, "l'assembleur en dernier");
assert.ok(/charger\('labos'\)/.test(lire("modules/labos-page-v1.js")));

// les douze salles et leurs fermetures, rejouées comme dans la page
const window = {};
for (const u of ["/modules/labos-pixel-base-v1.js"].concat(groupe)) new Function("window", lire(u.slice(1).split("?")[0]))(window);
const R = window.__SOREAL_IDLE_LABOS_PIXEL__;
assert.equal(Object.keys(R.labos).sort().join(), ids.slice().sort().join());
assert.equal(Object.keys(R.portes).sort().join(), ids.slice().sort().join());
for (const id of ids) {
  const W = 240, H = Math.round(W * 268 / 316);   /* 240 : largeur où la porte de la garderie plantait (un pixel tombait exactement sur le bord de l'arc-en-ciel) */
  const s = R.scene(R, id, W, H);
  const ouverte = Uint32Array.from(s.dessiner(1.3, 1).p), fermee = Uint32Array.from(s.dessiner(1.3, 0).p);
  assert.ok(fermee.filter((c) => (c >>> 24) < 254).length <= W * H * 0.01, id + " : fermée, la salle est couverte");
  for (const p of [0.05, 0.3, 0.6, 0.9]) assert.ok(s.dessiner(1.3, p).p.length === W * H, id);
  assert.deepEqual(s.dessiner(1.3, 0).p, fermee, id + " : la porte refermée est identique");
  assert.deepEqual(s.dessiner(1.3, 1).p, ouverte, id + " : la salle ouverte est identique après la porte");
}
console.log("idle-labos-savants-v1: OK");
