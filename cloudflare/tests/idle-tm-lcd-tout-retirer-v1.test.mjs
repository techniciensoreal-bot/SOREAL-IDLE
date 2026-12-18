import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-10-21) : « Cible et Énergie/Magie allouée sur la machine temporelle : de petits écrans comme Niveau et Temps restant » ; « Tout retirer est énorme sur PC : sur la même ligne que 1/2 et 1/4, sur toutes les pages ». */
const css = readFileSync(new URL("../public/soreal-idle-machine.css", import.meta.url), "utf8").split(":where(:not(.soreal-idle-bt-toolbar-v120 *,.soreal-idle-bt-toolbar-v120))").join("");
assert.ok(/\.tmm-case\{[^}]*position:relative/.test(css) && css.includes(".tmm-lcd-val,.tmm-case-val,.tmm-machine .tmm-case input[type=number]{"), "Cible et allouée : petits afficheurs posés sur le métal, même police de valeur que Niveau et Temps restant (nouveau look, images de Norman)");
assert.ok(css.includes(".tmm-lcd-titre,.tmm-case-titre{"), "titres des écrans identiques");
const aug = readFileSync(new URL("../public/modules/augmentations-page-v1.js", import.meta.url), "utf8");
assert.ok(readFileSync(new URL("../public/modules/machine-page-vdom-v1.js", import.meta.url), "utf8").includes("h('i',{class:'tmm-case-titre tmm-case-icone',title:t.libelleAlloc,role:'img','aria-label':t.libelleAlloc},icone)"), "« Allouée » : une icône (éclair / étoile) à la place du mot (2026-11-07, le montant était coupé), libellé complet en infobulle");
const it = readFileSync(new URL("../public/soreal-idle-itopod.css", import.meta.url), "utf8").split(":where(:not(.soreal-idle-bt-toolbar-v120 *,.soreal-idle-bt-toolbar-v120))").join("");
assert.ok(it.includes("button.clear{grid-column:var(--bt-clear-col,1/-1)!important;padding:6px 10px!important}") && it.includes(".soreal-idle-bt-toolbar-v120 .soreal-idle-bt-presets-v120{--bt-clear-col:span 2}"), "PC et téléphone : « Tout retirer » sur la même ligne que 1/2 et 1/4");
assert.ok(!it.includes("@media (min-width:900px){.soreal-idle-bt-toolbar-v120>.soreal-idle-bt-presets-v120{--bt-clear-col"), "plus réservé au PC");
console.log("idle-tm-lcd-tout-retirer-v1: OK");
