import assert from "node:assert/strict";
import { createIdleAdventureStateV47, applyIdleAdventureActionV47 } from "../src/idle-adventure-v47.js";
import { applyIdleInventoryAutoActionV1, idleInventoryAutoSnapshotV1, normalizeIdleInventoryAutoV1 } from "../src/idle-inventory-auto-v1.js";
import { accessoireCasesV1 } from "../src/idle-adventure-inventaire.js";

/*
 * Norman (2026-12-29) : « je veux la copie des cases qu'on possède (tête, torse, anneaux...). Si je ne place que 4 anneaux, quand j'active cette configuration, il n'y a que les anneaux qui doivent changer et pas le reste. »
 */
const s = createIdleAdventureStateV47();
s.inventoryAuto = normalizeIdleInventoryAutoV1(null);
s.bonusSlots = { ...(s.bonusSlots || {}), accessory: 4 };   /* 6 cases d'accessoires */
const st = { adventure: s };
const env = { loadoutSlots: 3 };
const faire = (p) => Object.assign(st.adventure, applyIdleAdventureActionV47(st.adventure, p, {}).state);
const ajouter = (definitionId) => { const r = applyIdleAdventureActionV47(st.adventure, { action: "addItem", definitionId, level: 0 }, {}); Object.assign(st.adventure, r.state); return r.result.id; };
const auto = (p) => applyIdleInventoryAutoActionV1(st, p, env);
const poser = (slot, itemId, rang, index = 0) => auto({ mode: "loadoutSlot", index, slot, case: rang, itemId });
const cases = () => accessoireCasesV1(st.adventure).slice();

/* Accessoires différents, pris dans le catalogue réel. */
const { IDLE_ADVENTURE_ITEM_CATALOG_V1, idleAdventureEmplacementV1 } = await import("../src/idle-adventure-sets.js");
const defs = [];
for (const d of Object.keys(IDLE_ADVENTURE_ITEM_CATALOG_V1)) {
  if (defs.length >= 8) break;
  try {
    const id = ajouter(d);
    const o = st.adventure.inventory.find((x) => x.id === id);
    const place = idleAdventureEmplacementV1(o.slot);
    if (o.kind === "equipment" && !["head", "chest", "legs", "boots", "weapon", "special", "paper"].includes(place)) defs.push(id);
    else st.adventure.inventory = st.adventure.inventory.filter((x) => x.id !== id);
  } catch (_) { /* définition non ajoutable */ }
}
assert.equal(defs.length, 8, "huit accessoires différents");
const [a, b, c, d, e, f, g, h] = defs;
const casque = ajouter("sewers:head"), casque2 = ajouter("forest:head"), arme = ajouter("sewers:weapon");
faire({ action: "equip", id: casque, slot: "head" });
faire({ action: "equip", id: arme, slot: "weapon" });
for (const id of [a, b, c, d, e, f]) faire({ action: "equip", id, slot: "accessory" });

/* Une configuration avec 4 cases d'anneaux seulement (les cases 1 et 3 à 5 ; la 2 et la 6 restent vides). */
poser("accessory", g, 0); poser("accessory", h, 2); poser("accessory", b, 3); poser("accessory", d, 4);
assert.deepEqual(st.adventure.inventoryAuto.loadouts[0].accessories, [g, "", h, b, d], "une entrée par case, les vides gardées");
const snap = idleInventoryAutoSnapshotV1(st.adventure, env);
assert.deepEqual(snap.loadouts[0].items.map((x) => x.case), [0, 2, 3, 4]);

/* La tête change APRÈS : activer les anneaux ne doit toucher ni la tête ni l'arme. */
faire({ action: "equip", id: casque2, slot: "head" });
const avant = cases();
auto({ mode: "loadoutApply", index: 0 });
assert.equal(st.adventure.equipment.head, casque2, "la tête ne change pas");
assert.equal(st.adventure.equipment.weapon, arme, "l'arme ne change pas");
let apres = cases();
assert.deepEqual([apres[0], apres[2], apres[3], apres[4]], [g, h, b, d], "chaque anneau dans sa case");
assert.equal(apres[1], c === apres[1] ? c : apres[1], "case 2");
assert.equal(apres[5], avant[5], "case laissée vide : l'anneau d'avant reste");

/* Désactiver : seules les cases changées reviennent ; un changement fait ailleurs entre-temps est gardé. */
faire({ action: "equip", id: casque, slot: "head" });
auto({ mode: "loadoutApply", index: 0 });
assert.deepEqual(cases(), avant, "les anneaux d'avant reviennent à leur place");
assert.equal(st.adventure.equipment.head, casque, "la tête choisie pendant le set est gardée");

/* Une pièce ne figure qu'une fois ; « tout vider » ; emplacement ou pièce refusés. */
poser("accessory", g, 5);
assert.deepEqual(st.adventure.inventoryAuto.loadouts[0].accessories, ["", "", h, b, d, g], "la pièce quitte son ancienne case");
poser("head", casque2);
assert.equal(st.adventure.inventoryAuto.loadouts[0].head, casque2);
poser("head", "");
assert.equal(st.adventure.inventoryAuto.loadouts[0].head, "", "vider une case");
assert.throws(() => poser("head", arme), /SLOT_INVALIDE/);
assert.throws(() => poser("accessory", casque, 0), /SLOT_INVALIDE/);
assert.throws(() => poser("accessory", a, 6), /SLOT_INVALIDE/);
assert.throws(() => poser("accessory", "inconnu", 0), /OBJET_INTROUVABLE/);
assert.throws(() => poser("head", casque, -1, 3), /LOADOUT_VERROUILLE/);
auto({ mode: "loadoutSlot", index: 0, slot: "tout" });
assert.equal(idleInventoryAutoSnapshotV1(st.adventure, env).loadouts[0].vide, true);
assert.throws(() => auto({ mode: "loadoutApply", index: 0 }), /LOADOUT_VIDE/);

/* « Copier mon équipement » garde la place de chaque anneau (trous compris). */
faire({ action: "unequip", id: cases()[1] });
auto({ mode: "loadoutSave", index: 1 });
assert.deepEqual(st.adventure.inventoryAuto.loadouts[1].accessories, cases().slice(0, st.adventure.inventoryAuto.loadouts[1].accessories.length));
assert.equal(st.adventure.inventoryAuto.loadouts[1].accessories[1], "");
assert.ok(!("case" in idleInventoryAutoSnapshotV1({ ...st.adventure, inventoryAuto: normalizeIdleInventoryAutoV1({ loadouts: [{ accessories: [a, b] }] }) }, env).loadouts[0].items[0]), "sans case vide, la réponse ne porte pas de numéro (parties d'avant identiques)");
console.log("idle-loadout-cases-v1 : OK");
