/*
 * Rattrapage hors ligne : UNE seule définition (avant : trois copies alignées à la main, voir l'historique du correctif docs/HORS-LIGNE.md point 3).
 * Utilisée par idle-ngu-catalogues.js (EARLY_GAME_MAX_OFFLINE_SECONDS), idle-runtime-config.js (PROGRESSION_HORS_LIGNE_MAX_SECONDES, plafondHorsLigneSorealIdle_),
 * idle-basic-training.js (valeur de repli) et idle-ngu-systemes.js (plafond de la synchro NGU).
 */
/* Audit du code du jeu (2026-11-16, design/audit-code-jeu/hors-ligne.md §0) : le jeu borne l'écart à 31 536 000 s (1 an) ; aucun plafond de 24 h ni de 30 j. */
export const PLAFOND_HORS_LIGNE_SECONDES_V1 = 365 * 24 * 60 * 60;
/* Défis sans progression hors ligne (wiki, page Challenges : « Offline progress disabled » pour le Troll Challenge, le 24 Hour Challenge et le 100 Levels Challenge). */
export const DEFIS_SANS_HORS_LIGNE_IDS_V1 = Object.freeze(["twentyFourHours", "hundredLevels", "troll"]);
/* Lu dans le jeu (Character::addOfflineProgress, build 1260) : pendant ces défis, une absence ne donne RIEN (la méthode sort avant d'avancer quoi que ce soit, minuteurs compris ; seuls le
 * tour quotidien et le Muffin ont avancé). Une absence = au moins 5 minutes sans calcul, le même seuil que le reste du hors ligne ; en dessous c'est du jeu (onglet en arrière-plan compris). */
export const SEUIL_ABSENCE_DEFIS_SECONDES_V1 = 5 * 60;
export function absenceSansHorsLigneV1(defiActif, secondes) {
  return DEFIS_SANS_HORS_LIGNE_IDS_V1.includes(defiActif) && Number(secondes) >= SEUIL_ABSENCE_DEFIS_SECONDES_V1;
}
