/* EXP : partie entière après bonus à CHAQUE gain (Character::addExp, méthodes 2221 / 2222), jamais sur le total. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import { expWithBonusV1, expAvecMultiplicateurV1 } from "../src/idle-ngu-bonus.js";
import { crediterRecompensesAventure, photoRecompensesAventure } from "../src/idle-ngu-snapshot.js";
import { gagnerExpAventureV1 } from "../src/idle-adventure-objets.js";

assert.equal(expAvecMultiplicateurV1(1, 1.9), 1, "1 EXP x 1,9 reste 1");
assert.equal(expAvecMultiplicateurV1(2, 1.9), 3);

const ctx = { bosses: 301 };
const s = normalizeIdleNguState(undefined, ctx, 1_000_000);
s.difficulty = "difficile";
s.systems.wishes.unlocked = true;
s.systems.wishes.data.tracks["61"] = { level: 180 };   /* x1,9 */
assert.equal(expWithBonusV1(s, 1), 1);

/* trois gains de 1 EXP : 3 (et non floor(5,7) = 5) */
const avant = photoRecompensesAventure(s);
const exp0 = s.currencies.experience;
for (let i = 0; i < 3; i += 1) gagnerExpAventureV1(s.adventure, 1);
crediterRecompensesAventure(s, avant);
assert.equal(s.currencies.experience - exp0, 3);
assert.equal(s.adventure.expGainsV1, undefined, "liste vidée");
/* jamais deux fois */
crediterRecompensesAventure(s, photoRecompensesAventure(s));
assert.equal(s.currencies.experience - exp0, 3);

/* un cumul ajouté sans être noté est traité comme un seul gain */
const avant2 = photoRecompensesAventure(s);
s.adventure.permanent.experience += 10;
crediterRecompensesAventure(s, avant2);
assert.equal(s.currencies.experience - exp0, 3 + 19);

/* toutes les sources d'EXP de l'Aventure passent par gagnerExpAventureV1 */
for (const f of ["idle-adventure-butin.js", "idle-adventure-combat.js", "idle-adventure-objets.js"]) {
  const code = readFileSync(new URL("../src/" + f, import.meta.url), "utf8");
  const ecritures = code.match(/permanent\.experience=N\(/g) || [];
  assert.equal(ecritures.length, f === "idle-adventure-objets.js" ? 1 : 0, f);
}
console.log("OK idle-exp-tronquee-par-gain-v1");
