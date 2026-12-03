import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

/*
 * « PP gagnés au total » (Norman, 2026-12-03) : les parties d'avant le compteur sont reconstituées à partir des atouts achetés :
 * en poche + prix des atouts − PP des records d'étage − PP achetés en AP (le total du jeu ne compte que addProgress). Titans et fruit comptent désormais aussi.
 */
const racine = process.cwd();
const imp = (f) => import(pathToFileURL(racine + "/cloudflare/src/" + f).href);
const { MIGRATIONS } = await imp("idle-migrations-v1.js");
const { IDLE_PERKS_CATALOG_V1 } = await imp("idle-perks-v1.js");
const m = MIGRATIONS.find((x) => x.nom === "pp-gagnes-au-total-v60");
assert.ok(m, "la migration existe");

const [a, b] = [IDLE_PERKS_CATALOG_V1[0], IDLE_PERKS_CATALOG_V1[5]];   // 1 PP ×1 ; 1 PP par niveau
const cher = IDLE_PERKS_CATALOG_V1.find((x) => x.cost > 1 && x.cap > 1);
const etat = (extra = {}) => Object.assign({
  etatVersion: 59,
  currencies: { pp: 7 },
  systems: { perks: { data: { levels: { [a.id]: 1, [b.id]: 40, [cher.id]: 2 } } }, tower: { data: { highestFloor: 125, lifetimePp: 3 } } },
  selloutShop: { purchases: { pp25: 1 } }
}, extra);
const records = 100 / 10 + 9 * 1 + 2 + 2;                          // étages 10..90 : 1 chacun ; 100 : 10 ; 110 et 120 : 2
const attendu = 7 + 1 + 40 + 2 * cher.cost - records - 25;
const e = etat();
m.appliquer(e);
assert.equal(e.systems.tower.data.lifetimePp, Math.max(3, attendu));
assert.deepEqual([m.de, m.vers], [59, 60]);
m.appliquer(e);
assert.equal(e.systems.tower.data.lifetimePp, Math.max(3, attendu), "rejouer ne change rien");

/* jamais en dessous de ce qui était déjà compté ; une partie neuve ne reçoit pas de champ */
const deja = etat(); deja.systems.tower.data.lifetimePp = 100000;
m.appliquer(deja);
assert.equal(deja.systems.tower.data.lifetimePp, 100000);
const neuve = { etatVersion: 59, currencies: { pp: 0 }, systems: { tower: { data: {} } } };
m.appliquer(neuve);
assert.equal("lifetimePp" in neuve.systems.tower.data, false);
console.log("idle-pp-gagnes-total-v1 : OK");
