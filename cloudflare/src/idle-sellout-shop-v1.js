/*
 * 4G's Sellout Shop (Norman, 2026-09-13) : "je veux exactement le même
 * shop. Je ne veux juste pas les menus qui permettent de dépenser de
 * l'argent réel."
 *
 * Catalogue vérifié directement sur ngu-idle.fandom.com/wiki/4G's_Sellout_Shop
 * le 2026-09-13 — noms, effets et prix copiés tels quels. Exclus
 * délibérément : la section "Packs" (achats en Kreds/argent réel contre
 * de l'AP/objets) et "Buying AP" (achat direct d'AP contre argent réel,
 * page Arbitrary Points) — les deux seuls mécanismes d'argent réel du
 * jeu réel, explicitement interdits par Norman. Tout le reste est fidèle.
 *
 * Portée V212 : l'EXP/PP est le seul groupe dont l'effet est réellement
 * câblé dans le moteur aujourd'hui. Les autres objets restent visibles
 * pour documenter le catalogue NGU, mais ils sont NON ACHETABLES tant que
 * leur effet n'existe pas : aucun AP ne doit pouvoir être débité pour un
 * achat sans résultat. Le serveur réapplique cette garde, même si un client
 * ancien ou modifié tente d'envoyer directement sellShopBuy.
 */

import { depenserApV1 } from "./idle-totaux-v1.js";
import { idleHeartsConsumableFactorV1 } from "./idle-hearts-v1.js";
import { idleYggPoopFactorV1 } from "./idle-yggdrasil-extra-v1.js";

import { nombreV1, entierV1 } from "./idle-outils-v1.js";   /* outils communs (identiques aux anciennes définitions locales) */
const N = nombreV1;
const I = entierV1;

function flatCost(price) {
  return () => price;
}
function tieredCost(prices) {
  return (n) => (n < prices.length ? prices[n] : prices[prices.length - 1]);
}
function linearCappedCost(base, step, cap) {
  return (n) => Math.min(cap, base + step * n);
}

export const IDLE_SELLOUT_SHOP_CATALOG_V1 = Object.freeze([
  // --- Boosts 1 (consommables, prix fixe, achats illimités) ---
  { id: "energyPotionAlpha", category: "boosts1", name: "Energy Potion α", effect: "Doubles your Energy power for 60 minutes, even if you rebirth multiple times. Stacks with Energy Potion β.", cost: flatCost(5000), max: null },
  { id: "energyPotionBeta", category: "boosts1", name: "Energy Potion β", effect: "Doubles your Energy power forever, but is lost upon rebirth. Stacks with Energy Potion α.", cost: flatCost(10000), max: null },
  { id: "energyPotionDelta", category: "boosts1", name: "Energy Potion δ", effect: "Doubles your Energy power for 1 day, even if you rebirth multiple times. Adds to the Energy Potion α timer.", cost: flatCost(100000), max: null },
  { id: "magicPotionAlpha", category: "boosts1", name: "Magic Potion α", effect: "Doubles your Magic power for 60 minutes, even if you rebirth multiple times. Stacks with Magic Potion β.", cost: flatCost(5000), max: null },
  { id: "magicPotionBeta", category: "boosts1", name: "Magic Potion β", effect: "Doubles your Magic power forever, but is lost upon rebirth. Stacks with Magic Potion α.", cost: flatCost(10000), max: null },
  { id: "magicPotionDelta", category: "boosts1", name: "Magic Potion δ", effect: "Doubles your Magic power for 1 day, even if you rebirth multiple times. Adds to the Magic Potion α timer.", cost: flatCost(100000), max: null },
  { id: "resource3PotionAlpha", category: "boosts1", name: "Resource 3 Potion α", effect: "Triples your Resource 3 power for 60 minutes, even if you rebirth multiple times. Stacks with Resource 3 Potion β.", cost: flatCost(4000), max: null },
  { id: "resource3PotionBeta", category: "boosts1", name: "Resource 3 Potion β", effect: "Doubles your Resource 3 power forever, but is lost upon rebirth. Stacks with Resource 3 Potion α.", cost: flatCost(40000), max: null },
  { id: "resource3PotionDelta", category: "boosts1", name: "Resource 3 Potion δ", effect: "Triples your Resource 3 power for 1 day, even if you rebirth multiple times. Adds to the Resource Potion α timer.", cost: flatCost(40000), max: null },
  { id: "energyBarBar", category: "boosts1", name: "Energy Bar Bar", effect: "Doubles your Energy bars for 60 minutes, even if you rebirth multiple times.", cost: flatCost(10000), max: null },
  { id: "magicBarBar", category: "boosts1", name: "Magic Bar Bar", effect: "Doubles your Magic bars for 60 minutes, even if you rebirth multiple times.", cost: flatCost(10000), max: null },
  { id: "macguffinMuffin", category: "boosts1", name: "MacGuffin Muffin", effect: "Doubles the bonus you get from MacGuffins when you rebirth for 24 hours. Applies for at least one rebirth, even if it's past 24 hours.", cost: flatCost(50000), max: null },

  // --- Boosts 2 (consommables achetés en lot) ---
  { id: "icarusFertilizer1", category: "boosts2", name: "Icarus Proudbottom's Homemade Fertilizer (x1)", effect: "50% bonus when harvesting or eating a fruit from Yggdrasil. Each pile lasts for 1 fruit.", cost: flatCost(3000), max: null, qty: 1 },
  { id: "icarusFertilizer10", category: "boosts2", name: "Icarus Proudbottom's Homemade Fertilizer (x10)", effect: "Comme ci-dessus, par lot de 10.", cost: flatCost(25000), max: null, qty: 10 },
  { id: "icarusFertilizer100", category: "boosts2", name: "Icarus Proudbottom's Homemade Fertilizer (x100)", effect: "Comme ci-dessus, par lot de 100.", cost: flatCost(225000), max: null, qty: 100 },
  { id: "littleBluePill1000", category: "boosts2", name: "Little Blue Pill (x1 000)", effect: "Doubles your PP gain from ITOPOD. Each pill lasts for one kill.", cost: flatCost(2500), max: null, qty: 1000 },
  { id: "littleBluePill10000", category: "boosts2", name: "Little Blue Pill (x10 000)", effect: "Comme ci-dessus, par lot de 10 000.", cost: flatCost(20000), max: null, qty: 10000 },
  { id: "littleBluePill100000", category: "boosts2", name: "Little Blue Pill (x100 000)", effect: "Comme ci-dessus, par lot de 100 000.", cost: flatCost(175000), max: null, qty: 100000 },
  { id: "beastButter1", category: "boosts2", name: "Beast Butter (x1)", effect: "Doubles your QP reward on your next quest.", cost: flatCost(10000), max: null, qty: 1 },
  { id: "beastButter10", category: "boosts2", name: "Beast Butter (x10)", effect: "Comme ci-dessus, par lot de 10.", cost: flatCost(90000), max: null, qty: 10 },
  { id: "beastButter100", category: "boosts2", name: "Beast Butter (x100)", effect: "Comme ci-dessus, par lot de 100.", cost: flatCost(800000), max: null, qty: 100 },
  { id: "luckyCharm", category: "boosts2", name: "Lucky Charm", effect: "Doubles your Adventure Drop Chance for 30 minutes, even if you rebirth multiple times. Stacks with other Looting effects.", cost: flatCost(5000), max: null },
  { id: "superLuckyCharm", category: "boosts2", name: "Super Lucky Charm", effect: "Doubles your Adventure Drop Chance for 12 hours, even if you rebirth multiple times. Stacks with other Looting effects.", cost: flatCost(50000), max: null },
  { id: "mayoInfuser", category: "boosts2", name: "Mayo Infuser", effect: "Doubles Mayo generation speed for 24 hours. Affects Fruit reward.", cost: flatCost(40000), max: null },
  { id: "regularBlackPens", category: "boosts2", name: "Regular Black Pens (x25)", effect: "Adds 2 tiers to the next card spawned. Cannot be turned off.", cost: flatCost(40000), max: null, qty: 25 },

  // --- Special 1 (déblocages permanents) ---
  { id: "improvedLootFilter", category: "special1", name: "Improved Loot Filter", effect: "Buy this to use the Item List as a customized loot filter! You'll be able to click items in the list to filter them individually!", cost: flatCost(100000), max: 1 },
  { id: "extraInventorySpace", category: "special1", name: "Extra Inventory Space", effect: "Adds a new inventory slot. Can be purchased multiple times, for a maximum of 166 extra slots.", cost: linearCappedCost(3000, 100, 10000), max: 166 },
  { id: "autoMergeBoostTimers", category: "special1", name: "1/2 Auto Merge and Boost Timers!", effect: "Buy this for a 50% time reduction on Auto Boost and Auto Merge!", cost: flatCost(100000), max: 1 },
  { id: "instaTrainingCap", category: "special1", name: "Insta Training Cap", effect: "This upgrade will assign 6 energy, 1 for each training, almost immediately into each rebirth.", cost: flatCost(10000), max: 1 },
  { id: "customEnergyMagicButtons", category: "special1", name: "Custom Energy/Magic % Buttons", effect: "Unlocks one set of custom % buttons for Energy and Magic inputs! These work like the other custom buttons, but they output a % of your total cap.", cost: flatCost(25000), max: 1 },
  { id: "moreCustomEnergyMagicButtons", category: "special1", name: "More Custom Energy/Magic % Buttons", effect: "Unlocks another set of custom % buttons for Energy and Magic inputs! These work like the other custom buttons, but they output a % of your total cap.", cost: flatCost(100000), max: 1 },
  { id: "yggdrasilHarvestLight", category: "special1", name: "Yggdrasil Harvest Light", effect: "Buy this to have the Yggdrasil menu light up when fruit is fully grown and ready to be eaten of harvested.", cost: flatCost(50000), max: 1 },
  { id: "dailySpinTimeBank", category: "special1", name: "7-Day Time Bank for Daily Spin!", effect: "Buy this to extend the maximum time banked by the daily spin system from 36 hours to 7 days.", cost: flatCost(100000), max: 1 },
  { id: "loadoutSlot", category: "special1", name: "Loadout Slot!", effect: "Max Purchases: 7", cost: linearCappedCost(50000, 10000, Infinity), max: 7 },
  { id: "extraBeardSlot", category: "special1", name: "An Extra Beard Slot!", effect: "An extra beard for the Beards Of Power. Max Purchases: 4 - First slot is cheaper.", cost: tieredCost([110000, 225000, 225000, 225000]), max: 4 },
  { id: "filterBoostsIntoCube", category: "special1", name: "Filter Boosts into Infinity Cube!", effect: "Buy this to have filtered boosts get merged into your Infinity Cube! However boosts applied this way will not be recycled.", cost: flatCost(15000), max: 1 },
  { id: "lazyItopodFloorShifter", category: "special1", name: "Lazy ITOPOD Floor Shifter", effect: "This will check your optimal floor in the I.T.O.P.O.D after each kill, and adjust the floor you're on automatically.", cost: flatCost(225000), max: 1 },

  // --- Special 2 ---
  { id: "extraAccessorySlot1", category: "special2", name: "Extra Accessory Slot!", effect: "Adds 1 accessory slot.", cost: flatCost(225000), max: 1 },
  { id: "daycareSpeedBoost", category: "special2", name: "Daycare Speed Boost!", effect: "Items in the Daycare will gain levels 10% faster.", cost: flatCost(125000), max: 1 },
  { id: "extraAccessorySlot2", category: "special2", name: "Another Extra Accessory Slot!", effect: "Adds 1 accessory slot (again) (again?)", cost: flatCost(225000), max: 1 },
  { id: "diggerSlots", category: "special2", name: "Digger Slots!", effect: "Adds 1 digger slot. Max Purchases: 6 - First slot is cheaper.", cost: tieredCost([110000, 225000, 225000, 225000, 225000, 225000]), max: 6 },
  { id: "macguffinSlot", category: "special2", name: "A MacGuffin Slot!", effect: "Adds 1 MacGuffin slot. Max Purchases: 11 - First 2 slots are cheaper.", cost: tieredCost([100000, 100000, 225000, 225000, 225000, 225000, 225000, 225000, 225000, 225000, 225000]), max: 11 },
  { id: "questReminder", category: "special2", name: "Quest Reminder!", effect: "This will make the Questing Menu button light up when you have a Quest ready to hand in.", cost: flatCost(50000), max: 1 },
  { id: "fasterQuesting", category: "special2", name: "Faster Questing!", effect: "Gain Major Quests 20% faster.", cost: flatCost(250000), max: 1 },
  { id: "extendedQuestBank", category: "special2", name: "Extended Quest Bank", effect: "Increase your Major Quests cap from 10 to 50.", cost: flatCost(125000), max: 1 },
  { id: "extraAccessorySlot3", category: "special2", name: "Another Extra Accessory Slot! (bis)", effect: "Adds another 1 accessory slot (again).", cost: flatCost(500000), max: 1 },
  { id: "customIdleEnergyMagicButtons", category: "special2", name: "Custom Idle Energy/Magic % Buttons!", effect: "Unlocks a set of custom % buttons for idle Energy and Magic inputs! These work like the other custom buttons, but they output a % of your total idle Energy or Magic.", cost: flatCost(125000), max: 1 },
  { id: "autoNuker", category: "special2", name: "Auto Nuker", effect: "This will automatically nuke bosses 10 seconds into each rebirth, and then every minute afterwards.", cost: flatCost(65000), max: 1 },
  { id: "extraAccessorySlot4", category: "special2", name: "Yet Another Extra Accessory Slot!", effect: "Adds 1 accessory slot (trust me, you need them all).", cost: flatCost(500000), max: 1 },

  // --- Special 3 ---
  { id: "nguCapModifier", category: "special3", name: "NGU Cap Modifier", effect: "Unlocks a setting to modify the % of cap gets input when you click the NGU cap button.", cost: flatCost(100000), max: 1 },
  { id: "daycareKittyArt", category: "special3", name: "Daycare Kitty Art!", effect: "Unlocks several new designs of the Daycare Kitty! You can click the Kitty to cycle through all of your unlocked Art.", cost: flatCost(250000), max: 1 },
  { id: "customResource3Button", category: "special3", name: "Custom Resource 3 % Button!", effect: "Unlock a custom Cap % button for Resource 3!", cost: flatCost(50000), max: 1 },
  { id: "anotherCustomResource3Button", category: "special3", name: "Another Custom Resource 3 % Button!", effect: "Unlock another custom Cap % button for Resource 3!", cost: flatCost(150000), max: 1 },
  { id: "customIdleResource3Button", category: "special3", name: "Custom Idle Resource 3 % Button!", effect: "Unlock a custom Idle % button for Resource 3!", cost: flatCost(150000), max: 1 },
  { id: "resource3NameRandomizer", category: "special3", name: "Resource 3 Name Randomizer", effect: "Unlocks a setting which will randomize the name of your Resource 3 every time you rebirth. It'll pick from a pool of over 200 names!", cost: flatCost(85000), max: 1 },
  { id: "fasterWishes", category: "special3", name: "Faster Wishes", effect: "Gain 25% faster Wishes!", cost: flatCost(250000), max: 1 },
  { id: "inventoryMergeSlots", category: "special3", name: "Inventory Merge Slots", effect: "Unlocks an extra inventory merge slot! Max purchases: 4.", cost: tieredCost([50000, 150000, 250000, 500000]), max: 4 },
  { id: "adventureLight", category: "special3", name: "Adventure Light", effect: "The Adventure button will light up when in a safe zone.", cost: flatCost(75000), max: 1 },
  { id: "adventureAdvancer", category: "special3", name: "Adventure Advancer", effect: "Advances you to the furthest normal zone you can reach at the 20s mark of a rebirth.", cost: flatCost(65000), max: 1 },
  { id: "goToQuestZoneButton", category: "special3", name: "'Go To Quest Zone' Button", effect: "Unlocks a 'Go To Quest Zone' button which will send you to whatever Adventure Zone your Quest is on.", cost: flatCost(100000), max: 1 },
  /*
   * "An Evil Accessory Slot" (page 4G's Sellout Shop, Special 3 : 500 000 AP, « I arbitrarily
   * locked buying this until you're in Evil difficulty »). Réintégré le 2026-09-24 (audit des
   * pages-guides : la difficulté Evil existe désormais). Achat possible seulement en Evil
   * (`minDifficulty`) ; une fois acheté l'emplacement sert aussi en Normal (Advanced Guide :
   * « the evil-only accessory slot from the shop, too, which is usable in normal mode »).
   * Builds : 6 slots d'accessoire viennent de cette boutique (4 en Special 2 + celui-ci + le dernier).
   */
  { id: "extraAccessorySlotEvil", category: "special3", name: "An Evil Accessory Slot", effect: "It's like a regular Accessory slot, but I arbitrarily locked buying this until you're in Evil difficulty.", cost: flatCost(500000), max: 1, minDifficulty: "difficile" },

  // --- Special 4 ---
  { id: "extraDeckSize", category: "special4", name: "Extra Deck Size!", effect: "Unlock extra Deck size with this, to hold more lovely Cards! Max purchases: 50.", cost: flatCost(25000), max: 50 },
  { id: "mayoGenerator", category: "special4", name: "Mayo Generator", effect: "Allows you to run another Mayo generator simultaneously! Also buffs your Mayo Generation speed by 2% per slot. Max purchases: 2.", cost: flatCost(250000), max: 2 },
  { id: "extraTagSlot", category: "special4", name: "Extra Tag Slot!", effect: "Unlock an extra tag Slot for Cards - ensuring you get more of the Cards that you like!", cost: flatCost(250000), max: 1 },
  { id: "extraAccessorySlot5", category: "special4", name: "Extra Accessory Slot (dernier)", effect: "This is it - the last and most sellout-y Accessory slot. There's no more for AP after this.", cost: flatCost(675000), max: 1, minDifficulty: "difficile" },

  /*
   * --- Items (Coeurs) --- "each item can be bought multiple times but their effect can only
   * be obtained once" (section Items) : achats illimités (max null), l'effet est le bonus de
   * complétion du set à un objet (niveau 100), jamais cumulé.
   */
  { id: "heartRed", category: "items", name: "My Red Heart <3", effect: "When this heart reaches 100, you will gain the full EXP bonus (10%) this heart provides without needing it equipped.", cost: flatCost(225000), max: null },
  { id: "heartYellow", category: "items", name: "My Yellow Heart <3", effect: "When this heart reaches 100, you will gain the full AP bonus (20%) this heart provides without needing it equipped.", cost: flatCost(150000), max: null },
  { id: "heartBrown", category: "items", name: "My Brown Heart <3", effect: "When this heart reaches 100, every 10th poop applied to a fruit doesn't consume poop!", cost: flatCost(225000), max: null },
  { id: "heartGreen", category: "items", name: "My Green Heart <3", effect: "When this heart reaches 100, you will earn Perk Points 20% faster in the ITOPOD.", cost: flatCost(225000), max: null },
  { id: "heartBlue", category: "items", name: "My Blue Heart <3", effect: "When this heart reaches 100, all consumables will have their effects improved by 10%.", cost: flatCost(225000), max: null },
  { id: "heartPurple", category: "items", name: "My Purple Heart <3", effect: "When this heart reaches 100, MacGuffins will drop 20% more often.", cost: flatCost(225000), max: null },
  { id: "heartOrange", category: "items", name: "My Orange Heart <3", effect: "When this heart reaches 100, Quests will earn 20% more QP.", cost: flatCost(225000), max: null },
  { id: "heartGrey", category: "items", name: "My Grey Heart <3", effect: "When this heart reaches 100, Hacks will be 25% faster.", cost: flatCost(225000), max: null },
  { id: "heartPink", category: "items", name: "My Pink Heart <3", effect: "When this heart reaches 100, you will gain a Wish Slot.", cost: flatCost(175000), max: null },
  { id: "heartRainbow", category: "items", name: "My Rainbow Heart", effect: "When this heart reaches 100, you will gain +10% Card and Mayo generation speed.", cost: flatCost(500000), max: null },

  // --- EXP / PP (câblés immédiatement : ajout direct à state.currencies) ---
  { id: "exp200", category: "expPp", name: "200 EXP!", effect: "Gives you 200 EXP to use in the EXP menu.", cost: flatCost(40000), max: null, grant: { currency: "experience", amount: 200 } },
  { id: "exp500", category: "expPp", name: "500 EXP!", effect: "Gives you 500 EXP to use in the EXP menu.", cost: flatCost(100000), max: null, grant: { currency: "experience", amount: 500 } },
  { id: "exp2000", category: "expPp", name: "2000 EXP!", effect: "Gives you 2000 EXP to use in the EXP menu.", cost: flatCost(400000), max: null, grant: { currency: "experience", amount: 2000 } },
  { id: "pp25", category: "expPp", name: "25 PP!", effect: "Gives you 25 PP to use in the I.T.O.P.O.D Perks menu.", cost: flatCost(100000), max: null, grant: { currency: "pp", amount: 25 } },
  { id: "pp100", category: "expPp", name: "100 PP!", effect: "Gives you 100 PP to use in the I.T.O.P.O.D Perks menu.", cost: flatCost(400000), max: null, grant: { currency: "pp", amount: 100 } },
  { id: "pp500", category: "expPp", name: "500 PP!", effect: "Gives you 500 PP to use in the I.T.O.P.O.D Perks menu.", cost: flatCost(2000000), max: null, grant: { currency: "pp", amount: 500 } }
]);

export function idleSelloutShopItemV1(id) {
  return IDLE_SELLOUT_SHOP_CATALOG_V1.find((x) => x.id === id) || null;
}

export function idleSelloutShopNextCostV1(item, purchased) {
  const n = Math.max(0, I(purchased, 0));
  if (item.max != null && n >= item.max) return null;
  return Math.max(0, Math.round(item.cost(n)));
}

/*
 * 2026-09-23 (audit) : seuls les objets EXP/PP avaient un effet ; le reste du shop débitait de l'AP
 * pour rien, ou était injouable. Objets maintenant câblés dans le moteur :
 *  - potions (Energy/Magic/Resource 3 alpha/beta/delta, Bar Bars) : multiplicateurs à durée
 *    (secondes restantes décomptées par le moteur) ou « jusqu'au Rebirth » (beta) ;
 *  - Lucky Charm / Super Lucky Charm : Drop Chance x2 pendant 30 min / 12 h ;
 *  - Little Blue Pill : PPP de l'ITOPOD doublés pour le nombre de kills acheté ;
 *  - slots (digger, accessoire, inventaire) ; Faster Wishes (+25 %) ; Auto Nuker (client).
 */
export const IDLE_SELLOUT_EFFECTS_V1 = Object.freeze({
  energyPotionAlpha: { timer: "energyPower", sec: 3600 },
  energyPotionBeta: { beta: "energyPower" },
  energyPotionDelta: { timer: "energyPower", sec: 86400 },
  magicPotionAlpha: { timer: "magicPower", sec: 3600 },
  magicPotionBeta: { beta: "magicPower" },
  magicPotionDelta: { timer: "magicPower", sec: 86400 },
  resource3PotionAlpha: { timer: "r3Power", sec: 3600 },
  resource3PotionBeta: { beta: "r3Power" },
  resource3PotionDelta: { timer: "r3Power", sec: 86400 },
  energyBarBar: { timer: "energyBars", sec: 3600 },
  magicBarBar: { timer: "magicBars", sec: 3600 },
  luckyCharm: { timer: "luck", sec: 1800 },
  superLuckyCharm: { timer: "luck", sec: 43200 },
  littleBluePill1000: { pills: 1000 },
  littleBluePill10000: { pills: 10000 },
  littleBluePill100000: { pills: 100000 },
  /*
   * Questing (2026-09-23, idle-questing-v1.js) : Beast Butter ("Doubles your QP reward on your
   * next quest") alimente state.selloutEffects.beastButters (lots de 1/10/100 ; "beastButter" est
   * l'id des jackpots de la roue quotidienne). Faster Questing / Extended Quest Bank / bouton
   * "Go To Quest Zone" sont lus directement dans les achats par le moteur de quêtes.
   */
  beastButter1: { butters: 1 },
  beastButter10: { butters: 10 },
  beastButter100: { butters: 100 },
  beastButter: { butters: 1 },
  /*
   * Poop (idle-yggdrasil-extra-v1.js) : lots de 1/10/100 (« 3,000 AP for 1 / 25,000 AP for 10 /
   * 225,000 AP for 100 ») versés dans state.selloutEffects.poop ; "poop" est l'id des lots de la
   * roue quotidienne (page Daily Spin).
   */
  icarusFertilizer1: { poop: 1 },
  icarusFertilizer10: { poop: 10 },
  icarusFertilizer100: { poop: 100 },
  poop: { poop: 1 },
  fasterQuesting: { passive: true },
  extendedQuestBank: { passive: true },
  goToQuestZoneButton: { passive: true },
  extraInventorySpace: { passive: true },
  extraAccessorySlot1: { passive: true },
  extraAccessorySlot2: { passive: true },
  extraAccessorySlot3: { passive: true },
  extraAccessorySlot4: { passive: true },
  extraAccessorySlot5: { passive: true },
  extraAccessorySlotEvil: { passive: true },
  diggerSlots: { passive: true },
  extraBeardSlot: { passive: true },
  fasterWishes: { passive: true },
  /* Lazy ITOPOD Floor Shifter (Norman, 2026-10-12) : lu par la progression de l'ITOPOD (idle-ngu-progression.js, towerAppliquerEtageOptimalV1) ; wiki ITOPOD, 4G's Sellout Shop, 225 000 AP. */
  lazyItopodFloorShifter: { passive: true },
  /* Adventure Advancer (Norman, 2026-10-12) : lu par advanceAdventureAdvancerV1 (idle-ngu-progression.js) ; wiki, 4G's Sellout Shop : « Advances you to the furthest normal zone you can reach at the 20s mark of a rebirth. » */
  adventureAdvancer: { passive: true },
  /* Adventure Light (Norman, 2026-10-12) : lu par le menu (soreal-idle-ui.js, classe de lueur du bouton Aventure) ; wiki, 4G's Sellout Shop : « The Adventure button will light up when in a safe zone ». */
  adventureLight: { passive: true },
  /* Insta Training Cap (Norman, 2026-10-12) : lu au Rebirth (idle-sqlite-runtime.js, renaitre) ; wiki : « This upgrade will assign 6 energy, 1 for each training, almost immediately into each rebirth. » */
  instaTrainingCap: { passive: true },
  /* Boutons de pourcentage personnalisés et NGU Cap Modifier (Norman, 2026-10-12) : lus par le menu (modules/perso-boutons-v1.js, d'après la quantité achetée dans le catalogue envoyé au joueur) ; wiki, 4G's Sellout Shop. */
  customEnergyMagicButtons: { passive: true },
  moreCustomEnergyMagicButtons: { passive: true },
  customIdleEnergyMagicButtons: { passive: true },
  customResource3Button: { passive: true },
  anotherCustomResource3Button: { passive: true },
  customIdleResource3Button: { passive: true },
  nguCapModifier: { passive: true },
  /* Resource 3 Name Randomizer (Norman, 2026-10-12) : réglage + tirage au Rebirth dans idle-ngu-progression.js (advanceR3NomV1) ; noms dans idle-r3-names-v1.js (wiki). */
  resource3NameRandomizer: { passive: true },
  autoNuker: { passive: true },
  /* 7-Day Time Bank for Daily Spin! (2026-09-24) : lu par spinDaily (idle-ngu-progression.js), plafond de banque 36 h -> 7 jours. */
  dailySpinTimeBank: { passive: true },
  /*
   * 2026-09-24 (seconde passe) : lu par idleDaycare (selloutSpeedBoost, x90 % du temps, page « Item Daycare » :
   * « ×90% from Daycare Speed Boost from 4G's Sellout Shop for 125k AP ») mais absent de cette table,
   * donc jamais achetable : l'effet câblé restait inatteignable.
   */
  daycareSpeedBoost: { passive: true },
  /* Yggdrasil Harvest Light (2026-09-24) : lue depuis purchases (idleYggHarvestLightLitV1, menu client). */
  yggdrasilHarvestLight: { passive: true },
  /*
   * Automatisation de l'inventaire (idle-inventory-auto-v1.js, lus depuis purchases) : filtre de butin
   * amélioré, minuteurs Auto Merge/Auto Boost divisés par 2, loadouts, boosts filtrés versés dans
   * l'Infinity Cube, slots d'automerge.
   */
  improvedLootFilter: { passive: true },
  autoMergeBoostTimers: { passive: true },
  loadoutSlot: { passive: true },
  filterBoostsIntoCube: { passive: true },
  inventoryMergeSlots: { passive: true },
  /*
   * MacGuffin Fragments (2026-09-23, idle-macguffins-v1.js) : slots (lus via
   * purchases.macguffinSlot) ; Muffin = minuteur 24 h + "armé" jusqu'au
   * prochain Rebirth ("Applies for at least one rebirth, even if it's past
   * 24 hours").
   */
  macguffinSlot: { passive: true },
  macguffinMuffin: { timer: "macguffinMuffin", sec: 86400, arm: "macguffinMuffin" },
  /* Cards et Mayo (idle-cards-v1.js) : deck, générateurs, tags (lus depuis purchases), Mayo Infuser 24 h, Black Pens. */
  extraDeckSize: { passive: true },
  mayoGenerator: { passive: true },
  extraTagSlot: { passive: true },
  mayoInfuser: { timer: "mayoInfuser", sec: 86400 },
  regularBlackPens: { blackPens: 25 },
  /*
   * Cœurs (idle-hearts-v1.js) : l'achat livre l'accessoire "My <X> Heart" niveau 0 dans
   * l'inventaire d'Aventure ; son bonus de set s'obtient au niveau 100 (SETS_OBJETS_V1).
   */
  heartRed: { adventureItem: "heartRed" },
  heartYellow: { adventureItem: "heartYellow" },
  heartBrown: { adventureItem: "heartBrown" },
  heartGreen: { adventureItem: "heartGreen" },
  heartBlue: { adventureItem: "heartBlue" },
  heartPurple: { adventureItem: "heartPurple" },
  heartOrange: { adventureItem: "heartOrange" },
  heartGrey: { adventureItem: "heartGrey" },
  heartPink: { adventureItem: "heartPink" },
  heartRainbow: { adventureItem: "heartRainbow" }
});

/*
 * Potions en réserve (Norman, 2026-10-23 : « je veux qu'elles soient stockées dans la valise, dans le coffre ; peu importe comment fonctionne le vrai NGU, ça ne change pas l'équilibrage »). Acheter, gagner à la roue ou en récompense de set une potion
 * la RANGE dans la valise (state.selloutEffects.stock) ; elle ne s'active que quand le joueur l'utilise (action usePotion), avec exactement le même effet qu'avant.
 */
export const IDLE_POTIONS_STOCK_V1 = Object.freeze([
  "energyPotionAlpha", "energyPotionBeta", "energyPotionDelta",
  "magicPotionAlpha", "magicPotionBeta", "magicPotionDelta",
  "resource3PotionAlpha", "resource3PotionBeta", "resource3PotionDelta",
  /* Porte-bonheur (Norman, 2026-11-01 : « j'ai reçu un Lucky Charm, il s'est activé automatiquement ; je veux pouvoir stocker les consommables, avec un bouton Utiliser ») : rangés dans la valise comme les potions, activés seulement par « Utiliser » (action usePotion), même effet qu'avant (Drop Chance x2, 30 min / 12 h). */
  "luckyCharm", "superLuckyCharm",
  /* Bar Bars, MacGuffin Muffin et Mayo Infuser (Norman, 2026-11-09 : « aucun consommable qu'on achète ne doit s'utiliser à l'achat ; les barres d'énergie fonctionnent encore comme ça ; tout ce qui est acheté en consommable doit être stocké dans la valise et utilisé quand bon nous semble ») : rangés dans la valise, activés seulement par « Utiliser » (usePotion), même effet qu'avant. */
  "energyBarBar", "magicBarBar", "macguffinMuffin", "mayoInfuser"
]);

export function createSelloutEffectsV1(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const remaining = {};
  for (const [k, v] of Object.entries(src.remaining && typeof src.remaining === "object" ? src.remaining : {})) {
    if (N(v, 0) > 0) remaining[k] = N(v, 0);
  }
  const beta = {};
  for (const [k, v] of Object.entries(src.beta && typeof src.beta === "object" ? src.beta : {})) if (v) beta[k] = true;
  const armed = {};
  for (const [k, v] of Object.entries(src.armed && typeof src.armed === "object" ? src.armed : {})) if (v) armed[k] = true;
  const stock = {};
  for (const id of IDLE_POTIONS_STOCK_V1) {
    const v = Math.max(0, I(src.stock && typeof src.stock === "object" ? src.stock[id] : 0, 0));
    if (v > 0) stock[id] = v;
  }
  return {
    remaining,
    beta,
    armed,
    stock,
    bluePills: Math.max(0, I(src.bluePills, 0)),
    /* Little Blue Pill : lu dans le jeu, build 1260, 2026-11-17 : PlayerSettings::buffedKillsOn (faux par défaut ; AdventureController::togglePill). Champ ajouté seulement quand il est actif : aucune partie existante n'est modifiée. */
    ...(src.buffedKillsOn === true ? { buffedKillsOn: true } : {}),
    beastButters: Math.max(0, I(src.beastButters, 0)),
    /* Regular Black Pens restants : +2 tiers sur chacune des prochaines cartes (idle-cards-v1.js). */
    blackPens: Math.max(0, I(src.blackPens, 0)),
    /* Poop possédées et compteur de Poop utilisées (Brown Heart (set) : chaque 10e est gratuite). */
    poop: Math.max(0, I(src.poop, 0)),
    poopUsed: Math.max(0, I(src.poopUsed, 0)),
    /* Kills ITOPOD accumulés vers la prochaine Poop garantie (perk 30, idle-yggdrasil-extra-v1.js). */
    itopodPoopKills: Math.max(0, I(src.itopodPoopKills, 0))
  };
}

/*
 * Facteur multiplicatif d'une potion : x2 (Energy/Magic) ou x3 (Resource 3) pendant le timer, x2 pour la beta.
 * Blue Heart (set) : chaque facteur actif est multiplié par 1,1 ("All consumable give 10% better effects",
 * page Cards : "Mayo Infusers: x2, or x2.2 with Blue Heart Set").
 */
export function idleSelloutPotionFactorV1(state, key) {
  const fx = state.selloutEffects || {};
  const k = idleHeartsConsumableFactorV1(state);
  const base = key === "r3Power" ? 3 : 2;
  const timed = N(fx.remaining?.[key], 0) > 0 ? base * k : 1;
  const beta = fx.beta?.[key] ? 2 * k : 1;
  return key === "luck" || key === "energyBars" || key === "magicBars" ? (N(fx.remaining?.[key], 0) > 0 ? 2 * k : 1) : timed * beta;
}

/*
 * Part MINUTÉE seule du facteur d'une potion de puissance (la bêta, « potion 2 », n'en fait pas partie).
 * lu dans le jeu, build 1260, 2026-11-17 : Character::wishOfflineProgress ne divise que si Arbitrary.<ressource>Potion1Time > 0 (potion minutée),
 * par AllArbitraryController::potionModifier (res3PotionModifier pour la Ressource 3) : x2 (x3), x1,1 avec Blue Heart (même facteur que ci-dessus).
 */
export function idleSelloutPotionMinuteeV1(state, key) {
  const fx = state.selloutEffects || {};
  return N(fx.remaining?.[key], 0) > 0 ? (key === "r3Power" ? 3 : 2) * idleHeartsConsumableFactorV1(state) : 1;
}

/* Applique l'effet d'un objet (achat ou récompense de la roue quotidienne) `times` fois ; une potion est rangée dans la valise au lieu de s'activer. */
export function idleSelloutApplyEffectV1(state, itemId, times = 1) {
  if (IDLE_POTIONS_STOCK_V1.includes(itemId)) {
    state.selloutEffects = createSelloutEffectsV1(state.selloutEffects);
    state.selloutEffects.stock[itemId] = I(state.selloutEffects.stock[itemId], 0) + Math.max(0, I(times, 1));
    return;
  }
  /* lu dans le jeu, build 1260, 2026-11-17 : ArbitraryController::buyAdvAdvancerAP pose Adventure.didAdvAdvance = 1 : pas de saut de zone avant le Rebirth suivant. */
  if (itemId === "adventureAdvancer" && state.adventure && typeof state.adventure === "object") state.adventure.advancerRun = Math.max(0, N(state.runStartedAt, 0));
  appliquerEffetDirectV1(state, itemId, times);
}

/* Utilise une potion de la valise : une de moins en réserve, son effet s'active (durée, ou jusqu'au Rebirth). */
export function idleSelloutUsePotionV1(state, itemId) {
  if (!IDLE_POTIONS_STOCK_V1.includes(itemId)) throw new Error("POTION_INCONNUE");
  state.selloutEffects = createSelloutEffectsV1(state.selloutEffects);
  /* ArbitraryController::startUseEnergyPotion2 / MagicPotion2 / Res3Potion2 (méthodes 1007, 1013, 1019) : une potion β déjà active est refusée (elle serait consommée pour rien). */
  const beta = IDLE_SELLOUT_EFFECTS_V1[itemId]?.beta;
  if (beta && state.selloutEffects.beta[beta]) throw new Error("POTION_DEJA_ACTIVE");
  const n = I(state.selloutEffects.stock[itemId], 0);
  if (n <= 0) throw new Error("POTION_ABSENTE");
  if (n === 1) delete state.selloutEffects.stock[itemId]; else state.selloutEffects.stock[itemId] = n - 1;
  appliquerEffetDirectV1(state, itemId, 1);
  return { itemId, reste: n - 1, effet: effetPourReponseV1(state, itemId) };
}

/*
 * Ce que l'objet vient de faire, pour le popup de validation du client (Norman, 2026-11-01 : « tous les items qu'on peut utiliser et qui ont un effet doivent nous l'indiquer avec un popup »).
 * Champs AJOUTÉS à la réponse (rien n'est retiré ni renommé) ; tous les chiffres viennent de l'état APRÈS l'effet : jamais de valeur écrite à la main.
 *  cle / facteur / sec / restant / beta : minuteur ou potion bêta (facteur = multiplicateur réellement appliqué maintenant, bonus de consommables compris) ;
 *  pills / butters / blackPens / poop : quantités ajoutées, `reserve` = total en réserve après l'effet ; `facteurPoop` : bonus d'une Poop ; `arme` : effet armé jusqu'au prochain Rebirth.
 */
export function effetPourReponseV1(state, itemId) {
  const e = IDLE_SELLOUT_EFFECTS_V1[itemId];
  if (!e || e.passive || e.adventureItem) return null;
  const fx = state.selloutEffects || {};
  const out = {};
  const cle = e.timer || e.beta || "";
  if (cle) {
    out.cle = cle;
    if (e.beta) out.beta = true;
    if (e.timer) { out.sec = N(e.sec, 0); out.restant = Math.round(N(fx.remaining?.[e.timer], 0)); }
    if (["energyPower", "magicPower", "r3Power", "luck", "energyBars", "magicBars"].includes(cle)) out.facteur = idleSelloutPotionFactorV1(state, cle);
  }
  if (e.arm) out.arme = true;
  if (e.pills) { out.pills = e.pills; out.reserve = I(fx.bluePills, 0); }
  if (e.butters) { out.butters = e.butters; out.reserve = I(fx.beastButters, 0); }
  if (e.blackPens) { out.blackPens = e.blackPens; out.reserve = I(fx.blackPens, 0); }
  if (e.poop) { out.poop = e.poop; out.reserve = I(fx.poop, 0); out.facteurPoop = idleYggPoopFactorV1(state); }
  return out;
}

function appliquerEffetDirectV1(state, itemId, times = 1) {
  const effect = IDLE_SELLOUT_EFFECTS_V1[itemId];
  if (!effect || effect.passive) return;
  state.selloutEffects = createSelloutEffectsV1(state.selloutEffects);
  const fx = state.selloutEffects;
  for (let i = 0; i < Math.max(0, I(times, 1)); i++) {
    if (effect.timer) fx.remaining[effect.timer] = N(fx.remaining[effect.timer], 0) + effect.sec;
    if (effect.beta) fx.beta[effect.beta] = true;
    if (effect.arm) fx.armed[effect.arm] = true;
    if (effect.pills) fx.bluePills += effect.pills;
    if (effect.butters) fx.beastButters += effect.butters;
    if (effect.blackPens) fx.blackPens += effect.blackPens;
    if (effect.poop) fx.poop += effect.poop;
  }
}

/*
 * Lu dans le jeu (AllArbitraryController::updateSpecialItems, Character::addOfflineProgress, cardsOfflineProgress ; 2026-11-16) : hors ligne, SEULS le Muffin et le
 * Mayo Infuser s'écoulent ; potions, charmes et Bar Bars restent figés et leur effet n'entre pas dans la production hors ligne.
 */
export const IDLE_SELLOUT_MINUTEURS_HORS_LIGNE_V1 = Object.freeze(["macguffinMuffin", "mayoInfuser"]);
export function tickSelloutEffectsV1(state, seconds, horsLigne = false) {
  const fx = state.selloutEffects;
  if (!fx || !fx.remaining || !(seconds > 0)) return;
  for (const k of Object.keys(fx.remaining)) {
    if (horsLigne && !IDLE_SELLOUT_MINUTEURS_HORS_LIGNE_V1.includes(k)) continue;
    fx.remaining[k] = Math.max(0, N(fx.remaining[k], 0) - seconds);
    if (fx.remaining[k] <= 0) delete fx.remaining[k];
  }
}

export function idleSelloutShopEffectActiveV1(itemOrId) {
  const item =
    typeof itemOrId === "string"
      ? idleSelloutShopItemV1(itemOrId)
      : itemOrId;
  return Boolean(
    item &&
    ((item.grant &&
      item.grant.currency &&
      N(item.grant.amount, 0) > 0) ||
      Object.prototype.hasOwnProperty.call(IDLE_SELLOUT_EFFECTS_V1, item.id))
  );
}

/*
 * Achat générique — un seul point d'entrée pour les ~75 objets, jamais
 * une fonction différente par objet. Ne fait QUE : vérifier le plafond,
 * calculer le coût réel (formule propre à l'objet), débiter l'AP,
 * incrémenter le compteur d'achats, et appliquer le seul type d'effet
 * déjà câblé (grant de monnaie EXP/PP). Les autres effets restent
 * fidèlement enregistrés (voir en-tête de fichier) sans être bâclés.
 */
/*
 * Achat groupé des emplacements d'inventaire (ArbitraryController::startBuy10InventoryAP / buy10InventoryAP, méthodes 880 / 881 ; remainingInvCost 802, maxSpaces 763) : 10 d'un coup, ou ce qu'il reste
 * sous 166 ; le prix est la somme des prix successifs. Seul « Extra Inventory Space » a cet achat.
 */
export function idleSelloutShopLotV1(item, purchased, quantity) {
  const n = Math.max(0, I(purchased, 0));
  const voulu = item.id === "extraInventorySpace" && I(quantity, 1) === 10 ? 10 : 1;
  let cost = 0;
  let nombre = 0;
  while (nombre < voulu && idleSelloutShopNextCostV1(item, n + nombre) != null) { cost += idleSelloutShopNextCostV1(item, n + nombre); nombre += 1; }
  return { nombre, cost };
}

export function idleSelloutShopBuyV1(state, itemId, options = {}) {
  const item = idleSelloutShopItemV1(String(itemId || ""));
  if (!item) throw new Error("OBJET_BOUTIQUE_INTROUVABLE");
  if (!idleSelloutShopEffectActiveV1(item)) {
    throw new Error("EFFET_BOUTIQUE_AP_INACTIF");
  }
  /* Un cœur n'est jamais débité sans livraison de l'objet (idleHeartsBuyV1 passe adventureItemDelivered). */
  if (IDLE_SELLOUT_EFFECTS_V1[item.id]?.adventureItem && !options.adventureItemDelivered) {
    throw new Error("OBJET_AVENTURE_NON_LIVRE");
  }
  /* Achat réservé à une difficulté (An Evil Accessory Slot) : Evil ou Sadistic, jamais en Normal. */
  if (item.minDifficulty && (state.difficulty || "normal") === "normal") throw new Error("DIFFICULTE_REQUISE");
  /* ArbitraryController.buyMacguffinSlot (méthode 933 du jeu) : refusé tant que le succès 145 (MacGuffins débloqués) manque ; même condition que macguffinUnlockedV1 (copiée ici pour éviter un import circulaire). Aligné le 2026-11-20. */
  if (item.id === "macguffinSlot" && !(state?.systems?.macguffins?.unlocked || state?.adventure?.unlockFlags?.walderpFinalDefeated)) throw new Error("MACGUFFINS_VERROUILLES");
  const shop = state.selloutShop && typeof state.selloutShop === "object" ? state.selloutShop : { purchases: {} };
  const purchases = shop.purchases && typeof shop.purchases === "object" ? shop.purchases : {};
  const already = Math.max(0, I(purchases[item.id], 0));
  const { nombre, cost } = idleSelloutShopLotV1(item, already, options.quantity);
  if (!nombre) throw new Error("OBJET_AU_MAXIMUM");
  if (N(state.currencies.ap, 0) < cost) throw new Error("AP_INSUFFISANT");

  depenserApV1(state, cost);
  purchases[item.id] = already + nombre;
  shop.purchases = purchases;
  state.selloutShop = shop;

  let experienceGagnee;
  if (item.grant) {
    /* EXP achetée : ArbitraryController::buy500ExpAP / buy200ExpAP / buy2KExpAP (méthodes 857, 859, 861) appellent Character::addExp, donc TOUS les bonus d'EXP puis la partie entière (options.expMultiplier, calculé par l'appelant). */
    const montant = item.grant.currency === "experience"
      ? Math.max(0, Math.floor(item.grant.amount * Math.max(0, N(options.expMultiplier, 1)) + 1e-9))
      : item.grant.amount;
    if (item.grant.currency === "experience") experienceGagnee = montant;
    state.currencies[item.grant.currency] = N(state.currencies[item.grant.currency], 0) + montant;
  }
  idleSelloutApplyEffectV1(state, item.id, nombre);

  /* Popup du client : seulement un effet appliqué tout de suite (une potion rangée dans la valise n'en a pas encore, une capacité passive non plus). */
  const effet = IDLE_POTIONS_STOCK_V1.includes(item.id) ? null : effetPourReponseV1(state, item.id);
  if (effet) return { itemId: item.id, cost, purchased: already + nombre, max: item.max, effet, nom: item.name };
  const reponse = { itemId: item.id, cost, purchased: already + nombre, max: item.max };
  if (experienceGagnee !== undefined) reponse.experience = experienceGagnee;
  return reponse;
}
