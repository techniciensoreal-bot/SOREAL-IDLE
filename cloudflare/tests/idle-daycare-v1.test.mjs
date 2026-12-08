import assert from "node:assert/strict";
import {
  IDLE_DAYCARE_BASE_HOURS_BY_WIKI_ID_V1,
  IDLE_DAYCARE_MAX_SLOTS_V1,
  idleDaycareBaseHoursV1,
  idleDaycareFactorsV1,
  normalizeIdleDaycareDataV1,
  advanceIdleDaycareV1
} from "../src/idle-daycare-v1.js";
import { IDLE_ADVENTURE_WIKI_ITEM_IDS_V1 } from "../src/idle-adventure-v47.js";
import { perkBonusesV1, idlePerkByIdV1 } from "../src/idle-perks-v1.js";

/*
 * Item Daycare -- valeurs verrouillées sur le miroir local du wiki NGU
 * (pages « Item Daycare », « Challenges », « Perk Points », « Experience »,
 * et la ligne « Daycare: » de chaque page objet).
 */
const near = (a, b, msg, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${msg} (obtenu ${a}, attendu ${b})`);

// --- Table des heures de base (pages objets) ---
{
  const t = IDLE_DAYCARE_BASE_HOURS_BY_WIKI_ID_V1;
  assert.equal(Object.keys(t).length, 437, "321 taux du wiki + 87 lus dans le jeu + 7 de la chaîne de l Exilé + 6 de la fabrication de GLOP + 5 de la chaîne de la Bête + la Death Note de la Marraine (audit 2026-11-16, level0 @2343560 ; 288 = 48 h, 2026-11-20) + les 10 objets de quête 278 à 287 (48 h, 2026-12-08).");
  assert.equal(t[288], 48, "The Death Note : un niveau toutes les 48 h (daycareRate[288] = 172 800 s).");
  assert.equal(t[248], 48, "A Bag of Trash : un niveau toutes les 48 h.");
  assert.equal(t[77], 1, "Tutorial Cube : 1 h.");
  assert.equal(t[53], 1, "Forest Pendant : 1 h.");
  assert.equal(t[76], 24, "Ascended Forest Pendant : 24 h.");
  assert.equal(t[94], 36, "Ascended Ascended Forest Pendant : 36 h.");
  assert.equal(t[142], 48, "Ascended Ascended Ascended Pendant : 48 h.");
  assert.equal(t[118], 12, "Stapler : 12 h.");
  assert.equal(t[119], 8, "My Red Heart : 8 h.");
  assert.equal(t[446], 24, "Creepy Doll : 24 h (table du jeu, le wiki ne le publiait pas).");
  assert.equal(idleDaycareBaseHoursV1({ wikiItemId: 999999 }), null);
  const ids = Object.values(IDLE_ADVENTURE_WIKI_ITEM_IDS_V1);
  /* +13 le 2026-09-23 : 10 cœurs, Wandoos XL, Triple Flubber, Heroic Sigil (A Still-Beating Heart : pas de ligne "Daycare"). */
  /* +1 le 2026-09-24 : A Giant Seed (Id 92, « one level every 24.0 hours ») devient un objet du dépôt. */
  /* +4 le 2026-09-24 : Ascended x8 / x9 Pendant (216 h / 278 h), GRAND DEMON LOOTZIFER (216 h), LootzL...OOt (278 h), obtenus par ascension. */
  /* +2 le 2026-11-16 : Blue Eyes Ultimate Chestplate (342 : 168 h) et GLOP (372 : 24 h) deviennent des objets du dépôt (leur taux était déjà dans la table du jeu). */
  assert.equal(ids.filter((id) => t[id] != null).length, ids.length, "tous les objets du dépôt ont un taux (wiki + table du jeu).");
  assert.deepEqual([t[430], t[504], t[431], t[505]], [216, 1000000 / 3600, 216, 1000000 / 3600]);
  assert.equal(t[386], 72, "The Key : 72 h (jeu).");
  assert.equal(t[92], 24, "A Giant Seed : 24 h.");
}

// --- Slots (page Item Daycare : 6 au total) ---
{
  assert.equal(IDLE_DAYCARE_MAX_SLOTS_V1, 6);
  assert.equal(idleDaycareFactorsV1({}).slots, 0);
  assert.equal(idleDaycareFactorsV1({ expShopSlots: 3 }).slots, 3, "3 achats EXP.");
  assert.equal(idleDaycareFactorsV1({ blindNormal: 9 }).slots, 0, "Blind Normal : slot à la complétion finale seulement.");
  assert.equal(idleDaycareFactorsV1({ blindNormal: 10 }).slots, 1, "Blind Normal 10e complétion.");
  assert.equal(idleDaycareFactorsV1({ trollEvil: 2 }).slots, 0);
  assert.equal(idleDaycareFactorsV1({ trollEvil: 3 }).slots, 1, "Troll Evil 3e complétion.");
  assert.equal(idleDaycareFactorsV1({ expShopSlots: 3, blindNormal: 10, trollEvil: 7, perkSlots: 1 }).slots, 6);
  const p86 = idlePerkByIdV1(86);
  assert.ok(p86 && p86.cost === 50000 && p86.cap === 1, "Perk 86 « Daycare Slot! c: » : 50 000 PP, 1 niveau.");
  assert.equal(perkBonusesV1({ 86: 1 }).daycareSlotBonus, 1);
}

// --- Réductions de temps (rétroactives) ---
{
  near(idleDaycareFactorsV1({ blindNormal: 1 }).timeFactor, 0.94, "Blind Normal 1re complétion : -5 % -1 %");
  near(idleDaycareFactorsV1({ blindNormal: 10 }).timeFactor, 0.85, "Blind Normal x10 : x85 %");
  const bless = perkBonusesV1({ 27: 5, 28: 5 });
  near(bless.daycareTimeMultiplier, 0.95 * 0.95, "Blessing I et II : x95 % chacune");
  near(perkBonusesV1({ 27: 5 }).daycareTimeMultiplier, 0.95, "Blessing I seule");
  assert.equal(bless.daycareGrowthMultiplier, 1, "Les Blessings ne sont pas une hausse de vitesse.");
  near(idleDaycareFactorsV1({ selloutSpeedBoost: true }).timeFactor, 0.9, "Daycare Speed Boost : x90 %");
}

// --- Hausses de vitesse (non rétroactives) ---
{
  near(idleDaycareFactorsV1({ gearDaycareSpeedPct: 104 }).speedMultiplier, 2.04, "Équipement : +20 % x4 + 24 % = x204 %");
  near(idleDaycareFactorsV1({ perkSpeedMultiplier: perkBonusesV1({ 94: 55 }).daycareGrowthMultiplier }).speedMultiplier, 1.05, "Fibonacci 55 : x105 %");
  near(idleDaycareFactorsV1({ wishLevel: 10 }).speedMultiplier, 1.10, "Souhait 27 : x110 %");
  near(idleDaycareFactorsV1({ blindEvil: 10 }).speedMultiplier, 1.20, "Blind Evil : x120 %");
  near(idleDaycareFactorsV1({ blindSadistic: 10 }).speedMultiplier, 1.10, "Blind Sadistic : x110 %");
  // Page Item Daycare : « overall time per level can be reduced to ... = 22.20% » (sans diggers/hacks/cartes).
  const f = idleDaycareFactorsV1({
    blindNormal: 10, perkTimeMultiplier: 0.95 * 0.95, selloutSpeedBoost: true,
    gearDaycareSpeedPct: 104, perkSpeedMultiplier: 1.05, wishLevel: 10, blindEvil: 10, blindSadistic: 10
  });
  assert.equal((f.timeFactor / f.speedMultiplier * 100).toFixed(2), "22.20");
}

// --- Exemple du wiki : base 8 h, 15 jours -> 45 niveaux ; 50 avec le Daycare Speed Boost ---
{
  const run = (factors) => {
    const data = normalizeIdleDaycareDataV1({ slots: [{ item: { id: "x", definitionId: "redHeart", wikiItemId: 119, level: 0 }, levelAtEntry: 0, hours: 0 }] });
    advanceIdleDaycareV1(data, 15 * 24 * 3600, factors);
    return data.slots[0].item.level;
  };
  assert.equal(run(idleDaycareFactorsV1({})), 45);
  assert.equal(run(idleDaycareFactorsV1({ selloutSpeedBoost: true })), 50);
}

// --- Rétroactivité des réductions de temps, pas des hausses de vitesse ; plafond 100 ---
{
  const data = normalizeIdleDaycareDataV1({ slots: [{ item: { id: "x", definitionId: "redHeart", wikiItemId: 119, level: 0 }, levelAtEntry: 0, hours: 0 }] });
  advanceIdleDaycareV1(data, 36 * 3600, idleDaycareFactorsV1({}));
  assert.equal(data.slots[0].item.level, 4, "36 h / 8 h = 4 niveaux");
  advanceIdleDaycareV1(data, 0, idleDaycareFactorsV1({ selloutSpeedBoost: true }));
  assert.equal(data.slots[0].item.level, 5, "Réduction achetée après coup : 36 / 7,2 = 5 niveaux (rétroactif).");
  advanceIdleDaycareV1(data, 8 * 3600, idleDaycareFactorsV1({ wishLevel: 10 }));
  near(data.slots[0].hours, 36 + 8 * 1.1, "La vitesse ne s'applique qu'au temps écoulé pendant qu'elle est active.");
  advanceIdleDaycareV1(data, 10000 * 3600, idleDaycareFactorsV1({}));
  assert.equal(data.slots[0].item.level, 100, "Le niveau s'arrête à 100.");
  near(data.slots[0].hours, 800, "Le temps n'est plus compté au-delà du niveau 100.");
}

console.log("idle-daycare-v1 ok");
