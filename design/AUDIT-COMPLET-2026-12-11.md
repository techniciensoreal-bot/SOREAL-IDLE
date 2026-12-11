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

### 3. Redessin forcé non transparent (règle n°4, faible)
`__auditerRedessinIdleV1__` signale, sur des menus mis à jour en direct : scène de l'ITOPOD entièrement remplacée, attributs perdus sur la Machine temporelle (`data-tm-*`, `title`, `aria-valuenow`), barre de vie et image du joueur remplacées sur le Combat de boss, 11 éléments remplacés sur Yggdrasil. En observation normale (9 s par menu), aucun élément n'a disparu : à reproduire avant de corriger.

### 4. Détails
- `cloudflare/src/idle-media-v1.js` contient un octet nul écrit tel quel : les outils de recherche traitent le fichier comme binaire. Le remplacer par `\u0000`.
- Le dépôt n'a pas de `package.json` : Node va lire celui du dossier personnel pour décider du format des modules (avertissement à chaque test ou banc).
- Démarrage : 310 scripts et feuilles, 9,2 Mo bruts (2,5 Mo compressés), plus le moteur (1,9 Mo). Mis en cache ensuite. En hausse depuis le 2026-11-09 (231 scripts, 6,2 Mo).
- Dépôt git : 664 Mo.

## Non couvert par cet audit
Fidélité des formules face au code du jeu d'origine ; exe et APK ; liens avec SOREAL APP et TV ; voix ; présence des sauvegardes quotidiennes dans R2 ; fluidité sur un vrai téléphone ; parcours complet d'un joueur neuf (couvert seulement par les tests) ; les chantiers de structure de `design/AUDIT-COHERENCE-2026-11-09.md`, non réexaminés un par un.
