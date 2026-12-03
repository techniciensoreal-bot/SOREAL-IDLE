import assert from "node:assert/strict";
import { lireUiComplet, extraireFonction } from "./_ui-sources.mjs";

/*
 * Norman (2026-12-03) : « quand je change de zone d'aventure, je récupère toute ma vie ». Dans le jeu (ZoneSelector::changeZone, build 1260), changer de zone
 * ne touche pas aux PV du joueur : seule la régénération les remonte.
 */
const ui = lireUiComplet();
const source = extraireFonction(ui, "selectionnerZoneAdventureIdleV47_");
function jouer(fight, cible) {
  const etat = { adventureRestPv: 1000 };
  const a = { selectedZone: "mega", fight };
  let memo = null;
  const f = new globalThis.Function(
    "idleEtat", "aventureMetaIdleV47_", "idleNombre_", "memoriserRestPvIdleV1_", "patchZoneAdventureSansReflowIdleV1_", "pousserEtatVersRuntimePartageIdleV1_", "envoyerChoixZoneFiableIdleV1_",
    "let idleZoneCibleEnAttenteV1='',idleZoneEssaisV1=0;\n" + source + "\nreturn selectionnerZoneAdventureIdleV47_;"
  )(etat, () => a, (v) => Number(v) || 0, (v) => { memo = v; }, () => {}, () => {}, () => {});
  f(cible);
  return { pv: etat.adventureRestPv, memo, fight: a.fight };
}

const interrompu = jouer({ active: true, zone: "mega", playerHp: 120 }, "beardverse");
assert.equal(interrompu.fight.active, false, "le combat est abandonné");
assert.equal(interrompu.pv, 120, "les PV restent ceux du combat abandonné");
assert.equal(interrompu.memo, 120, "et sont mémorisés pour la synchro suivante");
assert.equal(jouer({ active: true, zone: "mega", playerHp: 40 }, "safe").pv, 40, "pareil en revenant en Zone sûre");
assert.equal(jouer({ active: false, zone: "" }, "safe").pv, 1000, "hors combat : les PV de repos ne changent pas");

const tick = extraireFonction(ui, "progresserZoneFightLocalIdleV1_");
const apresRepos = tick.slice(tick.indexOf("annulerRespawnAdventureIdleV165_();\n") + 1);
assert.ok(/adventureRestPv=Math\.max\(0,idleNombre_\(fight\.playerHp\)\)/.test(apresRepos), "pendant le combat, les PV de repos suivent les PV du combat (titan, quête, synchro)");
console.log("idle-zone-change-sans-soin-v1: OK");
