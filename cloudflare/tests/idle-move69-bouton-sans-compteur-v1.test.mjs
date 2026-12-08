import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Bouton de la technique spéciale : comme le jeu (Move69::Update, méthode 608), aucun compteur d'usages ni total affiché (règle n°2). */
const ui = readFileSync(new URL("../public/modules/ui-aventure-1-v1.js", import.meta.url), "utf8");
assert.ok(!ui.includes("'/69'") && !ui.includes("+uses+'/69"), "aucun « x/69 » sur le bouton");
console.log("idle-move69-bouton-sans-compteur-v1: OK");
