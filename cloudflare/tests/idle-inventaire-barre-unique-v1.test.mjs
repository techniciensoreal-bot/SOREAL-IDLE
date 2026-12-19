/* Barre unique du sac (Norman, 2026-12-19) : Sac, boutons de boost, pages, Trier et corbeille sur une ligne (écran large) ; le cadre du sac va jusqu'au bas de l'équipement. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../public/soreal-idle-inventaire-barre-v1.css', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
assert.ok(/soreal-idle-inventaire-barre-v1\.css\?v=\d+/.test(html), 'feuille liée dans index.html');
assert.ok(/\.soreal-idle-v151-inventory-columns\{container-type:inline-size;container-name:sac\}/.test(css), 'conteneur sur le parent');
assert.ok(/@container sac \(min-width:1300px\)/.test(css), 'barre unique seulement sur écran large');
const ordre = ['window-title-v31', 'boost-tout-v1', 'bag-pager-v1', 'expand-button-v25', 'trash-slot'].map((k) => css.indexOf('grid-column:' + (['window-title-v31', 'boost-tout-v1', 'bag-pager-v1', 'expand-button-v25', 'trash-slot'].indexOf(k) + 1)));
assert.ok(ordre.every((i) => i > 0), 'cinq colonnes : sac, boosts, pages, trier, corbeille');
assert.ok(/#soreal-idle-v138-bag-section>\.soreal-idle-v138-bag~\.soreal-idle-bag-pager-v1\{display:none\}/.test(css), 'une seule barre de pages');
assert.ok(/#soreal-idle-v138-bag-section\{align-self:stretch\}/.test(css), 'cadre du sac étiré jusqu\'au bas de l\'équipement');
assert.ok(!/animation|@keyframes/.test(css), 'que de la mise en page');
assert.ok((css.match(/!important/g) || []).length <= 4, '!important seulement sur le titre du sac (trait, marges : les feuilles de thème en posent aussi)');
// le titre « Sac » : plus de trait de soulignement, même hauteur que les boutons (Norman, 2026-12-19)
assert.ok(/soreal-idle-window-title-v31\{border:0!important;padding:0!important;margin:0!important;align-self:center/.test(css), 'titre du sac sans soulignement, centré sur la ligne');
// le sac remplit tout son cadre : colonnes choisies par le module, cases étirées
assert.ok(/\[data-sac-n\]\{align-self:stretch;/.test(css) && /\[data-sac-n\]>\*\{justify-self:stretch;align-self:stretch/.test(css), 'cases étirées sur tout le cadre');
assert.ok(/data-sac-n="15"\]\{grid-template-columns:repeat\(15,/.test(css), 'colonnes 4 à 24');
const mod = fs.readFileSync(new URL('../public/modules/inventaire-remplir-v1.js', import.meta.url), 'utf8');
assert.ok(/MORPH_ATTRIBUTS_GARDES_V1__.*push\('data-sac-n'\)/.test(mod) && /APRES_REDESSIN_V1__/.test(mod), 'attribut gardé et remis après chaque redessin (règle n°4)');
assert.ok(!/requestAnimationFrame|setInterval/.test(mod), 'aucune boucle');
const idx = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
assert.ok(/modules\/inventaire-remplir-v1\.js/.test(idx), 'module chargé');
console.log('idle-inventaire-barre-unique-v1: OK');
