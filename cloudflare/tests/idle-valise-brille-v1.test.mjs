import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-11-29) : « la valise doit aussi briller quand on la nettoie » : même éclat que le Coffre (modules/coffre-accident-v1.js), quelques minutes après le dernier coup d'éponge. */
const acc = readFileSync("cloudflare/public/modules/valise-accident-v1.js", "utf8");
const coffre = readFileSync("cloudflare/public/modules/coffre-accident-v1.js", "utf8");
assert.ok(acc.includes("DUREE_BRILLE_MS=4*60*1000") && coffre.includes("DUREE_BRILLE_MS=4*60*1000"), "même durée que le Coffre (4 minutes)");
assert.ok(acc.includes("if(niveau<=0){brilleJusqua=Date.now()+DUREE_BRILLE_MS;sauverBrille();majBrille();}"), "la dernière frottée fait briller la valise");
assert.ok(acc.includes("niveau=0;sauver();brilleJusqua=Date.now()+DUREE_BRILLE_MS;"), "nettoyer() (programmatique) la fait briller aussi");
assert.ok(acc.includes("niveau=NIVEAU_MAX;sauver();brilleJusqua=0;"), "un nouvel accident éteint l'éclat");
assert.ok(acc.includes("if(Date.now()>=brilleJusqua||niveau>0){if(b&&b.parentNode)b.parentNode.removeChild(b);return;}"), "l'éclat s'éteint à l'échéance, et jamais sur une valise sale");
assert.ok(acc.includes("b.setAttribute('data-morph-garder','')") && acc.includes("majFlaque();majBrille();});"), "règle n°4 : l'éclat survit au redessin (data-morph-garder + remise en place après redessin)");
assert.ok(acc.includes("soreal_idle_valise_brille_v1"), "échéance liée au compte (clé soreal_idle_)");
assert.ok(acc.includes("@keyframes vlBrille") && acc.includes("@keyframes vlEtoile") && acc.includes(".vl-brille-v1 i{animation:none;opacity:.8}"), "halo + étoiles, coupés par « réduire les animations »");
assert.ok(acc.includes("    majBrille();\n    /* accident survenu hors de vue"), "remis à jour toutes les 1,5 s");
console.log("idle-valise-brille-v1: OK");
