/*
 * NGU : Barbes, Hacks, Souhaits, Entraînement avancé et Machine temporelle (audit d'architecture, 2026-10-16 : découpage de idle-ngu-progression.js).
 * Code extrait tel quel ; les fichiers voisins se référencent par import (les fonctions étant hissées, les imports circulaires entre ces fichiers sont sans danger :
 * aucun n'appelle les autres au chargement).
 */
import { macguffinEffectMultiplierV1 } from "./idle-macguffins-v1.js";
import { idleHeartsPinkCompleteV1 } from "./idle-hearts-v1.js";
import { IDLE_TICK_SECONDS_V1, dureeNiveauEnTicksV1, niveauxEnTicksV1 } from "./idle-tick-v1.js";
import { quirkBonusesV1 } from "./idle-quirks-v1.js";
import { idleQuirkNiveauxV1, idleWishAccessibleV1, idlePerkNiveauxV1 } from "./idle-difficulty-gates-v1.js";
import { idleAdventureCubeTierV1 } from "./idle-adventure-v47.js";
import { perkBonusesV1 } from "./idle-perks-v1.js";
import { wishBonusesV1 } from "./idle-wishes-v1.js";
import { idleCardsMultiplierV1 } from "./idle-cards-v1.js";
import "./idle-ngu-catalog-v1.js";
import { idleWandoosXlUnlockedV1 } from "./idle-wandoos-os-v1.js";
import { IDLE_NGU_BLOOD_RITUALS, IDLE_NGU_META_VERSION, IDLE_NGU_TRACKS, IDLE_WISH_MAX_SLOTS_V1, RESOURCE_KEYS, WISH_MIN_LEVEL_SECONDS, challengePermanentBonuses, clamp, clone, int, num, ressourceDecouverteV1 } from "./idle-ngu-catalogues.js";
import { expShopPurchasedV1 } from "./idle-ngu-actions.js";
import { hackAbsorberAllocationV1, hackR3TotalV1, advanceTheEndFinalHackV1, idleNguDifficultySpeedDividerV1, normalizeIdleNguState, syncWishAllocationTotalsV1, WANDOOS_INSTALL_SECONDES_V1, wandoosCalculVitessesV1, wandoosCombatMultiplierV1 } from "./idle-ngu-etat.js";
import { externalResourceAllocation, fractionProgressionSecondesV1, idleNguRessourceManqueV1, idleNguRessourcePleineV1, idleNguEffectiveResourceStatV1, idleNguResourceGenerationPerSecond, rebaserProgressionSecondesV1, setAllocation, totalAllocated } from "./idle-ngu-ressources.js";
import { bloodMigrerAllocationV1, bloodRitualMagicV1, diggerBonuses, diggerDrainTotal, sangParCompletionV1 } from "./idle-ngu-systemes.js";
import { idleSelloutPotionMinuteeV1 } from "./idle-sellout-shop-v1.js";
import { setFacteurNguV1, beardBonusMultiplier, gearPctV1, gearSpecialsV1, hackFxV1, idleNguBonusesLectureV1, nguFxV1 } from "./idle-ngu-bonus.js";
import { challengeHundredLevelsConsume, challengeHundredLevelsRemaining, wishLevelBrutV1, wishLevelV1 } from "./idle-ngu-snapshot.js";

/*
 * Page Beards of Power : 7 slots -- 1 au déblocage, 1 Troll Normal (complétion 4), 1 boutique EXP (50 000 EXP),
 * 4 boutique Sellout. Plusieurs Beards actives ralentissent celles qui utilisent la même ressource :
 * diviseur = nombre de Beards actives sur cette ressource (x0,9 avec le set Beardverse, minimum 1).
 */
export function beardSlotsV1(state) {
  const troll = int(state.challenge?.completions?.troll, 0) >= 4 ? 1 : 0;
  const exp = expShopPurchasedV1(state, "beardSlot");
  const sellout = Math.max(0, Math.min(4, int(state.selloutShop?.purchases?.extraBeardSlot, 0)));
  return Math.min(7, 1 + troll + exp + sellout);
}

export function beardActiveIdsV1(state) {
  const s = state.systems.beards;
  if (!s || !s.active) return [];
  const data = s.data || {};
  const list = Array.isArray(data.activeTracks) ? data.activeTracks : (data.activeTrack ? [data.activeTrack] : []);
  const defs = IDLE_NGU_TRACKS.beards || [];
  return list.filter(id => {
    const def = defs.find(x => x.id === id);
    return def && beardTrackUnlocked(state, def) && data.tracks?.[id];
  }).slice(0, beardSlotsV1(state));
}

/*
 * Slots de souhaits (page "Wishes", 4 au total) : 1 de base ; 1 à la 7e
 * complétion du Troll Challenge en Evil (page Challenges, Troll Challenge :
 * "Completion 7 Reward(s) ... Unlock a Wish Slot!" ; page Wishes, tableau
 * Challenges : "Evil Troll Challenge 7 | Unlock a Wish Slot") ; 1 en
 * "maxant" My Pink Heart (fiche "Pink Heart (set)" : "Gain an additional
 * Wish slot!", bonus de complétion obtenu au niveau 100 -- completedSets,
 * idle-adventure-v47.js) ; 1 par la quirk 56 "A Wish Slot!".
 */
function wishSlotBreakdownV1(state) {
  return {
    base: 1,
    trollEvil: int(state.challenge?.completionsTier?.difficile?.troll, 0) >= 7 ? 1 : 0,
    pinkHeart: idleHeartsPinkCompleteV1(state) ? 1 : 0,
    quirk: Math.min(1, Math.max(0, int(quirkBonusesV1(idleQuirkNiveauxV1(state)).wishSlotBonus, 0)))
  };
}

export function wishSlotCountV1(state) {
  const b = wishSlotBreakdownV1(state);
  return Math.min(IDLE_WISH_MAX_SLOTS_V1, b.base + b.trollEvil + b.pinkHeart + b.quirk);
}

function rendreAllocationSlotV1(state, slot) {
  for (const k of RESOURCE_KEYS) {
    const amount = Math.max(0, num(slot.allocation?.[k], 0));
    if (amount <= 0) continue;
    slot.allocation[k] = 0;
    if (state.resources[k]) state.resources[k].current = num(state.resources[k].current, 0) + amount;
  }
}

/* Un slot non débloqué ne garde jamais de ressources : elles retournent au stock libre. */
function releaseLockedWishSlotsV1(state, s) {
  const count = wishSlotCountV1(state);
  (s.data.slots || []).forEach((slot, i) => { if (i >= count) rendreAllocationSlotV1(state, slot); });
  syncWishAllocationTotalsV1(s);
}

function wishTermineV1(s, wishId) {
  const def = (IDLE_NGU_TRACKS.wishes || []).find(x => x.id === wishId);
  return Boolean(def) && Math.max(0, int(s.data.tracks?.[wishId]?.level, 0)) >= Math.max(0, int(def.levels, 0));
}

/* Souhait au niveau maximum : Énergie, Magie et Ressource 3 redeviennent libres (WishesController::updateAllWishes 4874 appelle removeAllResources). Le souhait reste affiché dans son slot. */
function releaseDoneWishSlotsV1(state, s) {
  for (const slot of s.data.slots || []) if (slot?.wish && wishTermineV1(s, slot.wish)) rendreAllocationSlotV1(state, slot);
  syncWishAllocationTotalsV1(s);
}

export function clearWishSlotAllocationsV1(s, resource) {
  for (const slot of s?.data?.slots || []) {
    if (slot?.allocation) slot.allocation[resource] = 0;
  }
}

function wishSlotIndexV1(state, slot) {
  const idx = Number(slot);
  if (!Number.isInteger(idx) || idx < 0 || idx >= IDLE_WISH_MAX_SLOTS_V1) throw new Error("SLOT_SOUHAIT_INVALIDE");
  if (idx >= wishSlotCountV1(state)) throw new Error("SLOT_SOUHAIT_VERROUILLE");
  return idx;
}

/* Place un souhait dans un slot ("" = vider le slot). L'allocation du slot est conservée. */
export function setWishSlotV1(state, slot, wishId) {
  const s = state.systems.wishes;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const idx = wishSlotIndexV1(state, slot);
  const id = String(wishId ?? "");
  if (id) {
    const def = (IDLE_NGU_TRACKS.wishes || []).find(x => x.id === id);
    if (!def) throw new Error("SOUHAIT_INVALIDE");
    if (!idleWishAccessibleV1(state, id)) throw new Error("DIFFICULTE_REQUISE");
    if (Math.max(0, int(s.data.tracks?.[id]?.level, 0)) >= Math.max(0, int(def.levels, 0))) throw new Error("SOUHAIT_TERMINE");
    if (s.data.slots.some((x, i) => i !== idx && x.wish === id)) throw new Error("SOUHAIT_DEJA_DANS_UN_SLOT");
  }
  s.data.slots[idx].wish = id;
  if (idx === 0) s.data.activeTrack = id;
  return { slot: idx, wish: id };
}

/*
 * Allocation d'une ressource sur un slot : même plafond que les NGU
 * (setNguAllocationV1) -- jamais au-delà du cap effectif moins ce qui est
 * alloué ailleurs (autres systèmes, autres slots, réservations externes),
 * ni au-delà de ce que le joueur possède réellement (current + déjà alloué).
 */
export function setWishSlotAllocationV1(state, slot, resource, value, context = {}) {
  const s = state.systems.wishes;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  if (!RESOURCE_KEYS.includes(resource)) throw new Error("RESSOURCE_INVALIDE");
  if (resource === "magic" && !ressourceDecouverteV1(state, "magic")) throw new Error("MAGIC_VERROUILLEE");
  if (resource === "r3" && !state.systems.hacks?.unlocked) throw new Error("R3_VERROUILLEE");
  const idx = wishSlotIndexV1(state, slot);
  const r = state.resources[resource];
  const cap = Math.max(0, idleNguEffectiveResourceStatV1(state, resource, "cap"));
  const entry = s.data.slots[idx];
  const previous = Math.max(0, num(entry.allocation[resource], 0));
  const ownAllocated = s.data.slots.reduce((sum, x) => sum + Math.max(0, num(x.allocation?.[resource], 0)), 0);
  const otherSystems = totalAllocated(state, resource, "wishes") + externalResourceAllocation(context, resource);
  const maxByCapacity = Math.max(0, cap - otherSystems - (ownAllocated - previous));
  const maxByOwned = Math.max(0, previous + num(r.current, 0));
  /* Un souhait terminé ne prend plus rien. */
  const target = entry.wish && wishTermineV1(s, entry.wish) ? 0 : clamp(num(value, 0), 0, Math.min(maxByCapacity, maxByOwned));
  r.current = clamp(num(r.current, 0) - (target - previous), 0, cap);
  entry.allocation[resource] = target;
  syncWishAllocationTotalsV1(s);
  return { slot: idx, resource, allocation: target };
}

/*
 * Filtres de la liste des souhaits (WishesController::filterDifficulty 4859 et filterAffordable 4860). « Abordable » = avec TOUT le plafond d'Énergie, de Magie et de
 * Ressource 3 sur ce seul souhait, la progression atteint 1e-8 par tick (progressPerTickMax 4910). Rend, pour un souhait listé, les seuls champs vrais.
 */
export function wishFiltresInfoV1(state) {
  const s = state.systems.wishes;
  const params = wishSpeedParamsV1(state, s);
  const caps = {};
  for (const k of ["energy", "magic", "r3"]) caps[k] = Math.max(0, idleNguEffectiveResourceStatV1(state, k, "cap"));
  return (def) => {
    const level = Math.max(0, int(s.data.tracks?.[def.id]?.level, 0));
    const accessible = idleWishAccessibleV1(state, def.id);
    return {
      ...(accessible && Number.isFinite(wishSecondsForLevelV1(state, def, level, caps, params)) ? { abordable: true } : {}),
      ...(accessible ? {} : { horsDifficulte: true })
    };
  };
}

/* Vue client des slots : souhait, progression, allocation et durée du niveau en cours. */
export function wishSlotsSnapshotV1(state) {
  const s = state.systems.wishes;
  const defs = IDLE_NGU_TRACKS.wishes || [];
  const count = wishSlotCountV1(state);
  const params = wishSpeedParamsV1(state, s);
  return {
    unlocked: Boolean(s.unlocked),
    slotCount: count,
    sources: wishSlotBreakdownV1(state),
    minSecondsPerLevel: params.wishMinSeconds,
    speedMultiplier: params.speedMultiplier,
    r3Unlocked: Boolean(state.systems.hacks?.unlocked),
    magicUnlocked: Boolean(ressourceDecouverteV1(state, "magic")),
    /* Anti-spoil (règle n°2) : seuls les slots déjà obtenus sont envoyés (jamais les slots à venir ni le maximum). */
    slots: (s.data.slots || []).slice(0, count).map((slot, index) => {
      const def = slot.wish ? defs.find(x => x.id === slot.wish) : null;
      const t = def ? s.data.tracks[def.id] : null;
      const level = Math.max(0, int(t?.level, 0));
      const maxLevel = def ? Math.max(0, int(def.levels, 0)) : 0;
      const done = Boolean(def) && level >= maxLevel;
      const progress = done ? 0 : clamp(num(t?.progress, 0), 0, 1);
      const secs = def && !done ? wishSecondsForLevelV1(state, def, level, slot.allocation, params) : Infinity;
      return {
        index,
        unlocked: index < count,
        wish: slot.wish,
        name: def ? def.name : "",
        effect: def ? def.effect : "",
        level,
        maxLevel,
        done,
        progress,
        allocation: clone(slot.allocation),
        secondsPerLevel: Number.isFinite(secs) ? secs : null,
        secondsRemaining: Number.isFinite(secs) ? secs * (1 - progress) : null
      };
    })
  };
}

export function beardTrackUnlocked(state, trackDef) {
  if (!trackDef) return false;
  const required = Math.max(0, int(trackDef.unlockTroll, 0));
  return int(state.challenge?.completions?.troll, 0) >= required;
}

/*
 * Secondes passées barre pleine pendant une absence (lu dans le jeu : Character::addOfflineProgress, id 2231, audit hors ligne 2026-11-16, E3) : tempsPlein = clamp(secs - ceil((cap - courante) / ressourceParSeconde), 0, secs),
 * mesuré AVANT la production de l'absence. La magie utilise elle aussi la production d'ÉNERGIE par seconde (bug du jeu, repris tel quel). Seules ces secondes font avancer les barbes hors ligne.
 */
export function barbesTempsPleinV1(state, seconds, context = {}) {
  const energie = state.resources?.energy;
  const magie = state.resources?.magic;
  const parSeconde = Math.max(0, idleNguResourceGenerationPerSecond(state, "energy"));
  const tempsPlein = (res, resource) => {
    if (!res) return 0;
    const manque = idleNguRessourceManqueV1(state, resource, context);
    if (manque <= 1e-9) return seconds;
    if (!(parSeconde > 0)) return 0;
    return clamp(seconds - Math.ceil(manque / parSeconde), 0, seconds);
  };
  return { energy: tempsPlein(energie, "energy"), magic: ressourceDecouverteV1(state, "magic") ? tempsPlein(magie, "magic") : 0 };
}

/*
 * Vitesse de base d'une barbe (progression par seconde, formule du wiki « Beards of Power » x 50 ticks) : partagée par advanceBeardTrack et l'info-bulle (beardInfoV1).
 */
function beardBaseRateV1(state, trackDef, sameResourceCount) {
  const resource = trackDef.resource || "energy";
  const diggers = diggerBonuses(state);
  const diggerSpeed = resource === "magic"
    ? Math.max(1, num(diggers.magicBeard, 1))
    : Math.max(1, num(diggers.energyBeard, 1));
  /*
   * Correctif 2026-09-18 ("finir le câblage laissé ouvert" après 5a281bd) :
   * beardSpeedMultiplierFromItems (Beard Comb/Red Lipstick/A Shrunken
   * Voodoo Doll, wiki "Specials" -- idleNguBonuses(), calculé depuis PISTE
   * 2 mais jamais relu, voir son propre commentaire "câblage dans
   * beardBonusMultiplier laissé pour un futur passage"). beardBonusMultiplier()
   * (plus bas dans ce fichier) n'est PAS le bon point d'entrée : ce
   * multiplicateur y représente l'EFFET produit par le niveau de Beard déjà
   * acquis sur d'autres stats (Attack/Drop/Gold/...), jamais la VITESSE à
   * laquelle la Beard active elle-même progresse -- exactement ce que
   * "Beard Speed" boost sur le wiki. Le vrai point de consommation de la
   * vitesse de Beard est baseRate ci-dessous (advanceBeardTrack) : câblé ici.
   */
  const beardSpeedFromItems = Math.max(0, num(idleNguBonusesLectureV1(state).beardSpeedMultiplierFromItems, 1));
  /* Armpit (set) (wiki "Armpit (set)" : "+10% Beard Speed!") -- setRewards.beardSpeedPct. */
  const beardSpeedFromSets = 1 + Math.max(0, num(state.adventure?.setRewards?.beardSpeedPct, 0));

  // V49 starts with NGU's first Beard slot only, therefore the
  // Beards_SameResource divisor is 1 until a later unlock adds more slots.
  /*
   * 2026-09-23 (audit, page Beards of Power) : la formule du wiki est « progress per tick » (50
   * ticks/s) ; baseRate est une vitesse par seconde, donc x50 (la barre de Beard était 50 fois
   * trop lente, alors que le plafond de 50 niveaux/s ci-dessous suppose bien des ticks).
   */
  const baseRate = 50 *
    Math.max(1, idleNguEffectiveResourceStatV1(state, resource, "bars")) *
    Math.sqrt(Math.max(1, idleNguEffectiveResourceStatV1(state, resource, "power"))) *
    diggerSpeed *
    /* Lu dans le jeu (AllBeardsController::energyBeardSpeedFactor / magicBeardSpeedFactor, build 1260, 2026-11-16) : macguffinBonuses[8] (SEXY) pour l'énergie, [9] (SMART) pour la magie. */
    macguffinEffectMultiplierV1(state, resource === "magic" ? "magicBeard" : "energyBeard") *
    beardSpeedFromItems *
    beardSpeedFromSets *
    quirkBonusesV1(idleQuirkNiveauxV1(state)).beardSpeedMultiplier /
    (Math.max(1, num(trackDef.speedDivider, 1e8)) * Math.max(1, sameResourceCount));
  return baseRate;
}

/*
 * Bonus temporaire et permanent d'une barbe (BeardController::updateText / showTooltip, build 1260 : « Math For Nerds » du jeu) : [bonus temporaire, bonus permanent] en FRACTION (0,05 = 5 %).
 * Mêmes formules que beardBonusMultiplier (idle-ngu-bonus.js : (1 + temporaire) x (1 + permanent)) ; le test idle-hacks-barbes-infobulles-v1 compare les deux.
 */
const BARBE_NIVEAU_SOUPLE_V1 = (level, exponent, scalar) => (level <= 1000 ? level : Math.pow(level, exponent) * scalar);
export function beardPartsBonusV1(role, temp, perm) {
  const f = BARBE_NIVEAU_SOUPLE_V1;
  if (role === "attackDefense") return [temp * 0.05, perm * 0.01];
  if (role === "drop") return [f(temp, 0.3, 125.9) * 0.0005, f(perm, 0.33, 102.4) * 0.0005];
  if (role === "number") return [f(temp, 0.5, 31.7) * 0.01, f(perm, 0.5, 31.7) * 0.001];
  if (role === "ngu") return [f(temp, 0.3, 125.9) * 0.0001, f(perm, 0.3, 125.9) * 0.0002];
  if (role === "wandoos") return [f(temp, 0.5, 31.7) * 0.001, f(perm, 0.5, 31.7) * 0.002];
  if (role === "adventure") return [f(temp, 0.3, 125.9) * 0.001, f(perm, 0.5, 31.7) * 0.0005];
  if (role === "gold") return [f(temp, 0.5, 31.7) * 0.002, f(perm, 0.5, 31.7) * 0.005];
  return [0, 0];
}

/*
 * Info-bulle d'une barbe : actif / inactif, bonus temporaire et permanent, temps avant le niveau suivant (même vitesse que advanceBeardTrack, une barbe n'avance que si sa ressource est pleine),
 * et ce que la barbe gagnerait au Rebirth si elle est active (AllBeardsController::addedTrimmings : min(niveau, floor(racine(niveau) x facteur de temps)), facteur de temps lu dans
 * AllBeardsController::timeFactor : 0 sous 3600 s, puis secondes / 10800 x 24 / (24 - niveau du perk Five O'Clock Shadow), plafonné à 8). Pourcentages en nombres (5 = 5 %).
 */
export function beardInfoV1(state, trackDef, track, runSeconds, context = {}) {
  const temp = Math.max(0, int(track?.tempLevel, 0));
  const perm = Math.max(0, int(track?.permanentLevel, 0));
  const ids = beardActiveIdsV1(state);
  const actif = ids.includes(trackDef.id);
  const resource = trackDef.resource || "energy";
  const tracks = IDLE_NGU_TRACKS.beards || [];
  const memeRessource = ids.filter(id => (tracks.find(x => x.id === id)?.resource || "energy") === resource).length + (actif ? 0 : 1);
  const same = Math.max(1, memeRessource * (state.adventure?.completedSets?.beardverse ? 0.9 : 1));
  const aTick = beardBaseRateV1(state, trackDef, same) / 50;
  const secondsPerLevel = aTick > 0 ? Math.max(1, Math.ceil((temp + 1) / aTick - 1e-9)) / 50 : null;
  const shadow = Math.max(0, num(perkBonusesV1(idlePerkNiveauxV1(state)).beardTrimSpeedLevel, 0));
  const t = Math.max(0, num(runSeconds, 0));
  const facteur = t < 3600 ? 0 : clamp((t / 10800 * 24) / (24 - clamp(int(shadow, 0), 0, 12)), 0, 8);
  const gagne = Math.min(temp, Math.floor(Math.sqrt(temp) * facteur));
  const role = trackDef.beardRole;
  const pct = (v) => Math.round(v * 1e8) / 1e6;
  const [tb] = beardPartsBonusV1(role, temp, perm);
  const [, pb0] = beardPartsBonusV1(role, temp, perm);
  const [, pb1] = beardPartsBonusV1(role, temp, perm + gagne);
  return { actif, ressource: resource, pleine: idleNguRessourcePleineV1(state, resource, context), progression: clamp(num(track?.progress, 0), 0, 1), bonusTemp: pct(tb), bonusPerm: pct(pb0), secondsPerLevel, gagneAuRebirth: gagne, permAvant: pct(pb0), permApres: pct(pb1) };
}

function advanceBeardTrack(state, system, trackDef, track, seconds, sameResourceCount = 1, horsLigne = false, plafondNiveaux = Infinity, context = {}) {
  if (!system.active || !beardTrackUnlocked(state, trackDef) || seconds <= 0) return;

  const resource = trackDef.resource || "energy";
  /* Lu dans le jeu (AllBeardsController::beardProgressPerTick, build 1260, 2026-11-15) : une barbe n'avance que si la ressource est PLEINE (curEnergy / curMagic >= cap total). Hors ligne : seulement les secondes passées barre pleine (`seconds`). */
  if (!horsLigne && !idleNguRessourcePleineV1(state, resource, context)) return;
  const baseRate = beardBaseRateV1(state, trackDef, sameResourceCount);

  if (baseRate <= 0) return;

  /*
   * Lu dans le jeu (build 1260, 2026-11-15 : AllBeardsController, barbes) : la barre gagne `p` par tick, au plus un niveau par tick (50 par seconde), et repart de 0 sans report. Le niveau n coûte n unités de travail,
   * la barre fournit a = baseRate / 50 par tick : un niveau dure ceil(n / a) ticks (niveauxEnTicksV1, idle-tick-v1.js, même calcul que NGU). `track.progress` est la FRACTION du niveau en cours (conservée si la vitesse change).
   */
  let level = Math.max(0, int(track.tempLevel, 0));
  const progress0 = clamp(track.progress, 0, 0.999999999);
  const aTick = baseRate / 50;
  const ticksDe = (n) => Math.max(1, Math.ceil((n + 1) / aTick - 1e-9));   /* durée du niveau n en ticks */
  const res = niveauxEnTicksV1(level, progress0 * ticksDe(level), Math.max(0, num(seconds, 0)) * 50, aTick);
  level += Math.min(res.gained, plafondNiveaux);   /* garde-fou du jeu hors ligne : au plus max(tempsPlein) x 50 x 1,01 niveaux */
  let progress = clamp(res.P / ticksDe(level), 0, 0.999999999);   /* fraction du niveau en cours (en ticks) */

  const startingLevel = Math.max(0, int(track.tempLevel, 0));
  if (level > startingLevel) {
    const remaining = challengeHundredLevelsRemaining(state);
    if (level - startingLevel > remaining) {
      level = startingLevel + remaining;
      progress = 0;
    }
    challengeHundredLevelsConsume(state, level - startingLevel);
  }

  track.tempLevel = level;
  track.progress = progress;
}

/*
 * Wiki NGU (page "Hacks", section "Important Math") : "A Hack's time[1] to
 * level up" = BaseSpeedDivider × 1.0078^level × (level+1) / (R3 alloué ×
 * R3 power), en ticks à 50/s. Contrairement aux Beards, pas de palier
 * "fill" à 50 niveaux/s : la courbe ralentit en continu (facteur
 * géométrique 1.0078^level), donc chaque niveau suivant coûte strictement
 * plus de temps que le précédent — une boucle par niveau reste bornée
 * (plafonnée ici par sécurité, jamais atteinte en pratique vu la vitesse
 * de croissance des BaseSpeedDivider, de 1e8 à 1e13).
 *
 * Correctif 2026-09-18 : hackSpeedMultiplier (idleNguBonuses(), souhaits
 * "Hack Speed" du catalogue + tiers 8-10 de l'Infinity Cube) était calculé
 * mais jamais relu ici (voir le commentaire à sa déclaration) -- acheter le
 * souhait "I wish the Greasy Nerd took a shower" ou monter le cube au tier
 * 8+ n'accélérait donc jamais réellement les Hacks. Appliqué au débit
 * (throughput), comme wishSpeedMultiplier l'est déjà sur le temps requis
 * pour les Wishes ci-dessous (même sens : plus le multiplicateur est haut,
 * plus vite le niveau avance).
 */
/* Page Hacks : niveau maximal de chaque Hack (au-delà, la barre repart sans augmenter le bonus). */
export const HACK_HARD_CAP_V1 = Object.freeze({ attackDefense: 7720, adventureStats: 7632, timeMachineSpeed: 7544, dropChance: 7544, augmentSpeed: 7456, energyNguSpeed: 7340, magicNguSpeed: 7340, bloodGain: 7252, qpGain: 7164, daycare: 7048, exp: 6960, number: 6873, pp: 6757, hackHack: 6757, wish: 6262 });

/*
 * Info-bulle d'un hack (HacksController::showTooltip, build 1260) : « Current Effect », « Next Level », « Time Until Next Level », « This Hack has reached N milestone(s) »,
 * « Next Milestone reached in N levels », « Milestone Bonus ». Même formule que hackFxV1 (idle-ngu-bonus.js : effet = (1 + effet par niveau x niveau) x bonus de jalon ^ jalons ;
 * Normal : aucun effet ; niveaux par jalon réduits par les quirks, les atouts et les souhaits 76 à 78) : hackReductionsInfoV1 en reprend la lecture, à garder identique.
 * Retourne des nombres (pourcentages, secondes) ; le client ne refait aucun calcul.
 */
export function hackReductionsInfoV1(state) {
  const reduction = quirkBonusesV1(idleQuirkNiveauxV1(state)).hackMilestoneReduction || {};
  const perkReduction = Object.assign({}, perkBonusesV1(idlePerkNiveauxV1(state)).hackMilestoneReduction || {});
  perkReduction.qpGain = (perkReduction.qpGain || 0) + wishLevelV1(state, 76);
  perkReduction.number = (perkReduction.number || 0) + wishLevelV1(state, 77);
  perkReduction.hackHack = (perkReduction.hackHack || 0) + wishLevelV1(state, 78);
  return { reduction, perkReduction };
}
function hackNiveauxParJalonV1(trackDef, reductions) {
  return Math.max(1, num(trackDef.levelsPerMilestone, 1) - Math.max(0, num(reductions.reduction[trackDef.id], 0)) - Math.max(0, num(reductions.perkReduction[trackDef.id], 0)));
}
/* Resource 3 d'un hack x Puissance x vitesse des Hacks (page Hacks, « Important Math »). */
function hackDebitV1(state, track) {
  const hackSpeedMultiplier = Math.max(1e-12, num(idleNguBonusesLectureV1(state).hackSpeedMultiplier, 1));
  return Math.max(0, num(track?.r3, 0)) * Math.max(1, idleNguEffectiveResourceStatV1(state, "r3", "power")) * hackSpeedMultiplier;
}
export function hackInfoV1(state, trackDef, track, reductions) {
  const level = Math.max(0, int(track?.level, 0));
  const normal = state.difficulty === "normal";
  const par = hackNiveauxParJalonV1(trackDef, reductions);
  const effet = (n) => normal ? 1 : (1 + (num(trackDef.effectPerLevelPct, 0) * n) / 100) * Math.pow(num(trackDef.milestoneBonusPct, 100) / 100, Math.floor(n / par));
  const hardCap = HACK_HARD_CAP_V1[trackDef.id] || Infinity;
  const throughput = hackDebitV1(state, track);
  let secondsPerLevel = null;
  if (throughput > 0 && level < hardCap) {
    const sec = dureeNiveauEnTicksV1(Math.max(1, num(trackDef.speedDivider, 1e8)) * Math.pow(1.0078, level) * (level + 1) / 50 / throughput);
    if (Number.isFinite(sec) && sec > 0) secondsPerLevel = sec;
  }
  const round = (v) => Math.round(v * 1e6) / 1e6;
  return {
    effetActuel: round(effet(level) * 100),
    ...(level < hardCap ? { effetSuivant: round(effet(level + 1) * 100) } : {}),
    jalons: Math.floor(level / par),
    niveauxAvantJalon: par - (level % par),
    bonusJalon: round(num(trackDef.milestoneBonusPct, 100)),
    ...(hackCibleAtteinteV1(track) ? { cibleAtteinte: true } : {}),
    secondsPerLevel
  };
}

function advanceHackTrack(state, system, trackDef, track, seconds) {
  if (!system.unlocked || seconds <= 0) return;
  const hackSpeedMultiplier = Math.max(1e-12, num(idleNguBonusesLectureV1(state).hackSpeedMultiplier, 1));
  /*
   * Page Hacks, « Important Math » : temps = BaseSpeedDivider x 1.0078^level x (level+1) / (R3_allocated x R3_power x
   * HackSpeedBonus). Les Bars de Resource 3 n'y figurent pas (page Resource 3 : « Bars : Increases the rate at which
   * you generate Resource 3 until you hit your cap », « The output of each task is (points invested * Power) ») :
   * seconde passe 2026-09-24, elles multipliaient à tort la vitesse des Hacks.
   */
  const throughput = Math.max(0, num(track.r3, 0)) * Math.max(1,idleNguEffectiveResourceStatV1(state, "r3", "power")) * hackSpeedMultiplier;
  if (throughput <= 0) return;

  let level = Math.max(0, int(track.level, 0));
  let progress = clamp(num(track.progress, 0), 0, 0.999999999);
  let remaining = Math.max(0, num(seconds, 0));
  const divider = Math.max(1, num(trackDef.speedDivider, 1e8));

  const hardCap = HACK_HARD_CAP_V1[trackDef.id] || Infinity;
  let iterations = 0;
  while (remaining > 1e-9 && iterations < 100000 && level < hardCap) {
    iterations++;
    const ticksNeeded = divider * Math.pow(1.0078, level) * (level + 1);
    const secondsNeeded = dureeNiveauEnTicksV1(ticksNeeded / 50 / throughput);   /* règle « Ticks » du wiki : un niveau par tick au plus (50 par seconde) */
    if (!Number.isFinite(secondsNeeded) || secondsNeeded <= 0) break;
    const remainingForLevel = (1 - progress) * secondsNeeded;
    if (remaining + 1e-12 < remainingForLevel) {
      progress += remaining / secondsNeeded;
      remaining = 0;
    } else {
      remaining -= remainingForLevel;
      level += 1;
      progress = 0;
    }
  }

  track.level = Math.min(level, hardCap);
  track.progress = level >= hardCap ? 0 : progress;
}

/*
 * Wiki NGU (page "Wishes", section "Important Math") : "(EngPower x
 * EngAllocated x MagPower x MagAllocated x Res3Power x Res3Allocated)^0.17
 * / (SpeedDivider x (level+1))" — lu comme une VITESSE (le wiki précise
 * "doubling any single resource only increases wish speed by about
 * ~12.5%", cohérent avec 2^0.17 ≈ 1.125), donc le temps par niveau est
 * l'inverse : SpeedDivider x (level+1) / numérateur^0.17, plafonné en bas
 * à WISH_MIN_LEVEL_SECONDS (4h, cap dur du wiki — plus de ressources ne
 * réduit jamais sous ce plancher). "EngAllocated"/"MagAllocated"/
 * "Res3Allocated" correspondent à system.allocation[energy|magic|r3], déjà
 * modélisées ainsi pour toutes les autres pistes de ce fichier — la
 * ressource doit être allouée sur LES TROIS pour progresser ("you must
 * allocate some of all 3 resources to it"). Les souhaits "+X% Wish Speed"
 * (voir idle-wishes-v1.js, wishSpeedPct) accélèrent ce taux multiplicativement,
 * comme leur texte l'indique — appliqués APRÈS le plancher de 4h pour
 * rester fidèles au wiki ("hard cap... putting more resources into it will
 * not speed up the process", qui ne mentionne aucune exception pour les
 * boosts de vitesse eux-mêmes).
 *
 * Correctif 2026-09-18 : les tiers 8-10 de l'Infinity Cube ("Wish Speed",
 * IDLE_ADVENTURE_CUBE_TIERS_V1.wishSpeedPct, idle-adventure-v47.js)
 * n'étaient mergés nulle part -- calculé ici en plus du wishSpeedMultiplier
 * des Wishes, toujours SANS passer par idleNguBonuses() (design déjà en
 * place : cette boucle par niveau ne doit pas dépendre de tout
 * idleNguBonuses(), voir commentaire de sa propre déclaration) -- même
 * formule que idleNguBonuses().wishSpeedMultiplier, dupliquée volontairement
 * à petite échelle plutôt que centralisée, pour les mêmes raisons de coût.
 */
/*
 * Paramètres communs à tous les slots (2026-09-23, slots de souhaits) :
 * multiplicateur de vitesse partagé et temps minimum par niveau. Calculés
 * une fois par tick puis appliqués à chaque slot avec SA propre allocation.
 */
function wishSpeedParamsV1(state, system, horsLigne = false) {
  const cubeWishSpeedPct = Math.max(0, num(idleAdventureCubeTierV1(state.adventure?.cube).wishSpeedPct, 0));
    const perkWish = perkBonusesV1(idlePerkNiveauxV1(state));
  /* Lu dans le jeu (WishesController::minimumWishTime, méthode 4908, 2026-11-20) : 14 400 s moins les réductions, sans plancher ; le plancher de 3 600 s était une constante SOREAL, retirée. */
  const wishMinSeconds = Math.max(1, WISH_MIN_LEVEL_SECONDS - perkWish.wishMinTimeReductionSeconds - quirkBonusesV1(idleQuirkNiveauxV1(state)).wishMinTimeReductionSeconds);
  const speedMultiplier = Math.max(1e-12, wishBonusesV1(system.data.tracks).wishSpeedMultiplier * perkWish.wishSpeedMultiplier * (state.selloutShop?.purchases?.fasterWishes ? 1.25 : 1) * (1 + cubeWishSpeedPct / 100 + Math.max(0, num(gearSpecialsV1(state)?.wishSpeedPct, 0)) / 100) /* equipement + cube additifs (lu dans le jeu) */ * setFacteurNguV1(state, "wishSpeedPct") * hackFxV1(state).wish
    * idleCardsMultiplierV1(state, "wishes") /* Cards WISHES */);
  return { wishMinSeconds, speedMultiplier, horsLigne: Boolean(horsLigne) };
}

/*
 * Durée (s) d'un niveau `level` -> `level + 1` avec l'allocation d'UN slot.
 * Infinity si l'une des trois ressources n'est pas allouée ou si le calcul
 * déborde. Le bug de virgule flottante décrit par le wiki (progression
 * bloquée à 50 % au-delà de ~7 j 17 h) n'est volontairement PAS reproduit.
 */
function wishSecondsForLevelV1(state, trackDef, level, allocation, params) {
  const engAlloc = Math.max(0, num(allocation?.energy, 0));
  const magAlloc = Math.max(0, num(allocation?.magic, 0));
  const r3Alloc = Math.max(0, num(allocation?.r3, 0));
  if (engAlloc <= 0 || magAlloc <= 0 || r3Alloc <= 0) return Infinity;
  /*
   * Page Wishes : « (Eng_Power x Eng_allocated x Mag_Power x Mag_allocated x Res3_Power x Res3_allocated)^0.17 ».
   * Seconde passe 2026-09-24 : la Puissance est celle du jeu (achats EXP + perks + quirks + souhaits + équipement +
   * potions...), pas la seule Puissance achetée : les Hacks, les Augments et les NGU lisaient déjà la Puissance effective.
   */
  const engPower = Math.max(1, idleNguEffectiveResourceStatV1(state, "energy", "power"));
  const magPower = Math.max(1, idleNguEffectiveResourceStatV1(state, "magic", "power"));
  const r3Power = Math.max(1, idleNguEffectiveResourceStatV1(state, "r3", "power"));
  let numerator = engPower * engAlloc * magPower * magAlloc * r3Power * r3Alloc;
  /*
   * lu dans le jeu, build 1260, 2026-11-17 : Character::wishOfflineProgress divise la progression par potionModifier^0,17 (WishesController::energyBias / magicBias / res3Bias)
   * pour chaque potion MINUTÉE active (énergie, magie, ressource 3) : le rattrapage d'une absence n'a pas l'effet des potions (la bêta, potion 2, reste).
   */
  if (params.horsLigne) numerator /= idleSelloutPotionMinuteeV1(state, "energyPower") * idleSelloutPotionMinuteeV1(state, "magicPower") * idleSelloutPotionMinuteeV1(state, "r3Power");
  const divider = Math.max(1, num(trackDef.speedDivider, 1e15));
  /* Lu dans le jeu (WishesController::rawProgressPerTick / timeToLevel, build 1260, 2026-11-15) : la progression est PAR TICK ; le temps d'un niveau en secondes est 1 / progression / 50 (le diviseur du catalogue est celui du jeu, en ticks). */
  const rawSeconds = (divider * (level + 1)) / Math.pow(numerator, 0.17) / params.speedMultiplier / 50;
  /* Lu dans le jeu (build 1260, 2026-11-17 : WishesController::progressPerTick) : sous 1e-8 de progression par tick (soit plus de 2 000 000 s par niveau) le souhait ne bouge plus (« INFINITY TIME »). */
  if (rawSeconds > 1 / (1e-8 * 50)) return Infinity;
  /* Durée quantifiée sur les ticks (lu dans le jeu : une barre repart de 0 à chaque niveau, au plus un niveau par tick). */
  return Number.isFinite(rawSeconds) ? dureeNiveauEnTicksV1(Math.max(params.wishMinSeconds, rawSeconds)) : Infinity;
}

function advanceWishTrack(state, system, trackDef, track, seconds, allocation = system.allocation, params = wishSpeedParamsV1(state, system)) {
  if (!system.unlocked || seconds <= 0) return;
  if (Math.max(0, int(track.level, 0)) >= Math.max(0, int(trackDef.levels, 0))) return;
  if (!Number.isFinite(wishSecondsForLevelV1(state, trackDef, Math.max(0, int(track.level, 0)), allocation, params))) return;

  let level = Math.max(0, int(track.level, 0));
  let progress = clamp(num(track.progress, 0), 0, 0.999999999);
  let remaining = Math.max(0, num(seconds, 0));
  const maxLevel = Math.max(0, int(trackDef.levels, 0));

  let iterations = 0;
  while (remaining > 1e-9 && level < maxLevel && iterations < 100000) {
    iterations++;
    const secondsNeeded = wishSecondsForLevelV1(state, trackDef, level, allocation, params);
    if (!Number.isFinite(secondsNeeded) || secondsNeeded <= 0) break;
    const remainingForLevel = (1 - progress) * secondsNeeded;
    if (remaining + 1e-12 < remainingForLevel) {
      progress += remaining / secondsNeeded;
      remaining = 0;
    } else {
      remaining -= remainingForLevel;
      level += 1;
      progress = 0;
      /* Norman (2026-11-05) : le bonus d'un souhait de vitesse joue DÈS le niveau gagné (le jeu d'origine recalcule à chaque tick), pas à la synchro suivante : résultat indépendant du découpage du temps. */
      track.level = level;
      params = wishSpeedParamsV1(state, system, params.horsLigne);
    }
  }

  track.level = level;
  track.progress = level >= maxLevel ? 0 : progress;
}

/*
 * Advanced Training (Norman, 2026-10-02 : « l'interface n'est pas bonne du tout, ce sont des barres qui avancent » -- dans le jeu d'origine chaque
 * compétence a son niveau, son énergie allouée, son Target et ses boutons + / −). Chaque compétence progresse donc avec SA propre énergie
 * (data.tracks[id].energy) ; allocation.energy en est la somme. Ancien contrat (une seule piste active, allocation unique) conservé tant qu'aucune
 * énergie n'est posée par compétence : l'allocation unique va alors à la piste active.
 * Formules inchangées (wiki Advanced Training : 10 000 s / 20 000 s pour le niveau 1, racine carrée de la puissance, 50 niveaux/s).
 */
function atTrackEnergyV1(s, trackId) {
  return Math.max(0, num(s.data?.tracks?.[trackId]?.energy, 0));
}

function atEnergyTotalV1(s) {
  return Object.values(s.data?.tracks || {}).reduce((sum, x) => sum + Math.max(0, num(x?.energy, 0)), 0);
}

/*
 * Avance d'une compétence en TEMPS (Norman, 2026-11-05 : « exactement comme NGU Idle », règle du wiki « Ticks » : un niveau par tick, 50 par seconde au plus) : le résultat ne dépend PAS de la façon dont le temps est découpé en appels.
 * Un niveau L coûte L + 1 unités de travail, donc dure max(1/50 s, (L + 1) / taux). Tant que (L + 1) / taux <= 1/50 s (plateau), la barre gagne exactement 50 niveaux par seconde (fraction conservée) ; au-delà, coût linéaire normal.
 * Même fonction miroir côté écran (atAvancerIdleV1_, augmentations-page-v1.js) ; test : idle-entrainement-avance-projection-moteur-v1.
 */
export function atAvancerTempsV1(level, p, seconds, rate) {
  /* Lu dans le jeu (build 1260, 2026-11-15 : OffenseTraining::updateOffenseTraining, Training) : un niveau dure ceil((L + 1) / a) ticks, a = travail par tick = taux / 50 ; au plus un niveau par tick ; la barre repart de 0 sans report. */
  const L = Math.max(0, Math.floor(level));
  const aTick = Math.max(0, Number(rate)) / 50;
  const frac = Math.max(0, Math.min(0.999999999, p));
  if (!(aTick > 0)) return { gained: 0, p: frac };
  const ticksDe = (n) => Math.max(1, Math.ceil((n + 1) / aTick - 1e-9));
  const res = niveauxEnTicksV1(L, frac * ticksDe(L), Math.max(0, seconds) * 50, aTick);
  return { gained: res.gained, p: Math.max(0, Math.min(0.999999999, res.P / ticksDe(L + res.gained))) };
}

function advanceAdvancedTrainingV1(state, s, tracks, seconds, horsLigne = false) {
  const wandoosOk = Boolean(state.systems.wandoos?.unlocked);
  const wandoosTrack = id => id === "wandoosEnergy" || id === "wandoosMagic";
  if (wishLevelBrutV1(state, 190) >= 1) {
    for (const other of tracks) {
      if (wandoosTrack(other.id) && !wandoosOk) continue;
      const ot = s.data.tracks[other.id];
      if (!ot) continue;
      ot.progress = Math.max(0, num(ot.progress, 0)) + 50 * seconds;
      let gainedFree = Math.floor(ot.progress);
      const roomFree = challengeHundredLevelsRemaining(state);
      if (gainedFree > roomFree) { gainedFree = roomFree; ot.progress = 0; }
      else ot.progress -= gainedFree;
      if (gainedFree > 0) {
        ot.tempLevel = Math.max(0, Math.floor(num(ot.tempLevel, 0))) + gainedFree;
        challengeHundredLevelsConsume(state, gainedFree);
      }
    }
  } else {
    const perTrack = atEnergyTotalV1(s) > 0;
    const legacyActive = s.data.activeTrack || tracks[0].id;
    const sqrtPower = Math.sqrt(Math.max(1, idleNguEffectiveResourceStatV1(state, "energy", "power")));
    const gearAtSpeed = gearPctV1(gearSpecialsV1(state), "advancedTrainingPct");
    for (const trackDef of tracks) {
      const t = s.data.tracks[trackDef.id];
      if (!t) continue;
      const own = atTrackEnergyV1(s, trackDef.id);
      const alloc = own > 0 ? own : (!perTrack && trackDef.id === legacyActive ? Math.max(0, num(s.allocation.energy, 0)) : 0);
      if (alloc <= 0) continue;
      const baseSeconds = wandoosTrack(trackDef.id) ? 20000 : 10000;
      const rate = (alloc * sqrtPower * gearAtSpeed) / (baseSeconds * 1000); // unités de travail par seconde
      const level = Math.max(0, Math.floor(num(t.tempLevel, 0)));
      const step = atAvancerTempsV1(level, Math.max(0, num(t.progress, 0)), seconds, rate);
      let gained = step.gained;
      /* Hors ligne (Character::advancedTrainingOfflineProgress, id 2246, audit 2026-11-16, E5) : niveaux = min(gain, cible - niveau) quand une cible est posée ; la barre est alors à 0. */
      let cappedByTarget = false;
      const cibleHL = Math.floor(num(t.target, 0));
      if (horsLigne && cibleHL > 0 && gained > Math.max(0, cibleHL - level)) { gained = Math.max(0, cibleHL - level); cappedByTarget = true; }
      const roomAt = challengeHundredLevelsRemaining(state);
      const cappedByPool = gained > roomAt;
      if (cappedByPool) gained = roomAt;
      challengeHundredLevelsConsume(state, gained);
      t.tempLevel = level + gained;
      t.progress = (cappedByPool || cappedByTarget) ? 0 : step.p;
    }
  }
  s.tempLevel = Object.values(s.data.tracks).reduce((sum, x) => sum + x.tempLevel, 0);
  atApplyTargetsV1(state);
}

/* Champ « Target » (niveau à atteindre, 0 = aucun ; même règle que la Time Machine) : à l'atteinte, l'énergie de la compétence est retirée. */
export const IDLE_AT_ORDRE_V1 = Object.freeze(["toughness", "power", "block", "wandoosEnergy", "wandoosMagic"]);

/* Cible -1 (Norman, 2026-11-06) : « ignorée » par Faire suivre l'énergie (jamais une destination) ; toute valeur négative devient -1, 0 = aucune cible. */
function atTargetIgnoreV1(t) {
  return Math.floor(num(t?.target, 0)) < 0;
}

function atTargetAtteintV1(t) {
  const target = Math.max(0, Math.floor(num(t?.target, 0)));
  return target > 0 && Math.floor(num(t.tempLevel, 0)) >= target;
}

/*
 * « Advance Energy » (Norman, 2026-10-02 : « permet de faire avancer automatiquement l'énergie vers la ligne suivante ») : quand une compétence atteint
 * son Target, son énergie passe à la compétence suivante de la liste (dans l'ordre de l'écran) qui est débloquée et n'a pas atteint son propre Target ;
 * sans suivante, elle est simplement rendue. Désactivé : l'énergie est rendue, comme avant.
 */
export function atApplyTargetsV1(state) {
  const s = state.systems.advancedTraining;
  if (!s?.data?.tracks) return;
  const pistes = s.data.tracks;
  const wandoosOk = Boolean(state.systems.wandoos?.unlocked);
  IDLE_AT_ORDRE_V1.forEach((id, index) => {
    const t = pistes[id];
    /* Cible -1 + « Faire suivre l'énergie » (Norman, 2026-11-07 : « quand une cible est à -1 elle doit juste faire passer à la ligne suivante l'énergie ») : une ligne à -1 n'est jamais une destination ET fait passer tout de suite son énergie à la ligne suivante, comme une ligne qui a atteint sa cible ; sans suivante, l'énergie est rendue. Sans « Faire suivre l'énergie », -1 ne change rien. */
    if (!t || !(atTargetAtteintV1(t) || (s.data.advanceEnergy && atTargetIgnoreV1(t))) || atTrackEnergyV1(s, id) <= 0) return;
    /* Lu dans le jeu (AllAdvancedTraining::advanceEnergy, build 1260, 2026-11-17) : le parcours est CIRCULAIRE (après la dernière compétence, retour à la première). */
    const suivante = s.data.advanceEnergy
      ? [...IDLE_AT_ORDRE_V1.slice(index + 1), ...IDLE_AT_ORDRE_V1.slice(0, index)].find(n => pistes[n] && (wandoosOk || !(n === "wandoosEnergy" || n === "wandoosMagic")) && !atTargetIgnoreV1(pistes[n]) && !atTargetAtteintV1(pistes[n]))
      : "";
    if (suivante) {
      pistes[suivante].energy = atTrackEnergyV1(s, suivante) + atTrackEnergyV1(s, id);
      t.energy = 0;
    } else {
      atSetTrackEnergyV1(state, id, 0, {});
    }
  });
}

/* Pose l'énergie d'UNE compétence (mêmes plafonds qu'une allocation ordinaire) ; allocation.energy reste la somme des compétences. */
export function atSetTrackEnergyV1(state, trackId, value, context = {}) {
  const s = state.systems.advancedTraining;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const t = s.data?.tracks?.[trackId];
  if (!t) throw new Error("PISTE_INCONNUE");
  if ((trackId === "wandoosEnergy" || trackId === "wandoosMagic") && !state.systems.wandoos?.unlocked) throw new Error("PISTE_VERROUILLEE");
  /* Ancien contrat : une allocation unique non répartie est d'abord rattachée à la piste active, jamais comptée deux fois. */
  if (atEnergyTotalV1(s) <= 0 && Math.max(0, num(s.allocation.energy, 0)) > 0) {
    const actif = s.data.tracks[s.data.activeTrack || ""];
    if (actif) actif.energy = Math.max(0, num(s.allocation.energy, 0));
  }
  const others = atEnergyTotalV1(s) - Math.max(0, num(t.energy, 0));
  setAllocation(state, "advancedTraining", "energy", others + Math.max(0, num(value, 0)), context);
  t.energy = Math.max(0, num(s.allocation.energy, 0) - others);
  s.allocation.energy = atEnergyTotalV1(s);
}

/*
 * Resource 3 d'UN hack (lu dans le jeu : chaque Hack a sa res3, HacksController::addR3 3189 ; updateAllHacks 3194 fait avancer TOUS ceux qui en ont). Mêmes plafonds qu'une allocation ordinaire ;
 * `allocation.r3` du système reste le total (somme des hacks).
 */
export function hackSetTrackR3V1(state, trackId, value, context = {}) {
  const s = state.systems.hacks;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  const t = s.data?.tracks?.[trackId];
  if (!t) throw new Error("PISTE_INCONNUE");
  hackAbsorberAllocationV1(s);
  const autres = hackR3TotalV1(s) - Math.max(0, num(t.r3, 0));
  if (hackCibleAtteinteV1(t)) value = Math.min(num(value, 0), Math.max(0, num(t.r3, 0)));
  setAllocation(state, "hacks", "r3", autres + Math.max(0, num(value, 0)), context);
  t.r3 = Math.max(0, num(s.allocation.r3, 0) - autres);
  s.allocation.r3 = hackR3TotalV1(s);
}

/* Actions des hacks : « allocateHack » (valeur absolue pour UN hack), « allocate » hacks/r3 de la barre d'outils (valeur = nouveau total), cible, prochain jalon et avance automatique ; rend vrai si l'action est de ce genre. */
export function hackActionV1(state, action, payload, context = {}) {
  if (action === "allocateHack") { hackSetTrackR3V1(state, String(payload.track || ""), num(payload.value, 0), context); return true; }
  if (action === "allocate" && String(payload.system || "") === "hacks" && String(payload.resource || "") === "r3") { hackAllocateTotalV1(state, num(payload.value, 0), context); return true; }
  if (action === "setHackTarget" || action === "setHackNextMilestone" || action === "setHackAdvance") {
    const s = state.systems.hacks;
    if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
    if (action === "setHackAdvance") {
      if (payload.enabled === false) s.data.autoAdvance = false;
      else delete s.data.autoAdvance;
      return true;
    }
    const id = String(payload.track || "");
    const def = (IDLE_NGU_TRACKS.hacks || []).find(x => x.id === id);
    const t = def ? s.data.tracks[id] : null;
    if (!t) throw new Error("PISTE_INCONNUE");
    if (action === "setHackNextMilestone") t.target = hackProchaineCibleV1(state, def, t);
    else {
      /* HackUIController::parseInput 3161 : saisie illisible = 0, au moins -1, au plus le niveau maximum du hack. */
      const v = Math.trunc(num(payload.value, 0));
      t.target = clamp(v, -1, HACK_HARD_CAP_V1[id] || v);
    }
    return true;
  }
  return false;
}

/* HacksController::hitTarget 3195. */
export function hackCibleAtteinteV1(t) {
  const cible = Math.trunc(num(t?.target, 0));
  if (cible === -1) return true;
  return cible !== 0 && Math.max(0, int(t.level, 0)) >= cible;
}

/* HacksController::nextMilestoneTarget 3205 : jalon suivant le niveau, ou le jalon suivant la cible déjà posée ; 0 au-delà du niveau maximum. */
export function hackProchaineCibleV1(state, def, t) {
  const level = Math.max(0, int(t.level, 0));
  const cap = HACK_HARD_CAP_V1[def.id] || Infinity;
  if (level >= cap) return 0;
  const par = hackNiveauxParJalonV1(def, hackReductionsInfoV1(state));
  const cible = Math.trunc(num(t.target, 0));
  if (cible < level) return level + par - (level % par);
  const suivante = (Math.floor(cible / par) + 1) * par;
  return suivante > cap ? 0 : suivante;
}

/*
 * HacksController::autoAdvance 3196 : la case décochée rend la Resource 3 du hack ; cochée, elle passe au hack suivant (en boucle) jusqu'au premier dont la cible
 * n'est pas atteinte ; tous atteints : elle redevient libre.
 */
function hackAvancerRessourceV1(state, s, defs, index) {
  let th = s.data.tracks[defs[index].id];
  const rendre = () => {
    const montant = Math.max(0, num(th.r3, 0));
    th.r3 = 0;
    if (state.resources.r3) state.resources.r3.current = num(state.resources.r3.current, 0) + montant;
    s.allocation.r3 = hackR3TotalV1(s);
  };
  if (s.data.autoAdvance === false) { rendre(); return; }
  for (let tour = 1; tour <= defs.length; tour++) {
    const montant = Math.max(0, num(th.r3, 0));
    th.r3 = 0;
    th = s.data.tracks[defs[(index + tour) % defs.length].id];
    th.r3 = Math.max(0, num(th.r3, 0)) + montant;
    if (!hackCibleAtteinteV1(th)) return;
  }
  rendre();
}

/* Secondes avant la montée de niveau qui fera constater la cible atteinte (au plus `limite` ; null : pas dans ce délai ou aucune cible). */
function hackSecondesAvantCibleV1(state, def, t, limite) {
  const cible = Math.trunc(num(t.target, 0));
  if (!cible) return null;
  let level = Math.max(0, int(t.level, 0));
  const throughput = hackDebitV1(state, t);
  if (throughput <= 0) return null;
  const montees = cible === -1 || level >= cible ? 1 : cible - level;
  let progress = clamp(num(t.progress, 0), 0, 0.999999999);
  let total = 0;
  for (let i = 0; i < montees && i < 100000; i++) {
    total += (1 - progress) * dureeNiveauEnTicksV1(Math.max(1, num(def.speedDivider, 1e8)) * Math.pow(1.0078, level) * (level + 1) / 50 / throughput);
    if (!(total <= limite)) return null;
    progress = 0;
    level += 1;
  }
  return total;
}

/* Hacks EN LIGNE : tous ceux qui ont de la Resource 3 avancent ; quand l'un atteint sa cible, sa ressource suit l'avance automatique. Hors ligne, le jeu ignore les cibles (hacksOfflineProgress 2250). */
function hackAvancerAvecCiblesV1(state, s, defs, seconds) {
  const avancerTous = (duree) => {
    for (const def of defs) {
      const th = s.data.tracks[def.id];
      if (th && Math.max(0, num(th.r3, 0)) > 0) advanceHackTrack(state, s, def, th, duree);
    }
  };
  /* Au niveau maximum avec une cible atteinte : la ressource part aussitôt. */
  defs.forEach((def, i) => {
    const th = s.data.tracks[def.id];
    if (th && th.r3 > 0 && th.level >= (HACK_HARD_CAP_V1[def.id] || Infinity) && hackCibleAtteinteV1(th)) hackAvancerRessourceV1(state, s, defs, i);
  });
  let reste = seconds;
  for (let garde = 0; garde < 64 && reste > 1e-9; garde++) {
    let pas = reste;
    for (const def of defs) {
      const th = s.data.tracks[def.id];
      if (!th || !(th.r3 > 0) || th.level >= (HACK_HARD_CAP_V1[def.id] || Infinity)) continue;
      const t = hackSecondesAvantCibleV1(state, def, th, pas);
      if (t !== null) pas = Math.min(pas, t + 1e-6);
    }
    const avant = defs.map(def => (s.data.tracks[def.id]?.r3 > 0 ? s.data.tracks[def.id].level : null));
    avancerTous(pas);
    reste -= pas;
    defs.forEach((def, i) => {
      const th = s.data.tracks[def.id];
      if (th && avant[i] !== null && th.r3 > 0 && th.level > avant[i] && hackCibleAtteinteV1(th)) hackAvancerRessourceV1(state, s, defs, i);
    });
  }
  if (reste > 1e-9) avancerTous(reste);
}

/* Barre d'outils commune (valeur = nouveau TOTAL placé) : l'écart va sur le hack actif ; une baisse est reprise au hack actif d'abord, puis aux autres (dans l'ordre des hacks). */
export function hackAllocateTotalV1(state, value, context = {}) {
  const s = state.systems.hacks;
  if (!s?.unlocked) throw new Error("SYSTEME_VERROUILLE");
  hackAbsorberAllocationV1(s);
  const avant = hackR3TotalV1(s);
  /* addR3 3189 : un hack dont la cible est atteinte ne reçoit rien de plus (on peut toujours retirer). */
  const vise = s.data.tracks[s.data.activeTrack || ""] || Object.values(s.data.tracks)[0];
  if (hackCibleAtteinteV1(vise)) value = Math.min(num(value, 0), avant);
  setAllocation(state, "hacks", "r3", Math.max(0, num(value, 0)), context);
  let ecart = Math.max(0, num(s.allocation.r3, 0)) - avant;
  const tracks = s.data.tracks;
  const actif = tracks[s.data.activeTrack || ""] || Object.values(tracks)[0];
  if (ecart >= 0) { actif.r3 = Math.max(0, num(actif.r3, 0)) + ecart; }
  else {
    ecart = -ecart;
    for (const t of [actif, ...Object.values(tracks).filter((x) => x !== actif)]) {
      const pris = Math.min(ecart, Math.max(0, num(t.r3, 0)));
      t.r3 = Math.max(0, num(t.r3, 0)) - pris;
      ecart -= pris;
      if (ecart <= 0) break;
    }
  }
  s.allocation.r3 = hackR3TotalV1(s);
}

/*
 * horsLigne (absence longue, mêmes passes que le jeu : audit hors ligne 2026-11-16) : null en ligne ; sinon { tempsPlein: { energy, magic } } pour les barbes, et le simple fait d'être hors ligne
 * borne l'Entraînement avancé à sa cible (E5) et fait avancer le hack final à demi-vitesse (E6).
 */
export function advanceTrackSystem(state, def, seconds, horsLigne = null, context = {}) {
  const s = state.systems[def.id];
  if (!s.unlocked || seconds <= 0) return;
  const tracks = IDLE_NGU_TRACKS[def.id] || [];
  if (!tracks.length) return;
  if (def.id === "beards") {
    const ids = beardActiveIdsV1(state);
    const countBy = { energy: 0, magic: 0 };
    for (const id of ids) countBy[(tracks.find(x => x.id === id)?.resource) || "energy"] += 1;
    const penaltyFactor = state.adventure?.completedSets?.beardverse ? 0.9 : 1;
    const tp = horsLigne && horsLigne.tempsPlein;
    const plafondNiveaux = tp ? Math.floor(Math.max(tp.energy, tp.magic) * 50 * 1.01) : Infinity;
    for (const id of ids) {
      const bd = tracks.find(x => x.id === id);
      const same = Math.max(1, countBy[bd.resource || "energy"] * penaltyFactor);
      if (tp) advanceBeardTrack(state, s, bd, s.data.tracks[id], (bd.resource === "magic" ? tp.magic : tp.energy), same, true, plafondNiveaux, context);
      else advanceBeardTrack(state, s, bd, s.data.tracks[id], seconds, same, false, Infinity, context);
    }
    s.data.beardSlots = beardSlotsV1(state);
    s.level = Object.values(s.data.tracks).reduce((sum, x) => sum + x.level, 0);
    s.tempLevel = Object.values(s.data.tracks).reduce((sum, x) => sum + x.tempLevel, 0);
    s.permanentLevel = Object.values(s.data.tracks).reduce((sum, x) => sum + x.permanentLevel, 0);
    return;
  }

  if (def.id === "wishes") {
    /*
     * Chaque slot débloqué fait progresser SON souhait avec SA propre
     * allocation, même formule et mêmes multiplicateurs partagés (page
     * Wishes : "spreading out your resources on multiple wishes is very
     * effective", conséquence directe de l'exposant 0,17).
     */
    releaseLockedWishSlotsV1(state, s);
    const count = wishSlotCountV1(state);
    const params = wishSpeedParamsV1(state, s, Boolean(horsLigne));
    for (let i = 0; i < count; i++) {
      const slot = s.data.slots?.[i];
      if (!slot || !slot.wish) continue;
      const wishDef = tracks.find(x => x.id === slot.wish);
      const wishState = s.data.tracks[slot.wish];
      if (wishDef && wishState && idleWishAccessibleV1(state, slot.wish)) advanceWishTrack(state, s, wishDef, wishState, seconds, slot.allocation, params);
    }
    releaseDoneWishSlotsV1(state, s);
    s.level = Object.values(s.data.tracks).reduce((sum, x) => sum + x.level, 0);
    return;
  }

  const active = s.data.activeTrack || tracks[0].id;
  const trackDef = tracks.find(x => x.id === active) || tracks[0];
  const t = s.data.tracks[active];
  if (!t) return;

  if (def.id === "hacks") {
    /* Hack final : hors ligne le jeu avance à DEMI-vitesse (Character::addOfflineProgress, id 2250 : endHackSpeed x secs x 50 / 2). */
    advanceTheEndFinalHackV1(state, horsLigne ? seconds / 2 : seconds);
    /* Tous les hacks qui ont de la Resource 3 avancent (HacksController::updateAllHacks 3194 ; hors ligne, Character::addOfflineProgress 2250), chacun avec la sienne. */
    hackAbsorberAllocationV1(s);
    if (!horsLigne) hackAvancerAvecCiblesV1(state, s, tracks, seconds);
    else for (const def2 of tracks) {
      const th = s.data.tracks[def2.id];
      if (th && Math.max(0, num(th.r3, 0)) > 0) advanceHackTrack(state, s, def2, th, seconds);
    }
    s.level = Object.values(s.data.tracks).reduce((sum, x) => sum + x.level, 0);
    return;
  }

  if (def.id === "advancedTraining") {
    /* Chaque compétence a SA propre allocation (comme dans le jeu d'origine) : voir advanceAdvancedTrainingV1. */
    advanceAdvancedTrainingV1(state, s, tracks, seconds, Boolean(horsLigne));
    return;
  } else {
  let throughput = 0;
  for (const resource of def.resources) {
    const alloc = Math.max(0, num(s.allocation[resource], 0));
    /*
     * Wiki NGU (page "Energy", section Uses > Advanced Training : "Energy
     * power affects it only by a Sqrt(Energy Power)" ; page "Advanced
     * Training" : "your Energy Power is only as effective as it's square
     * root... Energy cap is not affected and works at full effectiveness")
     * — l'Advanced Training est la SEULE piste où la Puissance compte en
     * racine carrée ; Wandoos/NGU/Wishes gardent leur Puissance à taux
     * plein (non touché ici).
     */
    const effPower = idleNguEffectiveResourceStatV1(state, resource, "power");
    const effBars = idleNguEffectiveResourceStatV1(state, resource, "bars");
    const power = def.id === "advancedTraining"
      ? Math.sqrt(Math.max(1, effPower))
      : Math.max(1, effPower);
    throughput += alloc * power * Math.max(1, effBars);
  }
  if (throughput <= 0) return;

  const divisor =
    def.id === "advancedTraining" ? 25000 :
    def.id === "ngu" ? 300000 :
    100000;

  /*
   * Norman (2026-09-18) : "il faut tout faire" (équipement des 17 zones
   * Evil/Sadistic). Wiki NGU : "Meta (set)" +20% NGU Speed, "Back To
   * School (set)" +15% NGU Speed -- setRewards.nguSpeedPct
   * (idle-adventure-v47.js) est le pont déjà utilisé pour les autres
   * bonus de set. Ce champ ne couvre QUE ce pont-là.
   *
   * Correctif 2026-09-18 (suite) : le multiplicateur "NGU Speed" plus large
   * (challenges/beard/digger/attack-NGU/objets, déjà calculé dans
   * idleNguBonuses().nguSpeedMultiplier) restait un gap préexistant jamais
   * branché dans cette boucle d'avancement -- câblé maintenant, en plus de
   * nguSpeedSetMultiplier ci-dessus (deux sources distinctes du même wiki,
   * multipliées ensemble comme le reste des chaînes de multiplicateurs de
   * ce fichier). Uniquement sur def.id === "ngu" : ce champ ne concerne que
   * cette piste précise (Attack/Defense/Adventure/Drop/Respawn/Experience/
   * PP/Quest/Daycare via NGU), jamais Beards/Hacks/Wishes/Wandoos/Advanced
   * Training qui ont chacun leur propre vitesse déjà câblée ailleurs.
   */
  const nguSpeedSetMultiplier = def.id === "ngu" ? setFacteurNguV1(state, "nguSpeedPct") : 1;
  const nguSpeedBonusMultiplier = def.id === "ngu" ? Math.max(0, num(idleNguBonusesLectureV1(state).nguSpeedMultiplier, 1)) : 1;
  t.progress += (throughput / divisor) * seconds * nguSpeedSetMultiplier * nguSpeedBonusMultiplier;
  let gain = Math.floor(t.progress);
  /* CIBLE ABSOLUE (Norman, 2026-11-03) : jamais un niveau au-delà de la cible de la compétence (0 = aucune), même quand une grosse vitesse en donne des dizaines d'un coup. */
  const cibleAt = Math.max(0, Math.floor(num(t.target, 0)));
  if (cibleAt > 0 && gain > 0) {
    const courant = Math.floor(num((def.kind === "run" || def.kind === "hybrid") ? t.tempLevel : t.level, 0));
    if (gain > Math.max(0, cibleAt - courant)) { gain = Math.max(0, cibleAt - courant); t.progress = gain; }   /* la fraction en trop est perdue (progress - gain = 0 plus bas) */
  }
  if (gain > 0) {
    t.progress -= gain;
    if (def.kind === "run" || def.kind === "hybrid") t.tempLevel += gain;
    else t.level += gain;
  }
  }

  s.level = Object.values(s.data.tracks).reduce((sum, x) => sum + x.level, 0);
  s.tempLevel = Object.values(s.data.tracks).reduce((sum, x) => sum + x.tempLevel, 0);
  s.permanentLevel = Object.values(s.data.tracks).reduce((sum, x) => sum + x.permanentLevel, 0);
}

/*
 * Fidélité wiki (2026-09-16, audit) : ngu-time-machine.md — "Cost for
 * level N-1->N is N times the level 0->1 cost (linear scaling)". La
 * base (0->1, à 1 Energy/Magic Power + 1000 de cap alloué) vaut
 * 1 000 000 s : alloc×power=1000 à ce point de référence, donc
 * base = 1e9/(alloc×power) redonne bien 1 000 000 s. L'ancienne formule
 * (1000/(alloc×power), sans dépendance au niveau) rendait chaque niveau
 * quasi instantané (~1s), une régression bien plus grave que le simple
 * "pas de scaling par niveau" repéré par l'audit.
 */
function tmLevelSeconds(state, resource, targetLevel, allocOverride = null) {
  const brut = tmSecondsFactorV1(state, resource, allocOverride) * Math.max(1, targetLevel);
  /* Au moins un tick par niveau (50 niveaux par seconde au plus, comme le vrai jeu, voir idle-tick-v1.js) ; K (allocation forcée) reste brut, le client applique le même plancher. */
  return allocOverride != null ? brut : dureeNiveauEnTicksV1(brut);
}

/*
 * Durée du niveau 1 (le niveau n dure n fois plus) : tous les bonus sont calculés ICI, une fois ; les boucles de montée de niveaux (advanceTimeMachine) la réutilisent au lieu de tout
 * recalculer à chaque niveau (plus de 70 s de calcul pour 60 s de jeu avec de grosses sommes d'Énergie : le serveur dépassait son temps de calcul).
 */
function tmSecondsFactorV1(state, resource, allocOverride = null) {
  const alloc = allocOverride != null ? Math.max(0, num(allocOverride, 0)) : Math.max(0, num(state.systems.timeMachine.allocation[resource], 0));
  if (alloc <= 0) return Infinity;
  const power = Math.max(1, idleNguEffectiveResourceStatV1(state, resource, "power"));
  const difficultyDivider = idleNguDifficultySpeedDividerV1(state, "timeMachine");
  return 1e9 * difficultyDivider / Math.max(1e-12, alloc * power * hackFxV1(state).timeMachineSpeed * challengePermanentBonuses(state).timeMachineSpeedMultiplier
    * idleCardsMultiplierV1(state, "timeMachine") /* Cards TM */);
}

/*
 * Fidélité wiki : "Level 0->1 for EITHER track: 5,000,000 Gold... Requires
 * Energy and Magic allocation, plus Gold, to level up." Aucun coût en Or
 * n'était jamais prélevé auparavant — la barre se remplissait, puis le
 * niveau montait gratuitement.
 */
function tmLevelGoldCost(targetLevel) {
  return 5000000 * Math.max(1, targetLevel);
}

function tmTargetReached(target, level) {
  return num(target, 0) > 0 && num(level, 0) >= num(target, 0);
}

/* Niveau cible atteint : l'énergie (vitesse) ou la magie (Gold) allouée à la Time Machine est rendue automatiquement. La barre n'est PAS remise à zéro (jeu 4260 / 4261 : seule la ressource est retirée, relu 2026-12-08). */
export function tmApplyTargets(state) {
  const s = state.systems.timeMachine;
  const d = s.data;
  if (tmTargetReached(d.speedTarget, d.speedLevel) && num(s.allocation.energy, 0) > 0) {
    setAllocation(state, "timeMachine", "energy", 0);
  }
  if (tmTargetReached(d.goldTarget, d.goldLevel) && num(s.allocation.magic, 0) > 0) {
    setAllocation(state, "timeMachine", "magic", 0);
  }
}

/*
 * Vue de l'écran Broken Time Machine (mêmes rubriques que le jeu : Gold per Bar Fill, Bar Fills per second, Blood Magic GPS Bonus, NGU GPS
 * Multiplier, Challenge Multiplier, Highest Boss Multiplier, Gold Multiplier, Machine Speed GPS Multiplier, Beard GPS Multiplier, Gross / Net GPS).
 * Ce sont EXACTEMENT les facteurs de idleNguTimeMachineGrossGoldPerSecond, jamais une seconde formule ; les pourcentages du jeu valent
 * multiplicateur x 100. Les barres sont la progression vers le niveau suivant (temps déjà écoulé / durée du niveau).
 */
/*
 * Vue de la page Wandoos (Norman, 2026-10-07 : écran de boot, choix de l'OS, énergie et magie à placer). Seuls les OS DÉJÀ débloqués sont listés (anti-spoil : la taille de la liste ne révèle pas les suivants).
 * Boot : vrai démarrage du wiki (« 1-hour boot-up », réductions du set XL et des défis, minimum 27 min) ; jamais une valeur inventée.
 */
export function wandoosViewV1(state, now) {
  const c = wandoosCalculVitessesV1(state, 0, now);
  if (!c) return null;
  const meh = Boolean(state.adventure?.setRewards?.wandoosMeh);
  const xl = idleWandoosXlUnlockedV1(state);
  const energy = state.resources?.energy || {};
  const magic = state.resources?.magic || {};
  const installee = Math.max(0, Math.min(WANDOOS_INSTALL_SECONDES_V1, num(state.systems.wandoos?.data?.installSeconds, WANDOOS_INSTALL_SECONDES_V1)));
  return {
    /* Installation de 24 h en ligne (jeu : Wandoos98Controller::installTextUpdate) : présente seulement tant qu'elle n'est pas finie ; l'écran montre alors la barre d'installation à la place de l'ordinateur. */
    installation: installee < WANDOOS_INSTALL_SECONDES_V1 ? { ecoule: installee, total: WANDOOS_INSTALL_SECONDES_V1 } : null,
    os: c.osId,
    osNom: c.os.name,
    osDisponibles: ["98"].concat(meh ? ["meh"] : [], xl ? ["xl"] : []),
    exigence: c.requirement,
    niveauOsTotal: c.totalOsLevel,
    multiplicateurOs: c.osLevelMultiplier,
    vitesseEnergie: c.energySpeed,
    vitesseMagie: c.magicSpeed,
    /* Vitesses brutes (niveaux par seconde, sans boot ni set ni plafond) et bonus du set : l'écran rejoue la barre tick par tick avec la même règle que le moteur (wandoosAvancerTicksV1). */
    brutEnergie: c.energyRaw,
    brutMagie: c.magicRaw,
    bonusSetBoot: c.setPct,
    /* Cap de Wandoos : allocation à partir de laquelle le Dump atteint 50 niveaux/s (voir wandoosCalculVitessesV1) ; null si indéfini. */
    capEnergie: c.energyCap,
    capMagie: c.magicCap,
    bootSecondes: c.boot.bootSeconds,
    bootEcoule: Math.min(c.boot.bootSeconds, c.boot.elapsed),
    bootFraction: clamp(c.boot.elapsed / c.boot.bootSeconds, 0, 1),
    /* Identifiant du Rebirth en cours (début du run) : l'écran d'allumage de l'OS ne s'affiche qu'une fois par Rebirth. */
    runId: Math.max(0, num(state.runStartedAt, 0)),
    bonusCombat: wandoosCombatMultiplierV1(state),
    energieLibre: Math.max(0, num(energy.current, 0)),
    magieLibre: Math.max(0, num(magic.current, 0))
  };
}

export function timeMachineViewV1(state) {
  const s = state.systems.timeMachine;
  const d = s.data;
  const speedLevel = Math.max(0, num(d.speedLevel, 0));
  const goldLevel = Math.max(0, num(d.goldLevel, 0));
  const fill = (progress, step) => (Number.isFinite(step) && step > 0 ? Math.max(0, Math.min(1, num(progress, 0) / step)) : 0);
  const speedStep = tmLevelSeconds(state, "energy", speedLevel + 1);
  const goldStep = ressourceDecouverteV1(state, "magic") ? tmLevelSeconds(state, "magic", goldLevel + 1) : Infinity;
  const highestBoss = Math.max(1, Math.min(274, num(d.highestBossEver, 0) - 27));
  return {
    goldPerBarFill: Math.max(0, num(d.bestGoldThisRun, 0)),
    /* Le mob du meilleur butin d'Or (image de l'écran de la machine) : { zone, boss, seed, name } ou { titan, name }, ou null. */
    bestGoldMob: d.bestGoldMob || null,
    barFillsPerSecond: speedLevel < 50 ? Math.min(50, 1 + speedLevel) : 50,
    bloodMagicMultiplier: Math.max(1, num(state.systems.bloodMagic.data.spells.counterfeitGold, 1)),
    nguMultiplier: nguFxV1(state).timeMachine,
    challengeMultiplier: challengePermanentBonuses(state).timeMachineGoldMultiplier,
    highestBossMultiplier: highestBoss,
    goldMultiplier: 1 + goldLevel,
    machineSpeedMultiplier: speedLevel < 50 ? 1 : 1 + (speedLevel - 49),
    beardMultiplier: beardBonusMultiplier(state, "gold"),
    grossGps: idleNguTimeMachineGrossGoldPerSecond(state),
    netGps: idleNguTimeMachineGoldPerSecond(state),
    /* Or par seconde retiré par les Mineurs d'or actifs (brut − net). Absent tant que ce système n'est pas débloqué (anti-spoil : le champ lui-même ne doit pas le révéler). */
    ...(state.systems.diggers?.unlocked ? { diggerDrain: diggerDrainTotal(state) } : {}),
    speedFill: fractionProgressionSecondesV1(d, "speedProgress", speedStep),
    goldFill: fractionProgressionSecondesV1(d, "goldProgress", goldStep),
    speedFraction: fractionProgressionSecondesV1(d, "speedProgress", speedStep),
    goldFraction: fractionProgressionSecondesV1(d, "goldProgress", goldStep),
    speedEtaSeconds: Number.isFinite(speedStep)
      ? Math.max(0, (1 - fractionProgressionSecondesV1(d, "speedProgress", speedStep)) * speedStep)
      : null,
    goldEtaSeconds: Number.isFinite(goldStep)
      ? Math.max(0, (1 - fractionProgressionSecondesV1(d, "goldProgress", goldStep)) * goldStep)
      : null,
    speedTarget: Math.max(0, Math.floor(num(d.speedTarget, 0))),
    goldTarget: Math.max(0, Math.floor(num(d.goldTarget, 0))),
    /* Chantier « réactivité » : durée du niveau à 1 Energy / 1 Magic (K) et progression en secondes -> recalcul local au clic. */
    /* Prix en Or du niveau suivant de chaque piste (Norman, 2026-10-29 : « il faut le prix que coûte un niveau sur la barre ») ; celui de la Magie n'est envoyé qu'une fois Blood Magic débloqué (anti-spoil). */
    speedGoldCost: tmLevelGoldCost(speedLevel + 1),
    goldGoldCost: ressourceDecouverteV1(state, "magic") ? tmLevelGoldCost(goldLevel + 1) : null,
    /* Durée du niveau en cours SANS le plancher d'un tick (50 niveaux par seconde au plus) : l'écran en a besoin pour rejouer les niveaux (tm-projection-v1.js). */
    speedStepBrut: finiOuNullV1(tmSecondsFactorV1(state, "energy") * Math.max(1, speedLevel + 1)),
    goldStepBrut: ressourceDecouverteV1(state, "magic") ? finiOuNullV1(tmSecondsFactorV1(state, "magic") * Math.max(1, goldLevel + 1)) : null,
    speedK: finiOuNullV1(tmLevelSeconds(state, "energy", speedLevel + 1, 1)),
    goldK: ressourceDecouverteV1(state, "magic") ? finiOuNullV1(tmLevelSeconds(state, "magic", goldLevel + 1, 1)) : null,
    speedProgressSeconds: Number.isFinite(speedStep) ? fractionProgressionSecondesV1(d, "speedProgress", speedStep) * speedStep : Math.max(0, num(d.speedProgress, 0)),
    goldProgressSeconds: Number.isFinite(goldStep) ? fractionProgressionSecondesV1(d, "goldProgress", goldStep) * goldStep : Math.max(0, num(d.goldProgress, 0))
  };
}

export function finiOuNullV1(v) {
  return Number.isFinite(v) ? v : null;
}

/*
 * Norman (2026-09-29) : « pour chaque barre, il faut un temps pour compléter un niveau qui
 * s'affiche. » Blood Magic n'exposait aucune donnée de progression au client (seul
 * bloodRituals: clone(IDLE_NGU_BLOOD_RITUALS) -- le catalogue statique, jamais l'avancement réel).
 * Même formule EXACTE qu'advanceBloodMagic (secondsPerCompletion), en lecture seule, pour le
 * rituel ACTIF uniquement -- seul lui progresse réellement (data.activeRitual, un seul rituel à la
 * fois côté serveur).
 */
export function bloodMagicViewV1(state) {
  const s = state.systems.bloodMagic;
  if (!s || !s.unlocked) return null;
  bloodMigrerAllocationV1(s);
  const power = Math.max(1, idleNguEffectiveResourceStatV1(state, "magic", "power"));
  const difficultyDivider = idleNguDifficultySpeedDividerV1(state, "bloodMagic");
  const dutchSetMultiplier = 1 + Math.max(0, num(state.adventure?.setRewards?.bloodMagicSpeedPct, 0));
  const vueRituel = ritual => {
    const rs = (s.data.rituals || {})[ritual.id] || { progress: 0 };
    const magic = Math.max(0, num(rs.magic, 0));
    const secondsPerCompletion = magic > 0
      ? dureeNiveauEnTicksV1(ritual.baseSeconds * 1000 * difficultyDivider / Math.max(1e-12, magic * power) / dutchSetMultiplier)
      : null;
    return {
      id: ritual.id,
      magic,
      /* Sang d'une complétion : le rejeu local s'en sert pour s'arrêter à l'objectif de sang. */
      bloodGain: sangParCompletionV1(state, ritual),
      secondsPerCompletion,
      etaSeconds: secondsPerCompletion != null
        ? Math.max(0, (1 - fractionProgressionSecondesV1(rs, "progress", secondsPerCompletion)) * secondsPerCompletion)
        : null,
      progressFraction: fractionProgressionSecondesV1(rs, "progress", secondsPerCompletion),
      /* Chantier « réactivité » : durée d'une complétion à 1 Magic (K) et progression en secondes -> recalcul local au clic. */
      secondsK: ritual.baseSeconds * 1000 * difficultyDivider / Math.max(1e-12, power) / dutchSetMultiplier,
      progressSeconds: secondsPerCompletion != null ? fractionProgressionSecondesV1(rs, "progress", secondsPerCompletion) * secondsPerCompletion : Math.max(0, num(rs.progress, 0))
    };
  };
  const selectionne = IDLE_NGU_BLOOD_RITUALS.find(r => r.id === s.data.activeRitual) || IDLE_NGU_BLOOD_RITUALS[0];
  const vues = IDLE_NGU_BLOOD_RITUALS.filter(r => r.id === selectionne.id || bloodRitualMagicV1(s, r.id) > 0).map(vueRituel);
  const vueSel = vues.find(v => v.id === selectionne.id);
  const objectif = Math.max(0, num(s.data.bloodTarget, 0));
  return Object.assign({ activeRitual: selectionne.id, rituals: vues, bloodTarget: objectif, objectifAtteint: objectif > 0 && state.currencies.blood >= objectif }, {
    secondsPerCompletion: vueSel.secondsPerCompletion,
    etaSeconds: vueSel.etaSeconds,
    progressFraction: vueSel.progressFraction,
    secondsK: vueSel.secondsK,
    progressSeconds: vueSel.progressSeconds
  });
}

/*
 * Or PROGRESSIF (Norman, 2026-11-05 : « fais l'Or progressif comme le jeu d'origine »). Dans NGU Idle tout se passe tick par tick : l'Or de chaque tick est ajouté avant la vérification de niveau suivant. L'ancien pas (avancerTmGrossierV1)
 * ajoutait l'Or de TOUT le pas à la fin : quand l'Or limite la montée de niveaux (juste après un Rebirth : 10 M d'Or pour des niveaux à 5 M x niveau), le moteur achetait moins de niveaux que l'écran, qui ajoute l'Or en continu, et sa réponse
 * faisait reculer le niveau affiché d'un cran. Ici le temps est découpé aux ÉVÉNEMENTS (fin de barre, Or devenu suffisant) : l'Or entre pendant que la barre se remplit, au rythme d'Or par seconde de l'instant (il change à chaque niveau :
 * brut = C x barres/s(niveau de vitesse) x (1 + niveau d'Or), net = brut - mineurs). Au-delà de 60 s (hors ligne) ou de 20 000 événements, le pas grossier reprend la main pour le reste (même résultat qu'avant, calcul borné).
 */
const TM_PROGRESSIF_MAX_SECONDES_V1 = 60, TM_PROGRESSIF_MAX_EVENEMENTS_V1 = 20000;
function tmBarresParSecondeV1(speedLevel) { return speedLevel < 50 ? Math.min(50, 1 + speedLevel) : 50 * (1 + (speedLevel - 49)); }
function avancerTmProgressifV1(state, seconds) {
  const s = state.systems.timeMachine;
  const d = s.data;
  const limiteDefi = state.challenge?.active === "hundredLevels";
  const magieActive = Boolean(ressourceDecouverteV1(state, "magic"));
  const brut0 = idleNguTimeMachineGrossGoldPerSecond(state);
  const drain = Math.max(0, brut0 - idleNguTimeMachineGoldPerSecond(state));
  const denom0 = tmBarresParSecondeV1(Math.max(0, num(d.speedLevel, 0))) * (1 + Math.max(0, num(d.goldLevel, 0)));
  const C = brut0 > 0 && denom0 > 0 ? brut0 / denom0 : 0;
  const gps = () => Math.max(0, C * tmBarresParSecondeV1(Math.max(0, num(d.speedLevel, 0))) * (1 + Math.max(0, num(d.goldLevel, 0))) - drain);
  const pistes = [{ prog: "speedProgress", niv: "speedLevel", cible: "speedTarget", facteur: tmSecondsFactorV1(state, "energy") }];
  if (magieActive) pistes.push({ prog: "goldProgress", niv: "goldLevel", cible: "goldTarget", facteur: tmSecondsFactorV1(state, "magic") });
  const pas = (p) => dureeNiveauEnTicksV1(p.facteur * Math.max(1, d[p.niv] + 1));
  for (const p of pistes) { p.step = pas(p); if (Number.isFinite(p.step)) rebaserProgressionSecondesV1(d, p.prog, p.step); }
  const bloqueDefi = () => limiteDefi && challengeHundredLevelsRemaining(state) <= 0;
  /*
   * Lu dans le code du jeu (build 1260, 2026-11-15 : TimeMachineController::advanceSpeedProgress / advanceGoldMultiProgress) : l'Or du niveau est payé AU DÉBUT (barre à 0, premier tick) ; sans assez d'Or la barre ne
   * bouge pas ; à la fin du niveau la barre repart de 0 sans report et le niveau suivant se paie à son tour. « Niveau payé » = barre > 0 (PAYE_V1 : une valeur infime, le premier tick est compté dans la durée).
   */
  const PAYE_V1 = 1e-9;
  let reste = seconds, evenements = 0, tours = 0;
  while (reste > 1e-12 && evenements < TM_PROGRESSIF_MAX_EVENEMENTS_V1 && tours++ < 60000) {
    const gpsMaintenant = gps();
    let dt = reste;
    for (const p of pistes) {
      if (!Number.isFinite(p.step) || tmTargetReached(d[p.cible], d[p.niv])) continue;
      if (d[p.prog] <= 0) {
        if (bloqueDefi()) continue;
        const cout = tmLevelGoldCost(d[p.niv] + 1);
        if (state.currencies.gold + 1e-9 >= cout) dt = 0;
        else if (gpsMaintenant > 0) dt = Math.min(dt, Math.max(0, (cout - state.currencies.gold) / gpsMaintenant));
      } else if (d[p.prog] < p.step - 1e-12) dt = Math.min(dt, p.step - d[p.prog]);
      else dt = 0;
    }
    if (dt > 0) {
      for (const p of pistes) {
        if (!Number.isFinite(p.step) || tmTargetReached(d[p.cible], d[p.niv])) continue;
        if (d[p.prog] > 0 && d[p.prog] < p.step - 1e-12) d[p.prog] = Math.min(p.step, d[p.prog] + dt);
      }
      const gain = gpsMaintenant * dt;
      state.currencies.gold += gain;
      d.producedThisRun += gain;
      reste -= dt;
    }
    let evenementCeTour = false;
    for (const p of pistes) {
      if (!Number.isFinite(p.step) || tmTargetReached(d[p.cible], d[p.niv])) continue;
      if (d[p.prog] > 0 && d[p.prog] >= p.step - 1e-12) {
        d[p.prog] = 0;
        if (bloqueDefi()) continue;   /* lu dans le jeu (advanceSpeedProgress) : canLevel est testé à la fin du niveau */
        d[p.niv] += 1;
        challengeHundredLevelsConsume(state, 1);
        p.step = pas(p);
        evenements += 1; evenementCeTour = true;
        if (!Number.isFinite(p.step)) continue;
        rebaserProgressionSecondesV1(d, p.prog, p.step);
      }
      if (d[p.prog] <= 0 && Number.isFinite(p.step) && !bloqueDefi() && !tmTargetReached(d[p.cible], d[p.niv])) {
        const cout = tmLevelGoldCost(d[p.niv] + 1);
        if (state.currencies.gold + 1e-9 >= cout) { state.currencies.gold -= cout; d[p.prog] = PAYE_V1; evenementCeTour = true; }
      }
    }
    if (!(dt > 0) && !evenementCeTour) break;   /* rien ne peut avancer (aucun Or, aucune barre) : le temps restant ne change rien */
  }
  if (reste > 1e-12) { avancerTmGrossierV1(state, reste); return; }
  tmApplyTargets(state);
  s.level = Math.floor(d.speedLevel + d.goldLevel);
  s.tempLevel = s.level;
}

export function advanceTimeMachine(state, seconds, orDejaCredite = false) {
  const s = state.systems.timeMachine;
  if (!s.unlocked || seconds <= 0) return;
  if (seconds <= TM_PROGRESSIF_MAX_SECONDES_V1) return avancerTmProgressifV1(state, seconds);
  return avancerTmGrossierV1(state, seconds, orDejaCredite);
}

/* Une absence plus longue que ce seuil passe par la passe « hors ligne » de la Time Machine (le pas progressif ne couvre que les fenêtres courtes). */
export function tmAbsenceHorsLigneV1(seconds) { return seconds > TM_PROGRESSIF_MAX_SECONDES_V1; }

/*
 * Or hors ligne, lu dans le jeu (Character::addOfflineProgress puis la passe Or id 2235, audit hors ligne 2026-11-16, E1) : `goldPerSecond x secs` est crédité EN TÊTE avec les niveaux de Time Machine
 * d'AVANT l'absence (net du drain des Diggers) ; les Augmentations, Blood Magic puis la Time Machine dépensent ensuite cet Or.
 */
export function crediterOrHorsLigneV1(state, seconds) {
  const s = state.systems.timeMachine;
  if (!s.unlocked || !(seconds > 0)) return;
  const gain = idleNguTimeMachineGoldPerSecond(state) * seconds;
  if (!(gain > 0)) return;
  state.currencies.gold += gain;
  s.data.producedThisRun += gain;
}

function avancerTmGrossierV1(state, seconds, orDejaCredite = false) {
  const s = state.systems.timeMachine;
  if (!s.unlocked || seconds <= 0) return;
  const d = s.data;

  /*
   * Le coût grandissant avec le niveau (temps ET Or), on ne peut plus
   * calculer le nombre de niveaux gagnés en une division : chaque palier
   * doit être franchi un par un, et un palier reste bloqué si l'Or
   * disponible est insuffisant au moment où la barre se remplit (la barre
   * plafonne alors pleine, en attente d'Or — jamais une perte de
   * progression). Le nombre d'itérations reste naturellement borné (le
   * coût croît linéairement, donc le temps cumulé croît en N²) ; une
   * limite défensive évite malgré tout toute boucle non bornée.
   */
  /* Même règle que le pas progressif (lu dans le jeu) : l'Or du niveau est payé au DÉBUT ; sans Or la barre ne démarre pas ; fin de niveau = retour à 0 sans report. L'Or produit pendant la fenêtre est ajouté à la fin (hors ligne). */
  const facteurEnergie = tmSecondsFactorV1(state, "energy");
  const facteurMagie = tmSecondsFactorV1(state, "magic");
  const limiteDefi = state.challenge?.active === "hundredLevels";
  const PAYE_V1 = 1e-9;
  const piste = (prog, niv, cible, facteur) => {
    let t = seconds, garde = 0;
    let step = dureeNiveauEnTicksV1(facteur * Math.max(1, d[niv] + 1));
    if (!Number.isFinite(step)) return;
    rebaserProgressionSecondesV1(d, prog, step);
    while (t > 1e-12 && garde++ < 2000000 && !tmTargetReached(d[cible], d[niv])) {
      /* Longue absence (le jeu borne l'écart à 1 an, aucun plafond de niveaux) : les niveaux qui durent le MÊME nombre de ticks (n dans ]a(m-1), a m], a = tick / facteur) sont avancés par GROUPES en forme fermée (temps = niveaux x durée, Or = somme arithmétique de 5 000 000 x n) ; les derniers niveaux du groupe restent exacts. */
      if (d[prog] <= 0 && t > 64 * step && facteur > 0 && Number.isFinite(facteur)) {
        const a = IDLE_TICK_SECONDS_V1 / facteur;
        const n = d[niv] + 1;
        const m = Math.max(1, Math.ceil(n / a - 1e-9));
        const dernier = Math.floor(a * (m + 1e-9));
        let c = Math.max(1, dernier - n + 1);
        const cibleN = num(d[cible], 0);
        if (cibleN > 0) c = Math.min(c, cibleN - d[niv]);
        if (limiteDefi) c = Math.min(c, challengeHundredLevelsRemaining(state));
        if (c > 8) {
          const unite = step - PAYE_V1;
          const somme = (b) => 5000000 * (b * n + (b * (b - 1)) / 2);
          let lo = 0, hi = Math.max(0, Math.min(c, Math.floor((t - 1e-9) / unite) - 2));
          while (lo < hi) { const mid = Math.floor((lo + hi + 1) / 2); if (somme(mid) <= state.currencies.gold * (1 - 1e-12) - 1e-9) lo = mid; else hi = mid - 1; }
          const b = Math.min(lo - 2, c - 2);
          if (b >= 8 && Number.isFinite(somme(b))) {
            state.currencies.gold -= somme(b);
            t = Math.max(0, t - b * unite);
            d[niv] += b;
            challengeHundredLevelsConsume(state, b);
            step = dureeNiveauEnTicksV1(facteur * Math.max(1, d[niv] + 1));
            if (!Number.isFinite(step)) break;
            rebaserProgressionSecondesV1(d, prog, step);
            continue;
          }
        }
      }
      if (d[prog] <= 0) {
        const cout = tmLevelGoldCost(d[niv] + 1);
        if (state.currencies.gold + 1e-9 < cout || (limiteDefi && challengeHundredLevelsRemaining(state) <= 0)) break;
        state.currencies.gold -= cout;
        d[prog] = PAYE_V1;
      }
      const manque = Math.max(0, step - d[prog]);
      if (t + 1e-9 < manque) { d[prog] += t; t = 0; break; }
      t = Math.max(0, t - manque);
      d[prog] = 0;
      if (limiteDefi && challengeHundredLevelsRemaining(state) <= 0) break;
      d[niv] += 1;
      challengeHundredLevelsConsume(state, 1);
      step = dureeNiveauEnTicksV1(facteur * Math.max(1, d[niv] + 1));
      if (!Number.isFinite(step)) break;
      rebaserProgressionSecondesV1(d, prog, step);
    }
  };
  piste("speedProgress", "speedLevel", "speedTarget", facteurEnergie);
  if (ressourceDecouverteV1(state, "magic")) piste("goldProgress", "goldLevel", "goldTarget", facteurMagie);

  tmApplyTargets(state);

  if (!orDejaCredite) {
    const gps = idleNguTimeMachineGoldPerSecond(state);
    const gain = gps * seconds;
    state.currencies.gold += gain;
    d.producedThisRun += gain;
  }
  s.level = Math.floor(d.speedLevel + d.goldLevel);
  s.tempLevel = s.level;
}

export function idleNguTimeMachineGrossGoldPerSecond(raw) {
  const state = raw && raw.version === IDLE_NGU_META_VERSION ? raw : normalizeIdleNguState(raw);
  const d = state.systems.timeMachine.data;
  if (!state.systems.timeMachine.unlocked) return 0;
  if(state.challenge?.active==="noTimeMachine")return 0;

  const goldPerBar = Math.max(0, num(d.bestGoldThisRun, 0));
  if (goldPerBar <= 0) return 0;

  // Wiki NGU (page "Broken Time Machine", section "Gold multipliers") :
  // "Highest Boss - 27 = Gold Multiplier (max of 274x)" — un multiplicateur
  // linéaire (boss-27), plafonné à 274x (atteint au boss 301), pas la
  // formule 1+boss/10 utilisée précédemment (qui sous-évaluait ce bonus
  // d'un facteur ~7 dès les premiers boss et ne plafonnait jamais).
  const highestBossMultiplier = Math.max(1, Math.min(274, num(d.highestBossEver, 0) - 27));
  const speedLevel = Math.max(0, num(d.speedLevel, 0));
  const barsPerSecond = speedLevel < 50 ? Math.min(50, 1 + speedLevel) : 50 * (1 + (speedLevel - 49));
  const goldMultiplier = 1 + Math.max(0, num(d.goldLevel, 0));
  const counterfeit = Math.max(1, num(state.systems.bloodMagic.data.spells.counterfeitGold, 1));

  const beardGold = beardBonusMultiplier(state, "gold");
  const challengeGold=challengePermanentBonuses(state).timeMachineGoldMultiplier;
  return goldPerBar * highestBossMultiplier * barsPerSecond * goldMultiplier * counterfeit * beardGold * challengeGold * nguFxV1(state).timeMachine;
}

export function idleNguTimeMachineGoldPerSecond(raw) {
  const state = raw && raw.version === IDLE_NGU_META_VERSION ? raw : normalizeIdleNguState(raw);
  return Math.max(0,idleNguTimeMachineGrossGoldPerSecond(state)-diggerDrainTotal(state));
}
