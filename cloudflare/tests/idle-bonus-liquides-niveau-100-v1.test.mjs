import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman, 2026-12-22 : un liquide au niveau 100 affiche son bonus sur l'objet et l'annonce une fois, au passage. */
const src = readFileSync(new URL("../public/modules/competence-debloquee-v1.js", import.meta.url), "utf8");
const ouverts = [];
const element = () => ({ setAttribute() {}, addEventListener() {}, set innerHTML(v) { ouverts.push(v); } });
const window = {};
const document = { getElementById: () => null, createElement: element, head: { appendChild() {} }, body: { appendChild() {} } };
new Function("window", "document", src)(window, document);
const c = window.__SOREAL_IDLE_COMPETENCE_V1__;

assert.equal(c.surveiller({ unlockFlags: { purpleLiquidMaxed: true } }), false, "bonus déjà acquis au chargement : pas de message");
assert.equal(c.surveiller({ unlockFlags: { purpleLiquidMaxed: true } }), false);
assert.equal(c.surveiller(null), false);
assert.equal(c.surveiller({ unlockFlags: { purpleLiquidMaxed: true, redLiquidMaxed: true } }), true);
assert.match(ouverts.join(""), /Niveau 100 atteint[\s\S]*0,8 s/);
assert.equal(c.surveiller({ unlockFlags: { purpleLiquidMaxed: true, redLiquidMaxed: true } }), false, "une seule fois");

assert.match(c.ligneFiche("mysteriousRedLiquid", false), /Bonus au niveau 100/);
assert.match(c.ligneFiche("mysteriousPurpleLiquid", true), /Bonus actif/);
assert.equal(c.ligneFiche("mysteriousGreyLiquid", true), "");
console.log("OK bonus des liquides au niveau 100");
