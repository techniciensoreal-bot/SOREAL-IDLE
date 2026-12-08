/*
 * Compteurs de la page « Miscellaneous Statistics » du jeu (MiscStatsDisplay::updateMiscStats, build 1260) que le moteur ne tenait pas.
 *
 *  - Or total gagné (Stats.totalGold, Character::addGold 2224) : chaque versement d'Or passe par gagnerOrV1. Un écart de solde ne suffit pas : la Time Machine produit et
 *    les Augmentations dépensent dans le même calcul.
 *  - AP total gagné (Arbitrary.curLifetimePoints, Character::addAP 2225 / 2226 et LootDrop::itopodDrop 534) : hausse du solde depuis la dernière observation ; le seul achat en AP
 *    (Boutique AP) passe par depenserApV1, qui compte d'abord les gains en attente.
 *  - Plus gros coup (Stats.highestDamageDealt, PlayerController::damageText 702) : coups d'Aventure joués dans la page, envoyés avec la fin du combat.
 *  - Titans vaincus (Stats.titansDefeated, AdventureController::enemyDeath 157 et Character::adventureOfflineProgress 2239) et boss vaincus au total
 *    (Stats.bossesDefeated, BossController::advanceBoss 1546) : déduits de ce que la partie tient déjà, aucun compteur nouveau.
 *
 * Partie d'avant ces compteurs : ils partent de ce qui est certain (l'Or en stock et jeté au Trou, l'AP en stock), jamais d'une estimation.
 * Aucun champ horodaté. Noms sans « Last » : le chargement d'une partie par fichier décale les champs de temps (idle-partie-fichier-v1.js).
 */
import { numV1 as num, entierV1 as int } from "./idle-outils-v1.js";

const positif = (v) => Math.max(0, num(v, 0));

function assurerTotalOrV1(state) {
  const r = state.records;
  if (r.totalGoldEarned !== undefined) return;
  const jete = positif(state.systems?.moneyPit?.data?.totalGoldTossed);
  const produit = positif(state.systems?.timeMachine?.data?.producedThisRun);
  r.totalGoldEarned = Math.max(positif(state.currencies?.gold) + jete, produit);
}

/* Verse de l'Or au joueur et le compte dans le total gagné. */
export function gagnerOrV1(state, gain) {
  if (state.records) assurerTotalOrV1(state);   /* AVANT le versement : le point de départ ne doit pas déjà contenir ce gain */
  state.currencies.gold += gain;
  if (state.records && gain > 0) state.records.totalGoldEarned = Math.min(Number.MAX_VALUE, state.records.totalGoldEarned + gain);
}

/* AP gagné qui n'est pas encore dans le total (gains depuis la dernière observation). */
function apEnAttenteV1(state) {
  const r = state.records || {};
  const solde = positif(state.currencies?.ap);
  return r.apVu === undefined ? 0 : Math.max(0, solde - positif(r.apVu));
}

export function totalApGagneV1(state) {
  const r = state.records || {};
  return r.apVu === undefined ? positif(state.currencies?.ap) : positif(r.totalApEarned) + apEnAttenteV1(state);
}

/* Observation des totaux (à chaque normalisation de l'état). */
export function suivreTotauxV1(state) {
  const r = state.records;
  if (!r) return;
  assurerTotalOrV1(state);
  r.totalApEarned = totalApGagneV1(state);
  r.apVu = positif(state.currencies?.ap);
}

/* Dépense d'AP : les gains en attente sont comptés avant, la dépense ne retire rien du total. */
export function depenserApV1(state, cout) {
  if (state.records) {
    state.records.totalApEarned = totalApGagneV1(state);
    state.records.apVu = positif(state.currencies.ap);
  }
  state.currencies.ap -= cout;
  if (state.records) state.records.apVu = positif(state.currencies.ap);
}

export function noterPlusGrosCoupV1(state, degats) {
  const v = Number(degats);
  if (!state.records || !Number.isFinite(v) || !(v > positif(state.records.highestHit))) return;
  state.records.highestHit = Math.floor(v);
}

/*
 * Les douze titans que le jeu compte : ni Tippi ni le Traitor, ni les gardiens des chaînes secrètes. Walderp ne compte qu'à sa forme finale (waldoDefeats >= 4 :
 * les quatre premières victoires ne comptent pas).
 */
const TITANS_COMPTES_V1 = Object.freeze(["t1", "t2", "t3", "t4", "t5", "t6", "nerd", "godmother", "t7", "hungers", "lobster", "amalgamate"]);
export function titansVaincusV1(adventure) {
  const titans = adventure && adventure.titans && typeof adventure.titans === "object" ? adventure.titans : {};
  return TITANS_COMPTES_V1.reduce((total, id) => total + Math.max(0, int(titans[id]?.kills, 0) - (id === "t5" ? 4 : 0)), 0);
}

/*
 * Boss vaincus au total, renaissances comprises : le compte par boss (idle-victoires-boss-v1.js, tenu depuis le 2026-10-30) et, avant lui, au moins une victoire pour chaque
 * boss jusqu'au plus haut vaincu (ils se battent dans l'ordre). Jamais plus que ce qui est prouvé.
 */
export function bossVaincusTotalV1(victoiresBoss, plusHaut) {
  const compte = victoiresBoss && typeof victoiresBoss === "object" ? victoiresBoss : {};
  const record = Math.max(0, int(plusHaut, 0));
  let total = 0;
  for (let n = 1; n <= record; n++) total += Math.max(1, int(compte[String(n)], 0));
  for (const [cle, v] of Object.entries(compte)) if (Number(cle) > record) total += Math.max(0, int(v, 0));
  return total;
}
