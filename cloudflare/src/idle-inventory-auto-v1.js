/*
 * SOREAL IDLE — automatisation de l'inventaire (Auto Merge, Auto Boost, slots d'automerge,
 * recyclage des boosts, transformation des boosts, loadouts, filtre de butin).
 *
 * Sources (miroir local du wiki NGU Idle, C:\Users\n0rma\Documents\NGU-Wiki\pages) :
 *  - « Inventory » :
 *      · AutoMerge & AutoBoost : « Auto Merge : Merges your equipped items (including MacGuffin
 *        Fragments) and the items in the automerge slots [...] The baseline countdown without any
 *        upgrades is 60 minutes. » ; « Auto Boost : Boosts your equipped items and the items in the
 *        automerge slots. Reward from the No Equipment Challenge. The baseline countdown without any
 *        upgrades is 60 minutes. » ; ordre de priorité = image « Merge priority.png » (1-4 casque,
 *        torse, jambes, bottes ; 5 arme ; 6 seconde arme [absente de SOREAL] ; 7-22 accessoires ;
 *        23-30 slots d'automerge ; 31 Infinity Cube).
 *      · Automerge Slots : « Each new slot uses the next inventory space starting from the top left
 *        of page 1 [...] no items will drop in these slots. Automerge and autoboost of automerge slot
 *        can be turned off by options » ; 8 slots : 1 boutique EXP, 2 Perks, 1 Quirk, 4 Sellout Shop.
 *      · Loot Filters : Basic (boutique EXP, par type) et Improved (Sellout Shop, objet par objet via
 *        l'Item List).
 *      · Loadouts : jusqu'à 10 (3 boutique EXP : 2 pour 1 000 EXP + 1 pour 10 K EXP ; 7 Sellout Shop).
 *      · Inventory Shortcuts : « Shift + Click » = PROTECTED (flag `locked` déjà présent dans
 *        idle-adventure-v47.js) ; « A + Click : Auto Boost, allocate all unprotected boosts on the
 *        clicked item » ; « D + Click : Merge all similar items » ; « Q/W/E + Left Click : Boost
 *        Transformation [...] at a cost of reducing the boost one tier ».
 *  - « Experience » (Adventure Special) : Auto Merge 200 EXP (« If an item is at level 100, Auto Merge
 *    will not combine that item anymore ») ; Basic Loot Filter 20 ; 2 Loadout Slots! 1000 ; Another
 *    Loadout Slot! 10,000 ; Boost Recycling 100 EXP par +10 %, « Capped at 50% (other 50% can be
 *    obtained from Basic challenge) » ; Inventory Merge Slot! 1000.
 *    NB : la page Inventory annonce « Cost: 1,000 exp » pour Auto Merge ; la page de la boutique
 *    (Experience) dit 200 : c'est elle qui fait foi ici (écart signalé dans le rapport).
 *  - « Boost » : recyclage — « With 100% boost recycling: Boosts 2, 20, 200 and 2k have approximately
 *    a ~x1.94 multiplier, 5, 50, 500 and 5k ~x1.77, 10, 100, 1k and 10k ~x1.88 ». Ces trois valeurs
 *    ne s'obtiennent exactement que si un boost recyclé redevient le boost du palier inférieur
 *    (2k -> 1k -> 500 -> ... -> 1 : 3 888 / 2 000 = 1,944 ; 8 888 / 5 000 = 1,778 ;
 *    18 888 / 10 000 = 1,889) : c'est donc la sémantique appliquée (un Boost 1 n'a pas de palier
 *    inférieur et n'est jamais recyclé). « Build History 2018 » : « A + Click/Autoboost will now
 *    re-apply a boost that is successfully recycled before moving to the next boost » ; « Protected
 *    boosts will now be skipped when performing an A+click or autoboost ». Page Boost, Related
 *    Purchases : le recyclage « does not affect filtered boosts ».
 *    Transformation : « Boost Transformation is unlocked upon completing the 1st normal 100 Levels
 *    Challenge [...] at the cost of reducing the boost by one tier [...] This also reduces the
 *    boost's level to 0. Upon completing the final normal 100 Levels Challenge, boosts no longer drop
 *    a tier when transformed, and the auto transform setting for dropped boosts is unlocked. Auto
 *    Transform does not reset the boost level (ITOPOD drops) ».
 *  - « Infinity Cube » : « The Auto Boost option [...] will periodically apply all non-protected
 *    boosts to your equipment, with the cube being boosted if all other equipment is at maximum
 *    boost » ; « Right clicking or A+clicking on the cube will apply all non-protected boosts » ;
 *    « Filter Boosts into Infinity Cube [...] neither Boost Recycle nor Auto Transform will be
 *    applied ».
 *  - « Challenges » : No Equipment (Normal) 1re complétion = AUTO BOOST, -10 % de temps Auto
 *    Boost/Auto Merge par complétion (challengePermanentBonuses, idle-ngu-progression.js) ; Basic
 *    (Normal) +10 % de Boost Recycle Chance par complétion ; 100 Levels (Normal) 1re = transformation,
 *    dernière = transformation gratuite + transformation automatique.
 *  - « 4G's Sellout Shop » (Special 1/3) : Improved Loot Filter, 1/2 Auto Merge and Boost Timers
 *    (« 50% time reduction »), Loadout Slot! (x7), Filter Boosts into Infinity Cube!, Inventory Merge
 *    Slots (x4).
 *  - « Perk Points » 111 « An Inventory Merge Slot » et 112 « Another Inventory Merge Slot » ;
 *    « Quirk Points » 55 « An Inventory Automerge Slot! ».
 *
 * Choix non chiffrés (aucune valeur inventée, mais le wiki ne tranche pas) :
 *  - réductions de minuteur combinées de façon multiplicative (No Equipment x 1/2 Sellout) : la
 *    combinaison additive donnerait 0 minute avec les deux au maximum (-50 % et -50 %) ;
 *  - un boost recyclé garde sa case et repart au niveau 0 ; les boosts protégés ne sont jamais consommés
 *    par A+clic/Auto Boost (ceux des slots d'automerge le sont, comme dans le jeu : applyAllBoosts 3663,
 *    infinityCubeAll 3687) ; un objet sans plafond publié (Special inconnu) n'est pas une cible d'Auto Boost ;
 *  - un loadout dont un objet a disparu (fusionné, jeté, en garderie) laisse ce slot inchangé.
 *
 * Réglage « consommer ou non les boosts recyclés » (2026-09-24) : « Build History 2018 », build .367
 * (postérieur au .366 qui introduit la ré-application) : « Added setting to choose if Autoboost/
 * A+clicking consumes recycled boosts or leaves them alone. » -> `consumeRecycled` (vrai par défaut =
 * comportement du .366). Faux : un boost recyclé pendant un A + clic ou une passe d'Auto Boost reste
 * dans le sac et n'est plus touché jusqu'à la fin de cette passe. Le wiki ne décrit aucun marqueur
 * persistant : à la passe suivante c'est un boost ordinaire (aucun état inventé).
 *
 * Non modélisé : distinction en ligne / hors ligne du recyclage (page Boost : « does not affect [...]
 * offline boost progress » ; ce moteur ne distingue pas les deux), seconde arme (slot 6, absent de
 * SOREAL).
 *
 * Ce module n'importe rien d'idle-ngu-progression.js : les bonus lui sont passés déjà calculés
 * (`env`, construit par inventoryAutoEnvV1 dans idle-ngu-progression.js).
 */
import {
  IDLE_ADVENTURE_BOOSTS,
  idleAdventureBoostV1,
  idleAdventureAddItemV1,
  idleAdventureMergeItemsV1,
  idleAdventureApplyBoostItemV1,
  idleAdventureCubeBoostItemV1,
  idleAdventureEquipItemV1,
  idleAdventureUnequipItemV1,
  idleAdventureRecordItemV1,
  idleAdventureSyncInventorySlotsV1,
  idleAdventureInventoryCapacityV1,
  idleAdventureInventoryUsedV1,
  idleAdventureBoostRoomV1,
  idleAdventureItemAtLevelV47,
  idleAdventureEmplacementV1,
  IDLE_ADVENTURE_ZONES
} from "./idle-adventure-v47.js";
import { macguffinMergeLevelV1 } from "./idle-macguffins-v1.js";
import { fluxMuetV1 } from "./idle-flux-muet-v1.js";
import { coffreRetirer, coffreDeposer, equip, accessoireCasesV1, accessorySlotsCapacityAdventureV1, secondeArmeDebloqueeAdventureV1, idleAdventureObjetNonPortableV1 } from "./idle-adventure-inventaire.js";
import { idlePerkNiveauxV1, idleQuirkNiveauxV1 } from "./idle-difficulty-gates-v1.js";

import { nombreV1, entierV1 } from "./idle-outils-v1.js";   /* outils communs (identiques aux anciennes définitions locales) */
const N = nombreV1;
const I = entierV1;
const X = (v) => JSON.parse(JSON.stringify(v));

/* Page Inventory : « The baseline countdown without any upgrades is 60 minutes » (Auto Merge et Auto Boost). */
export const IDLE_INVENTORY_AUTO_BASE_SECONDS_V1 = 3600;
/* Page Inventory : « There are 8 automerge slots available ». */
export const IDLE_INVENTORY_MERGE_SLOTS_MAX_V1 = 8;
/* Page Inventory : « You can have up to 10 loadouts » (3 boutique EXP + 7 Sellout Shop). */
export const IDLE_INVENTORY_LOADOUTS_MAX_V1 = 10;
/* Page Experience : Boost Recycling +10 % par achat, « Capped at 50% » ; Basic Challenge : autres 50 %. */
export const IDLE_BOOST_RECYCLE_EXP_STEP_V1 = 0.10;
export const IDLE_BOOST_RECYCLE_EXP_CAP_V1 = 0.50;
/* Page Experience : « Basic Loot Filter — Allows to filter items by type: head, chest, legs, boots, weapon and accessory ». */
export const IDLE_LOOT_FILTER_TYPES_V1 = Object.freeze(["head", "chest", "legs", "boots", "weapon", "accessory", "boostPower", "boostToughness", "boostSpecial", "misc"]);
/* Page Inventory, Inventory Shortcuts : « Q for Power, W for Toughness, and E for Special ». */
export const IDLE_BOOST_TYPES_V1 = Object.freeze(["power", "toughness", "special"]);

const CORE_SLOTS = ["head", "chest", "legs", "boots", "weapon", "weapon2"];
const EPS = 1e-9;

/* ---------- état persistant (vit dans state.adventure.inventoryAuto) ---------- */

/* Nom d'une configuration (Norman, 2026-11-04 : « on doit pouvoir leur donner un nom ») : 24 caractères au plus, espaces compactés, jamais interprété comme du HTML côté client. */
const IDLE_LOADOUT_NOM_MAX_V1 = 24;
const IDLE_LOADOUT_ACC_MAX_V1 = 24;
function nomLoadoutV1(v) { return String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, IDLE_LOADOUT_NOM_MAX_V1); }
/* Dessin d'une configuration (Norman, 2026-11-12 : « choisir parmi une liste de dessins, pour que ce soit sur le bouton ») : un identifiant court (a-z, 0-9, _ et -, 32 caractères au plus) ; le catalogue des dessins est côté client (inventory-configs-v1.js), le serveur ne garde que l'identifiant, jamais du texte libre. */
function iconeLoadoutV1(v) { const t = String(v == null ? "" : v).toLowerCase(); return /^[a-z0-9_-]{1,32}$/.test(t) ? t : ""; }
function normalizeLoadoutV1(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};
  for (const slot of CORE_SLOTS) out[slot] = String(raw[slot] || "");
  out.accessories = casesAccLoadoutV1(raw.accessories);
  out.name = nomLoadoutV1(raw.name);
  /* Additif : le champ n'existe QUE s'il y a un dessin (une partie sans dessin garde exactement le même état qu'avant : parties de référence identiques). */
  const dessin = iconeLoadoutV1(raw.icon);
  if (dessin) out.icon = dessin;
  return out;
}
/* Une configuration sans aucune pièce (seulement un nom) est VIDE : l'équiper ne déséquipe jamais tout. */
function loadoutVideV1(lo) { return !lo || (!CORE_SLOTS.some((slot) => lo[slot]) && !(lo.accessories && lo.accessories.some(Boolean))); }
/* Accessoires d'une configuration (Norman, 2026-12-29 : « la copie des cases qu'on possède ») : une entrée par CASE, "" = case vide (l'équipement de cette case ne change pas) ; les vides de fin sont retirés. */
function casesAccLoadoutV1(v) {
  const out = (Array.isArray(v) ? v : []).slice(0, IDLE_LOADOUT_ACC_MAX_V1).map((x) => String(x || ""));
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}

/* Un filtre { types, items } nettoyé. */
function normalizeFilterV1(filtre) {
  const src = filtre && typeof filtre === "object" ? filtre : {};
  const types = {};
  for (const t of IDLE_LOOT_FILTER_TYPES_V1) if (src.types && src.types[t]) types[t] = true;
  const items = {};
  for (const [k, v] of Object.entries(src.items && typeof src.items === "object" ? src.items : {})) if (v) items[String(k)] = true;
  return { types, items };
}

const ZONE_ID_RE = /^[a-z0-9_-]{1,40}$/i;

/*
 * Filtres de butin PAR ZONE (2026-09-26, Norman : « les filtres de butin doivent être liés à la zone où on les active ; si je change de zone,
 * ça doit mettre le filtre adéquat »). `lootFilters` : zone -> filtre. `lootFilter` reste le filtre par défaut : celui des sauvegardes d'avant
 * (rien n'est perdu) et de toute zone sans réglage propre. Régler un filtre dans une zone crée le filtre de CETTE zone (copie du filtre en vigueur).
 */
export function idleInventoryFilterZoneV1(s, hint) {
  const h = String(hint || "");
  if (ZONE_ID_RE.test(h) && h !== "safe") return h;
  const sel = String(s?.selectedZone || "");
  if (ZONE_ID_RE.test(sel) && sel !== "safe") return sel;
  const last = String(s?.lastCombatZone || "");
  return ZONE_ID_RE.test(last) && last !== "safe" ? last : "tutorial";
}
function lootFilterOfZoneV1(cfg, zone) {
  return cfg.lootFilters[zone] || cfg.lootFilter;
}

/*
 * Objets filtrés : UN SEUL filtre pour toutes les zones (Norman, 2026-11-05 : « le filtre avancé doit sauvegarder ce qu'on a choisi » ; le filtre d'un objet précis suivait la zone, donc un changement de zone semblait tout décocher).
 * Les filtres par TYPE (casque, etc.) restent par zone. Migration : `lootItems` reçoit l'union des objets filtrés de l'ancien filtre par défaut et de TOUS les filtres de zone (rien n'est perdu) ;
 * les anciens emplacements sont vidés à chaque normalisation (sinon un objet décoché reviendrait).
 */
export function normalizeIdleInventoryAutoV1(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const { types, items } = normalizeFilterV1(src.lootFilter);
  const lootFilters = {};
  for (const [zone, filtre] of Object.entries(src.lootFilters && typeof src.lootFilters === "object" ? src.lootFilters : {}).slice(0, 80)) {
    if (ZONE_ID_RE.test(zone)) lootFilters[zone] = normalizeFilterV1(filtre);
  }
  const lootItems = {};
  if (src.lootItems && typeof src.lootItems === "object" && !Array.isArray(src.lootItems)) {
    for (const [k, v] of Object.entries(src.lootItems)) if (v) lootItems[String(k)] = true;
  }
  /* Restes de l'ancien format (sauvegarde d'avant, ancien client) : fusionnés dans le filtre commun, puis vidés à chaque normalisation : un objet décoché ne revient donc jamais. */
  Object.assign(lootItems, items);
  for (const f of Object.values(lootFilters)) Object.assign(lootItems, f.items);
  for (const k of Object.keys(items)) delete items[k];
  for (const f of Object.values(lootFilters)) f.items = {};
  const loadouts = Array.from({ length: IDLE_INVENTORY_LOADOUTS_MAX_V1 }, (_, i) => normalizeLoadoutV1(Array.isArray(src.loadouts) ? src.loadouts[i] : null));
  return {
    autoMerge: Boolean(src.autoMerge),
    autoBoost: Boolean(src.autoBoost),
    /* Réglages de la page 2 des options : fusion / boost automatiques des slots d'automerge (actifs par défaut). */
    mergeSlotsMerge: src.mergeSlotsMerge === undefined ? true : Boolean(src.mergeSlotsMerge),
    mergeSlotsBoost: src.mergeSlotsBoost === undefined ? true : Boolean(src.mergeSlotsBoost),
    /* Build .367 : A + clic / Auto Boost consomment (ré-appliquent) les boosts recyclés, ou les laissent. */
    consumeRecycled: src.consumeRecycled === undefined ? true : Boolean(src.consumeRecycled),
    /* Cases à cocher des trois boutons de transformation (Norman, 2026-12-16) : liste de types, séparés par des virgules (ex. "power,special"), dans l'ordre fixe power, toughness, special. Avant : un seul type. */
    autoTransform: autoTransformListeV1(src.autoTransform),
    mergeElapsed: Math.max(0, N(src.mergeElapsed, 0)),
    boostElapsed: Math.max(0, N(src.boostElapsed, 0)),
    lootFilter: { types, items },
    lootFilters,
    lootItems,
    loadouts,
    /* « Filtrer les titans » (PlayerSettings.filterTitan, éteint par défaut dans le jeu) : le filtre par type ne touche le butin des titans que si allumé. Absent quand éteint. */
    ...(src.filterTitan ? { filterTitan: true } : {}),
    /* « Unassign when swapping » (PlayerSettings.unassignWhenSwapping, éteint par défaut dans le jeu). Absent quand éteint. */
    ...(src.unassignWhenSwapping ? { unassignWhenSwapping: true } : {}),
    /* Norman (2026-11-14) : pièces équipées par une configuration qui venaient du COFFRE ; au changement de configuration elles y retournent (jamais dans le sac). Absent quand vide : une sauvegarde sans coffre garde exactement le même état qu'avant. */
    ...(coffreEquipesV1(src.coffreEquipes).length ? { coffreEquipes: coffreEquipesV1(src.coffreEquipes) } : {}),
    /* Set actif (Norman, 2026-11-15) : { index, avant (équipement d'avant l'activation), coffre (pièces tirées du coffre) } ; absent quand aucun set n'est actif (états d'avant inchangés). */
    ...(normalizeLoadoutActifV1(src.loadoutActif) ? { loadoutActif: normalizeLoadoutActifV1(src.loadoutActif) } : {})
  };
}
function normalizeLoadoutActifV1(v) {
  if (!v || typeof v !== "object") return null;
  const index = I(v.index, -1);
  if (index < 0 || index >= IDLE_INVENTORY_LOADOUTS_MAX_V1) return null;
  const av = v.avant && typeof v.avant === "object" ? v.avant : {};
  const avant = {};
  for (const slot of CORE_SLOTS) avant[slot] = String(av[slot] || "");
  avant.accessories = casesAccLoadoutV1(av.accessories);
  /* `touche` : les cases que le set a changées, les seules remises à la désactivation (absent pour un set activé avant : tout est remis). */
  const touche = Array.isArray(v.touche) ? v.touche.map(String).filter((c) => CORE_SLOTS.includes(c) || /^acc\d{1,2}$/.test(c)) : null;
  return { index, avant, coffre: coffreEquipesV1(v.coffre), ...(touche ? { touche } : {}) };
}
function coffreEquipesV1(v) { return (Array.isArray(v) ? v : []).map((x) => String(x)).filter(Boolean).slice(0, 40); }

function cfgV1(s) {
  s.inventoryAuto = normalizeIdleInventoryAutoV1(s.inventoryAuto);
  return s.inventoryAuto;
}

/* ---------- sources de bonus (lues directement dans l'état méta, sans import circulaire) ---------- */

/* Slots d'automerge : boutique EXP (1), perks 111/112, quirk 55, Sellout Shop (4) ; 8 au maximum. */
export function idleInventoryMergeSlotCountV1(state) {
  const exp = Math.min(1, Math.max(0, I(state?.bonuses?.expShop?.inventoryMergeSlot, 0)));
  const perks = idlePerkNiveauxV1(state);
  const quirks = idleQuirkNiveauxV1(state);
  const perk = Math.min(1, Math.max(0, I(perks[111], 0))) + Math.min(1, Math.max(0, I(perks[112], 0)));
  const quirk = Math.min(1, Math.max(0, I(quirks[55], 0)));
  const sellout = Math.min(4, Math.max(0, I(state?.selloutShop?.purchases?.inventoryMergeSlots, 0)));
  return Math.min(IDLE_INVENTORY_MERGE_SLOTS_MAX_V1, exp + perk + quirk + sellout);
}

/* Loadouts : « 2 Loadout Slots! » (x2), « Another Loadout Slot! » (x1), Sellout « Loadout Slot! » (7 achats). */
export function idleInventoryLoadoutSlotsV1(expPair, expThird, sellout) {
  return Math.min(IDLE_INVENTORY_LOADOUTS_MAX_V1, Math.min(1, Math.max(0, I(expPair, 0))) * 2 + Math.min(1, Math.max(0, I(expThird, 0))) + Math.min(7, Math.max(0, I(sellout, 0))));
}

/* Chance de recyclage : boutique EXP (+10 % par achat, plafond 50 %) + Basic Challenge (déjà calculé, 0-50 %). */
export function idleInventoryBoostRecycleChanceV1(expPurchases, challengeChance) {
  const exp = Math.min(IDLE_BOOST_RECYCLE_EXP_CAP_V1, Math.max(0, I(expPurchases, 0)) * IDLE_BOOST_RECYCLE_EXP_STEP_V1);
  return Math.max(0, Math.min(1, exp + Math.max(0, N(challengeChance, 0))));
}

/* Minuteur commun Auto Merge / Auto Boost (secondes). */
export function idleInventoryAutoIntervalSecondsV1(env) {
  const m = Math.max(0, N(env?.timerMultiplier, 1));
  return IDLE_INVENTORY_AUTO_BASE_SECONDS_V1 * (m > 0 ? m : 1);
}

function boostCtxV1(env) {
  const ctx = typeof env?.boostCtx === "function" ? env.boostCtx() : (env?.boostCtx || {});
  return ctx && typeof ctx === "object" ? ctx : {};
}

/* ---------- utilitaires d'inventaire ---------- */

function equippedSetV1(s) {
  const ids = new Set();
  for (const slot of CORE_SLOTS) if (s.equipment?.[slot]) ids.add(String(s.equipment[slot]));
  for (const id of Array.isArray(s.equipment?.accessories) ? s.equipment.accessories : []) if (id) ids.add(String(id));
  return ids;
}

function mergeSlotIdsV1(s) {
  const k = Math.max(0, I(s.mergeSlots, 0));
  return (Array.isArray(s.inventorySlots) ? s.inventorySlots.slice(0, k) : []).map(String).filter(Boolean);
}

/* Objets du sac (non équipés) dans l'ordre visuel des cases. */
function bagItemsInOrderV1(s) {
  const slots = idleAdventureSyncInventorySlotsV1(s);
  const byId = new Map(s.inventory.map((o) => [String(o.id), o]));
  const out = [];
  for (const id of slots) if (id && byId.has(String(id))) out.push(byId.get(String(id)));
  return out;
}

/* Ordre de priorité (image « Merge priority.png ») : équipement, accessoires, puis slots d'automerge. */
function priorityTargetIdsV1(s, includeMergeSlots) {
  idleAdventureSyncInventorySlotsV1(s);
  const ids = [];
  for (const slot of CORE_SLOTS) if (s.equipment?.[slot]) ids.push(String(s.equipment[slot]));
  for (const id of Array.isArray(s.equipment?.accessories) ? s.equipment.accessories : []) if (id) ids.push(String(id));
  if (includeMergeSlots) ids.push(...mergeSlotIdsV1(s));
  return ids.filter((id, i) => ids.indexOf(id) === i && s.inventory.some((o) => String(o.id) === id));
}

function bumpRevisionV1(s) {
  s.revision = Math.max(0, I(s.revision, 0)) + 1;
}

/* ---------- fusion (D + clic, Auto Merge) ---------- */

/*
 * Fusionne dans `targetId` tous les objets identiques du sac : jamais un objet protégé, jamais un
 * objet équipé, jamais un objet déjà au niveau 100 (« If an item is at level 100, Auto Merge will not
 * combine that item anymore » ; Build History : « D-clicking and Automerge will now merge items to
 * level 100. Any levels past 100 will be ignored »). Fusion réelle via merge() du moteur.
 */
function mergeSimilarIntoV1(s, targetId) {
  const target = s.inventory.find((o) => String(o.id) === String(targetId));
  if (!target || I(target.level, 0) >= 100) return 0;
  const equipped = equippedSetV1(s);
  const sources = bagItemsInOrderV1(s).filter((o) =>
    String(o.id) !== String(target.id) && o.definitionId === target.definitionId && !o.locked && !equipped.has(String(o.id)) && I(o.level, 0) < 100
  );
  let merged = 0;
  for (const src of sources) {
    if (I(target.level, 0) >= 100) break;
    try {
      idleAdventureMergeItemsV1(s, target.id, src.id);
      merged += 1;
    } catch (_) {
      break;
    }
  }
  return merged;
}

/* MacGuffin Fragments équipés : fusionne les copies du même type de la réserve (niveau sans plafond). */
function mergeMacguffinsV1(data) {
  if (!data || !Array.isArray(data.equipped) || !Array.isArray(data.inventory)) return 0;
  let merged = 0;
  for (const eq of data.equipped) {
    const copies = data.inventory.filter((f) => f && f.type === eq.type && f.uid !== eq.uid);
    for (const f of copies) {
      eq.level = macguffinMergeLevelV1(eq.level, f.level);
      data.inventory.splice(data.inventory.indexOf(f), 1);
      merged += 1;
    }
  }
  return merged;
}

export function idleInventoryRunAutoMergeV1(s, env) {
  const cfg = cfgV1(s);
  let merged = 0;
  for (const id of priorityTargetIdsV1(s, cfg.mergeSlotsMerge)) merged += mergeSimilarIntoV1(s, id);
  merged += mergeMacguffinsV1(env?.macguffins);
  if (merged) {
    idleAdventureSyncInventorySlotsV1(s);
    bumpRevisionV1(s);
  }
  return { merged };
}

/* ---------- boosts : recyclage, A + clic, Auto Boost ---------- */

/*
 * Recyclage d'un boost qui vient d'être consommé (`info` = état avant application) : avec la chance
 * `chance`, il revient dans la même case au palier inférieur (voir en-tête : sémantique déduite des
 * multiplicateurs x1,94 / x1,77 / x1,88 de la page Boost). Renvoie le nouveau boost ou null.
 */
export function idleInventoryRecycleBoostV1(s, info, chance, rng = Math.random) {
  if (!info || !(N(chance, 0) > 0)) return null;
  const idx = IDLE_ADVENTURE_BOOSTS.indexOf(N(info.strength, -1));
  if (idx <= 0) return null;
  if (s.inventory.some((o) => String(o.id) === String(info.id))) return null;
  if (!(rng() < chance)) return null;
  const nb = idleAdventureBoostV1(info.type, IDLE_ADVENTURE_BOOSTS[idx - 1]);
  nb.id = String(info.id);
  nb.level = 0;
  s.inventory.push(nb);
  idleAdventureRecordItemV1(s, nb);
  if (Array.isArray(s.inventorySlots) && info.slotIndex >= 0 && info.slotIndex < s.inventorySlots.length && !s.inventorySlots[info.slotIndex]) {
    s.inventorySlots[info.slotIndex] = nb.id;
  }
  return nb;
}

function boostInfoV1(s, id) {
  const b = s.inventory.find((o) => String(o.id) === String(id));
  if (!b || b.kind !== "boost") return null;
  const slots = Array.isArray(s.inventorySlots) ? s.inventorySlots : [];
  return { id: String(b.id), type: b.boostType, strength: N(b.strength, 0), slotIndex: slots.indexOf(String(b.id)) };
}

/*
 * Boosts utilisables par A + clic / Auto Boost : toutes les cases du sac, slots d'automerge compris (jeu, build 1260 : applyAllBoosts 3663 et infinityCubeAll 3687), ni protégés, ni
 * recyclés pendant la passe en cours quand le réglage « consumeRecycled » est coupé (`pass.skip`).
 */
function usableBoostIdsV1(s, pass) {
  const skip = pass?.skip;
  return bagItemsInOrderV1(s).filter((o) => o.kind === "boost" && !o.locked && !(skip && skip.has(String(o.id)))).map((o) => String(o.id));
}

/* État d'une passe A + clic / Auto Boost. */
function boostPassV1(cfg) {
  return { consume: cfg.consumeRecycled !== false, skip: new Set() };
}

/* Après un recyclage réussi : vrai si le boost doit être ré-appliqué tout de suite (réglage par défaut). */
function reapplyRecycledV1(pass, id) {
  if (!pass || pass.consume) return true;
  pass.skip.add(String(id));
  return false;
}

function roomV1(s, targetId, type) {
  const r = idleAdventureBoostRoomV1(s, targetId, type);
  return Number.isFinite(r) && r > EPS ? r : 0;
}

/* Applique chaque boost tant que la stat visée a de la marge ; un boost recyclé est ré-appliqué d'abord. */
function boostTargetV1(s, targetId, boostIds, env, rng, stats, pass) {
  const ctx = boostCtxV1(env);
  for (const id of boostIds) {
    for (;;) {
      const info = boostInfoV1(s, id);
      if (!info || !(roomV1(s, targetId, info.type) > 0)) break;
      try {
        idleAdventureApplyBoostItemV1(s, id, targetId, ctx);
      } catch (_) {
        break;
      }
      stats.applied += 1;
      if (!idleInventoryRecycleBoostV1(s, info, env?.boostRecycleChance, rng)) break;
      stats.recycled += 1;
      if (!reapplyRecycledV1(pass, id)) break;
    }
  }
}

function boostCubeV1(s, boostIds, env, rng, stats, pass) {
  const ctx = boostCtxV1(env);
  for (const id of boostIds) {
    for (;;) {
      const info = boostInfoV1(s, id);
      if (!info) break;
      try {
        idleAdventureCubeBoostItemV1(s, id, ctx);
      } catch (_) {
        break;
      }
      stats.cube += 1;
      if (!idleInventoryRecycleBoostV1(s, info, env?.boostRecycleChance, rng)) break;
      stats.recycled += 1;
      if (!reapplyRecycledV1(pass, id)) break;
    }
  }
}

export function idleInventoryRunAutoBoostV1(s, env, rng = Math.random) {
  const cfg = cfgV1(s);
  const stats = { applied: 0, recycled: 0, cube: 0 };
  const pass = boostPassV1(cfg);
  const targets = priorityTargetIdsV1(s, cfg.mergeSlotsBoost).filter((id) => {
    const o = s.inventory.find((x) => String(x.id) === id);
    return o && o.kind !== "boost";
  });
  for (const t of targets) boostTargetV1(s, t, usableBoostIdsV1(s, pass), env, rng, stats, pass);
  /*
   * Infinity Cube : « the cube being boosted if all other equipment is at maximum boost ».
   * Norman (2026-10-30) : « quand l'auto boost s'active, tous les boosts doivent finir quelque part, sur l'équipement ou dans le
   * cube : le sac se vide ». Le cube attendait que TOUTES les stats de tout l'équipement soient au maximum, même celles d'un type
   * dont le joueur n'a aucun boost. L'équipement et les slots d'automerge passent d'abord (ci-dessus) ; tout boost utilisable qui
   * reste (aucune marge pour son type, ou refusé par la cible) est absorbé par le cube.
   */
  if (s.cube?.unlocked) boostCubeV1(s, usableBoostIdsV1(s, pass), env, rng, stats, pass);
  if (stats.applied || stats.cube) {
    idleAdventureSyncInventorySlotsV1(s);
    bumpRevisionV1(s);
  }
  return stats;
}

/* ---------- transformation des boosts ---------- */

function replaceBoostV1(s, o, type, strength, level) {
  const nb = idleAdventureBoostV1(type, strength);
  nb.id = String(o.id);
  nb.level = Math.max(0, I(level, 0));
  if (o.locked) nb.locked = true;
  const i = s.inventory.indexOf(o);
  s.inventory[i] = nb;
  idleAdventureRecordItemV1(s, nb);
  return nb;
}

export function idleInventoryTransformBoostV1(s, itemId, type, env) {
  if (!env?.boostTransformUnlocked) throw new Error("TRANSFORMATION_BOOST_VERROUILLEE");
  if (!IDLE_BOOST_TYPES_V1.includes(type)) throw new Error("TYPE_BOOST_INVALIDE");
  const o = s.inventory.find((x) => String(x.id) === String(itemId));
  if (!o || o.kind !== "boost") throw new Error("BOOST_INVALIDE");
  if (o.locked) throw new Error("OBJET_VERROUILLE");
  if (o.boostType === type) throw new Error("BOOST_DEJA_DE_CE_TYPE");
  const idx = IDLE_ADVENTURE_BOOSTS.indexOf(N(o.strength, -1));
  if (idx < 0) throw new Error("BOOST_INVALIDE");
  /* Coût : un palier de moins (« e.g. 5->2, 200->100, 1k->500 ») sauf après la dernière complétion. */
  if (!env.boostTransformFree && idx === 0) throw new Error("BOOST_PALIER_MINIMUM");
  const strength = env.boostTransformFree ? IDLE_ADVENTURE_BOOSTS[idx] : IDLE_ADVENTURE_BOOSTS[idx - 1];
  /* « This also reduces the boost's level to 0 » (transformation manuelle). */
  const nb = replaceBoostV1(s, o, type, strength, 0);
  bumpRevisionV1(s);
  return { id: nb.id, type: nb.boostType, strength: nb.strength, level: nb.level };
}

/*
 * Tous les boosts du sac dans UNE couleur (Norman, 2026-12-04), après la dernière complétion du défi des 100 niveaux : même palier ; le niveau repart à 0,
 * comme avec Q/W/E (décision de Norman, 2026-12-04). Les boosts verrouillés ne bougent pas.
 */
export function idleInventoryTransformAllBoostsV1(s, type, env) {
  if (!env?.boostTransformFree) throw new Error("TRANSFORMATION_BOOST_VERROUILLEE");
  if (!IDLE_BOOST_TYPES_V1.includes(type)) throw new Error("TYPE_BOOST_INVALIDE");
  let transformed = 0;
  for (const o of s.inventory.slice()) {
    if (o.kind !== "boost" || o.locked || o.boostType === type || IDLE_ADVENTURE_BOOSTS.indexOf(N(o.strength, -1)) < 0) continue;
    replaceBoostV1(s, o, type, N(o.strength, 1), 0);
    transformed++;
  }
  if (transformed) bumpRevisionV1(s);
  return { type, transformed };
}

/* ---------- butin entrant : filtre, cube, transformation automatique ---------- */

/*
 * Type du filtre basique : les 5 slots d'armure/arme, sinon « accessory » pour tout objet équipable
 * en accessoire (anneaux, amulettes, objets spéciaux « accessory », Tutorial Cube). Boosts,
 * consommables et objets de déblocage (slot « special ») n'ont pas de type : jamais filtrés ainsi.
 */
function basicFilterTypeV1(o) {
  if (!o || o.kind === "boost" || o.kind === "quest" || o.consumable) return "";   /* objet de quête : « objets divers » (jamais filtré par type) */
  const place = idleAdventureEmplacementV1(o.slot);   /* bottes Edgy : des bottes ; armes tardives : des armes */
  if (CORE_SLOTS.includes(place)) return place;
  if (o.kind === "cube") return "accessory";
  if (o.slot === "special" || o.slot === "consumable") return "";
  return "accessory";
}

/*
 * Tri "Trier l'inventaire" (Norman, 2026-09-29) : « bijoux en premier, armes, tete, torse, jambes,
 * pieds, objets divers, boost (Power, Toughness et en dernier special ; dans chaque catégorie par numéro croissant). ». Réutilise EXACTEMENT la
 * classification de basicFilterTypeV1 (déjà la distinction du jeu réel entre les 5 slots d'armure/
 * arme et "accessory" -- le nom NGU pour tout ce qui n'est pas un de ces 5 slots, "bijoux" ici) :
 * aucune sous-distinction bague/amulette/breloque n'existe dans le modèle de données, donc aucune
 * n'est inventée. "" (boosts/consommables/objets spéciaux) devient "objets divers", juste avant les
 * boosts.
 */
/*
 * Nouvel ordre (Norman, 2026-10-03) : accessoires, puis objets divers (la clé Pissed Off Key...), puis MacGuffins, puis l'équipement (armes, tête, torse, jambes, pieds), puis les boosts.
 * Aucun MacGuffin ne vit encore dans le sac d'Aventure (les fragments ont leur propre réserve) : le rang leur est réservé pour le jour où l'un y entrera.
 */
const IDLE_SORT_INVENTORY_RANK_V1 = Object.freeze({ accessory: 0, weapon: 3, head: 4, chest: 5, legs: 6, boots: 7 });
function sortRankInventoryV1(o) {
  if (o && o.kind === "boost") {
    const i = IDLE_BOOST_TYPES_V1.indexOf(String(o.boostType || ""));
    return 8 + (i < 0 ? IDLE_BOOST_TYPES_V1.length : i);
  }
  if (o && (o.kind === "macguffin" || /^macguffin/i.test(String(o.definitionId || "")))) return 2;
  const t = basicFilterTypeV1(o);
  return t && IDLE_SORT_INVENTORY_RANK_V1[t] != null ? IDLE_SORT_INVENTORY_RANK_V1[t] : 1;
}

/*
 * Réordonne s.inventorySlots par catégorie (tri stable : deux objets de même catégorie gardent leur
 * ordre relatif actuel). Les slots d'automerge (les s.mergeSlots premières cases, curées à la main
 * par le joueur -- voir syncInventorySlotsAdventureV2/idle-adventure-v47.js) ne sont jamais touchés.
 */
function sortInventorySlotsV1(s) {
  const slots = idleAdventureSyncInventorySlotsV1(s);
  const cap = slots.length;
  const mergeSlots = Math.max(0, Math.min(cap, I(s.mergeSlots)));
  const byId = new Map((Array.isArray(s.inventory) ? s.inventory : []).map((o) => [String(o.id), o]));
  const ids = slots.slice(mergeSlots).filter(Boolean);
  const objet = (id) => byId.get(id);
  /*
   * Règles du tri (Norman, 2026-10-14) :
   *  1. Catégories : bijoux, objets divers, MacGuffins, ÉQUIPEMENT (armes, tête, torse, jambes, pieds), boosts.
   *  2. Équipement : les SETS côte à côte, jamais « casque 1, casque 2, torse 1, torse 2 » mais « casque 1, torse 1 » puis « casque 2, torse 2 » ; dans un set, arme, tête, torse, jambes, pieds. Les sets suivent l'ordre
   *     des zones (le plus ancien d'abord).
   *  3. Les exemplaires du MÊME objet (même définition ; pour un boost, même type et même numéro) sont toujours COLLÉS, bijoux compris : on voit tout de suite ce qui peut fusionner.
   *  4. Les objets verrouillés passent en tête, mais au niveau du GROUPE : si un objet verrouillé a des doubles, tout son groupe monte avec lui (jamais un verrouillé seul en haut et ses doubles plus loin). Pour l'équipement, un set qui
   *     contient une pièce verrouillée passe avant les autres sets.
   *  5. Boosts : par type (Power, Toughness, Special) puis numéro croissant.
   * Tri stable : à égalité, l'ordre actuel est conservé.
   */
  /* Bijoux d'une m�me famille (ex. les pendentifs de la for�t, normal ou � ascended �) : une seule famille, donc c�te � c�te (Norman, 2026-11-03). */
  const familleBijou = (id) => String(id || "").toLowerCase().replace(/^(ascended)+/, "").replace(/[^a-z0-9]/g, "");
  const cleGroupe = (o) => (o && o.kind === "boost" ? "b:" + String(o.boostType || "") + ":" + N(o.strength, 0) : (o && sortRankInventoryV1(o) === IDLE_SORT_INVENTORY_RANK_V1.accessory && /pendant/i.test(String(o.definitionId || "")) ? "f:" + familleBijou(o.definitionId) : "o:" + String((o && (o.definitionId || o.name)) || "")));
  /* Du plus puissant au moins puissant (Norman, 2026-11-03 : � quand on fait trier, les pendentifs de la for�t doivent �tre c�te � c�te, du plus puissant au moins puissant �) : � l'int�rieur d'un groupe de bijoux, niveau d�croissant, puis la version � ascended � d'abord ; les autres objets gardent leur ordre. */
  const puissanceBijou = (o) => (o && sortRankInventoryV1(o) === IDLE_SORT_INVENTORY_RANK_V1.accessory ? N(o.level, 0) : 0);
  const ascended = (o) => Number(/^ascended/i.test(String((o && o.definitionId) || "")));
  /* Norman (2026-11-03) : « les pendentifs ne sont pas classés par force : le plus petit, Pendentif de la forêt ; au-dessus, ascendant ; au-dessus, ascendant ascendant » : la force est le RANG dans la chaîne (0, 1, 2 « ascended »), le niveau ne départage que deux pendentifs du même rang. */
  const rangBijou = (o) => ((String((o && o.definitionId) || "").match(/ascended/gi)) || []).length;
  const cleSet = (o) => String((o && o.set) || "");
  const ordreSets = new Map();
  (Array.isArray(IDLE_ADVENTURE_ZONES) ? IDLE_ADVENTURE_ZONES : []).forEach((z, i) => { if (z && z.set && !ordreSets.has(z.set)) ordreSets.set(z.set, i); });
  const rangSet = (o) => (ordreSets.has(cleSet(o)) ? ordreSets.get(cleSet(o)) : 9999);
  const rangPiece = (o) => { const t = basicFilterTypeV1(o); const i = ["weapon", "head", "chest", "legs", "boots"].indexOf(t); return i < 0 ? 9 : i; };
  const estEquipement = (o) => sortRankInventoryV1(o) >= IDLE_SORT_INVENTORY_RANK_V1.weapon && sortRankInventoryV1(o) <= IDLE_SORT_INVENTORY_RANK_V1.boots;
  const bloc = (o) => (estEquipement(o) ? IDLE_SORT_INVENTORY_RANK_V1.weapon : sortRankInventoryV1(o));
  const verrou = (o) => Number(Boolean(o && o.locked));
  const groupeVerrouille = new Map(), setVerrouille = new Map(), premier = new Map(), position = new Map();
  ids.forEach((id, i) => {
    const o = objet(id), g = cleGroupe(o);
    position.set(id, i);
    if (verrou(o)) { groupeVerrouille.set(g, 1); if (estEquipement(o)) setVerrouille.set(cleSet(o), 1); }
    if (!premier.has(g)) premier.set(g, i);
  });
  const gv = (o) => groupeVerrouille.get(cleGroupe(o)) || 0;
  const sv = (o) => (estEquipement(o) ? setVerrouille.get(cleSet(o)) || 0 : 0);
  ids.sort((a, b) => {
    const oa = objet(a), ob = objet(b);
    const d = bloc(oa) - bloc(ob);
    if (d) return d;
    if (estEquipement(oa)) {
      return sv(ob) - sv(oa) || rangSet(oa) - rangSet(ob) || cleSet(oa).localeCompare(cleSet(ob)) || rangPiece(oa) - rangPiece(ob)
        || gv(ob) - gv(oa) || premier.get(cleGroupe(oa)) - premier.get(cleGroupe(ob)) || verrou(ob) - verrou(oa) || position.get(a) - position.get(b);
    }
    if (oa && oa.kind === "boost") {
      return gv(ob) - gv(oa) || N(oa.strength, 0) - N(ob.strength, 0) || premier.get(cleGroupe(oa)) - premier.get(cleGroupe(ob)) || verrou(ob) - verrou(oa) || position.get(a) - position.get(b);
    }
    return gv(ob) - gv(oa) || premier.get(cleGroupe(oa)) - premier.get(cleGroupe(ob)) || rangBijou(ob) - rangBijou(oa) || puissanceBijou(ob) - puissanceBijou(oa) || ascended(ob) - ascended(oa) || verrou(ob) - verrou(oa) || position.get(a) - position.get(b);
  });
  for (let i = mergeSlots; i < cap; i++) slots[i] = ids[i - mergeSlots] || "";
  s.inventorySlots = slots;
  return slots;
}

/* Filtre à modifier pour une zone : le sien, créé au besoin comme copie du filtre en vigueur (au plus 80 zones). */
function filterToEditV1(cfg, zone) {
  if (!cfg.lootFilters[zone]) {
    const base = lootFilterOfZoneV1(cfg, zone);
    cfg.lootFilters[zone] = { types: { ...base.types }, items: {} };
  }
  return cfg.lootFilters[zone];
}

/*
 * Type d'un objet pour le filtre (jeu, build 1260 : ItemNameDesc::makeLoot 3811 et suivantes) : 0 à 5 = armure, arme, accessoire ; 6, 7, 8 = boosts Power, Toughness, Special ; 10 = divers (consommables,
 * objets de déblocage, objets de quête, A Scrap of Paper) ; 11 = MacGuffin, jamais filtré par type. Le tri du sac garde basicFilterTypeV1.
 */
const BOOST_FILTER_TYPE_V1 = Object.freeze({ power: "boostPower", toughness: "boostToughness", special: "boostSpecial" });
function filterTypeV1(o) {
  if (!o || o.kind === "macguffin") return "";
  if (o.kind === "boost") return BOOST_FILTER_TYPE_V1[o.boostType] || "";
  if (o.kind === "cube") return "accessory";
  if (o.kind === "quest" || o.consumable || o.slot === "special" || o.slot === "consumable" || o.slot === "paper") return "misc";
  return basicFilterTypeV1(o);
}

function filteredV1(cfg, env, o, zone) {
  if (!o) return false;
  const filtre = lootFilterOfZoneV1(cfg, zone);
  if (env?.lootFilterImproved && cfg.lootItems[String(o.definitionId)]) return true;
  /* Butin d'un titan : le filtre amélioré s'applique toujours, le filtre par type seulement avec « filtrer les titans ». */
  if (env?.titanLoot && !cfg.filterTitan) return false;
  const t = filterTypeV1(o);
  if (env?.lootFilterBasic && t && filtre.types[t]) return true;
  return false;
}

/* Chaîne "power,special" (ou tableau) assainie : types connus, sans doublon, dans l'ordre de IDLE_BOOST_TYPES_V1. */
export function autoTransformListeV1(v) {
  const l = Array.isArray(v) ? v.map(String) : String(v == null ? "" : v).split(",");
  return IDLE_BOOST_TYPES_V1.filter((t) => l.includes(t)).join(",");
}

function autoTransformV1(s, cfg, env, o) {
  if (!o || o.kind !== "boost" || !env?.boostTransformFree || !cfg.autoTransform) return o;
  const types = cfg.autoTransform.split(",");
  /* Un boost déjà d'une couleur cochée ne change pas ; sinon il prend la première couleur cochée : on ne reçoit plus que les couleurs cochées. */
  if (types.includes(o.boostType)) return o;
  /* « Auto Transform does not reset the boost level » ; plus de perte de palier après la dernière complétion. */
  return replaceBoostV1(s, o, types[0], N(o.strength, 1), I(o.level, 0));
}

/*
 * Objet filtré déjà présent dans s.inventory : retiré, ou versé dans l'Infinity Cube si c'est un boost
 * et que « Filter Boosts into Infinity Cube! » est acheté (« boosts applied this way will not be
 * recycled » ; ni recyclage ni transformation automatique).
 */
/* Audit du Cube de l'infini (Norman, 2026-11-22 : « il faut que ce soit comme le jeu ») : ItemNameDesc::cubeFilter n'exige que Arbitrary.hasCubeFilter (achat « Filter Boosts into Infinity Cube! ») ; la puissance et la robustesse du cube comptent sans condition (InventoryController::cubePower) : un boost filtré est donc toujours versé dans le cube, même avant d'avoir trouvé le Cube. */
function disposeFilteredV1(s, o, env) {
  if (o.kind === "boost" && env?.filterBoostsIntoCube) {
    try {
      idleAdventureCubeBoostItemV1(s, o.id, boostCtxV1(env));
    } catch (_) { /* retiré juste en dessous */ }
  }
  s.inventory = s.inventory.filter((x) => x !== o);
  if (Array.isArray(s.inventorySlots)) s.inventorySlots = s.inventorySlots.map((id) => (String(id) === String(o.id) ? "" : id));
}

/*
 * Drop entrant (ITOPOD) avant son entrée dans le sac. Renvoie l'objet ajouté, { filtered: true } s'il a
 * été filtré, ou null si le sac est plein (même contrat que idleAdventureAddItemV1).
 */
export function idleInventoryReceiveDropV1(s, item, env) {
  const cfg = cfgV1(s);
  if (filteredV1(cfg, env, item, idleInventoryFilterZoneV1(s, env?.filterZone))) {
    idleAdventureRecordItemV1(s, item);
    if (item.kind === "boost" && env?.filterBoostsIntoCube) {
      s.inventory.push(item);
      disposeFilteredV1(s, item, env);
      return { filtered: true, cube: true };
    }
    return { filtered: true };
  }
  const added = idleAdventureAddItemV1(s, item);
  return added ? autoTransformV1(s, cfg, env, added) : null;
}

/*
 * Drops d'une action d'Aventure (kill de zone, titan) : objets apparus depuis `beforeIds`.
 * filteredIds (2026-09-27, Norman : « Quand un objet tombe et que le filtre est activé pour ce
 * type de pièce, le journal de combat doit indiqué (filtré) à côté de l'objet. ») : les id des
 * objets retirés ici existent encore dans le `drops` déjà renvoyé par applyIdleAdventureActionV47
 * (calculé AVANT ce filtrage) -- l'appelant (idle-ngu-progression.js) les recoupe pour marquer
 * chaque entrée correspondante `filtered:true` plutôt que de les faire disparaître du journal.
 */
export function idleInventoryProcessNewDropsV1(s, beforeIds, env) {
  const cfg = cfgV1(s);
  const before = beforeIds instanceof Set ? beforeIds : new Set(beforeIds || []);
  const out = { filtered: 0, cube: 0, transformed: 0, filteredIds: [] };
  const zone = idleInventoryFilterZoneV1(s, env?.filterZone);
  for (const o of s.inventory.slice()) {
    if (before.has(String(o.id))) continue;
    if (filteredV1(cfg, env, o, zone)) {
      if (o.kind === "boost" && env?.filterBoostsIntoCube) out.cube += 1;
      out.filteredIds.push(String(o.id));
      disposeFilteredV1(s, o, env);
      out.filtered += 1;
    } else if (autoTransformV1(s, cfg, env, o) !== o) {
      out.transformed += 1;
    }
  }
  return out;
}

export function idleInventoryIdsV1(s) {
  return new Set((Array.isArray(s?.inventory) ? s.inventory : []).map((o) => String(o.id)));
}

/* Boost manuel (glisser-déposer sur un objet ou sur le cube) : informations à relire après l'action. */
export function idleInventoryManualBoostBeforeV1(s, payload) {
  const a = String(payload?.action || payload?.mode || "");
  if (a !== "boost" && a !== "cube") return null;
  idleAdventureSyncInventorySlotsV1(s);
  return boostInfoV1(s, payload.boostId);
}

export function idleInventoryManualBoostAfterV1(s, info, env, rng = Math.random) {
  if (!info) return null;
  const nb = idleInventoryRecycleBoostV1(s, info, env?.boostRecycleChance, rng);
  return nb ? { recycled: true, id: nb.id, strength: nb.strength } : null;
}

/* ---------- loadouts ---------- */

function loadoutSaveV1(s, index, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  if (i < 0 || i >= Math.max(0, I(env?.loadoutSlots, 0))) throw new Error("LOADOUT_VERROUILLE");
  const eq = s.equipment || {};
  const nomGarde = cfg.loadouts[i] ? cfg.loadouts[i].name : "";
  const iconeGardee = cfg.loadouts[i] ? cfg.loadouts[i].icon : "";
  cfg.loadouts[i] = normalizeLoadoutV1({ ...eq, accessories: accessoireCasesV1({ ...s, equipment: X({ ...eq, accessories: eq.accessories || [] }) }), name: nomGarde, icon: iconeGardee });
  return { index: i, loadout: X(cfg.loadouts[i]) };
}

/*
 * Remplir ou vider UNE case d'une configuration (Norman, 2026-12-29 : « la copie des cases qu'on possède [...] si je ne place que 4 anneaux, il n'y a que les anneaux qui doivent changer »). itemId vide = case vide.
 * La même pièce (ou le même objet) ne figure qu'une fois : elle quitte son ancienne case. index -1 = « tout vider ».
 */
function loadoutSlotV1(s, index, slot, rang, itemId, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  if (i < 0 || i >= Math.max(0, I(env?.loadoutSlots, 0))) throw new Error("LOADOUT_VERROUILLE");
  const lo = cfg.loadouts[i] || normalizeLoadoutV1({ accessories: [] });
  if (slot === "tout") {
    for (const c of CORE_SLOTS) lo[c] = "";
    lo.accessories = [];
    cfg.loadouts[i] = lo;
    return { index: i, slot };
  }
  const acc = slot === "accessory";
  const k = I(rang, -1);
  if (acc ? (k < 0 || k >= Math.min(IDLE_LOADOUT_ACC_MAX_V1, accessorySlotsCapacityAdventureV1(s))) : !CORE_SLOTS.includes(slot)) throw new Error("SLOT_INVALIDE");
  if (slot === "weapon2" && !secondeArmeDebloqueeAdventureV1(s)) throw new Error("SECONDE_ARME_VERROUILLEE");
  const id = String(itemId || "");
  const tous = [...(s.inventory || []), ...Object.values(s.coffre || {})].filter((o) => o && o.id);
  if (id) {
    const o = tous.find((x) => String(x.id) === id);
    if (!o) throw new Error("OBJET_INTROUVABLE");
    if (!convientCaseLoadoutV1(s, o, slot)) throw new Error("SLOT_INVALIDE");
    const meme = (autre) => autre === id || Boolean(o.definitionId) && tous.find((x) => String(x.id) === autre)?.definitionId === o.definitionId;
    for (const c of CORE_SLOTS) if (lo[c] && meme(lo[c])) lo[c] = "";
    lo.accessories = lo.accessories.map((x) => (x && meme(x) ? "" : x));
  }
  if (acc) {
    while (lo.accessories.length <= k) lo.accessories.push("");
    lo.accessories[k] = id;
    lo.accessories = casesAccLoadoutV1(lo.accessories);
  } else lo[slot] = id;
  cfg.loadouts[i] = lo;
  return { index: i, slot, ...(acc ? { case: k } : {}), itemId: id };
}
function convientCaseLoadoutV1(s, o, slot) {
  if (o.kind === "boost" || o.kind === "quest" || o.consumable || idleAdventureObjetNonPortableV1(o) || (o.kind === "cube" && s.cube?.unlocked)) return false;
  const place = idleAdventureEmplacementV1(o.slot);
  if (slot === "accessory") return !["head", "chest", "legs", "boots", "weapon"].includes(place);
  return place === (slot === "weapon2" ? "weapon" : slot);
}

/* Renommer une configuration (même vide) : le nom seul ne change aucune pièce. */
function loadoutRenameV1(s, index, nom, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  if (i < 0 || i >= Math.max(0, I(env?.loadoutSlots, 0))) throw new Error("LOADOUT_VERROUILLE");
  const lo = cfg.loadouts[i] || normalizeLoadoutV1({ accessories: [] });
  lo.name = nomLoadoutV1(nom);
  cfg.loadouts[i] = lo;
  return { index: i, name: lo.name };
}

/* Choisir le dessin d'une configuration (même vide) : comme le nom, il ne change aucune pièce. */
function loadoutIconV1(s, index, icone, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  if (i < 0 || i >= Math.max(0, I(env?.loadoutSlots, 0))) throw new Error("LOADOUT_VERROUILLE");
  const lo = cfg.loadouts[i] || normalizeLoadoutV1({ accessories: [] });
  const dessin = iconeLoadoutV1(icone);
  if (dessin) lo.icon = dessin; else delete lo.icon;
  cfg.loadouts[i] = lo;
  return { index: i, icon: dessin };
}

/* Réorganiser : échange la configuration avec sa voisine (direction -1 = vers le haut, 1 = vers le bas), dans les emplacements débloqués seulement. */
function loadoutMoveV1(s, index, direction, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  const slots = Math.max(0, I(env?.loadoutSlots, 0));
  const j = i + (I(direction, 0) < 0 ? -1 : 1);
  if (i < 0 || i >= slots) throw new Error("LOADOUT_VERROUILLE");
  if (j < 0 || j >= slots) return { index: i, moved: false };
  const tmp = cfg.loadouts[i];
  cfg.loadouts[i] = cfg.loadouts[j];
  cfg.loadouts[j] = tmp;
  return { index: j, moved: true };
}

let dernierRetourCoffreV1 = 0;   /* nombre de pièces RENVOYÉES au coffre par le dernier équipement (même usage) */
let dernierRetraitCoffreV1 = 0;   /* nombre de pièces reprises au coffre par le DERNIER équipement (lu juste après l'appel, même exécution synchrone) */

/*
 * Sets ACTIVABLES (Norman, 2026-11-15) : un set ne remplace plus tout l'équipement.
 *  - ACTIVER un set : chaque pièce du set remplace la pièce équipée dans sa case ; une case VIDE du set ne change rien (ce qui était équipé avant reste équipé).
 *    L'équipement d'avant l'activation est mémorisé (cfg.loadoutActif.avant), ainsi que les pièces tirées du coffre (cfg.loadoutActif.coffre).
 *  - DÉSACTIVER le set actif (même bouton) : l'équipement d'avant est rééquipé et les pièces du set retournent d'où elles venaient (le coffre ou le sac).
 *  - Activer un autre set pendant qu'un set est actif : le premier est d'abord désactivé, puis le second activé à partir de l'équipement d'avant.
 */
function equipementAvantV1(w) {
  const eq = w.equipment || {};
  const out = {};
  for (const slot of CORE_SLOTS) out[slot] = String(eq[slot] || "");
  out.accessories = accessoireCasesV1(w).slice();
  return out;
}
/* Met l'anneau `id` dans la case k (déjà porté : il échange sa place ; sinon l'occupant de la case retourne au sac). */
function placerAccessoireLoadoutV1(w, k, id, gardes) {
  let cases = accessoireCasesV1(w);
  if (k >= cases.length || cases[k] === id || CORE_SLOTS.some((slot) => w.equipment[slot] === id)) return;
  if (!w.equipment.accessories.includes(id)) {
    libererMemeObjetV1(w, id, gardes);
    cases = accessoireCasesV1(w);
    if (cases[k]) idleAdventureUnequipItemV1(w, cases[k]);
  }
  try { equip(w, id, "accessory", k); } catch (_) { /* objet devenu inéquipable : case inchangée */ }
}
function dansSacV1(w, id) { return w.inventory.some((o) => String(o.id) === String(id)); }
function ecrireActifV1(w, actif) {
  const c = cfgV1(w);   /* cfgV1 recopie la configuration : on l'écrit sur la version courante */
  delete c.coffreEquipes;
  if (actif) c.loadoutActif = actif; else delete c.loadoutActif;
}
/* Le même objet ne peut pas être porté deux fois (moteur : OBJET_DEJA_EQUIPE) : avant de poser l'exemplaire voulu par un set, l'autre exemplaire porté retourne au sac (sauf s'il est lui-même voulu). */
function libererMemeObjetV1(w, id, gardes) {
  const cible = w.inventory.find((o) => String(o.id) === String(id));
  if (!cible || !cible.definitionId) return;
  const garde = new Set(gardes.map(String));
  const portes = equippedSetV1(w);
  for (const o of w.inventory) {
    const autre = String(o.id);
    if (autre !== String(id) && o.definitionId === cible.definitionId && portes.has(autre) && !garde.has(autre)) idleAdventureUnequipItemV1(w, o.id);
  }
}
function loadoutDesactiverV1(w) {
  const actif = cfgV1(w).loadoutActif;
  if (!actif) return false;
  const av = actif.avant;
  const voulusAvant = [...CORE_SLOTS.map((slot) => av[slot]), ...av.accessories].filter(Boolean);
  const touche = actif.touche ? new Set(actif.touche) : null;
  for (const slot of CORE_SLOTS) {
    if (touche && !touche.has(slot)) continue;
    const id = av[slot];
    if (id) {
      if (dansSacV1(w, id) && w.equipment[slot] !== id) { libererMemeObjetV1(w, id, voulusAvant); try { idleAdventureEquipItemV1(w, id, slot); } catch (_) { /* objet devenu inéquipable : case inchangée */ } }
    } else if (w.equipment[slot]) {
      idleAdventureUnequipItemV1(w, w.equipment[slot]);
    }
  }
  const nbCases = Math.max(accessoireCasesV1(w).length, av.accessories.length);
  for (let k = 0; k < nbCases; k++) {
    if (touche && !touche.has("acc" + k)) continue;
    const id = av.accessories[k] || "";
    if (id) {
      if (dansSacV1(w, id)) placerAccessoireLoadoutV1(w, k, id, voulusAvant);
    } else {
      const occupant = accessoireCasesV1(w)[k];
      if (occupant && !voulusAvant.includes(occupant)) idleAdventureUnequipItemV1(w, occupant);
    }
  }
  /* Les pièces tirées du coffre y retournent ; les autres restent dans le sac (elles n'en sont jamais sorties). Une pièce qui ne peut pas rentrer reste dans le sac. */
  for (const id of actif.coffre) {
    if (!dansSacV1(w, id)) continue;
    try { coffreDeposer(w, id); dernierRetourCoffreV1 += 1; } catch (_) { /* reste dans le sac */ }
  }
  ecrireActifV1(w, null);
  return true;
}

/* Active (ou désactive, si c'est le set actif) un set sur une copie de l'état Aventure ; renvoie la copie (le sac ne doit pas déborder). */
function loadoutApplyV1(s, index, env) {
  const cfg = cfgV1(s);
  const i = I(index, -1);
  if (i < 0 || i >= Math.max(0, I(env?.loadoutSlots, 0))) throw new Error("LOADOUT_VERROUILLE");
  const lo = cfg.loadouts[i];
  const w = X(s);
  dernierRetraitCoffreV1 = 0;
  dernierRetourCoffreV1 = 0;
  const actifAvant = cfgV1(w).loadoutActif;
  if (actifAvant && actifAvant.index === i) {   /* même set : on le DÉSACTIVE */
    loadoutDesactiverV1(w);
  } else {
    if (loadoutVideV1(lo)) throw new Error("LOADOUT_VIDE");
    if (actifAvant) loadoutDesactiverV1(w);
    const avant = equipementAvantV1(w);
    /* Norman (2026-11-04) : « quand on clique sur un set pour l'équiper, il doit automatiquement prendre les pièces nécessaires dans le coffre si elles y sont rangées » : chaque pièce voulue qui n'est plus dans le sac mais dans le Coffre est reprise (si le sac a de la place ; sinon elle reste au coffre et la case reste inchangée). */
    const retires = [];
    const voulues = [...CORE_SLOTS.map((slot) => lo[slot]), ...(lo.accessories || [])].filter(Boolean).map(String);
    for (const id of voulues) {
      if (dansSacV1(w, id)) continue;
      if (w.coffre && Object.values(w.coffre).some((it) => it && String(it.id) === id)) {
        try { coffreRetirer(w, id); dernierRetraitCoffreV1 += 1; retires.push(id); } catch (_) { /* sac plein : la pièce reste au coffre */ }
      }
    }
    for (const slot of CORE_SLOTS) {   /* case vide du set : rien à changer */
      const id = lo[slot];
      if (id && dansSacV1(w, id) && w.equipment[slot] !== id) {
        libererMemeObjetV1(w, id, voulues);
        try { idleAdventureEquipItemV1(w, id, slot); } catch (_) { /* objet devenu inéquipable : case inchangée */ }
      }
    }
    (lo.accessories || []).forEach((id, k) => { if (id && dansSacV1(w, id)) placerAccessoireLoadoutV1(w, k, String(id), voulues); });   /* case vide du set : l'anneau de cette case ne change pas */
    const apres = equipementAvantV1(w);
    const touche = CORE_SLOTS.filter((slot) => apres[slot] !== avant[slot]);
    for (let k = 0; k < Math.max(apres.accessories.length, avant.accessories.length); k++) if ((apres.accessories[k] || "") !== (avant.accessories[k] || "")) touche.push("acc" + k);
    ecrireActifV1(w, { index: i, avant, coffre: retires.slice(0, 40), touche });
  }
  if (idleAdventureInventoryUsedV1(w) > idleAdventureInventoryCapacityV1(w)) throw new Error("SAC_PLEIN");
  idleAdventureSyncInventorySlotsV1(w);
  bumpRevisionV1(w);
  return w;
}

/* ---------- minuteurs (appelé par le tick d'idle-ngu-progression.js) ---------- */

export function advanceIdleInventoryAutoV1(s, seconds, envFn, rng = Math.random) {
  if (!s || !(seconds > 0)) return null;
  const cfg = cfgV1(s);
  if (!cfg.autoMerge && !cfg.autoBoost) return null;
  const env = typeof envFn === "function" ? envFn() : envFn;
  const interval = idleInventoryAutoIntervalSecondsV1(env);
  const out = {};
  /*
   * 2026-10-31 (Norman : compte à rebours qui recule, 17, 16, 17, 16…) : les deux minuteurs sont d'abord AVANCÉS et remis à zéro dans `cfg`, puis les actions partent. Chaque action relit la configuration par cfgV1,
   * qui la RECOPIE (s.inventoryAuto devient un nouvel objet) : avancer `cfg` après une action écrivait dans un objet abandonné (le temps du second minuteur était perdu, ou son retour à zéro annulé : l'action repartait à
   * la synchro suivante avec un reste de 1 s). Les deux minuteurs ayant la même période, ils tombent presque toujours ensemble.
   */
  let lancerMerge = false;
  let lancerBoost = false;
  if (cfg.autoMerge && env?.autoMergeUnlocked) {
    cfg.mergeElapsed += seconds;
    if (cfg.mergeElapsed >= interval) { cfg.mergeElapsed %= interval; lancerMerge = true; }
  }
  if (cfg.autoBoost && env?.autoBoostUnlocked) {
    cfg.boostElapsed += seconds;
    if (cfg.boostElapsed >= interval) { cfg.boostElapsed %= interval; lancerBoost = true; }
  }
  /* Automatique : jamais annoncé dans « En direct » (Norman, 2026-11-21). */
  fluxMuetV1(() => {
    if (lancerMerge) out.merge = idleInventoryRunAutoMergeV1(s, env);
    if (lancerBoost) out.boost = idleInventoryRunAutoBoostV1(s, env, rng);
  });
  return out;
}

/* ---------- actions joueur : { action: "inventoryAuto", mode, ... } ---------- */

export function applyIdleInventoryAutoActionV1(state, payload, env, rng = Math.random) {
  const s = state.adventure;
  const cfg = cfgV1(s);
  const mode = String(payload?.mode || "");
  if (mode === "settings") {
    const out = {};
    if (payload.autoMerge !== undefined) {
      if (payload.autoMerge && !env?.autoMergeUnlocked) throw new Error("AUTO_MERGE_VERROUILLE");
      if (Boolean(payload.autoMerge) !== cfg.autoMerge) cfg.mergeElapsed = 0;
      cfg.autoMerge = out.autoMerge = Boolean(payload.autoMerge);
    }
    if (payload.autoBoost !== undefined) {
      if (payload.autoBoost && !env?.autoBoostUnlocked) throw new Error("AUTO_BOOST_VERROUILLE");
      if (Boolean(payload.autoBoost) !== cfg.autoBoost) cfg.boostElapsed = 0;
      cfg.autoBoost = out.autoBoost = Boolean(payload.autoBoost);
    }
    if (payload.mergeSlotsMerge !== undefined) cfg.mergeSlotsMerge = out.mergeSlotsMerge = Boolean(payload.mergeSlotsMerge);
    if (payload.mergeSlotsBoost !== undefined) cfg.mergeSlotsBoost = out.mergeSlotsBoost = Boolean(payload.mergeSlotsBoost);
    if (payload.consumeRecycled !== undefined) cfg.consumeRecycled = out.consumeRecycled = Boolean(payload.consumeRecycled);
    if (payload.unassignWhenSwapping !== undefined) cfg.unassignWhenSwapping = out.unassignWhenSwapping = Boolean(payload.unassignWhenSwapping);
    if (payload.filterTitan !== undefined) {
      if (payload.filterTitan && !env?.lootFilterBasic) throw new Error("FILTRE_BASIQUE_VERROUILLE");
      cfg.filterTitan = out.filterTitan = Boolean(payload.filterTitan);
    }
    if (payload.autoTransform !== undefined) {
      const brut = Array.isArray(payload.autoTransform) ? payload.autoTransform.map(String) : String(payload.autoTransform || "").split(",").filter(Boolean);
      if (brut.some((x) => !IDLE_BOOST_TYPES_V1.includes(x))) throw new Error("TYPE_BOOST_INVALIDE");
      const t = autoTransformListeV1(brut);
      if (t && !env?.boostTransformFree) throw new Error("TRANSFORMATION_AUTO_VERROUILLEE");
      cfg.autoTransform = out.autoTransform = t;
    }
    return out;
  }
  if (mode === "mergeAll") {
    const id = String(payload.itemId || payload.id || "");
    if (!s.inventory.some((o) => String(o.id) === id)) throw new Error("OBJET_INTROUVABLE");
    const merged = mergeSimilarIntoV1(s, id);
    if (merged) { idleAdventureSyncInventorySlotsV1(s); bumpRevisionV1(s); }
    return { id, merged };
  }
  if (mode === "boostAll") {
    const target = String(payload.targetId || payload.itemId || "");
    const stats = { applied: 0, recycled: 0, cube: 0 };
    const pass = boostPassV1(cfg);
    if (target === "cube") {
      if (!s.cube?.unlocked) throw new Error("CUBE_VERROUILLE");
      boostCubeV1(s, usableBoostIdsV1(s, pass), env, rng, stats, pass);
    } else {
      const o = s.inventory.find((x) => String(x.id) === target);
      if (!o || o.kind === "boost") throw new Error("BOOST_INVALIDE");
      boostTargetV1(s, target, usableBoostIdsV1(s, pass), env, rng, stats, pass);
    }
    if (stats.applied || stats.cube) { idleAdventureSyncInventorySlotsV1(s); bumpRevisionV1(s); }
    return stats;
  }
  if (mode === "transformAll") return idleInventoryTransformAllBoostsV1(s, String(payload.type || ""), env);
  if (mode === "transformBoost") return idleInventoryTransformBoostV1(s, payload.itemId || payload.id, String(payload.type || ""), env);
  if (mode === "loadoutSave") return loadoutSaveV1(s, payload.index, env);
  if (mode === "loadoutSlot") return loadoutSlotV1(s, payload.index, String(payload.slot || ""), payload.case, payload.itemId, env);
  if (mode === "loadoutRename")return loadoutRenameV1(s, payload.index, payload.name, env);
  if (mode === "loadoutIcon") return loadoutIconV1(s, payload.index, payload.icon, env);
  if (mode === "loadoutMove") return loadoutMoveV1(s, payload.index, payload.direction, env);
  if (mode === "loadoutApply") {
    /* Pendant le No Equipment Challenge on peut changer de tenue (Norman, 2026-10-17) : les pièces ne comptent pas, voir idleEquipementEffectifV1. */
    state.adventure = loadoutApplyV1(s, payload.index, env);
    return { index: I(payload.index, -1), equipment: X(state.adventure.equipment), fromCoffre: dernierRetraitCoffreV1, toCoffre: dernierRetourCoffreV1 };
  }
  if (mode === "lootFilterType") {
    if (!env?.lootFilterBasic) throw new Error("FILTRE_BASIQUE_VERROUILLE");
    const t = String(payload.slot || "");
    if (!IDLE_LOOT_FILTER_TYPES_V1.includes(t)) throw new Error("TYPE_FILTRE_INVALIDE");
    const zone = idleInventoryFilterZoneV1(s, payload.zone);
    const filtre = filterToEditV1(cfg, zone);
    if (payload.filtered) filtre.types[t] = true; else delete filtre.types[t];
    return { slot: t, zone, filtered: Boolean(filtre.types[t]) };
  }
  if (mode === "sortInventory") {
    if (!env?.sortInventoryUnlocked) throw new Error("TRI_INVENTAIRE_VERROUILLE");
    sortInventorySlotsV1(s);
    bumpRevisionV1(s);
    return { sorted: true };
  }
  /* « Clear ALL filters » du jeu (AllItemListController::clearFilter, build 1260) : plus aucun objet précis filtré ; les cases par type restent. */
  if (mode === "lootFilterClear") {
    if (!env?.lootFilterImproved) throw new Error("FILTRE_AMELIORE_VERROUILLE");
    const retires = Object.keys(cfg.lootItems).length;
    cfg.lootItems = {};
    return { retires };
  }
  if (mode === "lootFilterItem") {
    if (!env?.lootFilterImproved) throw new Error("FILTRE_AMELIORE_VERROUILLE");
    const d = String(payload.definitionId || "");
    /* L'Item List ne propose que les objets déjà découverts. */
    if (!s.itemList?.[d]?.seen) throw new Error("OBJET_NON_DECOUVERT");
    /* Un seul filtre d'objets pour toutes les zones (voir normalizeIdleInventoryAutoV1) ; `zone` reste dans la réponse pour les anciens clients. */
    const zone = idleInventoryFilterZoneV1(s, payload.zone);
    if (payload.filtered) cfg.lootItems[d] = true; else delete cfg.lootItems[d];
    return { definitionId: d, zone, filtered: Boolean(cfg.lootItems[d]) };
  }
  throw new Error("MODE_INVENTAIRE_AUTO_INCONNU");
}

/* ---------- snapshot client ---------- */

function nomDefinitionV1(s, definitionId) {
  const vivant = (Array.isArray(s.inventory) ? s.inventory : []).find((o) => o.definitionId === definitionId);
  if (vivant?.name) return String(vivant.name);
  const b = /^boost:(power|toughness|special):(\d+)$/.exec(String(definitionId));
  if (b) return `Boost ${b[1]} ${b[2]}`;
  try { return idleAdventureItemAtLevelV47(definitionId, 0).name; } catch (_) { return String(definitionId); }
}

/* Total des bonus d'une configuration (Norman, 2026-11-04 : « voir le total de bonus qu'on a avec ce stuff ») : Power et Endurance des pièces PRÉSENTES, PV = Power x 3 et Regen = Endurance x 0,03 comme le moteur, et chaque Special additionné par type. Une pièce absente du sac (fusionnée, jetée, à la garderie) compte dans `absentes`. */
function totalLoadoutV1(lo, byId, coffreById) {
  const ids = [...CORE_SLOTS.map((slot) => lo[slot]), ...(lo.accessories || [])].filter(Boolean).map(String);
  let power = 0, toughness = 0, absentes = 0, auCoffre = 0;
  const specials = {};
  for (const id of ids) {
    let o = byId.get(id);
    if (!o && coffreById && coffreById.has(id)) { o = coffreById.get(id); auCoffre += 1; }
    if (!o) { absentes += 1; continue; }
    power += N(o.power);
    toughness += N(o.toughness);
    if (Array.isArray(o.specialsAll) && o.specialsAll.length) {
      for (const sv of o.specialsAll) if (sv && sv.type) specials[String(sv.type)] = (specials[String(sv.type)] || 0) + N(sv.value);
    } else if (o.specialType && N(o.special) > 0) {
      specials[String(o.specialType)] = (specials[String(o.specialType)] || 0) + N(o.special);
    }
  }
  return { power, toughness, hp: power * 3, regen: toughness * 0.03, specials, absentes, auCoffre };
}

export function idleInventoryAutoSnapshotV1(s, env) {
  const cfg = normalizeIdleInventoryAutoV1(s?.inventoryAuto);
  const interval = idleInventoryAutoIntervalSecondsV1(env);
  const slots = Math.max(0, I(env?.loadoutSlots, 0));
  const byId = new Map((Array.isArray(s?.inventory) ? s.inventory : []).map((o) => [String(o.id), o]));
  const coffreById = new Map(Object.values(s?.coffre && typeof s.coffre === "object" ? s.coffre : {}).filter((o) => o && o.id).map((o) => [String(o.id), o]));
  const nom = (id) => (id && byId.has(String(id)) ? String(byId.get(String(id)).name || "") : (id && coffreById.has(String(id)) ? String(coffreById.get(String(id)).name || "") : ""));
  const zoneFiltre = idleInventoryFilterZoneV1(s, env?.filterZone);
  const filtreZone = lootFilterOfZoneV1(cfg, zoneFiltre);
  return {
    unlocked: {
      autoMerge: Boolean(env?.autoMergeUnlocked),
      autoBoost: Boolean(env?.autoBoostUnlocked),
      lootFilterBasic: Boolean(env?.lootFilterBasic),
      lootFilterImproved: Boolean(env?.lootFilterImproved),
      filterBoostsIntoCube: Boolean(env?.filterBoostsIntoCube),
      boostTransform: Boolean(env?.boostTransformUnlocked),
      boostTransformFree: Boolean(env?.boostTransformFree),
      autoTransform: Boolean(env?.boostTransformFree),
      sortInventory: Boolean(env?.sortInventoryUnlocked),
      doubleTap: Boolean(env?.doubleTapUnlocked),
      tripleTap: Boolean(env?.tripleTapUnlocked)
    },
    settings: {
      autoMerge: cfg.autoMerge,
      autoBoost: cfg.autoBoost,
      mergeSlotsMerge: cfg.mergeSlotsMerge,
      mergeSlotsBoost: cfg.mergeSlotsBoost,
      consumeRecycled: cfg.consumeRecycled,
      autoTransform: cfg.autoTransform,
      ...(cfg.filterTitan ? { filterTitan: true } : {}),
      ...(cfg.unassignWhenSwapping ? { unassignWhenSwapping: true } : {})
    },
    intervalSeconds: interval,
    mergeRemainingSeconds: cfg.autoMerge ? Math.max(0, interval - cfg.mergeElapsed) : null,
    boostRemainingSeconds: cfg.autoBoost ? Math.max(0, interval - cfg.boostElapsed) : null,
    boostRecycleChance: Math.max(0, N(env?.boostRecycleChance, 0)),
    mergeSlots: Math.max(0, I(s?.mergeSlots, 0)),
    mergeSlotsMax: IDLE_INVENTORY_MERGE_SLOTS_MAX_V1,
    loadoutSlots: slots,
    loadoutsMax: IDLE_INVENTORY_LOADOUTS_MAX_V1,
    ...(cfg.loadoutActif && cfg.loadoutActif.index < slots ? { loadoutActif: cfg.loadoutActif.index } : {}),   /* set actuellement activé (absent sinon) */
    /* Totaux de l'équipement PORTÉ en ce moment (Norman, 2026-12-01 : en modifiant une configuration, voir ce que l'équipement apporte et le voir changer quand on change une pièce) : même calcul que `total` d'une configuration. */
    totalPorte: totalLoadoutV1(normalizeLoadoutV1({ ...(s?.equipment || {}), accessories: Array.isArray(s?.equipment?.accessories) ? s.equipment.accessories : [] }), byId, coffreById),
    loadouts: cfg.loadouts.slice(0, slots).map((lo) => (lo ? {
      name: lo.name || "",
      ...(lo.icon ? { icon: lo.icon } : {}),   /* additif : absent sans dessin (réponses des parties de référence identiques) */
      vide: loadoutVideV1(lo),
      items: [...CORE_SLOTS.map((slot) => ({ slot, id: lo[slot], name: nom(lo[slot]) })), ...lo.accessories.map((id, k) => ({ slot: "accessory", ...(lo.accessories.includes("") ? { case: k } : {}), id, name: nom(id) }))].filter((x) => x.id),
      total: totalLoadoutV1(lo, byId, coffreById)
    } : null)),
    /* Filtre de la zone où se trouve le joueur (un changement de zone change le filtre affiché ET appliqué). */
    lootFilterZone: zoneFiltre,
    lootFilter: { types: X(filtreZone.types), items: Object.keys(cfg.lootItems) },
    lootFilterTypes: [...IDLE_LOOT_FILTER_TYPES_V1],
    filterable: env?.lootFilterImproved
      ? Object.entries(s?.itemList || {}).filter(([, v]) => v && v.seen).map(([d]) => ({ definitionId: d, name: nomDefinitionV1(s, d), filtered: Boolean(cfg.lootItems[d]) }))
      : []
  };
}
