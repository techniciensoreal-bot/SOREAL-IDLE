/*
 * Compte à rebours de l'Auto Nuke au survol de son interrupteur (jeu : ButtonShower::showAutoNukeTimer 3067, « Time Until Auto Nuke », seulement acheté et allumé ; relu 2026-12-08).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { lireUiComplet } from "./_ui-sources.mjs";

const coffre = new Map();
let reste = 42;
const fenetre = { __SOREAL_IDLE_AUTO_NUKE_RESTE_V1__: () => reste };
const localStorage = { getItem: (k) => (coffre.has(k) ? coffre.get(k) : null), setItem: (k, v) => coffre.set(k, v), removeItem: (k) => coffre.delete(k) };
vm.runInNewContext(fs.readFileSync("cloudflare/public/modules/borne-nuke-auto-v1.js", "utf8"), { window: fenetre, localStorage });
const api = fenetre.__SOREAL_IDLE_BORNE_NUKE_AUTO_V1__;
const achete = { systemes: { selloutShop: { purchases: { autoNuker: 1 } } } };
assert.equal(api.boutonHtml({}), "", "pas acheté : aucun interrupteur (anti-spoil)");
assert.ok(api.boutonHtml(achete).includes("__borneNukeAutoMinuterieV1__(this)"));

const el = { attrs: {}, classList: { toggle() {} }, setAttribute(k, v) { this.attrs[k] = v; } };
fenetre.__borneNukeAutoMinuterieV1__(el);
assert.ok(el.attrs.title.endsWith("Prochain Nuke automatique dans 42 s"), el.attrs.title);
api.basculer(el);
assert.ok(!el.attrs.title.includes("dans"), "coupé : pas de compte à rebours");
reste = null;
api.basculer(el);
assert.ok(!el.attrs.title.includes("dans"), "sans run connu : pas de compte à rebours");

assert.ok(lireUiComplet().includes("__SOREAL_IDLE_AUTO_NUKE_RESTE_V1__=function(){"), "échéance fournie par la boucle de l'Auto Nuker");
console.log("idle-auto-nuke-minuterie-v1 : OK");
