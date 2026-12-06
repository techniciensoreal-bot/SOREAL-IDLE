import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-12-06) : « dans la barre des menus barbes, les icônes ne s'illuminent pas quand le menu barbes travaille ». Une barbe active (barre pleine) pousse sans énergie ni magie placées : le bouton du menu doit porter « travail-v1 ». */
const src = readFileSync("cloudflare/public/modules/ui-menus-v1.js", "utf8");
const i = src.indexOf("function idleMenuAlimenteV1_(id,j){");
const corps = src.slice(i, src.indexOf("function idleMenuTravailleV1_", i));
const fab = new Function("REG", "idleNombre_", "IDLE_MENUS_ETATS_V1", "IDLE_MENUS_ALIMENTABLES_V1", "menusAnimesAchetesIdleV1_", "idleMenuEtatAnimeIdleV1_", corps + "\nreturn idleMenuAlimenteV1_;");
const alim = fab({ IDLE_SYSTEME_PAR_MENU_V1: { beards: "beards" } }, (v) => Number(v) || 0, {}, { beards: 1 }, () => true, () => false);
const etat = (tracks, allocation = { energy: 0, magic: 0, r3: 0 }) => ({ menusAnimes: true, systemes: { systems: [{ id: "beards", tracks, state: { allocation, data: {} } }] } });
assert.equal(alim("beards", etat([{ active: true, info: { pleine: true } }])), true, "une barbe active qui pousse allume le menu");
assert.equal(alim("beards", etat([{ active: true }])), true, "barbe active sans info : allumé");
assert.equal(alim("beards", etat([{ active: true, info: { pleine: false } }])), false, "barbe active en pause (barre pas pleine) : éteint");
assert.equal(alim("beards", etat([{ active: false, info: { pleine: true } }])), false, "aucune barbe active : éteint");
assert.equal(alim("beards", etat([], { energy: 5 })), true, "énergie placée : allumé comme avant");
console.log("idle-menu-barbes-travaille-v1: OK");
