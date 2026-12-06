import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-12-06) : « le jeu me dit que j'ai assez de stats pour battre UUG en Idle mais il me tue en quelques secondes ». Les stats Idle / Auto-kill d'UUG supposent l'Anneau d'Apathie au niveau 100 : la carte ne dit plus « Prêt » sans lui. */
const src = readFileSync("cloudflare/public/modules/titans-v1.js", "utf8");
assert.ok(/var anneauManque=Boolean\(t\.flag&&moi&&!moi\.flags\[t\.flag\]&&nom!=='Manuel'\)/.test(src), "drapeau du titan exigé pour Idle et Auto-kill, pas pour Manuel");
assert.ok(src.indexOf("else if(okP&&okT&&anneauManque)") < src.indexOf("else if(okP&&okT)verdict"), "l'avertissement passe avant « Prêt »");
const dico = JSON.parse(readFileSync("cloudflare/public/modules/traduction-anglais-dict-v1.json", "utf8"));
assert.ok(dico["⚠️ Stats atteintes, mais sans l’Anneau d’Apathie au niveau 100, ce Titan devient invincible et sa puissance double à chaque coup"], "traduction anglaise");
console.log("idle-titan-uug-anneau-verdict-v1: OK");
