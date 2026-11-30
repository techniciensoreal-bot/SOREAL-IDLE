# Audit 2026-11-30 : Titans, Garderie (Daycare), MacGuffins

Périmètre : sous-menus d'Aventure TITANS, GARDERIE / DAYCARE, MACGUFFINS. Lecture seule (seul ce fichier est écrit). Méthode : lecture de `titans-v1.js`, `titans-combat-ecran-v1.js`, `titans-comportements-v1.js`, `walderp-cachette-v1.js`, `exile-glop-v1.js`, `daycare-page-v1.js`, `daycare-skin-popup-v1.js`, `macguffins-v1.js`, des parties titans de `ui-combat-2-v1.js` / `ui-aventure-1-v1.js` / `meta-progression-v130.js`, du moteur (`idle-adventure-combat.js`, `idle-adventure-zones.js`, `idle-titans-combat-v1.js`, `idle-daycare-v1.js`, `idle-daycare-skins-v1.js`, `idle-macguffins-v1.js`), recoupée avec l'IL du jeu (`scene/il.mjs` : `EnemyAI::Update` 243, `theButcherAI` 264, `guardianAI` 280, `isGodmother` 273, `isExile` 274, `isNerd` 272) et avec les audits `design/audit-code-jeu/` (que je ne répète pas : les statistiques de combat des 14 titans, les délais, l'or/EXP/AP/PP/QP, les seuils P/T/R d'auto-kill y sont déjà classés CONFORMES).

Niveau de confiance noté pour chaque constat : certain (lu dans le code, ligne citée), probable (déduit de plusieurs lectures), à vérifier (hypothèse non exécutée). Je n'ai lancé aucun serveur ni modifié aucun fichier.

---

## (a) Résumé : les 10 constats les plus graves

1. **TIT-01 (Majeur, incohérence UI/moteur)** : la case « Auto-kill » d'un titan se coche et l'interface annonce « Auto-kill actif : il sera vaincu tout seul… » alors que le moteur exige EN PLUS la Régénération (`autoKillR`) et, pour UUG, le drapeau `ringOfApathyMaxed`. Le joueur qui a Puissance et Endurance mais pas la Régénération voit un titan « auto-tué » qui ne l'est jamais. Aucun texte, aucun test ne couvre `autoKillR` dans `titanAutoKillPossibleV1`.
2. **EFF-01 (Majeur, effet serveur)** : toute action du périmètre (lancer un combat de titan, résolution victoire/défaite, auto-kill, poser/reprendre un bocal, changer d'apparence, équiper/fusionner/jeter un fragment, lancer un sort de Blood) passe par un canal unique asynchrone (`idleMetaBusyV130`) : l'interface ne montre RIEN avant la réponse du moteur local (sons, popups, bocal, liquide, case cochée), file d'attente de 12 actions sondée toutes les 60 ms, action perdue en silence si `!SOREAL_SESSION`. Le moteur est local mais l'interface se comporte comme si elle attendait un serveur.
3. **TIT-02 (Majeur, effet serveur)** : l'écran « Un Titan approche » s'affiche AVANT que le moteur ait accepté `startTitanFight` ; si la demande est refusée ou perdue, l'écran plein écran reste jusqu'à 12 s (`ANNONCE_MAX_MS`) sans combat, et l'erreur est masquée dessous. L'image du titan est de plus « révélée » (`marquerVu`) avant l'acceptation.
4. **MAC-01 (Majeur, anti-spoil)** : `macguffinSnapshotV1` envoie dès le déblocage les 22 types (nom, effet, zone/titan de drop de TOUS les fragments, même jamais obtenus), `permanent` à 22 clés et `bloodSpells.*.minimum` : la taille de la liste révèle le total (règle n°2, « la taille d'une liste ne doit pas révéler un total »). Le commentaire du moteur dit le contraire (« ni types… tant que les MacGuffins ne sont pas découverts » : vrai seulement AVANT le déblocage).
5. **TIT-03 (Majeur, anti-spoil)** : le texte de capacité du PRÊTRE D'EXILÉ (`idle-titans-combat-v1.js:25`) dit « le Sceau de l'Exilé porté en arme est la clé » : il donne la solution de la chaîne secrète de l'Exilé sur la carte du titan. Même famille : IT HUNGERS (« chaque GLOP du sac… », ligne 22) annonce la GLOP avant la quête secrète. À faire valider par Norman.
6. **GAR-01 (Majeur, anti-spoil)** : « Détail des bonus » de la Garderie liste Blind Normal / Evil / Sadistic, Troll Evil, Daycare Speed Boost, Hack, Digger, Fibonacci, souhait, perk… même à 0 (« Emplacements : boutique EXP 0 · Blind Normal 0 · Troll Evil 0 · perk 0 »), ce qui révèle l'existence de 4 sources d'emplacements et de défis non découverts.
7. **TIT-04 (Majeur, incohérence jeu)** : SKELETON GUARDIAN (type 12) : l'IL dispatche vers `guardianAI` (croissance additive `1 + growCount/100`, AUCUN premier coup ×1,5 car le dispatch précède `firstStrike`). SOREAL ne lui donne aucune croissance (`possede('skeleton')` faux → état titan nul) et lui applique le premier coup ×1,5 (`ui-combat-2-v1.js:1451`) ; sa carte affiche pourtant « Sa puissance croît de 1 % à chaque attaque ».
8. **TIT-05 (Mineur→Majeur, incohérence texte/comportement)** : ROCK LOBSTER affiche « Il faut commencer le combat avec au moins 3 objets « papier » équipés, sinon… le combat est impossible » : le moteur ne le vérifie pas (`startTitanFight` n'a aucun contrôle ; `idle-adventure-zones.js:643` le dit « non modélisé »). Le texte promet une règle absente.
9. **TIT-06 (Mineur, règle n°6)** : la difficulté choisie par titan (`choixPalier`) et le titan déplié (`ouvert`) ne vivent que dans des variables de page : perdus au rechargement, donc pas liés au compte (règle n°6) ; chaque redémarrage remet « Easy » sur la carte de La Bête / Exile / Amalgamate, et le bouton « Affronter » lance alors la difficulté affichée.
10. **MAC-02 (Mineur, incohérence)** : le compte à rebours des sorts de Blood (`macguffins-v1.js:129`) compare `readyAt` (heure DU SERVEUR du moteur) à `Date.now()` de l'appareil au lieu de `__SOREAL_IDLE_HEURE_V1__()` (règle n°7, « changer l'horloge ne change rien ») : horloge décalée = bouton « Lancer » faux et recharge fausse.

---

## (b) Liste de couverture

Audité en profondeur (lu en entier) : `titans-v1.js`, `titans-combat-ecran-v1.js`, `titans-comportements-v1.js`, `walderp-cachette-v1.js`, `exile-glop-v1.js`, `daycare-page-v1.js`, `daycare-skin-popup-v1.js` (appels et sondage), `macguffins-v1.js`, `idle-titans-combat-v1.js`, `idle-daycare-v1.js`, `idle-daycare-skins-v1.js`, `idle-macguffins-v1.js` (en-tête, catalogue, snapshot, actions), `idle-adventure-combat.js` (startTitanFight, resolveZoneFight, loseZoneFight, titan, titanFound, titanGate, auto-kill en ligne et hors ligne, butin, délais, `setAutoKillTitanV1`, `titanAutoKillPossibleV1`), `idle-adventure-zones.js` (définitions des titans l. 534-720), `idle-ngu-snapshot.js` (filtre anti-spoil des titans), `idle-adventure-v47.js` (liste des titans envoyée, dispatch des actions).

Audité par sondage ciblé : `ui-combat-2-v1.js` (boucle de combat de titan l. 1376-1680), `ui-aventure-1-v1.js` (résolution, garde de fin de combat, bascule Aventure/Titans), `meta-progression-v130.js` (canal d'envoi, file, retombées), `musique-titan-v1.js` / `garderie-zoom-v1.js` / `garderie-bocaux-*` / `etagere-*` / `reapparitions-v1.js` / `apparition-boss-v1.js` (uniquement timers, appels réseau, localStorage ; `reapparitions-v1.js` et `apparition-boss-v1.js` ne concernent pas les titans).

Vérifié dans l'IL : `EnemyAI::Update` (dispatch par type), `theButcherAI` (tirage 1..7, paralysie 4 s, saignement +2, seuil 10), `guardianAI`, `isNerd/isGodmother/isExile` (types 18-21 / 23-26 / 28-31 : Consigliere 22 et Prêtre 27 N'appartiennent PAS aux IA Godmother/Exile).

Non audité (à faire dans un autre passage) : détail des 11 apparences et des 6 formes de bocaux par apparence (`garderie-bocaux-formes-a/b/c`, `etagere-*` : rendu SVG, yeux, paupières, queues) ; `album-titans-v1.js` ; `cadenas-nerd-v1.js` ; réalité de chaque capacité face à l'IL pour Walderp, Beast, Nerd, Godmother, Exile, It Hungers, Amalgamate, Tippi, Traitor (déjà couvertes par `ia-ennemis-titans.md`, non refaites) ; contenu des tests (lus seulement par grep) ; traduction anglaise (`traduction-anglais-dict-v1.json`) des textes de ces menus ; exécution réelle (aucun serveur lancé).

---

## (c) Constats

### Titans

**TIT-01 | Majeur | incohérence UI/moteur | certain**
Fichiers : `cloudflare/public/modules/titans-v1.js:525-556, 161-172` ; `cloudflare/src/idle-adventure-combat.js:1050-1067` (`titanAutoKillPossibleV1`), `:381, :399, :405, :409` (`advanceTitanAutoKillV1`).
Description : `autoKillCochable`, `seTueTout`, `ligneAutoKill` (client) et `titanAutoKillPossibleV1` (moteur, refus `AUTOKILL_STATS_INSUFFISANTES`) ne comparent que Puissance et Endurance. `advanceTitanAutoKillV1` exige aussi `N(stats.regen) >= autoKillR` (UUG 14 000, Walderp 150 000, titans 6 à 12 par palier) et, ligne 381, `s.unlockFlags[d.flag]` (UUG : `ringOfApathyMaxed`). Aucun fichier du client ne contient `autoKillR` (grep sur `cloudflare/public`).
Preuve : `idle-titan-autokill-offline.test.mjs:76-80` fige « regen 149 999 : Walderp n'est pas auto-tué » ; `idle-titan-autokill-stats-requises-v1.test.mjs` ne teste que P/T. Un joueur avec P/T suffisants et une Régénération insuffisante coche la case, voit « 🤖 Auto-kill actif… » (vert), l'icône 🤖 verte sur la tuile, le bouton Titans éteint (`disponible` exclut `seTueTout`), et le titan n'est jamais tué : il ne peut plus non plus être lancé à la main sans décocher.
Correctif : passer `regen` (et le drapeau UUG) à `titanAutoKillPossibleV1`, exposer `autoKillR` dans la carte, l'afficher dans « il te manque… » et dans `seTueTout` ; étendre le test de stats requises à la régénération. Mettre à jour le commentaire périmé `idle-adventure-combat.js:350-356` (« le Health Regen… n'est jamais vérifié »), faux depuis l. 399.

**TIT-01b | Mineur | incohérence | certain**
`idle-adventure-combat.js:386` : l'auto-kill EN LIGNE lit encore le réglage global `autoKillTitansEnabled` (« le vieux réglage global reste valable pour les titans jamais réglés »), alors que l'action `setAutoKillTitans` (`idle-adventure-v47.js:402`) n'a AUCUN site d'appel client (grep `public` : 0). Un compte ancien avec le drapeau à vrai auto-tue en ligne des titans dont la carte n'affiche ni case cochée ni icône (`seTueTout` exige `state.autoKill===true`). Correctif : migrer le drapeau global vers `st.autoKill` une fois puis retirer la lecture, ou le faire lire par l'interface.

**TIT-02 | Majeur | effet serveur | certain**
Fichiers : `titans-v1.js:466-484` (`lancerCombatTitan_`), `titans-combat-ecran-v1.js:118, 418-443` (`annoncer`, `ANNONCE_MIN_MS=1700`, `ANNONCE_MAX_MS=12000`), `meta-progression-v130.js:178-186`.
Description : `lancerCombatTitan_` appelle `annoncer()` puis `marquerVu(id)` PUIS envoie `startTitanFight` ; l'écran (z-index 100003, plein écran) ne se retire que quand `afficher()` voit un combat actif (`finirAnnonce`) ou au bout de 12 s. Si le moteur refuse (`TITAN_EN_REAPPARITION` par un état périmé, `TITAN_CACHE`, `TITAN_VERROUILLE`…), si l'action est perdue (`actionMetaNoyauIdleV130_` retourne en silence quand `!SOREAL_SESSION` ou si le canal est occupé et la file pleine), ou si un 2e clic est dédoublonné (<700 ms), le joueur voit « ⚠ ALERTE ⚠ Un Titan approche… » jusqu'à 12 s sans rien, le toast d'erreur étant dessous. Le premier clic « C'est parti » révèle aussi l'image du titan avant acceptation. Le combat tourne pendant l'écran (la 1re attaque du titan arrive à 1 × cadence, 2 s) : jusqu'à 1,7 s d'écran imposé où le joueur ne peut pas agir.
Correctif : lancer l'annonce à la réponse positive du moteur (ou la retirer sur toute réponse d'erreur), `marquerVu` seulement après acceptation, supprimer le minimum de 1,7 s ou le faire courir avant le démarrage des horloges du combat.

**TIT-02b | Mineur | effet serveur | certain**
`titans-combat-ecran-v1.js:472-476` : l'écran d'adieu attend « le serveur n'a pas encore confirmé la victoire » puis, après 2,5 s, affiche le délai de base. Commentaire et boucle de 30 essais × 200 ms hérités du modèle serveur. Avec le moteur local la confirmation est quasi immédiate ; à simplifier (lire `nextAt` calculé localement, ou calculer `cooldown` réduit via `idleAdventureTitanCooldownMsV1`).

**TIT-03 | Majeur | anti-spoil | certain (contenu), à valider (décision)**
`idle-titans-combat-v1.js:25` (PRIEST OF EXILE) « le Sceau de l'Exilé porté en arme est la clé » ; `:22` (IT HUNGERS) « chaque GLOP du sac le rend vulnérable… » ; `:16` (UUG) « sauf si tu portes l'Anneau d'Apathie » ; `:24` (AMALGAMATE) « le niveau Brutal exige un anneau d'Apathie ». Ces textes sont affichés dans « 📜 Capacités » dès que la carte est visible (`titans-v1.js:217-220`). Le texte du Prêtre donne la solution d'une chaîne secrète (`design/audit-code-jeu/antlers-wahwee.md`). Aucune exception de la règle n°2 ne couvre ces lignes. Correctif : réduire la capacité du Prêtre à « Disparaît dans un rayon de lumière noire. » ; décider avec Norman pour GLOP / Anneau.

**TIT-04 | Majeur | incohérence jeu | certain (IL), probable (code)**
IL : `EnemyAI::Update` (243) → type 12 → `guardianAI` (280) : `growCount++`, `attack(1 × (1 + growCount/100))`, aucun passage par `firstStrike`. SOREAL : `titans-comportements-v1.js` n'a pas d'entrée `skeleton` (ni `priest`, `consigliere`, `nerdmom`, qui sont, eux, des types ordinaires 27, 22, 14 avec premier coup ×1,5 : conformes) ; `ui-combat-2-v1.js:1195-1196` (`api.possede`) → pas d'état titan → ni croissance, et `ui-combat-2-v1.js:1451` applique 1,5 × la cadence au premier coup (`titanComportementsIdleV1_(fight)?1:1.5`). La carte (`idle-titans-combat-v1.js:28`) promet « Sa puissance croît de 1 % à chaque attaque ». Le fallback `attaqueTitan` « titan inconnu : croissance 1 % » (`titans-comportements-v1.js:328`) est donc INATTEIGNABLE pour tous les ids du moteur (code mort, voir CM-05). Correctif : ajouter `skeleton:{note,tour:croissance simple}` dans `TITANS` et traiter `skeleton` comme titan (pas de ×1,5).

**TIT-05 | Mineur | incohérence texte/comportement | certain**
`idle-titans-combat-v1.js:23` (ROCK LOBSTER « 3 objets papier… combat impossible ») : aucune vérification dans `startTitanFight` ni dans `titans-comportements-v1.js` ; `idle-adventure-zones.js:643` reconnaît « non modélisé ». Même défaut, plus léger : `:15` (Jake) et `:13` (GRB) décrivent « 1 chance sur 5 / sur 7 » sans la condition « au moins 10 attaques depuis la dernière » que le code applique (`titans-comportements-v1.js:69, 104`) ; `:29` (Tippi) « sans butin connu » ne mentionne pas la nuée de rats pourtant simulée. Et `titans-v1.js:219` affiche « les capacités spéciales… pas encore simulées » pour les 4 leurres (`SorealTitanComportementsV1.note()` renvoie '' hors table) alors que la 1re phrase de `skeleton` est censée l'être. Correctif : aligner les textes sur le comportement (ou implémenter la règle des 3 papiers, jeu à relire dans l'IL).

**TIT-06 | Mineur | règle n°6 | certain**
`titans-v1.js:187` (`choixPalier`), `:250` (`ouvert`) : variables de page. Au rechargement, tous les sélecteurs de difficulté reviennent à `Object.keys(t.difficulties)[0]` = « easy » et le titan déplié se referme. Règle n°6 : « ne rien garder seulement en mémoire de page ». Correctif : clés `soreal_idle_titan_palier_v1` / `soreal_idle_titan_ouvert_v1`, ou mieux, dernière difficulté lancée côté moteur.

**TIT-07 | Mineur | effet serveur / perf | certain**
Minuteries permanentes : `titans-combat-ecran-v1.js:497` (`suivre` toutes les 250 ms, partout, y compris hors Aventure : appelle `combat()` → `aventureMetaIdleV47_(etat)` à chaque passage), `musique-titan-v1.js:252` (500 ms), `titans-v1.js:487` et `:515` (1 s, la 2e relit `aventureMetaIdleV47_` toutes les secondes tant qu'une carte est dans le DOM, c.-à-d. tant que la vue Titans est ouverte, même repliée), `daycare-skin-popup-v1.js:267` (1,5 s, toujours). Remplaçables par un événement à la réception de l'état (l'état est local) ; le commentaire de `masquer()` reconnaît « appelé 4 fois par seconde ».

**TIT-08 | Mineur | incohérence | à vérifier**
`ui-aventure-1-v1.js:2231` : `sansCoup: !(REG.idleTitanAttaquesV1>1)`. Le compteur est incrémenté AU DÉBUT du tour du titan (`ui-combat-2-v1.js:1585`, avant le coup), donc après la 1re attaque il vaut 1 et `>1` reste faux : le succès « Defeat X before they can attack even once » est accordé après UNE attaque reçue. À confirmer par le test (peut-être voulu : `idleTitanAttaquesV1` compte aussi le tour avorté). Comparer à `=== 0` / `<1`.

**TIT-09 | Mineur | incohérence | certain**
`titans-v1.js:15-27` : `PUISSANCE_INSUFFISANTE` (« Montez vos stats… ») n'est plus levée par `startTitanFight` (règle du 2026-11-24 : plus de refus) ; elle ne sort que de l'action `titan` (kill instantané) qui n'a aucun appelant client (voir CM-01). `LIBELLES_PALIERS` existe en double (`titans-v1.js:28`, `titans-combat-ecran-v1.js:21`). `titans-v1.js:589` exporte `cleVariante`, `textes`, `seTueTout` sans lecteur (certain pour `textes`, `cleVariante` ; `seTueTout` seulement en interne).

**TIT-10 | Mineur | anti-spoil (réseau) | certain**
`idle-adventure-v47.js:352` : la liste des titans est construite par `({...t, ...})` : pour un titan accessible, la réponse contient tout l'objet de définition (`autoKillP/T/R`, `idleP/T`, `secret`, `requiresTitan`, `drop` = « stillBeatingHeart », « incriminatingEvidence », « severedUnicornHead »…, et pour Walderp les `forms` des 5 formes avec leurs seuils d'auto-kill dès la forme 1). L'interface n'en montre rien, mais l'anti-spoil du moteur dit « uniquement ce qui est découvert ». Correctif : liste blanche des champs envoyés (comme `combat` / `capacites` / `nomComplet`).

**TIT-11 | Mineur | cohérence temps | certain**
`titans-combat-ecran-v1.js:288` lit `Date.now()` pour l'état des effets, quand le reste du module utilise `__SOREAL_IDLE_HEURE_V1__` (`maintenant()` ligne 450). Sans conséquence si le tick du combat utilise aussi `Date.now()` (à vérifier), incohérent sinon.

**TIT-12 | Cosmétique | incohérence | certain**
`COULEURS` (`titans-combat-ecran-v1.js:24`) et `fondTitan` (`:41`) n'ont pas d'entrée pour `priest`, `skeleton`, `nerdmom`, `consigliere` : couleur de repli et fond de feuille de style. Cohérent mais à noter.

### Garderie / Daycare

**GAR-01 | Majeur | anti-spoil | certain (contenu), à valider (décision)**
`daycare-page-v1.js:256-262`. « Détail des bonus » liste toujours : Blind Normal, Daycare Kitty's Blessing, Daycare Speed Boost, équipement, Fibonacci, souhait, Blind Evil, Blind Sadistic, Digger, Hack, et la ligne « Emplacements : boutique EXP · Blind Normal · Troll Evil · perk », avec leurs valeurs à ×100 %/0. Les 4 sources d'emplacements et les défis Blind/Troll Evil/Sadistic sont révélés avant d'être connus (règle n°2 : ni prix, ni condition). `macguffins-v1.js:145` fait l'inverse (ne liste que `>0`). Correctif : n'afficher que les lignes dont la valeur ≠ neutre.

**GAR-02 | Mineur | incohérence valeur affichée / moteur | certain**
`daycare-page-v1.js:260` n'inclut pas `speedParts.cards` (cartes « Vitesse du Daycare »), pourtant multiplié dans `speedMultiplier` (`idle-daycare-v1.js:535-537`). La somme des facteurs détaillés n'égale plus « Vitesse ×… » dès qu'une carte est active.

**GAR-03 | Mineur | effet serveur | certain**
`daycare-page-v1.js:305-308, 375-398` : `daycarePlace`/`daycareRemove`/`daycareSkin` n'ont aucun rendu optimiste : le bocal n'apparaît qu'à la réponse (qui provoque un `rendreIdleEtat_` complet de la page, `meta-progression-v130.js:285`). `__garderieSkinV1__` verrouille tous les clics pendant `verrouGlisse` = glissement + 8 s d'attente (`attente`, ligne 347) : si l'action est refusée ou perdue (`!SOREAL_SESSION`, file pleine) le sélecteur d'apparence est bloqué 8 s sans retour. Le panneau « Reprendre ? » est fermé immédiatement (`majPopup`) avant le résultat.

**GAR-04 | Mineur | incohérence | certain**
`daycare-page-v1.js:253` : « Temps par niveau » et « Vitesse » sont des pourcentages (×85,00 %). Le moteur expose aussi `effectiveHoursPerLevel` (affiché par bocal). Les deux unités cohabitent sur la même page (« 1 niveau / 7 h 36 min » et « ×85 % »). Cosmétique, pas un bug.

**GAR-05 | Mineur | incohérence | certain**
`daycare-page-v1.js:75-84` : le bouton « Garderie » des fiches est caché si `level>=100` ; le moteur (`idleDaycarePlaceV1`) accepte un objet de niveau 100 (il clamp à 100 et le place). `deposerNonMaxe` et le Coffre dépendent d'une logique parallèle (`it.fullyMaxed`). Cohérent aujourd'hui par choix d'interface ; aucun test garde l'équivalence client/moteur.

**GAR-06 | Cosmétique | incohérence | certain**
`idle-daycare-skins-v1.js:38, 66-68` : « condition = null → jamais possédé (non publiée) » : aucun skin n'a `condition:null` (tous ont un objet), donc `if (!c) return false` est inatteignable. Le skin `tchernobyl` est lié au « boss 296 (Tippi la Souris du Tutoriel) » (ligne 19-20, 47) : le boss 296 du menu Fight Boss n'est pas le titan Tippi (accessible dès 295 dans le jeu, `idle-adventure-zones.js:687`) ; l'audit du 2026-11-20 (E2) dit de ne PAS toucher ce 296 : seul le commentaire est ambigu.

**GAR-07 | Cosmétique | incohérence temps | certain**
`idle-daycare-v1.js:723` : `secondsInDaycare` utilise `Date.now()` dans le snapshot ; le client ajoute `Date.now()-derniereDAt` (`daycare-page-v1.js:411`). Cohérent entre eux ; incohérent avec la règle n°7 (heure du serveur) seulement si l'horloge de l'appareil est fausse (`placedAt` vient du moteur, qui lui lit `Date`). Peu grave.

### MacGuffins

**MAC-01 | Majeur | anti-spoil | certain**
`idle-macguffins-v1.js:818-820, 839-840` : une fois `unlocked`, `types` renvoie les 22 types avec `nom`, `effet`, `zone`, `titan` (nom du titan ou de la zone qui lâche chaque fragment) ; `permanent` a 22 clés ; `bloodSpells.alpha/beta.minimum` (1e9 / 1e6) sont envoyés même sans le perk. `macguffins-v1.js:111-117` filtre l'AFFICHAGE, mais la taille/les noms sont dans la réponse (règle n°2). Correctif : n'envoyer que les types découverts (permanent > 0, équipé, en réserve, `sourceDropped`) ; `minimum` seulement si `unlocked`.

**MAC-02 | Mineur | règle n°7 | certain**
`macguffins-v1.js:129` : `maintenant=Date.now()` comparé à `readyAt` (moteur : heure du serveur = horloge + écart). Utiliser `__SOREAL_IDLE_HEURE_V1__()` comme `titans-v1.js:202` et `walderp-cachette-v1.js:69`. Test à ajouter : horloge de l'appareil décalée de 2 h, bouton « Lancer » inchangé.

**MAC-03 | Mineur | effet serveur | certain**
`macguffins-v1.js:39-52` : les 6 actions (`equip`, `unequip`, `mergeAll`, `discard`, `bloodAlpha/Beta`) attendent la réponse ; le bouton « Équiper » est désactivé selon l'état précédent (`slotsLibres`, `typesEquipes`) : deux clics rapides (<700 ms) sur « Équiper » du même fragment sont dédoublonnés par la file (`meta-progression-v130.js:122`), ce qui est voulu, mais deux « Équiper » sur deux fragments de types différents partent l'un derrière l'autre via la file 60 ms avec un état affiché périmé entre les deux (le 2e peut être refusé : `typesEquipes` / slot plein).

**MAC-04 | Mineur | anti-spoil | probable**
`macguffins-v1.js:123` : « 🗺️ Zone : X → <fragment> : n / 1000 kills » nomme le fragment de la zone en cours avant sa 1re obtention, et « aucune zone à fragment en cours (1000 kills par fragment) » annonce la mécanique du compteur avant que le joueur ait vu un fragment. À valider (c'est le principe même de la page MacGuffins, déjà ouverte).

**MAC-05 | Cosmétique | code mort | certain**
`macguffins-v1.js:145` : le 3e élément des triplets de `blocSlots` (maximum 2, 3, 1, 11…) n'est jamais lu (le `filter` ne regarde que `l[1]`). Le commentaire dit « sans maximum ». À retirer. `ZONES` (ligne 36) mélange des noms français (« Égouts ») et anglais du jeu (« The Beardverse », « Pretty Pink Princess Land »).

**MAC-06 | Cosmétique | incohérence doc | certain**
`idle-macguffins-v1.js:1-31` : l'en-tête cite le wiki comme « source unique des valeurs » (règle n°0 : le jeu gagne). Les audits `macguffins-sang-coeurs.md` et `cartes-macguffins-titans-succes.md` ont recoupé avec le jeu ; l'en-tête devrait le dire.

### Effets « comme sur un serveur » (transversal)

**EFF-01 | Majeur | effet serveur | certain**
`meta-progression-v130.js:96-129, 178-193` : un seul canal (`idleMetaBusyV130`) pour TOUTES les actions de jeu (aussi celles du chemin en arrière-plan) ; une action envoyée pendant qu'une autre est en vol est empilée (12 max, la plus ancienne perdue au-delà : `shift()` ligne 124) et relue par un `setTimeout` de 60 ms ; `actionCombatZoneMetaV1_` exempte `startZoneFight/resolveZoneFight/loseZoneFight/zoneKill` (abandonnées plutôt que mises en file). Les soldes et la page ne changent qu'APRÈS `appelerProgressionIdleCloudflareV1_` (réponse du Worker local), avec rendu complet (`rendreIdleEtat_`) sauf cas particuliers. Dans mon périmètre : `startTitanFight`, `setAutoKillTitan`, `resolveZoneFight`, `loseZoneFight` (fin de titan envoyée par `envoyerResolutionAdventurePendingV2_`, avec garde de 15 s `garderFinCombatLocaleIdleV1_` et état « combat inactif local / actif moteur » à raccorder), `titanFound`, `daycarePlace/Remove/Skin/SkinVu`, `macguffin.*`. Les opérations elles-mêmes sont bien locales (`agirProgressionSorealIdle` est dans `OPERATIONS_DE_JEU_V1`, `idle-local-sync-v1.js:236`, et dans `LOCALES`) ; je n'ai trouvé aucun `fetch` ni appel réseau dans les modules du périmètre. Aucune action de ce périmètre ne dépense de l'or : EXP (boutique, emplacements de garderie), AP et fragments uniquement.
Correctif : appliquer l'effet en local avant l'envoi (état optimiste synchrone) pour les actions sans aléa (équiper, poser un bocal, cocher auto-kill, changer d'apparence), n'utiliser la file que pour la persistance ; supprimer le verrou de 8 s ; mesurer le temps réel entre clic et rendu avant de décider.

**EFF-02 | Mineur | effet serveur | probable**
`ui-aventure-1-v1.js:2203-2208` : la fin d'un combat de titan (victoire locale) n'existe pour le moteur qu'à la réception de `resolveZoneFight` ; tant que `idleFinCombatLocaleV1` n'est pas remis à 0, une réponse « ancienne » est réécrite pour garder le combat local inactif, avec repli à 15 s. Le moteur garde un 2e état du combat (`s.fight`) que la page ne fait que déclarer vaincu : si `resolveZoneFight` est refusé (`COMBAT_TITAN_TROP_COURT`, `COMBAT_TITAN_AUTRE`, `ZONE_CHANGEE_PENDANT_COMBAT`), aucune relance : le combat peut redevenir actif PV pleins après 15 s, le butin perdu. À vérifier par un test qui force un refus.

### Code mort / exports sans effet

**CM-01 | Cosmétique | code mort | certain** : l'action `titan` (kill instantané, `idle-adventure-v47.js:402`, ligne « a==="titan" ») n'a aucun appelant dans `cloudflare/public` (seuls `startTitanFight` et `setAutoKillTitan` sont envoyés). Elle porte ses propres seuils (`PUISSANCE_INSUFFISANTE`), ses tests (`idle-audit-securite-stats-serveur-v1`, `idle-adventure-titans-*`) et ce message d'erreur. Niveau de confiance : certain pour `public/` ; à vérifier pour `SOREAL-APP` (règle de chantier de l'AGENTS : un grep dans ce seul dépôt ne suffit pas).
**CM-02 | Cosmétique | CSS mort | certain** : `titans-combat-ecran-v1.js:159-163, 208-210` : `.tcv-retour`, `.tcv-ji`, `.tcv-pied`, `.tcv-fuir` (+ `:active`) ne sont émis par aucun HTML (`construire` ne les crée pas). Aussi `.tcv-emoji`/`.tcv-etat` sont utilisés (OK). Exports `journal`, `quitter`, `simuler`, `construire`, `echelleTitan` : seuls les tests les lisent (à vérifier pour `quitter`).
**CM-03 | Cosmétique | CSS/JS mort | certain** : `daycare-page-v1.js` : `.gd-liste`, `.gd-note`, `.gd-niv`, `.gd-info(.gd-petit)`, `.gd-reprendre`, `.gd-reserve`, `.gd-choix-cadre`, `@keyframes gd-pose-note` et `.gd-pose-note` (lignes 529, 598-603, 606, 626) n'ont plus de HTML (commentaire ligne 190 : « plus de liste de notes ni de boutons sous le chat ») ; `bocalHtml/bocalVide` renvoient `note:''`, `id`, `nom`, `niveau`, `depart`, `progression`, `prochain`, `pos` jamais lus par l'appelant (`cases.map(c=>c.pot)`, ligne 247-248). (Les classes `.gd-niv-*` restent utilisées par `garderie-zoom-v1.js` et `garderie-bocaux-formes-v1.js` : ne pas les retirer.)
**CM-04 | Cosmétique | code mort | probable** : `titans-v1.js:391-401` (`page(j)`) n'est lu que par le `case 'titans'` de `ui-menus-v1.js:1678-1682`, alors que « le menu Titans n'existe plus » (en-tête de `section`) ; confirmer qu'aucun id de menu `titans` n'est atteignable (`menuDisponibleIdleV28_`).
**CM-05 | Cosmétique | code mort | certain** : `titans-comportements-v1.js:328` (branche « titan inconnu ») et `ui-combat-2-v1.js:1196` : `possede(id)` filtre déjà tous les titans sans définition ; la branche n'est jamais exécutée (cf. TIT-04, qui devrait la rendre utile).
**CM-06 | Cosmétique | export sans importeur | certain** : `idle-bete-secret-v1.js` (`IDLE_BETE_OBJETS_V1`, `IDLE_BETE_SECONDES_*`, `IDLE_BETE_NIVEAU_ANNEAU_V1`, `IDLE_BETE_ETAGE_ITOPOD_V1`, `beteNuV1`, `beteSqueletteButinV1`, `beteIndice*V1`), `idle-marraine-secrete-v1.js` (`IDLE_MARRAINE_OBJETS_V1`, `IDLE_MARRAINE_NIVEAU_NOTE_V1`), `idle-glop-v1.js` (`IDLE_GLOP_OBJETS_V1`, `IDLE_GLOP_MESSAGE_FABRIQUEE_V1`, `IDLE_GLOP_MESSAGES_RECETTE_V1`) : exportés mais sans aucun importeur hors du fichier (usage interne possible : à vérifier au cas par cas avant de retirer le `export`).
**CM-07 | Cosmétique | clé mal rangée | probable** : `soreal_idle_titan_vu_v1:<nom>:<id>` (`titans-v1.js:179`) contient le nom du joueur : un renommage de compte ou un nom vide au premier chargement (`__nomJoueurIdleV1__` pas prêt) fait perdre les « titans vus » (images de nouveau remplacées par « ? »). Règle n°6 : état du moteur plutôt que clé de page.

---

## (d) Décisions documentées rencontrées (ne pas traiter comme des bugs)

- Chaîne SOREAL t1 → t2 → t3 → UUG (`requiresTitan` / `requiresKills`, `idle-adventure-zones.js:535-537`), assumée comme ralentissement (« invention SOREAL déjà assumée »).
- 2026-11-24 (Norman) : un titan débloqué s'affronte toujours, stats conseillées = information (`startTitanFight`, `titans-v1.js:458-465`).
- 2026-11-29 : le verrou « Anneau d'Apathie au maximum » ne vaut plus que pour le kill instantané ; le combat de UUG se lance (`idle-adventure-combat.js:899`). (Attention TIT-01 : le même drapeau reste lu par l'auto-kill, ligne 381.)
- 2026-10-13 : images de titans remplacées par « ? » tant qu'aucun combat (`titanVu`).
- 2026-10-14/15 : écran de combat dédié, annonce « Un titan approche », écran d'adieu, journal dans l'écran, fond par titan (`titans-combat-ecran-v1.js`).
- 2026-10-10 : bouton Titans fermé « ??? » avec seul numéro de boss (exception de la règle n°2).
- 2026-10-14 : auto-kill non cochable sans les stats ; 2026-10-11 : butin en ligne de l'auto-kill, hors ligne sans objet.
- 2026-11-13 : cache-cache de Walderp comme dans le jeu (opacités et 3 min lues dans le jeu, menu déduit côté client, position/taille « SOREAL »).
- 2026-11-16 : chaînes secrètes Squelette gardien, Prêtre d'Exilé, Consigliere, Maman du Nerd (leurres) ; 2026-11-14 : types d'ennemis poison/paralysie/explosion.
- Règle ITOPOD parallèle, PP réduits, « Appliquer » : hors périmètre.
- Garderie : apparences chat (conditions non publiées par le wiki : or/chauve-souris/noël/tchernobyl/pirate/nega, décidées par Norman le 2026-10-31) ; durées « j h min » (2026-11-01) ; plus de liste sous le chat (2026-10-30) ; 6 bocaux de formes différentes par apparence (2026-11-01) ; popup « Reprendre ? » avec avertissement (2026-10-31) ; liquide arc-en-ciel et boucles parfaites (règle n°3) ; l'onglet Garderie n'existe que débloquée.
- Fragments de MacGuffin dans la garderie à 2 h/niveau sans plafond 100 (lu dans le jeu, 2026-11-16) ; fragments hors inventaire d'Aventure (« écart assumé », en-tête `idle-macguffins-v1.js:17`).

---

## (e) Idées de tests de garde

1. `idle-titan-autokill-regen-coherence-v1` : pour chaque titan à `autoKillP`, `titanAutoKillPossibleV1(s, d, {power, toughness, regen: autoKillR-1})` doit être faux ET `seTueTout(t)` (client sur faux navigateur) faux ; avec `regen = autoKillR` vrai ; UUG sans `ringOfApathyMaxed` : idem.
2. `idle-titan-capacites-texte-vs-code-v1` : pour chaque id de `IDLE_TITAN_COMBAT_V1` avec `capacites` non vides, vérifier qu'il existe soit une entrée `TITANS[id]` (comportements) soit un contrôle explicite ; échouer si un texte contient « Il faut commencer le combat avec… » sans test correspondant, ou si un titan du moteur n'a pas d'entrée et pas d'exception documentée (skeleton).
3. `idle-titan-skeleton-guardian-ia-v1` : `attaqueTitan('skeleton', neuf(...))` croît de 1 % par attaque ; le premier coup n'est pas à 1,5 × la cadence (`ui-combat-2-v1.js`).
4. `idle-titan-annonce-refus-v1` : `startTitanFight` refusé (réapparition) : l'écran `#ttnAnnonceV1` disparaît en moins de 500 ms, `marquerVu` non appelé.
5. `idle-anti-spoil-macguffins-snapshot-v1` : joueur avec 1 fragment découvert : `types.length === 1`, `Object.keys(permanent).length === 1`, aucun `minimum` de sort sans perk ; même contrôle pour `titans` (liste blanche des champs, jamais `drop`/`forms` d'une forme non vue).
6. `idle-anti-spoil-garderie-detail-v1` : sur un compte sans Blind/Troll/souhait/perk, le HTML de `etagere(j)` ne contient ni « Blind », ni « Troll », ni « Sellout », ni « Fibonacci ».
7. `idle-macguffins-heure-serveur-v1` : horloge de l'appareil décalée de ±2 h (`__SOREAL_IDLE_ECART_V1__`), l'état « Lancer » / « Recharge » du sort ne change pas.
8. `idle-titan-prefs-compte-v1` : le palier choisi et le titan déplié survivent à un rechargement (clés `soreal_idle_*_v1`).
9. `idle-garderie-actions-sans-attente-v1` : cliquer sur « Placer » puis lire le DOM dans la même tâche : le bocal est posé sans attendre la réponse du Worker (après correctif EFF-01) ; verrou de skin levé à la première réponse, même en erreur.
10. `idle-titan-resolution-refusee-v1` : forcer `COMBAT_TITAN_AUTRE` à la résolution, vérifier que la page ne relance pas un combat PV pleins après 15 s (EFF-02).
11. `idle-cartes-vitesse-garderie-detail-v1` : la somme (produit) des facteurs listés dans « Détail des bonus » égale `speedMultiplier` avec une carte Daycare active (GAR-02).
12. Garde d'import : tout export de `idle-*-secret-v1.js` / `idle-glop-v1.js` sans importeur externe doit être listé dans une liste blanche (CM-06).
