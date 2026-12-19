import assert from "node:assert/strict";
import fs from "node:fs";
/* Norman (2026-12-19) : « refais la page aventure pour que tout soit parfaitement intégré » : le menu Aventure prend la matière du panneau des attaques (cuir, bronze, parchemin) partout. */
const css = fs.readFileSync("cloudflare/public/soreal-idle-aventure-integration-v1.css", "utf8");
const html = fs.readFileSync("cloudflare/public/index.html", "utf8");
assert.ok(/soreal-idle-aventure-integration-v1\.css\?v=\d+/.test(html), "feuille chargée");
assert.ok(css.includes("--i-a:#7a5430") && css.includes('[data-menu="aventure"]'), "couleur de menu de l'Aventure en cuir et bronze, limitée à ce menu");
assert.ok(!/animation|@keyframes/.test(css), "rien ne bouge en boucle (règle n°3)");
assert.ok(!/important/.test(css), "aucune surcharge forcée");
const fl = fs.readFileSync("cloudflare/public/modules/journal-fleches-v1.js", "utf8");
assert.ok(fl.includes("ro.observe(parent);ro.observe(document.body)"), "les flèches du journal suivent le déplacement du journal");
console.log("idle-aventure-integration-v1: OK");
const tel = fs.readFileSync("cloudflare/public/soreal-idle-aventure-tel-v1.css", "utf8");
assert.ok(/soreal-idle-aventure-tel-v1\.css\?v=\d+/.test(html), "feuille téléphone chargée");
assert.ok(tel.includes("@media(max-width:700px)") && tel.includes("display:contents"), "téléphone : scène dissoute, ennemi + attaques + journal sur un écran");
assert.ok(!/animation|@keyframes|content:/.test(tel), "aucune animation ni texte ajouté");
console.log("idle-aventure-integration-v1 (téléphone): OK");
