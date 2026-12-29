import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/*
 * Norman (2026-10-27) : « les portes d'Yggdrasil font des rollback à l'ouverture » et « en revenant dans Yggdrasil, des fruits max rétrécissent jusqu'à redevenir un tas de terre (spoil) ».
 * Porte : une réponse en retard annonçant le fruit inactif refermait la porte pendant son ouverture ; pendant l'animation d'ouverture on ne referme plus.
 * Fruits : plus jamais d'animation de rétrécissement (4 s) : une pousse plus petite, ou un autre fruit sur la même carte, prend sa taille d'un coup (data-ygg-snap).
 */
const src = readFileSync("cloudflare/public/modules/yggdrasil-elfes-v1.js", "utf8");
const porte = src.slice(src.indexOf("function porteDe_(id,actif){"), src.indexOf("var vit=reglages_().porte;"));
assert.ok(porte.includes("if(etat.ouvre&&etat.ouvre[id]&&Date.now()-etat.ouvre[id]<dureeOuverture_(id)*reglages_().porte)return {id:id,ouvre:true,referme:false};"), "pas de fermeture pendant l'ouverture");
assert.ok(porte.indexOf("return {id:id,ouvre:true,referme:false};") < porte.indexOf("F[id]=Date.now()"), "la garde passe avant le déclenchement de la fermeture");
assert.ok(src.includes(".ygg-vitre[data-ygg-snap] .ygg-img{transition:none;}"), "transition coupée pour le rendu concerné");
assert.ok(src.includes("return Boolean(o)&&(o.id!==id||s<o.s-0.0005||f<o.f-0.0005);"), "recul de la pousse ou autre fruit sur la carte = prise de taille immédiate");
assert.ok(src.includes("snap:decor&&snap_(pos,id,0,v.tier>0?heuresPousse_(v):0)") && src.includes("'data-ygg-snap':c.snap?'1':undefined"), "l'attribut est posé sur la vitre");
assert.ok(src.includes("map(function(v,i){return carteVm_(d,v,i);})"), "la position de la carte est transmise");
console.log("idle-ygg-porte-sans-retour-fruit-sans-recul-v1: OK");

// Norman (2026-10-28) : « mini à-coups avant-arrière pendant l'ouverture » : une image clé intermédiaire à 25 % relançait la courbe d'accélération à chaque segment (arrêt puis reprise) ; deux images clés seulement, couches dédiées
{
  const { readFileSync: lire } = await import("node:fs");
  const ygg = lire("cloudflare/public/modules/yggdrasil-elfes-v1.js", "utf8");
  assert.ok(ygg.includes("@keyframes yggHerse{0%{transform:translateY(0)}8%{transform:translateY(1.2%)}14%{transform:translateY(-.8%)}22%{transform:translateY(-2.5%)}100%{transform:translateY(-102%)}}"), "herse : un seul mouvement (tressaut puis montée), une seule courbe d'accélération");
  assert.ok(ygg.includes("cubic-bezier(.45,.02,.2,1) both;}") && ygg.includes("cubic-bezier(.45,.02,.2,1) both reverse;}"), "ouverture, et fermeture à l'envers avec la même courbe");
  assert.ok(ygg.includes(".ygg-porte.ouvre .ygg-porte-g,.ygg-porte.ouvre .ygg-porte-d") && ygg.includes("will-change:transform"), "volets sur leur propre couche");
  console.log("idle-ygg-porte (courbe unique): OK");
}
