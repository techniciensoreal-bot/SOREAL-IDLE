# Audit 2026-11-30 : Combat de boss, Entraînement de base / avancé, Augmentations, Machine temporelle, Magie du sang

Lecture seule. Aucun fichier source, test ni configuration modifié. Les 323 tests du périmètre (noms contenant augment, machine, blood, sang, basic-training, bt, boss, nuke, combat, fight, borne, victoire, advanced, entrainement, tm, rituel, barres) ont été rejoués : **323 sur 323 passent** (donc aucun test « rouge » ne signale un comportement périmé ; les constats « test périmé » ci-dessous sont des trous de couverture, pas des échecs).

Niveaux de confiance : **certain** (lu et recoupé), **probable** (lu, un chemin dynamique non exclu), **à vérifier** (hypothèse).
Les décisions « Norman (date) » / « choix SOREAL » sont listées en (d), pas comme bugs.

---

## (a) Résumé : les 10 constats les plus graves

1. **CMB-03 (Majeur, famille 3)** : toute la victoire d'un boss repose sur un protocole « prédiction client puis confirmation serveur » conçu pour 1 à 4 s de latence : sondage `synchroniserJeuIdleV7_(true)` toutes les 400 ms pendant 15 s, Fight « retenu » jusqu'à 20 s avec le toast « Victoire en cours de confirmation », coup final ordonné après 2 600 ms. Le moteur est local : le jeu se comporte encore comme un client qui attend un serveur et ajoute jusqu'à 400 ms de quantification avant le boss suivant.
2. **ENT-01 (Majeur, anti-spoil)** : `basicTrainingSnapshotV411` envoie TOUTES les compétences de Basic Training (noms, caps, seuils, valeurs de base) ; seul le client coupe la liste (`groupeBasicTrainingIdleV120_`). AGENTS règle n°2 : « les listes envoyées par le serveur ne contiennent que ce qui est découvert ».
3. **CMB-01 (Majeur)** : le bouton NUKE (et le blindage animé) s'ouvre sur une condition de stats seulement ; le moteur refuse aussi un boss d'index < 124 jamais vaincu en Normal, le niveau requis et la fin des boss. Le moteur expose pourtant `nukePossible`, utilisé uniquement par l'Auto Nuker. Le clic donne alors un message faux (CMB-02).
4. **GEN-01 (Majeur, famille 3)** : toutes les actions « meta » (rituels, sorts de sang, Machine temporelle, achats) passent par UN canal sériel `idleMetaBusyV130` : file de 12 au maximum (la plus ancienne est jetée), relance toutes les 60 ms, et le résultat (solde de sang, rendu) n'apparaît qu'à la réponse.
5. **AUG-01 (Majeur, perf)** : après CHAQUE réponse d'allocation, `reconcilierAllocRapideV1_` reconstruit la chaîne HTML complète de la page Augmentations (`pageAugmentationsIdleV48_`) et déclenche le rendu de Blood Magic, même si ces pages ne sont pas affichées, uniquement pour leurs effets de bord (repères).
6. **MAC-03 (Majeur, famille 3, avec MAC-04, AT-01, AUG-03)** : la Machine temporelle en attente d'Or, les barres d'Augments « en attente » et l'Entraînement avancé à la cible forcent des synchros complètes (`synchroniserJeuIdleV7_(true)`) toutes les 150 à 600 ms (le délai est divisé par 10 en mode local) : le Worker, qui traite un appel à la fois, est occupé en continu et retarde les clics.
7. **CMB-06 (Majeur, famille 3)** : Fight, Fuite, choix du boss, équipement, achats : file « rapide » avec délais de 35 / 70 / 120 ms et un seul lot en vol (drapeau `idleFastNetworkBusyV60`) ; un Fight ne part pas tant qu'un ordre précédent n'est pas validé.
8. **MAG-01 (Majeur, code mort)** : la page « Magie » (sorts de mana, `pageMagieIdleV90_`, `lancerSortIdleV90_`, achats de sorts) n'est atteignable depuis aucun menu : `IDLE_MENUS_V1` ne contient pas `magie`. Plusieurs centaines de lignes et 3 opérations du protocole n'ont d'appelant que dans cette page.
9. **ENT-03 (Mineur, code mort partiel)** : `basic-training-stability-v121.js` cherche le menu actif dans l'attribut `onclick` des boutons avec `__menuIdleV28__('…')`, mais les boutons appellent `__menuClicIdleV1__`. `trainingActive_()` vaut donc toujours faux : la branche qui jette le `joueur` des synchros sur la page Entraînement ne s'exécute jamais.
10. **CMB-07 (Mineur)** : l'Auto Nuke compare `Date.now()` (horloge de l'appareil) à `runStartedAt` (heure du moteur / serveur) : changer l'horloge décale ou bloque le premier Nuke (règle n°7 « heure du serveur »).

---

## (b) Liste de couverture

Légende : L = lu en détail, P = parcouru / sondé, N = non lu (limite assumée).

**Combat de boss (menu `combat`)**
- Page borne `pageCombatIdleV28_` et boutons Fight / Fuite / NUKE / Auto boss / carte du boss (`ui-combat-2-v1.js`) : L
- Victoire prédite, surveillance, boss suivant local, coup final, garde fantôme (`ui-combat-1-v1.js` 400-560, 760-830) : L
- Nuke manuel, cascade, Auto Nuke (`ui-combat-2-v1.js` 647-760, `ui-amorcage-v1.js` 964-995, `borne-nuke-auto-v1.js`, `nuke-blindage-v1.js`) : L / P
- File d'actions rapides (`ui-actions-rapides-v1.js` 96-118, 540-700) : L
- Moteur : `idle-runtime-combat.js` (Nuke 475-535, 740-880), `idle-runtime-etat.js` (`nukePossible`) : L ; `idle-runtime-boss.js`, `idle-victoires-boss-v1.js`, `idle-boss-*.js` : P
- Modèle de vie (`combat-vie-modele-v1.js`), effets (`combat-effets-v1.js`) : P
- Écran LED (`borne-led-v1.js`, 2 699 lignes), yeux (`borne-yeux-v1.js`), morts (`morts-boss-nouvelles`, `morts-joueur-nouvelles`, `mort-joueur`), `boss-reveal`, `victoire-boss-arcade`, `foudre-borne`, `fond-combat` : P (têtes de fichier, code mort par analyse statique) ; contenu des animations : N
- Album / carte du boss (`carte-boss-magic-v1.js`) : P

**Entraînement de base (menu `entrainement`)** : page, + / − / Cap / 0, Input, presets, envoi différé, barres locales (`ui-entrainement-v1.js`), stabilité (`basic-training-stability-v121.js`), lumières / néon (`bt-lumieres`, `bt-neon`), barres actives, barre d'allocation commune, moteur `idle-basic-training.js` : L (sauf lumières / néon : P) ; auto-advance IL 4361 : L

**Entraînement avancé (menu `avance`)** : page, lignes, Cible, « Faire suivre l'énergie », caca secret, tick des barres 150 ms (`augmentations-page-v1.js` 1540-1950), moteur `idle-ngu-pistes.js` (AT, via audit précédent) : L / P

**Augmentations (menu `augmentations`)** : file d'allocation rapide, réconciliation, rejeu des cycles, Cible, « avance », vider (`augmentations-page-v1.js` 142-760), rendu Preact (`augmentations-vdom-v1.js`), LED (`aug-led-barres-v1.js`), anti-spoil moteur (`idleNguAugmentationsVisiblesV1`, `idle-ngu-snapshot.js` 340-372) : L / P ; formules `idle-ngu-ressources.js` : P

**Machine temporelle (menu `machine`)** : + / − / Max / 0, touches R / T, Cible, projection, coût en Or, barres, légende Or par remplissage (`augmentations-page-v1.js` 1071-1260, `ui-machine-temporelle-v1.js` 100-240, `tm-projection-v1.js`), rendu (`machine-page-vdom-v1.js`, `machine-dessin-v1.js`, `engrenages-v1.js`, `machine-sons-v1.js`, `tm-bulles-canvas-v1.js`) : L (barres / Or) / P (dessin)

**Magie du sang (menu `sang`)** : rituels, allocation de magie, sang affiché en direct, confirmation d'un sort, sorts automatiques, aperçus (`blood-magic-v1.js` 100-260, 617-640), Preact (`blood-magic-vdom-v1.js`), décor (`sang-rituel-decor-v1.js`, 2 332 lignes), bulles (`bulles-sang-v1.js`) : L (logique) / N (SVG du décor) ; moteur sorts `idle-ngu-systemes.js` 200-380 : L ; rituels vs IL : repris des audits précédents (conformes)

**Page « Magie » (sorts de mana, menu `magie`)** : `ui-magie-energie-v1.js` 700-1400 : L (constat MAG-01)

**Transverses** : `moteur-local-v1.js` (liste `LOCALES`, cadence `__SOREAL_IDLE_DELAI_SYNC_V1__`), `standalone-bridge.js` (`callIdleV1`, `createRunnerV1`), `meta-progression-v130.js` (canal d'actions meta 30-330), `ui-boucle-v1.js` (cadences), opérations de `idle-protocol.json` sans appelant client : L / P.

Vérifié OK (rien à signaler) : toutes les opérations de jeu de mon périmètre sont dans `LOCALES` (définirAllocationsEntraînement, agirProgression, nukerBoss, definirCombatBoss, selectionnerBoss, definirAutoBossSuivant, lancerSort, acheterSorts, acheterEntrainements, acheterAmeliorations) ; les corrections IL des audits précédents sont bien en place (barres tronquées `idle-ngu-ressources.js:216-237`, déblocage strict de Basic Training `idle-basic-training.js:231`, plancher des sorts Blood Spaghetti / Counterfeit `idle-ngu-systemes.js:299-308`, Iron Pill `:356-363`, arrêt du Nuke avant l'index 124 `idle-runtime-combat.js:514`) ; clé `localStorage` du périmètre sans lecture : une seule, volontaire (`soreal_idle_diag_v1_reculs_tm`, exclue de la synchro de compte) ; échantillon de 23 textes du périmètre : tous présents dans le dictionnaire anglais.

Non couvert (à ne pas déduire « sans défaut ») : contenu graphique de `borne-led-v1.js`, `borne-yeux-v1.js`, `morts-*`, `sang-rituel-decor-v1.js`, `victoire-boss-arcade-v1.js`, `boss-reveal-v1.js`, `machine-dessin-v1.js` ; lecture IL de toutes les formules d'Augmentations (déjà couvertes par les audits du 2026-11-16) ; test réel dans un navigateur (mesures de latence).

---

## (c) Constats

### Combat de boss

**CMB-01 : Le bouton NUKE et son blindage ignorent `nukePossible`.** Majeur, incohérence, certain.
- `cloudflare/public/modules/ui-combat-2-v1.js:826-835` (`bossNukableIdleV198_` : seulement `puissance/5 > defenseBoss` et `defense/5 > attaqueBoss`) ; `:1046-1054` (attribut `disabled`) ; `:1049` (titre) ; le blindage `nuke-blindage-v1.js` suit ce même état disabled ; `ui-combat-1-v1.js:270-271`.
- Le moteur refuse aussi : boss d'index < 124 jamais vaincu en Normal (`idle-runtime-combat.js:514-521`, lu dans `BossController::nukeBosses`, IL 1543 : `bossID >= highestBoss && bossID < 124` arrête), niveau requis, fin des boss (`:526-532`). Il publie déjà le verdict : `idle-runtime-etat.js:530-540` (`nukePossible`), lu seulement par l'Auto Nuker (`ui-amorcage-v1.js:988`).
- Effet : blindage ouvert, bouton actif, clic, aller-retour moteur, échec. Correctif : `disabled = bossBloqueRenaissance || j.nukePossible !== true` (garder la condition de stats seulement si `nukePossible` est absent).
- À vérifier : `nukePossible` lit `row[PUISSANCE]` / `row[ENDURANCE]` (colonnes stockées) alors que `nukerBossSorealIdle` utilise les statistiques vivantes ; sur un compte dont les Augmentations montent, les deux peuvent différer d'un cran.

**CMB-02 : Message de refus du Nuke faux dans trois cas sur quatre.** Mineur, incohérence, certain.
- `cloudflare/src/idle-runtime-combat.js:866-871` : « NUKE impossible : ton Attaque doit dépasser 5× la Défense du boss ET ta Défense doit dépasser 5× son Attaque. » est renvoyé aussi quand c'est le boss inédit (< 124), le niveau ou la fin des boss qui bloque. Correctif : un message par cause (les gardes sont déjà séparés aux lignes 749-751).

**CMB-03 : Victoire de boss = prédiction client + confirmation « serveur » par sondage.** Majeur, famille 3, certain.
- `ui-combat-1-v1.js:449-485` (`surveillerConfirmationVictoireBossIdleV1_` : `setInterval(…,400)` qui appelle `synchroniserJeuIdleV7_(true)` jusqu'à 15 s, puis `obtenirEtatSorealIdle`) ; `:487-512` (`appliquerBossSuivantLocalIdleV1_`) ; `:760-830` (`appliquerSynchroCombatSansReflowIdleV116_` : fenêtre `idlePrevisionBossV1` de 15 s, garde « fantôme », réponses périmées) ; `ui-combat-2-v1.js:373-389` (`retenirFightApresConfirmationIdleV1_`, 250 ms, 20 s, toast « ⏳ Victoire en cours de confirmation : le combat démarre dans un instant. »).
- Cause historique : commentaires de 2026-09-24 à 2026-10-05 (latence de 1 à 4 s). Aujourd'hui le moteur répond en quelques ms dans la page : la boucle ajoute jusqu'à 400 ms (quantification de l'intervalle) et masque la vraie réponse. Le combat est aussi simulé deux fois (tick local + moteur) avec des garde-fous contre les divergences.
- Correctif suggéré : à la victoire prédite, UN appel `synchroniser` attendu (promesse) et application directe de sa réponse ; supprimer l'intervalle, le sondage de 15 s et le Fight retenu ; garder le toast uniquement en mode serveur (`ML.actif()` faux).

**CMB-04 : Fight retenu jusqu'à 20 s et message « confirmation ».** Mineur, famille 3, certain. Fait partie de CMB-03 : `ui-combat-2-v1.js:376-389`. Texte visible côté joueur, absent du dictionnaire utile en mode local.

**CMB-05 : « Coup final ordonné par le serveur » retardé de 2 600 ms.** Mineur, famille 3, certain.
- `ui-combat-1-v1.js:770-795` : quand le moteur confirme la victoire avant le tick local, la barre du boss est ramenée à presque rien et un `setTimeout(…,2600)` impose la fin, avec `idleCoupFinalServeurV1` ; 2,6 s de délai artificiel potentiel.

**CMB-06 : File d'actions rapides à un lot en vol, avec délais fixes.** Majeur, famille 3, certain.
- `cloudflare/public/modules/ui-actions-rapides-v1.js:96-118` (délai mini 35 ms, 70 ms par défaut) ; `:540-560` (drapeaux `idleFastNetworkBusyV60`, `idleAchatEnCoursV5`, `idleRecycleBatchV32`, `idleAventureEnCoursV17`, `idleSortPurchaseBusyV101` : relance à 120 ms) ; `ui-combat-2-v1.js:~425-440` (un Fight est ignoré si `idleCombatLotEnVolV1` ou `idleFastPendingV60.combat !== null`) ; `nukerBossIdleV1_` (`:647-661`) ignore le clic pour les mêmes raisons.
- Le clic Fight est appliqué localement tout de suite (bon), mais un second ordre rapide (Fuite puis Fight) est perdu en silence. Aucune donnée n'est relancée côté joueur.
- Correctif : en mode local, supprimer les drapeaux de lot et appeler directement (le Worker sérialise déjà).

**CMB-07 : Auto Nuke : horloge de l'appareil contre heure du moteur.** Mineur (Majeur si l'horloge est fausse), règle n°7, certain.
- `ui-amorcage-v1.js:978-986` : `debut = j.renaissance.runDebuteA` (= `runStartedAt` du moteur, `idle-runtime-etat.js:1172`), `maintenant = Date.now()` ; `ui-combat-2-v1.js:754-759` : `depuis = (maintenant - debut)/1000 < 10` → faux. Le reste du combat utilise bien l'écart (`debutMs`, `ui-combat-1-v1.js:1277`). Correctif : `maintenant = window.__SOREAL_IDLE_HEURE_V1__()`. Aucun des 27 `Date.now()` de `ui-combat-1/2` n'utilise le helper (22 + 5).

**CMB-08 : Synchro de combat toutes les 4 s (400 ms en local) et menus « vivants ».** Mineur, famille 3, certain.
- `ui-boucle-v1.js:2192-2197` et `:1863` : `__SOREAL_IDLE_DELAI_SYNC_V1__(4000)` = au mieux `max(150, 400, 4×coût de synchro, 3×coût de rendu)`. Les 4 s avaient pour but de rattraper des statistiques périmées (`:2184-2191`), ce que la trajectoire de la règle n°5 fait déjà. Sondage résiduel à supprimer si la trajectoire couvre les stats.

**CMB-09 : Sons et titres explicatifs invisibles.** Cosmétique, décision documentée + effet de bord. `sans-bulles-v1.js` retire tout attribut `title` au survol (décision du 2026-10-10) : le titre du Nuke (« ton Attaque doit dépasser 5×… »), ceux de Cap / 0 (Basic Training) et de plusieurs boutons d'Entraînement avancé n'apparaissent jamais ; le joueur n'a donc aucune explication visible de pourquoi le Nuke est fermé (cf. CMB-01). Prévoir une phrase visible, pas un `title`.

### Entraînement de base

**ENT-01 : Fuite de la liste complète des compétences de Basic Training.** Majeur, anti-spoil (règle n°2), certain.
- `cloudflare/src/idle-basic-training.js:720-780` : `basicTrainingSnapshotV411` mappe `BASIC_TRAINING_V411.skills` entier : `name`, `cap`, `nextCap`, `prerequisite`, `prerequisiteLevel`, `baseCap`, `baseValue` de chaque compétence, verrouillée ou non. Le filtrage est côté client : `ui-entrainement-v1.js:1571-1600` (`groupeBasicTrainingIdleV120_`, `premierVerrouille`). Le jeu local embarque tout (règle n°7 accepte le catalogue), mais le serveur et l'export envoient la liste, et AGENTS dit que le SERVEUR masque lui-même.
- Aucun test ne le garde : `idle-anti-spoil-listes-serveur-v1` ne mentionne pas `basicTraining`.
- Correctif : ne renvoyer que les compétences débloquées + la suivante avec `{id, name, prerequisite, prerequisiteLevel}`.

**ENT-02 : Condition de déblocage affichée (« Nécessite 5K niveaux dans … »).** Mineur, décision documentée non inscrite à AGENTS.
- `ui-entrainement-v1.js:1456-1470` : la prochaine compétence verrouillée affiche son nom et son prérequis (« Norman, 2026-10-03 »). La règle n°2 interdit « condition » ; la liste d'exceptions d'AGENTS (n°1 à n°7) ne contient pas ce cas, alors que `idle-anti-spoil-modules-v1.test.mjs:57` s'y réfère comme à un précédent. À inscrire dans AGENTS pour que le test et la règle se recoupent.

**ENT-03 : `basic-training-stability-v121.js` : code mort partiel et redondant.** Mineur, code mort, certain pour (a), probable pour (b).
- (a) `:28-37` : `activeMenu_()` extrait l'id par `/__menuIdleV28__\('…'\)/` dans l'attribut `onclick` du bouton actif ; les boutons du menu appellent `window.__menuClicIdleV1__('id')` (`ui-navigation-v1.js:352`). Résultat : `trainingActive_()` toujours faux, la branche `synchroniserSorealIdle` du pont (`:218-223`) jamais exécutée, `activeMenu` du hook de test renvoie ''.
- (b) `desiredV121` est écrit (`:13, 110, 135, 146`) mais jamais lu.
- (c) `callOriginalWithDelta_` (`:84-114`) rejoue `min(input, libre)` que `ajusterBasicTrainingIdleV120_` fait déjà (`ui-entrainement-v1.js:~790-800`) ; `idleDisponible_` lit encore l'élément DOM `sorealIdleBtIdleV120`, qui n'existe plus (commentaire du fichier lui-même).
- La seule partie utile restante : jeter le `joueur` d'une réponse `definirAllocationsEntrainement` quand la révision a changé (`:211-216`).
- Test qui fige le périmé : `idle-bt-auto-advance-client-v1.test.mjs`, `standalone-frontend-modules.test.mjs` (à vérifier avant retrait).

**ENT-04 : Le gameplay lit le DOM.** Mineur, règle n°5, certain.
- `basic-training-stability-v121.js:43-46` (`allocation_` lit le texte de `sorealIdleBtAllocationV120_…`, formaté « 1,5K » : `int_` supprime les non-chiffres) ; `ui-entrainement-v1.js:750-768` (`inputBasicTrainingIdleV120_` lit le champ) ; `augmentations-page-v1.js:1075` (champ `sorealIdleTmInputV1`) ; `blood-magic-v1.js:222-223` (`majSangRituelsV1_` lit le compteur de rituel dans le DOM : `Number(String(c.textContent).replace(/\D/g,''))`, faux dès que le nombre est abrégé).

**ENT-05 : Libellés incohérents entre menus.** Cosmétique, certain. « Tout reprendre » (Basic Training `ui-entrainement-v1.js:1666`, Blood Magic, Machine) contre « Tout retirer » (barre commune `barre-allocation-v1.js`, titre voulu par Norman 2026-10-09 : « TOUT RETIRER ») ; « Idle » nu (Basic Training) contre « 💤 Idle » (Entraînement avancé, `augmentations-page-v1.js`). Choisir un seul libellé.

**ENT-06 : `pageEntrainementIdleLegacyV47_` : nom trompeur.** Cosmétique, certain. `ui-entrainement-v1.js:1608, 1690-1692` : c'est la seule page vivante (« Legacy » alors que `pageEntrainementIdleV28_` n'est qu'un renvoi).

### Entraînement avancé

**AT-01 : Énergie rendue seulement après une synchro forcée par sondage.** Majeur, famille 3, certain.
- `augmentations-page-v1.js:1805-1810` : à chaque passage du tick de 150 ms (`:1830`), si la cible est atteinte ou si « Faire suivre » est cochée, `synchroniserJeuIdleV7_(true)` au plus toutes les 3 s par ligne, pour que « Énergie placée » retombe à 0. Le tick rejoue localement ce que le moteur fera ; l'énergie rendue n'est visible qu'à la réponse (comportement noté le 2026-11-07).
- Correctif : au franchissement de la cible, appliquer localement l'énergie rendue (le moteur est déterministe) ou une seule synchro attendue.

**AT-02 : Copie de formule côté client.** Mineur, règle n°5 (esprit), probable. `augmentations-page-v1.js:1686-1705` (« COPIE EXACTE de `niveauxEnTicksV1` ») et `:1700-1720` (`atAvancerTempsV1`) : la page rejoue le moteur ; aucune garde repérée qui compare cette copie au moteur (contrairement à `idle-tm-projection-moteur-v1`). À vérifier : chercher un test de parité AT.

**AT-03 : Pistes Wandoos envoyées avant Wandoos.** Mineur, anti-spoil, probable. `idle-ngu-snapshot.js:326-337` : `advancedTrainingView.pistes` contient toujours les 5 pistes (`IDLE_AT_ORDRE_V1`, `idle-ngu-pistes.js:630`) dont `wandoosEnergy` / `wandoosMagic` ; seul le client les masque (`augmentations-page-v1.js:1575-1578`).

**AT-04 : Succès secret envoyé après 1 s d'attente.** Cosmétique. `augmentations-page-v1.js:1893-1902` : `setTimeout(…,1000)` avant `cornerClick` ; un rechargement dans la seconde perd le succès.

### Augmentations

**AUG-01 : Reconstruction de pages complètes pour un effet de bord après chaque allocation.** Majeur, perf (famille 3), certain pour Augmentations, à vérifier pour Blood.
- `augmentations-page-v1.js:490-491` : `pageAugmentationsIdleV48_(j)` (chaîne HTML de ~35 Ko, version de repli, pas le Preact) puis `pageBloodMagicIdleV48_(j)` (rend la page Preact de Blood Magic dans son conteneur persistant), appelés à chaque `reconcilierAllocRapideV1_`, quelle que soit la page affichée, sans utiliser le résultat. Leur effet : poser `__augmentationsVisualV215` et les repères. Déjà noté par l'auteur : « le rendu complet est plus lourd qu'un patch ».
- Correctif : extraire la pose des repères (`construireVisuelAugmentsIdleV1_` / `rebaserVisuelAugmentsIdleV1_`) et ne l'appeler que pour la page affichée.

**AUG-02 : Cinq re-simulations client du moteur.** Mineur à Majeur, risque de dérive, probable.
- Rejeu des cycles d'Augments (`augmentations-page-v1.js:636-680`, `rejouerCyclesAugmentIdleV1_`), AT (`:1686`), Time Machine (`tm-projection-v1.js`, `ui-machine-temporelle-v1.js`), Basic Training (`ui-entrainement-v1.js:1050-1310`), rituels de sang (`blood-magic-v1.js`, `sang-rituel-decor-v1.js`). Le jeu local contourne le besoin d'attendre un serveur, mais ces copies subsistent : une correction moteur doit être répétée 5 fois. Tests de parité connus : `idle-tm-projection-moteur-v1`, `idle-augments-instantanes-v1`.

**AUG-03 : Synchros « attente serveur » des barres d'Augments.** Mineur, famille 3, certain. `ui-boucle-v1.js:467-470, 580-582, 602-604` : quand une barre s'enchaîne ou attend l'Or, une synchro forcée part si `Date.now() - idleAugSyncV1 > DELAI_SYNC(3000)` = 300 ms en local, avec le même rôle de rattrapage que CMB-08.

**AUG-04 : Export mort.** Cosmétique, certain. `augmentations-page-v1.js:1961` : `pageAugmentationsChaineIdleV1_` n'a aucun autre usage dans le dépôt.

**AUG-05 : Double rendu (Preact et chaîne).** Mineur, probable. `augmentations-page-v1.js:1953-1957`, `augmentations-vdom-v1.js:110-114` : la chaîne HTML de repli (environ 800 lignes) ne sert plus que pour le défi « No Augmentations » et l'absence de Preact ; deux sources à maintenir pour les textes.

### Machine temporelle

**MAC-01 : « Or à chaque remplissage » peut contredire « remplissages par seconde ».** Mineur, incohérence, à vérifier.
- `augmentations-page-v1.js:1185-1195` : l'Or par remplissage = `grossGps / (barFillsPerSecond × machineSpeedMultiplier)`, mais la légende (`:1197-1200`) n'affiche que `barFillsPerSecond` (≤ 50). Au-delà du niveau 49 de vitesse (multiplicateur > 1), « +X Or × n remplissages/s » ne redonne pas l'Or par seconde affiché. À confirmer sur la vue réelle (`machineSpeedMultiplier` > 1) et contre l'IL (`TimeMachine` 4254-4256 : le multiplicateur agit sur le taux, pas sur le remplissage).

**MAC-02 : Constante 5 000 000 par niveau dupliquée côté client.** Mineur, dérive possible, certain. `tm-projection-v1.js:17`, `ui-machine-temporelle-v1.js:151`, `augmentations-page-v1.js:1025`, contre le moteur `idle-ngu-pistes.js:908, 1222`. Correspond au jeu (audit `timemachine-training-prod.md`), mais devrait venir de `timeMachineView`.

**MAC-03 : Synchros forcées en attente d'Or.** Majeur, famille 3, certain. `ui-machine-temporelle-v1.js:151-165` : barre finie ou « barre déjà pleine (en attente d'Or) » → `synchroniserJeuIdleV7_(true)` dès que l'Or suffit, plafonné à `DELAI_SYNC(2000)` = environ 200 à 600 ms (la limite basse vient du coût de la synchro : `moteur-local-v1.js`, `Math.max(150, ms/10, 4×emaSyncMs, 3×emaRenduMs)`). À ce rythme, sur un compte lourd (170 ms par synchro), le Worker reste occupé en continu et les clics attendent derrière.

**MAC-04 : Idem pour les menus « vivants ».** Voir CMB-08 : `ui-boucle-v1.js:1863` force une synchro tous les ~400 ms sur `machine` (et tower, ngu…) en mode local.

**MAC-05 : Aide « wiki » dans les commentaires seulement.** Rien d'affiché ; vérifié par recherche, aucun texte joueur ne contient « wiki ». Décision documentée respectée.

### Magie du sang

**SNG-01 : Montant de la confirmation ≠ sang réellement dépensé.** Mineur, à vérifier. `blood-magic-v1.js:157-162` (`sangAfficheV1_` = sang du moteur + rituels rejoués localement non validés, `window.__sangPendantV1__`) pour le texte « Tout ton sang sera dépensé : 🩸 X », alors que le bouton s'active sur `sangServeurV1_()` (`:197-215`) et que le moteur dépense le sang validé. Le montant annoncé peut dépasser le sang débité.

**SNG-02 : Le sang d'un sort ne baisse qu'à la réponse.** Mineur, famille 3, certain. `blood-magic-v1.js:148-165` : `lancer.onclick` → `window.__actionMetaV47__({action:'castBloodSpell'…})` → canal sériel GEN-01 → `rendreIdleEtat_` complet (`meta-progression-v130.js:195-330`). Latence perçue = attente du canal + coût d'une opération + redessin de la page entière.

**SNG-03 : Intervalle permanent de 250 ms.** Cosmétique, certain. `blood-magic-v1.js:~253-275` : `setInterval(…,250)` global (retourne tout de suite hors page). Sans effet visible ; coût négligeable.

**SNG-04 : Compteur de rituel lu dans le DOM.** Voir ENT-04 (`:222-223`).

**SNG-05 : Sorts partiels pris en charge par le moteur, jamais proposés.** Cosmétique, décision documentée (Norman 2026-10-30 : « tout ton sang »). Le moteur accepte un montant (`idle-ngu-systemes.js:287-308`, `castBloodSpell` partiel) ; l'interface ne l'utilise pas. Pas un bug.

### Transverse (famille 3 et code mort)

**GEN-01 : Canal sériel des actions meta, file de 12, plus ancienne jetée.** Majeur, famille 3, certain.
- `meta-progression-v130.js:114-127` (`actionMetaIdleV130_` : si occupé, empile ; `if(idleMetaFileV1.length>12) idleMetaFileV1.shift()` jette le plus ancien sans message ; `:101-109` relance toutes les 60 ms) et `:178-190` (`actionMetaNoyauIdleV130_` : `idleMetaBusyV130 = true` jusqu'à la réponse). Les actions de combat de zone sont volontairement abandonnées si le canal est occupé (`actionCombatZoneMetaV1_`). Un rappel jamais appelé bloquerait le canal indéfiniment : à vérifier qu'`appelerProgressionIdleCloudflareV1_` a un délai.
- Correctif : en mode local, file de promesses sans plafond de 12 et sans relance cadencée.

**GEN-02 : Moteur à un appel à la fois et clics derrière les synchros.** Mineur, famille 3, certain. `moteur-local-v1.js:~440-450` (« Le Worker traite un appel à la fois ; jamais plus d'une synchro toutes les 4 fois sa durée ») : mesure déjà prise, mais le cumul MAC-03 + CMB-08 + AUG-03 + AT-01 repousse la limite (cf. AGENTS : « synchro 1 à 2 s en production »).

**GEN-03 : Délai artificiel de 70 ms avant d'envoyer une allocation.** Cosmétique (UI optimiste, pas de blocage), certain. `ui-entrainement-v1.js:719-748` (70 ms, 20 ms pour « tout reprendre », relance 120 ms), `augmentations-page-v1.js:220-225` (70 ms, retry 1 200 ms sur « échec réseau » qui ne peut plus survenir en local). Aucun solde ne bouge à la réponse : l'énergie, les allocations et les barres sont mises à jour avant l'envoi (bon).

**MAG-01 : Page « Magie » (sorts de mana) inatteignable.** Majeur, code mort, probable.
- `ui-magie-energie-v1.js` lignes ~700-1400 : `acheterSortsIdleV…` (`:848-930`), `lancerSortIdleV90_` (`:1034-1150`), `boutonsCibleSortIdleV90_` (`:1151-1250`), `pageMagieIdleV90_` (`:1253-…`). Seul point d'entrée : `ui-menus-v1.js:1650` (`case 'magie'`). `IDLE_MENUS_V1` (`soreal-idle-ui.js:1129-1160`) ne contient aucun `magie`, et la liste des menus ne se construit pas autrement (`ui-navigation-v1.js:291-330`, `menusOrdonnesIdleV1_`). Aucun `__menuIdleV28__('magie')` ni `menuClic` vers `magie` trouvé.
- Conséquences : opérations `lancerSortSorealIdle`, `acheterSortsSorealIdle` et `acheterSortSorealIdle` (aucun appelant client hors cette page) ; bloc `magie` (mana, sorts, `mettreAJourManaStatsSorealIdle_`) calculé et envoyé à chaque état (`idle-runtime-etat.js:1332-…`) pour rien.
- À confirmer avec Norman avant retrait ; fichiers touchés : `ui-magie-energie-v1.js`, `ui-menus-v1.js`, `idle-runtime-etat.js`, protocole.

**MAG-02 : Opérations au pluriel / singulier sans appelant.** Mineur, code mort, probable (à vérifier côté SOREAL-APP). Opérations de `idle-protocol.json` sans aucun site d'appel dans `cloudflare/public/` : `acheterAmeliorationSorealIdle`, `acheterEntrainementSorealIdle`, `acheterSortSorealIdle`, `agrandirInventaireSorealIdle`, `fusionnerObjetSorealIdle`, `recyclerObjetSorealIdle`, `ameliorerEquipementForgeSorealIdle`, `combattreAventureSorealIdle` (les versions plurielles servent). Règle AGENTS : chercher aussi dans SOREAL-APP avant de retirer.

**MAG-03 : Titres `title=` neutralisés.** Voir CMB-09.

---

## (d) Décisions documentées rencontrées (ne pas « corriger »)

- Basic Training : prochaine compétence verrouillée visible avec son prérequis (Norman 2026-10-03, `ui-entrainement-v1.js:1451-1455`) ; voir ENT-02 pour l'écart avec AGENTS.
- Augmentations : emplacement vide de l'amélioration non possédée et cadre « ??????? Bats le boss N » (exceptions n°4 et n°5 d'AGENTS, 2026-11-03) ; `idleNguAugmentationsVisiblesV1` n'envoie que ce numéro (conforme).
- Entraînement avancé : « Faire suivre l'énergie » (Norman 2026-11-07), caca secret (2026-10-16, 2026-10-20).
- Blood Magic : confirmation « tout ton sang » (2026-10-30), sang « d'un coup » (2026-11-08), ITOPOD / Aventure parallèles (non concerné).
- Machine : barre d'Or, « Or par remplissage » = Or brut / remplissages (2026-10-10, voir MAC-01 pour le point à confirmer).
- Combat : borne d'arcade (2026-10-10), Auto Nuker suspendu s'il n'y a rien à tuer (2026-11-18, 2026-11-22), Nuke qui ne remet pas à zéro le combat d'Aventure (2026-11-25), Fight impossible tant que le boss n'est pas affiché (2026-10-20, 2026-10-27).
- `sans-bulles-v1.js` : plus aucune bulle d'aide (2026-10-10) : explique que tous les `title=` sont inertes.
- Jeu local : écart d'horloge pris en charge par `__SOREAL_IDLE_ECART_V1__` (sauf CMB-07).
- Barres : `barre-allocation-v1.js` (bouton + − MAX, 2026-10-09), tubes LED des Augments (2026-11-04), recalage de phase doux (2026-11-28).

---

## (e) Idées de tests de garde

1. `idle-bt-snapshot-anti-spoil-v1` : un joueur neuf reçoit au plus 1 compétence verrouillée par groupe et aucune valeur de cap des suivantes ; idem `advancedTrainingView.pistes` sans Wandoos.
2. `idle-nuke-bouton-suit-nukepossible-v1` : sur un état où les stats suffisent mais `nukePossible` est faux (boss d'index < 124 inédit), le HTML de la borne a `disabled` ; chaque cause de refus du Nuke a son propre message.
3. `idle-victoire-boss-sans-sondage-v1` : en mode local, aucune `setInterval` de confirmation de victoire n'est créée (`surveillerConfirmation…`, `retenirFight…`), et le boss suivant apparaît dans la même tâche que la réponse de synchro.
4. `idle-file-meta-sans-perte-v1` : 20 actions meta consécutives sont toutes appliquées dans l'ordre (aujourd'hui la plus ancienne au-delà de 12 est jetée).
5. `idle-reconcilier-sans-rendu-v1` : `reconcilierAllocRapideV1_` n'appelle ni `pageAugmentationsIdleV48_` ni `pageBloodMagicIdleV48_` (lecture statique du module).
6. `idle-menu-magie-orphelin-v1` : tout `case 'x'` du rendu de pages existe dans `IDLE_MENUS_V1` (aurait signalé MAG-01).
7. `idle-operations-sans-appelant-v1` : toute opération de `idle-protocol.json` a un appelant dans `public/` ou figure dans une liste d'exceptions justifiée (compatibilité SOREAL-APP).
8. `idle-gameplay-sans-dom-v1` : analyse statique des modules du périmètre : aucun `textContent` / `.value` lu pour calculer une allocation ou un solde (`allocation_`, `majSangRituelsV1_`).
9. `idle-horloge-combat-v1` : aucun `Date.now()` direct dans `ui-combat-*` pour comparer à un instant du moteur (utiliser `__SOREAL_IDLE_HEURE_V1__`).
10. `idle-at-parite-moteur-v1` : la copie client `atAvancerTempsV1` / `niveauxEnTicksV1` redonne les niveaux du moteur sur 50 scénarios.
11. `idle-tm-constante-cout-v1` : le coût de niveau de la Machine lu par le client vient de `timeMachineView`, pas d'une constante.
12. `idle-libelles-allocation-v1` : un seul libellé pour « tout retirer » et « Idle » dans les menus d'allocation.
13. `idle-bt-stability-vivant-v1` : `trainingActive_()` vaut vrai quand le menu `entrainement` est ouvert (aurait signalé ENT-03).
