import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { idleStatsBreakdownV1 } from "../src/idle-stats-breakdown-v1.js";

/*
 * Norman (2026-12-08) : page « Divers » comme MiscStatsDisplay::updateMiscStats (build 1260) : plus haut boss vaincu et PP total gagné.
 * Aucun total possible n'est donné (règle n°2) et une ligne à zéro n'apparaît pas.
 */
const contexte = { bosses: 12 };
let etat = normalizeIdleNguState({}, contexte, 1_000_000);
const lignes = (s) => Object.fromEntries((idleStatsBreakdownV1(s).panneaux.divers?.divers || []).map((l) => [l.l, l.v]));

const l = lignes(etat);
assert.equal(l["Plus haut boss vaincu"], 12);
assert.equal(l["PP total gagné"], undefined);

etat.systems.tower.data.lifetimePp = 7;
assert.equal(lignes(etat)["PP total gagné"], 7);
for (const nom of Object.keys(lignes(etat))) assert.ok(!/\//.test(nom), nom);
console.log("idle-stats-diverses-v1: OK");
