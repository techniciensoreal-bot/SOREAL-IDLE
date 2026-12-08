import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-12-08) : confirmations avant dépense comme le jeu (ConfirmationBox::displayBox, build 1260). AP, puits et abandon de quête : toujours ;
 * EXP et atouts : réglages activés par défaut, désactivables. Fenêtre du site, jamais confirm().
 */
const stockage = new Map();
const demandes = [];
let reponse = true;
const REG = {
  idleEtat: {
    systemes: {
      selloutShop: { catalog: [{ id: "extraInventorySpace", name: "Extra Inventory Space", effect: "Adds a slot.", nextCost: 10000, lot: { nombre: 10, cost: 100000 } }] },
      expShop: [{ id: "autoMerge", name: "Auto Merge", nextCost: 100 }, { id: "yggGold", name: "Fruit d’or", yggFruit: "gold", nextCost: 500 }],
      resourcePurchases: { energy: { power: { cost: 150, gain: 0.5 }, cap: { cost: 10, gain: 100 } } },
      perkDefinitions: [{ id: 3, name: "Newbie Perk", cost: 5 }],
      quirkDefinitions: [{ id: 1, name: "Quirk", cost: 2 }]
    }
  }
};
const contexte = {
  localStorage: { getItem: (k) => (stockage.has(k) ? stockage.get(k) : null), setItem: (k, v) => stockage.set(k, String(v)) },
  __SOREAL_IDLE_REG__: REG,
  __SOREAL_IDLE_META_HOST_V130__: { formatGrandNombreIdleV70_: (v) => String(v) },
  __SOREAL_IDLE_DIALOGUE_V1__: { confirmer: (texte, opt) => { demandes.push({ texte, ...opt }); return Promise.resolve(reponse); } },
  WeakSet
};
contexte.window = contexte;
const source = readFileSync("cloudflare/public/modules/confirmations-depense-v1.js", "utf8");
vm.runInNewContext(source, contexte);
const api = contexte.__SOREAL_IDLE_CONFIRMATIONS_V1__;
const texte = (p) => api.question(p)?.texte;

assert.equal(texte({ action: "sellShopBuy", itemId: "extraInventorySpace" }), "Acheter « Extra Inventory Space » pour 10000 AP ?\nAdds a slot.");
assert.equal(texte({ action: "sellShopBuy", itemId: "extraInventorySpace", quantity: 10 }), "Acheter 10 × « Extra Inventory Space » pour 100000 AP ?");
assert.match(texte({ action: "usePotion", itemId: "extraInventorySpace" }), /^Utiliser « Extra Inventory Space » \?/);
assert.match(texte({ action: "moneyPit" }), /or durement gagné/);
assert.equal(api.question({ action: "questSkip" }).danger, true);
assert.equal(texte({ action: "buyExpShop", item: "autoMerge" }), "Acheter « Auto Merge » pour 100 EXP ?");
assert.equal(texte({ action: "buyExpShop", item: "yggGold" }), "Acheter l’activation automatique « Fruit d’or » pour 500 EXP ?");
assert.equal(texte({ action: "buyResource", resource: "energy", stat: "power", quantity: 10 }), "Acheter +5 · Puissance (Énergie) pour 1500 EXP ?");
assert.equal(texte({ action: "buyResourceCustomAll", resource: "energy", quantities: { power: 2, cap: 3 } }), "Acheter Puissance, Plafond (Énergie) pour 330 EXP ?");
assert.equal(texte({ action: "buyPerk", perkId: 3 }), "Monter l’atout « Newbie Perk » pour 5 PP ?");
assert.match(texte({ action: "buyQuirkMax", quirkId: 1 }), /tous les QP possibles/);
for (const action of ["allocate", "questStart", "upgradeYggFruit", "questComplete"]) assert.equal(api.question({ action }), null, action);

/* Réglages : activés par défaut ; désactivés, les achats partent sans fenêtre. AP, puits et quête n'ont pas de réglage. */
assert.equal(api.active("exp"), true);
api.definir("exp", false);
api.definir("atouts", false);
for (const action of ["buyExpShop", "buyResource", "buyResourceCustomAll", "buyNewbieOffer", "richJerks", "buyPerk", "buyPerkMax", "buyQuirk", "buyQuirkMax"]) assert.equal(api.question({ action }), null, action);
for (const action of ["sellShopBuy", "usePotion", "moneyPit", "questSkip"]) assert.ok(api.question({ action }), action);
assert.equal(stockage.get("soreal_idle_confirmation_exp_v1"), "0");

/* retenir : « oui » envoie une seule fois la même action ; « non » n'envoie rien. */
const envois = [];
const envoyer = (p) => { if (!api.retenir(p, envoyer)) envois.push(p.action); };
envoyer({ action: "moneyPit" });
await Promise.resolve();
assert.deepEqual(envois, ["moneyPit"]);
reponse = false;
envoyer({ action: "questSkip" });
await Promise.resolve();
assert.deepEqual(envois, ["moneyPit"]);
envoyer({ action: "allocate" });
assert.deepEqual(envois, ["moneyPit", "allocate"]);
assert.equal(demandes.length, 2);
assert.ok(!/[^.]\bconfirm\(/.test(source));

const meta = readFileSync("cloudflare/public/modules/meta-progression-v130.js", "utf8");
assert.ok(meta.includes("__SOREAL_IDLE_CONFIRMATIONS_V1__.retenir(payload,actionMetaIdleV130_)"));
assert.ok(readFileSync("cloudflare/public/modules/valise-v1.js", "utf8").includes("c.retenir(p,avaler)"));
assert.ok(readFileSync("cloudflare/public/index.html", "utf8").includes("/modules/confirmations-depense-v1.js?v="));
console.log("idle-confirmations-depense-v1: OK");
