import assert from "node:assert/strict";
import fs from "node:fs";
/* Norman (2026-12-19) : toutes les places achetées sont dessinées (même vides) ; retirer un objet ne déplace pas les autres ; l'objet reste visible à travers le liquide. */
const js = fs.readFileSync("cloudflare/public/modules/daycare-page-v1.js", "utf8");
assert.ok(js.includes("function rangsStables(objets,total)") && js.includes("soreal_idle_garderie_rangs_v1"), "place de chaque objet retenue (clé liée au compte)");
assert.ok(js.includes("for(let k=0;k<total;k+=1)") && js.includes("bocalVide(pose,k)"), "une case par place achetée, pleine ou vide");
assert.ok(!js.includes("cases.push(bocalVide(poses[k]"), "plus de bocaux vides collés à la suite des objets");
assert.ok(/\.gd-objet\{[^}]*z-index:3\}/.test(js), "l'objet est au-dessus du liquide (z-index 2)");
assert.ok(/\.gd-liq\{[^}]*z-index:2/.test(js), "liquide sous l'objet");
const p = fs.readFileSync("cloudflare/public/soreal-idle-aventure-panneau-v1.css", "utf8");
assert.ok(/skill-icon-v3\{width:min\(100%,92px\);[^}]*aspect-ratio/.test(p) && !/skill-icon-v3 img\{[^}]*mask-image/.test(p), "icônes d'attaque rectangulaires, pleine largeur de case, sans masque rond");
console.log("idle-garderie-places-stables-v1: OK");
