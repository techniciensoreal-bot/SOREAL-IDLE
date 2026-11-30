# Audit mécanique du code mort et des incohérences structurelles (2026-11-30)

Lecture seule. Méthode : scripts Node temporaires (copiés dans `design/audit-2026-11-30/scripts/`), résultats bruts complets dans `design/audit-2026-11-30/annexes/`. Aucun fichier du dépôt modifié hors de ce dossier. Aucun test complet lancé ; seuls `maj-pins.mjs --verifier` (304 fichiers à jour) et `audit-architecture.mjs` (rien à corriger) ont été exécutés.

Principe commun : le code est d'abord passé dans esbuild (`transformSync`) pour retirer les commentaires proprement (aucun repli sur le scanner naïf n'a été nécessaire : 0 fichier en échec), puis les noms sont comptés par jeton. Un nom qui n'apparaît qu'à sa déclaration est « mort » ; un nom qui apparaît dans une chaîne (onclick inline, `window['x']`) compte comme utilisé, ce qui rend les listes prudentes (peu de faux positifs, quelques faux négatifs).

---

## (a) Résumé chiffré et 15 trouvailles les plus rentables

| # | Analyse | Résultat |
|---|---|---|
| 1 | Moteur `cloudflare/src` (113 fichiers) | 4 exports totalement morts + 1 fonction morte ; 174 autres `export` inutiles (utilisés seulement dans leur fichier) ; 279 exports utilisés seulement par des tests ; **54 imports inutilisés** (50 dans `idle-sqlite-runtime.js`) ; 0 fichier src jamais importé |
| 2 | Front (`modules/*.js`, `soreal-idle-ui.js`) | 23 fonctions mortes + 1 cale morte ; 18 variables mortes ; **57 ponts `window.__x__` assignés sans aucun lecteur** + 140 lus seulement dans leur propre fichier ; 16 clés du registre `REG` écrites jamais lues ; 0 clé de registre lue sans définition (réelle) ; 17 `window.X` lus sans définition (tous navigateur/APK/exe, 5 déjà en liste blanche de l'audit d'archi) |
| 3 | Modules vs `index.html` | 254 `<script>` + 5 différés ; 1 module jamais chargé (`local-neural-piper-v1.js`, voulu : outil de génération) ; 0 script chargé sans fichier ; 0 doublon ; 0 lecture de pont « fourni plus tard » au niveau du corps d'IIFE (ordre de chargement sain) |
| 4 | CSS | 56 classes définies jamais utilisées (probables), 63 jamais utilisées mais peut-être construites dynamiquement, 397 classes utilisées en statique sans règle CSS (majorité = crochets JS), 7 `@keyframes` jamais utilisées, 1 `@keyframes` utilisée jamais définie |
| 5 | Opérations | 78 opérations = contrat JSON = `IDLE_OPERATIONS` (identiques) ; LOCALES (34) / OPERATIONS_DE_JEU_V1 (31) / MODIFIENT_LE_JOUEUR (8) cohérentes ; **14 opérations sans site d'appel dans ce dépôt** ; 0 appel vers opération inexistante |
| 6 | Clés de stockage | 372 clés repérées, 61 accès à clé calculée ; 3 écrites jamais lues, 7 lues jamais écrites (toutes explicables par des wrappers) ; EXCLUES cohérente avec la règle n°6 |
| 7 | Tests (1 439) | 0 sans assertion ; 2 `assert.ok(true)` ; 2 uniquement négatifs ; 0 doublon ; 5 chemins lus inexistants (déjà gardés par `existsSync`/boucle) ; 2 fixtures et 3 manifestes orphelins ; 4 modules front et 2 fichiers src jamais cités par un test |
| 8 | Fichiers orphelins | 0 fichier de `cloudflare/public` sûrement orphelin (limite : détection par nom) ; 5 outils jamais cités ; 22 outils cités seulement par des docs ; **~103 Mo d'aperçus PNG dans `design/apercu-*` (19 dossiers sur 20 sans aucune référence)** ; `cache.json` (9,9 Mo) à la racine |
| 9 | Nommage / versions | `docs/UI-MONOLITH-HISTORY.md` existe et ses ancres `## Bloc N` sont présentes ; 10 chemins cités qui n'existent plus (commentaires) ; 12 modules à suffixe ≠ `-v1` ; pins `?v=` à jour |
| 10 | Dette | 2 marqueurs TODO/HACK (faux positifs), 0 `console.log` hors outils, 0 `if(false)`, 0 bloc de code commenté repéré ; 52 `catch{}` vides dans `src`, dont 19 sur chemins critiques ; 0 fonction > 450 lignes, 0 fichier > 2 700 lignes |

### Les 15 trouvailles les plus rentables

1. **50 imports inutilisés dans `cloudflare/src/idle-sqlite-runtime.js`** (reliquat du découpage en `idle-runtime-*.js`) + 2 dans `idle-runtime-etat.js` : nettoyage mécanique, aucune logique touchée (annexe 1). Confiance : certain. Attention à l'ordre d'initialisation des modules circulaires : tester avec `idle-sqlite-runtime`/`idle-moteur-local-v1`.
2. **Code engine mort certain** : `MOTIFS_CHOIX_APPAREIL_V1` (`idle-local-sync-v1.js:116`), `nguTotalLevelsV1` (`idle-ngu-bonus.js:276`), `IDLE_BADAVATAR_CORPS_MAX_V1` (`idle-profil-badavatar-v1.js:42`), `IDLE_LANGUES_V1` (`idle-traductions-v1.js:111`), fonction `idleNguItopodStatBonusPctV1` (`idle-ngu-actions.js:975`, un commentaire la cite encore en ligne ~984). Confiance : certain (aucune occurrence ailleurs, tests compris).
3. **57 ponts `window.__x__` écrits sans lecteur** (annexe 2, section `pontsSansLecteur`, lignes `CERTAIN`) dont ~30 dans `ui-amorcage-v1.js` (`__ouvrirNotesMajIdleV1__`, `__basculerAccesPublicIdleV1__`, `__chargerJoueursGoogleIdleV1__`, `__jouerSonMenuIdleV1__`, `__equiperObjetIdleV10__`…). Beaucoup n'ont plus d'`onclick` qui les appelle ; certains sont des outils de console voulus (`__auditerRedessinIdleV1__` cité par AGENTS.md) ou des crochets de test (`*_TEST__`). Confiance : certain pour « aucun lecteur en production », à trier avec Norman pour la console.
4. **8 ponts de test uniquement** (`__SOREAL_IDLE_*_TEST__` : adventure-scene-v79, basic-training-stability-v121, interaction-repair-v79, item-extra-r2-v77, item-images-r2-v74, item-infinity-cubes-r2-v78, item-specials-early-v75, ui.js) : exposition de production pour des tests ; `item-*-r2-v7x` (4 modules, 29 Ko) et `ui.js` (16 Ko) sont d'anciens modules aux numéros de version trompeurs.
5. **23 fonctions front mortes + 1 cale + 18 variables mortes** (annexe 2) : `parleurOptions_` (admin-histoires et textes-admin, deux copies), `voixFinale_`, `listeDepuisLignes_`, `fichiersVoixEditeurHtml_`, `requestLocalNeuralAudio_` (reste de la voix de secours supprimée le 2026-11-07), `htmlReglagesDiarrheesIdleV1_`, `htmlReglagesSonsDefaiteIdleV1_`, `rendreSlotEquipeIdleV10_`, `ouvrirSurvolIdleV1_`, `casesInventaireIdleV78_`, `coupsDusIdleV116_`, `exclamationOrIdleV1_` (cale), constantes `EG_CRAWL_A/B`, `ZONE_MOB`, `CHUTE_PX`… Confiance : probable à certain (jamais d'occurrence hors déclaration).
6. **16 clés du registre `REG` écrites jamais lues** (annexe 2, `regSansLecteur`) : `htmlReglagesMusiqueTitanIdleV1_`, `htmlReglagesOrageSortsIdleV1_`, `refuserEquipementDefiIdleV1_`, `afficherAccueilPseudoIdleV1_`, `afficherResumeHorsLigneIdleV64_`, `voyageTempsRenaissanceIdleV1_`, `voyageTempsDefiIdleV1_`, `anciennesFenetresMenusPermisesIdleV1_`, `ancienTutorielPermisIdleV1_`, `idleMenuAlimenteV1_`, `basculerMenuMasqueIdleV1_`, `exploserBossNukeIdleV1_`, `idleProchainCoupJoueurV116`/`BossV116`, `idleSurvolEnAttenteIdV1`, `idleInventoryConfirmedTexteV160` : fonctions/variables exposées au registre sans consommateur.
7. **14 opérations sans site d'appel dans ce dépôt** (à vérifier côté SOREAL-APP, ne pas les dire mortes) : `annulerVictoireTitanAdminSorealIdle`, `lireFluxSorealIdle`, `marquerChroniqueEntiereAdminSorealIdle`, `acheterAmeliorationSorealIdle`, `acheterEntrainementSorealIdle`, `acheterSortSorealIdle`, `agrandirInventaireSorealIdle`, `ameliorerEquipementForgeSorealIdle`, `combattreAventureSorealIdle`, `fusionnerObjetSorealIdle`, `obtenirIdentiteSorealIdle`, `recyclerObjetSorealIdle`, `sauvegarderDispositionInventaireSorealIdle`, `testerAccesSorealIdle`. Les variantes au pluriel (`acheterAmeliorations…`, `recyclerObjets…`) sont appelées ; les singuliers ne servent plus qu'à l'APP historique et aux listes `LOCALES`.
8. **Doublons de rendu HTML / Preact** : `augmentations-page-v1.js` (151 Ko), `money-pit-page-v1.js` (58 Ko), `blood-magic-v1.js` (58 Ko), `itopod-perks-page-v1.js` (27 Ko), `ui-aventure-1-v1.js` (`pageAventureIdleV28_`) gardent la page en chaînes HTML comme « repli si Preact n'est pas chargé » ; Preact est chargé par `index.html` pour tous. Réserve de ~300 Ko de code à moitié mort, mais **intentionnelle et documentée** ; chaque module vdom garde le calcul du modèle dans la page. Confiance : à vérifier (décision d'architecture).
9. **~103 Mo de PNG d'aperçus** (`design/apercu-dents-ram` 18 Mo, `-nuke-paliers` 17, `-entetes` 15, `-pupilles` 13, `-augm-led` 11, `-chats` 8, `-borne-duel` 7, `-lune-ngu` 7, `-redroom-visage` 5…), sans aucune référence dans tests, outils ou docs (sauf `apercu-redroom-visage`, 1 test). Le pack git pèse 659 Mo. Confiance : certain pour « non référencé », la décision d'archiver/supprimer revient à Norman (« rien n'est jamais perdu »).
10. **56 classes CSS mortes probables** (essentiellement d'anciennes `soreal-idle-*-vNN` de `soreal-idle-ui.css` : `slot-*-v78`, `collection-*-v32`, `tm-*-v1`, `classement-*-v1`, `dome-start/stop/nuke`, `epique/legendaire/peucommun`…) et **7 `@keyframes` mortes** (`rgFeuV1`, `bnPulse` dans itopod.css ; `tmmFizz`, `tmmMonte` dans machine.css ; `sorealHaloBossV1`, `sorealHaloJoueurV1`, `sorealHudAurore` dans themes.css). Attention : AGENTS.md demande la régénération du catalogue (`inventaire-visuels.mjs --ecrire`) et l'accord de Norman avant de retirer une animation.
11. **`@keyframes sorealAlPodiumV1` utilisée mais jamais définie** (`soreal-idle-themes.css`) : l'animation ne joue pas (bug visuel silencieux). Confiance : certain.
12. **Comptes de `catch{}` vides sur chemins critiques** : `idle-local-sync-v1.js:202, 369, 389` remplacent une ligne serveur illisible par `[]` (`serveur = []`) avant la comparaison de fraîcheur de la sauvegarde ; idem côté client `moteur-local-v1.js:233` (`srv=[]`). Si la ligne serveur est corrompue, la logique « plus récent / plus ancien » compare avec un tableau vide. À vérifier (probablement sans conséquence grâce aux sauvegardes `avant-*`, mais le chemin mérite un journal).
13. **Références mortes dans les commentaires et outils** : `cloudflare/reference/*` (3 renvois dans `idle-ngu-boss-reference-v1.js`, `idle-runtime-boss.js`, tests), `design/ngu-boss-names-fr.json`, `modules/story-popup-v1.js`/`story-popup-2-v1.js` (cités par `ui-amorcage-v1.js` et par la liste de globs de `tools/voice-generate.mjs:185`), `docs/WIKI-NUMBER-COVERAGE.md`, `cloudflare/features/idle/protocol.json` (AGENTS.md/README : dans SOREAL-APP, normal) : mises à jour de commentaires, risque nul.
14. **Outils jamais cités** : `tools/banc-vrai-jeu/mesurer.mjs`, `tools/sons-ia/comparer.py`, `tools/sons-ia/generer.py`, `tools/voice-studio/creer_voix_cthulhu.py`, `tools/voice-studio/essayer_voix_nommees.py` ; plus 22 outils (bench/, scumm-texte/, preparer-push.mjs…) cités seulement dans des docs (probablement lancés à la main : à confirmer avant tout retrait).
15. **Tests inertes ou fragiles** : `assert.ok(true)` isolé dans `idle-sang-rituel-satanique-v1.test.mjs:216` (bloc qui lit `sang-rituel-decor-v1.js` sans rien vérifier) et `idle-titan-wandoos98-guaranteed.test.mjs:61` ; `_src-ordre-idle-*.json` (3 manifestes) jamais lus ; `references/partie-reference-{1,2}.attendu.json` jamais cités par leur nom (probablement par nom construit) ; 4 modules jamais cités par aucun test (`console-propre-v1.js`, `icones-v1.js`, `the-end-ui-v1.js`, `ui-divers-v1.js`) et 2 fichiers src (`idle-adventure-special-groupes-v1.js`, `idle-outils-v1.js`).

---

## (b) Détail par analyse

### 1. Moteur : exports, imports, constantes (`scripts/a1-moteur.mjs`, `a1b-fichiers-src.mjs`)
Méthode : pour chaque `export function/const/class` et `export {…}` de `cloudflare/src/**`, comptage des occurrences du nom dans tous les fichiers JS/MJS non générés (src, local, tests, tools, bench, desktop, public ; `moteur-local-worker-v1.js` exclu car généré) après retrait des lignes `import`/`export … from`. Imports : nom absent du corps du fichier. Fonctions et constantes de premier niveau non exportées : occurrence unique.
Limites : accès dynamique par chaîne (`mod[nom]`) non vu ; un export « utilisé » par une autre fonction elle-même morte compte comme utilisé (pas de transitivité) ; un nom présent dans une chaîne compte comme utilisé.
Résultats (liste complète : annexe `1-moteur-exports-imports-morts.txt`) :
- **Morts certains (5)** : voir trouvaille 2.
- **`export` à retirer (174)** : le nom est utilisé dans son fichier mais jamais importé (ex. toutes les constantes `IDLE_*_V1` de `idle-itopod-roster-v1.js`, `idle-yggdrasil-extra-v1.js`, `idle-macguffins-v1.js`, `idle-textes-v1.js`, `idle-histoires-v1.js`). Confiance : certain ; bénéfice : surface d'API plus claire, rien d'autre.
- **Exports utilisés seulement par des tests (279)** : surtout `idle-questing-v1.js` (29), `idle-macguffins-v1.js` (15), `idle-media-v1.js` (11), `idle-cooking-v1.js` (11), `idle-ngu-snapshot.js` (10), `idle-flux-v1.js` (10). Ce n'est pas du code mort tant que les tests testent un comportement ; à ne toucher qu'avec les tests.
- **Imports inutilisés (54)** : certain (annexe, section `importsInutiles`) ; deux dans `idle-runtime-etat.js` (`recompenseXpBossNiveauSorealIdle_`, `facteurExpBossPerkSorealIdle_`), le reste dans `idle-sqlite-runtime.js` (histoires, tutoriel, textes, gains, profil, aventure : tout le code déplacé dans `idle-runtime-*.js`).
- **Fonctions non exportées jamais appelées** : 1 (`idleNguItopodStatBonusPctV1`). **Constantes de premier niveau jamais lues** : 0.
- **Fichiers src jamais importés** : 0.
Note : `IDLE_OPERATIONS` référence les opérations par nom ; elles n'apparaissent donc pas comme mortes côté moteur (voir analyse 5).

### 2. Code mort côté front (`scripts/a2-front.mjs`)
Méthode : par fichier, comptage des jetons ; fonctions déclarées (`function X(`, hors expressions de tableau) et variables de premier niveau d'IIFE à occurrence unique ; cales `function X(){return REG.X.apply(null,arguments)}` dont le seul autre usage est leur propre corps ; ponts `window.X=` / `window['X']=` / `Object.assign(window,…)` (auto-lecture `window.X=window.X||…` ignorée) comparés aux occurrences hors sites d'assignation sur tout `cloudflare/public`, `local`, `desktop/src` ; registre `REG`/`UI_PARTAGE_V1` : écritures (`REG.k=`, `defineProperty`, `Object.assign`) contre lectures (`REG.k`, `REG['k']`, déstructuration).
Limites : les ponts lus uniquement depuis la console (`__auditerRedessinIdleV1__`…) ou par du HTML stocké en base (tutoriel, histoires) sont vus « sans lecteur » ; les tests ne comptent pas comme lecteurs.
Résultats (annexe `2-front-fonctions-ponts-registre.txt`) :
- **Fonctions mortes (23) + cale (1)** : liste dans la trouvaille 5 ; fichier:ligne dans l'annexe. Faux positif écarté : les fonctions nommées dans des tableaux (`NUKES=[function champignon…]` de `borne-led-v1.js`) ne sont plus signalées.
- **Variables mortes (18)** : `blood-magic-v1.js:335 emojiNomIdleV1_`, `borne-led-v1.js:1099-1100 EG_CRAWL_A/B`, `hud-haut-v2.js:5 dernier`, `machine-dessin-v1.js:92,93,273,320 ZONE_MOB/CHUTE_PX/anneaux/CHUTE_PIECE`, `ngu-labo-v1.js:64 ETOILES`, `roue-journaliere-v1.js:20 CLAIRES`, `ui-aventure-1-v1.js:2401 pvMax`, `ui-aventure-2-v1.js:2174 groupePrecedent`, `ui-boucle-v1.js:1613 prod`, `valise-accident-v1.js:44 COULURES`, `wandoos-retro-v1.js:464 vitTexte`, `yggdrasil-elfes-v1.js:347 ETAPES_FRUITS_`, `soreal-idle-ui.js:193 IDLE_CLIENT_PROTOCOL_VERSION` (**à vérifier** : AGENTS.md dit que SOREAL-APP la compare à son snapshot), `soreal-idle-ui.js:1805 idleCubeDetailsTimerV1`.
- **Ponts sans lecteur** : 57 « CERTAIN » (aucun autre jeton) et 140 « VERIFIER » (lus seulement dans leur fichier ≤ 2 fois, typiquement une garde `if(window.__x__)return`). Liste complète annexe, section `pontsSansLecteur`.
- **Ponts lus sans définition (17)** : `AndroidSoreal`, `sorealDesktop`, `DeviceOrientationEvent`, `HTMLImageElement`, `IDBKeyRange`, `OfflineAudioContext`, `webkitOfflineAudioContext`, `createPiperPhonemize`, `SorealTitanComportementsV1` (défini sous un autre mécanisme) = environnement ; réels à regarder : `__SOREAL_IDLE_BORNE_ANIM_FORCEE__` (borne-led), `__SOREAL_IDLE_CHAT_MAJ_MENU__` (chat), `__SOREAL_IDLE_SCUMMVM_SAVE_V1__` (scummvm-progres), `__SOREAL_IDLE_FORCER_SYNCHRO_V1__` (textes-admin), `__SOREAL_IDLE_NARRATION_AUDIO_MANIFEST__` (tutorial-tts), `__SOREAL_IDLE_TM_PROJECTION_V1__`, `__jouerSonClicSorealV1__`, `mesurerInterfaceMobileV31` : probablement des interrupteurs optionnels ou des liaisons tardives (lecture protégée) ; ce sont ceux que `audit-architecture.mjs` appelle « globales lues sans être posées » (liste blanche de 5). Confiance : à vérifier.
- **Registre REG** : 777 clés écrites, 888 lues ; 16 écrites jamais lues (trouvaille 6) ; aucune clé réelle lue sans définition (les 11 résultats sont des alias locaux `q`, `s`, `t`… de `challenges-v1.js` et `UI_PARTAGE_V1` lu comme propriété, faux positifs).

### 3. Modules et `index.html` (`scripts/a3-modules.mjs`, `a3b-effets.mjs`, `a3c-ordre.mjs`)
- 254 `<script defer src>` + 5 modules différés (groupe `admin`, table JSON) ; chaque fichier existe ; aucun doublon d'inclusion.
- **Présents mais non chargés** : `modules/local-neural-piper-v1.js` (458 lignes ; non chargé depuis le 2026-11-07, cité par `tools/voice-generate.mjs`, `voice-studio/serveur.py` et 3 tests : voulu) et `traduction-anglais-dict-v1.json` (chargé par `fetch`, pas par script). `mediapipe-1.2.0/` et `vendor/` sont des dossiers.
- **Modules sans effet observable** : aucun (heuristique : ni pont, ni écouteur, ni DOM, ni registre). Annexe `3-modules-peu-effets.txt` : modules à très peu d'effets mais tous fournisseurs d'un pont lu ailleurs (formateurs, catalogues, `garderie-bocaux-formes-a/b/c`, `titans-comportements-v1`, `mobs-types-v1`).
- **Familles de variantes** : paires page HTML / vdom pour Augmentations, Money Pit, Machine, ITOPOD, Aventure, Blood Magic (voir trouvaille 8) ; `garderie-bocaux-formes` en 4 fichiers (-v1, -a, -b, -c) ; `release-notes*` en 4 fichiers (2 017 lignes d'historique) ; quatre `item-*-r2-v74/75/77/78` ; `ui.js` (reste du `ui.html` de SOREAL-APP).
- **Ordre de chargement** : aucune lecture, au niveau du corps d'IIFE (indentation ≤ 2), d'un pont fourni par un script chargé plus tard. Limite : n'attrape pas les lectures conditionnelles imbriquées ; idée de test dynamique en (d).

### 4. CSS (`scripts/a4-css.mjs`)
Méthode : sélecteurs extraits des 45 feuilles, du `<style>` d'`index.html` et des blocs de style injectés par les modules (2 279 classes définies, 223 `@keyframes`) ; usage = jeton présent dans le JS/HTML/JSON de production. Un jeton `xxx-` ou `-xxx`, ou un radical sans suffixe numérique/`-vN`, trouvé dans le JS classe la classe en « peut-être dynamique ».
Limites : les classes utilisées par du contenu stocké en base ou par un tutoriel serveur ; les classes « crochet » volontairement sans règle.
Résultats (annexe `4-css-classes-keyframes.txt`, listes complètes) :
- **Mortes probables (56)** et **peut-être dynamiques (63)** : voir annexe ; dominante : `soreal-idle-*-v32/v78/v1` de `soreal-idle-ui.css`/`itopod.css`/`themes.css`.
- **Utilisées en statique sans règle CSS (397)** : bruit élevé (crochets pour `querySelector`, classes d'état `.on`, `.rang`…) ; à utiliser seulement pour repérer les fautes de frappe. Aucune action automatique recommandée.
- **`@keyframes` mortes (7)** : `rgFeuV1`, `bnPulse`, `tmmFizz`, `tmmMonte`, `sorealHaloBossV1`, `sorealHaloJoueurV1`, `sorealHudAurore` ; 1 « probable » : `soreal-idle-titan-brille-v1` (nom présent dans le JS, utilisation à vérifier). **Utilisée sans définition** : `sorealAlPodiumV1` (themes.css:1533 environ).
- Rappel : la dette `!important` est plafonnée par l'audit d'architecture (2 508 en CSS, 348 en JS), aucune nouvelle dérive.

### 5. Opérations (`scripts/a5-operations.mjs`, `a5e-sites.mjs`, `a5f-actions.mjs`)
- `IDLE_OPERATIONS` (idle-sqlite-runtime.js:1045) = 78 ; contrat `idle-protocol.json` = 78, protocolVersion 1, **identiques** (ensemble égal).
- `LOCALES` (34), `MODIFIENT_LE_JOUEUR` (8), `OPERATIONS_DE_JEU_V1` (31) : toutes les opérations nommées existent ; aucune opération n'est à la fois locale et « modifie le joueur ». Les 3 locales absentes de `OPERATIONS_DE_JEU_V1` sont les lectures `obtenirEtatSorealIdle`, `synchroniserSorealIdle`, `obtenirEtatBoutiqueSorealIdle` (cohérent avec le commentaire « les simples lectures ne revendiquent rien »). Aucune opération de jeu locale n'est absente de `OPERATIONS_DE_JEU_V1`.
- Site d'appel (forme `.nom(` ou `'nom'`, moteur-local-v1.js exclu car il ne fait que lister) : 14 sans site (trouvaille 7) ; 0 chaîne `*SorealIdle` du client qui ne soit pas une opération (le seul résultat, `navButtonSorealIdle`, est un identifiant DOM). Note : `obtenirAccesSorealIdle` est appelée par `standalone-bridge.js` ; `definirPseudoSorealIdle` est traitée à part dans le pont.
- Actions de `agirProgressionSorealIdle` (annexe `5-actions-agirProgression.txt`) : 88 actions comparées côté moteur, 117 `action:'x'` côté client. Les 37 actions « client sans traitement évident » sont des sous-actions de l'Aventure/quêtes traitées par `idle-adventure-v47.js` (routage par `mode`), pas des manques. **Actions moteur sans envoi `action:"x"` dans ce dépôt** : `selectAugment` (idle-ngu-actions.js:405) et `allocateHack` (idle-ngu-pistes.js:705, mais testé par `idle-hacks-r3-par-hack-v1`) n'ont aucun site d'appel client sous cette forme ; `daycarePlace`/`daycareRemove`/`difficulty` ont une occurrence brute dans le client ; `admin-reinitialiser` appartient à la route profil. Confiance : à vérifier (un envoi construit par concaténation n'est pas vu).

### 6. Clés de stockage (`scripts/a6-storage.mjs`)
Méthode : appels `local/sessionStorage.get/set/removeItem` à clé littérale ou à constante résolue par `const X='soreal_idle_…'` du même fichier ; 61 appels à clé calculée non résolus (wrappers locaux `cle`, `CLE_*`, `idleMenusAckCleV1_`…) ; 2 `indexedDB.open` (`soreal_idle_moteur_local_v1`, ScummVM `/home/web_user`).
Limites : les clés écrites par un wrapper commun ne sont pas rattachées à leurs lecteurs ; les 281 « définies sans accès » de l'annexe sont surtout des identifiants DOM `sorealIdle…V1` (bruit : ne pas utiliser).
- Écrites jamais lues : `soreal_idle_theme_v1`, `soreal_idle_theme_vus_v1` (lues via `cle` générique, faux positif), `soreal_idle_diag_v1_reculs_tm` (diagnostic ; l'expression EXCLUES `^(…|soreal_idle_diag_v1|…)` n'a pas de `$` final, donc le préfixe l'exclut bien). `soreal_idle_diag_suspects_v1` (interrupteur de débogage lu par `diag-fluidite-v1.js:334`, jamais écrit par le code) n'est PAS couverte par EXCLUES : si Norman la pose à la main, elle serait recopiée sur le compte ; sans conséquence, mais à ajouter à la liste par cohérence.
- Lues jamais écrites : `horsligne_soreal_jeton_v1` (écrite par l'application), `soreal_idle_effet_feu/meteo/orage_v1` et `soreal_idle_volume_musique_v1` (écrites par un réglage à clé calculée ; toutes couvertes par EXCLUES), `soreal_idle_moteur_local_v1` (supprimée si `"0"`, jamais écrite : interrupteur historique, voir `moteur-local-v1.js:45`).
- **EXCLUES vs règle n°6** : tous les préfixes de la règle (volume, son_actif, tutorial_tts_auto, effet, boss_gong_index, victoire_boss_index, album_zoom) sont présents et correspondent à des clés réelles ; aucun motif d'EXCLUES sans clé. Six clés `sorealIdle…V1_` signalées par la détection « volume/voix » sont des identifiants DOM, pas des clés de stockage. Test de garde existant : `idle-prefs-compte-cles-v1`.

### 7. Tests (`scripts/a7-tests.mjs`)
1 439 fichiers `.test.mjs` + 26 aides. Aucun sans assertion, aucun doublon exact ni quasi-doublon (Jaccard ≥ 0,7 sur les lignes d'assertion), aucun import relatif cassé.
- `assert.ok(true)` : `idle-sang-rituel-satanique-v1.test.mjs:216`, `idle-titan-wandoos98-guaranteed.test.mjs:61`.
- Uniquement négatifs : `idle-aucune-mention-wiki-v1`, `idle-combat-sans-phrases-anciennes-v1` (tests de non-régression légitimes ; ils passent à vide si le texte est déplacé).
- Chemins lus inexistants (5, tous dans des boucles ou gardés) : polices `roboto-condensed-700-latin.woff2`, `barlow-semi-condensed-600-latin.woff2` (`idle-augment-emplacement-vide-v1`), `dos-cartes/normal/boss-10.webp`, `titan-10.webp`, `design/apercu-redroom-visage/_tmp-visage/photo.png` (fichier temporaire non versionné : ce test échoue sur une machine propre ou le chemin est facultatif ; **à vérifier**).
- Tests écrivant dans le dépôt : `idle-migrations-v1`, `idle-synchro-appels-v1` (fichiers de référence régénérés ?).
- Orphelins : `references/partie-reference-{1,2}.attendu.json` (non cités par nom), `_src-ordre-idle-{adventure-v47,ngu-progression,sqlite-runtime}.json`.
- Tests dont le nom évoque un comportement retiré (16, légitimes : tests de non-retour) : liste en annexe.
- 46 tests de moins de 12 lignes (souvent un seul `assert.match` de source) : fragilité aux refactorings, pas de code mort.
- Couverture : `console-propre-v1.js`, `icones-v1.js`, `the-end-ui-v1.js`, `ui-divers-v1.js` (via `_ui-sources` en pratique), `idle-adventure-special-groupes-v1.js`, `idle-outils-v1.js` ne sont cités par aucun test.

### 8. Fichiers orphelins (`scripts/a8-orphelins.mjs`)
- `cloudflare/public` (867 fichiers non JS/CSS/HTML) : 0 sans aucune citation de nom ni de dossier ; 9 dossiers référencés par construction d'identifiant (`magic/boss` 229 fichiers/9,8 Mo, `magic/fonds` et `magic/safe` 30 chacun, `dos-cartes/normal`, `intro`, `cthulhu`, `perks`…) dont on ne peut pas prouver l'usage fichier par fichier. **Limite** : le test par nom de fichier est indulgent ; une vraie vérification demande d'énumérer les identifiants (idée en (d)).
- Outils : 5 jamais cités (trouvaille 14) ; 22 cités seulement par docs/design.
- Poids : `cloudflare/public` 54 Mo, `design/apercu-*` ~103 Mo (0 référence sauf redroom), `cache.json` 9,9 Mo à la racine (cache de décompilation IL, utilisé seulement par `tools/banc-vrai-jeu/scene/ilgrep.mjs` ; dernier commit le 2026-11-16 ; probablement à déplacer ou à ignorer), `desktop/art` 7,8 Mo, `moteur-local-worker-v1.js` 1,85 Mo (généré, voir ci-dessous), `mediapipe …wasm` 14,5 Mo (voulu).
- Générés versionnés : `pins-assets.json` à jour (304 fichiers) ; `moteur-local-worker-v1.js`/`sql-wasm-v1.wasm` : le test `idle-moteur-local-v1` les compare à la source, non relancé ici.
- `docs/` : 12 fichiers d'audit historiques (AUDIT-*, WORKLOG…) ; `android/` ne contient que les sources (les APK/`build/` sont ignorés par git, bien).

### 9. Nommage et versions (`scripts/a9-refs.mjs`)
- `docs/UI-MONOLITH-HISTORY.md` existe (349 blocs `## Bloc N`) ; les 38 ancres citées par `soreal-idle-ui.js` (`#bloc-N`) correspondent à des blocs (mon premier contrôle cherchait mal l'ancre : aucun écart).
- Chemins cités mais inexistants (10) : voir trouvaille 13 ; noms versionnés cités mais absents (13) : `index-global-read-coordinator-v55.js` (dans SOREAL-TV, normal), `story-popup-v1.js`/`story-popup-2-v1.js`, `traduction-anglais-dict-v1.js` (en réalité `.json`, 3 tests), `long-press-v197.js`/`audio-effects-v197.js` (supprimés, cités en commentaire), `names-v1.mjs`, `planning-trophy-alarm-entry-v1.js`, `graine-contenu-v1.js` (test : `graine-contenu-v1.json`), `objets-jeu-v1.js`, `idle-zones-full-v2.js`, `idle-sets-full-v1.js` (scripts `design/`).
- Suffixes de version non `-v1` (12 modules) : `adventure-scene-v79`, `audio-effects-v199`, `basic-training-stability-v121`, `hud-haut-v2`, `interaction-repair-v79`, `item-extra-r2-v77`, `item-images-r2-v74`, `item-infinity-cubes-r2-v78`, `item-specials-early-v75`, `long-press-v200`, `meta-progression-v130`, `tutorial-tts-v202`. Les numéros sont des reliquats du numéro de version du jeu monolithique (V74-V202), sans lien avec le protocole (`protocolVersion` 1) ni avec `?v=` ; renommer est risqué (pins, tests, `_ui-ordre-origine.json`, bridges `__…_V209__` ≠ nom de fichier `tutorial-tts-v202`).
- Pins : `maj-pins.mjs --verifier` = 304 fichiers à jour.
- Contrat de protocole : égal à `IDLE_OPERATIONS` ; `IDLE_CLIENT_PROTOCOL_VERSION` (`soreal-idle-ui.js:193`) n'est lue nulle part dans ce dépôt (voir analyse 2).

### 10. Dette et pièges (`scripts/a10-dette.mjs`, `a10b-catch.mjs`)
- TODO/FIXME/HACK/XXX : 2 résultats, deux faux positifs (« TODO documenté » dans `scummvm-sauvegarde-v1.js:19`, texte du vœu « HACK HACK » dans `idle-wishes-v1.js:130`).
- `console.log` hors outils : 0 ; `if(false)` : 0 ; blocs de code commenté ≥ 4 lignes : 0 (heuristique prudente).
- Fonctions > 450 lignes et fichiers > 2 700 lignes : 0 (l'audit d'architecture le confirme ; 4 fichiers > 150 Ko : `borne-led-v1.js` 234 Ko, `sang-rituel-decor-v1.js` 207 Ko, `augmentations-page-v1.js` 151 Ko, `ui-aventure-2-v1.js` 151 Ko).
- **`catch{}` vides dans `src` : 52** (liste annexe) ; sur chemins critiques : `idle-local-sync-v1.js:183` (lecture d'une sauvegarde), `:202`, `:369`, `:389` (`serveur=[]`/`srv=[]`, comparaison de fraîcheur), `idle-runtime-actions.js:947` (`clearContent` de `KO_JUSQUA` : sans danger), `idle-runtime-etat.js:277` (plafond d'énergie NaN → repli), `idle-runtime-joueurs.js:990` (`user_json` illisible → `{}`), `idle-runtime-catalogue.js` (4 : caches), `idle-sqlite-runtime.js:1266/1281` (figement de `Date.now` ; en cas d'échec, l'heure de l'opération n'est plus fixée mais rien n'est corrompu). Côté client : `standalone-bridge.js`, `moteur-local-v1.js`, `prefs-compte-v1.js` ont des dizaines de `catch(_){}` ; aucun ne masque l'écriture d'une sauvegarde (les échecs d'envoi passent par `avertirRefusDurable`/diagnostic) ; seul `moteur-local-v1.js:121` (`kv("ecrire")` renvoie faux sans trace) et `:233` méritent un journal.

---

## (c) Plan de nettoyage proposé (par lots)

| Lot | Contenu | Risque | Tests à lancer |
|---|---|---|---|
| 0 | Documentation : corriger les 10 chemins fantômes dans les commentaires, `voice-generate.mjs:185` (globs `story-popup`) | nul | aucun (ou `idle-audit-architecture-v1`) |
| 1 | Retirer les 54 imports inutilisés (surtout `idle-sqlite-runtime.js`), les 5 éléments moteur morts, puis le mot `export` des 174 symboles internes | faible (ordre d'initialisation des imports circulaires) | `idle-moteur-local-v1`, `idle-run-operation-sync-critical-section`, `idle-protocol-contract`, tests `idle-ngu-*`, puis reconstruction `build-moteur-local.mjs` + `maj-pins.mjs` (le worker local est généré : tout changement de `src/` impose la reconstruction, règle n°7) |
| 2 | Front : supprimer 23 fonctions + 1 cale + 18 variables mortes, les 16 clés `REG` sans lecteur | faible à moyen (les tests reconstituent le monolithe via `_ui-ordre-origine.json` : régénérer ce manifeste si un test le réclame) | `idle-audit-architecture-v1`, `idle-fluidite-morph-traduction-v1`, les tests ciblant chaque module touché (`_ui-sources`) |
| 3 | Ponts sans lecteur : retirer ceux jamais appelés ; conserver (et documenter dans AGENTS.md) ceux de console ; déplacer les 8 crochets `*_TEST__` derrière un indicateur de test | moyen (un pont lu depuis la console ou un tutoriel en base) | `idle-redessin-invisible-v1`, `idle-prefs-compte-cles-v1`, test de chaque pont retiré |
| 4 | CSS : retirer les 56 classes mortes et les 7 keyframes mortes après accord de Norman ; **définir ou retirer `sorealAlPodiumV1`** | moyen (catalogue des visuels, règle 5 d'AGENTS.md) | `idle-catalogue-visuels-v1`, `idle-barres-boucles-parfaites-v1`, regénérer `inventaire-visuels.mjs --ecrire` |
| 5 | Opérations : lister avec Norman les 14 sans site d'appel contre SOREAL-APP/TV (`Soreal_Idle_UI.html`, `cloudflare-bridge.js`) avant toute décision ; ne rien retirer sans montée de `IDLE_PROTOCOL_VERSION` | élevé si fait sans vérification | `idle-protocol-contract` |
| 6 | Tests : supprimer les deux `assert.ok(true)` ou y mettre une vraie assertion, retirer les 3 manifestes `_src-ordre-*.json` orphelins, vérifier `_tmp-visage/photo.png` | faible | les tests concernés |
| 7 | Fichiers : archiver hors dépôt `design/apercu-*` (103 Mo) et `cache.json` (garder une note de reconstruction), trier les 5 outils non cités | nul pour le jeu (mais « rien n'est jamais perdu » : accord de Norman, garder un tag git) | aucun |
| 8 | Architecture : décider de l'avenir des pages HTML de repli (vdom) et des modules `item-*-r2-v7x`, `ui.js` (fusion/renommage) | moyen à élevé (pins, tests, `?v=`) | suite complète |

Avant chaque lot qui touche `cloudflare/src/` : `node cloudflare/tools/build-moteur-local.mjs` puis `node cloudflare/tools/maj-pins.mjs`, et la suite complète avant le push (règle de déploiement d'AGENTS.md ; note du jour avant push).

---

## (d) Idées de tests de garde permanents

1. **Modules orphelins** : échoue si un fichier de `public/modules/*.js` n'est ni dans un `<script src>` d'`index.html`, ni dans la table des modules différés, ni dans une liste blanche explicite (`local-neural-piper-v1.js`).
2. **Imports inutilisés dans `src`** : test statique (esbuild + comptage de jetons, comme `a1-moteur.mjs`) avec plafond actuel puis 0 ; refuse un nouvel import sans usage.
3. **Fonctions et variables mortes dans les modules front** : plafond (23/18 aujourd'hui) qui ne peut que descendre, sur le modèle des plafonds de l'audit d'architecture.
4. **Ponts `window.__x__` sans lecteur** : même mécanique ; liste blanche des ponts de console (`__auditerRedessinIdleV1__`…) et des crochets de test.
5. **`@keyframes` utilisée mais non définie** (`sorealAlPodiumV1`) : test CSS simple (échoue dès qu'une animation nommée n'a pas de `@keyframes`).
6. **Opérations** : test qui échoue si une opération d'`IDLE_OPERATIONS` n'apparaît dans aucune des quatre listes attendues (contrat, appel client ou liste « sans appelant, vérifiée côté APP » à maintenir à la main), et si `LOCALES`/`MODIFIENT_LE_JOUEUR`/`OPERATIONS_DE_JEU_V1` se chevauchent.
7. **Clés `localStorage` exclues** : test qui échoue si une clé dont le nom contient volume/son/voix/effet/zoom n'est pas couverte par `EXCLUES` (étend `idle-prefs-compte-cles-v1`) ; vérifier en même temps que `soreal_idle_diag_*` est bien exclue (voir analyse 6).
8. **Tests inertes** : test qui scanne `tests/*.test.mjs` et refuse `assert.ok(true)` ou un fichier sans aucune assertion.
9. **Ordre de chargement** : test dynamique (jsdom ou faux `window` du banc) qui charge les scripts d'`index.html` dans l'ordre et échoue si l'un d'eux lève ou lit un pont `undefined` à son chargement.
10. **Références de commentaires** : test qui vérifie que tout chemin `docs/…`, `design/…`, `cloudflare/…`, `modules/…` cité dans un commentaire existe (liste blanche pour SOREAL-APP/TV).
11. **Poids des aperçus** : test (ou contrôle de pré-push) qui plafonne la taille cumulée de `design/apercu-*` et refuse les nouveaux PNG > 1 Mo hors dossier d'archive.
12. **Images dynamiques** : générateur qui énumère les identifiants de `magic/boss`, `perks`, `dos-cartes` attendus par le code et échoue sur tout fichier hors liste (détection réelle des orphelins que l'analyse 8 ne peut pas prouver).

---

## Annexe : scripts et annexes

Dossier `design/audit-2026-11-30/scripts/` (copie complète). Préparation : `git ls-files > files.txt` (chemin codé en dur dans `lib.mjs`, à adapter) ; `esbuild` est pris dans `cloudflare/local/node_modules`. Piège d'outillage : les expressions régulières à antislash sont construites avec `String.raw`.

| Script | Rôle | Annexe produite |
|---|---|---|
| `lib.mjs` | lecture du dépôt, retrait de commentaires par esbuild, comptage de jetons | |
| `a1-moteur.mjs` | exports / imports / fonctions mortes du moteur | `annexes/1-moteur-exports-imports-morts.txt` |
| `a1b-fichiers-src.mjs` | fichiers src jamais importés | `annexes/1-fichiers-src-importes.txt` |
| `a2-front.mjs` | fonctions, variables, ponts `window`, registre REG | `annexes/2-front-fonctions-ponts-registre.txt` |
| `a3-modules.mjs`, `a3b-effets.mjs`, `a3c-ordre.mjs` | modules vs `index.html`, effets, ordre de chargement | `annexes/3-*.txt` |
| `a4-css.mjs` | classes CSS et keyframes | `annexes/4-css-classes-keyframes.txt` |
| `a5-operations.mjs`, `a5e-sites.mjs`, `a5f-actions.mjs` | opérations, sites d'appel, actions d'`agirProgression` | `annexes/5-*.txt` |
| `a6-storage.mjs` | clés localStorage/IndexedDB | `annexes/6-cles-stockage.txt` |
| `a7-tests.mjs` | qualité et couverture des tests | `annexes/7-tests.txt` |
| `a8-orphelins.mjs` | fichiers orphelins, outils, poids | `annexes/8-orphelins-tailles.txt` |
| `a9-refs.mjs` | références mortes, familles de versions | `annexes/9-references-versions.txt` |
| `a10-dette.mjs`, `a10b-catch.mjs` | marqueurs, `catch{}`, tailles | `annexes/10-*.txt` |

Faux positifs identifiés et corrigés pendant l'audit (à connaître si on relance) : regex avec retour arrière (`REG.nom8` lu comme `REG.nom`), fonctions nommées dans des tableaux, noms de ponts lus par `onclick` dans des chaînes, ancres `## Bloc N` de `UI-MONOLITH-HISTORY.md`.
