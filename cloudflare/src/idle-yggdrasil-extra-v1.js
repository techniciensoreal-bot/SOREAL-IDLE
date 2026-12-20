/*
 * SOREAL IDLE — Yggdrasil : compléments (2026-09-23).
 *
 * Poop (engrais d'Icarus Proudbottom), achats « Auto-Activate » de la
 * boutique EXP, quirk « The Beast's Fertilizer », perks d'activation rapide
 * (16/17), Fruit of Power δ, Watermelon, Fruit of Quirks, Fruit of Numbers
 * débloqué par le Troll Challenge. Le moteur (idle-ngu-progression.js)
 * n'appelle ce module que par de petits crochets délimités ; aucun import
 * croisé vers le moteur (fonctions pures sur l'état).
 *
 * Sources (miroir local NGU-Wiki, Règle n°1 d'AGENTS.md) :
 *  - « Yggdrasil » : sections « Icarus Proudbottom's Homemade Fertilizer (AKA
 *    Poop) », « Fruits and Fruit Effects », « Nerdy Formulas », « Yggdrasil
 *    upgrades » ;
 *  - « Experience », section « Yggdrasil » (coût EXP et « Required Resource
 *    Cap » de chaque Auto-Activate) ;
 *  - « 4G's Sellout Shop » (lots de Poop 1/10/100) ;
 *  - « Brown Heart (set) » / « Blue Heart (set) » ;
 *  - « Perk Points » (16, 17) ; « Quirk Points » (13) ;
 *  - « Challenges », Troll Challenge : « Completion 5 Reward(s) : A new fruit:
 *    The Fruit of Numbers! ».
 *
 * FRUITS DE MAYO (ajoutés le 2026-09-25, contrôle croisé wiki + calculateur tiers) : 6 fruits, un par générateur de mayo. Activation
 * « 10 Qa Energy or Magic » = 1e16 (Qa = 1e15 : « 60 Qa (6E16) » sur la page Wishes), Énergie pour Angry / Moldy / Cinco, Magie pour Sad /
 * Ayyy LMayo / Pretty (page Experience, Auto-Activate) ; 10 graines de base ; T² x 250 000 graines par tier ; Auto-Activate 1 B EXP avec
 * « 100 Q » de cap requis = 100 Qa (sur les 15 autres lignes le cap requis vaut exactement 10 x le coût d'activation) ; effet : progression du
 * générateur de mayo associé = T^1.1 x 0.025 x Poop x MayoSpeed (Infuser inclus). Déblocage : le système Cards (aucune source ne le précise :
 * décision documentée, sans elle les fruits seraient visibles dès Yggdrasil).
 *
 * NON implémenté (valeur non exacte dans le wiki, ou système absent) :
 *  - (fait le 2026-11-16 d'après le jeu, consumeQPFruit) QPRewardModifier du Fruit of Quirks = questRewardFactor (sans le beurre), appliqué par l'appelant ;
 *  - (fait le 2026-09-24 : A Giant Seed est un vrai objet, Seed (set) donne
 *    10 Poop, la graine réutilisée donne des graines -- voir plus bas) ;
 *  - (fait le 2026-09-24 : Poop d'Icarus Proudbottom en The Sky, tirée par
 *    rollKill d'idle-adventure-v47.js, et de l'ITOPOD avec la perk 30, voir
 *    idleYggItopodPoopV1) ;
 *  - souhait 60 « I wish Fruit of MacGuffin α also didn't suck » (+20 % par
 *    niveau, place dans l'arrondi non publiée).
 */

import { nombreV1, entierV1 } from "./idle-outils-v1.js";
import { idleHeartsConsumableFactorV1 } from "./idle-hearts-v1.js";
import { idlePerkNiveauxV1, idleQuirkNiveauxV1 } from "./idle-difficulty-gates-v1.js";

const N = nombreV1;   /* outil commun (corps identique) */
const I = entierV1;   /* outil commun (corps identique) */

/* ---------- Poop ---------- */

/*
 * Page Yggdrasil : « Poop is a consumable that allows a specific fruits reward
 * to be increased by 50% (before rounding). This will only affect the next one
 * time it is eaten or harvested and will consume one Poop » ; Nerdy Formulas :
 * « Poop = If no Poop, this is 1. If Poop is used on that fruit, this is 1.5
 * (1.65 with Blue Heart Set) ».
 */
export const IDLE_YGG_POOP_FACTOR_V1 = 1.5;
/* « if the player has maxed the Brown Heart, then one every 10th Poop used will not be consumed ». */
export const IDLE_YGG_BROWN_HEART_EVERY_V1 = 10;

export function idleYggPoopCountV1(state) {
  return Math.max(0, I(state?.selloutEffects?.poop, 0));
}

/* 1,5 ; x1,1 avec le Blue Heart (set) (« All consumable give 10% better effects » -> 1,65). */
export function idleYggPoopFactorV1(state) {
  /* Jeu : poopModifier borné à [1 ; 1,65]. */
  return Math.min(1.65, Math.max(1, IDLE_YGG_POOP_FACTOR_V1 * idleHeartsConsumableFactorV1(state)));
}

export function idleYggBrownHeartActiveV1(state) {
  return Boolean(state?.adventure?.completedSets?.heartBrown);
}

/*
 * Utilise une Poop sur le fruit mangé/récolté (appelé seulement après toutes
 * les validations du fruit). Brown Heart (set) : le compteur poopUsed compte
 * chaque Poop utilisée ; chaque 10e n'est pas consommée si le set est complété.
 * Lu dans le jeu (FruitController::usePoop, build 1260, 2026-11-16) : avec le Brown Heart maxé, le test `poopUsed % 10 == 0` se fait AVANT l'incrément
 * (la 1re, la 11e, la 21e... utilisation est gratuite), et cette utilisation gratuite marche MÊME SANS Poop en stock ; sinon une Poop est consommée.
 */
export function idleYggUsePoopV1(state) {
  const fx = state.selloutEffects;
  if (!fx || typeof fx !== "object") throw new Error("POOP_INSUFFISANTE");
  const dejaUtilisees = Math.max(0, I(fx.poopUsed, 0));
  const free = idleYggBrownHeartActiveV1(state) && dejaUtilisees % IDLE_YGG_BROWN_HEART_EVERY_V1 === 0;
  if (!free && idleYggPoopCountV1(state) < 1) throw new Error("POOP_INSUFFISANTE");
  fx.poopUsed = dejaUtilisees + 1;
  if (!free) fx.poop = idleYggPoopCountV1(state) - 1;
  return { factor: idleYggPoopFactorV1(state), consumed: !free, free, remaining: idleYggPoopCountV1(state) };
}

/* ---------- Poop de l'ITOPOD (2026-09-24) ---------- */

/*
 * Perk 30 « What a Crappy Perk » (page Perk Points, 25 PP, 1 niveau) : « This
 * perk grants a tiny, tiny chance that the Pissed Off Dudes in the ITOPOD drop
 * poop. It also works offline! » ; même ligne, colonne « Buy Early? » : « gives
 * 1 poop every 9000 kills and additionally a 0.01% chance per kill for 1 poop ».
 * Recoupé par la page Yggdrasil : « from the ITOPOD at a rate of 2-11 per day
 * after buying the "What a Crappy Perk" perk » (≈ 9 500 à 52 000 kills par jour).
 * Le taux de 0,01 % n'est pas présenté comme une « base chance » : il n'est pas
 * multiplié par le Drop Chance.
 */
export const IDLE_YGG_ITOPOD_POOP_PERK_ID_V1 = 30;
export const IDLE_YGG_ITOPOD_POOP_KILLS_V1 = 9000;
export const IDLE_YGG_ITOPOD_POOP_CHANCE_V1 = 0.0001;
/* Au-delà, le tirage kill par kill est remplacé par l'espérance (choix d'implémentation, gros rattrapages hors-ligne). */
const ITOPOD_POOP_LOOP_MAX_V1 = 100000;

export function idleYggItopodPoopV1(state, kills, rng = Math.random, opts = {}) {
  const k = Math.max(0, I(kills, 0));
  if (k <= 0) return 0;
  if (I(idlePerkNiveauxV1(state)[IDLE_YGG_ITOPOD_POOP_PERK_ID_V1], 0) < 1) return 0;
  const fx = state.selloutEffects;
  if (!fx || typeof fx !== "object") return 0;
  const total = Math.max(0, I(fx.itopodPoopKills, 0)) + k;
  let gain = Math.floor(total / IDLE_YGG_ITOPOD_POOP_KILLS_V1);
  fx.itopodPoopKills = total - gain * IDLE_YGG_ITOPOD_POOP_KILLS_V1;
  /* Hors ligne (Character::adventureOfflineProgress, IL_1fc1 à IL_1fee ; audit 2026-11-22) : le jeu ne fait QUE addPoopProgress(kills) (1 par 9 000 kills) ; le tirage à 0,01 % par kill n'existe qu'en ligne (LootDrop::itopodDrop). */
  if (opts && opts.horsLigne === true) {
    /* aucun tirage aléatoire */
  } else if (k <= ITOPOD_POOP_LOOP_MAX_V1) {
    for (let i = 0; i < k; i++) if (rng() < IDLE_YGG_ITOPOD_POOP_CHANCE_V1) gain++;
  } else {
    const attendu = k * IDLE_YGG_ITOPOD_POOP_CHANCE_V1;
    gain += Math.floor(attendu) + (rng() < attendu - Math.floor(attendu) ? 1 : 0);
  }
  if (gain > 0) fx.poop = idleYggPoopCountV1(state) + gain;
  return gain;
}

/* ---------- A Giant Seed réutilisée (2026-09-24) ---------- */

/*
 * Fiche « A Giant Seed » : « If used again: ... X seeds have been added! » ;
 * « A Giant Seed of level L gives max(1, ⌊L + L²/100⌋) seeds. For example, at
 * level 50 you will get 75 seeds and at level 100, 200 seeds. » Page Yggdrasil,
 * « Getting Seeds » : « 1 seed per item level, plus 1% bonus also per level
 * (rounded down) ». Le premier usage (déblocage d'Yggdrasil) reste le drapeau
 * unlockItems/consumeUnlock du moteur Aventure : cette action n'est possible
 * qu'une fois Yggdrasil débloqué, et retire l'objet du sac.
 */
/*
 * Décision de Norman (2026-11-01) : « si on stack 2 graines et qu'on utilise l'objet, il doit en donner 2 » : une graine de niveau L est un stack de L + 1 graines (chaque fusion monte le niveau de 1) ; l'usage ne donne JAMAIS moins que la taille du stack. La formule du wiki reste la
 * référence dès qu'elle donne plus (à partir du niveau 10 : 11, 75 au niveau 50, 200 au niveau 100). La récompense unique du niveau 100 (bonus du set) n'est pas touchée : elle ne dépend pas de cette fonction.
 */
export function idleYggGiantSeedSeedsV1(level) {
  const l = Math.max(0, I(level, 0));
  return Math.max(l + 1, Math.floor(l + (l * l) / 100));
}

export function idleYggConsumeGiantSeedV1(state, itemId) {
  if (!state?.systems?.yggdrasil?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const adventure = state.adventure;
  const inventaire = Array.isArray(adventure?.inventory) ? adventure.inventory : [];
  const objet = inventaire.find((x) => x && x.id === String(itemId || ""));
  if (!objet || objet.definitionId !== "giantSeed") throw new Error("GRAINE_GEANTE_INVALIDE");
  /* Un objet verrouillé ne se consomme pas (même règle que la suppression côté client). */
  if (objet.locked) throw new Error("OBJET_VERROUILLE");
  const seeds = idleYggGiantSeedSeedsV1(objet.level);
  adventure.inventory = inventaire.filter((x) => x !== objet);
  if (adventure.equipment && Array.isArray(adventure.equipment.accessories)) {
    adventure.equipment.accessories = adventure.equipment.accessories.filter((x) => x !== objet.id);
  }
  /* Le client n'accepte un inventaire serveur que si sa révision avance (même règle que le Daycare). */
  adventure.revision = Math.max(0, I(adventure.revision, 0)) + 1;
  state.currencies.seeds = Math.max(0, N(state.currencies.seeds, 0)) + seeds;
  return { seeds, level: Math.max(0, I(objet.level, 0)) };
}

/* ---------- Auto-Activate (boutique EXP) ---------- */

/*
 * Page Experience, section Yggdrasil : « Buying these will automatically
 * activate the fruit whenever possible, AND remove the Energy or Magic
 * activation cost too! » ; « Your total Energy or Magic cap must be 10x
 * greater than the fruit's activation cost to buy these. » Coût (EXP) et
 * « Required Resource Cap » repris ligne par ligne ; la ressource est celle du
 * tableau (identique à la ressource d'activation du fruit).
 */
export const IDLE_YGG_AUTO_ACTIVATE_V1 = Object.freeze([
  Object.freeze({ fruit: "gold", name: "Fruit of Gold Auto-Activate", cost: 300, requiredCap: 1e6, resource: "energy" }),
  Object.freeze({ fruit: "powerAlpha", name: "Fruit of Power α Auto-Activate", cost: 500, requiredCap: 2e6, resource: "energy" }),
  Object.freeze({ fruit: "adventure", name: "Fruit of Adventure Auto-Activate", cost: 600, requiredCap: 2e6, resource: "energy" }),
  Object.freeze({ fruit: "knowledge", name: "Fruit of Knowledge Auto-Activate", cost: 2000, requiredCap: 1e7, resource: "energy" }),
  Object.freeze({ fruit: "pomegranate", name: "Pomegranate Auto-Activate", cost: 2000, requiredCap: 3e6, resource: "magic" }),
  Object.freeze({ fruit: "luck", name: "Fruit of Luck Auto-Activate", cost: 8000, requiredCap: 5e7, resource: "energy" }),
  Object.freeze({ fruit: "powerBeta", name: "Fruit of Power β Auto-Activate", cost: 10000, requiredCap: 3e7, resource: "magic" }),
  Object.freeze({ fruit: "arbitrariness", name: "Fruit of Arbitrariness Auto-Activate", cost: 15000, requiredCap: 2e8, resource: "energy" }),
  Object.freeze({ fruit: "numbers", name: "Fruit of Numbers Auto-Activate", cost: 20000, requiredCap: 1e8, resource: "magic" }),
  Object.freeze({ fruit: "rage", name: "Fruit of Rage Auto-Activate", cost: 100000, requiredCap: 5e9, resource: "energy" }),
  Object.freeze({ fruit: "macguffinAlpha", name: "Fruit of MacGuffins α Auto-Activate", cost: 500000, requiredCap: 5e9, resource: "magic" }),
  Object.freeze({ fruit: "powerDelta", name: "Fruit of Power δ Auto-Activate", cost: 2e6, requiredCap: 5e10, resource: "energy" }),
  Object.freeze({ fruit: "watermelon", name: "Watermelon Auto-Activate", cost: 5e6, requiredCap: 2e11, resource: "magic" }),
  Object.freeze({ fruit: "macguffinBeta", name: "Fruit of MacGuffins β Auto-Activate", cost: 1.5e7, requiredCap: 1e12, resource: "energy" }),
  Object.freeze({ fruit: "quirks", name: "Fruit of Quirks Auto-Activate", cost: 1e6, requiredCap: 4e11, resource: "magic" }),
  Object.freeze({ fruit: "angryMayo", name: "Fruit of Angry Mayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "energy" }),
  Object.freeze({ fruit: "sadMayo", name: "Fruit of Sad Mayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "magic" }),
  Object.freeze({ fruit: "moldyMayo", name: "Fruit of Moldy Mayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "energy" }),
  Object.freeze({ fruit: "ayyMayo", name: "Fruit of Ayyy LMayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "magic" }),
  Object.freeze({ fruit: "cincoMayo", name: "Fruit of Cinco De Mayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "energy" }),
  Object.freeze({ fruit: "prettyMayo", name: "Fruit of Pretty Mayo Auto-Activate", cost: 1e9, requiredCap: 1e17, resource: "magic" })
]);

/* Générateurs de mayo (idle-cards-v1.js) : fruit -> mayo associé. */
export const IDLE_YGG_MAYO_FRUITS_V1 = Object.freeze([
  Object.freeze({ id: "angryMayo", name: "Fruit of Angry Mayo", mayo: "angry", resource: "energy" }),
  Object.freeze({ id: "sadMayo", name: "Fruit of Sad Mayo", mayo: "sad", resource: "magic" }),
  Object.freeze({ id: "moldyMayo", name: "Fruit of Moldy Mayo", mayo: "moldy", resource: "energy" }),
  Object.freeze({ id: "ayyMayo", name: "Fruit of Ayyy LMayo", mayo: "ayyLmayo", resource: "magic" }),
  Object.freeze({ id: "cincoMayo", name: "Fruit of Cinco De Mayo", mayo: "cincoDeMayo", resource: "energy" }),
  Object.freeze({ id: "prettyMayo", name: "Fruit of Pretty Mayo", mayo: "pretty", resource: "magic" })
]);
export const IDLE_YGG_MAYO_ACTIVATION_COST_V1 = 1e16;

export function idleYggIsMayoFruitV1(fruitId) {
  return IDLE_YGG_MAYO_FRUITS_V1.some((m) => m.id === fruitId);
}

/* Progression d'un fruit de Mayo mangé au tier T : T^1.1 x 0.025 x Poop (la vitesse de mayo est appliquée par idleCardsMayoFruitProgressV1). */
export function idleYggMayoFruitBaseV1(tier, poopFactor = 1) {
  return Math.pow(Math.max(1, I(tier, 1)), 1.1) * 0.025 * Math.max(1, N(poopFactor, 1));
}

export function idleYggAutoShopIdV1(fruitId) {
  const id = String(fruitId || "");
  return "yggAuto" + id.charAt(0).toUpperCase() + id.slice(1);
}

/* Entrées de IDLE_NGU_EXP_SHOP_V1 (achat unique chacune). */
export function idleYggAutoActivateExpShopEntriesV1() {
  return Object.fromEntries(IDLE_YGG_AUTO_ACTIVATE_V1.map((a) => [
    idleYggAutoShopIdV1(a.fruit),
    Object.freeze({ name: a.name, cost: () => a.cost, gain: 1, max: 1, yggFruit: a.fruit, resource: a.resource, requiredCap: a.requiredCap })
  ]));
}

export function idleYggAutoActivateOwnedV1(state, fruitId) {
  return Math.max(0, I(state?.bonuses?.expShop?.[idleYggAutoShopIdV1(fruitId)], 0)) >= 1;
}

/* Coût d'activation réel : 0 si l'Auto-Activate du fruit est acheté (« remove the ... activation cost »). */
export function idleYggActivationCostV1(state, def) {
  return idleYggAutoActivateOwnedV1(state, def.id) ? 0 : Math.max(0, N(def.activationCost, 0));
}

/*
 * « After unlocking it, that specific fruit will never be inactive, and will
 * always be activated pretty much instantly, for free. [Note: You do still
 * have to manually harvest/eat the fruit] » -> tout fruit débloqué (tier >= 1)
 * et inactif dont l'Auto-Activate est acheté redémarre sa croissance à zéro.
 */
export function idleYggAutoActivateV1(state, fruitDefs) {
  const data = state?.systems?.yggdrasil?.data;
  if (!state?.systems?.yggdrasil?.unlocked || !data?.fruits) return [];
  const activated = [];
  for (const def of fruitDefs) {
    const f = data.fruits[def.id];
    if (!f || f.active || I(f.tier, 0) <= 0 || !idleYggAutoActivateOwnedV1(state, def.id)) continue;
    f.active = true;
    f.growthHours = 0;
    activated.push(def.id);
  }
  return activated;
}

/* ---------- Croissance ---------- */

/*
 * Page Yggdrasil : « Every one full hour growing, they will reach the next
 * Tier » ; quirk 13 « The Beast's Fertilizer » (page Quirk Points, 3 niveaux) :
 * « Each tier will take 1 minute less to grow! ». Durée d'un tier en secondes.
 */
export const IDLE_YGG_TIER_SECONDS_V1 = 3600;
export const IDLE_YGG_FERTILIZER_QUIRK_ID_V1 = 13;
export const IDLE_YGG_FERTILIZER_SECONDS_V1 = 60;

export function idleYggTierSecondsV1(state) {
  const level = Math.max(0, Math.min(3, I(idleQuirkNiveauxV1(state)[IDLE_YGG_FERTILIZER_QUIRK_ID_V1], 0)));
  return IDLE_YGG_TIER_SECONDS_V1 - IDLE_YGG_FERTILIZER_SECONDS_V1 * level;
}

/*
 * Perks 16/17 (page Perk Points) : « The Fruit of Power Beta's bonus / The
 * Fruit of Numbers' bonus will automatically turn on after 30 minutes, and
 * without having to eat the fruit! » -> 30 minutes après le début du Rebirth.
 */
export const IDLE_YGG_QUICK_ACTIVATION_SECONDS_V1 = 1800;

export function idleYggQuickActivationV1(state, nowMs) {
  const data = state?.systems?.yggdrasil?.data;
  if (!data) return;
  const run = (N(nowMs, 0) - Math.max(0, N(state.runStartedAt, 0))) / 1000;
  if (run < IDLE_YGG_QUICK_ACTIVATION_SECONDS_V1) return;
  const perks = idlePerkNiveauxV1(state);
  if (I(perks[16], 0) >= 1) data.runPowerBetaActive = true;
  if (I(perks[17], 0) >= 1) data.runNumbersActive = true;
}

/* ---------- Déblocage ---------- */

/* Troll Challenge (Normal), complétion 5 : « A new fruit: The Fruit of Numbers! ». */
export const IDLE_YGG_NUMBERS_TROLL_COMPLETIONS_V1 = 5;

export function idleYggFruitUnlockedV1(state, fruitId) {
  if (fruitId === "numbers") return I(state?.challenge?.completions?.troll, 0) >= IDLE_YGG_NUMBERS_TROLL_COMPLETIONS_V1;
  /*
   * Lu dans le jeu (FruitController::upgrade, build 1260, 2026-11-16) : conditions evaluees seulement tant que le fruit n'a jamais ete debloque (maxTier = 0).
   *  - Fruit of Rage (id 9) : ITOPOD debloque (PlayerSettings.itopodOn) ;
   *  - Fruit of MacGuffin α (id 10) : succes 145 = « Defeat WALDERP 's final form! » (11e secret, apres les 135 succes normaux) ;
   *  - Fruit of Quirks (id 14) : Titan 6 vaincu (beastOn).
   */
  if (fruitId === "rage") return Boolean(state?.systems?.tower?.unlocked);
  if (fruitId === "macguffinAlpha") return state?.systems?.achievements?.data?.unlocked?.secretWalderpFinal !== undefined || Boolean(state?.adventure?.unlockFlags?.walderpFinalDefeated);
  if (fruitId === "quirks") return I(state?.adventure?.titans?.t6?.kills, 0) > 0;
  /* Fruits de Mayo : disponibles avec le système Cards. */
  if (idleYggIsMayoFruitV1(fruitId)) return Boolean(state?.systems?.cards?.unlocked);
  return true;
}

/* ---------- Effets des nouveaux fruits ---------- */

/*
 * Fruit of Power δ : « Your "Invisible Fruit of Power δ Level" grants you a
 * permanent, always active Attack/Defense bonus based off Invisible Fruit of
 * Power δ Level^1.3 * 0.0001% ».
 */
export function idleYggPowerDeltaMultiplierV1(ygg) {
  const level = Math.max(0, N(ygg?.permanent?.powerDeltaValue, 0));
  return 1 + Math.pow(level, 1.3) * 1e-6;
}

/*
 * Unité de tier des graines. Fruit of Quirks : « When harvested, this fruit
 * gives the standard seed reward based off of T^1.5. When eaten, the seed
 * reward is based on the tier formula used for the fruit's specific bonus »
 * (sa formule de QP utilise T, pas ⌈T^1.5⌉).
 */
export function idleYggSeedUnitV1(def, tier, eaten) {
  const t = Math.max(1, I(tier, 1));
  if (eaten && def?.eatSeedUnit === "linear") return t;
  return Math.ceil(Math.pow(t, 1.5));
}

/*
 * Fruit of Quirks : « ⌈T x 3 x QPRewardModifier x Poop x Quirk_Ygg x
 * Equip_YggYield x FirstHarvest⌉ ». QPRewardModifier = questRewardFactor, passé dans `multipliers` par l'appelant (lu dans le jeu, 2026-11-16).
 */
export function idleYggFruitOfQuirksQpV1(tier, multipliers = 1) {
  return Math.ceil(Math.max(1, I(tier, 1)) * 3 * Math.max(0, N(multipliers, 1)));
}

/* ---------- Yggdrasil Harvest Light (2026-09-24) ---------- */

/*
 * 4G's Sellout Shop, « Yggdrasil Harvest Light » (50,000 AP) : « Buy this to
 * have the Yggdrasil menu light up when fruit is fully grown and ready to be
 * eaten of harvested ». Lecture SOREAL (aucun nombre) : le CONTOUR du bouton ne s'allume que pour un fruit actif dont la croissance a
 * atteint son tier (il ne pousse plus) ; les ICÔNES du bouton s'illuminent dès qu'un fruit actif a au moins 1 h de pousse
 * (Norman, 2026-12-20 ; la « première récolte du Rebirth » n'allume plus le contour).
 */
export function idleYggHarvestLightOwnedV1(state) {
  return Math.max(0, I(state?.selloutShop?.purchases?.yggdrasilHarvestLight, 0)) >= 1;
}

/* Heures de pousse d'un fruit actif et découvert (achat fait) ; null si le fruit ne compte pas. */
function idleYggFruitHeuresV1(state, def) {
  const data = state?.systems?.yggdrasil?.data;
  if (!idleYggHarvestLightOwnedV1(state) || !state?.systems?.yggdrasil?.unlocked || !data?.fruits) return null;
  const f = data.fruits[def.id];
  const tier = I(f?.tier, 0);
  if (!f || !f.active || tier < 1 || !idleYggFruitUnlockedV1(state, def.id)) return null;
  return { heures: Math.max(0, N(f.growthHours, 0)), tier };
}

/* Un fruit précis allume-t-il le CONTOUR du bouton ? Seulement s'il a poussé complètement (9/9 : heures ≥ tier) (Norman, 2026-12-20 : « tout le contour ne doit clignoter que si un fruit a poussé complètement »). Sans l'achat : jamais. */
export function idleYggFruitLitV1(state, def) {
  const x = idleYggFruitHeuresV1(state, def);
  return Boolean(x) && x.heures >= x.tier;
}

/* Un fruit a-t-il atteint au moins le niveau 1 (une heure de pousse) ? Les ICÔNES du bouton s'illuminent alors (Norman, 2026-12-20), sans faire clignoter le contour. */
export function idleYggFruitStartedV1(state, def) {
  const x = idleYggFruitHeuresV1(state, def);
  return Boolean(x) && x.heures >= 1;
}

export function idleYggHarvestLightLitV1(state, fruitDefs) {
  return fruitDefs.some((def) => idleYggFruitLitV1(state, def));
}

export function idleYggHarvestLightStartedV1(state, fruitDefs) {
  return fruitDefs.some((def) => idleYggFruitStartedV1(state, def));
}

/* ---------- Instantané client ---------- */

export function idleYggExtraSnapshotV1(state, fruitDefs, deps = {}) {
  const fx = state?.selloutEffects || {};
  const used = Math.max(0, I(fx.poopUsed, 0));
  const brown = idleYggBrownHeartActiveV1(state);
  const autos = Object.fromEntries(IDLE_YGG_AUTO_ACTIVATE_V1.map((a) => [a.fruit, a]));
  const poopFacteur = idleYggPoopFactorV1(state);
  const poopEnStock = idleYggPoopCountV1(state) >= 1;
  return {
    poop: idleYggPoopCountV1(state),
    poopUsed: used,
    poopFactor: idleYggPoopFactorV1(state),
    brownHeart: brown,
    /* Rang de la prochaine Poop gratuite (1 = la prochaine) ; null sans Brown Heart (set). */
    nextFreePoopIn: brown ? IDLE_YGG_BROWN_HEART_EVERY_V1 - (used % IDLE_YGG_BROWN_HEART_EVERY_V1) : null,
    tierSeconds: idleYggTierSecondsV1(state),
    maxTier: deps.maxTier,
    /* Yggdrasil Harvest Light : achetée, et allumée (menu Yggdrasil à faire briller). */
    harvestLight: { owned: idleYggHarvestLightOwnedV1(state), lit: idleYggHarvestLightLitV1(state, fruitDefs), started: idleYggHarvestLightStartedV1(state, fruitDefs) },
    /* Les fruits (découverts) qui ont au moins le niveau 1 : leurs fruits mûrs font le zoom avant-arrière dans la page (Norman, 2026-12-20) ; liste vide sans l'achat. */
    harvestLightFruits: fruitDefs.filter((def) => idleYggFruitStartedV1(state, def)).map((def) => def.id),
    /* Anti-spoil : mêmes fruits que `yggFruits` du snapshot (deps.fruitVisible) ; aucun fruit non découvert, Mayo compris. */
    fruits: Object.fromEntries(fruitDefs.filter((def) => typeof deps.fruitVisible !== "function" || deps.fruitVisible(def)).map((def) => {
      const f = state?.systems?.yggdrasil?.data?.fruits?.[def.id] || {};
      const auto = autos[def.id];
      const tier = Math.max(0, I(f.tier, 0));
      return [def.id, {
        unlocked: idleYggFruitUnlockedV1(state, def.id),
        activationCost: idleYggActivationCostV1(state, def),
        nextTierCost: typeof deps.tierCost === "function" && tier < N(deps.maxTier, 0) ? deps.tierCost(def, tier + 1) : null,
        autoActivate: idleYggAutoActivateOwnedV1(state, def.id),
        autoShopId: auto ? idleYggAutoShopIdV1(def.id) : null,
        autoCost: auto ? auto.cost : null,
        autoRequiredCap: auto ? auto.requiredCap : null,
        /* Ce que donnerait le fruit PRÊT (récolté / mangé), sans et avec Poop : lecture seule (page Yggdrasil, Norman 2026-10-22). Rien pour un fruit qui pousse encore ou pas découvert. */
        apercu: typeof deps.apercu === "function" && f.active && tier >= 1 && N(f.growthHours, 0) >= 1 && idleYggFruitUnlockedV1(state, def.id)
          ? { sans: deps.apercu(def, f, 1), avec: poopEnStock ? deps.apercu(def, f, poopFacteur) : null }
          : null
      }];
    }))
  };
}
