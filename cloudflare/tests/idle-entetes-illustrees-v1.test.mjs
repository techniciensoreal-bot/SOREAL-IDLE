/* Cadres de titre illustrés (Norman, 2026-12-19) : un seul cadre, une illustration par menu, texte jamais sur un dessin. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const pub = (f) => new URL('../public/' + f, import.meta.url);
const css = fs.readFileSync(pub('soreal-idle-entetes-illustrees-v1.css'), 'utf8');
const html = fs.readFileSync(pub('index.html'), 'utf8');
assert.ok(/soreal-idle-entetes-illustrees-v1\.css\?v=\d+/.test(html), 'feuille liée dans index.html');
assert.ok(html.indexOf('entetes-illustrees-v1.css') > html.indexOf('entetes-miniature-v1.css'), 'chargée APRÈS les en-têtes par menu');
const menus = [...css.matchAll(/\.soreal-idle-page-root-v28\[data-menu="(\w+)"\]\{--ill-g:url\((\/img\/[^)]+)\);--ill-d:url\((\/img\/[^)]+)\);--ill-fond:url\((\/img\/[^)]+)\)/g)];
assert.ok(menus.length >= 28, 'au moins 28 menus illustrés (trouvés : ' + menus.length + ')');
for (const m of menus) for (const u of [m[2], m[3], m[4]]) assert.ok(fs.existsSync(pub(u.slice(1))), 'image présente : ' + u);
assert.ok(/:is\(\[data-menu="machine"\],/.test(css), 'règle commune sur la liste des menus');
for (const m of menus) assert.ok(css.includes('[data-menu="' + m[1] + '"]'), m[1]);
assert.ok(/padding-left:88px;padding-right:88px/.test(css), 'marge de chaque côté : le texte ne passe pas sur un dessin');
assert.ok(/@media \(max-width:560px\)/.test(css) && /padding-left:74px/.test(css), 'téléphone : marge et titre réduits');
assert.ok(!/animation\s*:|@keyframes/.test(css), 'aucune animation');
assert.ok((css.match(/!important/g) || []).length <= 6, '!important limités (dette CSS plafonnée)');
// un seul cadre en haut de la Machine : l'ancien deuxième est caché
assert.ok(/\[data-menu="machine"\] \.soreal-idle-tm-entete-v1\{position:absolute/.test(css), 'ancien cadre de la Machine caché');
console.log('idle-entetes-illustrees-v1: OK (' + menus.length + ' menus)');
