# Audit complet du 2026-12-11

Version auditée : commit `ee0bae1c` (en ligne, version Cloudflare `d80190eb`). Les points 1 et 2 ont été corrigés ensuite.

## Résultats mesurés

| Contrôle | Résultat |
|---|---|
| Suite de tests (1 522 fichiers) | 0 échec |
| Audit d'architecture | aucun dépassement de seuil (les dettes sont au plafond : 2 508 `!important`, 102 `setInterval`, 98 feuilles de style injectées par JS) |
| Dépendances livrées (`npm audit`) | 0 faille |
| Dépendances de fabrication de l'exe | 13 failles (1 critique `cross-spawn`, 1 haute `tar`), toutes dans la chaîne `electron-builder`, non livrées aux joueurs |
| Routes sensibles en ligne, sans identifiants | refusées (401 / 403 / 404), clés de fichiers piégées refusées (400) |
| Moteur (banc local) | état complet 25 ms, action 14 ms, retour après 6 h d'absence 41 ms |
| Interface, partie d'essai, ordinateur | 19 menus ouverts, aucune erreur console, aucun « NaN » / « undefined » à l'écran |
| Interface, largeur téléphone (375 px) | 18 menus, aucun débordement horizontal, aucune erreur |
| Pseudos et noms des autres joueurs (fil, chat, ITOPOD) | échappés ; le pseudo est validé par le serveur |

## À corriger

### 1. Protection contre l'inclusion dans un autre site : absente en ligne (sécurité, moyenne, corrigé)
La réponse de `/` n'a ni `Content-Security-Policy`, ni `frame-ancestors`, ni `no-store`. Le code qui les pose (`cloudflare/src/idle-worker-entry-v1.js`, branche `/` et `/index.html`) n'est jamais exécuté : Cloudflare sert le fichier statique avant le Worker. Un autre site peut donc afficher le jeu dans un cadre invisible et piéger des clics d'un joueur connecté.
Correctif appliqué : en-têtes posés dans `cloudflare/public/_headers` pour `/`, avec les mêmes origines autorisées (TV et APP).

### 2. Textes restés en français quand le jeu est en anglais (corrigé)
- Réels : trois récompenses du Trou sans fond, des info-bulles (bouton « Cap » de l'Entraînement de base, de la Magie du sang, des NGU : le bouton était exclu de la traduction, info-bulle comprise) et quelques libellés (classeur de cartes, journal, ITOPOD).
- Faux positif : les noms de la page NGU restés en français venaient du serveur de test local, qui ne transmettait pas la langue au moteur (corrigé aussi). Le jeu en ligne n'était pas touché.

### 3. Redessin forcé (règle n°4) : reproduit, rien de visible, non modifié
La Machine temporelle retire exprès les attributs de son compte à rebours à chaque rendu (le code en direct les repose) ; la scène de l'ITOPOD est refaite à chaque nouvel ennemi et lors d'un redessin complet, pas à intervalle régulier ; la barre de vie du Combat de boss n'est redessinée que sur une action ; Yggdrasil ne se reproduit plus.

### 4. Détails
- Corrigés : octet nul de `idle-media-v1.js` ; format des modules déclaré (`cloudflare/src/package.json`) ; signe « % » affiché en double ; faille critique des outils de fabrication de l'exe (verrou de dépendances) ; versions des actions de déploiement.
- Restent : 12 failles de fabrication (11 moyennes, 1 haute), corrigeables seulement en changeant de version majeure d'`electron-builder`.
- Démarrage : 310 scripts et feuilles, 9,2 Mo bruts (2,5 Mo compressés), plus le moteur (1,9 Mo). Dépôt git : 664 Mo.

## Second passage (même jour)
- Exe : fenêtre isolée (pas de Node dans la page, bac à sable), liens extérieurs filtrés, mises à jour signées et vérifiées fichier par fichier. Le contrôle des chemins du manifeste ne refusait pas la barre inverse : corrigé.
- APK : mises à jour signées, accès aux fichiers coupé, pas de trafic en clair. Le débogage de la page par câble USB est resté activé dans la version distribuée : à couper à la prochaine reconstruction de l'APK.
- SOREAL APP : même version de protocole ; son instantané liste encore trois opérations retirées, auxquelles le serveur répond toujours comme avant.
- Joueur neuf : introduction, premiers menus (rien de verrouillé visible) et premier combat sans erreur ; en anglais, une seule étiquette restait en français (corrigée).

## Non couvert par cet audit
Fidélité des formules face au code du jeu d'origine ; liens avec SOREAL TV ; voix ; présence des sauvegardes quotidiennes dans R2 ; fluidité sur un vrai téléphone ; parcours d'un joueur neuf au-delà du début ; les chantiers de structure de `design/AUDIT-COHERENCE-2026-11-09.md`, non réexaminés un par un.
