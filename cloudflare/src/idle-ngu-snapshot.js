/*
 * NGU : instantané, achats, Money Pit, Défis et récompenses (audit d'architecture, 2026-10-16 : découpage de idle-ngu-progression.js).
 * Code extrait tel quel ; les fichiers voisins se référencent par import (les fonctions étant hissées, les imports circulaires entre ces fichiers sont sans danger :
 * aucun n'appelle les autres au chargement).
 */
import { gagnerOrV1 } from "./idle-totaux-v1.js";
import { nguActiveTiersV1, IDLE_NGU_TIERS_V1, IDLE_NGU_CATALOG_V1, nguParamsV1, IDLE_NGU_MAX_LEVEL_V1, nguEffectPctV1 } from "./idle-ngu-catalog-v1.js";
import { span } from "./idle-spans-v1.js";
import { IDLE_SELLOUT_SHOP_CATALOG_V1, idleSelloutShopEffectActiveV1, idleSelloutShopNextCostV1, idleSelloutShopLotV1, idleSelloutApplyEffectV1 } from "./idle-sellout-shop-v1.js";
import { idleAdventureSnapshotV47, idleAdventureEquipmentStatsV47, idleEquipementEffectifV1, IDLE_ADVENTURE_SPECIALS, idleAdventureAddItemV1, idleAdventureSpecialItemV1, idleAdventureBoostV1, applyIdleAdventureActionV47, idleAdventureRecordItemV1 } from "./idle-adventure-v47.js";
import { accessorySlotsCapacityAdventureV1, secondeArmeDebloqueeAdventureV1 } from "./idle-adventure-inventaire.js";
import { idleCardsSnapshotV1, idleCardsGrantChallengeMayoV1 } from "./idle-cards-v1.js";
import { idleYggIsMayoFruitV1, idleYggFruitUnlockedV1, idleYggExtraSnapshotV1 } from "./idle-yggdrasil-extra-v1.js";
import { macguffinSnapshotV1, macguffinPermanentPctV1 } from "./idle-macguffins-v1.js";
import { IDLE_PERKS_CATALOG_V1, perkBonusesV1, idlePerkByIdV1, idlePerkNextCostV1, idleEntreeBonusAffichageV1 } from "./idle-perks-v1.js";
import { idleDifficulteSuffisanteV1, IDLE_PERK_DIFFICULTE_V1, IDLE_QUIRK_DIFFICULTE_V1, idleWishAccessibleV1, idlePerkNiveauxV1, idleWishTracksActifsV1, idleRangDifficulteV1 } from "./idle-difficulty-gates-v1.js";
import { IDLE_QUIRKS_CATALOG_V1, idleQuirkByIdV1, idleQuirkNextCostV1 } from "./idle-quirks-v1.js";
import { systemesPerkOuvertsV1, systemesRequisPerkV1 } from "./idle-perks-systemes-v1.js";
import { idleWishByIdV1 } from "./idle-wishes-v1.js";
import { idleDaycareSnapshotV1, IDLE_DAYCARE_PERK_FRAGMENTS_V1 } from "./idle-daycare-v1.js";
import { idleMacguffinTypeV1, normalizeMacguffinDataV1 } from "./idle-macguffins-v1.js";
import { idleInventoryAutoSnapshotV1, idleInventoryIdsV1, idleInventoryProcessNewDropsV1 } from "./idle-inventory-auto-v1.js";
import { idleQuestingSnapshotV1, idleQuestQpMultiplierV1, idleQuestButterEnCoursV1 } from "./idle-questing-v1.js";
import { idleLoginCalendarSnapshotV1 } from "./idle-login-calendar-v1.js";
import { idsPortraitsDeChaineV1, idlePortraitsSnapshotV1 } from "./idle-portraits-v1.js";
import { idsSkinsDeChaineV1, skinsSnapshotV1 } from "./idle-daycare-skins-v1.js";
import { idleCookingSystemSnapshotV1 } from "./idle-cooking-v1.js";
import { idleWandoosXlUnlockedV1 } from "./idle-wandoos-os-v1.js";
import { nguLevelSumsV1, achievementsSnapshotV1, apBonusMultiplierV1, apWithBonusV1, avecPorteeBonusV1, gearPctV1, gearSpecialsV1, hackFxV1, idleAdventureCombatStatsV1, idleNguAugmentationsVisiblesV1, idleNguBonuses, idleNguBonusesLectureV1, idleNguViderValeursV1, nguFxV1, nguNumberCoefsV1, nguNumberRebirthV1, nguSpeedMultiplierV1, setNguAllocationV1, applyNguTargetsV1, syncIdleNguState, unlockInfo, expAvecMultiplicateurV1, expWithBonusV1 } from "./idle-ngu-bonus.js";
import { augmentationGoldCost, augmentationSecondsForNextLevel, augmentationSecondsBrutNextLevel, externalResourceAllocation, fractionProgressionSecondesV1, idleNguEffectiveResourceStatV1, idleNguResourceBudget, totalAllocated } from "./idle-ngu-ressources.js";
import { IDLE_NGU_AUGMENTATIONS, IDLE_NGU_BLOOD_RITUALS, IDLE_NGU_DIGGERS, IDLE_NGU_NEWBIE_OFFERS, IDLE_NGU_RESOURCE_PURCHASES, IDLE_NGU_SYSTEMS, IDLE_NGU_TRACKS, IDLE_NGU_YGG_FRUITS, MIN_REBIRTH_SECONDS, RESOURCE_KEYS, ressourceDecouverteV1, challengeCompletionsV1, challengeDefsForTierV1, challengePermanentBonuses, challengeTierV1, clamp, clone, int, nowMs, num } from "./idle-ngu-catalogues.js";
import { applyRebirthResetV56_, daycareFactorsV1, expShopSnapshotV1, idleNguDifficultyUnlockRequirementsV1, inventoryAutoEnvV1, resourceInfoV1 } from "./idle-ngu-actions.js";
import { idleCookingAjouterNomsV1 } from "./idle-cooking-noms-v1.js";
import { beardInfoV1, hackInfoV1, hackReductionsInfoV1 } from "./idle-ngu-pistes.js";
import { IDLE_AT_ORDRE_V1, beardActiveIdsV1, beardSlotsV1, beardTrackUnlocked, bloodMagicViewV1, finiOuNullV1, timeMachineViewV1, wandoosViewV1, wishSlotCountV1, wishSlotsSnapshotV1, wishFiltresInfoV1 } from "./idle-ngu-pistes.js";
import { towerProchainsButinsV1, IDLE_MONEY_PIT_HISTORIQUE_MAX_V1, castBloodSpell, createTrollStateV1, diggerLaboVisibleV1, diggerViewV1, ritualUnlocked, bloodParSecondeV1, pitGrainesGrenadeV1, yggMaxTier, yggTierUpgradeCost, apercuYggFruitV1, memoriserDiggersV1 } from "./idle-ngu-systemes.js";
import { idleInfobullesTitansV1, idleInfobullesZonesV1, idleObjetsAvecEchelleBossV1 } from "./idle-infobulles-aventure-v1.js";
import { IDLE_WANDOOS_OS_V1, RICH_JERKS_COST_EXP_V1, RICH_JERKS_PCT_PER_LEVEL_V1, idleTheEndFinalHackSnapshotV1 } from "./idle-ngu-etat.js";
/* Fruit à découvrir (anti-spoil, règle n°2) : les fruits de Mayo (système Cards), le Fruit of Numbers (5e complétion du défi Troll), le Fruit of Rage (ITOPOD), le Fruit of MacGuffin α (forme finale de Walderp) et le Fruit of Quirks (Titan 6) n'apparaissent qu'une fois obtenus, même Yggdrasil découvert. */const yggFruitSecretV1 = (id) => idleYggIsMayoFruitV1(id) || id === "numbers" || id === "rage" || id === "macguffinAlpha" || id === "quirks";

function nguSnapshotV1(state, context) {
  const s = state.systems.ngu;
  const active = nguActiveTiersV1(state.difficulty);
  const speeds = { energy: nguSpeedMultiplierV1(state, "energy"), magic: nguSpeedMultiplierV1(state, "magic") };
  const tiers = {};
  /* Lu dans le jeu, build 1260, 2026-11-17 : NGUController::updateCapButton : le bouton Cap n'existe que si PlayerSettings.beastOn (posé par ItemController::consumeItem quand on consomme le Heroic Sigil, id 292 = Questing débloqué). */
  const capVisible = Boolean(state.systems.questing?.unlocked);
  /* Anti-spoil (règle n°2, balayage en ligne 2026-10-06) : jamais un palier de difficulté inactif dans la réponse (Evil/Sadistic), ni la liste des NGU tant que le système n'est pas découvert. */
  for (const tier of IDLE_NGU_TIERS_V1) {
    if (!active.includes(tier)) continue;
    if (!s.unlocked) { tiers[tier] = []; continue; }
    tiers[tier] = IDLE_NGU_CATALOG_V1.map(def => {
      const n = s.data.ngus[tier][def.id];
      const params = nguParamsV1(tier, def.id);
      const power = Math.max(1, idleNguEffectiveResourceStatV1(state, def.resource, "power"));
      const alloc = Math.max(0, num(n.allocation, 0));
      const rate = alloc * power * speeds[def.resource];
      const perLevel = params.baseCost * (n.level + 1);
      /*
       * Info-bulle du jeu (NGUController::displayTooltip, build 1260) : « Multiplies ... by X% per level » (currentBoostFactor du palier affiché), « Normal Bonus / Evil Bonus / SADISTIC Bonus / Total Bonus »
       * (ratio x 100 de chaque palier ; seulement les paliers déjà atteints, jamais un palier inactif : règle n°2) et « diminishing returns after level N » (le soft cap du palier affiché).
       * Respawn : le ratio est le temps d'apparition restant (1 - réduction). Le temps restant (Time Remaining) est déjà la durée du tuyau (secondsPerLevel).
       */
      let totalRatio = 1;
      const bonusPaliers = active.length > 1 ? active.map(t => {
        const pct = nguEffectPctV1(t, def.id, s.data.ngus[t][def.id].level);
        const ratio = def.id === "respawn" ? Math.max(0, 1 - pct / 100) : 1 + pct / 100;
        totalRatio *= ratio;
        return [t, Math.round(ratio * 1e6) / 1e4];
      }) : null;
      return {
        parNiveau: params.pct,
        ...(params.softCap != null ? { softCap: params.softCap } : {}),
        ...(bonusPaliers ? { bonusPaliers, bonusTotal: Math.round(totalRatio * 1e6) / 1e4 } : {}),
        id: def.id,
        name: def.name,
        effect: def.effect,
        resource: def.resource,
        level: n.level,
        allocation: alloc,
        target: Math.floor(num(n.target, 0)) < 0 ? -1 : Math.floor(num(n.target, 0)),
        progress: n.level >= IDLE_NGU_MAX_LEVEL_V1 ? 0 : Math.max(0, Math.min(1, n.work / (n.level + 1))),
        effectPct: nguEffectPctV1(tier, def.id, n.level),
        secondsPerLevel: rate > 0 ? perLevel / rate : null,
        baseCost: params.baseCost,
        /* Plafond d'allocation (bouton « Cap » de chaque NGU, visible une fois Questing débloqué) : calculé ICI, le client ne refait aucune formule. */
        ...(capVisible ? { plafond: nguPlafondAllocationV1(params.baseCost, n.level, power, speeds[def.resource]) } : {})
      };
    });
  }
  return {
    tier: s.data.tier,
    activeTiers: active,
    maxLevel: IDLE_NGU_MAX_LEVEL_V1,
    unlocked: Boolean(s.unlocked),
    magicUnlocked: Boolean(ressourceDecouverteV1(state, "magic")),
    advance: { energy: Boolean(s.data.advance?.energy), magic: Boolean(s.data.advance?.magic) },
    speedMultiplier: speeds,
    tiers,
    effects: clone(nguFxV1(state))
  };
}

/* Consommables en cours ou en réserve (effets de la boutique AP, de la roue et des sets) : secondes restantes des potions et charmes, potions « jusqu'au Rebirth », réserves (Poop, Beast Butter, pilules, stylos). */
function consommablesSnapshotV1(state) {
  const fx = state.selloutEffects && typeof state.selloutEffects === "object" ? state.selloutEffects : {};
  const restant = {};
  for (const k of ["energyPower", "magicPower", "r3Power", "energyBars", "magicBars", "luck", "macguffinMuffin", "mayoInfuser"]) {
    const v = num(fx.remaining && fx.remaining[k], 0);
    if (v > 0) restant[k] = Math.ceil(v);
  }
  const beta = {};
  for (const k of ["energyPower", "magicPower", "r3Power"]) if (fx.beta && fx.beta[k]) beta[k] = true;
  const reserve = {};
  for (const k of ["poop", "beastButters", "bluePills", "blackPens"]) {
    const v = Math.floor(num(fx[k], 0));
    if (v > 0) reserve[k] = v;
  }
  /* Graines (monnaie d'Yggdrasil, Norman 2026-10-23 : « la valise nous montre les seeds ») : seulement s'il y en a. */
  const graines = Math.floor(num(state.currencies && state.currencies.seeds, 0));
  if (graines > 0) reserve.seeds = graines;
  const potions = {};
  for (const [k, v] of Object.entries(fx.stock && typeof fx.stock === "object" ? fx.stock : {})) {
    const n = Math.floor(num(v, 0));
    if (n > 0) potions[k] = n;
  }
  /* Little Blue Pill : réglage buffedKillsOn (lu dans le jeu, build 1260, 2026-11-17), champ présent seulement quand actif. */
  return fx.buffedKillsOn === true ? { restant, beta, reserve, potions, pilulesActives: true } : { restant, beta, reserve, potions };
}

/* Un système est « ouvert » quand il est découvert ; la ressource 3 par ressourceDecouverteV1. */
function systemeOuvertPerkV1(state) {
  /* La magie (Blood Magic) et la ressource 3 se découvrent « une fois pour toutes » (ressourceDecouverteV1) : leurs atouts ne disparaissent pas après un Rebirth qui remet le drapeau du système à zéro. */
  return (id) => (id === "r3" ? ressourceDecouverteV1(state, "r3") : id === "bloodMagic" ? ressourceDecouverteV1(state, "magic") : Boolean(state.systems && state.systems[id] && state.systems[id].unlocked));
}

/*
 * Plafond d'allocation d'un NGU (lu dans le jeu, build 1260, 2026-11-17 : AllNGUController::energyNGUCapAmount / magicNGUCapAmount) : l'énergie (ou la magie) qui fait gagner UN niveau par tick (50 par seconde) :
 * diviseur x (niveau + 1) / (puissance x vitesse totale). Dans le jeu le diviseur par tick est baseCost x 50 (ici baseCost est en secondes) et la vitesse totale contient déjà le x3 du défi Troll (Sadistic pour
 * l'énergie, normal pour la magie : nguSpeedMultiplierV1) : le « bonus Troll » du plafond n'est donc pas une constante à part, il vient de cette vitesse. Plafonné à Character::hardCap (9e18), au moins 1.
 * Le pourcentage du NGU Cap Modifier (PlayerSettings.nguCapModifier, réglage du joueur) s'applique côté client avant ce plafond (voir ngu-labo-v1.js).
 */
export function nguPlafondAllocationV1(baseCost, level, power, speed) {
  const brut = (50 * baseCost * (Math.max(0, level) + 1)) / (power * speed);
  if (!(brut < 9e18)) return 9e18;
  return brut <= 1 ? 1 : Math.floor(brut);
}

/*
 * « Cap all » énergie / magie (Norman, 2026-11-17). Lu dans le jeu, build 1260, 2026-11-17 : AllNGUController::capAllEnergy / capAllMagic : (1) NGUController::removeAll sur TOUS les NGU de la ressource (leur allocation
 * revient au libre) ; (2) dans l'ordre de la liste, pour chaque NGU dont AllNGUController::reachedTarget est faux (palier actif : Target -1 = ignoré, Target 0 = jamais atteint, niveau >= Target = atteint), NGUController::cap
 * avec l'énergie restante. NGUController::cap : n = ceil(plafond / libre) ; part = plafond / n (division entière) ; montant = (long)(float(part) x 1,0000020265579224), +1 si pas de dépassement, borné au libre.
 * Plafond = AllNGUController::energyNGUCapAmount x PlayerSettings.nguCapModifier (réglage du joueur, passé par le client : `modifier`, 0,01 à 3 : AllNGUController::parseNGUModInput, 1 à 300 %), borné à Character::hardCap (9e18) et au moins 1.
 * Boutons visibles seulement si PlayerSettings.beastOn (Questing débloqué), comme le bouton Cap de chaque NGU : AllNGUController::updateCapMods.
 */
export function nguPlafondBrutV1(baseCost, level, power, speed) {
  return (50 * baseCost * (Math.max(0, level) + 1)) / (power * speed);
}
export function nguMontantCapV1(brut, modifier, libre) {
  let pl = brut * modifier;
  pl = !(pl < 9e18) ? 9e18 : pl <= 1 ? 1 : Math.floor(pl);
  if (!(libre > 0)) return 0;
  const parts = Math.ceil(pl / libre);
  const part = Math.floor(pl / parts);
  const m = Math.floor(Math.fround(Math.fround(part) * Math.fround(1.0000020265579224))) + 1;
  return Math.max(0, Math.min(m, libre));
}
export function capAllNguV1(state, resource, modifierBrut, context = {}) {
  const s = state.systems.ngu;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  if (resource !== "energy" && resource !== "magic") throw new Error("RESSOURCE_INVALIDE");
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  if (!state.systems.questing?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const modifier = Number.isFinite(Number(modifierBrut)) ? Math.max(0.01, Math.min(3, Number(modifierBrut))) : 1;
  const tier = s.data.tier;
  const defs = IDLE_NGU_CATALOG_V1.filter(d => d.resource === resource);
  for (const def of defs) setNguAllocationV1(state, def.id, 0, context);
  const power = Math.max(1, idleNguEffectiveResourceStatV1(state, resource, "power"));
  const speed = nguSpeedMultiplierV1(state, resource);
  const placed = {};
  for (const def of defs) {
    const n = s.data.ngus[tier][def.id];
    const cible = Math.floor(Number(n.target) || 0);
    if (cible < 0 || (cible !== 0 && n.level >= cible)) continue;
    const libre = Math.floor(Math.max(0, Number(state.resources[resource].current) || 0));
    const montant = nguMontantCapV1(nguPlafondBrutV1(nguParamsV1(tier, def.id).baseCost, n.level, power, speed), modifier, libre);
    if (montant > 0) placed[def.id] = setNguAllocationV1(state, def.id, montant, context, tier).allocation;
  }
  applyNguTargetsV1(state);
  return { resource, placed };
}

export function idleNguSnapshot(raw, context = {}, now = Date.now()) {
  const state = syncIdleNguState(raw, context, now);
  /* L'état est avancé : la suite ne fait que le LIRE pour construire la vue du client (portée de bonus : voir idleNguBonuses). */
  return avecPorteeBonusV1(state, () => span("snapshot:construire", () => construireSnapshotNguV1(state, context, now)));
}

/*
 * Défis (Norman, 2026-10-28 : « Défis ne doit apparaître qu'après 3 minutes ; ça fait un rebirth et ça n'est pas autorisé avant 3 minutes »). Lancer un défi fait renaître (wiki NGU, page Challenges) : le menu n'existe pas tant que le run n'a pas duré le minimum d'un Rebirth
 * (180 s, moins le souhait 20). Un défi déjà en cours garde son menu (pour pouvoir l'arrêter). Même règle au lancement, dans l'action du joueur (agirProgressionSorealIdle, idle-runtime-actions.js).
 */
export function defiTropTotV1(state, now) {
  if (state.challenge?.active) return false;
  const maintenant = Number.isFinite(Number(now)) ? Number(now) : Date.now();
  const secondes = Math.max(0, (maintenant - num(state.runStartedAt, 0)) / 1000);
  return secondes < minRebirthSecondsV1(state);
}

/* Difficultés proposées à la Renaissance. Anti-spoil : champ absent tant qu'il n'y a rien à choisir (Evil jamais débloqué), et pendant un défi (le changement y est refusé). */
function champDifficultesRenaissanceV1(state, context) {
  if (state.challenge?.active) return {};
  const req = idleNguDifficultyUnlockRequirementsV1(state, context);
  const actuelle = state.difficulty || "normal";
  const liste = ["normal"];
  if (req.difficile.met || actuelle !== "normal") liste.push("difficile");
  if (req.extreme.met || actuelle === "extreme") liste.push("extreme");
  return liste.length > 1 ? { difficultesRenaissance: liste } : {};
}

/*
 * Rappels avant Renaissance, comme dans le jeu (RebirthReminders 2743 / 2745, relu 2026-12-08) : puits prêt (ouvert, pas servi ce run, plus de 1 000 Or, délai écoulé), fruit récoltable,
 * Sang à dépenser (aucun sort automatique actif) et titans 1 à 3 disponibles. Anti-spoil (règle n°2) : uniquement des systèmes ouverts et des titans déjà accessibles dans la réponse.
 */
export function rappelsRenaissanceV1(state, titans, now) {
  const instant = nowMs(now);
  const puits = state.systems.moneyPit;
  const ygg = state.systems.yggdrasil;
  const sang = state.systems.bloodMagic;
  const sorts = sang?.data?.spells || {};
  return {
    puits: Boolean(puits?.unlocked) && Math.max(0, int(puits.data?.tossesThisRun, 0)) === 0 && num(state.currencies.gold, 0) > 1000 && instant >= Math.max(0, num(puits.data?.nextAt, 0)),
    fruits: Boolean(ygg?.unlocked) && Object.values(ygg.data?.fruits || {}).some((x) => Boolean(x?.active) && num(x.growthHours, 0) >= 1),
    sang: sang?.unlocked && !sorts.autoNumberBoost && !sorts.autoCounterfeitGold ? Math.max(0, num(state.currencies.blood, 0)) : 0,
    titans: (Array.isArray(titans) ? titans : []).filter((t) => ["t1", "t2", "t3"].includes(t.id) && t.progressionUnlocked && instant >= num(t.state?.nextAt, 0)).map((t) => String(t.nomComplet || t.name))
  };
}

function construireSnapshotNguV1(state, context, now) {
  const vue = {
    version: state.version,
    saveSchema: state.saveSchema,
    resources: Object.fromEntries(Object.entries(clone(state.resources)).map(([id, r]) => [
      id,
      { ...r, capBase: r.cap, cap: idleNguEffectiveResourceStatV1(state, id, "cap") }
    ])),
    resourceInfo: Object.fromEntries(
      RESOURCE_KEYS.filter(resource => !(resource === "magic" && !ressourceDecouverteV1(state, "magic")) && !(resource === "r3" && !state.systems.hacks?.unlocked))
        .map(resource => [resource, resourceInfoV1(state, resource, context)])
    ),
    resourceBudget: Object.fromEntries(
      RESOURCE_KEYS.map(resource=>[resource,idleNguResourceBudget(state,resource,context)])
    ),
    currencies: clone(state.currencies),
    records: clone(state.records),
    rebirth: { ...clone(state.rebirth), preview: { ...clone(state.rebirth.preview), nguNumberBonusAffiche: nguNumberRebirthV1(state, 1), nguNumberCoefs: nguNumberCoefsV1(state) }, pitInutilise: Boolean(state.systems.moneyPit?.unlocked) && Math.max(0, Math.trunc(Number(state.systems.moneyPit?.data?.tossesThisRun) || 0)) === 0 && nowMs(now) >= Math.max(0, Number(state.systems.moneyPit?.data?.nextAt) || 0) },
    difficulty: state.difficulty,
    ...champDifficultesRenaissanceV1(state, context),
    difficultyPeaks: clone(state.difficultyPeaks),
    /* difficultyUnlockRequirements et earlyGameTimeline ne sont plus envoyés au client (audit du 2026-10-10, IDLE-AUDIT-GP-002) : le client ne les lit pas, et ils listaient les boss à battre pour débloquer chaque système. */
    challenge: clone(state.challenge),
    /* Minimum de run avant de LANCER un défi (secondes ; 180 moins le souhait 20) : la page grise « Jouer » jusque-là et l'allume à l'heure du serveur (Norman, 2026-11-09). Même valeur que le refus du moteur (defiTropTotV1). */
    challengeMinSecondes: minRebirthSecondsV1(state),
    challengeDefinitions: challengeSnapshotDefinitions(state,context),
    challengeBonuses: challengePermanentBonuses(state),
    bank: clone(state.bank),
    /*
     * 4G's Sellout Shop : le client ne doit jamais recalculer une formule
     * de coût lui-même — chaque entrée porte déjà son coût réel pour le
     * PROCHAIN achat (ou null si au plafond), calculé ici une seule fois.
     */
    selloutShop: {
      purchases: clone(state.selloutShop.purchases),
      unlockedEver: Boolean(state.selloutShop.unlockedEver),
      /* Anti-spoil (règle n°2, balayage en ligne 2026-10-06) : pas de catalogue tant que la boutique n'est pas ouverte ; jamais un achat réservé à une difficulté supérieure en Normal (sauf déjà acheté). */
      catalog: IDLE_SELLOUT_SHOP_CATALOG_V1.filter((item) => state.selloutShop.unlockedEver && articleApRessourceVisibleV1(state, item.id) && !(item.minDifficulty && (state.difficulty || "normal") === "normal" && int(state.selloutShop.purchases[item.id], 0) === 0)).map((item) => {
        const purchased = Math.max(0, int(state.selloutShop.purchases[item.id], 0));
        return {
          id: item.id,
          category: item.category,
          name: item.name,
          effect: item.effect,
          max: item.max,
          qty: item.qty || 0,
          purchased,
          /* ANTI-SPOIL : un achat réservé à une difficulté supérieure (emplacement d'accessoire maléfique) n'apparaît pas tant que le joueur est en Normal (sauf s'il l'a déjà acheté) ; son texte révélerait la difficulté. */
          effectActive: idleSelloutShopEffectActiveV1(item) && !(item.minDifficulty && (state.difficulty || "normal") === "normal" && purchased === 0),
          nextCost: idleSelloutShopNextCostV1(item, purchased),
          /* Emplacements d'inventaire : achat groupé du jeu (10, ou ce qu'il reste) quand il en reste au moins deux. */
          ...(idleSelloutShopLotV1(item, purchased, 10).nombre > 1 ? { lot: idleSelloutShopLotV1(item, purchased, 10) } : {})
        };
      })
    },
    /* Audit 2026-11-14 (règle n°2) : « facteursStats » (libellés de tous les systèmes, verrouillés compris) n'est lu que par le moteur (panneau Détail, idle-runtime-boss.js) : il ne part plus dans la réponse. */
    bonuses: (function(b){ const c = Object.assign({}, b); delete c.facteursStats; return c; })(idleNguBonuses(state)),
    adventure: (() => {
      /*
       * Norman (2026-09-11) : "le mode aventure est déjà débloqué [après un
       * Rebirth]... il ne doit se débloquer qu'au niveau habituel." Vérifié
       * contre le wiki NGU (page "Rebirths") : "Access to the Adventure...
       * tabs [is lost] until their related bosses are beaten... Bosses
       * fought (you go back to boss 1)." L'hypothèse inverse ci-dessous
       * (permanence via records.highestBoss) n'a jamais été vérifiée contre
       * le wiki et était fausse — seuls l'Inventaire et la Collection
       * restent permanents après un Rebirth, pas l'Aventure. `context.bosses`
       * (compteur du RUN EN COURS, remis à 0 à chaque Renaissance) est donc
       * la SEULE source à utiliser ici, exactement comme le jeu réel.
       */
      const snap = idleAdventureSnapshotV47(state.adventure, num(context.bosses, 0), state.difficulty, state.difficultyPeaks);
      const gearReel = snap.stats || idleAdventureEquipmentStatsV47(state.adventure);
      const defiSansEquipement = state.challenge?.active === "noEquipment";
      const gear = defiSansEquipement ? idleEquipementEffectifV1(state) : gearReel;
      snap.stats = idleAdventureCombatStatsV1(gear, Object.assign({}, context, { detailV1: true }), idleNguBonuses(state));
      /*
       * Ce qui fait partie de « toi » (Norman, 2026-10-17 : « les statistiques du Money Pit et des autres systèmes sont "nous" : je les veux comptées comme valeur de base, 572 directement, pas 15 (+557) ») : les stats SANS l'équipement
       * ni le Cube. L'écran les affiche comme valeur de base ; seuls l'équipement (vert) et le Cube (mauve) restent entre parenthèses.
       */
      {
        const sansEquip = defiSansEquipement ? snap.stats : idleAdventureCombatStatsV1(idleEquipementEffectifV1({ challenge: { active: "noEquipment" } }), context, idleNguBonuses(state));
        /* Chance de drop (Norman, 2026-10-19) : la base est de 100 % ; le multiplicateur TOTAL réellement appliqué au butin (équipement, cartes, MacGuffins, Money Pit, Perks, NGU, Yggdrasil, Blood Spaghetti…) est exposé pour afficher « 100 % (+X %) ». */
        snap.dropChance = { base: 1, total: Math.max(0, num(idleNguBonuses(state).dropMultiplier, 1)) };
        /* Autres bonus actifs de l'Aventure (Norman, 2026-12-01 : « la fenêtre de stats doit montrer toutes les statistiques actives : % de gold, etc. ») : les TOTAUX réellement appliqués, lus aux mêmes endroits que le combat (or, EXP) ; l'écran n'affiche que ceux qui dépassent la valeur neutre. */
        {
          const bn = idleNguBonuses(state);
          snap.statsBonus = { gold: Math.max(0, num(bn.adventureGoldMultiplier, 1)), xp: Math.max(0, num(bn.xpMultiplier, 1)), respawn: Math.min(1, Math.max(0, num(bn.respawnReduction, 0))), hack: Math.max(0, num(bn.hackSpeedMultiplier, 1)), wish: Math.max(0, num(bn.wishSpeedMultiplier, 1)) };
        }
        snap.statsDetail = snap.stats && snap.stats.detailV1 ? snap.stats.detailV1 : undefined;
        /* Cube pas encore ouvert (bonus reçus du Trou avant son ouverture) : sa part rejoint les bonus permanents, sans ligne « Cube » (règle n°2). */
        if (snap.statsDetail && !state.adventure?.cube?.unlocked) {
          for (const d of Object.values(snap.statsDetail)) { d.permanent = num(d.permanent, 0) + num(d.cube, 0); d.cube = 0; }
        }
        if (snap.stats && snap.stats.detailV1) delete snap.stats.detailV1;
        snap.statsSansEquipement = { power: num(sansEquip.power, 0), toughness: num(sansEquip.toughness, 0), hp: num(sansEquip.hp, 0), regen: num(sansEquip.regen, 0) };
      }
      /* Défi sans équipement : ce que l'équipement porté DONNERAIT (barré à l'écran, jamais compté) ; absent hors du défi. */
      if (defiSansEquipement) {
        const reel = idleAdventureCombatStatsV1(gearReel, context, idleNguBonuses(state));
        /* Équipement (vert) et Cube (mauve) restent deux chiffres séparés à l'écran (Norman, 2026-10-17) : la part du Cube est retirée de celle de l'équipement. */
        const cubeP = Math.max(0, num(reel.cubePowerContribution, 0)), cubeT = Math.max(0, num(reel.cubeToughnessContribution, 0));
        const ecart = (k, cube) => Math.max(0, num(reel[k], 0) - num(snap.stats[k], 0) - cube);
        snap.statsEquipementBloque = { power: ecart("power", cubeP), toughness: ecart("toughness", cubeT), hp: ecart("hp", 0), regen: ecart("regen", 0) };
        snap.statsCubeBloque = { power: cubeP, toughness: cubeT };
      }
      /* Anti-spoil (règle n°2, balayage en ligne 2026-10-06 : la réponse d'un joueur neuf contenait les 33 zones et les 12 titans, noms, boss et puissances compris) :
         jamais une zone encore fermée (sauf celle en cours) ni un titan pas encore atteignable dans la réponse. */
      if (Array.isArray(snap.zones)) snap.zones = snap.zones.filter(z => z.unlocked || z.id === snap.selectedZone || z.id === snap.lastCombatZone);
      if (Array.isArray(snap.titans)) {
        /* Exception décidée par Norman (2026-10-10) à la règle n°2 : le bouton « Titans » est visible avant l'accès, en « ??? », avec le seul boss à vaincre pour l'obtenir (le premier titan). Un simple nombre : la liste, elle, reste filtrée. */
        const prochains = snap.titans.filter(t => !t.progressionUnlocked && num(t.state && t.state.kills, 0) <= 0).map(t => num(t.boss, 0)).filter(b => b > 0).sort((x, y) => x - y);
        snap.titans = snap.titans.filter(t => t.progressionUnlocked || num(t.state && t.state.kills, 0) > 0);
        snap.titansAccesBoss = snap.titans.length ? 0 : (prochains[0] || 0);
      }
      /* Infobulles de chiffres du vrai jeu (idle-infobulles-aventure-v1.js, 2026-11-22) : chances de butin des titans et des zones ouvertes (base x facteur de butin, plafond en vert) et mise à l'échelle du boss atteint sur les objets du sac. Champs additifs, jamais de total. */
      {
        const facteurButin = Math.max(0, num(idleNguBonuses(state).dropMultiplier, 1));
        snap.infobulles = { titans: idleInfobullesTitansV1(snap.titans, facteurButin), zones: idleInfobullesZonesV1(snap.zones, facteurButin) };
        const bossEff = Number.isFinite(state.adventure && state.adventure.bossEffectif) ? state.adventure.bossEffectif : null;
        snap.inventory = idleObjetsAvecEchelleBossV1(snap.inventory, bossEff);
        if (snap.trash) snap.trash = idleObjetsAvecEchelleBossV1([snap.trash], bossEff)[0];
      }
      return snap;
    })(),
    /*
     * Advanced Training (Norman, 2026-10-03 : « il faut des barres comme dans le jeu d'origine, les calculs doivent être bons ») : de quoi animer chaque barre côté client avec LES MÊMES
     * formules que le moteur (advanceAdvancedTrainingV1). Une compétence avance de rateParEnergie × énergie allouée unités de travail par seconde ; le niveau n (n = niveau temporaire + 1)
     * demande n unités ; 50 niveaux par seconde au plus ; avec le souhait « I wish I was f**king done with Advanced Training forever! » (190), toutes avancent à 50 niveaux/s sans énergie.
     */
    advancedTrainingView: (() => {
      const sysAt = state.systems.advancedTraining;
      if (!sysAt?.unlocked) return null;
      const sqrtPower = Math.sqrt(Math.max(1, idleNguEffectiveResourceStatV1(state, "energy", "power")));
      const gear = gearPctV1(gearSpecialsV1(state), "advancedTrainingPct");
      const pistes = {};
      for (const id of IDLE_AT_ORDRE_V1) {
        const base = (id === "wandoosEnergy" || id === "wandoosMagic") ? 20000 : 10000;
        pistes[id] = { baseSeconds: base, rateParEnergie: (sqrtPower * gear) / (base * 1000) };
      }
      return { gratuit: wishLevelBrutV1(state, 190) >= 1, racinePuissance: sqrtPower, vitesseEquipement: gear, pistes };
    })(),
    /*
     * Audit 2026-09-13 (Norman) : "Le menu augmentation ne possède pas de
     * barres qui montent comme dans basic training." Basic Training expose
     * déjà skill.progress (0-1) pour animer une barre de remplissage —
     * Augmentations exposait seulement level/upgradeLevel (un nombre entier
     * qui saute), jamais la progression continue vers le niveau suivant.
     * progressPct/upgradeProgressPct réutilisent la même formule de temps
     * déjà utilisée pour VRAIMENT faire progresser le niveau
     * (augmentationSecondsForNextLevel), jamais un second calcul inventé
     * côté client.
     */
    augmentations: idleNguAugmentationsVisiblesV1(context).map((def) => {
      /* La paire encore verrouillée montrée en dernier n'est qu'un repère opaque (le client affiche « ??? ») : aucune de ses données n'est calculée ni envoyée. */
      if (def.verrouille) return def;
      const pair = state.systems.augmentations.data.pairs?.[def.id] || {};
      const neededMain = augmentationSecondsForNextLevel(state, def, false);
      const neededUpgrade = def.upgrade ? augmentationSecondsForNextLevel(state, def, true) : Infinity;
      /*
       * 2026-09-24 (Norman : « les barres se remplissent à fond mais ne repartent pas de 0 ») : wiki, page Augmentations, « Each augment
       * level costs gold ». advanceAugmentationTrackV214_ garde la barre PLEINE tant que l'Or du prochain niveau manque : le client doit
       * le dire (coût, attente) au lieu de laisser croire à un bug. Coûts = augmentationGoldCost, la même fonction que l'achat réel.
       */
      const goldCost = augmentationGoldCost(state, def, num(pair.level, 0), false);
      const upgradeGoldCost = def.upgrade ? augmentationGoldCost(state, def, num(pair.upgradeLevel, 0), true) : null;
      const gold = num(state.currencies?.gold, 0);
      const defiBloque = challengeHundredLevelsRemaining(state) <= 0;
      const fractionMain = fractionProgressionSecondesV1(pair, "progress", neededMain);
      const fractionUpgrade = fractionProgressionSecondesV1(pair, "upgradeProgress", neededUpgrade);
      /* Lu dans le jeu : l'Or se paie au DÉBUT du niveau ; sans assez d'Or la barre reste à 0 (en attente). Une barre déjà entamée a déjà été payée. */
      const attenteOr = (needed, fraction, cost) => Number.isFinite(needed) && needed > 0 && fraction <= 1e-12 && (gold + 1e-9 < cost || defiBloque);
      return Object.assign({}, def, {
        goldCost,
        upgradeGoldCost,
        waitingGold: attenteOr(neededMain, fractionMain, goldCost),
        upgradeWaitingGold: upgradeGoldCost != null && attenteOr(neededUpgrade, fractionUpgrade, upgradeGoldCost),
        target: Math.floor(num(pair.target, 0)) < 0 ? -1 : Math.floor(num(pair.target, 0)),
        upgradeTarget: Math.floor(num(pair.upgradeTarget, 0)) < 0 ? -1 : Math.floor(num(pair.upgradeTarget, 0)),
        progressPct: fractionMain,
        upgradeProgressPct: fractionUpgrade,
        progressFraction: fractionMain,
        upgradeProgressFraction: fractionUpgrade,
        secondsPerLevel: Number.isFinite(neededMain) ? neededMain : null,
        /* Durée SANS le plancher d'un tick (50 niveaux par seconde au plus) : le client rejoue les niveaux d'une barre au plafond avec celle-ci. */
        secondsPerLevelBrut: finiOuNullV1(augmentationSecondsBrutNextLevel(state, def, false)),
        upgradeSecondsPerLevelBrut: def.upgrade ? finiOuNullV1(augmentationSecondsBrutNextLevel(state, def, true)) : null,
        upgradeSecondsPerLevel: Number.isFinite(neededUpgrade) ? neededUpgrade : null,
        /* Chantier « réactivité » : durée du niveau à 1 Energy (K) et progression en secondes -> le client recalcule seul au clic. */
        secondsK: finiOuNullV1(augmentationSecondsForNextLevel(state, def, false, 1)),
        upgradeSecondsK: def.upgrade ? finiOuNullV1(augmentationSecondsForNextLevel(state, def, true, 1)) : null,
        progressSeconds: Number.isFinite(neededMain) ? fractionMain * neededMain : Math.max(0, num(pair.progress, 0)),
        upgradeProgressSeconds: Number.isFinite(neededUpgrade) ? fractionUpgrade * neededUpgrade : Math.max(0, num(pair.upgradeProgress, 0)),
        levelsPerSecond: Number.isFinite(neededMain) && neededMain > 0 ? Math.min(50,1/neededMain) : 0,
        upgradeLevelsPerSecond: Number.isFinite(neededUpgrade) && neededUpgrade > 0 ? Math.min(50,1/neededUpgrade) : 0
      });
    }),
    augmentationsAdvance: Boolean(state.systems.augmentations?.data?.advanceEnergy),
    /* Préférences d'interface liées au compte (idle-ui-prefs-v1.js) : le client les remet dans son stockage local. */
    uiPrefs: Object.assign({}, state.uiPrefs || {}),
    /* D�fi des 100 niveaux (2026-11-03) : budget restant du pool combin�, pour que le client n'affiche jamais un niveau que le moteur refuse. Hors d�fi : { actif:false } (aucun spoil). Pas de champ horodat�. */
    defiNiveaux100: defiNiveaux100SnapshotV1(state),
    /* Valise des consommables (haut du Coffre, 2026-10-23) : ce que le joueur a en effet ou en réserve ; seulement ce qui est > 0 (anti-spoil : rien de ce qu'il n'a pas obtenu). */
    consommables: consommablesSnapshotV1(state),
    ngus: nguSnapshotV1(state, context),
    /* Slots de souhaits (page Wishes, 4 au maximum) : un souhait et une allocation par slot. */
    wishSlots: wishSlotsSnapshotV1(state),
    cards: idleCardsSnapshotV1(state),
    /* Anti-spoil (AGENTS.md règle n°2, 2026-09-29) : jamais un rituel encore verrouillé dans la liste -- sa simple présence (nom, coût, taille de la liste) révélerait ce qui reste à débloquer. */
    /* Rien tant que Blood Magic n'est pas découvert (audit du 2026-10-10, IDLE-AUDIT-GP-002) : un rituel sans drapeau de déblocage était listé même système verrouillé. */
    bloodRituals: state.systems.bloodMagic?.unlocked ? clone(IDLE_NGU_BLOOD_RITUALS.filter(def => ritualUnlocked(def, context, state))) : [],
    bloodMagicView: bloodMagicViewV1(state),
    yggFruits: clone(IDLE_NGU_YGG_FRUITS.filter(def => (state.systems.yggdrasil?.unlocked || num(state.systems.yggdrasil?.data?.fruits?.[def.id]?.tier, 0) > 0) && (!yggFruitSecretV1(def.id) || idleYggFruitUnlockedV1(state, def.id) || num(state.systems.yggdrasil?.data?.fruits?.[def.id]?.tier, 0) > 0))),
    /* Yggdrasil : Poop, Auto-Activate, durée d'un tier, coût du prochain tier (idle-yggdrasil-extra-v1.js). */
    yggExtra: idleYggExtraSnapshotV1(state, IDLE_NGU_YGG_FRUITS, { fruitVisible: def => (state.systems.yggdrasil?.unlocked || num(state.systems.yggdrasil?.data?.fruits?.[def.id]?.tier, 0) > 0) && (!yggFruitSecretV1(def.id) || idleYggFruitUnlockedV1(state, def.id) || num(state.systems.yggdrasil?.data?.fruits?.[def.id]?.tier, 0) > 0), maxTier: yggMaxTier(state), tierCost: yggTierUpgradeCost, apercu: (def, f, poopFactor) => apercuYggFruitV1(state, def, f, poopFactor) }),
    /* Anti-spoil : la liste des mineurs n'existe pas tant que le système n'est pas découvert. */
    diggerDefinitions: state.systems.diggers?.unlocked ? clone(IDLE_NGU_DIGGERS.filter(def => diggerLaboVisibleV1(state, def.id))) : [],
    /* Page Mineurs d'or : bonus de chaque mineur, drain, GPS brut, emplacements (idle-ngu-systemes.js, diggerViewV1). */
    diggerView: diggerViewV1(state),
    /* MacGuffin Fragments : catalogue, slots, compteurs et bonus permanents (idle-macguffins-v1.js). */
    macguffins: macguffinSnapshotV1(state, nowMs(now)),
    /*
     * Audit 2026-09-14 (mission fidélité wiki) : buyPerkV1/buyQuirkV1
     * (plus haut dans ce fichier) exigent un perkId/quirkId précis depuis
     * longtemps (migration Perks d'une session antérieure, puis Quirks ce
     * soir), mais AUCUN des deux catalogues (IDLE_PERKS_CATALOG_V1,
     * IDLE_QUIRKS_CATALOG_V1) n'était exposé au client — qui n'avait donc
     * structurellement aucun moyen de savoir quels perks/quirks existent,
     * ni de construire un bouton d'achat avec le bon id. Résultat en jeu :
     * le seul bouton existant ("Acheter une Maîtrise"/"Acheter une
     * Procédure", Soreal_Idle_UI.html) envoyait l'action sans aucun id,
     * échouant systématiquement (PERK_INTROUVABLE/QUIRK_INTROUVABLE).
     * Mêmes gabarit et clé que diggerDefinitions ci-dessus.
     */
    /* Wiki : les Perks et Quirks « Evil only » / « Sadistic only » n'existent qu'à partir de cette difficulté (déjà possédés : gardés, inactifs). */
    /* Audit 2026-11-14 (règle n°2) : un atout lié à un système encore verrouillé (barbes, mineurs, cartes…) n'est envoyé qu'une fois ce système découvert, sauf s'il est déjà possédé (idle-perks-systemes-v1.js). */
    perkDefinitions: clone(IDLE_PERKS_CATALOG_V1.filter(p => (state.systems.perks?.unlocked || num(state.systems.perks?.data?.levels?.[p.id], 0) > 0) && idleDifficulteSuffisanteV1(IDLE_PERK_DIFFICULTE_V1, p.id, state.difficulty) && systemesPerkOuvertsV1(p, systemeOuvertPerkV1(state)) || num(state.systems.perks?.data?.levels?.[p.id], 0) > 0).map(p => (IDLE_PERK_DIFFICULTE_V1[p.id] ? Object.assign({}, p, { diff: IDLE_PERK_DIFFICULTE_V1[p.id] }) : p))),
    quirkDefinitions: clone(IDLE_QUIRKS_CATALOG_V1.filter(q => (state.systems.quirks?.unlocked || num(state.systems.quirks?.data?.levels?.[q.id], 0) > 0) && idleDifficulteSuffisanteV1(IDLE_QUIRK_DIFFICULTE_V1, q.id, state.difficulty) && systemesPerkOuvertsV1(q, systemeOuvertPerkV1(state)) || num(state.systems.quirks?.data?.levels?.[q.id], 0) > 0)),
    /* Bonus actuel / au niveau suivant de chaque atout et quirk ACCESSIBLE (info-bulle du jeu : « Current Bonus », « Next Level Bonus »), [actuel, suivant|null, unité] par numéro ; seulement les entrées déjà envoyées ci-dessus (règle n°2). */
    perkBonusAffichage: Object.fromEntries(IDLE_PERKS_CATALOG_V1.filter(p => state.systems.perks?.unlocked && idleDifficulteSuffisanteV1(IDLE_PERK_DIFFICULTE_V1, p.id, state.difficulty) && systemesPerkOuvertsV1(p, systemeOuvertPerkV1(state))).map(p => [p.id, idleEntreeBonusAffichageV1(p, num(state.systems.perks?.data?.levels?.[p.id], 0))]).filter(e => e[1])),
    quirkBonusAffichage: Object.fromEntries(IDLE_QUIRKS_CATALOG_V1.filter(q => state.systems.quirks?.unlocked && idleDifficulteSuffisanteV1(IDLE_QUIRK_DIFFICULTE_V1, q.id, state.difficulty) && systemesPerkOuvertsV1(q, systemeOuvertPerkV1(state))).map(q => [q.id, idleEntreeBonusAffichageV1(q, num(state.systems.quirks?.data?.levels?.[q.id], 0))]).filter(e => e[1])),
    /* Item Daycare : slots, objets placés (progression, ETA) et objets de l'inventaire plaçables. */
    daycare: Object.assign(idleDaycareSnapshotV1(state.systems.daycare.data, state.adventure, daycareFactorsV1(state), daycareFragmentsExtV1(state, true)), { skins: skinsSnapshotV1(state, daycareSkinsEnvV1(state)) }),
    /* Automatisation de l'inventaire : déblocages, réglages, minuteurs, slots d'automerge, loadouts, filtre. */
    inventoryAuto: idleInventoryAutoSnapshotV1(state.adventure, inventoryAutoEnvV1(state)),
    /* Questing (crochet 4/4) : état de quête prêt à afficher (idle-questing-v1.js). */
    questing: state.systems.questing?.unlocked ? idleQuestingSnapshotV1(state, questingEnvV1(state, context)) : { unlocked: false },
    /*
     * Audit 2026-09-16 : le client n'avait aucun moyen de connaître le coût
     * EXP/plafond des achats Spend EXP (energy/magic/r3) — jamais exposé
     * avant, uniquement utilisé côté serveur par buyResource(). Même
     * gabarit que perkDefinitions/quirkDefinitions ci-dessus : un catalogue
     * statique cloné, jamais une formule recalculée côté client.
     */
    /* Anti-spoil (règle n°2) : seuls les types de ressources DÉJÀ DÉCOUVERTS (permanent : ressourceDecouverteV1) sont envoyés ; jamais la magie ni la ressource 3 avant. */
    ressourcesDecouvertes: Object.fromEntries(RESOURCE_KEYS.filter(resource => ressourceDecouverteV1(state, resource)).map(resource => [resource, true])),
    /* Audit 2026-11-14 (règle n°2) : l'achat encore fermé d'une ressource découverte (Power, Cap) envoyait son « unlockBoss » (le « bats le boss N ») ; retiré tant qu'il n'est pas ouvert (le client ne le lit pas). */
    resourcePurchases: Object.fromEntries(Object.entries(IDLE_NGU_RESOURCE_PURCHASES).filter(([resource]) => ressourceDecouverteV1(state, resource)).map(([resource, stats]) => [
      resource,
      Object.fromEntries(Object.entries(clone(stats)).map(([stat, achat]) => {
        if (!resourcePurchaseUnlocked(IDLE_NGU_RESOURCE_PURCHASES[resource][stat], context, state, resource, stat)) delete achat.unlockBoss;
        return [stat, achat];
      }))
    ])),
    expShop: expShopSnapshotV1(state),
    /* Nom de la ressource 3 : saisie dès qu'elle est possédée ; Name Randomizer dès l'achat. Le nom envoyé est celui saisi, ou celui du tirage si la case est cochée. */
    ...(ressourceDecouverteV1(state, "r3") ? { r3NomSaisissable: true } : {}),
    ...(state.r3Nom?.actif && state.selloutShop?.purchases?.resource3NameRandomizer ? { r3NomAleatoire: true } : {}),
    r3NomDisponible: Boolean(state.selloutShop?.purchases?.resource3NameRandomizer),
    r3Nom: state.r3Nom?.actif && state.selloutShop?.purchases?.resource3NameRandomizer || state.r3Nom?.perso ? String(state.r3Nom.nom || "") : "",
    /* Achievements (2026-09-24) : catalogue, succès débloqués, BP et facteur AP (idle-achievements-v1.js). */
    achievements: achievementsSnapshotV1(state),
    /* Écran Broken Time Machine (facteurs du GPS, barres, niveaux cibles). */
    timeMachineView: state.systems.timeMachine?.unlocked ? timeMachineViewV1(state) : null,
    wandoosView: state.systems.wandoos?.unlocked ? wandoosViewV1(state, now) : null,
    /* Calendrier de connexion (Money Pit) : seulement une fois le Money Pit découvert (idle-login-calendar-v1.js). */
    /* Roue journalière : palier courant et table des récompenses (affichage de la roue, jamais utilisée pour tirer côté client). */
    roueJournaliere: dailySpinSnapshotV1(state),
    /* Trou sans fond : lots possibles du palier de l'Or en stock (affichage, jamais utilisé pour tirer). */
    puitRecompenses: moneyPitSnapshotV1(state, context),
    loginCalendar: state.systems.moneyPit?.unlocked ? idleLoginCalendarSnapshotV1(state.records.loginCalendar, nowMs(now)) : null,
    /* Player Portraits : portraits débloqués, choix courant, Special Prize (idle-portraits-v1.js). */
    portraits: idlePortraitsSnapshotV1(state.records.portrait, portraitEnvV1(state), num(state.records.specialPrizeClaimed, 0) > 0, num(state.records.specialPrizeChoice, 0), num(state.records.portraitManuel, 0) > 0, state.records.portraitsVus),
    richJerks: {
      attackLevel: Math.max(0, int(state.bonuses.richJerksAttackLevel, 0)),
      defenseLevel: Math.max(0, int(state.bonuses.richJerksDefenseLevel, 0)),
      cost: RICH_JERKS_COST_EXP_V1,
      pctPerLevel: RICH_JERKS_PCT_PER_LEVEL_V1
    },
    /*
     * Audit 2026-09-17 (Newbie Offers / achats en lot / verrou boss 17,
     * capture Norman du vrai shop) : le client ne doit jamais recalculer
     * lui-même si Power/Cap sont débloqués (resourcePurchaseUnlocked lit
     * context.bosses, la même convention que IDLE_NGU_SYSTEMS) ni quelles
     * Newbie Offers restent disponibles — les deux sont donc précalculés
     * ici, même principe que resourcePurchases/selloutShop ci-dessus.
     */
    resourcePurchaseUnlock: Object.fromEntries(RESOURCE_KEYS.filter(resource => ressourceDecouverteV1(state, resource)).map(resource => [
      resource,
      Object.fromEntries(Object.keys(IDLE_NGU_RESOURCE_PURCHASES[resource]).map(stat => {
        const purchase = IDLE_NGU_RESOURCE_PURCHASES[resource][stat];
        return [stat, {
          unlocked: resourcePurchaseUnlocked(purchase, context, state, resource, stat)   /* neededBosses retiré (audit 2026-11-14, règle n°2) : jamais lu par le client */
        }];
      }))
    ])),
    newbieOffers: {
      catalog: clone(Object.fromEntries(Object.entries(IDLE_NGU_NEWBIE_OFFERS).filter(([resource]) => ressourceDecouverteV1(state, resource)))),
      used: clone(state.records.newbieOffersUsed || [])
    },
    /* Anti-spoil (règle n°2, balayage en ligne 2026-10-06) : un système encore verrouillé n'expose ni son nom, ni son icône, ni ce qui le débloque (objet, boss, Rebirths), ni ses pistes. */
    systems: IDLE_NGU_SYSTEMS.filter(def => state.systems[def.id]?.unlocked).map(def => { const ferme = !state.systems[def.id]?.unlocked; const redHack = def.id === "hacks" && !ferme ? hackReductionsInfoV1(state) : null; const filtreSouhait = def.id === "wishes" && !ferme ? wishFiltresInfoV1(state) : null; return {   /* Norman (2026-11-02) : le menu Défis RESTE affiché même avant les 3 minutes de run (le lancement, lui, reste refusé : DEFI_TROP_TOT) */

      id: def.id,
      name: ferme ? "" : def.name,
      icon: ferme ? "" : def.icon,
      kind: def.kind,
      resources: def.resources.slice(),
      unlock: ferme ? { unlocked: false } : unlockInfo(def, state, context),
      ...(def.id === "hacks" ? { finalHack: idleTheEndFinalHackSnapshotV1(state), avanceAuto: state.systems.hacks.data.autoAdvance !== false } : {}),
      /* Barbes : « Actives : x / y » (BeardController / AllBeardsController, nombre de barbes actives et d'emplacements possédés). */
      ...(def.id === "beards" && !ferme ? { barbesActives: { actives: beardActiveIdsV1(state).length, emplacements: beardSlotsV1(state) } } : {}),
      ...(def.id === "tower" && !ferme ? { prochainsButins: towerProchainsButinsV1(state) } : {}),
      tracks: ferme ? [] : (IDLE_NGU_TRACKS[def.id] || []).filter(track => def.id !== "wishes" || (idleWishAccessibleV1(state, track.id) && systemesPerkOuvertsV1(idleWishByIdV1(Number(track.id)) || track, systemeOuvertPerkV1(state))) || num(state.systems.wishes?.data?.tracks?.[track.id]?.level, 0) > 0)   /* audit 2026-11-14 (règle n°2) : un souhait lié à un système fermé (cartes, barbes…) n'est listé qu'une fois ce système découvert */.map(track => ({
        ...track,
        unlocked: def.id !== "beards" || beardTrackUnlocked(state, track),
        ...(filtreSouhait ? filtreSouhait(track) : {}),
        /* Hacks : info-bulle du jeu (effet actuel / suivant, jalons, durée), calculée ICI (hackInfoV1). */
        ...(redHack ? { info: hackInfoV1(state, track, state.systems.hacks.data.tracks?.[track.id], redHack) } : {}),
        /* Barbes : info-bulle du jeu (actif, bonus temporaire / permanent, durée, gain au Rebirth) ; seulement pour une barbe déjà débloquée (règle n°2). */
        ...(def.id === "beards" && !ferme && beardTrackUnlocked(state, track) ? { info: beardInfoV1(state, track, state.systems.beards.data.tracks?.[track.id], (nowMs(now) - num(state.runStartedAt, nowMs(now))) / 1000, context) } : {}),
        state: clone(state.systems[def.id].data.tracks?.[track.id] || { level: 0, tempLevel: 0, permanentLevel: 0, progress: 0 }),
        active: def.id === "beards"
          ? beardActiveIdsV1(state).includes(track.id)
          : def.id === "wishes"
            ? (state.systems.wishes.data.slots || []).slice(0, wishSlotCountV1(state)).some(x => x.wish === track.id)
            : state.systems[def.id].data.activeTrack === track.id
      })),
      /* Cooking : vue publique, sans les cibles secrètes du repas. */
      state: ferme ? idleNguViderValeursV1(state.systems[def.id]) : (def.id === "cooking" ? idleCookingAjouterNomsV1(idleCookingSystemSnapshotV1(state, nowMs(now))) : def.id === "moneyPit" ? moneyPitDonneesVisiblesV1(state, state.systems.moneyPit) : clone(state.systems[def.id]))
    }; })
  };
  vue.rebirth.rappels = rappelsRenaissanceV1(state, vue.adventure?.titans, now);
  return vue;
}

/*
 * Vrai NGU ("REACH BOSS 17 FOR MORE PURCHASES HERE!", capture Norman) :
 * Power/Cap restent verrouillés (pas de bouton, message de palier à la
 * place) tant que le boss du RUN EN COURS n'a pas atteint le seuil. Réutilise
 * exactement la même convention que IDLE_NGU_SYSTEMS/unlockSatisfied
 * (context.bosses, remis à 0 à chaque Renaissance comme les autres
 * déblocages de systèmes) plutôt que le tracker permanent
 * state.records.highestBoss (qui sert un autre besoin : le bonus FTBE,
 * jamais remis à 0). purchase.unlockBoss est absent (undefined) sur
 * speed/bars, donc toujours considéré débloqué pour ces deux stats.
 */
function resourcePurchaseUnlocked(purchase, context, state, resource, stat) {
  const needed = num(purchase?.unlockBoss, 0);
  /* Lu dans le jeu (EnergyPurchases / MagicPurchases / Resource3Purchases, 2026-11-16) : la magie et la ressource 3 n'ont aucun verrou de boss ;
     l'énergie utilise le RECORD permanent de boss (jamais remis à zéro par un Rebirth). */
  if (resource && resource !== "energy") return true;
  /* Lu dans le jeu (EnergyPurchases::maxEnergy10K / maxEnergy100k / maxEnergy1M, build 1260, 2026-11-17 ; décision de Norman : « interdit d'acheter avant les 100K qu'on gagne avec les rebirth ») : l'achat de PLAFOND d'énergie exige un plafond brut déjà >= 100 000 (« You need to hit a cap of 100K energy first! »). L'achat reste caché (règle n°2) tant que la condition n'est pas remplie. */
  if (stat === "cap" && num(state?.resources?.energy?.cap, 0) < 100000) return false;
  const boss = Math.max(num(context?.bosses, 0), num(state?.records?.highestBoss, 0));
  return needed <= 0 || boss >= needed;
}

/* Boutique AP, anti-spoil (2026-11-03) : un article de magie ou de ressource 3 n'est envoyé qu'une fois ce type DÉCOUVERT (permanent), ou s'il est déjà acheté. */
const AP_ARTICLES_RESSOURCE_V1 = Object.freeze({
  magic: ["magicPotionAlpha", "magicPotionBeta", "magicPotionDelta", "magicBarBar", "customEnergyMagicButtons", "moreCustomEnergyMagicButtons", "customIdleEnergyMagicButtons"],
  r3: ["resource3PotionAlpha", "resource3PotionBeta", "resource3PotionDelta", "customResource3Button", "anotherCustomResource3Button", "customIdleResource3Button", "resource3NameRandomizer"]
});
function articleApRessourceVisibleV1(state, id) {
  for (const [resource, ids] of Object.entries(AP_ARTICLES_RESSOURCE_V1)) {
    if (ids.includes(id)) return ressourceDecouverteV1(state, resource) || int(state.selloutShop?.purchases?.[id], 0) > 0;
  }
  return true;
}

export function buyResource(state, resource, stat, quantity, context = {}) {
  if (!RESOURCE_KEYS.includes(resource)) throw new Error("RESSOURCE_INVALIDE");
  if (!["speed", "power", "cap", "bars"].includes(stat)) throw new Error("STAT_RESSOURCE_INVALIDE");
  /* Achat d'EXP : permis dès que le type de ressource est DÉCOUVERT (permanent, y compris après un Rebirth avant le boss de la magie) ; la production, elle, reste liée à Blood Magic. */
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  if (resource === "r3" && !ressourceDecouverteV1(state, "r3")) throw new Error("R3_VERROUILLEE");
  const purchase=IDLE_NGU_RESOURCE_PURCHASES[resource]?.[stat];
  if (!purchase) throw new Error("ACHAT_RESSOURCE_INDISPONIBLE");
  if (!resourcePurchaseUnlocked(purchase, context, state, resource, stat)) throw new Error("ACHAT_VERROUILLE_BOSS");
  /*
   * Achat en lot (capture Norman : "+1 for 80 EXP" / "+10 for 800 EXP" /
   * "+100 for 8000 EXP", plus le montant personnalisé de droite) : une seule
   * vérification EXP_INSUFFISANTE pour tout le lot, jamais un achat partiel
   * si le joueur n'a pas assez pour la quantité demandée en entier.
   */
  const qty = Math.floor(num(quantity, 1));
  if (!Number.isFinite(qty) || qty < 1) throw new Error("QUANTITE_INVALIDE");
  const r = state.resources[resource];
  if (num(r[stat],0) >= purchase.hardCap - 1e-12) throw new Error("STAT_RESSOURCE_MAX");
  const totalCost = purchase.cost * qty;
  const totalGain = purchase.gain * qty;
  if (state.currencies.experience < totalCost) throw new Error("EXP_INSUFFISANTE");
  state.currencies.experience -= totalCost;
  r.spentExp += totalCost;
  r[stat] = Math.min(purchase.hardCap, num(r[stat],0) + totalGain);
  return { resource, stat, quantity: qty, cost: totalCost, gain: totalGain, value: r[stat] };
}

/*
 * « Custom All » (EnergyPurchases 2424 / 2425 / 2429, MagicPurchases 2486 / 2487 / 2482, Resource3Purchases 2809 / 2810 / 2805) : achète d'un coup les trois quantités personnalisées (puissance, plafond,
 * barres ; jamais la vitesse) pour la somme des prix, en une seule vérification d'EXP. Écart assumé : une statistique déjà à son maximum n'est ni achetée ni payée (le jeu la ferait payer pour rien).
 */
export function buyResourceCustomAll(state, resource, quantites = {}, context = {}) {
  if (!RESOURCE_KEYS.includes(resource)) throw new Error("RESSOURCE_INVALIDE");
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  if (resource === "r3" && !ressourceDecouverteV1(state, "r3")) throw new Error("R3_VERROUILLEE");
  const lots = ["power", "cap", "bars"].map((stat) => {
    const purchase = IDLE_NGU_RESOURCE_PURCHASES[resource]?.[stat];
    if (!purchase) throw new Error("ACHAT_RESSOURCE_INDISPONIBLE");
    if (!resourcePurchaseUnlocked(purchase, context, state, resource, stat)) throw new Error("ACHAT_VERROUILLE_BOSS");
    const qty = Math.floor(num(quantites?.[stat], 1));
    if (!Number.isFinite(qty) || qty < 1) throw new Error("QUANTITE_INVALIDE");
    return { stat, purchase, qty };
  });
  const r = state.resources[resource];
  const ouverts = lots.filter((l) => num(r[l.stat], 0) < l.purchase.hardCap - 1e-12);
  if (!ouverts.length) throw new Error("STAT_RESSOURCE_MAX");
  const cost = ouverts.reduce((total, l) => total + l.purchase.cost * l.qty, 0);
  if (state.currencies.experience < cost) throw new Error("EXP_INSUFFISANTE");
  state.currencies.experience -= cost;
  r.spentExp += cost;
  const gains = {};
  for (const l of ouverts) {
    gains[l.stat] = l.purchase.gain * l.qty;
    r[l.stat] = Math.min(l.purchase.hardCap, num(r[l.stat], 0) + gains[l.stat]);
  }
  return { resource, cost, gains };
}

/*
 * NGU Spend EXP "Newbie Offers" (IDLE_NGU_NEWBIE_OFFERS ci-dessus) : achat
 * distinct de buyResource — un id stable, achetable une seule fois PAR
 * COMPTE (jamais remis en jeu par une Renaissance, cf commentaire sur
 * records.newbieOffersUsed dans baseState()).
 */
export function buyNewbieOffer(state, resource, stat, offerId) {
  if (!RESOURCE_KEYS.includes(resource)) throw new Error("RESSOURCE_INVALIDE");
  if (!["speed", "power", "cap", "bars"].includes(stat)) throw new Error("STAT_RESSOURCE_INVALIDE");
  /* Achat d'EXP : permis dès que le type de ressource est DÉCOUVERT (permanent, y compris après un Rebirth avant le boss de la magie) ; la production, elle, reste liée à Blood Magic. */
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  if (resource === "r3" && !ressourceDecouverteV1(state, "r3")) throw new Error("R3_VERROUILLEE");
  const id = String(offerId || "");
  const offer = (IDLE_NGU_NEWBIE_OFFERS[resource]?.[stat] || []).find(o => o.id === id);
  if (!id || !offer) throw new Error("OFFRE_INTROUVABLE");
  if (resource === "energy" && stat === "cap" && num(state.resources?.energy?.cap, 0) < 100000) throw new Error("ACHAT_VERROUILLE_BOSS");   /* même garde que l'achat de plafond d'énergie (lu dans le jeu) */
  if (state.records.newbieOffersUsed.includes(id)) throw new Error("OFFRE_DEJA_UTILISEE");
  const hardCap = num(IDLE_NGU_RESOURCE_PURCHASES[resource]?.[stat]?.hardCap, Infinity);
  const r = state.resources[resource];
  if (num(r[stat],0) >= hardCap - 1e-12) throw new Error("STAT_RESSOURCE_MAX");
  if (state.currencies.experience < offer.cost) throw new Error("EXP_INSUFFISANTE");
  state.currencies.experience -= offer.cost;
  r.spentExp += offer.cost;
  r[stat] = Math.min(hardCap, num(r[stat],0) + offer.gain);
  state.records.newbieOffersUsed = state.records.newbieOffersUsed.concat([id]);
  return { resource, stat, offerId: id, cost: offer.cost, gain: offer.gain, value: r[stat] };
}

export function selectTrack(state, id, trackId) {
  const s = state.systems[id];
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const trackDef = (IDLE_NGU_TRACKS[id] || []).find(x => x.id === trackId);
  if (!trackDef) throw new Error("PISTE_INVALIDE");
  if (
    id === "advancedTraining" &&
    (trackId === "wandoosEnergy" || trackId === "wandoosMagic") &&
    !state.systems.wandoos?.unlocked
  ) throw new Error("SYSTEME_VERROUILLE");
  if (id === "beards" && !beardTrackUnlocked(state, trackDef)) {
    throw new Error("PISTE_VERROUILLEE");
  }
  if (id === "beards") {
    /* Système éteint : aucune barbe ne pousse, la liste gardée n'est qu'un souvenir ; un clic repart d'elle seule. */
    if (!s.active) memoriserBarbesV1(s);
    const orAvant = barbeOrPousseV1(state);
    const list = beardActiveIdsV1(state).slice();
    const idx = list.indexOf(trackId);
    if (idx >= 0) list.splice(idx, 1);
    else {
      /* Lu dans le jeu, build 1260, 2026-12-08 : AllBeardsController::activateBeard : toutes les places prises = refus (« You already have the maximum number of beards active! »), aucune barbe n'est coupée à la place du joueur. */
      if (list.length >= beardSlotsV1(state)) throw new Error("AUCUN_SLOT_BARBE");
      list.push(trackId);
    }
    s.data.activeTracks = list;
    s.data.activeTrack = list[list.length - 1] || "";
    s.active = list.length > 0;
    if (idx < 0) memoriserBarbesV1(s);
    return arreterMineursSiBarbeOrCoupeeV1(state, orAvant);
  }
  s.data.activeTrack = trackId;
}

/*
 * Barbe d'or coupée = mineurs arrêtés (lu dans le jeu, build 1260, 2026-12-08 : AllBeardsController::deactivateBeard, barbe 6, et clearActiveBeards appellent AllGoldDiggerController::clearAllActiveDiggers).
 * Les derniers labos au travail restent mémorisés (« Activer tous les labos » les reprend). `mineursArretes` n'est renvoyé que si au moins un labo travaillait (la page l'annonce).
 */
export function barbeOrPousseV1(state) {
  return beardActiveIdsV1(state).includes("gold");
}
export function arreterMineursSiBarbeOrCoupeeV1(state, orAvant) {
  if (!orAvant || barbeOrPousseV1(state)) return {};
  const actifs = Object.values(state.systems.diggers?.data?.diggers || {}).filter(d => d.active);
  if (!actifs.length) return {};
  memoriserDiggersV1(state);
  for (const d of actifs) d.active = false;
  return { mineursArretes: actifs.length };
}

/* Dernières barbes qui poussaient (Norman, 2026-12-05) : mises à jour à chaque barbe lancée et à « Désactiver toutes les barbes » ; jamais vidées. */
function memoriserBarbesV1(s) {
  const list = Array.isArray(s.data.activeTracks) ? s.data.activeTracks : (s.data.activeTrack ? [s.data.activeTrack] : []);
  if (list.length) s.data.lastTracks = list.slice();
}

/* « Désactiver toutes les barbes » / « Activer toutes les barbes » : la reprise remet les dernières barbes (à défaut les premières débloquées), dans la limite des emplacements. */
export function toggleAllBeardsV1(state, active) {
  const s = state.systems.beards;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const orAvant = barbeOrPousseV1(state);
  let list = [];
  if (!active) {
    if (s.active) memoriserBarbesV1(s);
  } else {
    const defs = (IDLE_NGU_TRACKS.beards || []).filter(x => beardTrackUnlocked(state, x));
    const ouvertes = new Set(defs.map(x => x.id));
    list = (Array.isArray(s.data.lastTracks) ? s.data.lastTracks : (s.data.activeTracks || [])).filter(x => ouvertes.has(x));
    if (!list.length) list = defs.map(x => x.id);
    list = list.slice(0, beardSlotsV1(state));
  }
  s.data.activeTracks = list;
  s.data.activeTrack = list[list.length - 1] || "";
  s.active = list.length > 0;
  return { active: list.length, ...arreterMineursSiBarbeOrCoupeeV1(state, orAvant) };
}

/*
 * Wiki NGU (page "Wandoos", section "Using Wandoos") : "Wandoos Energy
 * and Magic levels are lost when: ...Switching between the different
 * Wandoos OSes (98, MEH and XL)." Changer d'OS repart donc à zéro sur les
 * Dump levels courants, mais jamais sur osLevels (niveau d'OS permanent,
 * partagé entre les 3 OS -- "regardless of which OS is currently being
 * used").
 */
export function selectWandoosOs(state, osId) {
  const s = state.systems.wandoos;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  if (!IDLE_WANDOOS_OS_V1[osId]) throw new Error("OS_INVALIDE");
  /* Wiki Wandoos : Wandoos MEH se débloque en complétant le set Jake. */
  if (osId === "meh" && !state.adventure?.setRewards?.wandoosMeh) throw new Error("OS_VERROUILLE");
  /* Fiche "A busted copy of Wandoos XL" : l'OS XL se débloque en consommant une copie (idle-wandoos-os-v1.js). */
  if (osId === "xl" && !idleWandoosXlUnlockedV1(state)) throw new Error("OS_VERROUILLE");
  if (s.data.os === osId) return;
  s.data.os = osId;
  s.data.dumpEnergyLevel = 0;
  s.data.dumpMagicLevel = 0;
  s.data.dumpEnergyProgress = 0;
  s.data.dumpMagicProgress = 0;
  s.level = 0;
  s.tempLevel = 0;
}

export function setAugmentAllocationV214_(state,pairId,upgrade,value,context={}){
  const s=state.systems.augmentations;
  if(!s?.unlocked)throw new Error("SYSTEME_VERROUILLE");
  if(state.challenge?.active==="noAugmentations"&&num(value,0)>0)throw new Error("DEFI_SANS_AUGMENTATIONS");
  const def=IDLE_NGU_AUGMENTATIONS.find(x=>x.id===pairId);
  if(!def)throw new Error("AUGMENT_INVALIDE");
  if(num(context.bosses,0)<def.unlockBoss||upgrade&&num(context.bosses,0)<def.upgrade.unlockBoss)throw new Error("AUGMENT_VERROUILLE");
  const pair=s.data.pairs[pairId];
  const key=upgrade?"upgradeEnergy":"energy";
  const previous=Math.max(0,num(pair[key],0));
  const cap=Math.max(0,idleNguEffectiveResourceStatV1(state,"energy","cap"));
  let allocatedTracks=0;
  for(const p of Object.values(s.data.pairs||{}))allocatedTracks+=Math.max(0,num(p.energy,0))+Math.max(0,num(p.upgradeEnergy,0));
  const otherSystems=totalAllocated(state,"energy","augmentations")+externalResourceAllocation(context,"energy");
  const maxByCapacity=Math.max(0,cap-otherSystems-(allocatedTracks-previous));
  const maxByOwned=Math.max(0,previous+num(state.resources.energy.current,0));
  const target=clamp(value,0,Math.min(maxByCapacity,maxByOwned));
  state.resources.energy.current=clamp(num(state.resources.energy.current,0)-(target-previous),0,cap);
  pair[key]=target;
  s.allocation.energy=Object.values(s.data.pairs||{}).reduce((sum,p)=>sum+Math.max(0,num(p.energy,0))+Math.max(0,num(p.upgradeEnergy,0)),0);
}

export function selectAugment(state, pairId, upgrade) {
  const s = state.systems.augmentations;
  if (!s.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const def = IDLE_NGU_AUGMENTATIONS.find(x => x.id === pairId);
  if (!def) throw new Error("AUGMENT_INVALIDE");
  s.data.activePair = pairId;
  s.data.trainUpgrade = Boolean(upgrade);
}

export function selectRitual(state, ritualId, context) {
  const s = state.systems.bloodMagic;
  if (!s.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const ritual = IDLE_NGU_BLOOD_RITUALS.find(x => x.id === ritualId);
  if (!ritual || !ritualUnlocked(ritual, context, state)) throw new Error("RITUEL_VERROUILLE");
  s.data.activeRitual = ritualId;
}

/* Lu dans le jeu (PitController::oneTossReward) : au-delà de 1E30, les paliers 12 à 16 (1E50, 1E55, 1E60, 1E65, 1E70) n'existent qu'avec le souhait n°4 ; sans lui, tout reste au palier 11. */
export const IDLE_MONEY_PIT_SEUILS_HAUTS_V1 = Object.freeze([1e50, 1e55, 1e60, 1e65, 1e70]);
function moneyPitTierV48_(gold, state) {
  let tier = moneyPitTierBasV48_(gold);
  if (tier >= 11 && state && wishLevelBrutV1(state, 4) >= 1) {
    for (const seuil of IDLE_MONEY_PIT_SEUILS_HAUTS_V1) { if (gold >= seuil) tier += 1; else break; }
  }
  return tier;
}
function moneyPitTierBasV48_(gold) {
  const thresholds=[1e5,1e7,1e9,1e11,1e13,1e15,1e18,1e21,1e24,1e27,1e30];
  let tier=0;
  for(let i=0;i<thresholds.length;i+=1){
    if(gold>=thresholds[i])tier=i+1;
    else break;
  }
  return tier;
}

/*
 * Money Pit, « One-Time Bonuses » (2026-09-24, audit des pages-guides : la FAQ les cite, rien
 * ne les versait). Seuils sur l'or TOTAL jeté (« sum over many tosses »), une fois chacun :
 *  - 1E8  : +100 Max Health et +1 Health Regen d'Aventure (page Money Pit + FAQ « 100M+ gold :
 *           +100 Max HP, +1 HP Regen ») ;
 *  - 1E10 : +1 Energy Bar et +1 Magic Bar (pages Money Pit, Energy et Magic ; la FAQ, plus
 *           ancienne, disait 1B) ;
 *  - 1E11 : Looty McLootFace (page Money Pit, FAQ « ~100b? lootymclootyface ») ; niveau non
 *           publié -> niveau de drop du catalogue (0). Non marqué versé tant que le sac est plein ;
 *  - 1E12 : +100 EXP (page Money Pit).
 * Le « +10 Power, +10 Toughness » du palier 1E8 (page Money Pit) est CONFIRMÉ par le code du jeu (build 1260, 2026-11-15) : versé avec le reste du palier.
 */
const MONEY_PIT_ONE_TIME_BONUSES_V1 = Object.freeze([
  Object.freeze({ bit: 1, gold: 1e8, adventureHp: 100, adventureRegen: 1, adventurePower: 10, adventureToughness: 10 }),
  Object.freeze({ bit: 2, gold: 1e10, energyBars: 1, magicBars: 1 }),
  Object.freeze({ bit: 4, gold: 1e11, item: "lootyMcLootFace" }),
  Object.freeze({ bit: 8, gold: 1e12, experience: 100 })
]);

/*
 * PitController::totalReward (méthode 1590) : à chaque jet, UN SEUL bonus unique, le premier palier atteint pas encore versé. Le palier 1E11 (un objet) sans place dans le sac arrête l'examen : les paliers
 * suivants attendent aussi. (Le jeu l'arrête également quand son filtre d'accessoires est coché ; les filtres SOREAL sont par zone : condition non reprise.)
 */
function applyMoneyPitOneTimeBonusesV1(state) {
  const total = Math.max(0, num(state.systems.moneyPit?.data?.totalGoldTossed, 0));
  let mask = Math.max(0, int(state.records.moneyPitOneTimeMask, 0));
  const out = [];
  let expVersee = 0;
  const adv = state.adventure && typeof state.adventure === "object" ? state.adventure : null;
  const permanent = adv ? (adv.permanent = adv.permanent && typeof adv.permanent === "object" ? adv.permanent : {}) : null;
  for (const b of MONEY_PIT_ONE_TIME_BONUSES_V1) {
    if (total < b.gold || (mask & b.bit)) continue;
    if (b.item) {
      if (!adv) break;
      const def = IDLE_ADVENTURE_SPECIALS[b.item];
      const livre = idleAdventureAddItemV1(adv, idleAdventureSpecialItemV1(b.item, int(def?.dropLevel, 0)));
      if (!livre) break;
    } else if (!permanent) {
      break;
    }
    if (b.adventureHp) permanent.adventureHp = Math.max(0, num(permanent.adventureHp, 0)) + b.adventureHp;
    if (b.adventurePower) permanent.adventurePower = Math.max(0, num(permanent.adventurePower, 0)) + b.adventurePower;
    if (b.adventureToughness) permanent.adventureToughness = Math.max(0, num(permanent.adventureToughness, 0)) + b.adventureToughness;
    if (b.adventureRegen) permanent.adventureRegen = Math.max(0, num(permanent.adventureRegen, 0)) + b.adventureRegen;
    if (b.energyBars) permanent.energyBarsFlat = Math.max(0, num(permanent.energyBarsFlat, 0)) + b.energyBars;
    if (b.magicBars) permanent.magicBarsFlat = Math.max(0, num(permanent.magicBarsFlat, 0)) + b.magicBars;
    /* PitController::tier4TotalReward (méthode 1611) : Character::addExp(100), donc avec les bonus d'EXP. */
    if (b.experience) { expVersee = expWithBonusV1(state, b.experience); state.currencies.experience = Math.max(0, num(state.currencies.experience, 0)) + expVersee; }
    mask |= b.bit;
    out.push(b.gold);
    break;
  }
  state.records.moneyPitOneTimeMask = mask;
  out.experience = expVersee;
  return out;
}

/*
 * Bonus TOTAUX apportés par le Money Pit depuis le début de la partie (2026-09-26, Norman : « il ne faudrait que les bonus totaux que le Money Pit
 * nous a apportés depuis le début »). L'historique ne garde que 20 jets : les totaux sont cumulés à part (data.rewardsTotal) ; pour une sauvegarde
 * d'avant, ils partent de l'historique disponible.
 */
const MONEY_PIT_TOTAL_KEYS_V1 = Object.freeze(["adventureStats", "adventurePower", "adventureToughness", "pilule", "levelUps", "adventureHp", "adventureRegen", "cubePower", "cubeToughness", "cubeBoth", "experience", "seeds", "wandoosLevels", "ap", "boosts", "energyBars", "magicBars"]);

function moneyPitTotalsVideV1() {
  const t = {};
  for (const k of MONEY_PIT_TOTAL_KEYS_V1) t[k] = 0;
  return t;
}

/* Bonus uniques versés par un jet, ajoutés aux totaux affichés (l'EXP : celle réellement versée). */
function moneyPitAjouterBonusUniquesV1(totaux, oneTime) {
  for (const seuil of oneTime) {
    const b = MONEY_PIT_ONE_TIME_BONUSES_V1.find(x => x.gold === seuil);
    if (!b) continue;
    totaux.adventureHp += num(b.adventureHp, 0);
    totaux.adventureRegen += num(b.adventureRegen, 0);
    totaux.adventurePower += num(b.adventurePower, 0);
    totaux.adventureToughness += num(b.adventureToughness, 0);
    totaux.energyBars += num(b.energyBars, 0);
    totaux.magicBars += num(b.magicBars, 0);
    if (b.experience) totaux.experience += num(oneTime.experience, 0);
  }
}

function moneyPitAjouterTotauxV1(totals, reward, boost) {
  for (const k of MONEY_PIT_TOTAL_KEYS_V1) {
    if (k !== "boosts" && reward && Number.isFinite(Number(reward[k]))) totals[k] += Number(reward[k]);
  }
  if (boost) totals.boosts += 1;
}

function moneyPitTotauxDepuisHistoriqueV1(history) {
  const t = moneyPitTotalsVideV1();
  for (const e of Array.isArray(history) ? history : []) moneyPitAjouterTotauxV1(t, e && e.reward, e && e.boost);
  return t;
}

export function moneyPitTotauxNormalisesV1(raw, history) {
  if (!raw || typeof raw !== "object") return moneyPitTotauxDepuisHistoriqueV1(history);
  const t = moneyPitTotalsVideV1();
  for (const k of MONEY_PIT_TOTAL_KEYS_V1) t[k] = Math.max(0, num(raw[k], 0));
  return t;
}

/*
 * Bonus TOTAUX de la roue journalière depuis le début (Norman, 2026-10-17 : « comme pour le Money Pit, un total de ce que la roue nous a donné : toute l'AP cumulée, etc. »). L'historique ne garde que 20 tours :
 * les totaux sont cumulés à part (data.rewardsTotal : { ap, seeds, items: { id: nombre } }) ; pour une sauvegarde d'avant, ils partent de l'historique disponible.
 */
function roueTotauxVidesV1() {
  return { ap: 0, seeds: 0, items: {} };
}
function roueAjouterTotauxV1(t, reward) {
  if (!reward || typeof reward !== "object") return t;
  if (Number.isFinite(Number(reward.ap))) t.ap += Math.max(0, Number(reward.ap));
  if (Number.isFinite(Number(reward.seeds))) t.seeds += Math.max(0, Number(reward.seeds));
  if (reward.items && typeof reward.items === "object") {
    for (const [id, n] of Object.entries(reward.items)) {
      if (/^[A-Za-z0-9_]{1,40}$/.test(id) && Number.isFinite(Number(n)) && Number(n) > 0) t.items[id] = num(t.items[id], 0) + Number(n);
    }
  }
  return t;
}
export function roueTotauxNormalisesV1(raw, history) {
  if (!raw || typeof raw !== "object") {
    const t = roueTotauxVidesV1();
    for (const e of Array.isArray(history) ? history : []) roueAjouterTotauxV1(t, e && e.reward);
    return t;
  }
  const t = roueTotauxVidesV1();
  t.ap = Math.max(0, num(raw.ap, 0));
  t.seeds = Math.max(0, num(raw.seeds, 0));
  for (const [id, n] of Object.entries(raw.items && typeof raw.items === "object" ? raw.items : {})) {
    if (/^[A-Za-z0-9_]{1,40}$/.test(id) && num(n, 0) > 0) t.items[id] = num(n, 0);
  }
  return t;
}

/* Table des lots du Money Pit par palier (wiki NGU Idle, page Money Pit, « Pit Reward Tiers »). Un seul lot de la liste du palier est tiré ; lue aussi pour l'AFFICHAGE (moneyPitSnapshotV1). */
/*
 * Lu dans le code du jeu (PitController::tier1Reward … tier11Reward, build 1260, 2026-11-16 ; détail : design/MONEY-PIT-CODE-DU-JEU-2026-11-16.md) : le tirage est UN entier uniforme, chaque cas est UN lot.
 * Puissance et Endurance sont deux lots distincts ; les boosts sont trois cas (Puissance, Endurance, Spécial) ; le palier 1 a un cas « rien » ; « niveaux » monte de 1 niveau un équipement porté (au hasard, ou tous)
 * ou les objets de la garderie. Les paliers 12 à 16 (Or au-delà de 1E50, souhait n°4) ne sont pas encore modélisés.
 */
const BP_ = (v) => ({ boost: v, type: "power" });
const BT_ = (v) => ({ boost: v, type: "toughness" });
const BS_ = (v) => ({ boost: v, type: "special" });
const trio_ = (v) => [BP_(v), BT_(v), BS_(v)];
const cube_ = (p, t, b) => [{ cubePower: p }, { cubeToughness: t }, { cubeBoth: b }];
export const IDLE_MONEY_PIT_REWARDS_V1 = [
  [],
  [...trio_(1), { adventurePower: 1 }, { adventureToughness: 1 }, { adventureHp: 10 }, { adventureRegen: 0.1 }, { rien: 1 }],
  [...trio_(2), { levelUpRandom: 1 }, { experience: 1 }, { adventurePower: 2 }, { adventureToughness: 2 }, { adventureHp: 20 }, { adventureRegen: 0.2 }],
  [...trio_(5), { levelUpRandom: 1 }, { experience: 2 }, { adventurePower: 5 }, { adventureToughness: 5 }, { adventureHp: 50 }, { adventureRegen: 0.5 }],
  [...trio_(10), { levelUpRandom: 2 }, { experience: 3 }, { adventurePower: 10 }, { adventureToughness: 10 }, { adventureHp: 75 }, { adventureRegen: 1 }],
  [...cube_(5, 5, 3), { levelUpAll: 1 }, { experience: 10 }, { seeds: 10 }, { adventurePower: 20 }, { adventureToughness: 20 }, { adventureHp: 150 }, { adventureRegen: 1.5 }],
  [...cube_(10, 10, 5), { levelUpAll: 1 }, { experience: 25 }, { seeds: 25 }, { adventurePower: 50 }, { adventureToughness: 50 }, { adventureHp: 200 }, { adventureRegen: 2 }, { wandoos: 1, wandoosMax: 20 }],
  [...cube_(20, 20, 10), { levelUpAll: 1 }, { experience: 25 }, { seeds: 100 }, { adventurePower: 100 }, { adventureToughness: 100 }, { adventureHp: 300 }, { adventureRegen: 3 }, { wandoos: 1, wandoosMax: 50 }, { levelUpDaycare: 1 }],
  [...cube_(50, 50, 25), { levelUpAll: 1 }, { experience: 200 }, { seeds: 200 }, { adventurePower: 150 }, { adventureToughness: 150 }, { adventureHp: 450 }, { adventureRegen: 5 }, { wandoos: 2, wandoosMax: 100 }, { levelUpDaycare: 1 }],
  [...cube_(100, 100, 50), { levelUpAll: 1 }, { experience: 300 }, { seeds: 300 }, { adventurePower: 200 }, { adventureToughness: 200 }, { adventureHp: 700 }, { adventureRegen: 6 }, { wandoos: 2, wandoosMax: 100 }, { levelUpDaycare: 1 }],
  [...cube_(150, 150, 75), { levelUpAll: 1 }, { experience: 400 }, { seeds: 500 }, { adventurePower: 250 }, { adventureToughness: 250 }, { adventureHp: 750 }, { adventureRegen: 7.5 }, { wandoos: 2, wandoosMax: 100 }, { levelUpDaycare: 1 }],
  [...cube_(200, 200, 100), { levelUpAll: 1 }, { experience: 500 }, { seeds: 700 }, { adventurePower: 300 }, { adventureToughness: 300 }, { adventureHp: 900 }, { adventureRegen: 9 }, { wandoos: 3, wandoosMax: 100 }, { levelUpDaycare: 1 }],
  /* Paliers 12 à 16 : 5 cas ; pilule de fer (fraction de (sang par heure)^0,25), niveaux, EXP, graines de grenade, niveaux de garderie ; EXP, graines et pilule x min(10, jets du run + 1). */
  ...[[0.2, 2500, 0.02], [0.25, 3000, 0.025], [0.3, 3500, 0.03], [0.35, 4000, 0.035], [0.4, 5000, 0.04]].map(([pilule, exp, graines]) => [{ pilule }, { levelUpAll: 1 }, { experience: exp, parJets: 1 }, { seedsPit: graines }, { levelUpDaycare: 1 }])
];

/* Lot concret d'un jet : pilule et graines de grenade se calculent sur l'état ; EXP des paliers 12+ multipliée par le facteur de jets (PitController::tossFactor). */
export function moneyPitLotConcretV1(state, context, lot, jetsAvant) {
  const facteur = Math.max(1, Math.min(10, int(jetsAvant, 0) + 1));
  if (lot.pilule !== undefined) {
    let base = Math.floor(Math.pow(bloodParSecondeV1(state, context) * 3600, 0.25));
    if (idleRangDifficulteV1(state.difficulty) >= 1) base *= perkBonusesV1(idlePerkNiveauxV1(state)).ironPillMultiplier;
    base = Math.max(0, Math.min(1e8, base));
    return { pilule: base * lot.pilule * facteur };
  }
  if (lot.seedsPit !== undefined) return { seeds: pitGrainesGrenadeV1(state, lot.seedsPit) * Math.floor(facteur) };
  if (lot.parJets) return { experience: Math.floor(lot.experience * facteur) };
  return lot;
}

/*
 * Lu dans le jeu (PitController::tier1Reward à tier16Reward, build 1260, méthodes 1592 à 1607, relu le 2026-12-08) : le tirage porte sur TOUS les cas du palier, que le système soit ouvert ou non. Seules les graines sont
 * perdues sans Yggdrasil (PlayerSettings.yggdrasilOn) ; le Cube et le niveau d'OS sont crédités quand même ; la garderie vide et la pilule sans sang ne donnent rien.
 * Anti-spoil (règle n°2) : ce que le joueur voit d'un lot d'un système fermé ne le nomme jamais (résultat et historique sans la ligne, totaux masqués, liste annoncée : « Rien »).
 */
export function moneyPitLotFermeV1(state, choix) {
  const ouvert = (id) => Boolean(state.systems[id] && state.systems[id].unlocked);
  if (choix.cubePower || choix.cubeToughness || choix.cubeBoth) return !ouvert("infinityCube");
  if (choix.wandoos) return !ouvert("wandoos");
  if (choix.seeds || choix.seedsPit !== undefined) return !ouvert("yggdrasil");
  if (choix.levelUpDaycare) return !ouvert("daycare");
  if (choix.pilule !== undefined) return !ouvert("bloodMagic");
  return false;
}

export function moneyPitLotsDuPalierV1(tier) {
  return IDLE_MONEY_PIT_REWARDS_V1[Math.min(tier, IDLE_MONEY_PIT_REWARDS_V1.length - 1)];
}

/* Totaux envoyés au joueur : les gains d'un système encore fermé restent comptés mais ne sont pas transmis. */
export function moneyPitDonneesVisiblesV1(state, systeme) {
  const copie = clone(systeme);
  const totaux = copie?.data?.rewardsTotal;
  if (totaux) {
    if (!state.systems.infinityCube?.unlocked) { totaux.cubePower = 0; totaux.cubeToughness = 0; totaux.cubeBoth = 0; }
    if (!state.systems.wandoos?.unlocked) totaux.wandoosLevels = 0;
  }
  return copie;
}

/*
 * « Niveaux » du Money Pit (lu dans le jeu : Equipment::levelUp = +1 niveau, plafonné à 100, sur un objet existant ; InventoryController::allLevelUp : arme, bottes, jambières, plastron, casque, tous les
 * accessoires portés et la seconde arme si débloquée, puis checkIfMaxxedAll (une pièce arrivée à 100 entre dans la collection, randomLevelUp aussi, pas daycareLevelUp) ; randomLevelUp : un emplacement au hasard parmi les 5 pièces et les emplacements d'accessoires, vide = rien ; daycareLevelUp : tous les objets de la garderie, build 1260, 2026-11-16).
 * Dans SOREAL le niveau d'un objet ne change que le plafond de ses stats (cleanItem) : la montée n'ajoute que le niveau. Retourne le nombre de niveaux ajoutés.
 */
export function moneyPitMonterNiveauxV1(state, mode, fois) {
  const adv = state.adventure || {};
  const inv = Array.isArray(adv.inventory) ? adv.inventory : [];
  const eq = adv.equipment || {};
  const monter = (o) => {
    if (!o || num(o.level, 0) >= 100) return 0;
    o.level = Math.min(100, Math.max(0, int(o.level, 0)) + 1);
    return 1;
  };
  const porte = (id) => (id ? inv.find((x) => x && String(x.id) === String(id)) : null);
  const monterPortee = (id) => {
    const o = porte(id);
    const gagne = monter(o);
    if (gagne && o.level >= 100) idleAdventureRecordItemV1(adv, o);
    return gagne;
  };
  if (mode === "levelUpDaycare") {
    let n = 0;
    for (const e of Array.isArray(state.systems.daycare?.data?.slots) ? state.systems.daycare.data.slots : []) {
      const gagne = monter(e && e.item);
      if (gagne && e.levelAtEntry !== undefined) e.levelAtEntry = Math.min(100, Math.max(0, int(e.levelAtEntry, 0)) + 1);
      n += gagne;
    }
    return n;
  }
  const accessoires = Array.isArray(eq.accessories) ? eq.accessories : [];
  if (mode === "levelUpAll") {
    let n = 0;
    for (const id of [eq.weapon, eq.boots, eq.legs, eq.chest, eq.head, ...accessoires, secondeArmeDebloqueeAdventureV1(adv) ? eq.weapon2 : ""]) n += monterPortee(id);
    return n;
  }
  const emplacements = 5 + Math.max(0, int(accessorySlotsCapacityAdventureV1(adv), 0));
  let n = 0;
  for (let i = 0; i < Math.max(1, int(fois, 1)); i += 1) {
    const r = Math.floor(Math.random() * emplacements);
    const id = r < 5 ? [eq.weapon, eq.boots, eq.legs, eq.chest, eq.head][r] : accessoires[r - 5];
    n += monterPortee(id);
  }
  return n;
}

export function tossMoneyPit(state, now, context) {
  const s = state.systems.moneyPit;
  if (!s.unlocked) throw new Error("SYSTEME_VERROUILLE");
  if (now < num(s.data.nextAt, 0)) throw new Error("PUITS_EN_RECHARGE");

  // NGU rule: the pit takes ALL current gold. 100k is only the minimum
  // required to receive a reward; the player cannot choose a smaller toss.
  const cost = Math.floor(Math.max(0, num(state.currencies.gold, 0)));
  /*
   * Moins que le minimum (Norman, 2026-10-08, capture du vrai jeu : « You feel a lot poorer... but nothing happened :c. Maybe you need to throw more gold? ») : le trou PREND quand même
   * tout l'or, sans récompense, ET le jet consomme le délai du trou comme un vrai jet (précisé par Norman après vérification dans NGU Idle). Même règle d'attente que plus bas (k + 1 heures après le k-ième jet) ;
   * le jet ne compte pas dans l'historique des lots. L'or jeté compte en revanche dans le total (PitController::engage, méthode 1587 : totalGold avant les récompenses, pour tout jet), donc aussi pour les bonus uniques.
   */
  if (cost < 1) throw new Error("OR_INSUFFISANT");
  if (cost < 100000) {
    const jets = Math.max(0, int(s.data.tossesThisRun, 0));
    state.currencies.gold = 0;
    s.data.tossesThisRun = jets + 1;
    s.data.lastTossAt = now;
    s.data.nextAt = now + (2 + jets) * 3600000;
    /* Lu dans le jeu (PitController::oneTossReward, build 1260, 2026-11-15) : les AP (partie entière du logarithme de l'Or jeté, avec les bonus d'AP) sont versés pour TOUT jet, avant le test du minimum de 100 000 : sous ce minimum seul le lot manque (« nothing happened »). */
    const ap = cost >= 10 ? apWithBonusV1(state, Math.floor(Math.log10(cost))) : 0;
    if (ap > 0) state.currencies.ap = Math.max(0, num(state.currencies.ap, 0)) + ap;
    s.data.totalGoldTossed = Math.max(0, num(s.data.totalGoldTossed, 0)) + cost;
    const uniques = applyMoneyPitOneTimeBonusesV1(state);
    if (uniques.length) {
      const totaux = moneyPitTotauxNormalisesV1(s.data.rewardsTotal, s.data.history);
      moneyPitAjouterBonusUniquesV1(totaux, uniques);
      s.data.rewardsTotal = totaux;
      return { rien: true, orPerdu: cost, ap, oneTime: uniques };
    }
    return { rien: true, orPerdu: cost, ap };
  }
  const tier = moneyPitTierV48_(cost, state);
  const tosses = Math.max(0, int(s.data.tossesThisRun, 0));

  state.currencies.gold = 0;
  s.data.tossesThisRun = tosses + 1;
  s.data.lastTossAt = now;
  s.data.totalGoldTossed = Math.max(0, num(s.data.totalGoldTossed, 0)) + cost;
  /*
   * Wiki Money Pit : « The initial cooldown for feeding the Money Pit is one hour. The cooldown period increases by another hour every time you feed it,
   * so after the first feeding, you have to wait 2 hours until you can feed it again, then 3 after the next, then 4, etc. » : après le k-ième jet du
   * run, l'attente est de k + 1 heures (la première heure est celle d'avant le premier jet, voir la remise à zéro au Rebirth : dernier jet + 1 h).
   * Corrigé le 2026-09-26 : le code attendait k heures (1 h après le premier jet), soit une heure de trop généreuse à chaque palier.
   */
  const cooldownHours = 2 + tosses;
  s.data.nextAt = now + cooldownHours * 3600000;
  s.level = Math.max(0, int(s.level, 0)) + 1;

  /* Un cas du palier, au hasard parmi tous (voir moneyPitLotFermeV1). Les graines d'un Yggdrasil fermé rebondissent dans le Trou : rien. */
  const candidats = moneyPitLotsDuPalierV1(tier);
  const choixBrut = candidats.length ? candidats[Math.floor(Math.random() * candidats.length)] : {};
  const ferme = moneyPitLotFermeV1(state, choixBrut);
  const graineEnfuie = ferme && (choixBrut.seeds !== undefined || choixBrut.seedsPit !== undefined);
  const sansEffet = ferme && (graineEnfuie || choixBrut.levelUpDaycare !== undefined || choixBrut.pilule !== undefined);
  const choix = sansEffet ? {} : moneyPitLotConcretV1(state, context, choixBrut, tosses);

  const reward = {};
  let boostGrant = null;
  state.adventure.permanent =
    state.adventure.permanent && typeof state.adventure.permanent === "object"
      ? state.adventure.permanent
      : {};

  for (const [k, v] of Object.entries(choix)) {
    if (k === "boost") {
      boostGrant = idleAdventureBoostV1(choix.type, v);
    } else if (k === "type" || k === "rien") {
      /* « type » précise le boost ; « rien » : le cas « sent mauvais » du palier 1 */
    } else if (k === "adventurePower" || k === "adventureToughness") {
      state.adventure.permanent[k] = Math.max(0, num(state.adventure.permanent[k], 0)) + v;
      reward[k] = (reward[k] || 0) + v;
    } else if (k === "pilule") {
      /* Lu dans le jeu (RebirthPowerSpell::givePartialAdventureSpell) : Puissance, Endurance, PV x3 et régénération x0,03, permanents. */
      const p = state.adventure.permanent;
      p.adventurePower = Math.max(0, num(p.adventurePower, 0)) + v;
      p.adventureToughness = Math.max(0, num(p.adventureToughness, 0)) + v;
      p.adventureHp = Math.max(0, num(p.adventureHp, 0)) + v * 3;
      p.adventureRegen = Math.max(0, num(p.adventureRegen, 0)) + v * 0.03;
      reward.pilule = (reward.pilule || 0) + v;
    } else if (k === "levelUpRandom" || k === "levelUpAll" || k === "levelUpDaycare") {
      const n = moneyPitMonterNiveauxV1(state, k, v);
      reward.levelUps = (reward.levelUps || 0) + n;
    } else if (k === "adventureStats") {
      state.adventure.permanent.adventurePower =
        Math.max(0, num(state.adventure.permanent.adventurePower, 0)) + v;
      state.adventure.permanent.adventureToughness =
        Math.max(0, num(state.adventure.permanent.adventureToughness, 0)) + v;
      reward.adventureStats = (reward.adventureStats || 0) + v;
    } else if (k === "cubePower" || k === "cubeToughness" || k === "cubeBoth") {
      const cube = state.adventure.cube && typeof state.adventure.cube === "object" ? state.adventure.cube : (state.adventure.cube = { power: 0, toughness: 0 });
      if (k !== "cubeToughness") cube.power = Math.max(0, num(cube.power, 0)) + v;
      if (k !== "cubePower") cube.toughness = Math.max(0, num(cube.toughness, 0)) + v;
      reward[k] = (reward[k] || 0) + v;
    } else if (k === "wandoos") {
      const os = state.systems.wandoos?.data?.osLevels;
      if (os) {
        const max = Math.min(100, num(choix.wandoosMax, 100));
        const gained = Math.max(0, Math.min(v, max - num(os.moneyPit, 0)));
        os.moneyPit = Math.max(0, num(os.moneyPit, 0)) + gained;
        reward.wandoosLevels = (reward.wandoosLevels || 0) + gained;
      }
    } else if (k === "wandoosMax") {
      /* plafond du palier, traité avec "wandoos" */
    } else if (k === "experience") {
      /* Wiki : « EXP rewards are affected by EXP bonus » */
      reward.experience = (reward.experience || 0) + expWithBonusV1(state, v);
    } else if (k === "adventureHp") {
      state.adventure.permanent.adventureHp =
        Math.max(0, num(state.adventure.permanent.adventureHp, 0)) + v;
      reward.adventureHp = (reward.adventureHp || 0) + v;
    } else if (k === "adventureRegen") {
      state.adventure.permanent.adventureRegen =
        Math.max(0, num(state.adventure.permanent.adventureRegen, 0)) + v;
      reward.adventureRegen = (reward.adventureRegen || 0) + v;
    } else {
      reward[k] = (reward[k] || 0) + v;
    }
  }

  // Wiki (page Money Pit) : AP fixe en plus du tirage, floor(log10(gold)).
  // Bonus AP commun appliqué comme aux autres sources (page Arbitrary Points), arrondi inférieur.
  reward.ap = apWithBonusV1(state, Math.floor(Math.log10(cost)));
  /* Gain d'un système fermé (Cube, niveau d'OS) : crédité et compté dans les totaux, jamais annoncé. */
  const gainCache = {};
  if (ferme) {
    for (const k of ["cubePower", "cubeToughness", "cubeBoth", "wandoosLevels"]) {
      if (reward[k] === undefined) continue;
      gainCache[k] = reward[k];
      delete reward[k];
    }
  }

  const oneTime = applyMoneyPitOneTimeBonusesV1(state);
  /* Totaux depuis le début : le jet, puis les bonus uniques versés par ce jet. */
  {
    const totaux = moneyPitTotauxNormalisesV1(s.data.rewardsTotal, s.data.history);
    moneyPitAjouterTotauxV1(totaux, reward, boostGrant);
    moneyPitAjouterTotauxV1(totaux, gainCache, null);
    moneyPitAjouterBonusUniquesV1(totaux, oneTime);
    s.data.rewardsTotal = totaux;
  }

  for (const [k, v] of Object.entries(reward)) {
    if (Object.prototype.hasOwnProperty.call(state.currencies, k)) {
      state.currencies[k] += v;
    }
  }
  if (boostGrant) idleAdventureAddItemV1(state.adventure, boostGrant);

  const resultat={
    cost,
    tier,
    reward,
    boost:boostGrant ? { type: boostGrant.boostType, strength: boostGrant.strength } : null,
    cooldownHours,
    nextAt:s.data.nextAt
  };
  // Seuils d'or total des One-Time Bonuses versés par ce jet (hors `reward`, qui ne décrit que le tirage).
  if (oneTime.length) resultat.oneTime = oneTime;
  if (graineEnfuie) resultat.graineEnfuie = true;

  const historique=Array.isArray(s.data.history)?s.data.history:[];
  historique.unshift({
    at:now,
    cost,
    tier,
    reward:Object.assign({},reward),
    boost:resultat.boost,
    ...(graineEnfuie ? { graineEnfuie: true } : {})
  });
  s.data.history=historique.slice(0,IDLE_MONEY_PIT_HISTORIQUE_MAX_V1);

  return resultat;
}

/* Seuils d'Or du palier 1 à 11 (wiki Money Pit, « Pit Reward Tiers », colonne MIN GOLD). */
export const IDLE_MONEY_PIT_SEUILS_V1 = Object.freeze([1e5, 1e7, 1e9, 1e11, 1e13, 1e15, 1e18, 1e21, 1e24, 1e27, 1e30]);

/*
 * Récompenses POSSIBLES du palier que l'Or EN STOCK atteindrait (Norman, 2026-11-02 : « suivant ce que le joueur a en stock, montre-lui les récompenses possibles pour son palier »), pour l'AFFICHAGE du Trou sans fond.
 * Lu ICI, à la source du tirage (IDLE_MONEY_PIT_REWARDS_V1), jamais recopié côté client. Le wiki NGU Idle (page Money Pit) liste les lots de chaque palier mais NE PUBLIE AUCUNE probabilité (« hidden reward index ») :
 * aucun pourcentage n'est envoyé ; le moteur tire un lot parmi la liste du palier (tossMoneyPit), la liste envoyée est donc l'ensemble exact des tirages possibles.
 * Anti-spoil (règle n°2) : un lot d'un système fermé n'est jamais décrit ; ces lots sont réunis avec le cas « rien » en une seule entrée { rien: 1, cas: nombre de cas }, pour que les chances restent vraies.
 * `min` / `suivant` ne servent qu'au client pour redemander une synchro quand l'Or franchit un palier (jamais affichés).
 */
export function moneyPitSnapshotV1(state, context) {
  const s = state.systems.moneyPit;
  if (!s || !s.unlocked) return null;
  const or = Math.floor(Math.max(0, num(state.currencies.gold, 0)));
  const tier = moneyPitTierV48_(or, state);
  const xp = Math.max(0, num(idleNguBonusesLectureV1(state).xpMultiplier, 1));
  const lots = [];
  if (tier > 0) {
    let sansRien = 0;
    for (const choix of moneyPitLotsDuPalierV1(tier)) {
      if (choix.rien || moneyPitLotFermeV1(state, choix)) { sansRien += 1; continue; }
      const lot = Object.assign({}, moneyPitLotConcretV1(state, context, choix, int(s.data.tossesThisRun, 0)));
      /* Wiki : « EXP rewards are affected by EXP bonus » : on montre ce que le tirage donnerait vraiment. */
      if (lot.experience) lot.experience = expAvecMultiplicateurV1(lot.experience, xp);
      lots.push(lot);
    }
    if (sansRien) lots.push(sansRien > 1 ? { rien: 1, cas: sansRien } : { rien: 1 });
  }
  return {
    tier,
    min: tier > IDLE_MONEY_PIT_SEUILS_V1.length ? IDLE_MONEY_PIT_SEUILS_HAUTS_V1[tier - IDLE_MONEY_PIT_SEUILS_V1.length - 1] : (tier > 0 ? IDLE_MONEY_PIT_SEUILS_V1[tier - 1] : 0),
    suivant: tier < IDLE_MONEY_PIT_SEUILS_V1.length ? IDLE_MONEY_PIT_SEUILS_V1[tier] : (wishLevelBrutV1(state, 4) >= 1 && tier - IDLE_MONEY_PIT_SEUILS_V1.length < IDLE_MONEY_PIT_SEUILS_HAUTS_V1.length ? IDLE_MONEY_PIT_SEUILS_HAUTS_V1[tier - IDLE_MONEY_PIT_SEUILS_V1.length] : 0),
    lots,
    /* Wiki : « The pit also rewards AP using the formula log10(gold) » (en plus du lot, avec le bonus AP commun). */
    ap: tier > 0 ? apWithBonusV1(state, Math.floor(Math.log10(Math.max(1, or)))) : 0
  };
}

/*
 * 2026-09-23 : table complète de la page Daily Spin (chaque palier totalise 100 %). Les potions, Lucky Charm et
 * Bar Bar sont désormais réels (boutique Sellout) et s'activent immédiatement. MacGuffin Muffin : réel depuis le
 * 2026-09-23 (IDLE_SELLOUT_EFFECTS_V1.macguffinMuffin, consommé au Rebirth par idle-macguffins-v1.js). Beast
 * Butter (Questing) et Poop (IDLE_SELLOUT_EFFECTS_V1.poop -> stock state.selloutEffects.poop, utilisé sur un fruit
 * d'Yggdrasil, idle-yggdrasil-extra-v1.js) sont réels depuis le 2026-09-23.
 */
const P = (item, poids, n = 1) => ({ items: { [item]: n }, poids });
export const IDLE_DAILY_SPIN_JACKPOTS_V1 = {
  3: { energyPotionAlpha: 1, energyPotionBeta: 1, magicPotionAlpha: 1, magicPotionBeta: 1, luckyCharm: 1, energyBarBar: 1, magicBarBar: 1, poop: 2 },
  4: { energyPotionAlpha: 1, energyPotionBeta: 1, energyPotionDelta: 1, magicPotionAlpha: 1, magicPotionBeta: 1, magicPotionDelta: 1, luckyCharm: 1, energyBarBar: 1, magicBarBar: 1, poop: 5, superLuckyCharm: 1, littleBluePill1000: 1 },
  5: { energyPotionAlpha: 2, energyPotionBeta: 2, energyPotionDelta: 1, magicPotionAlpha: 2, magicPotionBeta: 2, magicPotionDelta: 1, luckyCharm: 2, energyBarBar: 2, magicBarBar: 2, poop: 10, superLuckyCharm: 1, littleBluePill1000: 2, beastButter: 1, macguffinMuffin: 1 },
  6: { energyPotionAlpha: 2, energyPotionBeta: 2, energyPotionDelta: 2, magicPotionAlpha: 2, magicPotionBeta: 2, magicPotionDelta: 2, luckyCharm: 3, energyBarBar: 3, magicBarBar: 3, poop: 25, superLuckyCharm: 2, littleBluePill1000: 3, beastButter: 2, macguffinMuffin: 2 },
  7: { energyPotionAlpha: 3, energyPotionBeta: 3, energyPotionDelta: 3, magicPotionAlpha: 3, magicPotionBeta: 3, magicPotionDelta: 3, luckyCharm: 3, energyBarBar: 3, magicBarBar: 3, poop: 25, superLuckyCharm: 3, littleBluePill1000: 5, beastButter: 3, macguffinMuffin: 3 }
};
const J = (t, poids) => ({ items: IDLE_DAILY_SPIN_JACKPOTS_V1[t], poids });
export const IDLE_DAILY_SPIN_REWARDS_V1 = [
  [{ ap: 50, poids: 70 }, { ap: 100, poids: 30 }],
  [{ ap: 100, poids: 53 }, { ap: 200, poids: 35 }, { ap: 1000, poids: 10 }, P("energyPotionAlpha", 1), P("magicPotionAlpha", 1)],
  [{ ap: 200, poids: 53 }, { ap: 400, poids: 30 }, { ap: 2000, poids: 10 }, P("energyPotionAlpha", 1), P("magicPotionAlpha", 1), P("energyPotionBeta", 1), P("magicPotionBeta", 1), P("luckyCharm", 1), P("energyBarBar", 1), P("magicBarBar", 1)],
  [{ ap: 300, poids: 37 }, { ap: 600, poids: 25 }, { ap: 3000, poids: 10 }, P("energyPotionAlpha", 2), P("magicPotionAlpha", 2), P("energyPotionBeta", 1), P("magicPotionBeta", 1), P("luckyCharm", 2), P("energyBarBar", 2), P("magicBarBar", 2), { seeds: 20, poids: 10 }, P("poop", 5, 2), J(3, 0.5), { ap: 50000, poids: 0.5 }],
  [{ ap: 500, poids: 50 }, { ap: 1000, poids: 25 }, { ap: 5000, poids: 10 }, P("energyPotionAlpha", 1), P("magicPotionAlpha", 1), P("energyPotionBeta", 1), P("magicPotionBeta", 1), P("luckyCharm", 1), P("energyBarBar", 1), P("magicBarBar", 1), { seeds: 100, poids: 5 }, P("poop", 1, 5), J(4, 0.5), { ap: 75000, poids: 0.5 }, P("energyPotionDelta", 0.5), P("magicPotionDelta", 0.5)],
  [{ ap: 800, poids: 36 }, { ap: 1600, poids: 25 }, { ap: 8000, poids: 10 }, P("energyPotionAlpha", 2), P("magicPotionAlpha", 2), P("energyPotionBeta", 1), P("magicPotionBeta", 1), P("luckyCharm", 2), P("energyBarBar", 2), P("magicBarBar", 2), { seeds: 400, poids: 10 }, P("poop", 5, 10), J(5, 0.5), { ap: 100000, poids: 0.5 }, P("energyPotionDelta", 0.5), P("magicPotionDelta", 0.5)],
  [{ ap: 1200, poids: 35 }, { ap: 2400, poids: 25 }, { ap: 12000, poids: 10 }, P("energyPotionAlpha", 2, 2), P("magicPotionAlpha", 2, 2), P("energyPotionBeta", 1, 2), P("magicPotionBeta", 1, 2), P("luckyCharm", 2, 2), P("energyBarBar", 2, 2), P("magicBarBar", 2, 2), { seeds: 2000, poids: 10 }, P("poop", 5, 25), P("energyPotionDelta", 1), P("magicPotionDelta", 1), J(6, 0.5), { ap: 150000, poids: 0.5 }],
  [{ ap: 1500, poids: 35 }, { ap: 3000, poids: 25 }, { ap: 15000, poids: 10 }, P("energyPotionAlpha", 2, 2), P("magicPotionAlpha", 2, 2), P("energyPotionBeta", 1, 2), P("magicPotionBeta", 1, 2), P("luckyCharm", 2, 2), P("energyBarBar", 2, 2), P("magicBarBar", 2, 2), { seeds: 5000, poids: 10 }, P("poop", 5, 25), P("energyPotionDelta", 1), P("magicPotionDelta", 1), J(7, 0.5), { ap: 175000, poids: 0.5 }]
];

/*
 * Table de la roue pour l'AFFICHAGE (Norman, 2026-10-31 : « la roue montre chacune des récompenses possibles ») : lue ICI, à la source du tirage, jamais recopiée côté client.
 * Un élément par récompense, dans l'ordre du tirage : { poids (en %), ap | seeds | items:{id:nombre} } ; plusieurs ids dans items = le Jackpot.
 */
export function dailySpinTableAffichageV1(tier) {
  const table = IDLE_DAILY_SPIN_REWARDS_V1[Math.max(0, Math.min(IDLE_DAILY_SPIN_REWARDS_V1.length - 1, int(tier, 0)))];
  return table.map(e => e.items ? { poids: e.poids, items: Object.assign({}, e.items) } : (e.ap ? { poids: e.poids, ap: e.ap } : { poids: e.poids, seeds: e.seeds }));
}
export function dailySpinSnapshotV1(state) {
  const s = state.systems.dailySpin;
  if (!s || !s.unlocked) return null;
  const tier = dailySpinTierV48_(Math.max(0, int(s.data.totalSpins, s.level)));
  /* Table du palier du DERNIER tour si elle diffère (la roue figée « déjà tourné » montre le secteur gagnant sur la roue de ce tour-là). */
  const dernier = Array.isArray(s.data.history) && s.data.history[0] ? Math.max(0, int(s.data.history[0].tier, 0)) : -1;
  return { tier, table: dailySpinTableAffichageV1(tier), derniere: dernier >= 0 && dernier !== tier ? { tier: dernier, table: dailySpinTableAffichageV1(dernier) } : null };
}

function dailySpinTierV48_(spins) {
  const thresholds=[0,7,14,30,60,120,180,365];
  let tier=0;
  for(let i=0;i<thresholds.length;i+=1){
    if(spins>=thresholds[i])tier=i;
    else break;
  }
  return tier;
}

function spinDaily(state, now) {
  const s = state.systems.dailySpin;
  if (!s.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const previousReadyAt = Math.max(0, num(s.data.readyAt, 0));
  if (now < previousReadyAt) throw new Error("ROUE_PAS_PRETE");

  const totalBefore = Math.max(0, int(s.data.totalSpins, s.level));
  const tier = dailySpinTierV48_(totalBefore);
  /*
   * Norman (2026-09-14) : "Regarde bien le wiki pour voir les % de
   * chance... JE VEUX QUE CHAQUE STATISTIQUES SOIENT INTEGREES." Table
   * complète relue directement sur le wiki NGU (page Daily Spin, via
   * navigateur) : chaque palier liste des lots à pourcentages RÉELS
   * (pondérés, jamais uniformes). Les lots AP/Seeds (déjà de vraies
   * monnaies SOREAL) sont repris avec leurs vrais pourcentages ; les
   * lots non buildables (Potions Energy/Magic, Lucky Charm, Bar Bar,
   * Poop, Consumables Jackpot — aucun n'existe encore côté SOREAL) sont
   * honnêtement omis plutôt que remplacés par une valeur inventée — le
   * jeu n'était de toute façon jamais censé donner de l'Or via la roue
   * (l'ancienne implémentation SOREAL le faisait à tort, jamais présent
   * sur le wiki).
   * Tier 7 (365 spins) : le wiki documente un vrai bug du jeu original
   * ("2000 Seeds (10%)[2]" avec la note "BUG: you get 5000 seeds
   * instead") — repris tel quel (5000), car c'est le comportement RÉEL
   * vécu par les joueurs, pas la valeur nominale jamais atteignable.
   */
  const table = IDLE_DAILY_SPIN_REWARDS_V1[Math.min(tier, IDLE_DAILY_SPIN_REWARDS_V1.length - 1)];
  const poidsTotal = table.reduce((sum, entree) => sum + entree.poids, 0);
  let curseur = Math.random() * poidsTotal;
  let choix = table[table.length - 1];
  for (const entree of table) {
    if (curseur < entree.poids) { choix = entree; break; }
    curseur -= entree.poids;
  }
  /* Rang du lot tiré dans la table du palier : la roue (affichage) s'arrête sur ce secteur, elle ne tire rien. */
  const secteur = table.indexOf(choix);
  let reward;
  if (choix.items) {
    reward = { items: Object.assign({}, choix.items) };
    for (const [id, n] of Object.entries(choix.items)) idleSelloutApplyEffectV1(state, id, n);
  } else {
    reward = choix.ap ? { ap: choix.ap } : { seeds: choix.seeds };
    /* AP : bonus AP commun (page Arbitrary Points : toutes les sources sauf ITOPOD), arrondi inférieur. */
    if (reward.ap) reward.ap = apWithBonusV1(state, reward.ap);
    for (const [k, v] of Object.entries(reward)) state.currencies[k] += v;
  }

  s.level = totalBefore + 1;
  s.data.totalSpins = s.level;
  /* Totaux depuis le début : l'historique d'AVANT ce tour, puis ce tour. */
  s.data.rewardsTotal = roueAjouterTotauxV1(roueTotauxNormalisesV1(s.data.rewardsTotal, s.data.history), reward);
  /*
   * Cadence de 24 h, temps en retard « banké » vers le prochain tour. Plafond de banque : « maximum time banked by the
   * daily spin system from 36 hours to 7 days » (4G's Sellout Shop, 7-Day Time Bank for Daily Spin!) : le plafond
   * total (24 h de cadence + retard banké) passe de 36 h à 7 jours, soit 12 h puis 144 h de retard banké
   * (lecture retenue : le retard banké de 12 h du code d'origine est bien 36 h - 24 h).
   */
  const bankCapMs = (state.selloutShop?.purchases?.dailySpinTimeBank > 0 ? 7 * 24 : 36) * 3600000 - 24 * 3600000;
  const bankedMs = Math.min(bankCapMs, Math.max(0, now - previousReadyAt));
  s.data.readyAt = now + 24 * 3600000 - bankedMs;

  const resultat={
    reward,
    tier,
    secteur,
    totalSpins:s.data.totalSpins,
    bankedMs,
    readyAt:s.data.readyAt
  };
  const historique=Array.isArray(s.data.history)?s.data.history:[];
  historique.unshift({
    at:now,
    tier,
    secteur,
    reward:Object.assign({},reward),
    totalSpins:s.data.totalSpins
  });
  s.data.history=historique.slice(0,IDLE_MONEY_PIT_HISTORIQUE_MAX_V1);

  return resultat;
}

function laserSwordPair(state) {
  const pair=state.systems.augmentations?.data?.pairs?.laserSword;
  return {
    level:Math.max(0,int(pair?.level,0)),
    upgradeLevel:Math.max(0,int(pair?.upgradeLevel,0))
  };
}

/*
 * "100 Levels Challenge" (audit 2026-09-16, augments-and-challenges.md) :
 * "total levels gained from Augments+Blood Magic+Time Machine+Wandoos+
 * Beards COMBINED capped at 100/rebirth". Le pool est un simple compteur
 * remis à zéro à chaque Rebirth (applyRebirthResetV56_) ; chaque site de
 * gain (advanceAugmentations, advanceBloodMagic, advanceTimeMachine,
 * advanceTrackSystem pour Wandoos, advanceBeardTrack) vérifie le budget
 * restant AVANT de dépenser une ressource pour ce niveau — jamais après
 * coup, pour ne jamais faire perdre de l'Or déjà dépensé sans le niveau
 * correspondant (même invariant que les gardes "Or insuffisant" déjà
 * présentes dans ces mêmes fonctions).
 */
export function challengeHundredLevelsRemaining(state) {
  if (state.challenge?.active !== "hundredLevels") return Infinity;
  return Math.max(0, 100 - Math.max(0, int(state.challenge.hundredLevelsGained, 0)));
}

export function defiNiveaux100SnapshotV1(state) {
  if (state.challenge?.active !== "hundredLevels") return { actif: false };
  return { actif: true, restants: challengeHundredLevelsRemaining(state) };
}

export function challengeHundredLevelsConsume(state, amount) {
  if (state.challenge?.active !== "hundredLevels" || !(amount > 0)) return;
  state.challenge.hundredLevelsGained = Math.max(0, int(state.challenge.hundredLevelsGained, 0)) + amount;
}

function challengeDefinition(id, tier = "normal") {
  return challengeDefsForTierV1(tier).find(def=>def.id===String(id||"")) || null;
}

function challengeUnlocked(def,state,context={}) {
  if(!def||!state.systems.challenges?.unlocked)return false;
  /* Lu dans le jeu (les unlocked() des contrôleurs de défi, build 1260, 2026-11-17) : la condition ne dépend jamais de la difficulté ; les mêmes règles valent pour Evil et Sadistic. */
  const highestBoss=Math.max(0,int(state.records.highestBoss,context.bosses||0));
  if(def.id==="basic")return highestBoss>=58;
  if(def.id==="noAugmentations")return highestBoss>=75;
  if(def.id==="twentyFourHours")return Boolean(state.challenge.basicSous24h)||num(state.challenge.bestMs?.basic,Infinity)<24*3600000;
  if(def.id==="hundredLevels")return nguLevelSumsV1(state,state.systems.ngu?.data?.tier).energy>=10;   /* lu dans le jeu (AllNGUController::unlocked100LevelChallenge) */
  /* Wiki Challenges : « Discover (NOT complete) every piece of the GRB set » -- les 7 pièces vues au moins une fois. */
  if(def.id==="noEquipment"){
    const grbVues=["head","chest","legs","boots","weapon","necklace","meat"].every(slot=>Boolean(state.adventure?.itemList?.["grb:"+slot]?.seen));
    return Boolean(grbVues||state.adventure?.completedSets?.grb||state.adventure?.setRewards?.noEquipmentChallenge);
  }
  if(def.id==="troll")return int(state.adventure?.titans?.t2?.kills,0)>0;
  if(def.id==="noRebirth")return int(state.adventure?.titans?.t3?.kills,0)>0;
  if(def.id==="laserSword")return Boolean(state.challenge.laserUnlocked)||(laserSwordPair(state).level>=1&&laserSwordPair(state).upgradeLevel>=1);
  if(def.id==="blind")return int(state.adventure?.titans?.t4?.kills,0)>0;
  if(def.id==="noNgu"){const n=nguLevelSumsV1(state);return n.energy+n.magic>=10000;}   /* lu dans le jeu (AllNGUController::nguChallengeUnlocked 3978 : la somme n'est pas remise à zéro entre la boucle Énergie et la boucle Magie, seuil 10 000 sur le cumul ; corrigé le 2026-11-20) */
  if(def.id==="noTimeMachine")return Boolean(state.systems.diggers?.unlocked);
  return false;
}

function challengeTargetBoss(def,completion) {
  if(!def||!def.targetBoss)return 0;
  const cible=Math.max(0,int(def.targetBoss,0)+Math.max(0,int(completion,0))*Math.max(0,int(def.targetStep,0)));
  /* Lu dans le jeu (Hour24ChallengeController::targetBoss) : plafonné au dernier boss. */
  return def.id==="twentyFourHours"?Math.min(300,cible):cible;
}

/*
 * Classement des défis (Norman, 2026-10-27) : les défis dont le joueur peut voir le classement (débloqués, actifs ou déjà terminés : jamais un défi encore verrouillé, règle n°2) et ses meilleurs temps (state.challenge.bestMs : palier « normal » seulement,
 * c'est le seul qui garde un temps). `visibles` ne dépend que de l'état du joueur qui regarde ; `temps` d'un autre joueur est filtré par les identifiants de `visibles` côté serveur.
 */
export function challengeClassementVuesV1(state,context={}) {
  const defs=challengeDefsForTierV1("normal");
  const temps={};
  defs.forEach(def=>{
    const ms=num(state.challenge?.bestMs?.[def.id],0);
    if(ms>0&&Number.isFinite(ms))temps[def.id]=Math.round(ms);
  });
  const visibles=defs.filter(def=>def.implemented&&(challengeUnlocked(def,state,context)||temps[def.id]>0||state.challenge?.active===def.id)).map(def=>({id:def.id,name:def.name}));
  return {visibles,temps};
}

function challengeSnapshotDefinitions(state,context={}) {
  const tier=challengeTierV1(state);
  const completions=challengeCompletionsV1(state,tier);
  /* Anti-spoil (AGENTS.md, règle n°2) : un défi encore verrouillé n'est jamais envoyé au client. */
  return challengeDefsForTierV1(tier).map(def=>{
    const completion=Math.max(0,int(completions?.[def.id],0));
    /* AP annoncé = AP crédité (AdventureController / *ChallengeController::expectedAPReward = Character::checkAPAdded, build 1260, IL, 2026-11-22) : base (x niveau si scaleByNumber) majorée par le bonus AP commun (apWithBonusV1) ; l'EXP « expected » reste la base. apBase = la base brute. */
    const apBase=Math.max(0,num(def.reward?.ap,0))*(def.reward?.scaleByNumber?completion+1:1);
    /* L'EXP annoncée est celle qui sera créditée, comme l'AP (lu dans le jeu : showChallengeInfo -> Character::checkExpAdded). */
    const experienceBase=Math.max(0,num(def.reward?.experience,0))*(def.reward?.scaleByNumber?completion+1:1);
    const experience=Math.floor(experienceBase*Math.max(0,num(idleNguBonusesLectureV1(state).xpMultiplier,1)));
    return Object.assign({},clone(def),{
      reward:Object.assign({},clone(def.reward||{}),{experience,experienceBase,ap:apWithBonusV1(state,apBase),apBase}),
      tier,
      completion,
      unlocked:challengeUnlocked(def,state,context),
      targetBoss:challengeTargetBoss(def,completion),
      active:state.challenge.active===def.id
    });
  }).filter(def=>def.unlocked||def.active||def.completion>0);
}

/*
 * Fin d'un défi (page Challenges : « Win Condition(s): Defeat Boss #58 »). Dans le jeu, le défi se termine tout seul dès que
 * la condition est remplie : plus besoin d'un bouton « Valider ». Le résultat est mémorisé dans state.challenge.lastCompletion
 * pour que le client l'annonce.
 */
export function autoCompleteChallengeV1(state, context, now) {
  const active = String(state.challenge?.active || "");
  /* Lu dans le jeu (LaserSwordChallengeController::Update, build 1260, 2026-11-17) : le défi est débloqué une fois que l'Augment 6 a niveau >= 1 et amélioration >= 1, et le reste ensuite (drapeau jamais retiré, même après un Rebirth). */
  if (state.systems.challenges?.unlocked && !state.challenge?.laserUnlocked) {
    const paire = laserSwordPair(state);
    if (paire.level >= 1 && paire.upgradeLevel >= 1) state.challenge.laserUnlocked = true;
  }
  if (!active || !state.systems.challenges?.unlocked) return;
  /* lu dans le jeu, build 1260, 2026-11-17 : AllChallengesController::quitChallenge programme delayedBlindQuit à +180 s (Invoke) ; l'échéance venue, BlindChallengeController::failedChallenge abandonne le défi. */
  if (active === "blind" && num(state.challenge.blindQuitAt, 0) > 0 && num(now, 0) >= num(state.challenge.blindQuitAt, 0)) {
    challengeAction(state, { mode: "stop", immediat: true }, context || {}, now);
    return;
  }
  const tier = challengeTierV1(state);
  const def = challengeDefinition(active, tier);
  if (!def) return;
  /* Lu dans le jeu (Hour24ChallengeController::Update + challengeFailed, build 1260, 2026-11-17) : à 86400 s de défi (>=) il échoue tout seul, sans récompense. */
  if (active === "twentyFourHours" && num(state.challenge.startedAt, 0) > 0 && num(now, 0) - num(state.challenge.startedAt, 0) >= 24 * 3600000) {
    challengeAction(state, { mode: "stop" }, context || {}, now);
    state.challenge.lastFailure = { id: active, seq: Math.max(0, int(state.challenge.lastFailure?.seq, 0)) + 1, at: now };
    return;
  }
  const done = Math.max(0, int(challengeCompletionsV1(state, tier)?.[active], 0));
  if (active === "laserSword") {
    const need = 2 + done;
    const pair = laserSwordPair(state);
    if (pair.level < need || pair.upgradeLevel < need) return;
  } else {
    const target = challengeTargetBoss(def, done);
    if (!(target > 0) || num(context?.bosses, 0) < target) return;
  }
  try {
    const res = challengeAction(state, { mode: "complete", challenge: active }, context || {}, now);
    state.challenge.lastCompletion = Object.assign({}, res, { seq: Math.max(0, int(state.challenge.lastCompletion?.seq, 0)) + 1, at: now });
  } catch (_) { /* condition de temps ratée (24 Hour) : le défi reste actif jusqu'à abandon */ }
}

export function challengeAction(state, payload, context, now) {
  const mode=String(payload.mode||"start");
  if(!state.systems.challenges.unlocked)throw new Error("SYSTEME_VERROUILLE");

  if(mode==="stop"){
    const stopped=String(state.challenge.active||"");
    /*
     * lu dans le jeu, build 1260, 2026-11-17 : AllChallengesController::quitChallenge, défi Blind : « for anti-cheat purposes, the Blind Challenge will not quit instantly, but instead in about 3 minutes » :
     * CancelInvoke puis Invoke("delayedBlindQuit", 180) ; une nouvelle demande repart de zéro. Les autres défis s'abandonnent tout de suite.
     */
    if(stopped==="blind"&&!payload.immediat){
      state.challenge.blindQuitAt=num(now,0)+180000;
      return {stopped:false,differe:true,challenge:stopped,quitteA:state.challenge.blindQuitAt};
    }
    delete state.challenge.blindQuitAt;
    state.challenge.active="";
    state.challenge.activeTier="normal";
    state.challenge.startedAt=0;
    state.challenge.troll=createTrollStateV1();
    return {stopped:Boolean(stopped),challenge:stopped};
  }

  const id=String(payload.challenge||state.challenge.active||"basic");
  const tier=challengeTierV1(state);
  const def=challengeDefinition(id,tier);
  if(!def)throw new Error("DEFI_INVALIDE");
  const completions=challengeCompletionsV1(state,tier);

  if(mode==="complete"){
    /* Le défi se termine seul (autoCompleteChallengeV1) : un « valider » tardif renvoie simplement le résultat déjà obtenu. */
    if(state.challenge.active!==id&&state.challenge.lastCompletion?.completed===id&&num(now,0)-num(state.challenge.lastCompletion.at,0)<120000){
      const {seq,at,...deja}=state.challenge.lastCompletion;
      return deja;
    }
    if(state.challenge.active!==id)throw new Error("DEFI_NON_ACTIF");
    const before=Math.max(0,int(completions[id],0));
    const target=challengeTargetBoss(def,before);
    if(target>0&&num(context.bosses,0)<target)throw new Error("OBJECTIF_NON_ATTEINT");
    if(id==="twentyFourHours"&&now-num(state.challenge.startedAt,now)>=24*3600000)throw new Error("DEFI_ECHOUE_TEMPS");
    if(id==="laserSword"){
      // Wiki : "Make a (2/2 + 1/1 per completion) Laser Sword" — palier 2/2 à la 1re, +1/+1 par completion suivante.
      const requiredLevel=2+before;
      const pair=laserSwordPair(state);
      if(pair.level<requiredLevel||pair.upgradeLevel<requiredLevel)throw new Error("OBJECTIF_NON_ATTEINT");
    }

    const elapsed=Math.max(0,now-num(state.challenge.startedAt,now));
    const rewarded=before<Math.max(0,int(def.max,0));
    let rewardExperienceGagnee=0;
    let rewardApCredite=0;
    const rewardScale=def.reward?.scaleByNumber?before+1:1;
    const rewardExperience=Math.max(0,num(def.reward?.experience,0))*rewardScale;
    const rewardAp=Math.max(0,num(def.reward?.ap,0))*rewardScale;
    /* Lu dans le jeu (BasicChallengeController::complete / Character::totalRecycleBonus, build 1260, 2026-11-17) : le compteur brut curCompletions continue de monter au-delà du max et le recyclage vaut 0,1 x ce compteur brut. */
    if(id==="basic"&&tier==="normal")state.challenge.basicCompletionsRaw=Math.max(0,int(state.challenge.basicCompletionsRaw,0),before)+1;
    if(rewarded){
      completions[id]=before+1;
      /* Lu dans le jeu (récompense de défi -> Character::addExp) : tous les bonus d'EXP s'appliquent, puis arrondi inférieur. */
      rewardExperienceGagnee=Math.floor(rewardExperience*Math.max(0,num(idleNguBonusesLectureV1(state).xpMultiplier,1)));
      state.currencies.experience+=rewardExperienceGagnee;
      /* Page Arbitrary Points : AP des défis majoré par le bonus AP commun, arrondi inférieur. */
      rewardApCredite=apWithBonusV1(state,rewardAp);
      state.currencies.ap+=rewardApCredite;
      /* Basic Challenge Sadistic : mayo de chaque type (page Challenges, idle-cards-v1.js). */
      if(tier==="extreme"&&id==="basic")idleCardsGrantChallengeMayoV1(state,completions[id]);
    }
    if(id==="basic"&&elapsed<24*3600000)state.challenge.basicSous24h=true;
    if(tier==="normal"){
      const oldBest=num(state.challenge.bestMs?.[id],Infinity);
      state.challenge.bestMs[id]=Math.min(oldBest,elapsed);
    }
    delete state.challenge.blindQuitAt;
    state.challenge.active="";
    state.challenge.activeTier="normal";
    state.challenge.startedAt=0;
    state.challenge.troll=createTrollStateV1();
    return {
      completed:id,
      tier,
      completion:Math.max(0,int(completions[id],0)),
      targetBoss:target,
      rewarded,
      reward:rewarded?{experience:rewardExperienceGagnee,ap:rewardApCredite}:{experience:0,ap:0},
      elapsedMs:elapsed
    };
  }

  if(mode!=="start")throw new Error("ACTION_DEFI_INVALIDE");
  if(state.challenge.active)throw new Error("DEFI_DEJA_ACTIF");
  if(!challengeUnlocked(def,state,context))throw new Error("DEFI_VERROUILLE");
  if(!def.implemented)throw new Error("DEFI_EN_PREPARATION");
  /* Lu dans le jeu (Rebirth::verifyChallengeStatus, build 1260, 2026-11-17) : « You must defeat the first Boss in order to start any Challenge! » (bossID > 0 dans la run). */
  if(!(num(context?.bosses,0)>0))throw new Error("DEFI_SANS_BOSS");
  state.challenge.activeTier=tier;

  // Wiki : "Starting ANY challenge resets NUMBER to 1 and empties banks —
  // EXCEPT the Laser Sword Challenge, which performs only a normal rebirth."
  const isLaserSword=id==="laserSword";
  applyRebirthResetV56_(state,context,now,{
    forceNumber:isLaserSword?undefined:1,
    clearBanks:!isLaserSword,
    challengeId:id
  });
  state.challenge.troll=createTrollStateV1();
  state.challenge.launchedAt=now;

  return {
    started:id,
    challengeReset:!isLaserSword,
    targetBoss:challengeTargetBoss(def,completions[id]),
    tier,
    number:state.rebirth.number,
    banksCleared:!isLaserSword
  };
}

/*
 * Audit NGU 2026-09-23 : les récompenses de titan (EXP, or, AP, progression
 * de PP) sont cumulées par le moteur Aventure dans adventure.permanent ; ce
 * pont les reverse dans les vraies monnaies. Le PP progress suit la même règle
 * que l'ITOPOD : 1 000 000 de progression = 1 PP.
 */
/*
 * Consommables de complétion de set (Forest, HSB, Gaudy, Incriminating
 * Evidence ; voir accorderConsommablesSetsV1 dans idle-adventure-v47.js) :
 * activés immédiatement comme ceux de la roue quotidienne, puis retirés de la
 * file d'attente -- jamais appliqués deux fois.
 */
export function appliquerConsommablesSetsAventureV1(state) {
  const file = state.adventure?.pendingSetConsumablesV1;
  if (!file || typeof file !== "object") return;
  for (const [id, n] of Object.entries(file)) idleSelloutApplyEffectV1(state, id, Math.max(0, int(n, 0)));
  state.adventure.pendingSetConsumablesV1 = {};
}

/*
 * Tutorial Cube au niveau 100 : 10 000 AP (AllItemListController::checkforBonuses, méthode 3406, build 1260 : tutorialCubeComplete puis Character::addAP(10000), donc avec le bonus d'AP).
 * Le moteur d'Aventure ne pose que unlockFlags.tutorialCubeMaxed (jusqu'au 2026-12-08 les AP n'étaient jamais versés) : le versement se fait ICI, une seule fois par partie (records.apTutorialCubeV1),
 * ce qui rattrape aussi les parties qui avaient déjà fini le cube, à leur première synchro.
 */
export function crediterApTutorialCubeV1(state) {
  if (!state.adventure?.unlockFlags?.tutorialCubeMaxed || num(state.records?.apTutorialCubeV1, 0) >= 1) return 0;
  const ap = apWithBonusV1(state, 10000);
  state.currencies.ap += ap;
  state.records.apTutorialCubeV1 = 1;
  return ap;
}

export function crediterRecompensesAventure(state, avant) {
  appliquerConsommablesSetsAventureV1(state);
  crediterApTutorialCubeV1(state);
  const p = state.adventure?.permanent || {};
  const gain = (cle) => Math.max(0, num(p[cle], 0) - num(avant[cle], 0));
  /*
   * 2026-09-24 (audit, page Yggdrasil, Nerdy Formulas) : « EXPBonus is bonus applied to all experience
   * gain (This can be found in Stat Breakdowns) : NGU EXP x (1 + RedHeart) x Fibonacci 987 x Digger EXP x
   * Hacks EXP x Wish 61 x Cooking EXP ». L'EXP de l'aventure (drops de boss de zone, titans, bonus de
   * complétion d'objets) était créditée brute ; seuls les boss de Fight Boss, l'ITOPOD, le Money Pit et
   * le Fruit of Knowledge recevaient ce bonus.
   */
  /* Partie entière à CHAQUE gain (Character::addExp, méthodes 2221 / 2222) : les gains notés un par un (expGainsV1), puis le reste éventuel du cumul brut comme un seul gain. */
  let expNotee = 0;
  for (const [montant, nombre] of Object.entries(state.adventure?.expGainsV1 || {})) {
    state.currencies.experience += int(nombre, 0) * expWithBonusV1(state, num(montant, 0));
    expNotee += int(nombre, 0) * num(montant, 0);
  }
  if (state.adventure) delete state.adventure.expGainsV1;
  const expReste = gain("experience") - expNotee;
  if (expReste > 1e-9) state.currencies.experience += expWithBonusV1(state, expReste);
  gagnerOrV1(state, gain("gold"));
  const perksGain = perkBonusesV1(idlePerkNiveauxV1(state));
  /*
   * "the final AP value is rounded down" (page Arbitrary Points). LIMITE : l'arrondi
   * porte sur le lot crédité par cet appel (boss d'Aventure, titans, sets), pas sur
   * chaque événement -- le moteur d'Aventure ne transmet qu'un delta cumulé.
   */
  state.currencies.ap += apWithBonusV1(state, gain("ap"));
  /* QP des titans : le facteur de quête (atouts ITOPOD, Fibonacci 233...) est déjà dans creditTitanRewardsV1 (questRewardFactor, comme le jeu) : ne pas le repasser ici. */
  state.currencies.qp += gain("qp");
  /* Poop d'Icarus Proudbottom (The Sky, rollKill) : ajoutée au stock de Poop d'Yggdrasil. */
  const poop = Math.floor(gain("poop"));
  if (poop > 0) idleSelloutApplyEffectV1(state, "poop", poop);
  /* Page Yggdrasil : « PPBonus is bonus applied to all Perk Points gain » : le PP des titans reçoit le même facteur que l'ITOPOD. */
  const pp = gain("ppProgress") * Math.max(0, num(idleNguBonusesLectureV1(state).ppMultiplier, 1));
  if (pp > 0) {
    const tower = state.systems.tower;
    if (!tower.data || typeof tower.data !== "object") tower.data = {};
    tower.data.ppProgress = Math.max(0, num(tower.data.ppProgress, 0)) + pp;
    const entiers = Math.floor(tower.data.ppProgress / 1e6);
    if (entiers > 0) {
      tower.data.ppProgress -= entiers * 1e6;
      state.currencies.pp += entiers;
      /* titans : addProgress du jeu, compté dans « PP gagnés au total » */
      tower.data.lifetimePp = Math.max(0, num(tower.data.lifetimePp, 0)) + entiers;
    }
  }
}

/* Niveaux des souhaits (id -> niveau), lus par les récompenses de titans. */
/* Niveau d'un souhait (0 si absent). */
export function wishLevelV1(state, id) {
  return Math.max(0, int(idleWishTracksActifsV1(state)[String(id)]?.level, 0));
}

/*
 * Niveau BRUT d'un souhait, sans porte de difficulté. lu dans le jeu, build 1260, 2026-11-17 : seul WishesController::wishEffect compare la difficulté courante à
 * difficultyRequirement ; les lecteurs directs de Wish.level (Rebirth::minRebirthTime souhait 20, Money Pit souhait 4, Advanced Training souhait 190...) l'ignorent.
 */
export function wishLevelBrutV1(state, id) {
  return Math.max(0, int(state?.systems?.wishes?.data?.tracks?.[String(id)]?.level, 0));
}

/* Souhait 20 (« I didn't have to wait 3 minutes per rebirth ») : -10 s par niveau sur les 180 s minimum. */
export function minRebirthSecondsV1(state) {
  return Math.max(0, MIN_REBIRTH_SECONDS - 10 * Math.min(6, wishLevelBrutV1(state, 20)));
}

/* Conditions de déblocage des portraits de joueur (sets complétés, souhaits, fragments SEXY/SMART). */
/*
 * Portrait automatique par set équipé (Norman, 2026-09-27) : calculé et mémorisé côté moteur d'aventure
 * (armureCompleteSetIdV1/rafraichirAutoPortraitSetV1 dans idle-adventure-v47.js, mis à jour uniquement à
 * l'équipement d'une pièce). state.adventure.autoPortraitSet ne s'efface jamais quand une pièce est
 * retirée -- retirer une pièce ne fait donc plus perdre le portrait, seul l'équipement d'un set COMPLET
 * différent le remplace.
 */
export function portraitEnvV1(state) {
  return {
    equippedSet: state.adventure?.autoPortraitSet || "",
    equippedSetTier: state.adventure?.autoPortraitTier || 0,
    completedSets: state.adventure?.completedSets || {},
    acquis: idsPortraitsDeChaineV1(state.records.portraitsAcquis),
    wishLevel: id => wishLevelV1(state, id),
    macguffinPct: id => macguffinPermanentPctV1(state, id),
    /* Portraits 63 / 64 / 65 du jeu : les 11 défis de la difficulté à leur nombre maximum de complétions (AllChallengesController::checkChallengesForPortrait). */
    defisTousMax: tier => challengeDefsForTierV1(tier).every(def => Math.max(0, int(challengeCompletionsV1(state, tier)?.[def.id], 0)) >= def.max),
    /*
     * Special Prize réclamé AVANT l'existence du choix (pas de choix enregistré) : le joueur n'a pas pu prendre le chaton, il le reçoit
     * (Norman, 2026-09-25 : « débloque le chaton sur mon compte, je ne l'ai pas choisi car il n'était pas là »).
     */
    specialPrizeChoice: num(state.records.specialPrizeChoice, 0) || (num(state.records.specialPrizeClaimed, 0) > 0 ? 2 : 0)
  };
}

/* Conditions des apparences du chat de la Garderie (idle-daycare-skins-v1.js). */
export function daycareSkinsEnvV1(state) {
  return {
    specialPrizeChoice: portraitEnvV1(state).specialPrizeChoice,
    wishLevel: id => wishLevelV1(state, id),
    perkLevel: id => num(idlePerkNiveauxV1(state)?.[id], 0),
    achats: id => int(state.selloutShop?.purchases?.[id], 0),
    highestBoss: num(state.records?.highestBoss, 0),
    acquis: idsSkinsDeChaineV1(state.records?.daycareSkinsAcquis)
  };
}

/*
 * Garderie : fragments de MacGuffin plaçables (perk 56 « MacGuffin Daycare! », lu dans le jeu). `fragments` est l'inventaire des fragments de
 * l'état (modifié sur place par le placement / la reprise). En lecture seule (instantané) sur un état sans données normalisées : copie.
 */
export function daycareFragmentsExtV1(state, lectureSeule = false) {
  const s = state.systems?.macguffins;
  let data = s && s.data;
  if (!data || !Array.isArray(data.inventory)) {
    if (!s) return { fragments: [], perkFragments: 0 };
    data = normalizeMacguffinDataV1(data);
    if (!lectureSeule) s.data = data;
  }
  return {
    fragments: data.inventory,
    perkFragments: num(idlePerkNiveauxV1(state)?.[IDLE_DAYCARE_PERK_FRAGMENTS_V1], 0),
    nomDe: type => (idleMacguffinTypeV1(type) || {}).nom
  };
}

export function wishLevelsMapV1(state) {
  const out = {};
  const tracks = idleWishTracksActifsV1(state);
  for (const id of Object.keys(tracks)) out[id] = Math.max(0, int(tracks[id]?.level, 0));
  return out;
}

export function photoRecompensesAventure(state) {
  const p = state.adventure?.permanent || {};
  return {
    qp: num(p.qp, 0),
    experience: num(p.experience, 0),
    gold: num(p.gold, 0),
    ap: num(p.ap, 0),
    ppProgress: num(p.ppProgress, 0),
    poop: num(p.poop, 0)
  };
}

/*
 * Questing : valeurs déjà calculées par ce moteur et consommées par idle-questing-v1.js --
 * respawn réel (même formule que l'ITOPOD : 4 s réduits, plancher 0,34 s), vitesse d'Idle Attack
 * (0,8 s avec Mysterious Red Liquid maxé, 1 s sinon), spéciaux "Quest Drops" de l'équipement,
 * multiplicateurs QP/AP des Perks et du QP Hack.
 */
export function questingEnvV1(state, context) {
  const bonuses = idleNguBonusesLectureV1(state);
  const gear = idleEquipementEffectifV1(state);
  const perks = perkBonusesV1(idlePerkNiveauxV1(state));
  return {
    respawnSeconds: 4 * (1 - clamp(num(bonuses.respawnReduction, 0), 0, 1)),
    idleAttackSeconds: state.adventure?.unlockFlags?.redLiquidMaxed ? 0.8 : 1,
    gearQuestDropsPct: Math.max(0, num(gear.specialsByType?.questDropsPct, 0)),
    /* Heroic Sigil (set) : "Quest items drop 10% more often!" (SETS_OBJETS_V1.heroicSigil). */
    questDropsSetPct: Math.max(0, num(state.adventure?.setRewards?.questDropsSetPct, 0)),
    qpEarningsMultiplier: perks.qpEarningsMultiplier,
    apEarningsMultiplier: apBonusMultiplierV1(state),
    qpHackMultiplier: Math.max(0, num(hackFxV1(state).qpGain, 1)),
    /* Cartes QP « QP Gain » (idle-cards-v1.js, idleCardsApplyToBonusesV1). */
    qpCardMultiplier: Math.max(0, num(bonuses.cardsQpGainMultiplier, 1))
  };
}

/*
 * Facteur de QP des titans (BeastQuestController::questRewardFactor, lu dans le jeu, build 1260, 2026-11-16) : le même que pour les quêtes, plancher 1.
 * LIMITE connue : le jeu multiplie aussi par butterModifier quand le Beast Butter est actif (usedButter) ; ici le beurre n'est consommé que par une quête
 * (idle-questing-v1.js), donc il n'est jamais compté pour un titan.
 */
export function questButterFactorTitansV1(state) {
  return idleQuestButterEnCoursV1(state);
}

export function questRewardFactorTitansV1(state, context) {
  return Math.max(1, idleQuestQpMultiplierV1(state, questingEnvV1(state, context)));
}

/*
 * Marque filtered:true sur chaque entrée de result.drops dont l'id est listé dans filteredIds
 * (idleInventoryProcessNewDropsV1) -- le drop reste dans le journal du client (Norman veut le
 * voir, marqué "(filtré)"), il n'est simplement jamais resté dans l'inventaire réel.
 */
export function marquerDropsFiltresV1(result, filteredIds) {
  if (!result || !Array.isArray(result.drops) || !Array.isArray(filteredIds) || !filteredIds.length) return;
  const ids = new Set(filteredIds.map(String));
  for (const d of result.drops) if (d && ids.has(String(d.id))) d.filtered = true;
}

export function titanFight(state, context, now) {
  const s = state.systems.titans;
  if (!s.unlocked) throw new Error("SYSTEME_VERROUILLE");

  // Single source of truth: the first Titan is fought by the Adventure V47
  // engine. This keeps cooldown, guaranteed consumables and gear drops in
  // the same persisted state as the Adventure screen.
  const titanChallengeBonuses=challengePermanentBonuses(state);
  const avantRecompenses = photoRecompensesAventure(state);
  const idsAvantTitan = idleInventoryIdsV1(state.adventure);
  const applied = applyIdleAdventureActionV47(
    state.adventure,
    {
      action: "titan",
      titanId: "t1",
      /* 2026-09-23 : vraies stats d'aventure (avec multiplicateurs), plus un champ jamais renseigné (0). */
      stats: (() => {
        const combat = idleAdventureCombatStatsV1(idleEquipementEffectifV1(state), context, idleNguBonuses(state));
        return { power: combat.power, toughness: combat.toughness };
      })()
    },
    Object.assign({},context,{
      wishLevels:wishLevelsMapV1(state),
      questRewardFactor:questRewardFactorTitansV1(state,context),
      questButterFactor:questButterFactorTitansV1(state),
      titanExpBonusKills:perkBonusesV1(idlePerkNiveauxV1(state)).titanExpBonusKills,
      titanExpChallengePct:challengePermanentBonuses(state).bossExpPct,
      goldMultiplier:Math.max(0,num(idleNguBonusesLectureV1(state).adventureGoldMultiplier,1)),
      dropMultiplier:Math.max(0,num(idleNguBonusesLectureV1(state).dropMultiplier,1)),
      dropMultiplierIncludesGear:true,
      titanCooldownReductionMs:titanChallengeBonuses.titanRespawnReductionMs,
      titanCooldownReductionEvilMs:titanChallengeBonuses.titanRespawnReductionEvilMs,
      titanCooldownReductionSadisticMs:titanChallengeBonuses.titanRespawnReductionSadisticMs,
      titanLootLevelBonus:titanChallengeBonuses.titanLootLevelBonus
    }),
    now
  );
  state.adventure = applied.state;
  /* Butin du titan : filtre de butin / cube / transformation automatique (idle-inventory-auto-v1.js). */
  if (!applied.duplicate) {
    const filtrage = idleInventoryProcessNewDropsV1(state.adventure, idsAvantTitan, { ...inventoryAutoEnvV1(state), titanLoot: true });
    marquerDropsFiltresV1(applied.result, filtrage.filteredIds);
  }
  crediterRecompensesAventure(state, avantRecompenses);

  const titanState = state.adventure?.titans?.t1 || { kills: 0, nextAt: 0 };
  s.data.kills = Math.max(0, int(titanState.kills, 0));
  s.data.firstTitanDefeated = s.data.kills > 0;
  s.data.nextAt = Math.max(0, num(titanState.nextAt, 0));
  s.level = s.data.kills;

  return Object.assign(
    { tier: 1, nextAt: s.data.nextAt },
    applied.result || {}
  );
}

export function collectSystem(state, id, context, now) {
  if (id === "dailySpin") return spinDaily(state, now);
  if (id === "bloodMagic") return castBloodSpell(state, String(context.spell || "numberBoost"));
  /*
   * 2026-09-24 : l'ancienne branche « yggdrasil » (lecture d'un data.growth que
   * plus rien n'écrit) est retirée. Les fruits se mangent / se récoltent un par
   * un avec l'action useYggFruit.
   */
  throw new Error("ACTION_NON_DISPONIBLE");
}

/*
 * Real per-perk purchase (IDLE_PERKS_CATALOG_V1) — one specific perk id,
 * its own flat per-level cost, up to its own cap. Replaces the previous
 * generic "buyTree" fake single-counter/exponential-cost model for
 * "perks" specifically; the same migration (buyQuirkV1, below) has since
 * been done for "quirks" — buyTree had no remaining callers and was
 * removed (audit 2026-09-14).
 */
/*
 * Atout d'un système pas encore obtenu : achat refusé comme dans le jeu (ItopodPerkUIController::doClick, méthodes 476 / 478), qui ne refuse que quatre types : 13 MacGuffins, 21 souhaits, 22 hacks,
 * 23 cartes. La liste envoyée au client cache davantage d'atouts (règle n°2) : ce n'est qu'un affichage.
 */
const SYSTEMES_PERK_REFUSES_PAR_LE_JEU_V1 = Object.freeze(["macguffins", "wishes", "hacks", "cards"]);
function exigerSystemeDuPerkV1(state, perk) {
  const ouvert = systemeOuvertPerkV1(state);
  if (systemesRequisPerkV1(perk).some((id) => SYSTEMES_PERK_REFUSES_PAR_LE_JEU_V1.includes(id) && !ouvert(id))) throw new Error("SYSTEME_VERROUILLE");
}

export function buyPerkV1(state, perkId) {
  const s = state.systems.perks;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const perk = idlePerkByIdV1(int(perkId, -1));
  if (!perk) throw new Error("PERK_INTROUVABLE");
  if (!idleDifficulteSuffisanteV1(IDLE_PERK_DIFFICULTE_V1, perk.id, state.difficulty)) throw new Error("DIFFICULTE_REQUISE");
  const levels = s.data && typeof s.data === "object" ? s.data.levels : null;
  const currentLevel = Math.max(0, int(levels?.[perk.id], 0));
  const cost = idlePerkNextCostV1(perk, currentLevel);
  if (!Number.isFinite(cost)) throw new Error("PERK_AU_MAXIMUM");
  if (state.currencies.pp < cost) throw new Error("MONNAIE_INSUFFISANTE");
  exigerSystemeDuPerkV1(state, perk);
  state.currencies.pp -= cost;
  if (!s.data || typeof s.data !== "object") s.data = { levels: {} };
  if (!s.data.levels || typeof s.data.levels !== "object") s.data.levels = {};
  s.data.levels[perk.id] = currentLevel + 1;
  s.level = Object.values(s.data.levels).reduce((sum, v) => sum + Math.max(0, int(v, 0)), 0);
  return { cost, perkId: perk.id, level: currentLevel + 1, cap: perk.cap };
}

/*
 * « Tout dépenser » sur un atout (clic droit dans le jeu : ItopodPerkUIController::levelAllEvent -> ItopodPerkController::tryLevelAll / doLevelAll,
 * IL build 1260) : mêmes refus que tryLevelUp (au maximum, difficulté, PP insuffisants pour UN niveau), puis achète tant que PP >= coût et niveau < plafond.
 * Le coût est plat par niveau : n = min(plafond - niveau, floor(PP / coût)). Le jeu a aussi une case de confirmation d'achat (PlayerSettings.itopodConfirmation) :
 * non reprise ici.
 */
export function buyPerkMaxV1(state, perkId) {
  const s = state.systems.perks;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const perk = idlePerkByIdV1(int(perkId, -1));
  if (!perk) throw new Error("PERK_INTROUVABLE");
  if (!idleDifficulteSuffisanteV1(IDLE_PERK_DIFFICULTE_V1, perk.id, state.difficulty)) throw new Error("DIFFICULTE_REQUISE");
  const levels = s.data && typeof s.data === "object" ? s.data.levels : null;
  const currentLevel = Math.max(0, int(levels?.[perk.id], 0));
  const cost = idlePerkNextCostV1(perk, currentLevel);
  if (!Number.isFinite(cost)) throw new Error("PERK_AU_MAXIMUM");
  if (state.currencies.pp < cost) throw new Error("MONNAIE_INSUFFISANTE");
  exigerSystemeDuPerkV1(state, perk);
  const n = Math.max(1, Math.min(perk.cap - currentLevel, Math.floor(state.currencies.pp / cost)));
  state.currencies.pp -= cost * n;
  if (!s.data || typeof s.data !== "object") s.data = { levels: {} };
  if (!s.data.levels || typeof s.data.levels !== "object") s.data.levels = {};
  s.data.levels[perk.id] = currentLevel + n;
  s.level = Object.values(s.data.levels).reduce((sum, v) => sum + Math.max(0, int(v, 0)), 0);
  return { cost: cost * n, perkId: perk.id, level: currentLevel + n, bought: n, cap: perk.cap };
}

/*
 * « Tout dépenser » sur un quirk (BeastQuestPerkController::tryLevelAll, IL build 1260) : mêmes refus que buyQuirkV1, puis achète tant que QP >= coût et niveau < plafond
 * (coût plat par niveau : n = min(plafond - niveau, floor(QP / coût))).
 */
export function buyQuirkMaxV1(state, quirkId) {
  const quirk = idleQuirkByIdV1(int(quirkId, -1));
  if (!quirk) throw new Error("QUIRK_INTROUVABLE");
  const s = state.systems.quirks;
  const avant = Math.max(0, int(s?.data?.levels?.[quirk.id], 0));
  const cost = idleQuirkNextCostV1(quirk, avant);
  if (!Number.isFinite(cost)) throw new Error("QUIRK_AU_MAXIMUM");
  const n = Math.max(1, Math.min(quirk.cap - avant, Math.floor(state.currencies.qp / cost)));
  let achetes = 0, depense = 0;
  /* Chaque niveau passe par buyQuirkV1 : les refus (système verrouillé, difficulté, QP) et l'écriture restent ceux de l'achat à l'unité. */
  for (let i = 0; i < n; i++) {
    const r = buyQuirkV1(state, quirk.id);
    achetes++; depense += r.cost;
  }
  return { cost: depense, quirkId: quirk.id, level: avant + achetes, bought: achetes, cap: quirk.cap };
}

/*
 * Real per-quirk purchase (IDLE_QUIRKS_CATALOG_V1) — one specific quirk id,
 * its own flat per-level cost, up to its own cap. Replaces the previous
 * buyTree(state, "quirks", "qp", 50) fake single-counter/exponential-cost
 * call (audit 2026-09-14, wiki NGU page Quirk Points) — same migration
 * buyPerkV1 already did for Perks.
 */
export function buyQuirkV1(state, quirkId) {
  const s = state.systems.quirks;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const quirk = idleQuirkByIdV1(int(quirkId, -1));
  if (!quirk) throw new Error("QUIRK_INTROUVABLE");
  if (!idleDifficulteSuffisanteV1(IDLE_QUIRK_DIFFICULTE_V1, quirk.id, state.difficulty)) throw new Error("DIFFICULTE_REQUISE");
  /* Lu dans le jeu (build 1260, 2026-11-17 : BeastQuestPerkController::tryLevelUp, types de la scène) : type 20 (quirks 47-49, 67-69, 86-88) refusé sans Resource 3 ; type 21 (54, 56) sans Wishes ; type 23 (99-169) sans Cartes. */
  const idQuirk = quirk.id;
  const r3 = [47, 48, 49, 67, 68, 69, 86, 87, 88].includes(idQuirk);
  if ((r3 && !state.systems.hacks?.unlocked) || ((idQuirk === 54 || idQuirk === 56) && !state.systems.wishes?.unlocked) || (idQuirk >= 99 && idQuirk <= 169 && !state.systems.cards?.unlocked)) throw new Error("SYSTEME_VERROUILLE");
  const levels = s.data && typeof s.data === "object" ? s.data.levels : null;
  const currentLevel = Math.max(0, int(levels?.[quirk.id], 0));
  const cost = idleQuirkNextCostV1(quirk, currentLevel);
  if (!Number.isFinite(cost)) throw new Error("QUIRK_AU_MAXIMUM");
  if (state.currencies.qp < cost) throw new Error("MONNAIE_INSUFFISANTE");
  state.currencies.qp -= cost;
  if (!s.data || typeof s.data !== "object") s.data = { levels: {} };
  if (!s.data.levels || typeof s.data.levels !== "object") s.data.levels = {};
  s.data.levels[quirk.id] = currentLevel + 1;
  s.level = Object.values(s.data.levels).reduce((sum, v) => sum + Math.max(0, int(v, 0)), 0);
  return { cost, quirkId: quirk.id, level: currentLevel + 1, cap: quirk.cap };
}
