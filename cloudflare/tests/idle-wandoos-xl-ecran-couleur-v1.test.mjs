import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Wandoos XL (Norman, 2026-12-06 : « passe à l'écran de Wandoos XL ») : écran en couleur façon Windows XP (ciel et colline, fenêtre à titre bleu arrondi, jauges vertes, barre des tâches). Même HTML pour les barres ; tout l'habillage est scopé sur [data-os="xl"]. */
const src = readFileSync("cloudflare/public/modules/wandoos-retro-v1.js", "utf8").replace(/\r\n/g, "\n");
const xl = src.slice(src.indexOf("function xl_(){"), src.indexOf("var BANNIERE="));
assert.ok(xl.length > 1500, "habillage XL trouvé");
for (const sel of [".wd-ecran{background:radial-gradient", ".wd-wxp{", ".wd-titre{", ".wd-barre i{background:linear-gradient", ".wd-xp-tache{position:sticky", ".wd-xp-start{", ".wd-chargement{", ".wd-bios{"])
  assert.ok(xl.includes(sel), "règle XL : " + sel);
for (const ligne of xl.split("\n").filter((l) => /^\s+(P\+|BAS\+)?'[.\w]/.test(l)))
  assert.ok(/^\s+(P|BAS)\+/.test(ligne) || ligne.includes("html body"), "règle hors scope XL : " + ligne.trim().slice(0, 60));
/* le ciel par défaut est posé AVANT les couleurs (la touche COULEUR le remplace) */
assert.ok(src.indexOf("'.wd-poste[data-os=\"xl\"]{--wd-desk:#2f6fd0;}'") < src.indexOf("reglesCouleurs_().join('')"), "ciel par défaut avant les couleurs");
assert.ok(src.includes("if(e.os==='xl')return '<div class=\"wd-wxp\">") && src.includes("wd-xp-tache"), "fenêtre et barre des tâches réservées à XL");
assert.ok(!xl.includes("!important"), "pas de !important");
/* écrans de démarrage (Norman, 2026-12-06) : MEH et XL ont leur propre démarrage (logo agrandi, pied de page ; MEH : ciel et nuages, XL : fond noir) */
assert.ok(src.includes("wd-copy") && /os===.meh.||os===.xl.?/.test(src), "pied de page de démarrage réservé à MEH et XL");
assert.ok(src.includes("radial-gradient(ellipse 16% 7%"), "nuages du démarrage MEH");
assert.ok(xl.includes("wd-logo{font-size:2.6em;}") && xl.includes("#f5822a"), "logo XL agrandi, XL en orange");
console.log("idle-wandoos-xl-ecran-couleur-v1: OK");
