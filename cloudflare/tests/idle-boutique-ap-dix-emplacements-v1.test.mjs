/* Achat de 10 emplacements d'inventaire d'un coup (ArbitraryController 880, 881, 802, 763). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";

const ctx = { bosses: 60 };
const acheter = (s, quantity) => applyIdleNguAction(s, { action: "sellShopBuy", itemId: "extraInventorySpace", quantity }, ctx, 2_000_000);
const depart = (achetes, ap) => {
  const s = normalizeIdleNguState({}, ctx, 2_000_000);
  s.selloutShop.purchases.extraInventorySpace = achetes;
  s.currencies.ap = ap;
  return s;
};

{
  const r = acheter(depart(0, 100000), 10);
  assert.equal(r.state.selloutShop.purchases.extraInventorySpace, 10);
  assert.equal(r.state.currencies.ap, 100000 - 34500, "3000 + 3100 + ... + 3900");
}
{
  const r = acheter(depart(160, 100000), 10);
  assert.equal(r.state.selloutShop.purchases.extraInventorySpace, 166, "plafond");
  assert.equal(r.state.currencies.ap, 40000, "6 x 10 000 : seuls les emplacements restants sont payés");
}
assert.throws(() => acheter(depart(0, 34499), 10), /AP_INSUFFISANT/);
assert.throws(() => acheter(depart(166, 100000), 10), /OBJET_AU_MAXIMUM/);
assert.equal(acheter(depart(0, 100000), 7).state.selloutShop.purchases.extraInventorySpace, 1, "seul le lot de 10 du jeu existe");
const ui = readFileSync(new URL("../public/modules/ui-boutique-v1.js", import.meta.url), "utf8");
assert.ok(ui.includes("quantity:10") && ui.includes("item.lot"));
console.log("OK idle-boutique-ap-dix-emplacements-v1");
