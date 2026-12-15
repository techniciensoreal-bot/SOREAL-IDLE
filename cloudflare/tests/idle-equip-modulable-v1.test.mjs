/* Équipement modulable (Norman, 2026-12-15) : préférence du compte, anti-spoil, patch sans redessin, traductions. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const lire = (p) => fs.readFileSync(new URL('../public/' + p, import.meta.url), 'utf8');
const mod = lire('modules/equipement-modulable-v1.js');
const inv = lire('modules/ui-inventaire-v1.js');
const prefs = lire('modules/prefs-compte-v1.js');
const html = lire('index.html');
const dict = JSON.parse(lire('modules/traduction-anglais-dict-v1.json'));

// Règle n°6 : la disposition est une préférence du COMPTE (clé soreal_idle_*, pas exclue de la recopie).
assert.match(mod, /soreal_idle_equip_dispo_v1/);
assert.ok(!/equip_dispo/.test(prefs), 'la disposition ne doit pas figurer dans la liste EXCLUES (elle suit le compte)');
// Règle n°2 : on ne crée aucune case, on ne place que celles que le rendu a déjà créées.
assert.ok(!/createElement\('div'\)[\s\S]{0,200}soreal-idle-v138-slot/.test(mod), 'le module ne fabrique pas de case d\'équipement');
// Règle n°4 : appliquée avant la comparaison du patch et après chaque redessin, sans minuterie.
assert.match(inv, /EM\.appliquer\(vouluPaper\)/);
assert.match(mod, /__SOREAL_IDLE_APRES_REDESSIN_V1__/);
assert.ok(!/setTimeout|setInterval/.test(mod), 'aucune minuterie');
// Page : module et feuille chargés.
assert.match(html, /modules\/equipement-modulable-v1\.js\?v=\d+/);
assert.match(html, /soreal-idle-equip-modulable-v1\.css\?v=\d+/);
// 18 places pour 16 accessoires au plus ; le corps (5 pièces + seconde arme) est imposé.
const m = /var COLS=(\d+),RANGEES=(\d+)/.exec(mod);
assert.ok(m && Number(m[1]) * Number(m[2]) >= 16 + 28); // places libres autour du corps >= 16
assert.match(mod, /var CORPS=\{weapon2:\[1,4\],head:\[3,2\],weapon:\[5,4\],chest:\[3,4\],cube:\[5,6\]/);
assert.match(mod, /if\(!presentes\[k\]\)continue;/, "seules les cases présentes prennent de la place (aucun spoil sur la seconde arme ni le Cube)");
// Traductions.
for (const t of ['Disposer', 'Terminé', 'Remettre par défaut', 'Glisse chaque accessoire où tu veux.']) assert.ok(dict[t], 'traduction manquante : ' + t);
console.log('ok idle-equip-modulable-v1');
