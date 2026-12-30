/*
 * Numéro de CONSTRUCTION du moteur (2026-12-30). Une application hors ligne restée ancienne (APK) a relu la partie du compte et l'a renvoyée : tout ce qu'elle ne connaissait pas a disparu (chats du daycare,
 * portrait, 5e victoire contre Walderp). `etatVersion` n'avait pas bougé et ne protégeait rien. Depuis, chaque envoi porte le numéro du moteur qui a calculé la partie et le serveur refuse ce qui est sous le minimum.
 * RÈGLE : dès qu'un changement ajoute une donnée gardée dans la partie ou une valeur qu'un ancien moteur effacerait (nouveau chat, nouveau portrait, nouveau champ), MONTER les deux numéros (AAAAMMJJnn).
 * Le test idle-moteur-ancien-refuse-v1 le rappelle (référence tests/references/moteur-construction-v1.json).
 */
export const MOTEUR_CONSTRUCTION_V1 = 2026123001;
export const MOTEUR_MINIMUM_V1 = 2026123001;
