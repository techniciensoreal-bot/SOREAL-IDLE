import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { idleStatsBreakdownV1 } from "../src/idle-stats-breakdown-v1.js";

/*
 * Norman (2026-12-08) : détail des niveaux d'OS Wandoos par source comme le jeu (ButtonShower::showWandoosLevels, build 1260).
 * Seules les sources qui ont donné un niveau apparaissent, sans leur maximum ; l'écran Wandoos 98 ne change pas.
 */
const etat = normalizeIdleNguState({}, { bosses: 60 }, 1_000_000);
etat.systems.wandoos.unlocked = true;
const section = () => idleStatsBreakdownV1(etat).panneaux.wandoos.sections.find((s) => s.niveaux);

assert.equal(section(), undefined, "aucun niveau : aucune section");
etat.systems.wandoos.data.osLevels = { moneyPit: 3, consumed98: 12, consumedXl: 0 };
assert.deepEqual(section().niveaux, [{ l: "Wandoos 98", v: 12 }, { l: "Trou sans fond", v: 3 }]);
assert.equal(section().total.v, 15);
assert.ok(!JSON.stringify(section()).includes("/100"));
assert.ok(readFileSync("cloudflare/public/modules/stats-detail-v1.js", "utf8").includes("if(s.niveaux)"));
console.log("idle-wandoos-niveaux-os-v1: OK");
