import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-12-06) : « j'ai les statistiques mais il n'est pas auto kill ». L'Auto-kill d'UUG exige aussi 14 000 de Régénération (le moteur la vérifie) : la carte doit la comparer, et ne plus dire « Prêt » sans elle. L'Anneau d'Apathie n'est PAS exigé une fois UUG vaincu (aucun avertissement sur l'anneau). */
const src = readFileSync("cloudflare/public/modules/titans-v1.js", "utf8");
assert.ok(src.includes("ajouter('Auto-kill',s.autoKillP,s.autoKillT,s.autoKillR);"), "le seuil de régénération de l'Auto-kill est transmis à la carte");
assert.ok(/okR=!r\|\|\(moi&&moi\.regen>=r\)/.test(src) && src.includes("else if(okP&&okT&&okR)"), "« Prêt » exige aussi la régénération");
assert.ok(src.includes("ligneComparaison('💚','Régénération',r,"), "ligne Régénération affichée");
assert.ok(!src.includes("anneauPorte") && !src.includes("Anneau d’Apathie"), "plus d'avertissement sur l'anneau");
console.log("idle-titan-autokill-regen-carte-v1: OK");
