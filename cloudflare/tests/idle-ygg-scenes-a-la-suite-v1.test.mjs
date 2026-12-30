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
