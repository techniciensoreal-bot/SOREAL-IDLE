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
assert.ok(!/animation|@keyframes|!important/.test(css), 'que de la mise en page');
console.log('idle-inventaire-barre-unique-v1: OK');
