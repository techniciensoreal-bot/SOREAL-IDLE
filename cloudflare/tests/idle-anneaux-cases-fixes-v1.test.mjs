import assert from "node:assert/strict";
import { createIdleAdventureStateV47, applyIdleAdventureActionV47 } from "../src/idle-adventure-v47.js";

/*
 * Norman (2026-12-18) : « je veux pouvoir réorganiser mes anneaux, switcher 2 anneaux pour changer leurs places ; quand je retire un anneau, les autres ne doivent pas bouger de case ».
 * equipment.accessoireCases = la disposition (une case par emplacement, id ou "").
 */
const ctx = { bosses: 100 };
const def = ["uug:ringUtility", "uug:ringMagic", "uug:ringEnergy", "uug:ringMight"];
let r = { state: createIdleAdventureStateV47() };
r.state.bonusSlots = Object.assign({}, r.state.bonusSlots, { accessory: 2 });   // 4 emplacements
const ids = [];
for (const d of def) {
  r = applyIdleAdventureActionV47(r.state, { action: "addItem", definitionId: d, level: 0 }, ctx, 1);
  const it = r.state.inventory.filter((i) => i.definitionId === d).pop();
  if (it) ids.push(it.id);
}
assert.ok(ids.length >= 3, "au moins trois anneaux de test : " + ids.length);
const [A, B, C] = ids;
/* La disposition n'est gardée que si elle diffère de l'ordre naturel (sinon l'état reste identique à avant) : sans elle, la liste portée fait foi. */
const cases = () => { const e = r.state.equipment; const c = (e.accessoireCases || e.accessories).slice(); while (c.length < 4) c.push(""); return c; };
const agir = (a) => { r = applyIdleAdventureActionV47(r.state, a, ctx, 1); };

agir({ action: "equip", id: A, slot: "accessory" });
agir({ action: "equip", id: B, slot: "accessory" });
agir({ action: "equip", id: C, slot: "accessory" });
assert.deepEqual(cases().slice(0, 3), [A, B, C], "les anneaux prennent les cases dans l'ordre");
assert.equal(r.state.equipment.accessoireCases, undefined, "ordre naturel : aucun champ de plus dans l'état");

// Retirer le premier : les autres ne bougent PAS de case.
agir({ action: "unequip", id: A });
assert.deepEqual(cases().slice(0, 3), ["", B, C], "retirer A laisse sa case vide, B et C restent en place");
assert.ok(!r.state.equipment.accessories.includes(A));

// Un nouvel anneau reprend la première case vide.
agir({ action: "equip", id: A, slot: "accessory" });
assert.deepEqual(cases().slice(0, 3), [A, B, C], "A revient dans la case laissée vide");

// Échanger deux anneaux (glisser B sur la case de C).
agir({ action: "equip", id: B, slot: "accessory", caseIndex: 2 });
assert.deepEqual(cases().slice(0, 3), [A, C, B], "B et C ont échangé leurs places");

// Déplacer vers une case vide (la 4e).
agir({ action: "equip", id: A, slot: "accessory", caseIndex: 3 });
assert.deepEqual(cases(), ["", C, B, A], "A est déplacé dans la case vide, rien d'autre ne bouge");
assert.equal(r.state.equipment.accessories.length, 3, "toujours trois anneaux portés");

// Une case hors limites ne casse rien.
agir({ action: "equip", id: A, slot: "accessory", caseIndex: 99 });
assert.deepEqual(cases(), ["", C, B, A]);
console.log("idle-anneaux-cases-fixes-v1: OK");
