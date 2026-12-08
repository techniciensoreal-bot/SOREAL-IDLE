import assert from "node:assert/strict";
import fs from "node:fs";

/* Norman (2026-12-02) : le bouton Max d'un rituel de Blood Magic devient Cap : la Magic qui amène le rituel à 50 niveaux par seconde, ou toute la Magic libre si elle ne suffit pas. */
const lire = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const bm = lire("../public/modules/blood-magic-v1.js");
const vdom = lire("../public/modules/blood-magic-vdom-v1.js");
const dict = JSON.parse(lire("../public/modules/traduction-anglais-dict-v1.json"));

/* boutons de chaque rituel : « Cap », plus « Max » (page Preact et repli en chaînes HTML) */
assert.ok(/onClick:clic\('cap'\)\},'Cap'\)/.test(vdom) && !/onClick:clic\('cap'\)\},'Max'\)/.test(vdom), "bouton du rituel : Cap");
assert.ok(/'cap\\'\)">Cap<\/button>/.test(bm) && !/'cap\\'\)">Max<\/button><button type="button" title="Retirer/.test(bm), "repli HTML : Cap");

/* calcul : la durée K / Magic est ramenée au tick de 0,02 s ; Cap = ceil(K / 0,02), borné par la Magic libre */
assert.ok(bm.includes("Math.max(1,Math.ceil(k/0.02-1e-9))"), "Magic de Cap = K / 0,02 (même quantification que le moteur)");
assert.ok(bm.includes("Math.min(current+idleAvant,magieCapRituelBloodIdleV1_(j,id)||Infinity)"), "Cap borné par la Magic libre, et toute la Magic libre si K est inconnu");

/* la même formule, exécutée : un rituel de K secondes tourne à 50 niveaux par seconde avec ceil(K / 0,02) de Magic, pas avec un point de moins */
const dureeTicks = (k, a) => { const b = k / a; return (b > 0 && isFinite(b)) ? Math.max(1, Math.ceil(b / 0.02 - 1e-9)) * 0.02 : 0.02; };
for (const k of [0.02, 0.5, 7, 1234.5, 98765]) {
  const cap = Math.max(1, Math.ceil(k / 0.02 - 1e-9));
  assert.ok(Math.abs(dureeTicks(k, cap) - 0.02) < 1e-9, "K=" + k + " : 50 niveaux par seconde avec " + cap);
  if (cap > 1) assert.ok(dureeTicks(k, cap - 1) > 0.02 + 1e-9, "K=" + k + " : un point de moins ralentit");
}

/* « Cap all » (AllBloodMagicController::capAllRituals) : tout est repris, puis du plus haut au plus bas ; plafond s'il tient, sinon la fraction de BloodMagicController::cap. */
const bloc = bm.slice(bm.indexOf("function montantCapToutRituelV1_"), bm.indexOf("function creer(hote){"));
const plafonds = { bas: 10, milieu: 100, haut: 1000 };
const jouer = (magieTotale) => {
  const data = { rituals: { bas: { magic: 0 }, milieu: { magic: 0 }, haut: { magic: 0 } } };
  const magie = { current: magieTotale };
  const etat = { systemes: { resources: { magic: magie }, bloodRituals: [{ id: "bas" }, { id: "milieu" }, { id: "haut" }] } };
  const envois = [];
  const fenetre = { __SOREAL_IDLE_META_HOST_V130__: { getIdleEtat: () => etat, idleNombre_: Number } };
  const capTout = new Function("window", bloc + "return capToutRituelsV1_;")(fenetre);
  capTout({ vider() {}, systemeMeta: () => ({ state: { data, allocation: { magic: 0 } } }), plafond: (j, id) => plafonds[id], recalculer() {}, rafraichir() {}, envoyer: (p) => envois.push([p.ritual, p.value]) });
  return { envois, libre: magie.current };
};
assert.deepEqual(jouer(5000), { envois: [["haut", 1000], ["milieu", 100], ["bas", 10]], libre: 3890 }, "tout tient : chacun son plafond, du plus haut au plus bas");
/* 600 < 1000 : fraction = floor(1000 / ceil(1000/600)) + 1 = 501 ; reste 99 pour le milieu : floor(100 / 2) + 1 = 51 ; reste 48 pour le bas : 10 */
assert.deepEqual(jouer(600), { envois: [["haut", 501], ["milieu", 51], ["bas", 10]], libre: 38 });
assert.ok(/appeler_\('__capToutBloodMagicIdleV1__'\)/.test(vdom) && bm.includes('onclick="window.__capToutBloodMagicIdleV1__()">Cap all<'), "bouton sur les deux rendus");

/* textes traduits */
for (const t of ["Cap de sang", "Placer la Magic qui amène ce rituel à 50 niveaux par seconde (toute la Magic libre si elle ne suffit pas)"]) assert.ok(dict[t], "traduit : " + t);
console.log("idle-blood-magic-cap-v1: OK");
