import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Compteur « x/69 » du bouton Move 69 : voulu par Norman (2026-12-08), écart assumé avec le jeu. */
const ui = readFileSync(new URL("../public/modules/ui-aventure-1-v1.js", import.meta.url), "utf8");
assert.equal(ui.split("'/69'").length - 1, 2, "compteur au dessin du bouton et à sa mise à jour");
console.log("idle-move69-bouton-compteur-v1: OK");
