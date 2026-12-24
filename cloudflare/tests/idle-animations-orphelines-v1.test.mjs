/* Les animations par script de la Magie du sang sont annulées quand leur élément quitte la page (sinon elles retiennent tout l'ancien affichage). */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lire = (f) => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const creees = [];
class Element {
  constructor(suivi) { this.suivi = suivi; this.isConnected = true; this.dataset = {}; }
  closest() { return this.suivi ? this : null; }
  animate() { const a = { playState: 'running', annulee: false, cancel() { this.annulee = true; this.playState = 'idle'; } }; creees.push(a); return a; }
}
const window = {};
vm.runInNewContext(lire('modules/animations-orphelines-v1.js'), { Element, Set, window });
const redessin = () => window.__SOREAL_IDLE_APRES_REDESSIN_V1__.forEach((f) => f());

const autre = new Element(false);
const horsPage = autre.animate();
autre.isConnected = false;
redessin();
assert.equal(horsPage.annulee, false, 'un élément hors Magie du sang n\'est pas suivi');

const barre = new Element(true);
const anim = barre.animate();
barre.__idleAugAnimationV217 = anim;
barre.dataset.idleAugDurationV217 = '500';
redessin();
assert.equal(anim.annulee, false, 'élément encore dans la page : l\'animation continue');
barre.isConnected = false;
redessin();
assert.equal(anim.annulee, true);
assert.equal(barre.__idleAugAnimationV217, null);
assert.equal('idleAugDurationV217' in barre.dataset, false);

const ancienne = new Element(true);
const vieille = ancienne.animate();
ancienne.isConnected = false;
new Element(true).animate();
assert.equal(vieille.annulee, true, 'une nouvelle animation range aussi les orphelines');

const html = lire('index.html');
const pos = html.indexOf('modules/animations-orphelines-v1.js');
assert.ok(pos > 0 && pos < html.indexOf('modules/sang-rituel-decor-v1.js'), 'chargé avant le décor des rituels');
console.log('OK idle-animations-orphelines-v1');
