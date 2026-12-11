/*
 * NGU : Renaissance, ressources, budget et Augmentations (audit d'architecture, 2026-10-16 : découpage de idle-ngu-progression.js).
 * Code extrait tel quel ; les fichiers voisins se référencent par import (les fonctions étant hissées, les imports circulaires entre ces fichiers sont sans danger :
 * aucun n'appelle les autres au chargement).
 */
import { macguffinEffectMultiplierV1 } from "./idle-macguffins-v1.js";
import { IDLE_TICK_SECONDS_V1, dureeNiveauEnTicksV1 } from "./idle-tick-v1.js";
import { perkBonusesV1 } from "./idle-perks-v1.js";
import { idlePerkNiveauxV1, idleQuirkNiveauxV1 } from "./idle-difficulty-gates-v1.js";
import { quirkBonusesV1 } from "./idle-quirks-v1.js";
import { idleSelloutPotionFactorV1 } from "./idle-sellout-shop-v1.js";
import { idleCardsMultiplierV1 } from "./idle-cards-v1.js";
import { IDLE_NGU_AUGMENTATIONS, IDLE_NGU_META_VERSION, IDLE_NGU_SYSTEMS, MIN_REBIRTH_SECONDS, REBIRTH_UNLOCK_BOSS_V1, RESOURCE_KEYS, challengePermanentBonuses, clamp, int, num, safePow, safeProduct, ressourceDecouverteV1 } from "./idle-ngu-catalogues.js";
import { defaultResource, idleNguAugmentDifficultyDividerV1, normalizeIdleNguState, normalizeRebirthState } from "./idle-ngu-etat.js";
import { setRitualAllocationV1, trollBossDividerV1 } from "./idle-ngu-systemes.js";
import { avecPorteeBonusV1, beardBonusMultiplier, clearNguAllocationsV1, gearPctV1, gearSpecialsV1, hackFxV1, idleNguBonusesLectureV1, nguFxV1, nguNumberRebirthV1, syncNguAllocationTotalsV1 } from "./idle-ngu-bonus.js";
import { challengeHundredLevelsConsume, challengeHundredLevelsRemaining, minRebirthSecondsV1, setAugmentAllocationV214_, wishLevelV1 } from "./idle-ngu-snapshot.js";
import { clearWishSlotAllocationsV1 } from "./idle-ngu-pistes.js";

export function idleNguRebirthTimeFactor(seconds) {
  const minutes = Math.max(0, num(seconds, 0)) / 60;
  /* Rebirth::calculateTimeMulti (lu dans le jeu, t en secondes) : moins de 60 s : t / 2^35 / 3600 ; de 60 a 120 s : t / 2^25 / 3600. */
  const t = minutes * 60;
  if (t < 60) return Math.max(1e-300, t / 34359738368 / 3600);
  if (t < 120) return t / 33554432 / 3600;
  if (minutes < 3) return minutes / 31088640;
  if (minutes < 4) return minutes / 971520;
  if (minutes < 5) return minutes / 122880;
  if (minutes < 7) return minutes / 30720;
  if (minutes < 10) return minutes / 7680;
  if (minutes < 12) return minutes / 1920;
  if (minutes < 15) return minutes / 480;
  if (minutes < 30) return minutes / 240;
  if (minutes < 60) return minutes / 120;
  return 1 + minutes / (60 * 24 * 2);
}

export function calculateIdleNguNextNumber(input = {}) {
  const bosses = Math.max(0, int(input.bosses, 0));
  const lastBosses = Math.max(0, int(input.lastBosses, 0));
  const runSeconds = Math.max(0, num(input.runSeconds, 0));
  const lastRunSeconds = Math.max(0, num(input.lastRunSeconds, 0));
  const hasPreviousRun = Boolean(input.hasPreviousRun);
  /*
   * Norman (2026-09-18) : "il faut tout faire" (fidélité Evil/Sadistic).
   * Wiki NGU local, page "SADISTIC difficulty", section "Fight boss and
   * number" : "Boss Power Bonus of rebirth NUMBER is based on 1.2^[boss
   * beaten]... this multiplier can be increased to up to x1.25 per boss
   * killed through the unlocking of the relevant Perks, Quirks and
   * Wishes." Perks 157/158 ("Improved Sadistic Boss Multiplier I/II",
   * +0.0005/niveau chacun, cap 10) et Quirks 74/75 (+0.001/niveau chacun,
   * cap 10) totalisent jusqu'à +0.01+0.02=0.03... la borne wiki "up to
   * x1.25" inclut aussi les Wishes (non construites) : seule la portion
   * Perks+Quirks est câblée ici, jamais extrapolée jusqu'à 1.25.
   */
  const base = input.difficulty === "extreme" ? 1.2 + Math.max(0, num(input.sadisticBossMultiplierBonus, 0)) : input.difficulty === "difficile" ? 1.5 : 2;

  /* Gros troll « I just divided your boss multiplier by X » (voir trollBossDividerV1). */
  const currentBossFactor = safePow(base, bosses) / Math.max(1, num(input.bossFactorDivider, 1));
  const priorBossFactor = hasPreviousRun ? safePow(base, lastBosses) : 1;
  const currentTimeFactor = idleNguRebirthTimeFactor(runSeconds);
  const priorTimeFactor = hasPreviousRun ? idleNguRebirthTimeFactor(lastRunSeconds) : 1;
  const trainingFactor = Math.max(1, Math.floor(1 + Math.max(0, num(input.attackTrainingLevels, 0)) / 10000));
  const bloodMagicBonus = Math.max(1, num(input.bloodMagicBonus, 1));
  const nguNumberBonus = Math.max(1, num(input.nguNumberBonus, 1));
  const beardNumberBonus = Math.max(1, num(input.beardNumberBonus, 1));
  const yggNumberBonus = Math.max(1, num(input.yggNumberBonus, 1));
  const macguffinNumberBonus = Math.max(1, num(input.macguffinNumberBonus, 1));
  const hacksNumberBonus = Math.max(1, num(input.hacksNumberBonus, 1));

  return {
    /* Lu dans le jeu (Rebirth::calculateNextMultis, build 1260, 2026-11-15) : NUMBER = 1 + produit de tous les facteurs. */
    nextNumber: 1 + safeProduct([
      currentBossFactor,
      priorBossFactor,
      currentTimeFactor,
      priorTimeFactor,
      trainingFactor,
      bloodMagicBonus,
      nguNumberBonus,
      beardNumberBonus,
      yggNumberBonus,
      macguffinNumberBonus,
      hacksNumberBonus
    ]),
    canRebirth: runSeconds >= MIN_REBIRTH_SECONDS && bosses >= REBIRTH_UNLOCK_BOSS_V1,
    minimumRebirthSeconds: MIN_REBIRTH_SECONDS,
    factors: {
      currentBossFactor,
      priorBossFactor,
      currentTimeFactor,
      priorTimeFactor,
      trainingFactor,
      bloodMagicBonus,
      nguNumberBonus,
      beardNumberBonus,
      yggNumberBonus,
      macguffinNumberBonus,
      hacksNumberBonus
    }
  };
}

export function totalTrackLevel(system, trackId) {
  const t = system?.data?.tracks?.[trackId];
  if (!t) return 0;
  return Math.max(0, num(t.level, 0) + num(t.tempLevel, 0) + num(t.permanentLevel, 0));
}

function bloodNumberMultiplier(state) {
  return Math.max(1, num(state.systems.bloodMagic?.data?.spells?.numberBoost, 1));
}

/*
 * Page « Yggdrasil » : « Your Fruit of Numbers Bonus is based off your
 * Invisible Fruit of Numbers Level^1.3 * 0.05% », actif seulement si le fruit
 * a été mangé pendant ce Rebirth ; page « NUMBER » : facteur « Yggdrasil
 * NUMBER Bonus ... if activated this rebirth » du PROCHAIN NUMBER.
 */
function yggFruitNumbersMultiplierV1(state) {
  const ygg = state.systems.yggdrasil?.data;
  if (!ygg || !ygg.runNumbersActive) return 1;
  return 1 + Math.pow(Math.max(0, num(ygg.permanent?.numbersValue, 0)), 1.3) * 5e-4;
}

export function refreshRebirthState(state, context, now) {
  const runSeconds = Math.max(0, (now - state.runStartedAt) / 1000);
  const rb = normalizeRebirthState(state.rebirth, state.runStartedAt, now);
  const preview = calculateIdleNguNextNumber({
    /*
     * Norman (2026-09-18) : "il faut tout faire" (fidélité Evil/Sadistic).
     * calculateIdleNguNextNumber sait déjà distinguer "difficile" (Evil,
     * 1.5^boss) et "extreme" (Sadistic, 1.2^boss) de "normal" (2^boss) --
     * mais ce point d'appel forçait "normal" en dur, rendant la formule
     * Evil/Sadistic inatteignable même une fois state.difficulty
     * correctement choisi et persisté (cf. correctif normalizeIdleNguState
     * ci-dessus). Lit maintenant la vraie difficulté active.
     */
    difficulty: state.difficulty,
    bossFactorDivider: trollBossDividerV1(state),
    bosses: context.bosses,
    lastBosses: rb.lastBosses,
    runSeconds,
    lastRunSeconds: rb.lastRunSeconds,
    hasPreviousRun: rb.hasPreviousRun,
    attackTrainingLevels: context.attackTrainingLevels,
    bloodMagicBonus: bloodNumberMultiplier(state),
    /* Lu dans le jeu (Rebirth::calculateNextMultis) : le NUMBER des NGU est multiplie par timeMulti (voir nguNumberRebirthV1). */
    nguNumberBonus: nguNumberRebirthV1(state, idleNguRebirthTimeFactor(runSeconds)),
    beardNumberBonus: beardBonusMultiplier(state, "number"),
    /* 2026-09-24 (page NUMBER) : Fruit of Numbers et Number Hack sont des facteurs du prochain NUMBER. */
    yggNumberBonus: yggFruitNumbersMultiplierV1(state),
    /* NUMBER MacGuffin Fragment : bonus permanent (idle-macguffins-v1.js). */
    macguffinNumberBonus: macguffinEffectMultiplierV1(state, "number"),
    /* Page Hacks : « Hacks do not affect Normal mode » (hackFxV1 renvoie 1 en Normal). */
    hacksNumberBonus: hackFxV1(state).number,
    sadisticBossMultiplierBonus:
      perkBonusesV1(idlePerkNiveauxV1(state)).sadisticBossMultiplierBonus +
      quirkBonusesV1(idleQuirkNiveauxV1(state)).sadisticBossMultiplierBonus +
      0.001 * (wishLevelV1(state, 107) + wishLevelV1(state, 108))
  });
  rb.nextNumber = preview.nextNumber;
  const minRebirth = minRebirthSecondsV1(state);
  rb.canRebirth = runSeconds >= minRebirth && Math.max(0, int(context.bosses, 0)) >= REBIRTH_UNLOCK_BOSS_V1;
  rb.minimumRebirthSeconds = minRebirth;
  rb.preview = preview.factors;
  /*
   * Avertissement « PIT NOT USED » (RebirthPowerDisplay::Update, build 1260, 2026-11-22) : en rouge quand le temps du Pit atteint 3 600 s sans jet pendant ce Rebirth
   * (pitTime >= 3600 && !tossedGold). Équivalent ici : le trou est débloqué, aucun jet depuis le dernier Rebirth et il est de nouveau jetable (nextAt dépassé).
   * Calculé à l'envoi du snapshot (idle-ngu-snapshot.js), jamais stocké dans l'état (il dépend de l'heure).
   */
  rb.updatedAt = now;
  return rb;
}

/*
 * Correctif PISTE 6 de l'audit wiki 2026-09-18 : idleNguBonuses() (plus bas
 * dans ce fichier) calcule déjà energyPowerFlat/energyBarsFlat/
 * energyCapMultiplier/magicPowerFlat/magicBarsFlat/magicCapFlat/
 * magicCapMultiplier/r3PowerMultiplier/r3CapMultiplier/r3BarsMultiplier
 * (alimentés par Perks/Quirks/Wishes -- ex. idle-perks-v1.js:94, "The
 * Newbie Magic Perk" : "Gain 1 Magic Power, 1 Magic Bar, and 10k Magic
 * Cap!") mais AUCUN autre point de ce fichier ne relisait ces champs avant
 * ce correctif (grep sur chaque nom de champ, seule idleNguBonuses() les
 * produisait) : un joueur montant ces Perks/Quirks/Wishes ne voyait aucun
 * effet sur sa vitesse Energy/Magic/Resource 3. idleNguEffectiveResourceStatV1
 * centralise la lecture "effective" (achat brut + bonus) utilisée par tous
 * les calculs de vitesse/débit ci-dessous -- jamais en mutant
 * state.resources.<r>.power/bars/cap eux-mêmes (ce total acheté reste
 * affiché tel quel côté UI, seul l'effectif utilisé par le calcul change).
 * idleNguBonuses() ne dépend d'aucune de ces fonctions de ressource (vérifié
 * par grep dans son corps, lignes 2966-3205) : pas de récursion.
 *
 * Correctif 2026-09-18 (suite, "finir le câblage laissé ouvert") :
 * energyPowerMultiplier/energyBarsMultiplier/magicPowerMultiplier/
 * magicBarsMultiplier (Perks/Quirks/Wishes + objets Specials depuis
 * 5a281bd/12e2fe2) restaient calculés par idleNguBonuses() mais jamais lus
 * ici -- seul le terme *Flat l'était pour power/bars (le terme *Multiplier
 * de "cap" ci-dessous, lui, était déjà correctement appliqué depuis le
 * début : (raw+flat)*mult). Mis en cohérence avec ce même schéma pour
 * power/bars, au lieu de le laisser à raw+flat sans multiplicateur --
 * c'est aussi exactement la façon dont attackMultiplier/dropMultiplier
 * composent déjà flat et multiplicatif ailleurs dans ce fichier (une base
 * additive suivie d'un ou plusieurs facteurs multiplicatifs).
 */
export function idleNguEffectiveResourceStat(raw, resource, stat) {
  const state = raw && raw.version === IDLE_NGU_META_VERSION ? raw : normalizeIdleNguState(raw || {});
  return idleNguEffectiveResourceStatV1(state, resource, stat);
}

/*
 * 2026-09-24 (audit de composition, pages Energy / Magic / Resource 3 / Experience > Spend EXP) :
 * « Energy Power is limited to a maximum of 1E18 (4.84E18 when using potions) », « Capped at 1 Qi
 * (1E18) before potion effects », Bars « 1E18 (2.2E18 when using an Energy Bar Bar) », Cap « 9E18 ».
 * 4,84 = (2 x 1,1)^2 : le plafond s'applique au TOTAL (achats + bonus de perks, quirks, souhaits,
 * équipement) AVANT les potions / Bar Bar, qui le multiplient ensuite. Le code ne plafonnait que
 * les achats bruts (IDLE_NGU_RESOURCE_PURCHASES.hardCap) : les multiplicateurs les dépassaient sans limite.
 */
const RESOURCE_STAT_HARD_CAPS_V1 = Object.freeze({ power: 1e18, bars: 1e18, cap: 9e18 });

/* Lu dans le jeu (audit IL 2026-11-20) : Character::totalEnergyBar/MagicBar/Res3Bar (2143, 2147, 2151) renvoient un Int64 par TRONCATURE (plancher 1) ; totalCap* (2144, 2148, 2152) passent par Convert.ToInt64 (arrondi au pair le plus proche, plancher 1, plafond 9e18). La puissance reste flottante. */
function arrondiPairV1(v) {
  const f = Math.floor(v), d = v - f;
  return d < 0.5 ? f : d > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1);
}
export function idleNguEffectiveResourceStatV1(state, resource, stat) {
  const v = idleNguEffectiveResourceStatBorneV1(state, resource, stat);
  if (resource !== "energy" && resource !== "magic" && resource !== "r3") return v;
  if (stat === "bars" && Number.isFinite(v) && v < 9e15) return Math.max(1, Math.trunc(v));
  if (stat === "cap" && Number.isFinite(v) && v < 9e15) return Math.max(1, arrondiPairV1(v));
  return v;
}

function idleNguEffectiveResourceStatBorneV1(state, resource, stat) {
  const value = idleNguEffectiveResourceStatUncappedV1(state, resource, stat);
  const hard = RESOURCE_STAT_HARD_CAPS_V1[stat];
  if (!hard || (resource !== "energy" && resource !== "magic" && resource !== "r3")) return value;
  const potionKey = stat === "power" ? `${resource}Power` : (stat === "bars" && resource !== "r3" ? `${resource}Bars` : "");
  const potion = potionKey ? Math.max(1, num(idleSelloutPotionFactorV1(state, potionKey), 1)) : 1;
  return value / potion > hard ? hard * potion : value;
}

function idleNguEffectiveResourceStatUncappedV1(state, resource, stat) {
  const raw = Math.max(0, num(state.resources?.[resource]?.[stat], 0));
  if (resource !== "energy" && resource !== "magic" && resource !== "r3") return raw;
  const bonuses = idleNguBonusesLectureV1(state);
  if (resource === "r3") {
    /* Bonus "base" (Incriminating Evidence (set) : +2 Power, +80K Cap, +2 Bars) ajoutés au brut avant les multiplicateurs. */
    if (stat === "power") return (raw + Math.max(0, num(bonuses.r3PowerFlat, 0))) * Math.max(0, num(bonuses.r3PowerMultiplier, 1));
    if (stat === "bars") return (raw + Math.max(0, num(bonuses.r3BarsFlat, 0))) * Math.max(0, num(bonuses.r3BarsMultiplier, 1));
    if (stat === "cap") return (raw + Math.max(0, num(bonuses.r3CapFlat, 0))) * Math.max(0, num(bonuses.r3CapMultiplier, 1));
    return raw;
  }
  if (stat === "power") {
    const flat = Math.max(0, num(bonuses[`${resource}PowerFlat`], 0));
    const mult = Math.max(0, num(bonuses[`${resource}PowerMultiplier`], 1));
    return (raw + flat) * mult;
  }
  if (stat === "bars") {
    const flat = Math.max(0, num(bonuses[`${resource}BarsFlat`], 0));
    const mult = Math.max(0, num(bonuses[`${resource}BarsMultiplier`], 1));
    return (raw + flat) * mult;
  }
  if (stat === "cap") {
    const flat = Math.max(0, num(bonuses[`${resource}CapFlat`], 0));
    const mult = Math.max(0, num(bonuses[`${resource}CapMultiplier`], 1));
    return (raw + flat) * mult;
  }
  if (stat === "speed") {
    /*
     * Training Set : +2 Energy Speed (bonus de complétion NGU).
     * Le bonus était bien stocké dans adventure.permanent.energySpeedFlat
     * mais aucun consommateur ne le lisait : la génération utilisait
     * directement state.resources.energy.speed. Même chemin pour les
     * multiplicateurs Energy/Magic Speed provenant des objets.
     */
    const flat = Math.max(0, num(bonuses[`${resource}SpeedFlat`], 0));
    const mult = Math.max(0, num(bonuses[`${resource}SpeedMultiplier`], 1));
    return (raw + flat) * mult;
  }
  return raw;
}

export function totalAllocated(state, resource, exceptId = "") {
  let total = 0;
  for (const def of IDLE_NGU_SYSTEMS) {
    if (def.id === exceptId) continue;
    total += Math.max(0, num(state.systems[def.id]?.allocation?.[resource], 0));
  }
  return total;
}

/*
 * Norman (2026-10-11) : retirer (ou remplacer) une pièce qui donne du cap d'Energy / de Magic est refusé si l'énergie (la magie) déjà placée dépasserait le nouveau cap :
 * « Libère X d'énergie avant de retirer cette pièce ». Un joueur qui était déjà au-dessus de son cap avant l'action n'est pas bloqué (rien à protéger de plus).
 */
const SUFFIXES_CAP_V1 = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];

function formatCapMessageV1(n) {
  let v = Math.max(0, num(n, 0)), i = 0;
  while (v >= 1000 && i < SUFFIXES_CAP_V1.length - 1) { v /= 1000; i += 1; }
  return (i === 0 ? String(Math.ceil(v)) : v.toFixed(2)) + (i ? " " + SUFFIXES_CAP_V1[i] : "");
}

export function verifierCapApresEquipementV1(state, adventureApres, context, geste = "de retirer cette pièce") {
  const apres = Object.assign({}, state, { adventure: adventureApres });
  for (const [resource, mot] of [["energy", "d'énergie"], ["magic", "de magie"]]) {
    if (!state.resources?.[resource]) continue;
    if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) continue;
    const place = totalAllocated(state, resource) + externalResourceAllocation(context, resource);
    if (place <= 0) continue;
    const capAvant = idleNguEffectiveResourceStatV1(state, resource, "cap");
    const capApres = idleNguEffectiveResourceStatV1(apres, resource, "cap");
    if (capApres < capAvant && place > capApres && place <= capAvant) {
      throw new Error("Libère " + formatCapMessageV1(place - capApres) + " " + mot + " avant " + geste + ".");
    }
  }
}

export function externalResourceAllocation(context, resource) {
  const generic=Math.max(0,num(context?.externalResourceAllocations?.[resource],0));
  const basicTraining=resource === "energy"
    ? Math.max(0,num(context?.basicTrainingEnergyAllocation,0))
    : 0;
  return generic+basicTraining;
}

/*
 * Audit PERF-002 (2026-10-10) : chaque lecture d'une stat effective repassait par la clé du mémo des bonus (JSON de tout l'état, 140 Ko à 450 objets), 150 fois par synchro. Les lectures ci-dessous sont en LECTURE SEULE :
 * elles s'exécutent dans une portée de bonus (le calcul des bonus n'est fait qu'une fois pour la portée ; SOREAL_IDLE_VERIF_BONUS=1 vérifie que l'état n'a pas changé).
 */
function resourceCapacityForCurrent(state,resource,context={}){
  return avecPorteeBonusV1(state,()=>{
    const cap=idleNguEffectiveResourceStatV1(state,resource,"cap");
    return Math.max(0,cap-totalAllocated(state,resource)-externalResourceAllocation(context,resource));
  });
}

/*
 * Barre PLEINE au sens du jeu : Character.curEnergy / curMagic comptent aussi la ressource placée ailleurs (lu dans le jeu, build 1260 : placer ne retire que d'idleEnergy ; Energy::addEnergy ajoute aux deux).
 * Ici r.current est la ressource LIBRE : elle est pleine quand elle atteint le plafond moins ce qui est placé.
 */
export function idleNguRessourcePleineV1(state,resource,context={}){
  const max=resourceCapacityForCurrent(state,resource,context);
  return num(state.resources?.[resource]?.current,0)+1e-9*Math.max(1,max)>=max;
}
export function idleNguRessourceManqueV1(state,resource,context={}){
  return Math.max(0,resourceCapacityForCurrent(state,resource,context)-num(state.resources?.[resource]?.current,0));
}

export function reconcileResourceCurrents(state,context={}){
  /* Les trois capacités sont lues d'abord (une seule portée de bonus), puis les ressources sont recadrées. */
  const capacites=avecPorteeBonusV1(state,()=>RESOURCE_KEYS.map(resource=>state.resources[resource]?resourceCapacityForCurrent(state,resource,context):0));
  for(let i=0;i<RESOURCE_KEYS.length;i+=1){
    const resource=RESOURCE_KEYS[i];
    const r=state.resources[resource];
    if(!r)continue;
    r.current=clamp(num(r.current,0),0,capacites[i]);
    r.fillProgress=clamp(num(r.fillProgress,0),0,0.999999999999);
    r.generatedThisRun=Math.max(0,num(r.generatedThisRun,0));
  }
}

export function idleNguResourceGenerationPerSecond(raw,resource){
  if(!RESOURCE_KEYS.includes(resource))throw new Error("RESSOURCE_INVALIDE");
  const state=raw&&raw.version===IDLE_NGU_META_VERSION?raw:normalizeIdleNguState(raw||{});
  /* Resource 3 (wiki Resource 3 / Hacks / Wishes) : générée par speed et bars comme Energy et Magic, une fois les Hacks débloqués. */
  if(resource==="r3"&&!state.systems.hacks?.unlocked)return 0;
  if(resource==="magic"&&!ressourceDecouverteV1(state, "magic"))return 0;
  const r=state.resources[resource]||defaultResource(resource);
  return avecPorteeBonusV1(state,()=>{
  /*
   * Lu dans le code du jeu (Energy::updateBar, Character::totalEnergySpeed, build 1260, 2026-11-15) : la vitesse vaut au moins 1 et au plus 50 ; la barre gagne speed / 50 par tick et se remplit (UN remplissage, `bars`
   * points) quand elle atteint 1, puis repart de 0 : un remplissage tous les ceil(50 / vitesse) ticks, soit 50 / ceil(50 / vitesse) remplissages par seconde (et non « vitesse » en continu).
   */
  const speed=clamp(idleNguEffectiveResourceStatV1(state,resource,"speed"),1,50);
  const fillsPerSecond=50/Math.max(1,Math.ceil(50/speed-1e-9));
  const bars=idleNguEffectiveResourceStatV1(state,resource,"bars");
  return fillsPerSecond*Math.max(1,bars);
  });
}

/*
 * Énergie « obtenue » (2026-09-25, Norman : « quand je rebirth dans NGU, mon maximum d'énergie est de 916 contre 512 dans SOREAL IDLE, en faisant
 * exactement la même chose dans les deux jeux »). Wiki (page Energy) : le cap augmente de 1 « every 20 Energy you get, at every rebirth ». 512 = 500 +
 * ⌊250/20⌋ : SOREAL ne comptait que les 250 points qui remplissaient la réserve jusqu'au cap, puis plus rien, alors que la barre d'énergie de NGU
 * continue de se remplir au cap et que chaque remplissage compte comme énergie obtenue (916 = 500 + ⌊8 3xx/20⌋). generatedThisRun compte donc TOUT
 * ce que la barre produit (bars par remplissage), même la part perdue faute de place ; la réserve, elle, reste plafonnée au cap.
 */
export function advanceGeneratedResources(state,seconds,context={}){
  if(seconds<=0)return;
  for(const resource of ["energy","magic","r3"]){
    if(resource==="magic"&&!ressourceDecouverteV1(state, "magic"))continue;
    if(resource==="r3"&&!state.systems.hacks?.unlocked)continue;
    const r=state.resources[resource];
    /* Trois lectures seules, une seule portée de bonus ; l'état n'est modifié qu'après. */
    const [capacity,perSecond,bars]=avecPorteeBonusV1(state,()=>[
      resourceCapacityForCurrent(state,resource,context),
      idleNguResourceGenerationPerSecond(state,resource),
      Math.max(1,idleNguEffectiveResourceStatV1(state,resource,"bars"))
    ]);
    const pleine=capacity<=r.current+1e-12;
    const fillsPerSecond=perSecond/bars;
    const fillTotal=Math.max(0,num(r.fillProgress,0))+fillsPerSecond*seconds;
    const fullFills=Math.floor(fillTotal+1e-12);
    r.fillProgress=clamp(fillTotal-fullFills,0,0.999999999999);
    if(fullFills<=0)continue;
    const possibleGain=fullFills*bars;
    const gain=pleine?0:Math.min(possibleGain,Math.max(0,capacity-r.current));
    r.current+=gain;
    r.generatedThisRun+=possibleGain;
    if(resource==="energy"&&num(r.generatedTotal,0)<3000000)r.generatedTotal=num(r.generatedTotal,0)+possibleGain;   /* Energy::addEnergy : energyGained cesse de compter à 3 000 000 */
    if(!pleine&&gain+1e-12<possibleGain)r.fillProgress=0;
  }
}

export function idleNguResourceBudget(raw, resource, context = {}) {
  if (!RESOURCE_KEYS.includes(resource)) throw new Error("RESSOURCE_INVALIDE");
  const state = raw && raw.version === IDLE_NGU_META_VERSION
    ? raw
    : normalizeIdleNguState(raw, context, raw?.updatedAt || Date.now());
  /* 2026-09-23 (audit) : le cap est le cap EFFECTIF (perks, quirks, wishes, équipement), comme pour la génération. */
  const cap=Math.max(0,idleNguEffectiveResourceStatV1(state,resource,"cap"));
  const allocated=Math.max(0,totalAllocated(state,resource));
  const reservedExternal=externalResourceAllocation(context,resource);
  const current=clamp(num(state.resources?.[resource]?.current,0),0,Math.max(0,cap-allocated-reservedExternal));
  return {
    cap,
    current,
    allocated,
    reservedExternal,
    available:current,
    freeCapacity:Math.max(0,cap-current-allocated-reservedExternal),
    totalHeld:Math.min(cap,current+allocated+reservedExternal)
  };
}

export function setAllocation(state, id, resource, value, context = {}) {
  const def = IDLE_NGU_SYSTEMS.find(x => x.id === id);
  const s = state.systems[id];
  if (!def || !s || !s.unlocked) throw new Error("SYSTEME_VERROUILLE");
  if(state.challenge?.active==="noAugmentations"&&id==="augmentations")throw new Error("DEFI_SANS_AUGMENTATIONS");
  if (!def.resources.includes(resource)) throw new Error("RESSOURCE_INCOMPATIBLE");
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  /* Blood Magic : l'allocation de Magic est répartie par rituel ; l'ancienne action vise le rituel sélectionné. */
  if (id === "bloodMagic" && resource === "magic") {
    setRitualAllocationV1(state, s.data.activeRitual, value, context);
    return;
  }
  const r=state.resources[resource];
  const cap = Math.max(0, idleNguEffectiveResourceStatV1(state, resource, "cap"));
  const previous=Math.max(0,num(s.allocation[resource],0));
  const usedElsewhere = totalAllocated(state, resource, id) + externalResourceAllocation(context,resource);
  const maxByCapacity=Math.max(0,cap-usedElsewhere);
  /* Norman (2026-11-12) : « je suis à 0 énergie et 0 magie, mais en cliquant sur CAP de Wandoos j'ai 1 magie qui se met ; avec − elle est reprise mais n'apparaît pas ». Le stock libre est à virgule (0,6) alors que le bandeau l'affiche arrondi vers le bas (0) : Wandoos ne prend que des unités ENTIÈRES du stock libre (comme l'affiche le bandeau) ; la fraction reste libre. Limité à Wandoos : les autres systèmes gardent leur règle (les parties de référence ne bougent pas). */
  const libreDispo=Math.max(0,num(r.current,0));
  const maxByOwned=Math.max(0,previous+(id==="wandoos"?Math.floor(libreDispo+1e-9):libreDispo));
  const target=clamp(value,0,Math.min(maxByCapacity,maxByOwned));
  const delta=target-previous;
  s.allocation[resource]=target;
  r.current=clamp(num(r.current,0)-delta,0,Math.max(0,cap-usedElsewhere-target));
}

export function reclaimAllocatedResource(state,resource,context={}){
  if(resource==="r3"){
    /* Touche F du jeu (Character::removeAllRes3 : HacksController::removeAllR3 puis WishesController::removeAllRes3). */
    if(!ressourceDecouverteV1(state,"r3"))throw new Error("RESSOURCE_INVALIDE");
    const rendu=retirerR3V1(state);
    return {resource,released:rendu,current:num(state.resources?.r3?.current,0)};
  }
  if(resource!=="energy"&&resource!=="magic")throw new Error("RESSOURCE_INVALIDE");
  if(resource==="magic"&&!ressourceDecouverteV1(state, "magic"))throw new Error("MAGIC_VERROUILLEE");
  let released=0;
  for(const def of IDLE_NGU_SYSTEMS){
    const s=state.systems[def.id];
    if(!s?.allocation)continue;
    const amount=Math.max(0,num(s.allocation[resource],0));
    if(amount<=0)continue;
    released+=amount;
    s.allocation[resource]=0;
    if(def.id==="advancedTraining"&&resource==="energy")for(const t of Object.values(s.data?.tracks||{}))t.energy=0;
    /* Augmentations : l'énergie est posée PAR PAIRE (energy / upgradeEnergy), allocation.energy n'en est que la somme, recalculée à chaque tick : sans ceci la touche R laissait toute l'énergie des Augmentations en place (Norman, 2026-11-02). */
    if(def.id==="augmentations"&&resource==="energy")for(const p of Object.values(s.data?.pairs||{})){p.energy=0;p.upgradeEnergy=0;}
    if(def.id==="ngu"){clearNguAllocationsV1(s,resource);syncNguAllocationTotalsV1(s);}
    if(def.id==="wishes")clearWishSlotAllocationsV1(s,resource);
    if(def.id==="bloodMagic"&&resource==="magic")for(const r of Object.values(s.data?.rituals||{}))r.magic=0;
  }
  const r=state.resources[resource];
  r.current=clamp(
    num(r.current,0)+released,
    0,
    Math.max(0,idleNguEffectiveResourceStatV1(state,resource,"cap")-externalResourceAllocation(context,resource))
  );
  return {resource,released,current:r.current};
}

/* Toute la Resource 3 placée (Hacks et souhaits) revient à la réserve ; renvoie la quantité retirée. */
function retirerR3V1(state){
  let r3=0;
  for(const id of ["hacks","wishes"]){
    const s=state.systems?.[id];
    if(!s?.allocation)continue;
    r3+=Math.max(0,num(s.allocation.r3,0));
    s.allocation.r3=0;
    if(id==="hacks")for(const t of Object.values(s.data?.tracks||{}))t.r3=0;
    else clearWishSlotAllocationsV1(s,"r3");
  }
  if(r3>0&&state.resources?.r3)state.resources.r3.current=clamp(num(state.resources.r3.current,0)+r3,0,Math.max(0,idleNguEffectiveResourceStatV1(state,"r3","cap")));
  return r3;
}

/*
 * « Unassign when swapping » (jeu, build 1260 : InventoryController::equipLoadout 3686 -> Character::removeAllEnergyAndMagic 2129) : TOUTE l'énergie, la magie et la Resource 3 placées reviennent à la réserve,
 * Entraînement de base compris. Celui-ci vit hors du moteur NGU : sa part revient ici à la réserve et le compteur de reprises le fait vider par le runtime (repriseEnergieTrollBasicV1).
 */
export function retirerToutesRessourcesV1(state,context={}){
  const basique=Math.max(0,num(context?.basicTrainingEnergyAllocation,0));
  const sansBasique=Object.assign({},context,{basicTrainingEnergyAllocation:0});
  if(state.resources?.energy){
    reclaimAllocatedResource(state,"energy",sansBasique);
    const e=state.resources.energy;
    e.current=clamp(num(e.current,0)+basique,0,Math.max(0,idleNguEffectiveResourceStatV1(state,"energy","cap")-externalResourceAllocation(sansBasique,"energy")));
  }
  if(state.resources?.magic&&ressourceDecouverteV1(state,"magic"))reclaimAllocatedResource(state,"magic",context);
  retirerR3V1(state);
  if(state.challenge?.troll)state.challenge.troll.reprises=Math.max(0,int(state.challenge.troll.reprises,0))+1;
}

export function augmentationGoldCost(state,def,level,upgrade=false) {
  const n=Math.max(1,int(level,0)+1);
  const base=upgrade?def.upgrade.baseGold*n*n:def.baseGold*n;
  return base*challengePermanentBonuses(state).augmentationCostMultiplier;
}

/*
 * allocOverride (2026-09-30, chantier « réactivité ») : durée qu'aurait le niveau à cette allocation d'Energy, sans rien modifier. Toute
 * durée de niveau vaut K / allocation (K ne dépend que du niveau, de la puissance et des multiplicateurs, jamais de l'allocation) : le
 * client reçoit K (secondsK) et recalcule tout seul durée, barre et compte à rebours au moment du clic, sans attendre le serveur.
 */
export function augmentationSecondsForNextLevel(state, def, upgrade = false, allocOverride = null) {
  const modele = augmentationSecondsModelV1(state, def, upgrade, allocOverride);
  if (!modele) return Infinity;
  const pair=state.systems.augmentations.data.pairs?.[def.id]||{};
  return modele(Math.max(1, int(upgrade ? pair.upgradeLevel : pair.level, 0) + 1));
}

/*
 * Durée d'un niveau en fonction du niveau VISÉ, ou null sans ressource allouée. Tous les bonus (puissance, Hacks, Perks, MacGuffins, équipement) ne dépendent pas du niveau : ils sont calculés UNE fois
 * ici. Avant, la boucle de montée de niveaux les recalculait à chaque niveau (jusqu'à 10 000 fois par barre et par appel : plus de 10 s de calcul avec de grosses sommes d'Énergie, le serveur répondait en erreur).
 */
/* Durée du prochain niveau SANS le plancher d'un tick (le client en a besoin pour rejouer les niveaux : voir idle-tick-v1.js), ou Infinity sans ressource allouée. */
export function augmentationSecondsBrutNextLevel(state, def, upgrade = false) {
  const modele = augmentationSecondsModelV1(state, def, upgrade, null);
  if (!modele) return Infinity;
  const pair = state.systems.augmentations.data.pairs?.[def.id] || {};
  const brut = (modele.brut || modele)(Math.max(1, int(upgrade ? pair.upgradeLevel : pair.level, 0) + 1));
  return brut >= AUG_DUREE_IMMOBILE_V1 ? Infinity : brut;
}

/*
 * Seuil de progression du jeu (augProgressPerTick / upgradeProgressPerTick 1096 à 1099, relu 2026-12-08) : une progression par tick de 1e-9 (le float 9.999999717180685e-10) ou moins vaut 0.
 * En durée : un niveau de 0,02 / ce seuil secondes (environ 231 jours) ou plus n'avance pas du tout.
 */
const AUG_DUREE_IMMOBILE_V1 = 0.02 / 9.999999717180685e-10;

function augmentationSecondsModelV1(state, def, upgrade = false, allocOverride = null) {
  const pair=state.systems.augmentations.data.pairs?.[def.id]||{};
  const perTrack=Math.max(0,num(upgrade?pair.upgradeEnergy:pair.energy,0));
  const legacy=Math.max(0,num(state.systems.augmentations.allocation.energy,0));
  /*
   * Repli « ancienne sauvegarde » (allocation globale d'avant V214) : réservé aux sauvegardes qui n'ont AUCUNE énergie par piste. Avant, il s'appliquait aussi dès que la piste « active » (Ciseaux de sécurité par défaut) n'avait
   * pas d'énergie propre : elle progressait alors avec le TOTAL placé sur les autres pistes (Norman, 2026-10-11 : « la barre Ciseaux de sécurité bouge alors qu'elle n'a pas d'énergie »).
   */
  let energiePistes=0;
  for(const q of Object.values(state.systems.augmentations.data.pairs||{}))energiePistes+=Math.max(0,num(q.energy,0))+Math.max(0,num(q.upgradeEnergy,0));
  let allocation=perTrack>0?perTrack:(
    energiePistes<=0&&
    def.id===state.systems.augmentations.data.activePair &&
    Boolean(upgrade)===Boolean(state.systems.augmentations.data.trainUpgrade)
      ?legacy
      :0
  );
  if(allocOverride!=null)allocation=Math.max(0,num(allocOverride,0));
  if (allocation <= 0) return null;
  const power = Math.max(1, idleNguEffectiveResourceStatV1(state, "energy", "power"));
  const base = upgrade ? def.upgrade.baseSeconds : def.baseSeconds;
  const challengeSpeed=challengePermanentBonuses(state).augmentationSpeedMultiplier*idleCardsMultiplierV1(state,"augments"); /* + Cards AUGS */
  const difficultyDivider = idleNguAugmentDifficultyDividerV1(state, def.id, Boolean(upgrade), base);
  const gearAugmentSpeed = gearPctV1(gearSpecialsV1(state), "augmentSpeedPct");
  /*
   * 2026-09-24 (audit de composition, page « Augmentations ») : « All
   * Augmentation Upgrades ... cost Base Cost * n² in gold where n is the level
   * you want to upgrade the augment to, and cost Base Cost * n in energy in the
   * same manner as Augmentations » -- le coût en énergie (donc le temps à
   * allocation/puissance égales, « Base Time » = 1er niveau) est multiplié par
   * le niveau visé n, pour l'Augment comme pour son Upgrade. Il était constant.
   */
  const denominateur = Math.max(1e-12, allocation * power * challengeSpeed * gearAugmentSpeed * hackFxV1(state).augmentSpeed * perkBonusesV1(idlePerkNiveauxV1(state)).augmentSpeedMultiplier * macguffinEffectMultiplierV1(state, "augmentSpeed"));
  const brut = (targetLevel) => targetLevel * base * 1000 * difficultyDivider / denominateur;
  /* Un niveau dure au moins un tick (50 niveaux par seconde au plus, comme le vrai jeu) ; K (allocation forcée, utilisée par le client) reste brut : le client divise puis applique le même plancher. */
  if (allocOverride != null) return brut;
  const plancher = (targetLevel) => { const d = brut(targetLevel); return d >= AUG_DUREE_IMMOBILE_V1 ? Infinity : dureeNiveauEnTicksV1(d); };   /* ceil(durée / tick) ticks (lu dans le jeu) */
  plancher.brut = brut;
  return plancher;
}

/*
 * Barres alimentées par une ressource (Norman, 2026-10-05) : « quand on ajoute de l'énergie dans une barre, elle ne rattrape pas son retard : elle adopte la nouvelle vitesse, elle finit donc le niveau plus vite, mais pas
 * instantanément (sinon on mettrait une grosse somme, on remplirait le niveau en un coup et on retirerait la somme) ». La progression de ces barres est comptée en SECONDES de la durée du niveau ; quand cette durée change
 * (allocation, puissance, bonus), les secondes déjà accumulées sont remises à l'échelle de la nouvelle durée : c'est la FRACTION de barre qui reste la même. "<clé>Ref" garde la durée à laquelle la progression a été mesurée.
 */
export function rebaserProgressionSecondesV1(porteur, cle, duree) {
  if (!(Number.isFinite(duree) && duree > 0)) return;
  const cleRef = cle + "Ref";
  const ref = num(porteur[cleRef], 0);
  if (ref > 0 && Math.abs(ref - duree) > 1e-9 * Math.max(1, ref)) porteur[cle] = Math.max(0, num(porteur[cle], 0)) * duree / ref;
  porteur[cleRef] = duree;
}

/* Fraction de barre (0 à 1), même quand la durée courante n'existe pas (aucune ressource allouée : la barre garde sa place). */
export function fractionProgressionSecondesV1(porteur, cle, duree) {
  const ref = num(porteur[cle + "Ref"], 0);
  const p = Math.max(0, num(porteur[cle], 0));
  if (ref > 0) return Math.max(0, Math.min(1, p / ref));
  return Number.isFinite(duree) && duree > 0 ? Math.max(0, Math.min(1, p / duree)) : 0;
}

function advanceAugmentationTrackV214_(state,seconds,context,def,pair,upgrade){
  if(num(context.bosses,0)<def.unlockBoss)return;
  if(upgrade&&(!def.upgrade||num(context.bosses,0)<def.upgrade.unlockBoss))return;
  let remaining=seconds,guard=0;
  const progressKey=upgrade?"upgradeProgress":"progress";
  const modele=augmentationSecondsModelV1(state,def,upgrade);
  if(!modele)return;
  const multCout=challengePermanentBonuses(state).augmentationCostMultiplier;
  const limiteDefi=state.challenge?.active==="hundredLevels";
  /* CIBLE ABSOLUE (Norman, 2026-11-03 : « j'ai mis cible 50, j'ai mis mon énergie, ça a cap, je suis arrivé niveau 98 avant que l'énergie soit retirée. Une cible doit absolument être respectée ») : aucun achat ne dépasse le niveau cible (0 = pas de cible). Avant, la cible n'était appliquée qu'APRÈS l'achat de tous les niveaux que le temps et l'Or permettaient (au CAP, des dizaines par synchro). */
  const cibleN=Math.max(0,int(upgrade?pair.upgradeTarget:pair.target,0));
  if(cibleN>0&&int(upgrade?pair.upgradeLevel:pair.level,0)>=cibleN)return;
  /*
   * Lu dans le code du jeu (build 1260, 2026-11-15 : AugmentController::advanceAug) : l'OR EST PAYÉ AU DÉBUT du niveau, au premier tick (barre à 0) ; sans assez d'Or la barre ne bouge pas (elle reste à 0). Le niveau
   * suivant se paie de la même façon à son premier tick. Un niveau dure ceil(durée / tick) ticks (quantification : idle-tick-v1.js), le premier tick compris. « Niveau payé » = barre > 0.
   * Passe exacte niveau par niveau ; pour une longue absence (le jeu borne l'écart à 1 an) les niveaux qui durent le MÊME nombre de ticks sont avancés par GROUPES en forme fermée (temps = niveaux x durée, Or = somme arithmétique des coûts), les derniers niveaux de chaque groupe restant exacts : aucun plafond de niveaux par appel (avant : 3 000 000, que 17 h d'une barre à 50 niveaux par seconde dépassent).
   */
  {
    const l0=Math.max(0,int(upgrade?pair.upgradeLevel:pair.level,0));
    rebaserProgressionSecondesV1(pair,progressKey,modele(l0+1));
    const baseOr=(upgrade?def.upgrade.baseGold:def.baseGold)*multCout;
    const plafondDefi=Math.min(limiteDefi?Math.max(0,challengeHundredLevelsRemaining(state)):Infinity,cibleN>0?Math.max(0,cibleN-l0):Infinity);
    let t=Math.max(0,remaining),or=state.currencies.gold,p=Math.max(0,num(pair[progressKey],0)),k=0;
    /* Ancienne sauvegarde : barre pleine « en attente d'Or » (l'Or se payait à la fin) : elle repart à 0 et sera payée au début. */
    if(p>=modele(l0+1)-1e-9)p=0;
    const premierTick=IDLE_TICK_SECONDS_V1;
    let garde=0;
    while(k<plafondDefi&&garde++<2000000){
      const n=l0+k+1;
      const duree=modele(n);
      if(!Number.isFinite(duree))break;
      if(p<=0&&t>64*duree&&modele.brut){
        /* Groupe de niveaux de même durée : n dans ]a(m-1), a m] avec a = tick / durée brute du niveau 1 (même découpage que niveauxEnTicksV1, idle-tick-v1.js). */
        const brut1=modele.brut(1);
        const a=Number.isFinite(brut1)&&brut1>0?IDLE_TICK_SECONDS_V1/brut1:0;
        if(a>0&&Number.isFinite(a)){
          const m=Math.max(1,Math.ceil(n/a-1e-9));
          const dernier=Math.floor(a*(m+1e-9));
          const c=Math.min(Math.max(1,dernier-n+1),plafondDefi-k);
          if(c>8){
            const somme=(b)=>baseOr*(upgrade?(b*n*n+n*b*(b-1)+(b-1)*b*(2*b-1)/6):(b*n+b*(b-1)/2));
            const bTemps=Math.floor((t-1e-9)/duree)-2;
            let lo=0,hi=Math.min(c,bTemps);
            while(lo<hi){const mid=Math.floor((lo+hi+1)/2);if(somme(mid)<=or*(1-1e-12)-1e-9)lo=mid;else hi=mid-1;}
            const b=Math.min(lo-2,c-2);
            if(b>=8&&Number.isFinite(somme(b))){or-=somme(b);t=Math.max(0,t-b*duree);k+=b;continue;}
          }
        }
      }
      if(p<=0){
        const cout=baseOr*(upgrade?n*n:n);
        if(!Number.isFinite(cout)||or+1e-9<cout||t<=1e-9)break;   /* sans Or (ou sans temps) la barre ne démarre pas */
        or-=cout;
        p=Math.min(t,premierTick,duree);t-=p;
      }
      const manque=Math.max(0,duree-p);
      if(t+1e-9<manque){p+=t;t=0;break;}
      t=Math.max(0,t-manque);p=0;k+=1;
    }
    state.currencies.gold=or;
    pair[progressKey]=p;
    if(k>=1){
      if(upgrade)pair.upgradeLevel=l0+k;else pair.level=l0+k;
      challengeHundredLevelsConsume(state,k);
    }
    /* La progression est exprimée dans la durée du niveau EN COURS : repère mis à jour sans remise à l'échelle (le niveau a changé, pas la vitesse). */
    const dureeFinale=modele(l0+k+1);
    if(Number.isFinite(dureeFinale)&&dureeFinale>0)pair[progressKey+"Ref"]=dureeFinale;
  }
}

export function advanceAugmentations(state, seconds, context) {
  if (state.challenge?.active === "noAugmentations") return;
  const s=state.systems.augmentations;
  if(!s.unlocked||seconds<=0)return;
  /*
   * V214 — chaque Augment et son Upgrade disposent de leur propre allocation
   * et progressent en parallèle. L'ancien activePair/trainUpgrade reste
   * uniquement comme migration pour les sauvegardes qui possèdent encore
   * l'allocation globale historique.
   */
  /*
   * Ordre des achats (Norman, 2026-10-10 : « deux niveaux en attente par manque d'Or ; c'est toujours Ciseaux dangereux, qui coûte 250B, qui prend le niveau alors que Boire aussi le lait en demande moins »). Quand l'Or manque pour
   * tout le monde, il arrive d'un coup (rattrapage d'une synchro) : l'ancien ordre fixe (liste des Augments) servait la piste placée en premier, même la plus chère. On sert maintenant la piste dont le PROCHAIN niveau coûte le moins
   * d'Or (égalité : ordre de la liste), pour que chaque pièce d'Or achète le plus de niveaux possible.
   */
  const multCoutAug=challengePermanentBonuses(state).augmentationCostMultiplier;
  const pistesAug=[];
  for(const def of IDLE_NGU_AUGMENTATIONS){
    const pair=s.data.pairs[def.id];
    for(const upgrade of [false,true]){
      const n=Math.max(1,int(upgrade?pair.upgradeLevel:pair.level,0)+1);
      const cout=(upgrade&&def.upgrade?def.upgrade.baseGold*n*n:def.baseGold*n)*multCoutAug;
      pistesAug.push({def,pair,upgrade,cout:Number.isFinite(cout)?cout:Infinity,rang:pistesAug.length});
    }
  }
  pistesAug.sort((x,y)=>x.cout-y.cout||x.rang-y.rang);
  /* Comme le jeu, la cible est examinée AVANT d'avancer (une piste à -1 n'avance pas). Seulement si des pistes portent leur propre énergie : une ancienne sauvegarde à allocation globale ne doit pas être remise à zéro ici. */
  if(pistesAug.some((t)=>num(t.upgrade?t.pair.upgradeEnergy:t.pair.energy,0)>0))augApplyTargetsV1(state,context);
  for(const t of pistesAug)advanceAugmentationTrackV214_(state,seconds,context,t.def,t.pair,t.upgrade);
  s.level=Object.values(s.data.pairs).reduce((sum,p)=>sum+p.level+p.upgradeLevel,0);
  s.tempLevel=s.level;
  augApplyTargetsV1(state,context);
}

/*
 * Cibles et « Advance Energy » des Augments (Norman, 2026-10-10 : « dans Augmentations on doit pouvoir faire Advance Energy »). Destination relue dans le jeu (2026-12-08 : moveToNextAug 1054, moveToNextUpgrade 1055) :
 * quand une piste atteint son niveau cible, son énergie passe à la suivante DU MÊME TYPE (Augment vers Augment, Upgrade vers Upgrade) débloquée et sans cible atteinte, en revenant à la première après la dernière ;
 * sans destination, ou sans Advance, elle est rendue.
 */
function augPistesV1(state, context) {
  const bosses = num(context?.bosses, 0);
  const out = [];
  for (const def of IDLE_NGU_AUGMENTATIONS) {
    if (bosses >= def.unlockBoss) out.push({ id: def.id, upgrade: false });
    if (def.upgrade && bosses >= def.upgrade.unlockBoss && bosses >= def.unlockBoss) out.push({ id: def.id, upgrade: true });
  }
  return out;
}

/* Cible -1 (Norman, 2026-11-06) : « ignorée » par Faire suivre l'énergie (jamais une destination) ; toute valeur négative devient -1, 0 = aucune cible. */
function augCibleIgnoreeV1(pair, upgrade) {
  return Math.floor(num(upgrade ? pair?.upgradeTarget : pair?.target, 0)) < 0;
}

function augCibleAtteinteV1(pair, upgrade) {
  const cible = Math.max(0, Math.floor(num(upgrade ? pair?.upgradeTarget : pair?.target, 0)));
  return cible > 0 && Math.floor(num(upgrade ? pair.upgradeLevel : pair.level, 0)) >= cible;
}

export function augApplyTargetsV1(state, context = {}) {
  const s = state.systems.augmentations;
  if (!s?.unlocked || !s.data?.pairs) return;
  const pistes = augPistesV1(state, context);
  const pairs = s.data.pairs;
  const energie = (p, up) => Math.max(0, num(up ? p.upgradeEnergy : p.energy, 0));
  pistes.forEach((piste) => {
    const p = pairs[piste.id];
    /* Cible -1 + « Faire suivre l'énergie » (Norman, 2026-11-07 : « quand une cible est à -1 elle doit juste faire passer à la ligne suivante l'énergie ») : une ligne à -1 n'est jamais une destination ET fait passer tout de suite son énergie à la suivante du même type, comme une ligne qui a atteint sa cible ; sans suivante, l'énergie est rendue.
     * Sans « Faire suivre l'énergie » (2026-12-08, jeu : hitAugmentTarget 1086 / hitUpgradeTarget 1087, « cible différente de 0 et niveau >= cible ») : -1 compte aussi comme atteinte, l'énergie est rendue. */
    if (!p || !(augCibleAtteinteV1(p, piste.upgrade) || augCibleIgnoreeV1(p, piste.upgrade)) || energie(p, piste.upgrade) <= 0) return;
    const memeType = pistes.filter(n => n.upgrade === piste.upgrade);
    const rang = memeType.findIndex(n => n.id === piste.id);
    const suivante = s.data.advanceEnergy
      ? [...memeType.slice(rang + 1), ...memeType.slice(0, rang)].find(n => pairs[n.id] && !augCibleIgnoreeV1(pairs[n.id], n.upgrade) && !augCibleAtteinteV1(pairs[n.id], n.upgrade))
      : null;
    if (suivante) {
      const q = pairs[suivante.id];
      const cle = suivante.upgrade ? "upgradeEnergy" : "energy";
      q[cle] = energie(q, suivante.upgrade) + energie(p, piste.upgrade);
      p[piste.upgrade ? "upgradeEnergy" : "energy"] = 0;
    } else {
      setAugmentAllocationV214_(state, piste.id, piste.upgrade, 0, context);
    }
  });
  s.allocation.energy = Object.values(pairs).reduce((sum, p) => sum + Math.max(0, num(p.energy, 0)) + Math.max(0, num(p.upgradeEnergy, 0)), 0);
}

export function setAugmentTargetV1(state, pairId, upgrade, value, context = {}) {
  const s = state.systems.augmentations;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const def = IDLE_NGU_AUGMENTATIONS.find(x => x.id === pairId);
  if (!def) throw new Error("AUGMENT_INVALIDE");
  if (num(context.bosses, 0) < def.unlockBoss || (upgrade && (!def.upgrade || num(context.bosses, 0) < def.upgrade.unlockBoss))) throw new Error("AUGMENT_VERROUILLE");
  const brut = Math.floor(num(value, 0));
  const cible = brut < 0 ? -1 : clamp(brut, 0, 1e9);
  s.data.pairs[pairId][upgrade ? "upgradeTarget" : "target"] = cible;
  augApplyTargetsV1(state, context);
  return { pair: pairId, upgrade: Boolean(upgrade), target: cible };
}

export function setAugmentAdvanceV1(state, enabled, context = {}) {
  const s = state.systems.augmentations;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  s.data.advanceEnergy = Boolean(enabled);
  augApplyTargetsV1(state, context);
  return { advanceEnergy: s.data.advanceEnergy };
}

export function idleNguAugmentationMultiplier(raw) {
  const state = raw && raw.version === IDLE_NGU_META_VERSION ? raw : normalizeIdleNguState(raw);
  /* Aucun test du défi No Augmentations ici : le jeu garde (1 + somme) x (1 + 0,25 x réussites) x NGU Augments (AllAugsController::totalBonus 1049, relu 2026-12-08). Dans le défi la somme vaut 0 : aucun chemin n'y place d'énergie et les niveaux sont repartis à zéro. */
  let additive = 0;
  const laserStep = challengePermanentBonuses(state).laserSwordExponentStep;
  const pairs = state.systems.augmentations.data.pairs;
  for (const def of IDLE_NGU_AUGMENTATIONS) {
    const p = pairs[def.id];
    if (!p || p.level <= 0) continue;
    const augmentRank = IDLE_NGU_AUGMENTATIONS.indexOf(def);
    const augment = def.baseMultiplier * safePow(p.level, def.exponent + laserStep * augmentRank);
    const upgrade = 1 + safePow(p.upgradeLevel, 2);
    additive += augment * upgrade;
  }
  const challengePower=challengePermanentBonuses(state).augmentationPowerMultiplier;
  /*
   * Norman (2026-09-18) : "il faut tout faire" (fidélité Evil/Sadistic).
   * Wiki NGU local, page "SADISTIC difficulty", section "Features" :
   * "For Augmentations, the total Attack/Defense multiplier has an
   * additional strength divider of 1 trillion (1e12), floored at 1. This
   * multiplier includes the contribution from NGU Augments." -- SADISTIC
   * uniquement (jamais mentionné sur la page "Evil difficulty"), et
   * séparé du diviseur de VITESSE de progression déjà appliqué plus haut
   * (augmentationSecondsForNextLevel) : celui-ci divise le résultat
   * (force du bonus), pas la vitesse pour l'obtenir.
   */
  const sadisticStrengthDivider = state.difficulty === "extreme" ? 1e12 : 1;
  /* Lu dans le jeu (AllAugsController::totalBonus) : (1 + somme) x defi x NGU, PUIS divise en Sadistic, plancher 1. */
  return Math.max(1,((1+additive)*challengePower*nguFxV1(state).augments)/sadisticStrengthDivider);
}
