import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/*
 * Wandoos MEH (Norman, 2026-12-06) : « je veux refaire l'écran pour Wandoos MEH. Il ne doit pas être le même que Wandoos 98. L'écran est en couleur, plus dans le genre Windows 3.11 ».
 * Le poste porte data-os ; tout l'habillage MEH est scopé sur [data-os="meh"] (Wandoos 98 et XL gardent le terminal) ; le bureau MEH est une fenêtre à relief (titre bleu marine, menus, jauges bleues)
 * et le HTML des barres, ids et attributs utilisés par la boucle d'animation ne change pas.
 */
const src = readFileSync("cloudflare/public/modules/wandoos-retro-v1.js", "utf8").replace(/\r\n/g, "\n");

assert.ok(/data-os="'\+html_\(e\.os\)\+'" data-phase=/.test(src), "le poste porte data-os");
const meh = src.slice(src.indexOf("function meh_(){"), src.indexOf("var BANNIERE="));
assert.ok(meh.length > 500, "habillage MEH trouvé");
for (const sel of [".wd-ecran{background:var(--wd-desk)", ".wd-w31{background:#c0c0c0", ".wd-titre{", ".wd-barre i{background:#000080", ".wd-chargement{", ".wd-bios{", ".wd-drapeau i:nth-child(4)"])
  assert.ok(meh.includes(sel), "règle MEH : " + sel);
/* aucune règle de l'habillage n'échappe au scope MEH (sauf les écrans d'accueil, qui le répètent en toutes lettres) */
for (const ligne of meh.split("\n").filter((l) => /^\s+(P\+)?'[.\w]/.test(l)))
  assert.ok(/^\s+P\+/.test(ligne) || ligne.includes('[data-os="meh"]') || ligne.includes("html body"), "règle hors scope MEH : " + ligne.trim().slice(0, 60));
assert.ok(src.includes("'.wd-poste[data-os=\"meh\"]{--wd-desk:#008080;}'"), "bureau turquoise par défaut");
assert.ok(src.includes("--wd-desk:'+sombre"), "la touche COULEUR change la couleur du bureau");
/* la fenêtre n'existe que pour MEH */
assert.ok(/if\(!meh\)return titre\+corps;/.test(src) && src.includes('<div class="wd-w31">'), "fenêtre de type Windows 3.11 réservée à MEH");
/* le drapeau n'est plus gris */
assert.ok(!src.includes("grayscale(1) brightness(.8)"), "plus de drapeau en niveaux de gris");

console.log("idle-wandoos-meh-ecran-couleur-v1: OK");
