import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyIdleInventoryAutoActionV1, normalizeIdleInventoryAutoV1 } from "../src/idle-inventory-auto-v1.js";

/*
 * Norman (2026-12-08) : vider tous les filtres d'objets d'un coup, avec confirmation (AllItemListController::startClearFilter / clearFilter, build 1260).
 * Les cases par type ne bougent pas.
 */
const etat = () => ({
  inventory: [],
  itemList: {},
  inventoryAuto: normalizeIdleInventoryAutoV1({ lootFilter: { types: { head: true } }, lootItems: { a: true, b: true } })
});
assert.throws(() => applyIdleInventoryAutoActionV1({ adventure: etat() }, { mode: "lootFilterClear" }, {}), /FILTRE_AMELIORE_VERROUILLE/);
const s = { adventure: etat() };
const r = applyIdleInventoryAutoActionV1(s, { mode: "lootFilterClear" }, { lootFilterImproved: true });
assert.equal((r.result || r).retires, 2);
assert.deepEqual(s.adventure.inventoryAuto.lootItems, {});
assert.deepEqual(s.adventure.inventoryAuto.lootFilter.types, { head: true });

const client = readFileSync("cloudflare/public/modules/inventory-auto-v1.js", "utf8");
assert.ok(client.includes("confirmer('Vider tous tes filtres d’objets ?'"));
assert.ok(client.includes("ecrireFiltre_([]);\n      action('lootFilterClear'") || client.includes("ecrireFiltre_([]);\r\n      action('lootFilterClear'"));
console.log("idle-vider-filtres-v1: OK");
