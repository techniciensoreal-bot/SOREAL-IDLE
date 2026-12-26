import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { SET_ITEM_SPECIALS_V1 } from "../src/idle-adventure-set-specials-v1.js";

/*
 * Wandoos (Norman, 2026-12-26) : une copie utilisée alors que l'OS de sa source est déjà au niveau 100 est REFUSÉE (« niveau maximum ») et reste dans le sac (le jeu d'origine, lui, la détruit).
 */
const ctx = { bosses: 100 };
const T0 = 1_000_000;
const agir = (s, p) => applyIdleNguAction(s, p, ctx, T0);
let s = normalizeIdleNguState({}, ctx, T0);
s.adventure.unlockFlags.wandoos = true; s = normalizeIdleNguState(s, ctx, T0);
s.systems.wandoos.data.osLevels = Object.assign({ moneyPit: 0, consumedXl: 0 }, s.systems.wandoos.data.osLevels, { consumed98: 100 });
s = agir(s, { action: "adventure", adventure: { action: "addItem", definitionId: "wandoos98", level: 7 } }).state;
const copie = s.adventure.inventory.find((x) => x.definitionId === "wandoos98");
assert.ok(copie, "copie présente");
assert.throws(() => agir(s, { action: "consumeWandoosCopy", itemId: copie.id }), /OS_NIVEAU_MAX/, "usage refusé");
assert.equal(s.systems.wandoos.data.osLevels.consumed98, 100, "niveau d'OS inchangé");
assert.ok(s.adventure.inventory.some((x) => x.id === copie.id), "la copie reste dans le sac");

// A Battle Corgi : vitesse NGU 600 / 600 / 1200 (rapport des points de la fiche, gear-optimizer).
const spec = SET_ITEM_SPECIALS_V1["western:corgi"];
assert.ok(spec, "corgi présent"); assert.deepEqual(spec.find((x) => x[0] === "nguSpeedPct"), ["nguSpeedPct", 600, 600, 1200]);
console.log("idle-wandoos-copie-detruite-v1 : OK");
