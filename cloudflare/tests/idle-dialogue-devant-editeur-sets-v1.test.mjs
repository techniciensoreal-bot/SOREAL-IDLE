import assert from "node:assert/strict";
import fs from "node:fs";
/* Norman (2026-12-18) : la confirmation « Enregistrer » apparaissait DERRIÈRE la fenêtre des sets d'équipement. */
const css = fs.readFileSync("cloudflare/public/soreal-idle-inv-configs-v1.css", "utf8");
const dlg = fs.readFileSync("cloudflare/public/modules/dialogue-site-v1.js", "utf8");
const voile = Number(css.match(/\.ic-voile\{[^}]*z-index:(\d+)/)[1]);
const fond = Number(dlg.match(/\.dlg-fond\{[^}]*z-index:(\d+)/)[1]);
assert.ok(fond > voile, `dialogue (${fond}) doit passer devant l'éditeur de sets (${voile})`);
console.log("OK");
