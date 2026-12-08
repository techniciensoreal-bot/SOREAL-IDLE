import assert from "node:assert/strict";
import { normalizeIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";
import { applyIdleAdventureActionV47, createIdleAdventureStateV47 } from "../src/idle-adventure-v47.js";
import { lireModulesUi, extraireFonction } from "./_ui-sources.mjs";

/*
 * Panneau « Equipment Bonuses » (jeu, build 1260 : EquipmentDisplay::updateDisplay 3379) : objets portés SEULS (3602 / 3603), PV = Power x 3 (3596), Regen = Toughness x 0,03 (3597),
 * Special Bonuses = specBonus (3607). Ni stats du personnage, ni Cube, ni sets : avant, il affichait les totaux d'Aventure.
 */
const ui = lireModulesUi();
const rendre = new Function("idleNombre_", "formatGrandNombreIdleV70_", "IDLE_SPECIAL_BONUS_TYPES_V1_", "return (" + extraireFonction(ui, "rendreBonusEquipementAdventureIdleV1_").trim() + ")")(
  (v) => Number(v) || 0,
  (v, d) => String(Math.round(v * 10 ** (d || 1)) / 10 ** (d || 1)),
  [["dropChancePct", "Drop Chance"], ["energyPowerPct", "Energy Power"]]
);

/* Totaux d'Aventure volontairement différents des objets : seuls les objets doivent paraître */
const html = rendre({ stats: { power: 999, toughness: 888, hp: 777, regen: 66, objetsPower: 20, objetsToughness: 10, specials: { dropChancePct: 55 }, specialsByType: { energyPowerPct: 3 } } });
for (const attendu of ["Puissance</span><b>+20<", "Endurance</span><b>+10<", "PV Max</span><b>+60<", "Regen PV/s</span><b>+0.3<", "Energy Power</span><b>+3%", "Attack</span><b>20%", "Defense</span><b>10%"]) assert.ok(html.includes(attendu), attendu);
for (const interdit of ["999", "888", "777", "Drop Chance"]) assert.ok(!html.includes(interdit), interdit);
assert.ok(rendre({ stats: { power: 10, toughness: 10 } }).includes("Équipe un objet"), "rien de porté : aucune stat du personnage");

/* La réponse envoyée à la page porte bien ces champs, et le Cube n'y entre pas */
const etat = normalizeIdleNguState(null, { bosses: 301 }, 0);
let r = applyIdleAdventureActionV47(createIdleAdventureStateV47(), { action: "addItem", definitionId: "ascendedForestPendant", level: 0 }, { bosses: 301 }, 1);
const o = r.state.inventory.find((x) => x.definitionId === "ascendedForestPendant");
o.power = 7; o.toughness = 5;
r = applyIdleAdventureActionV47(r.state, { action: "equip", id: o.id, slot: "accessory" }, { bosses: 301 }, 1);
etat.adventure = r.state;
etat.adventure.cube.unlocked = true; etat.adventure.cube.power = 500; etat.adventure.cube.toughness = 500;
const stats = idleNguSnapshot(etat, { bosses: 301 }, 1).adventure.stats;
assert.equal(stats.objetsPower, 7);
assert.equal(stats.objetsToughness, 5);
assert.ok(stats.specialsByType, "specialsByType transmis");
console.log("idle-panneau-bonus-equipement-v1: OK");
