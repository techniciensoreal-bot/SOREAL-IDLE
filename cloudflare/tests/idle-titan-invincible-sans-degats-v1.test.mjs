import assert from "node:assert/strict";
import fs from "node:fs";

/* Titan invincible (2026-12-08) : multiplicateur 0 = aucun dégât ; il était remplacé par 1 (coup entier). */
const source = fs.readFileSync("cloudflare/public/modules/ui-aventure-1-v1.js", "utf8");
const debut = source.indexOf("function degatsJoueurAdventureIdleV2_(power");
const fin = source.indexOf("function degatsEnnemiAdventureIdleV2_", debut);
assert.ok(debut > 0 && fin > debut);
const degats = new Function("idleNombre_", "REG", source.slice(debut, fin) + "return degatsJoueurAdventureIdleV2_;")((v) => (Number.isFinite(Number(v)) ? Number(v) : 0), {});
assert.equal(degats(1000, 100, 0, 1), 0, "invincible : rien");
assert.equal(degats(1000, 100, 1, 1), 950, "coup ordinaire inchangé");
assert.equal(degats(1000, 100, undefined, 1), 950, "sans multiplicateur : 1");
console.log("idle-titan-invincible-sans-degats-v1: OK");
