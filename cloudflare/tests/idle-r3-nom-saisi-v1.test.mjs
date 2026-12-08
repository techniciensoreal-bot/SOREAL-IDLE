import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, advanceIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/* IL 2846 (parseRes3NameInput) et 2674 (Rebirth::engage) : nom saisi, lettres et espaces seulement, remplacé au Rebirth par le tirage s'il est coché. */
const ctx = { bosses: 300 };
const act = (s, p) => applyIdleNguAction(s, p, ctx, 2_000_000).state;
const snap = (s) => idleNguSnapshot(s, ctx, 2_000_000);

const neuf = normalizeIdleNguState({}, ctx, 1_000_000);
assert.throws(() => act(neuf, { action: "setR3Nom", name: "Banane" }), /SYSTEME_VERROUILLE/);
assert.equal(snap(neuf).r3NomSaisissable, undefined, "rien avant de posséder la ressource");

let s = normalizeIdleNguState({ difficulty: "difficile" }, ctx, 1_000_000);
s.systems.hacks.unlocked = true;
s.resources.r3.cap = 1e6;
assert.equal(snap(s).r3NomSaisissable, true);
s = act(s, { action: "setR3Nom", name: "  Jus de pomme 2000 é<b> " });
assert.equal(s.r3Nom.nom, "Jus de pomme  b");
assert.equal(snap(normalizeIdleNguState(s, ctx, 2_000_000)).r3Nom, "Jus de pomme  b", "conservé à la relecture");
s = act(s, { action: "setR3Nom", name: "123" });
assert.equal(snap(s).r3Nom, "", "saisie vide : nom par défaut");

s = act(s, { action: "setR3Nom", name: "Compote" });
s.selloutShop = { ...(s.selloutShop || {}), purchases: { resource3NameRandomizer: 1 } };
s = act(s, { action: "setR3NomAleatoire", enabled: false });
assert.equal(s.r3Nom.nom, "Compote", "décocher le tirage garde le nom saisi");
s = act(s, { action: "setR3NomAleatoire", enabled: true });
s = act(s, { action: "setR3Nom", name: "Compote" });
s = advanceIdleNguState(s, 5, ctx, 2_005_000);
assert.equal(s.r3Nom.nom, "Compote", "le nom saisi tient jusqu'au Rebirth");
s.runStartedAt = 3_000_000;
s = advanceIdleNguState(s, 5, ctx, 3_005_000);
assert.notEqual(s.r3Nom.nom, "Compote", "au Rebirth, le tirage coché reprend la main");
assert.equal(s.r3Nom.perso, undefined);
console.log("idle-r3-nom-saisi-v1 : OK");
