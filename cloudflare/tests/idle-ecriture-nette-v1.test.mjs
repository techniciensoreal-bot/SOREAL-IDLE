import assert from "node:assert/strict";
import fs from "node:fs";
/* Norman (2026-12-19) : « corrige l'intégralité des problèmes d'ombrage sur les écritures » : pas de contour ni d'ombre noire sous un texte sombre, pas de contour sur le très petit texte. */
const css = fs.readFileSync("cloudflare/public/soreal-idle-ecriture-nette-v1.css", "utf8");
const html = fs.readFileSync("cloudflare/public/index.html", "utf8");
assert.ok(/soreal-idle-ecriture-nette-v1\.css\?v=\d+/.test(html), "feuille chargée");
assert.ok(html.indexOf("soreal-idle-ecriture-nette-v1.css") > html.indexOf("soreal-idle-itopod.css"), "chargée après le style BD");
for (const c of [".ygg-btn", ".lp-btn", ".soreal-idle-at-max-v1", ".soreal-idle-at-boutons-v1 button", ".nk-txt", ".col-bouton", ".pk-prix"]) assert.ok(css.includes(c), "texte sombre couvert : " + c);
assert.ok(css.includes("small") && css.includes("-webkit-text-stroke:0"), "petit texte sans contour");
const itopod = fs.readFileSync("cloudflare/public/soreal-idle-itopod.css", "utf8");
assert.ok(itopod.includes(":not([data-bu-max]):not([onclick*=\"'cap',1)\"])"), "les boutons Max sortent du style BD");
console.log("idle-ecriture-nette-v1: OK");
