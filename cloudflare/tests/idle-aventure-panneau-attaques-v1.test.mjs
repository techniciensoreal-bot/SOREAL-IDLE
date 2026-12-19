import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/*
 * Panneau des attaques de l'Aventure (Norman, 2026-12-18).
 *  1. Neuvième exception à la règle n°2 : UNE case vide (sans texte, nom, icône ni cadenas) pour la prochaine attaque, seulement tant qu'une attaque reste à obtenir.
 *  2. Walderp : l'attaque annoncée (consigne 3 à 6 du jeu) reçoit la classe `walderp-ordre`, verte, qu'il dise « Walderp dit » ou non.
 *  3. Feuille propre : aucun !important, aucune animation, reduced-motion.
 */
const js = readFileSync("cloudflare/public/modules/ui-aventure-1-v1.js", "utf8");
const css = readFileSync("cloudflare/public/soreal-idle-aventure-panneau-v1.css", "utf8");
const html = readFileSync("cloudflare/public/index.html", "utf8");

assert.ok(js.includes(`'<div class="aventure-emplacement-v2" aria-hidden="true"></div>'`), "case vide : une div aria-hidden sans enfant");
assert.match(js, /MANUAL_ATTACKS_V3\.some\(function\(def\)\{return !competenceAdventureDisponibleIdleV4_\(def,'attack',a\);\}\)/, "seulement tant qu'une attaque reste verrouillée");
assert.equal(js.split("aventure-emplacement-v2").length - 1, 1, "une seule génération de la case vide");

assert.match(js, /\{3:'regular',4:'strong',5:'piercing',6:'ultimate'\}\[eTitan\.consigne\]/, "consignes 3 à 6 = Attaque, Forte, Perçante, Ultime");
assert.match(js, /String\(eTitan\.id\)==='t5'&&eTitan\.boucle/, "seulement pour Walderp et sa boucle en cours");
assert.match(js, /classList\.toggle\('walderp-ordre',Boolean\(ordreWalderp\)&&id===ordreWalderp\)/, "la classe suit l'ordre à chaque rafraîchissement (et se retire seule)");
assert.match(css, /walderp-ordre:disabled \.soreal-idle-adventure-skill-label-v3\{opacity:1/, "vert lisible même pendant le temps de recharge");
assert.match(css, /#7dffa0|#25883f/, "vert");

assert.ok(!/!important/.test(css), "aucun !important");
assert.ok((css.match(/@keyframes\s+([\w-]+)/g) || []).every((k) => /av-fx-/.test(k)), "seules animations : les effets d'attaque av-fx-* (Norman, 2026-12-19)");
assert.ok((css.match(/animation\s*:\s*([\w-]+)/g) || []).every((k) => /av-fx-|none/.test(k)), "aucune autre animation");
assert.match(css, /prefers-reduced-motion:reduce/, "reduced-motion");
assert.ok(html.includes("/soreal-idle-aventure-panneau-v1.css?v="), "feuille chargée");
console.log("idle-aventure-panneau-attaques-v1 : ok");
