import assert from "node:assert/strict";
import { lireUiComplet } from "./_ui-sources.mjs";
import { readFileSync } from "node:fs";

/* Sac en pages de 60 (5 par ligne sur téléphone) et clic sur « Beta x.y » vers les notes de mise à jour (Norman, 2026-10-08). */
const ui = lireUiComplet();
const css = readFileSync("cloudflare/public/soreal-idle-itopod.css", "utf8");
assert.ok(ui.includes("const IDLE_SAC_CASES_PAR_PAGE_V1=60;"), "60 cases par page au plus");
const debut = ui.indexOf("function rendreGrilleSacAdventureIdleV1_(items,capacite,boutonsHtml){");
const grille = ui.slice(debut, debut + 2200);
assert.ok(grille.includes("for(let i=debut;i<fin;i+=1)") && grille.includes('data-slot-index="'+"'+i+'"+'"'), "numéros d'emplacement absolus, seule la page courante est dessinée");
assert.ok(grille.includes("pagerSacIdleV1_(page,pages)"), "boutons de page");
assert.ok(ui.includes("if(pages<2)return '';"), "pas de pager tant qu'une seule page suffit");
assert.ok(ui.includes("window.__changerPageSacV1__=changerPageSacV1_;"), "changement de page exposé");
assert.ok(/@media \(max-width:700px\)\{[^@]*soreal-idle-v138-bag\{grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/.test(css), "5 colonnes sur téléphone");
// Badge de version cliquable
/* Norman (2026-10-24) : le badge-raccourci des notes (sur la bannière) est retiré ; les notes restent dans les Réglages. */
assert.ok(!ui.includes('class="soreal-idle-badge-v4" role="button"'), "plus de raccourci de notes sur la bannière");
const ouvrir = ui.slice(ui.indexOf("window.__ouvrirNotesMajIdleV1__=function(){"), ui.indexOf("window.__ouvrirNotesMajIdleV1__=function(){") + 1800);
assert.ok(ouvrir.includes("soreal_idle_notes_maj_ouvert_v1','1'") && ouvrir.includes("__menuIdleV28__('parametres')") && ouvrir.includes("scrollIntoView"), "ouvre les Réglages, déplie et affiche les notes");
console.log("idle-sac-pages-badge-v1: OK");
