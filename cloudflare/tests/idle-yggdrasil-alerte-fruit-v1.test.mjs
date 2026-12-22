import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeIdleNguState, applyIdleNguAction, idleNguSnapshot } from "../src/idle-ngu-progression.js";
import { lireUiComplet } from "./_ui-sources.mjs";

/*
 * Alerte de fruit prêt d'Yggdrasil (Norman, 2026-10-31) : l'achat « Yggdrasil Harvest Light » (boutique AP) fait briller le bouton du menu
 * (même lueur que le Trou sans fond) ET les fruits prêts dans la page. Sans l'achat : rien. Fruit pas prêt ou mangé : rien.
 */
const ctx = { bosses: 100 };
const snap = (s) => idleNguSnapshot(s, ctx, 1).yggExtra;
function etat(acheter) {
  let s = normalizeIdleNguState({}, ctx, 0);
  s.systems.yggdrasil.unlocked = true;
  const f = s.systems.yggdrasil.data.fruits.gold;
  f.tier = 3; f.active = true; f.growthHours = 3; f.firstHarvestThisRun = false;
  if (acheter) {
    s.currencies.ap = 50000;
    s = applyIdleNguAction(s, { action: "sellShopBuy", itemId: "yggdrasilHarvestLight" }, ctx, 1).state;
  }
  return s;
}

// Sans achat : aucune lueur, aucun fruit désigné, même avec un fruit mûr.
{
  const x = snap(etat(false));
  assert.equal(x.harvestLight.lit, false);
  assert.deepEqual(x.harvestLightFruits, []);
}
// Avec achat et fruit mûr : menu allumé et le fruit est désigné.
{
  const x = snap(etat(true));
  assert.equal(x.harvestLight.lit, true);
  assert.deepEqual(x.harvestLightFruits, ["gold"]);
}
// Fruit en croissance (2 niveaux sur 3) : contour éteint, mais ses fruits mûrs zooment (liste = fruits ayant au moins le niveau 1).
{
  const s = etat(true);
  s.systems.yggdrasil.data.fruits.gold.growthHours = 2;
  const x = snap(s);
  assert.equal(x.harvestLight.lit, false);
  assert.deepEqual(x.harvestLightFruits, ["gold"]);
  s.systems.yggdrasil.data.fruits.gold.growthHours = 0.9;
  assert.deepEqual(snap(s).harvestLightFruits, [], "moins d'1 h : aucun fruit mûr, rien ne bouge");
}
// Fruit mangé (inactif, croissance remise à 0) : plus rien.
{
  const s = etat(true);
  const f = s.systems.yggdrasil.data.fruits.gold;
  f.active = false; f.growthHours = 0;
  const x = snap(s);
  assert.equal(x.harvestLight.lit, false);
  assert.deepEqual(x.harvestLightFruits, []);
}
// Deux fruits : le menu reste allumé tant qu'il en reste un prêt, puis s'éteint.
{
  const s = etat(true);
  const f2 = s.systems.yggdrasil.data.fruits.powerAlpha;
  f2.tier = 2; f2.active = true; f2.growthHours = 2; f2.firstHarvestThisRun = false;
  let x = snap(s);
  assert.equal(x.harvestLight.lit, true);
  s.systems.yggdrasil.data.fruits.gold.active = false;
  x = snap(s);
  assert.equal(x.harvestLight.lit, true, "powerAlpha est complet (2/2) : le contour reste allumé");
  s.systems.yggdrasil.data.fruits.powerAlpha.growthHours = 1;
  x = snap(s);
  assert.equal(x.harvestLight.lit, false, "plus aucun fruit complet : contour éteint");
  assert.deepEqual(x.harvestLightFruits, ["powerAlpha"], "mais le fruit a le niveau 1 : zoom des fruits mûrs");
}

// Client : bouton de menu (même mécanisme que le Trou sans fond : vert + lueur pulsante .soreal-idle-nav-dispo-v1), uniquement via le drapeau serveur.
{
  const ui = lireUiComplet();
  assert.ok(/m\.id==='yggdrasil'&&yggExtraNav&&yggExtraNav\.harvestLight&&yggExtraNav\.harvestLight\.lit\s*\?' soreal-idle-nav-money-green-v1 soreal-idle-nav-dispo-v1'/.test(ui), "menu Yggdrasil : même lueur que le Money Pit");
}
// Icônes du bouton (Norman, 2026-12-20) : dès qu'un fruit a au moins le niveau 1 ; le contour ne clignote que pour un fruit complètement poussé.
{
  const s0 = etat(true);
  const f0 = s0.systems.yggdrasil.data.fruits.gold;
  f0.growthHours = 0.5;
  let h = snap(s0).harvestLight;
  assert.equal(h.started, false, "moins d'1 h : rien");
  f0.growthHours = 1;
  h = snap(s0).harvestLight;
  assert.equal(h.started, true, "niveau 1 atteint : les icônes s'illuminent");
  assert.equal(h.lit, false, "mais le contour ne clignote pas (3 niveaux, 1 poussé)");
  f0.growthHours = 3;
  h = snap(s0).harvestLight;
  assert.equal(h.started && h.lit, true, "complètement poussé : le contour clignote aussi");
  assert.equal(snap(etat(false)).harvestLight.started, false, "sans l'achat : jamais");
}
{
  const ui = lireUiComplet();
  assert.ok(ui.includes("harvestLight.started||yggExtraNav.harvestLight.lit)?' soreal-idle-nav-ygg-icones-v1'"), "menu : classe des icônes via le drapeau serveur");
  const css = readFileSync("cloudflare/public/soreal-idle-menus-boutons-v1.css", "utf8");
  assert.ok(css.includes('[data-menu-id-v1="yggdrasil"].soreal-idle-nav-ygg-icones-v1 .soreal-idle-nav-deco-v1 .nb-g'), "css des icônes allumées");
}
// Page : le zoom avant-arrière ne touche que les fruits mûrs (.ygg-mur) ; plus d'éclat ni de lueur (Norman, 2026-12-20).
const src = readFileSync("cloudflare/public/modules/yggdrasil-elfes-v1.js", "utf8");
assert.ok(!src.includes("yggEclatAlerte") && !src.includes(".ygg-alerte .ygg-vitre::after"), "plus d'éclat qui parcourt la vitre");
assert.ok(src.includes(".ygg-carte.ygg-alerte .ygg-vitre.ygg-decor .ygg-fruit.ygg-mur{animation:yggFruitAlerte 1.6s ease-in-out infinite;will-change:scale,opacity}"), "zoom seulement sur .ygg-mur (fruit mûr)");
assert.ok(!/ygg-alerte[^']*\.ygg-fruit\{/.test(src) && !/ygg-alerte[^']*\.ygg-fruit:not/.test(src), "jamais sur tout fruit");
assert.ok(src.includes("@keyframes yggFruitAlerte{0%,100%{scale:1;opacity:.8}50%{scale:1.1;opacity:1}}") && !src.includes("yggFruitAlerte{0%,100%{filter"), "boucle parfaite, scale/opacity seulement");
assert.ok(src.includes("(c.alerte?' ygg-alerte':'')") && src.includes("d.brille&&d.brille[id]&&v.active&&v.tier>0"), "carte désignée par le serveur seulement");
console.log("idle-yggdrasil-alerte-fruit-v1: OK");

/* Norman (2026-12-22) : le bouton s'allume sans attendre un redessin de la page : la mise à jour périodique du menu pose les mêmes classes que le dessin. */
{
  const ui = lireUiComplet();
  const source = /function actualiserRecolteYggNavIdleV1_\([\s\S]*?\r?\n      \}/.exec(ui)[0];
  const poser = new Function(source + ";return actualiserRecolteYggNavIdleV1_;")();
  const classes = new Set();
  const bouton = { classList: { toggle: (c, oui) => (oui ? classes.add(c) : classes.delete(c)) } };
  const j = (lit, started) => ({ systemes: { yggExtra: { harvestLight: { lit, started } } } });
  poser(bouton, j(true, true));
  assert.deepEqual([...classes].sort(), ["soreal-idle-nav-dispo-v1", "soreal-idle-nav-money-green-v1", "soreal-idle-nav-ygg-icones-v1"]);
  poser(bouton, j(false, true));
  assert.deepEqual([...classes], ["soreal-idle-nav-ygg-icones-v1"], "fruit qui pousse : icônes allumées, pas de clignotement");
  poser(bouton, j(false, false));
  assert.equal(classes.size, 0, "après la récolte, tout s'éteint");
  assert.match(ui, /==='yggdrasil'\)actualiserRecolteYggNavIdleV1_\(b,/, "appelée par la mise à jour périodique du menu");
}
