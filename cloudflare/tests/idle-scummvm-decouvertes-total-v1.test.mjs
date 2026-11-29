import assert from "node:assert/strict";
import fs from "node:fs";

/* Norman (2026-11-29) : « je veux aussi que découvertes indique le maximum à trouver : 4 / 350 par exemple » (septième exception à la règle n°2, AGENTS.md). */
const page = fs.readFileSync("cloudflare/public/modules/scummvm-page-v1.js", "utf8");
assert.ok(page.includes("const totalDecouvertes=Math.floor(Number(jeuCourant.ap.unitesReference));"), "le total vient du catalogue (unitesReference), jamais d'un chiffre écrit dans la page");
assert.ok(page.includes("(totalDecouvertes>=2?' / '+esc(nombreLisible(totalDecouvertes)):'')"), "« N / total » quand le catalogue donne le total");
const i = page.indexOf('<span>Découvertes :</span>');
assert.ok(i > 0 && page.slice(i, i + 260).includes("nbDecouvertes") && page.slice(i, i + 260).includes("totalDecouvertes"), "le compteur affiche le nombre découvert puis le total");
assert.ok(!page.slice(i - 200, i + 400).includes("350"), "aucun 350 écrit en dur autour du compteur");
const agents = fs.readFileSync("AGENTS.md", "utf8");
assert.ok(agents.includes("Septième exception décidée par Norman (2026-11-29)") && agents.includes("idle-scummvm-decouvertes-total-v1"), "l'exception est inscrite dans AGENTS.md");
console.log("idle-scummvm-decouvertes-total-v1: OK");
