import "./idle-noms-fr-v1.js";
import "./idle-adventure-set-specials-v1.js";
import "./idle-adventure-special-points-v1.js";
import { IDLE_TITAN_COMBAT_V1 } from "./idle-titans-combat-v1.js";
import { idleTheEndSnapshotV1, idleTheEndPlayV1 } from "./idle-the-end-v1.js";
import { IDLE_ADVENTURE_TITANS, IDLE_ADVENTURE_ZONES } from "./idle-adventure-zones.js";
import { I, N, X, __perfCompteursV1 } from "./idle-adventure-base.js";
import { IDLE_ADVENTURE_COFFRE_COEURS_V1, IDLE_ADVENTURE_COFFRE_LOOTY_V1, IDLE_ADVENTURE_COFFRE_PENDENTIFS_V1, IDLE_ADVENTURE_COFFRE_TITAN_OBJETS_V1, accessorySlotsCapacityAdventureV1, add, applyBoost, coffreDeposer, coffreRetirer, cube, discard, equip, idleAdventureCoffreSlotsV1, idleAdventureCubeSoftcapV1, inventoryCapacityAdventureV1, inventoryUsedAdventureV1, merge, reorderInventoryAdventureV2, secondeArmeDebloqueeAdventureV1, setLockAdventureV1, syncInventorySlotsAdventureV2, trashPutAdventureV1, trashRecoverAdventureV1, unequip } from "./idle-adventure-inventaire.js";
import { IDLE_ADVENTURE_ITEM_CATALOG_V1, SETS, SETS_OBJETS_V1, SPECIALS, defById, wikiItemIdAdventureV1 } from "./idle-adventure-sets.js";
import { idleBossRequisEchelleV1, idleBossRequisFacteurV1 } from "./idle-adventure-boss-requis-v1.js";
import { base, idleAdventureBaseStatsV1, idleAdventureBoostManquantV1, idleAdventureNiveauEstMaxV1, idleAdventureObjetPleinementMaxeV1, idleAdventureSpecialBaseStatsV1, idleAdventureSpecialsListV1, item, normalizeIdleAdventureStateV47, special } from "./idle-adventure-objets.js";
import { exileUtiliserPieceV1 } from "./idle-antlers-v1.js";
import { IDLE_DEATH_NOTE_TEXTES_V1 } from "./idle-adventure-descriptions-v1.js";
import { glopFabriquerV1 } from "./idle-glop-v1.js";
import { nerdCadenasAttenduV1 } from "./idle-nerd-secret-v1.js";
import { consume, consumeAdventureSkillItemV1, fluxTitanV1, idleAdventureCubeTierV1, idleAdventureSpecialsByTypeV1, loseZoneFight, resolveZoneFight, setAutoKillTitanV1, setAutoKillTitansV1, setTitanVersionV1, setBeastModeAdventureV1, startTitanFight, startZoneFight, titan, titanCombatSnapshotV1, titanDifficulteOkV1, titanFound, titanGate, transformAdventureItemV1, useMove69AdventureV1, useUnlockItem } from "./idle-adventure-combat.js";
import { setAdvancerZoneV1, repliZonesFermeesV1, rollKill, unlockedZone } from "./idle-adventure-butin.js";
export { IDLE_ADVENTURE_MOB_BESTIARY_V1, IDLE_ADVENTURE_MOB_CATALOG_V1, IDLE_ADVENTURE_TITANS, IDLE_ADVENTURE_ZONES, idleAdventureBestiaryAverageV1 } from "./idle-adventure-zones.js";
export { IDLE_ADVENTURE_BOOSTS, IDLE_ADVENTURE_ITEM_CATALOG_V1, IDLE_ADVENTURE_ITEM_EVOLUTIONS_V1, IDLE_ADVENTURE_ITEM_SETS_V1, IDLE_ADVENTURE_SETS, IDLE_ADVENTURE_SPECIALS, IDLE_ADVENTURE_WIKI_ITEM_IDS_V1, NOMS_SETS_EN_V1, NOMS_SETS_OBJETS_EN_V1, SET_ITEM_NAMES_EN_V1, SET_ITEM_NAMES_V1, SPECIALS_EN_V1, idleAdventureEmplacementV1, idleAdventureItemStatsMaxV1 } from "./idle-adventure-sets.js";
export { createIdleAdventureStateV47, idleAdventureAddItemV1, idleAdventureApplyBoostItemV1, idleAdventureBoostRoomV1, idleAdventureBoostV1, idleAdventureCubeBoostItemV1, idleAdventureCubeDirectV1, idleAdventureEquipItemV1, idleAdventureInventoryCapacityV1, idleAdventureInventoryUsedV1, idleAdventureItemBaseValueV1, idleAdventureMergeItemsV1, idleAdventureNiveauEstMaxV1, idleAdventureRecordItemV1, idleAdventureSpecialItemV1, idleAdventureSyncInventorySlotsV1, idleAdventureUnequipItemV1, normalizeIdleAdventureStateV47 } from "./idle-adventure-objets.js";
export { idleAdventureItemAtLevelV47, idleAdventureMergeLevelV47 } from "./idle-adventure-inventaire.js";
export { IDLE_ADVENTURE_ZONE_LOOT_PROFILE_V2, idleAdventureDropChanceV2, idleAdventureMobAttackFactorV1, idleAdventureMobBestiaryEntryV1, idleAdventureMobTypeV1, monsterHpMaxForZoneV1WithMob, versZoneSureV1, zoneAvancementV1 } from "./idle-adventure-butin.js";
export { IDLE_ADVENTURE_CUBE_TIERS_V1, advanceAdventureZoneAutoFarmOfflineV1, advanceTitanAutoKillV1, annulerVictoireTitanV1, idleAdventureCubeTierV1, idleAdventureSetRewardProductV1, idleAdventureTitanCooldownMsV1, reprendreTitanVersionsV1, titanAutoKillPossibleV1 } from "./idle-adventure-combat.js";
export const IDLE_ADVENTURE_V47="ADVENTURE-V47-NGU-EARLY";

/* État partagé du module (variables « let » d'origine), converti en objet pour que les fichiers du découpage puissent le lire ET l'écrire. */
export const __advCtx = {
  SETS_ENTREES_V1: null,
  SETS_OBJETS_ENTREES_V1: null,
  SETS_TOUTES_ENTREES_V1: null
};



/* groupe + rang d'un objet : { groupe, rang (zone ou titan), titanId, zoneNom } */
export const IDLE_ADVENTURE_COFFRE_PLACE_V1=Object.freeze((()=>{
  const titans=[...IDLE_ADVENTURE_TITANS].sort((a,b)=>N(a.boss)-N(b.boss));
  const rangTitan={};
  titans.forEach((t,i)=>{rangTitan[t.id]=i;});
  const titanDe={};
  for(const t of titans)for(const id of(IDLE_ADVENTURE_COFFRE_TITAN_OBJETS_V1[t.id]||[]))if(!(id in titanDe))titanDe[id]=t.id;
  const zoneParId=Object.fromEntries(IDLE_ADVENTURE_ZONES.map((z,i)=>[z.id,{i,nom:z.name}]));
  const zoneParSet={};
  IDLE_ADVENTURE_ZONES.forEach((z,i)=>{if(z.set&&!(z.set in zoneParSet))zoneParSet[z.set]={i,nom:z.name};});
  const place={};
  for(const[id,def]of Object.entries(IDLE_ADVENTURE_ITEM_CATALOG_V1)){
    let groupe="autre",rang=0,titanId="",zoneNom="";
    if(def.kind==="equipment"){
      const z=zoneParSet[def.set];
      const src=SETS[def.set]&&SETS[def.set].source;
      if(z){groupe="zone";rang=z.i;zoneNom=z.nom;}
      else if(src&&src in rangTitan){groupe="titan";rang=rangTitan[src];titanId=src;}
    }else if(def.kind==="special"){
      if(IDLE_ADVENTURE_COFFRE_PENDENTIFS_V1.includes(id)){groupe="pendentif";rang=IDLE_ADVENTURE_COFFRE_PENDENTIFS_V1.indexOf(id);}   /* avant les titans : un pendentif ascendé lâché par un titan reste avec les autres pendentifs */
      else if(id in titanDe){groupe="titan";titanId=titanDe[id];rang=rangTitan[titanId];}
      else if(def.zone&&zoneParId[def.zone]){groupe="zone";rang=zoneParId[def.zone].i;zoneNom=zoneParId[def.zone].nom;}
      else if(IDLE_ADVENTURE_COFFRE_COEURS_V1.includes(id)){groupe="coeur";rang=IDLE_ADVENTURE_COFFRE_COEURS_V1.indexOf(id);}
      else if(IDLE_ADVENTURE_COFFRE_LOOTY_V1.includes(id)){groupe="looty";rang=IDLE_ADVENTURE_COFFRE_LOOTY_V1.indexOf(id);}
    }
    place[id]=Object.freeze({groupe,rang,titanId,zoneNom});
  }
  return place;
})());


/*
 * Norman (2026-09-14, urgent) : "les combats ne démarrent plus en
 * aventure." Cause : le correctif du même jour (adventurePower/
 * Toughness ne fuitent plus depuis le Basic Training) a fait
 * brutalement chuter le Power/Toughness réel du joueur à sa vraie
 * valeur (quasi nulle sans équipement d'Aventure) — le blocage dur
 * AVENTURE_TROP_FAIBLE (stats sous le "Power/Toughness conseillé" de la
 * zone) empêchait alors tout combat, y compris dans la toute première
 * zone. Vérifié sur le wiki NGU (page Adventure Mode, forum "recommended
 * power") : ces valeurs sont un CONSEIL de confort pour idler
 * automatiquement sans risque ("you can idle zones way earlier than the
 * recommendation... not absolute barriers"), jamais une condition
 * bloquante pour combattre manuellement. Le blocage dur n'aurait donc
 * jamais dû exister — retiré ici et dans startZoneFight ci-dessous,
 * "Power/Toughness conseillé" reste un simple affichage informatif.
 */
/*
 * Correctif 2026-09-14 — boss n'est plus déduit ici d'un modulo sur les
 * victoires confirmées (kills%10), qui divergeait désormais du VRAI
 * combat mené (startZoneFight tire boss aléatoirement à 25%, cf. plus
 * bas) : un combat affiché comme "🐉 Boss de zone" (PV ×3) aurait pu
 * distribuer un butin de monstre normal, ou l'inverse. ctx.forceBoss
 * (passé par resolveZoneFight, depuis s.fight.boss AVANT sa remise à
 * zéro) fait autorité quand fourni ; le modulo reste un repli pour
 * l'ancien chemin zoneKill (kill instantané, plus appelé par l'écran
 * actuel mais gardé pour compatibilité).
 */
/*
 * Norman (2026-09-18) : "il faut tout faire" (fidélité Evil/Sadistic).
 * Wiki NGU local, page "Evil difficulty", section "Differences" > "Drop
 * chance" : "Only cube root of drop chance applies for zones and titans
 * unlocked in evil difficulty." Formule donnée en %
 * (cbrt(dropchance/100)*100) ; en fraction 0-1 (déjà l'unité utilisée par
 * les 3 tirages ci-dessous), c'est mathématiquement Math.cbrt(fraction)
 * directement -- jamais une seconde conversion %/fraction. Appliqué
 * SEULEMENT aux zones Evil (z.requiredDifficulty==="difficile") : la page
 * "SADISTIC difficulty" ne documente aucune règle équivalente, jamais une
 * extrapolation non sourcée aux zones Sadistic. Le cube root AUGMENTE la
 * chance (racine d'une fraction <1 > la fraction elle-même) -- appliqué
 * avant le plafond `cap` pour que celui-ci reste la vraie borne finale.
 */















/*
 * Perf (Norman, 2026-10-02) : cette fonction normalise l'état d'Aventure ENTIER (copie profonde, nettoyage de chaque objet du sac, vérification des sets) alors
 * qu'elle n'en lit que l'équipement ; une synchro l'appelait ~460 fois (coût proportionnel au sac : ~3 s avec 450 objets). Mémo EXACT : la clé est le contenu
 * complet de l'état reçu (JSON) -- identique => même résultat (fonction pure de cet état), le moindre octet de différence => recalcul. Réutilisation limitée
 * à une opération du moteur (5 s au plus hors moteur), et une COPIE est renvoyée (les appelants peuvent modifier l'objet). SOREAL_IDLE_VERIF_BONUS=1 recalcule à chaque réutilisation et échoue si les
 * deux diffèrent (voir idle-bonus-memo-v1.test.mjs).
 */
const __equipStatsMemoV1={cle:"",valeur:null,at:0};
export function idleAdventurePerfCompteursV1(){return{...__perfCompteursV1}}
export function idleAdventurePerfRazV1(){__perfCompteursV1.normalisations=0;__perfCompteursV1.calculsEquipement=0}
/* Durée de vie du mémo = UNE opération du moteur : remis à zéro au début de chaque opération (voir runSorealIdleOperation). Le délai ci-dessous n'est qu'un filet pour les appels hors moteur. */
export function idleAdventureMemoNouvelleRequeteV1(){__equipStatsMemoV1.valeur=null}
/*
 * Équipement FIGÉ pendant un calcul en lecture seule (audit de performance, 2026-10-20 : mesuré dans le navigateur sur la sauvegarde de Norman, cette fonction était un quart du calcul d'une synchro : sa clé de mémo est le JSON de
 * l'état d'Aventure entier (44 Ko), recalculé à CHAQUE appel, une trentaine de fois par synchro). Pendant un calcul qui ne modifie jamais l'état (calcul des bonus, portée de bonus du snapshot), l'état d'Aventure est le même
 * objet du début à la fin : le résultat est calculé une fois puis recopié. Un calcul hors de ces fenêtres garde le mémo par contenu, inchangé. SOREAL_IDLE_VERIF_BONUS=1 recalcule à chaque réutilisation et vérifie que l'état n'a pas bougé.
 */
const __equipFigeV1={adv:null,valeur:null,cle:null};
export function avecEquipementFigeV1(adv,fn){
  if(!adv||typeof adv!=="object"||__equipFigeV1.adv)return fn();
  const verif=typeof process!=="undefined"&&process.env&&process.env.SOREAL_IDLE_VERIF_BONUS==="1";
  __equipFigeV1.adv=adv;__equipFigeV1.valeur=null;__equipFigeV1.cle=verif?JSON.stringify(adv):null;
  try{return fn();}finally{
    const avant=__equipFigeV1.cle;
    __equipFigeV1.adv=null;__equipFigeV1.valeur=null;__equipFigeV1.cle=null;
    if(verif&&JSON.stringify(adv)!==avant)throw new Error("SOREAL_IDLE_EQUIP_FIGE_ETAT_MODIFIE");
  }
}
/*
 * Variante LECTURE (plan design/ARCHITECTURE-CIBLE.md, étape 1 ; Norman, 2026-11-06) : mêmes valeurs, SANS copie profonde (une action en faisait ~300, 20 ms sur 100). Le résultat est PARTAGÉ et GELÉ (Object.freeze récursif) : une modification
 * accidentelle par un appelant lève une erreur franche au lieu de corrompre le mémo en silence. Réservée aux appelants qui ne font que LIRE (audités : gearSpecialsV1, nguSpeedMultiplierV1, le calcul des bonus, advanceTower, advanceLateSystems, les stats de combat).
 */
function gelerV1(o){if(o&&typeof o==="object"&&!Object.isFrozen(o)){Object.freeze(o);for(const k of Object.keys(o))gelerV1(o[k]);}return o}
export function idleAdventureEquipmentStatsLectureV47(raw){
  if(raw&&__equipFigeV1.adv===raw){
    if(__equipFigeV1.valeur===null)__equipFigeV1.valeur=idleAdventureEquipmentStatsMemoV47(raw);
    gelerV1(__equipFigeV1.valeur);
    if(typeof process!=="undefined"&&process.env&&process.env.SOREAL_IDLE_VERIF_BONUS==="1"&&JSON.stringify(idleAdventureEquipmentStatsCalculV47(raw))!==JSON.stringify(__equipFigeV1.valeur))throw new Error("SOREAL_IDLE_EQUIP_FIGE_DIVERGENT");
    return __equipFigeV1.valeur;
  }
  return idleAdventureEquipmentStatsMemoV47(raw,true);
}
/*
 * Pendant le défi, ce ne sont pas des bonus d'objets, le jeu les garde : paliers du Cube sur le butin et l'or (infinityCubeTier lit le Cube sans la garde du défi), mode Idle du set et du défi Sadistic (idleAttackPower),
 * stats permanentes de set ajoutées au personnage (AllItemListController::checkforBonuses). Audit des défis, 2026-12-07.
 */
export function idleEquipementSansObjetsV1(adv){
  const set=adv&&adv.setRewards||{},palier=idleAdventureCubeTierV1(adv&&adv.cube||{});
  return{
    power:N(set.adventurePower),toughness:N(set.adventureToughness),objetsPower:0,objetsToughness:0,hp:N(set.adventureHp),regen:N(set.adventureRegen),special:0,specialsByType:{},cubePowerContribution:0,cubeToughnessContribution:0,
    specials:{dropChancePct:N(palier.dropChancePct),goldDropsPct:N(palier.goldDropsPct),idleAttack:Boolean(set.idleAttack),idleAttackMultiplier:(set.idleAttack?1.5:1.2)*(1+Math.max(0,N(adv&&adv.idleAttackBonus)))}
  };
}
export function idleEquipementEffectifLectureV1(state){
  if(state&&state.challenge&&state.challenge.active==="noEquipment")return idleEquipementSansObjetsV1(state.adventure);
  return idleAdventureEquipmentStatsLectureV47(state&&state.adventure);
}
export function idleAdventureEquipmentStatsV47(raw){
  if(raw&&__equipFigeV1.adv===raw){
    if(__equipFigeV1.valeur===null)__equipFigeV1.valeur=idleAdventureEquipmentStatsMemoV47(raw);
    const copie=structuredClone(__equipFigeV1.valeur);
    if(typeof process!=="undefined"&&process.env&&process.env.SOREAL_IDLE_VERIF_BONUS==="1"&&JSON.stringify(idleAdventureEquipmentStatsCalculV47(raw))!==JSON.stringify(copie))throw new Error("SOREAL_IDLE_EQUIP_FIGE_DIVERGENT");
    return copie;
  }
  return idleAdventureEquipmentStatsMemoV47(raw);
}
/*
 * Clé du mémo d'équipement (plan design/ARCHITECTURE-CIBLE.md, étape 1 ; Norman, 2026-11-05 : « un calcul qui met trop de temps » : 132 clés de 60 Ko par action, 1 ms chacune) : SEULES les données que le calcul lit entrent dans la clé :
 * l'équipement porté (identifiants), les objets PORTÉS (ceux de l'inventaire dont l'identifiant est équipé, seconde arme comprise : le calcul filtre l'inventaire de cette façon, la normalisation ne regarde que les armes parmi les accessoires),
 * dualWieldRatio, bossEffectif (échelle bossRequired des objets) et res3Actif (condition du set Evidence), 2026-11-16, setRewards, permanent, cube et idleAttackBonus. Le reste de l'état d'Aventure (sac, coffre, liste d'objets, zone, filtres…, ~50 Ko) ne change jamais ce résultat : preuve par mutation de CHAQUE champ de l'état de
 * référence (idle-equipement-cle-v1.test.mjs) et SOREAL_IDLE_VERIF_BONUS=1 (chaque réutilisation du mémo est comparée à un recalcul).
 */
/* Audit de rapidité 2026-11-22 : la clé SOUS FORME DE TABLEAU (la clé du mémo des bonus l'embarque telle quelle : une seule sérialisation au lieu de sérialiser puis échapper une chaîne de 20 Ko). */
export function idleAdventureCleEquipementPartiesV1(raw){
  if(!raw||typeof raw!=="object")return null;
  const e=raw.equipment&&typeof raw.equipment==="object"?raw.equipment:{};
  const ids=new Set([e.head,e.chest,e.legs,e.boots,e.weapon,e.weapon2,...(Array.isArray(e.accessories)?e.accessories:[])].filter(Boolean));
  const portes=Array.isArray(raw.inventory)?raw.inventory.filter(x=>x&&ids.has(x.id)):[];
  /* La normalisation rejoue checkSets : les récompenses de sets dépendent de la liste d'objets (itemList), des sets complétés et du niveau de CHAQUE objet du sac (record) : ils entrent dans la clé, le sac sous forme compacte (définition, niveau). */
  /* Audit 2026-11-12 : sac à plat (définition, niveau, définition, niveau…) au lieu d'une paire par objet (450 petits tableaux par appel) ; ids dans un Set (au lieu de includes par objet). La clé change de FORME seulement : elle reste fonction de ce que le calcul lit (idle-equipement-cle-v1). */
  const sac=[];if(Array.isArray(raw.inventory))for(const x of raw.inventory){if(x){sac.push(x.definitionId,x.level)}else sac.push(0,0)}
  return [raw.version,e,portes,raw.dualWieldRatio,raw.bossEffectif,raw.res3Actif,raw.setRewards,raw.permanent,raw.cube,raw.idleAttackBonus,raw.itemList,raw.completedSets,sac];
}
export function idleAdventureCleEquipementV1(raw){
  const parties=idleAdventureCleEquipementPartiesV1(raw);
  return parties===null?null:JSON.stringify(parties);
}
function idleAdventureEquipmentStatsMemoV47(raw,lecture){
  let cle=null;
  try{cle=idleAdventureCleEquipementV1(raw)}catch(_e){cle=null}
  const maintenant=Date.now();
  if(cle!==null&&__equipStatsMemoV1.valeur!==null&&__equipStatsMemoV1.cle===cle&&maintenant-__equipStatsMemoV1.at<=5000){
    const copie=lecture?gelerV1(__equipStatsMemoV1.valeur):structuredClone(__equipStatsMemoV1.valeur);
    if(typeof process!=="undefined"&&process.env&&process.env.SOREAL_IDLE_VERIF_BONUS==="1"){
      if(JSON.stringify(idleAdventureEquipmentStatsCalculV47(raw))!==JSON.stringify(copie))throw new Error("SOREAL_IDLE_EQUIP_MEMO_DIVERGENT");
    }
    return copie;
  }
  const valeur=idleAdventureEquipmentStatsCalculV47(raw);
  if(cle!==null){
    try{__equipStatsMemoV1.valeur=structuredClone(valeur);__equipStatsMemoV1.cle=cle;__equipStatsMemoV1.at=maintenant}catch(_e){__equipStatsMemoV1.valeur=null}
    if(lecture&&__equipStatsMemoV1.valeur!==null)return gelerV1(__equipStatsMemoV1.valeur);
  }
  return valeur;
}
/*
 * Équipement EFFECTIF (Norman, 2026-10-17 : « j'ai lancé le défi sans équipement, mais j'ai toujours mes stats d'équipement ») : tant que le No Equipment Challenge est actif, aucune pièce portée ne compte (ni Power, ni
 * Toughness, ni PV, ni Regen, ni spéciaux, ni Cube), nulle part : combat, titans, ITOPOD, quêtes. Un seul point d'entrée pour tout le moteur.
 */
export function idleEquipementEffectifV1(state){
  if(state&&state.challenge&&state.challenge.active==="noEquipment")return idleEquipementSansObjetsV1(state.adventure);
  return idleAdventureEquipmentStatsV47(state&&state.adventure);
}
function idleAdventureEquipmentStatsCalculV47(raw){
  __perfCompteursV1.calculsEquipement+=1;
  const s=normalizeIdleAdventureStateV47(raw);
  const ids=[s.equipment.head,s.equipment.chest,s.equipment.legs,s.equipment.boots,s.equipment.weapon,...(s.equipment.accessories||[])].filter(Boolean);
  const equipped=s.inventory.filter(x=>ids.includes(x.id));
  /* Seconde arme : ses stats comptent à hauteur de dualWieldRatio (0,05 x niveaux des souhaits 28 et 45). */
  const arme2=s.equipment.weapon2&&!ids.includes(s.equipment.weapon2)?s.inventory.find(x=>x.id===s.equipment.weapon2):null;
  const ratio2=arme2?Math.min(1,Math.max(0,N(s.dualWieldRatio))):0;
  /*
   * Mise à l'échelle par le boss atteint (alignement sur le jeu, 2026-11-16 : equipAttackBonus 3604, equipDefenseBonus 3605, equipSpecBonus 3606) : chaque objet équipé donne
   * floor(valeur x min(1, boss effectif / bossRequired)) pour Power et Toughness (et chaque special, voir idleAdventureSpecialsByTypeV1) ; HP et Regen en sont dérivés (x3 et x0,03).
   * Boss effectif = boss tués dans le Rebirth en cours + 301 par difficulté (state.adventure.bossEffectif, posé par la synchro NGU) ; absent = aucune échelle.
   */
  const be=Number.isFinite(s.bossEffectif)?s.bossEffectif:null;
  const echelle=o=>idleBossRequisFacteurV1(o&&(o.wikiItemId||wikiItemIdAdventureV1(o.definitionId)),be);
  /* Power et Toughness : arrondi inférieur PAR OBJET, même au facteur 1 (Mathf.Floor sans condition dans 3604 et 3605, relu 2026-12-08). */
  const pw=o=>Math.floor(N(o&&o.power)*echelle(o)+1e-9);
  const tg=o=>Math.floor(N(o&&o.toughness)*echelle(o)+1e-9);
  /*
   * Objets PORTÉS seuls (arme, armures, accessoires, seconde arme x facteur), sans Cube ni stats de set : c'est tout ce que le jeu compte dans l'Attaque et la Défense PRINCIPALES
   * (InventoryController::attackBonus 3602 / defenseBonus 3603, lus par totalAttack 2133). Le mode Aventure garde, lui, Cube et sets (power / toughness ci-dessous).
   */
  const objetsPower=equipped.reduce((a,x)=>a+pw(x),0)+ratio2*pw(arme2);
  const objetsToughness=equipped.reduce((a,x)=>a+tg(x),0)+ratio2*tg(arme2);
  const basePower=objetsPower+N(s.setRewards.adventurePower);
  const baseToughness=objetsToughness+N(s.setRewards.adventureToughness);
  /*
   * hp/regen par objet (2026-09-15, Norman : "les items qu'on loot...
   * doivent procurer de la regen de vie") — dérivés directement de
   * x.power/x.toughness (×3/×0.03, règle du moteur NGU vérifiée sur ~90
   * objets, voir SET_ITEM_STATS_V1) plutôt que lus depuis x.hp/x.regen :
   * ainsi TOUT objet déjà en inventaire (créé avant ce correctif, donc
   * sans ces champs) en bénéficie immédiatement, sans migration de save.
   */
  const equippedHp=equipped.reduce((a,x)=>a+pw(x)*3,0)+ratio2*pw(arme2)*3;
  const equippedRegen=equipped.reduce((a,x)=>a+tg(x)*.03,0)+ratio2*tg(arme2)*.03;
  /*
   * La stat d'équipement doit rester canonique et indépendante de la zone.
   * Exemple réel signalé : un pantalon +0,03 HP Regen affichait +0,15 en
   * Safe Zone parce que le ×5 était appliqué ici AVANT la construction de
   * la fiche. Le multiplicateur de repos est un effet de zone, pas une
   * propriété de l'équipement : il est désormais appliqué uniquement par
   * le tick client de repos.
   */
  const specialsByType=idleAdventureSpecialsByTypeV1(equipped,be);
  if(ratio2>0)for(const [type,value] of Object.entries(idleAdventureSpecialsByTypeV1([arme2],be)))specialsByType[type]=N(specialsByType[type])+ratio2*N(value);
  const cubePowerContribution=idleAdventureCubeSoftcapV1(s.cube.power,basePower);
  const cubeToughnessContribution=idleAdventureCubeSoftcapV1(s.cube.toughness,baseToughness);
  return{
    power:basePower+cubePowerContribution,
    toughness:baseToughness+cubeToughnessContribution,
    objetsPower,
    objetsToughness,
    cubePowerContribution,
    cubeToughnessContribution,
    /* Cube BRUT (avant le plafond mou) : le seuil du plafond est recalculé avec la base complète du jeu dans idleAdventureCombatStatsV1 (audit IL 2026-11-21). */
    cubePowerBrut:N(s.cube.power),
    cubeToughnessBrut:N(s.cube.toughness),
    /* Lu dans le jeu (Character::totalAdvHP 2164 : + cubePower x 3 ; totalAdvHPRegen 2165 : + cubeToughness x 0,03), audit IL 2026-11-20. */
    hp:equippedHp+N(s.setRewards.adventureHp)+3*cubePowerContribution,
    regen:equippedRegen+N(s.setRewards.adventureRegen)+0.03*cubeToughnessContribution,
    special:equipped.reduce((a,x)=>a+N(x.special),0)+ratio2*N(arme2&&arme2.special),
    specialsByType,
    specials:{
      /* 2026-09-23 : tous les types agrégés (Resource 3, Wish/Hack/Wandoos/Augment Speed, Move Cooldowns...) sont exposés, pas seulement la liste historique ci-dessous. */
      ...specialsByType,
      /* Lu dans le jeu (Character::lootFactor, build 1260, 2026-11-15) : équipement et cube s'ADDITIONNENT ; les sets 2D (x1,0743) et Normal Bonus Accs (x1,25) sont des facteurs SÉPARÉS (idleAdventureSetRewardProductV1). */
      dropChancePct:idleAdventureCubeTierV1(s.cube).dropChancePct+N(specialsByType.dropChancePct),
      respawnReductionPct:N(s.setRewards.respawn)*100+N(specialsByType.respawnReductionPct),
      chargeMultiplier:Math.max(1,N(s.setRewards.chargeMultiplier,1)),
      idleAttack:Boolean(s.setRewards.idleAttack),
      /* Skills > Idle Mode : x1,2 (x1,5 avec le set Spoopy), majoré par les No Equipment Challenges Sadistic (x1,2 au total : 1,5 -> 1,8). */
      idleAttackMultiplier:(s.setRewards.idleAttack?1.5:1.2)*(1+Math.max(0,N(s.idleAttackBonus))),
      wandoosMeh:Boolean(s.setRewards.wandoosMeh),
      noEquipmentChallenge:Boolean(s.setRewards.noEquipmentChallenge),
      // PISTE 2 (2026-09-18) : agrégat typé des SPECIALS équipés (sType/sExtra ci-dessus), voir idleAdventureSpecialsByTypeV1.
      energySpeedPct:N(specialsByType.energySpeedPct),
      energyPowerPct:N(specialsByType.energyPowerPct),
      energyCapPct:N(specialsByType.energyCapPct),
      energyBarsPct:N(specialsByType.energyBarsPct),
      magicSpeedPct:N(specialsByType.magicSpeedPct),
      magicPowerPct:N(specialsByType.magicPowerPct),
      magicCapPct:N(specialsByType.magicCapPct),
      magicBarsPct:N(specialsByType.magicBarsPct),
      /* Lu dans le jeu (Character::totalGoldbonus 2209) : objets (bonuses[7] et [40]) et cube s'ADDITIONNENT dans UNE parenthèse (1 + objets + cube) ; audit IL 2026-11-20 (avant : deux facteurs multipliés). */
      goldDropsPct:N(specialsByType.goldDropsPct)+N(idleAdventureCubeTierV1(s.cube).goldDropsPct),
      beardSpeedPct:N(specialsByType.beardSpeedPct),
      nguSpeedPct:N(specialsByType.nguSpeedPct),
      seedGainPct:N(specialsByType.seedGainPct)
    },
    setRewards:X(s.setRewards),
    permanent:X(s.permanent)
  }
}
/*
 * Norman (2026-09-18) : "il faut tout faire" (fidélité Evil/Sadistic).
 * `difficulty`/`difficultyPeaks` (4e/5e paramètres, optionnels) --
 * propagés à unlockedZone ci-dessus pour les nouvelles zones Evil/
 * Sadistic. Seul appelant existant (idle-ngu-progression.js::
 * idleNguSnapshot) mis à jour pour les fournir ; absents = comportement
 * strictement inchangé pour tout autre appelant (une zone Evil/Sadistic
 * resterait alors verrouillée, jamais accessible par erreur).
 */
export function snapshotItemAdventureV1(o){
  const d=defById(o&&o.definitionId);
  const base=d?.kind==="set"
    ?idleAdventureBaseStatsV1(d.set,d.slot)
    :(d?.kind==="special"
      ?idleAdventureSpecialBaseStatsV1(d.id)
      :{baseP:0,baseT:0,baseS:0});
  const specialsPiece=d?.kind==="set"||d?.kind==="special"?idleAdventureSpecialsListV1(o).map(({type,value,max})=>({type,value,max})):[];
  const specialType=d?.kind==="special"?SPECIALS[d.id]?.sType:(specialsPiece.length?specialsPiece[0].type:undefined);
  return{
    ...o,
    specialsAll:specialsPiece.length?specialsPiece:undefined,
    maxed:idleAdventureNiveauEstMaxV1(o&&o.level),
    fullyMaxed:idleAdventureObjetPleinementMaxeV1(o),
    boostManque:idleAdventureBoostManquantV1(o),
    basePower:base.baseP,
    baseToughness:base.baseT,
    baseHp:base.baseP*3,
    baseRegen:base.baseT*.03,
    specialType:specialType||undefined,
    baseSpecial:base.baseS||0,
    locked:Boolean(o&&o.locked)
  };
}
export function idleAdventureSnapshotV47(raw,bosses=0,difficulty,difficultyPeaks){const s=normalizeIdleAdventureStateV47(raw);repliZonesFermeesV1(s,bosses,difficulty,difficultyPeaks);return{version:s.version,revision:Math.max(0,I(s.revision)),visualSource:"avatar-level",selectedZone:s.selectedZone,...(s.advancerZone?{advancerZone:s.advancerZone}:{}),retourSafe:s.retourSafe,lastCombatZone:s.lastCombatZone,zones:IDLE_ADVENTURE_ZONES.map(z=>({...z,unlocked:unlockedZone(z,bosses,difficulty,difficultyPeaks),visual:{source:"avatar-level",level:I(z.avatarLevel,1),fallback:"emoji"}})),/*
 * Bug trouvé en vérifiant le vrai NGU (Norman, 2026-09-10) : "je ne
 * pense pas qu'ils soient visibles dans un menu dès le début" —
 * progressionUnlocked ne vérifiait QUE la chaîne de prérequis entre
 * titans (titanGate), jamais le vrai seuil "boss #X requis" du wiki NGU
 * (ex. GRB=boss 58) — un joueur niveau 1 voyait donc GRB avec un bouton
 * "Affronter" actif, qui échouait ensuite avec TITAN_VERROUILLE côté
 * serveur au clic. Un titan n'est réellement accessible que si les DEUX
 * conditions sont vraies.
 */
titans:IDLE_ADVENTURE_TITANS.filter(t=>(!t.hiddenWhenFlag||titanGate(s,t))&&(!t.secret||I(s.titans[t.id]?.kills)>0||(I(bosses)>=I(t.boss)&&titanGate(s,t)))).map(t=>({...t,progressionUnlocked:I(bosses)>=I(t.boss)&&titanGate(s,t)&&titanDifficulteOkV1(t,difficulty),visual:{source:"avatar-level",level:I(t.avatarLevel,1),fallback:"emoji"},state:X(s.titans[t.id]||{kills:0,nextAt:0}),...(I(bosses)>=I(t.boss)&&titanGate(s,t)&&titanDifficulteOkV1(t,difficulty)?{combat:titanCombatSnapshotV1(t.id),capacites:IDLE_TITAN_COMBAT_V1[t.id]?.capacites||[],nomComplet:IDLE_TITAN_COMBAT_V1[t.id]?.nom||t.name}:{})})),/*
 * Norman (2026-09-18, en direct, capture d'écran de son propre Tutorial
 * Cube) : "je vois que mon tutorial cube n'a toujours pas de stats
 * special." Cause confirmée (2e partie, côté client cette fois) :
 * basePower/baseToughness sont déjà exposés ici pour que le client
 * calcule lui-même le plafond X/MAX (basePower*q) -- specialType/
 * baseSpecial n'existaient pas du tout, donc afficherDetailsObjetAdventureIdleV138_
 * (Soreal_Idle_UI.html) ne pouvait montrer qu'un nombre brut "Special: X"
 * générique (jamais un vrai plafond, jamais le vrai label wiki comme
 * "Energy Speed"), et seulement quand item.special>0 -- rien du tout pour
 * un Tutorial Cube dont .special valait encore 0 (voir le correctif
 * plancher sBase juste au-dessus dans cleanItem). specialType (d.sType,
 * ex. "energySpeedPct") et baseSpecial (base.baseS, plafond au niveau 0 --
 * même convention que basePower/baseToughness) permettent désormais au
 * client de reproduire EXACTEMENT le même calcul X/MAX que pour Power/
 * Toughness, avec le vrai label.
 */
inventory:X(s.inventory).map(snapshotItemAdventureV1),trash:s.trash?snapshotItemAdventureV1(s.trash):null,coffreSlots:idleAdventureCoffreSlotsV1(s).filter(x=>x&&x.decouvert),equipment:X(s.equipment),itemList:Object.fromEntries(Object.entries(X(s.itemList)).map(([k,v])=>[k,{...v,maxed:idleAdventureNiveauEstMaxV1(v?.maxLevel),fullyMaxed:Boolean(v?.fullyMaxed)}])),itemCatalog:idleAdventureCatalogueObjetsConnusV1(s),setCatalog:idleAdventureCatalogueSetsConnusV1(s),completedSets:X(s.completedSets),setRewards:X(s.setRewards),unlockItems:X(s.unlockItems),unlockFlags:X(s.unlockFlags),/* Cadenas du Greasy Nerd : la prochaine lettre et son boss, SEULEMENT une fois la Maman vaincue (idle-nerd-secret-v1.js, anti-spoil) */...(nerdCadenasAttenduV1(s)?{titan7Cadenas:nerdCadenasAttenduV1(s)}:{}),skillState:X(s.skillState),cube:X(s.cube),cubeTier:idleAdventureCubeTierV1(s.cube),fight:X(s.fight),inventorySlots:X(syncInventorySlotsAdventureV2(s)),inventoryCapacity:inventoryCapacityAdventureV1(s),inventoryUsed:inventoryUsedAdventureV1(s),accessorySlotsCapacity:accessorySlotsCapacityAdventureV1(s),theEnd:idleTheEndSnapshotV1(s),secondWeaponUnlocked:secondeArmeDebloqueeAdventureV1(s),dualWieldRatio:N(s.dualWieldRatio),stats:idleAdventureEquipmentStatsV47(s)}}
/*
 * Anti-spoil (règle n°2 d'AGENTS.md, audit du 2026-10-10, IDLE-AUDIT-GP-001) : le catalogue d'objets et celui des sets ne contiennent que ce que le joueur connaît : objets déjà vus (itemList), possédés (sac, coffre, corbeille)
 * et les sets dont il a au moins une pièce ou qu'il a complétés. Avant, un joueur neuf recevait les 406 objets et les 47 sets du jeu (noms, statistiques, bonus, récompenses de complétion).
 */
function idleAdventureDefinitionsConnuesV1(s){
  const ids=new Set(Object.keys(X(s.itemList)));
  const ajoute=(it)=>{if(it&&it.definitionId)ids.add(String(it.definitionId));};
  (Array.isArray(s.inventory)?s.inventory:[]).forEach(ajoute);
  ajoute(s.trash);
  (Array.isArray(s.coffreSlots)?s.coffreSlots:[]).forEach((x)=>ajoute(x&&x.item));
  return ids;
}
function idleAdventureCatalogueObjetsConnusV1(s){
  const ids=idleAdventureDefinitionsConnuesV1(s);
  const catalogue=Object.fromEntries(Object.entries(IDLE_ADVENTURE_ITEM_CATALOG_V1).filter(([id])=>ids.has(id)));
  /* Death Note (288) : les phrases de son infobulle (liste composée par la page, drapeaux dans unlockFlags) ; seulement une fois l'objet obtenu (anti-spoil). */
  if(catalogue.deathNote)catalogue.deathNote={...catalogue.deathNote,textes:{...IDLE_DEATH_NOTE_TEXTES_V1}};
  return catalogue;
}
function idleAdventureCatalogueSetsConnusV1(s){
  const ids=idleAdventureDefinitionsConnuesV1(s);
  const sets=new Set(Object.keys(X(s.completedSets)));
  for(const id of ids){const def=IDLE_ADVENTURE_ITEM_CATALOG_V1[id];if(def&&def.set)sets.add(String(def.set));}
  const equipement=Object.entries(SETS).filter(([id])=>sets.has(id)).map(([id,d])=>[id,{id,name:d.name,source:d.source,slots:[...d.slots],reward:X(d.reward)}]);
  /*
   * Sets d'objets hors équipement (Graine, Nombre, Aisselle, cœurs…) : jusqu'ici absents du catalogue, donc « Set complété : seed » sans nom ni bonus, et rien dans la Collection (Norman, 2026-10-30 : « j'ai eu un popup comme quoi j'avais complété le set seed, mais je ne retrouve l'information nulle part »).
   * ANTI-SPOIL : un set d'objets n'est révélé qu'une fois un de ses objets obtenu (ou le set complété) ; la liste d'objets envoyée ne contient que ceux déjà vus (jamais le total).
   */
  const complets=X(s.completedSets);
  const objets=Object.entries(SETS_OBJETS_V1).filter(([id,d])=>complets[id]||d.items.some((i)=>ids.has(i))).map(([id,d])=>[id,{id,name:d.name,source:"objets",slots:[],items:d.items.filter((i)=>ids.has(i)||complets[id]),reward:X(d.reward)}]);
  return Object.fromEntries(equipement.concat(objets));
}
export function applyIdleAdventureActionV47(raw,p={},ctx={},t=Date.now()){const s=normalizeIdleAdventureStateV47(raw),a=String(p.action||p.mode||"");if(ctx&&ctx.bosses!==undefined&&a!=="selectZone")repliZonesFermeesV1(s,ctx.bosses,ctx.difficulty,ctx.difficultyPeaks);const clientMutationId=String(p.clientMutationId||"").slice(0,160);if(clientMutationId){const deja=s.recentClientMutations.find(x=>x&&String(x.id)===clientMutationId);if(deja){syncInventorySlotsAdventureV2(s);return{state:s,result:deja.result==null?deja.result:X(deja.result),duplicate:true}}}let result;if(a==="selectZone"){const z=IDLE_ADVENTURE_ZONES.find(x=>x.id===p.zone);if(!z||!unlockedZone(z,ctx.bosses,ctx.difficulty,ctx.difficultyPeaks))throw Error("ZONE_VERROUILLEE");/* Un combat de TITAN se livre en Zone sûre : choisir une zone, Zone sûre comprise, l'arrête (Norman, 2026-10-12 : « j'ai choisi Zone sûre et le combat contre le titan continuait »). Le délai du titan n'est pas touché, comme pour une défaite. */if(s.fight.active&&(s.fight.zone!==z.id||s.fight.titanId)){/* Fuite devant un titan (bouton Aventure, Zone sûre…) : annoncée dans « En direct » (Norman, 2026-10-14). */if(s.fight.titanId)fluxTitanV1(s,"flees",s.fight.titanId);s.fight=X(base().fight)}s.selectedZone=z.id;result={zone:z.id}}else if(a==="addItem"){const d=defById(p.definitionId);if(!d)throw Error("DEFINITION_INVALIDE");result=add(s,d.kind==="set"?item(`i${s.serial++}`,d.set,d.slot,p.level):special(d.id,p.level))}else if(a==="merge")result=merge(s,String(p.a),String(p.b));else if(a==="equip"){/* No Equipment Challenge (page Challenges) : « No equipment bonuses for you! » -- pendant le défi on ne peut rien équiper. *//* Norman (2026-10-17) : pendant le défi on PEUT mettre et enlever des pièces ; elles ne comptent simplement pas (voir idleEquipementEffectifV1). */result=equip(s,String(p.id),String(p.slot),p.caseIndex)}else if(a==="unequip")result=unequip(s,String(p.id),p.targetIndex);else if(a==="boost"&&p.toCube===true)result=cube(s,String(p.boostId),ctx);else if(a==="boost")result=applyBoost(s,String(p.boostId),String(p.targetId),ctx);else if(a==="cube")result=cube(s,String(p.boostId),ctx);else if(a==="discard")result=discard(s,String(p.id||p.itemId));else if(a==="setLock")result=setLockAdventureV1(s,String(p.id||p.itemId),p.locked);else if(a==="trashPut")result=trashPutAdventureV1(s,String(p.id||p.itemId));else if(a==="trashRecover")result=trashRecoverAdventureV1(s);else if(a==="coffreDeposer")result=coffreDeposer(s,String(p.id||p.itemId));else if(a==="coffreRetirer")result=coffreRetirer(s,String(p.id||p.itemId));else if(a==="reorderInventory")result=reorderInventoryAdventureV2(s,String(p.sourceId||p.id),String(p.targetId||""),p.targetIndex);else if(a==="zoneKill")result=rollKill(s,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats}));else if(a==="startZoneFight")result=startZoneFight(s,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats,restHp:p.restHp}));else if(a==="startTitanFight")result=startTitanFight(s,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats,restHp:p.restHp}),t,String(p.titan||p.titanId),String(p.difficulty||""));else if(a==="resolveZoneFight")result=resolveZoneFight(s,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats,fightTitanId:p.titanId,fightTitanStartedAt:p.titanStartedAt,titanSansCoup:p.titanSansCoup===true,exploderSurvived:p.exploderSurvived===true,glopsUtilises:p.glopsUtilises}),t);else if(a==="loseZoneFight")result=loseZoneFight(s,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats,fightTitanId:p.titanId,fightTitanStartedAt:p.titanStartedAt,exploderSurvived:p.exploderSurvived===true,glopsUtilises:p.glopsUtilises}));else if(a==="titan")result=titan(s,String(p.titan||p.titanId),Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats}),t,String(p.difficulty||""));else if(a==="titanFound")result=titanFound(s,String(p.titan||p.titanId),t,ctx);else if(a==="consumeUnlock")result=consume(s,String(p.item||p.itemId));else if(a==="useUnlockItem")result=useUnlockItem(s,String(p.itemId||p.id||""));else if(a==="assembleExile")result=exileUtiliserPieceV1(s,String(p.itemId||p.id||""));else if(a==="makeGlop")result=glopFabriquerV1(s,String(p.itemId||p.id||""));else if(a==="consumeSkillItem")result=consumeAdventureSkillItemV1(s,String(p.id||p.itemId),t);else if(a==="transformAdventureItem")result=transformAdventureItemV1(s,String(p.id||p.itemId),ctx);else if(a==="setBeastMode")result=setBeastModeAdventureV1(s,p.enabled);else if(a==="setAutoKillTitans")result=setAutoKillTitansV1(s,p.enabled);else if(a==="setAutoKillTitan")result=setAutoKillTitanV1(s,p.id||p.titan,p.enabled,Object.assign({},ctx,{stats:p.stats||ctx.stats||ctx.adventureStats}));else if(a==="setAdvancerZone")result=setAdvancerZoneV1(s,p.zone);else if(a==="setTitanVersion")result=setTitanVersionV1(s,p.id||p.titan,p.difficulty);else if(a==="useMove69")result=useMove69AdventureV1(s,t);else if(a==="theEndPlay")result={endings:idleTheEndPlayV1(s,t).endings};else throw Error("ACTION_AVENTURE_INCONNUE");s.revision=Math.max(0,I(s.revision))+1;if(clientMutationId){s.recentClientMutations.push({id:clientMutationId,result:result==null?result:X(result),revision:s.revision});if(s.recentClientMutations.length>64)s.recentClientMutations=s.recentClientMutations.slice(-64)}syncInventorySlotsAdventureV2(s);return{state:s,result}}
