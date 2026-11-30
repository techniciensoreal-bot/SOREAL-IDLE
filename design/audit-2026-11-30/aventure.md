# Audit « Aventure » (hors Titans et Garderie) — 2026-11-30

Lecture seule. Aucun fichier source touché. Tests ciblés lancés (216 fichiers `cloudflare/tests/*aventure|adventure|inventaire|inventory|coffre|valise|questing|cooking|antlers|hearts|forge|loot|butin|zone|item*.test.mjs`) : **0 échec**.

Limites honnêtes de cet audit (voir aussi section b) : lecture ciblée, pas ligne à ligne. Je n'ai PAS re-vérifié les valeurs de jeu (zones, drops, specials, sets) contre l'IL, ni lu en profondeur Antlers/Hearts/Cooking/Questing côté moteur, ni exécuté le jeu dans un navigateur. Les constats « effet serveur » viennent de la lecture du code client, pas de mesures.

## (a) Les 10 constats les plus graves

1. **AVE-01 (Majeur, effet serveur)** : toute action d'Aventure passe par un canal à vol unique hérité de l'ère serveur (`actionMetaIdleV130_`) qui met en file, dédoublonne et **abandonne** des actions (file plafonnée à 12, dédoublonnage 700 ms). Le jeu étant local, ce canal n'a plus de raison d'être et force des rustines de réessai (AVE-02, AVE-03).
2. **AVE-02 (Majeur, effet serveur)** : le filtre de butin et les réglages d'inventaire automatique sont envoyés « de façon fiable » : jusqu'à 8 envois toutes les ~1,5 s, comparaison avec l'état moteur, 40 objets à 200 ms d'intervalle. Une case cochée met jusqu'à plusieurs secondes à être « acquise ».
3. **AVE-03 (Majeur, effet serveur)** : le choix de zone (flèches, menu) sonde le canal toutes les 120 ms jusqu'à 80 fois (≈ 9,6 s) avant d'envoyer `selectZone` ; tant qu'une autre action est en cours, la zone affichée n'est pas celle du moteur.
4. **AVE-04 (Majeur, effet serveur / incohérence)** : l'inventaire fonctionne par **prédiction client + réconciliation** (`appliquerMutationOptimisteInventaireIdleV160_`, file de transactions, révisions, `clientMutationId` côté moteur). Le client **recopie les règles du moteur** (accessoires hors set `uug`, `weapon2`, emplacements) mais pas toutes : `verifierCapApresEquipementV1` (moteur) peut refuser un équipement que le client a déjà montré équipé, puis l'annule (retour en arrière visible, toast « Libère… »).
5. **AVE-05 (Majeur, code mort)** : 15 opérations de `IDLE_OPERATIONS` ne sont plus que des stubs `SOREAL_IDLE_V47_LEGACY_DISABLED` (`idle-runtime-actions.js` : equiperObjets, fusionnerObjets, acheterAmelioration(s), ameliorerEquipement(s)Forge, agrandirInventaire(Plusieurs), acheterEntrainement(s), acheterSort(s), lancerSort, recyclerObjet(s), fusionnerObjet, definirCombatAutoAventure, combattreAventure). Elles figurent encore dans `LOCALES`, `OPERATIONS_DE_JEU_V1` et le contrat protocole.
6. **AVE-06 (Majeur, code mort)** : tout le « chemin rapide » client des achats hérités (lots `equip`, `fusion`, `shop`, `forge`, `bag`, file de recyclage V32/V38, boutique V12, forge V25, équipement V10, page Personnage/Sets V25) est inatteignable depuis l'interface, mais ~1 500 lignes de code et des ponts `window.__…__` restent actifs. Un de ces écrans (`rendreSetsIdleV25_`) afficherait « 3/6 pièces » (violation règle n°2) s'il revenait.
7. **AVE-07 (Mineur→Majeur, effet serveur)** : après un combat gagné, un `setTimeout(...,80)` vérifie si le sac affiché contient le drop et redessine la page entière sinon (`meta-progression-v130.js` ~l.420) : rustine d'ère serveur, redessin complet visible (règle n°4).
8. **AVE-08 (Mineur, incohérence)** : l'état du combat d'Aventure est simulé côté page puis « résolu » par le moteur (`resolveZoneFight`/`loseZoneFight`) avec une garde de 15 s (`garderFinCombatLocaleIdleV1_`) contre les réponses périmées. Fonctionne, mais c'est l'architecture serveur transposée (deux sources de vérité).
9. **AVE-09 (Mineur, incohérence)** : des textes visibles/lus (aria-label) absents du dictionnaire anglais : « Détails de la pièce » (`sets-zoom-v1.js:68`), « Ouvrir/Fermer le détail » (`inventory-auto-v1.js:110`), titre « 🎒 Un objet t’attend : ton sac est plein » (`aventure-vdom-v1.js:80`, à vérifier avec le traducteur réel).
10. **AVE-10 (Cosmétique, code mort)** : `rendreSlotEquipeIdleV10_` sans aucun appelant ; dernier site du bouton « 🔥 Améliorer · N matériaux » ; mécanique « matériaux » supprimée du moteur.

**Constat de périmètre important** : le menu Aventure ne contient AUCUN système qui dépense de l'or aujourd'hui (le moteur d'aventure ne soustrait jamais d'or : seul `idle-adventure-combat.js:299` en crédite). Les anciens achats d'or (forge, sac, boutique) sont désactivés côté moteur ; leur code client est mort (AVE-05/06). La priorité « dépenses d'or » est donc sans objet ici, sauf à confirmer que Questing/Cooking/Antlers/Hearts ne dépensent pas d'or (non vérifié en profondeur).

## (b) Liste de couverture

Pages et sous-menus énumérés par lecture du code (`pageAventureIdleV28_`, `pageInventaireIdleV28_`, `IDLE_MENUS_V1`) :

| Élément | Fichiers lus | Niveau d'audit |
|---|---|---|
| Bascule Aventure/Titans (bouton fermé, exception n°2) | `ui-aventure-1-v1.js` 2425-2520 | lu, conforme à l'AGENTS |
| Sélecteur de zone, flèches, Zone sûre | `ui-aventure-1-v1.js` 1217-1260 | lu (AVE-03) |
| Combat d'Aventure (scène, respawn 4 s, résolution) | `ui-aventure-1-v1.js` 1390-1480, 2195-2260 ; `idle-adventure-combat.js` | lu partiellement ; respawn 4 s cohérent client/moteur |
| Sac, équipement, coffre (dépôt/retrait), corbeille, cube, boosts, verrous | `ui-inventaire-v1.js`, `ui-aventure-1-v1.js` 940-1190 | lu partiellement (AVE-04) |
| Filtre de butin, auto-fusion, auto-boost, configurations | `inventory-auto-v1.js`, `inventory-configs-v1.js` | lu partiellement (AVE-02) |
| Objets débloquants (Un nombre, Graine géante…) | `ui-aventure-1-v1.js` 2275-2300 | survolé |
| Questing, Cooking | `questing-v1.js`, `cooking-v1.js` | survolé (envoi + libellés) |
| Coffre / Valise (animations, accident, digestion) | `coffre-*.js`, `valise*.js` | clés localStorage seulement |
| Sets, popup d'effet, infobulles | `sets-zoom-v1.js`, `popup-effet-objet-v1.js` | traduction seulement |
| Antlers, Hearts | `idle-antlers-v1.js`, `idle-hearts-v1.js` | NON audité |
| Valeurs de jeu (zones, drops, specials, sets) vs IL | — | NON audité (déjà couvert par les audits de `design/audit-code-jeu/`) |
| Rendu réel dans un navigateur, mesures de fluidité | — | NON fait (lecture seule, pas de navigateur) |

## (c) Constats

### Effets « ça se joue comme sur un serveur »

**AVE-01 — Majeur — effet serveur.** `cloudflare/public/modules/meta-progression-v130.js:114-129`.
`actionMetaIdleV130_` : si `idleMetaBusyV130` est vrai, l'action est mise en file (max 12, `shift()` des plus anciennes), dédoublonnée contre la dernière en file ou la dernière envoyée dans les 700 ms (`cle===idleMetaDernierEnvoiV1.cle&&Date.now()-…<700`), vidée par un minuteur de 60 ms. `actionMetaNoyauIdleV130_` (l.178-196) abandonne carrément l'action si occupé ou sans session. Preuve : le commentaire de `ui-aventure-1-v1.js:1229-1233` (« actionMetaIdleV130_ ABANDONNE en silence toute action… »). Dans un moteur local synchrone, on devrait traiter chaque clic dans l'ordre sans perte. Correctif : file d'attente FIFO sans dédoublonnage temporel ni abandon (ou appel direct du Worker), puis suppression des rustines AVE-02/03/07.

**AVE-02 — Majeur — effet serveur.** `cloudflare/public/modules/inventory-auto-v1.js:195-230` (`envoyerFiable_`, `tenter_`) et `:262-292` (`reconcilierFiltre_`).
Réessais : 8 envois, `setTimeout(rafraichir…,1200)` puis `+300`, restauration de 40 objets maximum à 200 ms d'intervalle, `apresAction_` = `setTimeout(rafraichir,250)` pour les configurations d'équipement. Le commentaire l.188-194 dit que c'est né de l'abandon silencieux d'AVE-01. Correctif : voir AVE-01 ; puis la case se coche à l'instant et le moteur local suit.

**AVE-03 — Majeur — effet serveur.** `ui-aventure-1-v1.js:1241-1254` : `envoyerChoixZoneFiableIdleV1_` sonde `estOccupeIdleV130_()` toutes les 120 ms, 80 essais. La zone affichée change avant la zone du moteur ; pendant ce délai un `startZoneFight` peut partir dans l'ancienne zone (bug déjà vécu, cf. commentaire 2026-09-26). Correctif : appliquer `selectZone` directement dans le Worker avant toute reprise du combat.

**AVE-04 — Majeur — effet serveur / incohérence.** `ui-inventaire-v1.js:1184-1260` (`appliquerMutationOptimisteInventaireIdleV160_`), `:1560-1620` (`terminerMutationInventaireIdleV160_`), `:1634-1700` (`enfilerMutationInventaireIdleV160_`) ; moteur : `idle-adventure-v47.js:402` (`recentClientMutations`), `idle-ngu-actions.js:224` (`verifierCapApresEquipementV1`).
Le client réécrit en JS les règles d'équipement (`item.set!=='uug'`, `weapon2`, `ADVENTURE_CORE_SLOTS_V138`), applique, envoie, puis réconcilie. Le moteur ajoute une vérification de plafond d'équipement que le client ignore ; en cas de refus (« Libère… ») l'objet apparaît équipé puis revient (`annoncerRefusCapEquipementIdleV1_`). Double implémentation = risque de divergence permanent. Correctif suggéré : appel direct du moteur local (réponse en quelques ms) et rendu depuis l'état reçu ; supprimer l'optimisme, `clientMutationId`, `recentClientMutations`, snapshots différés V208.

**AVE-05bis (rattaché à AVE-04) — Mineur.** Mêmes mutations : `IDLE_INVENTORY_ACTIONS_V160` (`ui-aventure-1-v1.js:946`) contient 12 actions ; `merge`, `boost`, `cube` sont prédites côté client aussi (`appliquerMutationOptimiste…`), avec un son joué AVANT la réponse (`cueAudioMutationInventaireIdleV199_`) : le son peut précéder un refus.

**AVE-07 — Mineur — effet serveur.** `meta-progression-v130.js` (bloc « dropsVisibles », ~l.415-428) : `setTimeout(...,80)` puis `rafraichirMenuRacineIdleV28_()` si un drop manque dans le DOM du sac. Redessin complet de la page Aventure après un combat (règle n°4). Preuve : commentaire « Un drop doit se voir tout de suite : si le sac affiché ne le contient pas après le patch, on redessine ». Correctif : un seul chemin de patch fiable, sans filet temporisé.

**AVE-08 — Mineur — effet serveur.** `ui-aventure-1-v1.js:2195-2252` (`garderFinCombatLocaleIdleV1_`, `REG.idleFinCombatLocaleV1`, repli 15 s) et `REG.idleAdventureResolutionPendingV2` : le combat est joué dans la page, résolu plus tard par le moteur ; une réponse tardive peut rouvrir un combat fini (« Vous avez vaincu X ! » deux fois, 2026-11-03). La garde existe parce que l'ordre des réponses n'est pas garanti. Avec une file FIFO (AVE-01), elle disparaît.

**AVE-11 — Mineur — effet serveur.** `ui-actions-rapides-v1.js:540-560` : `planifierEnvoiRapideIdleV60_(120)` reporte l'envoi tant que `idleAchatEnCoursV5`, `idleRecycleBatchV32`, `idleAventureEnCoursV17` ou `idleSortPurchaseBusyV101` sont vrais. Ces drapeaux « en cours » (et boutons grisés associés) sont des attentes de réponse. À vérifier : lesquels peuvent encore être levés dans l'Aventure (les trois premiers viennent du code mort AVE-06).

**AVE-12 — Cosmétique — effet serveur.** `ui-boucle-v1.js:2145-2195` : trois sondages de fond (synchro toutes les `syncSecondes` ou 15 s /10 en local, 4 s en combat Fight Boss, 1 s en arrière-plan). Pas de menu Aventure dans `IDLE_MENUS_VIVANTS_V1` (`soreal-idle-ui.js:1351`) : acceptable. Noté pour mémoire ; la synchro reste un aller-retour Worker même en local.

### Code mort

**AVE-05 — Majeur — code mort (certain).** `cloudflare/src/idle-runtime-actions.js` lignes 175-200, 320-345, 786-800, 1026-1060, 1281-1345.
Chaque fonction renvoie `{ok:false,code:'SOREAL_IDLE_V47_LEGACY_DISABLED'}`. Sites d'appel client réels (grep `public/` hors `moteur-local-worker-v1.js` généré) : `combattreAventureSorealIdle`, `fusionnerObjetSorealIdle`, `ameliorerEquipementForgeSorealIdle`, `acheterAmeliorationSorealIdle` : **aucun** (hors liste `LOCALES` et `purchase-sound-v1.js`) ; `definirCombatAutoAventureSorealIdle`, `agrandirInventairePlusieursSorealIdle`, `equiperObjetsSorealIdle`, `fusionnerObjetsSorealIdle`, `acheterAmeliorationsSorealIdle`, `ameliorerEquipementsForgeSorealIdle`, `recyclerObjetsSorealIdle` : seulement dans `ui-actions-rapides-v1.js` (AVE-06) et `ui-inventaire-v1.js:487`. Conséquence : `LOCALES` (`moteur-local-v1.js:11-18`) et `OPERATIONS_DE_JEU_V1` (`idle-local-sync-v1.js`) listent des opérations qui ne font rien ; `idle-protocol.json` aussi. Retirer demande une montée de `IDLE_PROTOCOL_VERSION` (règle d'AGENTS) et la vérification de l'ancien client SOREAL-APP.

**AVE-06 — Majeur — code mort (probable, haute confiance).** Chaîne héritée côté client :
- `ui-aventure-1-v1.js:222-300` `equiperObjetIdleV10_` : seul usage = pont `window.__equiperObjetIdleV10__` (`ui-amorcage-v1.js:1924`), jamais appelé dans le HTML.
- `ui-aventure-1-v1.js:377-540` `acheterAmeliorationIdleV12_` ; `ui-boutique-v1.js:429-600` `rendreBoutiqueIdleV12_` / `pageBoutiqueIdleV28_` : le menu `boutique` n'existe pas dans `IDLE_MENUS_V1` (`soreal-idle-ui.js:1131`), seul le `case 'boutique'` de `ui-menus-v1.js:1642` reste (monnaie « 🪙 pièces », production/capacité/puissance).
- `ui-inventaire-v1.js:105-290` `forgerEquipementIdleV25_` ; seul appelant = bouton de `rendreSlotEquipeIdleV10_` (`ui-aventure-2-v1.js:168-220`), lui-même sans appelant (AVE-10).
- `ui-inventaire-v1.js:380-500` file de recyclage V38 (`programmerEnvoiRecycleV38_`) et `ui-actions-rapides-v1.js:760` `recyclerObjetsOptimisteIdleV32_` : seul usage = pont `window.__recyclerObjetsOptimisteIdleV32__`.
- Lots `equip`, `fusion`, `shop`, `forge`, `bag` de `ui-actions-rapides-v1.js:590-625` : plus d'appelant de `ajouterActionRapideIdleV60_` pour `fusion`/`bag` ; `equip`, `shop`, `forge` n'ont que des appelants morts.
- `ui-menus-v1.js:1587-1610` `pagePersonnageIdleV28_` (`case 'personnage'`), absent de `IDLE_MENUS_V1` : contient `rendreSetsIdleV25_` (`ui-aventure-2-v1.js:129-165`) qui écrit `pieces/piecesMax||6 pièces` : **fuite anti-spoil** (règle n°2) si cette page revenait.
Confiance : probable (un ordre de menus enregistré avant 2026-10-04 pourrait encore contenir `boutique`/`personnage` ; à vérifier dans `menuDisponibleIdleV28_`). Ne pas supprimer sans cette vérification et sans relire les ponts `window.__…__` dans `ui-amorcage-v1.js`.

**AVE-10 — Cosmétique — code mort (certain).** `ui-aventure-2-v1.js:168` `rendreSlotEquipeIdleV10_` : définie, non exportée dans `REG`, aucun appel dans `public/` (grep exhaustif).

**AVE-13 — Mineur — code mort (à vérifier).** `ui-combat-1-v1.js:1307-1396` et `ui-navigation-v1.js:505-535` : mécanisme « combat automatique d'Aventure » (`idleAutoAventureV30`, `CLE_AUTO_AVENTURE_IDLE_V30`) dont la seule source de `true` est un chargement `localStorage`/`j.autoAventure` ; l'opération moteur est désactivée (AVE-05). Quitter le menu Aventure peut donc encore envoyer `definirCombatAutoAventureSorealIdle` (échec silencieux). Texte `ui-aventure-1-v1.js:624` : « 🤖 Combat automatique désactivé : ancienne mécanique retirée. ».

### Incohérences

**AVE-09 — Mineur — traduction.** Script de contrôle (scratchpad) : chaînes françaises visibles absentes de `traduction-anglais-dict-v1.json` : `sets-zoom-v1.js:68` aria-label « Détails de la pièce » ; `inventory-auto-v1.js:110` « Fermer le détail » / « Ouvrir le détail » ; `aventure-vdom-v1.js:80` « 🎒 Un objet t’attend : ton sac est plein » (seule une phrase d'aide plus longue est dans le dico, à vérifier au runtime). Le test `idle-audit-traduction-v1` passe (il ne couvre donc pas les `aria-label` de ces modules). Les autres chaînes du balayage (Quête majeure, Set complété, Infinity Cube débloqué…) y sont.

**AVE-14 — Cosmétique — incohérence de libellé.** `ui-aventure-1-v1.js:1344` constante `IDLE_ADVENTURE_RESPAWN_MS_V1=4000` dupliquée côté moteur (`idle-adventure-combat.js:562`, `RESPAWN_SEC=4*…`) : deux sources de la même valeur sans lien. Aujourd'hui égales (4 s) ; à centraliser (le moteur devrait l'envoyer).

**AVE-15 — Cosmétique — anti-spoil, à vérifier.** `ui-inventaire-v1.js:994,1818` : « Sac (utilisé / capacité) » affiche la capacité actuelle (pas un total futur) : conforme. `ui-aventure-2-v1.js:1684-1729` : `' / '+max` sur Puissance/PV/Endurance/Spécial de la fiche d'objet : plafonds de l'objet possédé, pas d'un système verrouillé : conforme.

**AVE-16 — Mineur — donnée fantôme.** Opérations client `google.script.run` encore présentes dans le module Aventure pour la partie de développement (`changerPartieDevIdleV1_`, `copierPartieADevIdleV1_` dans `ui-aventure-2-v1.js:40-70`) : outil de test mêlé au module d'inventaire/aventure ; texte « Copier ta partie A sur cette partie ? » non traduit (dico) mais visible seulement en dev. À déplacer dans un module d'outils de test.

## (d) Décisions documentées rencontrées (non signalées comme bugs)

- Zone de combat en Zone sûre pour les titans ; choisir une zone arrête le combat de titan (`idle-adventure-v47.js:402`, Norman 2026-10-12).
- Bouton « Titans » fermé avec le boss à vaincre (AGENTS, exception n°2, 2026-10-10) : conforme (`ui-aventure-1-v1.js:2441`).
- ITOPOD et Aventure en parallèle, PP de l'ITOPOD à 0,6 : hors périmètre direct, vus en passant.
- Le filtre d'objets lié au compte (`soreal_idle_filtre_objets_v1`, Norman 2026-11-07), les configurations d'équipement, l'absence de bandeau « Inventory » (2026-09-24), l'inventaire sous la page Adventure (2026-09-24).
- Respawn hors ligne identique au jeu (`Character::adventureOfflineProgress`, commentaire `idle-adventure-combat.js:416`).
- Constantes SOREAL du registre `constantes-soreal-v1.json` (butin et combat d'Aventure, etc.) : non relues, statut « à valider » inchangé.

## (e) Idées de tests de garde

1. **Aucune opération désactivée dans `LOCALES`** : parser `moteur-local-v1.js` et `idle-runtime-actions.js` ; échouer si un nom de `LOCALES` pointe sur un stub `LEGACY_DISABLED` (verrouille AVE-05 une fois nettoyé).
2. **Pas de pont `window.__x__` sans appelant** : pour chaque `window.__NOM__=` de `ui-amorcage-v1.js`, exiger au moins un usage dans `onclick`, un module ou un test (détecte AVE-06/10).
3. **Équipement : le client ne prédit rien** (si AVE-04 est traité) : interdire `appliquerMutationOptimiste…` ; sinon test de parité : pour une liste de scénarios (accessoire `uug`, `weapon2`, cap de stats), le résultat client = résultat `applyIdleAdventureActionV47` + `verifierCapApresEquipementV1`.
4. **Aucun `setTimeout` de rattrapage après réponse moteur** dans `meta-progression-v130.js` (motif `setTimeout(function(){ … rafraichirMenuRacineIdleV28_`).
5. **Canal d'action sans perte** : envoyer 20 actions rapides (A, B, A, B…) et vérifier que le moteur les a toutes reçues dans l'ordre (aujourd'hui plafonné à 12, dédoublonné 700 ms).
6. **Anti-spoil des modules morts** : test statique refusant `piecesMax` dans tout module encore chargé par `index.html`.
7. **Traduction des `aria-label`/`title`** dans `modules/*.js` du périmètre : extraire les littéraux français des attributs et les chercher dans le dico (couvre AVE-09).

## Fichiers clés

- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\public\modules\meta-progression-v130.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\public\modules\ui-aventure-1-v1.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\public\modules\ui-inventaire-v1.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\public\modules\inventory-auto-v1.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\public\modules\ui-actions-rapides-v1.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\src\idle-runtime-actions.js`
- `C:\Users\n0rma\Documents\Soreal-code\SOREAL-IDLE\cloudflare\src\idle-adventure-v47.js`
