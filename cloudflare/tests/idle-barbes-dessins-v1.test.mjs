import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

/* Norman (2026-12-01) : chacune des 7 barbes a son dessin dans le menu Barbes, avec les annotations du jeu. */
const lire = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const src = lire("../public/modules/barbes-dessins-v1.js");
const win = {};
vm.runInNewContext(src, { window: win });
const D = win.__SOREAL_IDLE_BARBES_DESSINS_V1__;
const ids = ["attack", "drop", "defense", "ngu", "pp", "adventure", "gold"];
for (const id of ids) {
  const svg = D.svg(id);
  assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"), id + " : un dessin SVG");
  assert.ok(D.legendes(id).length >= 2, id + " : des annotations");
  assert.equal(D.svg(id), svg, id + " : dessin reproductible (aucun hasard, règle n°4)");
}
assert.equal(D.svg("inconnue"), "", "une piste inconnue n'a pas de dessin");
assert.ok(!/Math\.random/.test(src), "aucun tirage aléatoire");

const dict = JSON.parse(lire("../public/modules/traduction-anglais-dict-v1.json"));
for (const id of ids) for (const t of D.legendes(id)) assert.ok(dict[t], "légende traduite : " + t);

/* page : le dessin n'est ajouté qu'aux pistes déjà listées (le filtre des pistes verrouillées reste en amont, règle n°2) ; le module est chargé avant la page méta */
const meta = lire("../public/modules/meta-progression-v130.js");
assert.ok(/s\.id==='beards'\?dessinBarbeIdleV1_\(p\.id\)/.test(meta) && /p\.unlocked!==false/.test(meta), "dessin seulement pour les pistes débloquées");
const html = lire("../public/index.html");
assert.ok(html.indexOf("barbes-dessins-v1.js") > 0 && html.indexOf("barbes-dessins-v1.js") < html.indexOf("meta-progression-v130.js"), "module chargé avant la page");

console.log("idle-barbes-dessins-v1: OK");
