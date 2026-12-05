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

/* page (modules/barbes-page-v1.js, Norman 2026-12-05) : le dessin n'est ajouté qu'aux pistes déjà listées (le filtre des pistes verrouillées reste en amont, règle n°2) ; les modules sont chargés avant la page méta */
const meta = lire("../public/modules/meta-progression-v130.js");
const page = lire("../public/modules/barbes-page-v1.js");
assert.ok(meta.includes("__SOREAL_IDLE_BARBES_PAGE_V1__.corps(s)"), "la page méta confie les barbes à leur module");
assert.ok(page.includes("barre_(p)+dessin_(p.id)") && /p\.unlocked!==false/.test(page), "dessin seulement pour les pistes débloquées");
const html = lire("../public/index.html");
for (const m of ["barbes-dessins-v1.js", "barbes-page-v1.js"]) assert.ok(html.indexOf(m) > 0 && html.indexOf(m) < html.indexOf("meta-progression-v130.js"), m + " chargé avant la page");

/* décor : une couleur par barbe ; seuls les poteaux de barbier bouclent, d'exactement une tuile (règle n°3) */
const css = lire("../public/soreal-idle-barbes-v1.css");
for (const id of ids) assert.ok(css.includes('[data-barbe="' + id + '"]{--acc:'), id + " : sa couleur");
assert.ok(page.includes("barbe-carte-v1") && page.includes("barbes-titre-v1") && page.includes("barbes-page-v1"), "classes propres au menu");
assert.deepEqual(css.match(/@keyframes\s+\w+/g), ["@keyframes barbePoteauV1"]);
assert.ok(css.includes("0 0/16px 16px repeat") && css.includes("to{background-position:0 16px}"), "tuile exacte");
assert.ok(css.includes("prefers-reduced-motion"));
assert.ok(!/!important/.test(css), "aucun !important ajouté");
assert.ok(html.includes("soreal-idle-barbes-v1.css"), "feuille chargée");

/* onglets : seulement les ressources qui ont une barbe débloquée ; bouton général */
{
  const w = {
    localStorage: { getItem: () => "magic" },
    __SOREAL_IDLE_META_HOST_V130__: { idleHtml_: String, idleNombre_: (v) => Number(v) || 0, idleEntier_: (v) => Math.floor(Number(v) || 0), formatGrandNombreIdleV70_: String },
    __SOREAL_IDLE_META_PARTAGE_V130__: { emojiNomIdleV1_: (_f, _i, n) => n }
  };
  vm.runInNewContext(page, { window: w });
  const corps = w.__SOREAL_IDLE_BARBES_PAGE_V1__.corps;
  const piste = (id, resource, active) => ({ id, name: id, unlocked: true, active, state: {}, info: { ressource: resource, actif: active } });
  const seule = corps({ id: "beards", name: "Beards", state: {}, tracks: [piste("drop", "energy", false)] });
  assert.ok(!seule.includes('data-ressource="magic"') && !seule.includes("Barbes de Magic"), "rien de la Magic tant qu'aucune barbe n'y est débloquée (règle n°2)");
  assert.ok(seule.includes("Activer toutes les barbes"));
  const deux = corps({ id: "beards", name: "Beards", state: {}, tracks: [piste("drop", "energy", true), piste("attack", "magic", false)] });
  assert.ok(deux.includes('data-onglet="magic"') && deux.includes("Désactiver toutes les barbes"));
}
console.log("idle-barbes-dessins-v1: OK");
