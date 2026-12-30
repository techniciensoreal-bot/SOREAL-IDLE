/* Norman (2026-12-30) : les fruits se mangent d'un coup, les scènes jouent à la suite en centrant l'arbre en cours, le joueur reprend la main quand il veut ; plus de fruit zoomé à l'écran. */
import fs from "node:fs";
import assert from "node:assert/strict";
const lire = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const y = lire("cloudflare/public/modules/yggdrasil-elfes-v1.js");
assert.ok(!/zoomFruit_|ygg-zoom-v1/.test(y), "aucun fruit zoomé à l'écran");
assert.ok(!y.includes("i*350"), "manger tous : les actions partent sans attendre les animations");
assert.ok(y.includes("['wheel','touchmove','pointerdown','keydown']"), "le moindre geste du joueur arrête le suivi");
assert.ok(y.includes("if(!page||!page.offsetParent){finSuite_();return;}"), "menu quitté : tout est abandonné");
assert.ok(y.includes("if(etat.attenteAnim&&etat.attenteAnim[id])return null;"), "la porte ne se referme qu'après la scène de l'arbre");
assert.ok(y.includes("window.scrollBy({top:ecart_(c),behavior:'smooth'})"), "l'arbre en cours est centré");
assert.ok(lire("cloudflare/public/modules/meta-progression-v130.js").includes("window.__attenteActionsMetaIdleV1__="), "envoi groupé sans déborder la file d'actions");
console.log("idle-ygg-scenes-a-la-suite-v1 : OK");

/* Une image de la page a elle aussi un « x » (sa position) : elle doit être LUE, pas prise pour des données (arbres vidés, fruit perdu dans le coin). */
{
  const source=fs.readFileSync(new URL('../public/modules/ygg-scenes-v1.js',import.meta.url),'utf8');
  const debut=source.indexOf('  function lire_(imgs){'),fin=source.indexOf('  function arbre_(',debut);
  const lire=new Function(source.slice(debut,fin)+'return lire_;')();
  const style={getPropertyValue:(c)=>({'--ygg-x':'60%','--ygg-y':'21%','--ygg-k':'1','--ygg-r':'0deg','--ygg-s':'1'})[c]||''};
  const image={x:18,y:300,style,classList:{contains:()=>true}};
  const lu=lire([image])[0];
  assert.equal(lu.x,360);assert.equal(lu.y,126);assert.equal(lu.mur,true);
  const donnees=[{x:360,y:126,k:1,r:0,s:1,mur:true}];
  assert.equal(lire(donnees),donnees);
}
