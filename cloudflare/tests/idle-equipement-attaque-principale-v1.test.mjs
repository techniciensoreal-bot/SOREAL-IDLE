/*
 * Attaque et Défense PRINCIPALES : seuls les objets portés comptent (relu dans le jeu, build 1260, 2026-12-08 : totalAttack 2133 -> 1 + attackBonus/100 ;
 * attackBonus 3602 / defenseBonus 3603 : arme, armures, seconde arme x facteur, accessoires ; ni Infinity Cube ni stats permanentes de set) et chaque objet est arrondi
 * à l'entier inférieur (3604 / 3605). Le mode Aventure garde Cube et sets.
 */
import assert from "node:assert/strict";
import { idleNguBonuses, normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { idleAdventureEquipmentStatsV47, idleEquipementEffectifV1, normalizeIdleAdventureStateV47 } from "../src/idle-adventure-v47.js";

const neuf = () => {
  const st = normalizeIdleNguState({}, {}, Date.now());
  st.adventure = normalizeIdleAdventureStateV47(st.adventure || {});
  return st;
};
const arme = (power, toughness) => ({ id: "a1", kind: "equipment", slot: "weapon", name: "Arme", power, toughness });

const nu = neuf();
const base = idleNguBonuses(nu);

const s = neuf();
s.adventure.inventory = [arme(10.7, 4.9)];
s.adventure.equipment = { ...(s.adventure.equipment || {}), weapon: "a1", accessories: [] };
s.adventure.cube = { ...(s.adventure.cube || {}), power: 500, toughness: 300 };
const st = idleAdventureEquipmentStatsV47(s.adventure);
assert.equal(st.objetsPower, 10, "arrondi inférieur par objet (Power)");
assert.equal(st.objetsToughness, 4, "arrondi inférieur par objet (Toughness)");
assert.ok(st.cubePowerContribution > 0 && st.power > st.objetsPower, "le mode Aventure garde le Cube");
assert.ok(Math.abs(st.power - st.objetsPower - st.cubePowerContribution - Number(st.setRewards.adventurePower || 0)) < 1e-9);

const b = idleNguBonuses(s);
assert.ok(Math.abs(b.attackMultiplier / base.attackMultiplier - 1.10) < 1e-9, "Attaque principale : +10 % (objet seul, sans le Cube)");
assert.ok(Math.abs(b.defenseMultiplier / base.defenseMultiplier - 1.04) < 1e-9, "Défense principale : +4 %");
assert.equal(b.facteursStats.equipement.power, 10);
assert.equal(b.facteursStats.equipement.toughness, 4);
assert.ok(b.adventurePowerFlat > 10, "le plat d'Aventure comprend toujours le Cube");

/* Cube seul, rien de porté : aucun effet sur l'Attaque principale. */
const c = neuf();
c.adventure.cube = { ...(c.adventure.cube || {}), power: 1000, toughness: 1000 };
assert.ok(Math.abs(idleNguBonuses(c).attackMultiplier - base.attackMultiplier) < 1e-9, "Cube seul : Attaque principale inchangée");
assert.ok(idleAdventureEquipmentStatsV47(c.adventure).power > 0, "Cube seul : Power d'Aventure comptée");

/* Défi sans équipement : rien de porté. */
s.challenge = { ...(s.challenge || {}), active: "noEquipment" };
const d = idleEquipementEffectifV1(s);
assert.equal(d.objetsPower, 0);
assert.equal(d.objetsToughness, 0);

console.log("idle-equipement-attaque-principale-v1 : OK");
