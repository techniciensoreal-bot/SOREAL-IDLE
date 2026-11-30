# Audit transversal : « local » contre « serveur » (2026-11-30)

Auteur : audit en lecture seule (aucun fichier source, test ni configuration modifié). Dépôt : SOREAL-IDLE, branche main, HEAD 783a780f.
Outils : Chrome sans fenêtre piloté par DevTools, serveurs locaux `essai-local.mjs` (ports 8796 partie débloquée boss 140 riche en Or ; 8798 / 8799 / 8800 comptes pauvres, boss 140 / 5 / 1), scripts temporaires hors dépôt (dossier scratchpad `trv/`). Tous les serveurs et navigateurs ont été arrêtés. Aucun accès à la production.

Limites des mesures : serveur sur localhost (aller-retour réseau ~1 ms), Chrome headless à rendu logiciel (les pourcentages de CPU du fil principal sont pessimistes en absolu, mais comparables d'un menu à l'autre), un seul passage par scénario (2 à 4 répétitions pour les clics). Les durées « moteur » sont celles du Worker local sur une partie débloquée (synchro ≈ 25 ms).

## (a) Résumé : les 10 constats les plus graves

Conclusion d'ensemble : en jeu local, la **latence d'un clic n'est pas la cause** du ressenti « serveur » : l'interface répond en 1 à 5 ms (optimiste) et le moteur local confirme en 40 à 160 ms. L'effet « serveur » vient de l'**architecture héritée du mode serveur qui tourne encore par-dessus le moteur local** : file d'actions et verrous pensés pour un réseau lent, deuxième simulation du jeu dans la page réconciliée par polling, synchros très fréquentes qui rapatrient 159 Ko d'état complet, appels réseau « de contenu » à l'usage, sauvegarde complète de 54 Ko toutes les 10 s.

| # | ID | Sév. | Constat (une ligne) |
|---|---|---|---|
| 1 | TRV-01 | Majeur | 18 des 34 opérations de `LOCALES` sont des **stubs désactivés** (`ok:false`, code `SOREAL_IDLE_V47_LEGACY_DISABLED`) ; le client garde toute la machinerie de « lots » (équiper, fusionner, boutique, forge, sac, auto-aventure) conçue pour un serveur lent. |
| 2 | TRV-02 | Majeur | **Deux sources de vérité** pour Or / PV / barres : le Worker et une re-simulation dans la page (rejeu des cycles d'Augmentations, or de la Machine, trajectoire, PV boss), réconciliées à chaque synchro ; or mesuré : remontée de +1e13 (1e-5) 70 ms après un clic, écart moteur/page ≤ 5e-10 sinon. |
| 3 | TRV-03 | Majeur | **PV max affichés 1000/1000, moteur 1010/1010**, constant sur 7/7 synchros (joueur neuf, boss 5) : la page n'adopte jamais la valeur du moteur (cause à confirmer). |
| 4 | TRV-04 | Majeur | **Cadence de synchro locale excessive** : Machine temporelle une synchro toutes les 134 ms (112 appels / 15 s, ≈ 19 % du Worker), Augmentations 289 ms, NGU / ITOPOD / Wandoos ≈ 350 ms ; chaque réponse = 159 Ko d'état complet + redessin. |
| 5 | TRV-05 | Majeur | **Envoi de sauvegarde complet** : 54 Ko (dont 47 Ko de « Stats JSON ») toutes les 10 s dès qu'une action a eu lieu : 325 Ko / minute mesurés, ≈ 19 Mo / heure ; gzip donnerait 7,9 Ko (÷ 6,9). Aucun delta. |
| 6 | TRV-06 | Majeur | **Contenu demandé au serveur à l'usage** : `obtenirTutoriel` à la 1re visite de chaque menu (18 menus sur 19), `obtenirHistoireBoss` à chaque nouveau boss, météo du Trou sans fond, roster + profils de l'ITOPOD (8 Ko), classement : en production chacun ajoute un aller-retour visible avant l'affichage. |
| 7 | TRV-07 | Majeur | **Pas de garde-fou du Worker** : `parler()` n'a aucun délai ; un Worker qui se fige bloque la file pour toujours ; un `onerror` bascule **sans bandeau** sur le serveur (état plus ancien, retour en arrière silencieux) et coupe la copie IndexedDB. |
| 8 | TRV-08 | Majeur (mort) | Auto-aventure V30 **morte** (`idleAutoAventureV30` n'est jamais mis à `true`) mais son arrêt envoie encore un lot `autoAdventure` vers un stub qui répond « ancienne mécanique désactivée ». |
| 9 | TRV-09 | Mineur | Le HUD Or / EXP / AP n'est réécrit que par une synchro ou par le tick de la Machine / Augmentations : un gain venu d'ailleurs apparaît par paliers de 1,5 s (Combat, Entraînement) au lieu de continu. |
| 10 | TRV-10 | Mineur | CPU du fil principal mesuré 33 à 69 % en jeu inactif (headless) : 102 `setInterval` dans `modules/`, dont une vingtaine permanents ≤ 250 ms, recalculs de style 12 à 17 %. |

Aucun défaut « Critique » au sens de la règle n°7 : **aucune opération de jeu qui modifie la ligne du joueur ne reste au serveur** (voir (b)).

## (b) Cartographie des opérations

Source : `IDLE_OPERATIONS` (`cloudflare/src/idle-sqlite-runtime.js:1045`, 78 opérations, égale au contrat `contracts/idle-protocol.json`), `LOCALES` (`modules/moteur-local-v1.js:11`), `OPERATIONS_DE_JEU_V1` (`src/idle-local-sync-v1.js:236`), `MODIFIENT_LE_JOUEUR` (`moteur-local-v1.js:20`). Tableau généré par script (`ops.mjs` / `tab.mjs`, recherche de chaque nom dans `public/`, `src/`, `tests/`, `tools/`).

Totaux : 78 opérations ; **34 locales** (Worker) ; 44 au serveur ; 8 « modifient le joueur » (envoi de l'état de la page avant l'appel, rechargement de la page après : annulerVictoireTitanAdmin, crediterExpAdmin, retirerRecordCombatLongAdmin, reinitialiserCompteComplet, preparerPartieTest, copierPartieASurB, definirPartieDev, definirPseudo). **Parmi les 34 locales, 18 sont des stubs désactivés.** Les 16 opérations de jeu réellement actives sont toutes locales et toutes dans `OPERATIONS_DE_JEU_V1` (cohérence LOCALES / OPS_DE_JEU : parfaite ; `synchroniser`, `obtenirEtat`, `obtenirEtatBoutique` sont absentes d'OPS_DE_JEU à juste titre, ce sont des lectures).

Vérification règle n°7 : aucune opération qui écrit la ligne du joueur n'est restée « serveur » hors les 8 ci-dessus (documentées). Opérations serveur qui LISENT la ligne du joueur côté serveur donc avec un retard de 10 à 60 s sur la page locale : `obtenirMesRangs` (records-perso-v1.js:106), `obtenirClassement` (ui-chroniques-v1.js), `battement` (activité) : voir TRV-12.

Actions de `agirProgressionSorealIdle` (la porte unique de ~110 actions) : toutes passent par le Worker local. 111 libellés `action:'…'` distincts dans `public/` (allocate, allocateNgu, buyExpShop, castBloodSpell, moneyPit, useYggFruit, challenge, adventure, inventoryAuto, setUiPrefs…) ; le moteur en traite ≈ 81 `action ===` dans `idle-ngu-actions.js` / `idle-ngu-systemes.js` / `idle-runtime-actions.js`. Hors `agirProgression`, `lire` / `ecrire` / `effacer` (ScummVM) passent par `fetch` direct vers `/api/idle/scummvm/…` (donnée par compte, serveur par nature).

Chemins qui retombent au serveur (et ce qui se passe) :
- `?local=0` (par page, non enregistré), navigateur sans Worker / WebAssembly / IndexedDB, interrupteur général (`IDLE_LOCAL_DESACTIVE`) : au prochain chargement, mode serveur complet (aller-retour 0,5 à 1 s et synchro 1 à 2 s selon AGENTS.md). Non mesuré ici (le serveur local répond en ~1 ms, non représentatif).
- Échec au démarrage (export > 3 min, IndexedDB > 4 s, Worker > 20 s) : `appeler()` renvoie `null`, `callIdleV1` retombe au serveur (`standalone-bridge.js:361-366`), `echec=true` rend `actif()` faux.
- **Échec en cours de partie** (`worker.onerror`, `moteur-local-v1.js:261`) : `vivant=false`, `echec=true`, les appels en vol sont rejetés, les suivants partent au serveur **sans bandeau** et avec l'état serveur (≤ 10 s à 60 s de retard) ; `sauverCopie()` refuse d'écrire (`!vivant`). Voir TRV-07.

### Table complète

| Opération | Exécution | LOCALES | OPS_DE_JEU | MODIFIENT | Appelants client (public/) | Statut |
|---|---|---|---|---|---|---|
| annulerVictoireTitanAdmin | Serveur | non | non | oui | aucun | serveur (administration) |
| crediterExpAdmin | Serveur | non | non | oui | credit-exp-admin-v1.js | serveur (administration) |
| retirerRecordCombatLongAdmin | Serveur | non | non | oui | credit-exp-admin-v1.js | serveur (administration) |
| lireGainsExpAdmin | Serveur | non | non | non | credit-exp-admin-v1.js | serveur (administration) |
| battement | Serveur | non | non | non | chat-v1.js, credit-exp-admin-v1.js | serveur par nature (donnée partagée) |
| lireFlux | Serveur | non | non | non | aucun | serveur par nature (donnée partagée) ; AUCUN appelant client |
| lireChat | Serveur | non | non | non | chat-v1.js | serveur par nature (donnée partagée) |
| envoyerChat | Serveur | non | non | non | chat-v1.js | serveur par nature (donnée partagée) |
| supprimerMessageChat | Serveur | non | non | non | chat-v1.js | serveur par nature (donnée partagée) |
| obtenirHistoireBoss | Serveur | non | non | non | story-engine-v1.js | serveur (contenu admin / lecture) |
| obtenirIntro | Serveur | non | non | non | intro-diaporama-v1.js | serveur (contenu admin / lecture) |
| listerHistoiresAdmin | Serveur | non | non | non | admin-histoires-v1.js | serveur (administration) |
| enregistrerHistoireAdmin | Serveur | non | non | non | admin-histoires-v1.js | serveur (administration) |
| supprimerHistoireAdmin | Serveur | non | non | non | admin-histoires-v1.js | serveur (administration) |
| obtenirTutoriel | Serveur | non | non | non | tutoriel-v1.js | serveur (contenu admin / lecture) |
| listerTutorielAdmin | Serveur | non | non | non | admin-tutoriel-v1.js | serveur (administration) |
| enregistrerTutorielAdmin | Serveur | non | non | non | admin-tutoriel-v1.js | serveur (administration) |
| supprimerTutorielAdmin | Serveur | non | non | non | admin-tutoriel-v1.js | serveur (administration) |
| reglerAncienTutorielAdmin | Serveur | non | non | non | admin-tutoriel-v1.js | serveur (administration) |
| obtenirTextesSurcharges | Serveur | non | non | non | textes-admin-v1.js | serveur (contenu admin / lecture) |
| listerTextesAdmin | Serveur | non | non | non | textes-admin-v1.js | serveur (administration) |
| enregistrerTexteAdmin | Serveur | non | non | non | phrases-coffre-valise-v1.js, textes-admin-v1.js | serveur (administration) |
| supprimerTexteAdmin | Serveur | non | non | non | phrases-coffre-valise-v1.js, textes-admin-v1.js | serveur (administration) |
| definirValidationVoixAdmin | Serveur | non | non | non | textes-admin-v1.js | serveur (administration) |
| definirChroniqueDefinitiveAdmin | Serveur | non | non | non | textes-admin-v1.js | serveur (administration) |
| marquerChroniqueEntiereAdmin | Serveur | non | non | non | aucun | serveur (administration) |
| agirProgression | Worker local | oui | oui | non | credit-exp-admin-v1.js, diag-fluidite-v1.js, prefs-compte-v1.js +2 | actif |
| definirAllocationsEntrainement | Worker local | oui | oui | non | basic-training-stability-v121.js, ui-entrainement-v1.js | actif |
| acheterAmelioration | Worker local | oui | oui | non | purchase-sound-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| acheterAmeliorations | Worker local | oui | oui | non | purchase-sound-v1.js, ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| acheterEntrainement | Worker local | oui | oui | non | purchase-sound-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| acheterEntrainements | Worker local | oui | oui | non | purchase-sound-v1.js, ui-boutique-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| acheterSort | Worker local | oui | oui | non | purchase-sound-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| acheterSorts | Worker local | oui | oui | non | purchase-sound-v1.js, ui-magie-energie-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| agrandirInventairePlusieurs | Worker local | oui | oui | non | purchase-sound-v1.js, ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| agrandirInventaire | Worker local | oui | oui | non | purchase-sound-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| ameliorerEquipementForge | Worker local | oui | oui | non | aucun | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| ameliorerEquipementsForge | Worker local | oui | oui | non | ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| combattreAventure | Worker local | oui | oui | non | aucun | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| definirAutoBossSuivant | Worker local | oui | oui | non | ui-actions-rapides-v1.js | actif |
| definirCombatAutoAventure | Worker local | oui | oui | non | ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| definirCombatBoss | Worker local | oui | oui | non | combat-vie-modele-v1.js, ui-actions-rapides-v1.js, ui-combat-1-v1.js | actif |
| estAdmin | Serveur | non | non | non | apk-connexion-v1.js, scummvm-page-v1.js, ui-admin-v1.js +3 | serveur par nature (donnée partagée) |
| equiperObjets | Worker local | oui | oui | non | ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| fusionnerObjet | Worker local | oui | oui | non | aucun | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| fusionnerObjets | Worker local | oui | oui | non | ui-actions-rapides-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| lancerSort | Worker local | oui | oui | non | ui-magie-energie-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| marquerVus | Worker local | oui | oui | non | story-engine-v1.js, ui-amorcage-v1.js, ui-popups-v1.js +1 | actif |
| definirOrdreMenus | Worker local | oui | oui | non | ui-menus-v1.js, soreal-idle-ui.js | actif |
| definirAccesOuvert | Serveur | non | non | non | ui-aventure-2-v1.js | serveur par nature (donnée partagée) |
| definirAccesPublic | Serveur | non | non | non | ui-aventure-2-v1.js | serveur par nature (donnée partagée) |
| definirPseudo | Serveur | non | non | oui | apk-connexion-v1.js, ui-aventure-2-v1.js, ui-popups-v1.js | serveur + rechargement de page (documenté) |
| listerJoueursExternes | Serveur | non | non | non | ui-aventure-2-v1.js | serveur par nature (donnée partagée) |
| obtenirIdentite | Serveur | non | non | non | aucun | serveur par nature (donnée partagée) ; AUCUN appelant client |
| obtenirClassement | Serveur | non | non | non | ui-chroniques-v1.js | serveur par nature (donnée partagée) |
| obtenirMesRangs | Serveur | non | non | non | records-perso-v1.js | serveur par nature (donnée partagée) |
| nukerBoss | Worker local | oui | oui | non | ui-combat-2-v1.js | actif |
| obtenirAcces | Serveur | non | non | non | (pont seulement) | serveur par nature (donnée partagée) |
| obtenirEtatBoutique | Worker local | oui | non | non | ui-boutique-v1.js | actif |
| obtenirEtat | Worker local | oui | non | non | credit-exp-admin-v1.js, runtime.js, ui-combat-1-v1.js +3 | actif |
| recyclerObjet | Worker local | oui | oui | non | aucun | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| recyclerObjets | Worker local | oui | oui | non | ui-inventaire-v1.js | STUB désactivé (renvoie ok:false LEGACY_DISABLED) |
| reinitialiserCompteComplet | Serveur | non | non | oui | ui-renaissance-v1.js | serveur + rechargement de page (documenté) |
| demarrerPartie | Worker local | oui | oui | non | intro-diaporama-v1.js | actif |
| renaitre | Worker local | oui | oui | non | ui-renaissance-v1.js | actif |
| signalerBug | Serveur | non | non | non | bug-report-v1.js | serveur par nature (donnée partagée) |
| lireBugs | Serveur | non | non | non | bug-report-v1.js | serveur par nature (donnée partagée) |
| supprimerBug | Serveur | non | non | non | bug-report-v1.js | serveur par nature (donnée partagée) |
| sauvegarderDispositionInventaire | Worker local | oui | oui | non | aucun | actif ; AUCUN appelant client |
| selectionnerBoss | Worker local | oui | oui | non | ui-actions-rapides-v1.js | actif |
| synchroniser | Worker local | oui | non | non | basic-training-stability-v121.js, diag-fluidite-v1.js, intro-diaporama-v1.js +1 | actif |
| testerAcces | Serveur | non | non | non | aucun | serveur par nature (donnée partagée) ; AUCUN appelant client |
| obtenirPartieDev | Serveur | non | non | non | ui-noyau-v1.js | serveur (contenu admin / lecture) |
| definirPartieDev | Serveur | non | non | oui | ui-aventure-2-v1.js | serveur + rechargement de page (documenté) |
| preparerPartieTest | Serveur | non | non | oui | aucun | serveur + rechargement de page (documenté) ; AUCUN appelant client |
| copierPartieASurB | Serveur | non | non | oui | ui-aventure-2-v1.js | serveur + rechargement de page (documenté) |
| enregistrerClics | Worker local | oui | oui | non | ui-divers-v1.js | actif |
| definirClassementVisible | Worker local | oui | oui | non | ui-chroniques-v1.js | actif |

Légende des stubs (18) : equiperObjets, fusionnerObjets, fusionnerObjet, acheterAmelioration(s) (code V53 « ancienne boutique »), acheterEntrainement(s), acheterSort(s), lancerSort, ameliorerEquipementForge, ameliorerEquipementsForge, agrandirInventaire, agrandirInventairePlusieurs, recyclerObjet, recyclerObjets, definirCombatAutoAventure, combattreAventure (src/idle-runtime-actions.js:175, 188, 312, 325, 334, 782, 791, 1018, 1031, 1040, 1049, 1281, 1290, 1299, 1308, 1317, 1326, 1335). « (pont seulement) » = nom présent uniquement dans standalone-bridge ou dans le pont SOREAL-APP `cloudflare-bridge.js` (passe-plat générique, pas un vrai site d'appel).

## (c) Mesures de latence et de trafic

### Méthode
- **Latence** : script injecté dans la page (`inst.js`) : écouteur `click` en capture (instant du clic), `MutationObserver` global (première mutation du DOM après le clic), boucle `requestAnimationFrame` qui lit l'état (`__SOREAL_IDLE_META_HOST_V130__.getIdleEtat()` : Or, EXP, énergie, combat…) et enveloppe de `ML.appeler` (début / fin de chaque appel au Worker). Clic réel par DevTools (`Input.dispatchMouseEvent`) sauf indication.
- **Réseau** : `Network.enable` (CDP), toutes les requêtes `http(s)` hors images / polices / feuilles de style / scripts / médias, groupées par route et par opération (`operation` du corps de `/api/v1/call`).
- **CPU** : `Performance.getMetrics` (TaskDuration, ScriptDuration, LayoutDuration, RecalcStyleDuration) sur 15 s par menu, partie débloquée, sans clic.
- **Réconciliation** : à chaque `synchroniserSorealIdle`, comparaison de la valeur du moteur (réponse) et de la valeur affichée par la page juste avant adoption.

### Latence clic → changement visible (partie débloquée, boss 140, Or ≈ 1e18)
| Action | 1er changement du DOM | Appel au moteur | Confirmation moteur | Remarques |
|---|---|---|---|---|
| Entraînement : « + » (Blocage) | 1,1 à 4,8 ms | débute à +72 à +77 ms (anti-rebond 75 ms) | `definirAllocationsEntrainement` 42 à 57 ms, fin ≈ +118 à +133 ms | synchro périodique à +1,35 à +1,44 s |
| Augmentations : « + » | 2,4 à 2,7 ms | `agirProgression allocateAugment` +73 à +77 ms, 49 à 50 ms | fin ≈ +122 à +127 ms | synchro toutes les ≈ 310 ms |
| Machine temporelle : « + » | 2,1 à 2,9 ms | `agirProgression allocate` +74 ms, 36 à 37 ms | fin ≈ +110 ms | synchro toutes les 100 à 200 ms |
| NGU : « + » | 2,4 à 3,2 ms | `allocateNgu` +74 à +111 ms, 45 à 50 ms | fin ≈ +124 à +157 ms | une synchro (105 ms) a attendu derrière l'action |
| Trou sans fond : « Balance ton argent » | 9,4 ms (animation) | `agirProgression moneyPit` +1 ms, 33 ms | **Or = 0 à +36 ms** (attend le moteur) | pas d'optimisme, mais 36 ms |
| Combat : « Fight » | 0,8 ms (`combatBossActif=true`) | `definirCombatBoss` +84 à +110 ms, 12 à 15 ms | resynchro à +188 à +208 ms | mes comptes perdent le combat tout de suite (aucune victoire mesurée) |
| Changement de menu (19 menus) | 2 à 119 ms | selon menu | page remplacée entre **20 et 120 ms** (Entraînement 98, Aventure 119, Augmentations 114, Machine 107, Boutique 91, Magie du sang 89, Yggdrasil 83, ITOPOD 82, NGU 65, Combat 65, Barbes 53, Défis 31, Macguffins 24, Chat 20) | un appel réseau accompagne presque chaque première visite (voir TRV-06) |

Ordre de grandeur du coût moteur : synchro 21 à 31 ms (compte débloqué), action 33 à 57 ms ; réponse complète = **159 Ko de JSON** (mesuré sur `synchroniserSorealIdle`, avec ou sans allègement des catalogues : 26 ms contre 23 ms).

Non mesurés (raison) : Nuke (bouton sans effet sur mes comptes), Renaître (menu absent du compte débloqué), lancer un rituel (pas assez de sang), manger un fruit, amélioration d'équipement (la forge est un **stub désactivé**), achat en Boutique EXP (EXP à 0 sur le compte riche). Pour ceux-là : lecture du code seulement.

### Pourquoi l'Or « vient du serveur » (causes dans le code)
1. Le bandeau Or / EXP / AP est écrit par `patcherResumeStatsIdleV28_` (`modules/ui-popups-v1.js:417-463`), appelée **seulement** (a) à la réponse d'une synchro (`ui-noyau-v1.js:363`, `:764`), (b) par le tick local de la Machine (`ui-boucle-v1.js:393-405`, toutes les 500 ms si l'Or net/s est > 0) et (c) quand un cycle d'Augmentation débite l'Or (`ui-boucle-v1.js:448`, `:456`). Tout autre gain (butin d'Aventure, EXP de boss, ITOPOD) n'apparaît qu'à la synchro suivante : **1,5 s** en Combat / Entraînement / Chroniques (`IDLE_SYNCHRO_ESPACEMENT_MIN_MS_V1 = 1500`, `ui-noyau-v1.js:174`), ≈ 0,3 s en menus vivants.
2. Chaque synchro **remplace** l'état (`REG.idleEtat = joueurSynchronise`, `ui-noyau-v1.js:312`) après une re-simulation locale (rejeu des cycles d'Augmentations `augmentations-page-v1.js:631-635`, or de la Machine `ui-boucle-v1.js:401-403`, « trajectoire » de combat `ui-combat-1-v1.js:151`). Mesuré (Augmentations, après un clic) : l'Or tombe à 9,9999999999999e17 (+43 ms) puis **remonte** à 1e18 (+113 ms) : saut de +1e13 (1e-5 relatif) ; en Combat / NGU / Machine l'écart moteur-page reste ≤ 5,3e-10 sans retour en arrière. Sur le compte riche, « 1Qi » masque tout ; la réconciliation deviendrait visible sur un compte à Or modeste.

### Trafic réseau (60 s de jeu, partie débloquée)
Scénario A (aucun clic, menus Combat 15 s, Entraînement 12 s, Augmentations 12 s, NGU 12 s, Machine 9 s) :

| Requête | Nombre | Taille (envoyé / reçu) | Période | Utilité |
|---|---|---|---|---|
| `POST /api/v1/call` `battement` | 3 | 1,5 Ko / 0,3 Ko | 20 s (`chat-v1.js:24`, `:505`) | présence, flux « En direct », nouveau message de chat ; décision documentée (continue en arrière-plan) |
| `POST /api/v1/local/push` | 1 | 53,9 Ko / 0,3 Ko | 60 s au repos, 10 s si action (`moteur-local-v1.js:23`, `:286`) | sauvegarde |
| `POST /api/v1/call` `obtenirTutoriel` | **4** | 1,5 Ko / 0,24 Ko | à **chaque première visite d'un menu** (`tutoriel-v1.js:809`) | guides d'aide |
| `GET /api/v1/local/textes` | 1 | – / 0,2 Ko | 60 s (`moteur-local-v1.js:442`) | textes admin |
| `GET /index.html` | 1 | – / 32 Ko | 3 min (`nouvelle-version-v1.js:10`) | détection de version |
| `POST /api/v1/scummvm-acces` | 1 | – / 0,16 Ko | ouverture de Réglages | jeton ScummVM |

Scénario B (20 clics « + » sur Entraînement, un toutes les 3 s) : `push` × 6 de **54,2 Ko** (325 Ko / 60 s = 5,4 Ko/s, soit ≈ 19 Mo/h), `battement` × 3, `textes` × 1, `index.html` × 1. Composition d'un envoi : 38 cellules, la n° 37 (« Stats JSON ») pèse **47 044 caractères** sur 54 322 ; gzip du tout = **7 865 octets**.

Scénario C (première visite de chacun des 19 menus, appels hors médias) : `obtenirTutoriel` sur 18 menus ; Magie du sang : sons ; Boutique : **musique d'ambiance 651 Ko** ; ITOPOD : `roster` 8 Ko + `profils-badavatar` 1,7 Ko ; Trou sans fond : `meteo?lat=50.85&lon=4.35` ; Chat : `lireChat` + `battement` ; Réglages : `scummvm-acces` + `lireChat` ; Aventure : plusieurs `media/*` ; Yggdrasil : 18 requêtes `media/ygg` (0 octet : cache).

Aucun appel réseau ne **bloque** l'interface : tous sont asynchrones et les actions de jeu restent locales. Le risque est ailleurs : en production, `obtenirTutoriel` et `obtenirHistoireBoss` retardent l'apparition d'une bulle ou d'une histoire d'au moins un aller-retour (≈ 45 ms selon AGENTS.md, davantage si le Durable Object est froid), et l'export de démarrage dépend du serveur (71,7 Ko ; calcul serveur de 1 à 2 s en production selon AGENTS.md).

### Coût CPU et cadence des synchros (15 s par menu, sans clic)
| Menu | CPU fil principal | script | style | Synchros (15 s) | Période | Durée Worker moy. |
|---|---|---|---|---|---|---|
| Combat | 63,6 % | 12,7 % | 17,2 % | 10 | 1 501 ms | 31 ms |
| Entraînement | 40,8 % | 7,5 % | 14,7 % | 10 | 1 501 ms | 27 ms |
| Augmentations | 54,6 % | 11,5 % | 14,6 % | 52 | 289 ms | 26 ms |
| **Machine temporelle** | 56,7 % | 6,8 % | 16,5 % | **112** | **134 ms** | 26 ms |
| NGU | 42,9 % | 5,5 % | 15,1 % | 43 | 349 ms | 25 ms |
| Wandoos | 33,4 % | 4,3 % | 13,0 % | 43 | 349 ms | 25 ms |
| Yggdrasil | 33,1 % | 4,1 % | 11,9 % | 42 | 357 ms | 24 ms |
| ITOPOD | 32,7 % | 4,2 % | 12,7 % | 44 | 341 ms | 24 ms |
| Magie du sang | 69,2 % | 5,4 % | 15,2 % (mise en page 10,2 %) | 10 | 1 501 ms | 27 ms |

Aucune tâche longue (> 50 ms) relevée. Les 100 à 350 ms entre synchros viennent de `window.__SOREAL_IDLE_DELAI_SYNC_V1__` (`moteur-local-v1.js:414-419`) qui divise par 10 les limiteurs prévus pour un serveur (3 s → 300 ms, 2 s → 200 ms, 4 s → 400 ms) avec un plancher de 150 ms ; la Machine (134 ms) en demande davantage encore (`ui-machine-temporelle-v1.js:154`, `:160`).

### Démarrage
`/api/v1/local/export` : 71,7 Ko (transfert) ; Worker 1,8 Mo + `sql-wasm-v1.wasm` 685 Ko ; 258 `<script>` + 49 `<link>` dans `index.html` ; prêt (navigation + moteur démarré) en **≈ 1,26 s** sur localhost, cache désactivé. Sur un profil neuf la page se **charge deux fois** (707 requêtes dont 509 scripts, deux exports distincts) à cause du rechargement unique « préférences du compte » (règle n°6 d'AGENTS.md, documenté).

### Réconciliation moteur / page (4 menus, valeurs du moteur moins valeur affichée, relatif)
| Menu (compte) | Or | EXP | Énergie | PV joueur |
|---|---|---|---|---|
| Machine (riche, 63 synchros) | ≤ 5,1e-10, 0 recul | 0 | ≤ 1,1e-3, 2 reculs | ≤ 1,0e-4, 42 reculs / 19 avances |
| Augmentations (riche, 32) | ≤ 2,6e-10 | 0 | ≤ 1,1e-3 | ≤ 2,1e-5 |
| NGU (riche, 29) | ≤ 5,3e-10 | 0 | 0 | ≤ 5,1e-5 |
| Combat (boss 5, 7) | 0 | 0 | 0 | **+0,99 % à chaque synchro (1000 affiché, 1010 moteur)** |

## (d) Constats

Familles : **E** = effet serveur, **M** = code mort, **I** = incohérence. Confiance : H (haute, preuve directe), M (moyenne), B (basse, à confirmer).

### TRV-01 : machinerie « serveur » autour de 18 opérations désactivées — Majeur — M + E — confiance H (stubs), M (portée côté client)
- Fichiers : `cloudflare/src/idle-runtime-actions.js:175, 188, 312, 325, 334, 782, 791, 1018, 1031, 1040, 1049, 1281, 1290, 1299, 1308, 1317, 1326, 1335` (stubs) ; `cloudflare/public/modules/moteur-local-v1.js:12-17` (`LOCALES` les contient) ; `cloudflare/public/modules/ui-actions-rapides-v1.js:46-899` (file de lots equip / fusion / shop / forge / bag / autoBoss / autoAdventure, nouvelle tentative à 220 ms, resynchro à 80 ms, `idleServeurOccupeV60_`).
- Description : 18 des 34 opérations « locales » renvoient `{ok:false, code:'SOREAL_IDLE_V47_LEGACY_DISABLED'}` (ou `…V53_LEGACY_SHOP_DISABLED`). Le client conserve les lots correspondants, les verrous (`idleFastNetworkBusyV60`, `idleAchatEnCoursV5`, `idleRecycleBatchV32`, `idleInventoryBusyV160`…) qui **suspendent la synchro ordinaire** (`ui-noyau-v1.js:188-211`) et le décor d'un jeu sur serveur lent (« Erreur serveur », « serveur occupé »). Les chemins `equip` / `shop` / `forge` (`ui-aventure-1-v1.js:222-367, 377-530`, `ui-inventaire-v1.js:105-268`) sont atteints seulement par des fonctions exposées sur `window` (`__equiperObjetIdleV10__`, `__acheterAmeliorationIdleV12__`, `__forgerEquipementIdleV25__`) ; `rendreSlotEquipeIdleV10_` (`ui-aventure-2-v1.js:168`, qui contient l'`onclick` de forge) n'a **aucun appelant** ; `rendreBoutiqueIdleV12_` (`ui-boutique-v1.js:429`) n'est appelée qu'en `:600`, dans la boutique « legacy » (`boutiqueLegacyDesactivee:true`, `idle-runtime-etat.js:703`).
- Preuve : 18 stubs sur 34 `LOCALES` (script `dis.mjs`) ; lecture du code.
- Correctif suggéré : retirer les 18 stubs de `LOCALES` et du contrat (incrément de `IDLE_PROTOCOL_VERSION`, snapshot APP), supprimer les lots correspondants et les verrous associés ; garder seulement `combat`, `boss`, `autoBoss`.

### TRV-02 : deux simulations du jeu (Worker + page) réconciliées par polling — Majeur — I + E — confiance H
- Fichiers : `ui-boucle-v1.js:393-470` (Or de la Machine, rejeu des cycles d'Augmentations, `idleOrLocalAtV1`), `augmentations-page-v1.js:631-635` (`__rejouerCyclesAugmentIdleV1__`, `…PlafonneIdleV1__`), `ui-combat-1-v1.js:151` (`appliquerTrajectoireStatsIdleV1_`), `ui-noyau-v1.js:312` (remplacement de l'état), `ui-machine-temporelle-v1.js:143`.
- Description : le moteur est dans la page (Worker) et pourtant la page **rejoue elle-même** les règles (niveaux d'Augmentation, coût en Or, Or net de la Machine, régénération du boss) « pour afficher sans attendre » puis adopte l'état du moteur à la synchro suivante. C'est exactement le schéma d'un client qui prédit un serveur. AGENTS.md règle n°5 interdit déjà « un rejeu local propre à un système » pour les multiplicateurs de combat ; le rejeu d'Or / de cycles existe toujours.
- Preuve : Or d'Augmentations mesuré 9,9999999999999e17 à +43 ms puis 1e18 à +113 ms (saut de 1e13) ; en régime établi écart ≤ 5,3e-10 (fidèle). Le code commente lui-même « le serveur compte les mêmes niveaux : la synchro suivante confirme » (`ui-boucle-v1.js:425`).
- Correctif suggéré : ramener le Worker au rôle de seule source (appel moteur « projeter à t+Δ » à la cadence de l'écran, comme la trajectoire), supprimer les rejeux d'Or / de cycles de la page ; à défaut, ne jamais remplacer une valeur affichée par une valeur plus ancienne que la prédiction (bornes monotones).

### TRV-03 : PV max affichés ≠ PV max du moteur — Majeur — I — confiance M
- Fichiers : `ui-noyau-v1.js:320-340` (fusion « le plus grand gagne »), `appliquerSynchroCombatSansReflowIdleV116_` (`ui-combat-1-v1.js`), `hud-haut-v2.js` (PV lus à chaque tick).
- Description : joueur neuf (boss 5, aucune allocation) : page `pvJoueur 1000 / pvJoueurMax 1000`, moteur `1010 / 1010`, sur 7 synchros de suite et après un `obtenirEtat` complet (le HUD affiche « 1000 / 1000 »). La page n'adopte pas la valeur du moteur ; la barre de vie et le calcul de dégâts reçus locaux partent donc d'une valeur périmée. Origine des 10 PV non établie (bonus de départ ou formule d'endurance côté moteur).
- Preuve : sortie `{"ui":{"pv":1000,"pvMax":1000,…},"moteur":{"pv":1010,"pvMax":1010,…},"hud":"1000 / 1000"}` (script `p19.mjs`, port 8799).
- Correctif suggéré : trouver quel chemin (`synchroSansReflow`) ignore `pvJoueurMax`, et ajouter une garde de test « HUD PV max = moteur après synchro ».

### TRV-04 : synchros locales trop fréquentes (150 ms à 350 ms) — Majeur — E — confiance H
- Fichiers : `moteur-local-v1.js:414-419` (`__SOREAL_IDLE_DELAI_SYNC_V1__`), `ui-noyau-v1.js:174-181`, `ui-boucle-v1.js:467, 580, 602, 1863, 2182, 2192-2197` (3 s / 4 s / 15 s ÷ 10), `ui-machine-temporelle-v1.js:154, 160` (2 s ÷ 10), `soreal-idle-ui.js:1351` (`IDLE_MENUS_VIVANTS_V1`).
- Description : les cadences d'un serveur (une synchro « coûteuse ») ont été divisées par 10 au lieu d'être supprimées : Machine 134 ms, Augmentations 289 ms, NGU / ITOPOD / Wandoos ≈ 350 ms. Chaque synchro ramène **159 Ko** d'état complet (structured clone), met en place `restaurerCataloguesV1` puis redessine les menus vivants (`rafraichirMenuRacineIdleV28_`).
- Preuve : Machine 112 synchros en 15 s ; CPU fil principal 33 à 69 % ; Worker ≈ 19 % occupé en Machine.
- Correctif suggéré : un seul rythme de rafraîchissement du HUD (rAF) alimenté par la trajectoire du moteur, synchro d'état complète seulement sur événement (action, fin de niveau, changement de boss) ou ≥ 1 s.

### TRV-05 : envoi de sauvegarde complet toutes les 10 s — Majeur — E — confiance H
- Fichiers : `moteur-local-v1.js:23` (`INTERVALLE_ENVOI_MS = 10000`), `:331-375` (`envoyer`, `JSON.stringify(sortant)`), `src/idle-local-sync-v1.js:356` (`recevoirDuMoteurLocalV1`).
- Description : tout l'état (38 cellules, dont 47 Ko de « Stats JSON ») part tel quel, sans compression ni delta, dès que `sale` est vrai ; `sale` est mis par **toute** opération non-lecture, y compris `marquerVus`, `enregistrerClics`, `setUiPrefs` (qui passe par le moteur : 26 à 39 ms, 1,5 s après chaque changement de préférence).
- Preuve : 6 envois de 54,2 Ko en 60 s ; gzip 7 865 o.
- Correctif suggéré : `CompressionStream('gzip')` + en-tête `content-encoding` (÷ 6,9), puis delta par cellule modifiée ; ne pas marquer `sale` pour les opérations purement cosmétiques.

### TRV-06 : contenus d'administration demandés au serveur à l'usage — Majeur — E — confiance H
- Fichiers : `tutoriel-v1.js:805-844` (un `obtenirTutoriel` par menu et par chargement ; vérifié toutes les 1,5 s à `:850-855`), `story-engine-v1.js:336-361` (`obtenirHistoireBoss` à chaque nouveau boss), `intro-diaporama-v1.js:111` (`obtenirIntro`), `records-perso-v1.js:106`, `ui-chroniques-v1.js`, route `/api/idle/media/meteo` (`src/idle-meteo-v1.js`), ITOPOD (`/api/idle/media/roster` 8 Ko, `profils-badavatar`).
- Description : ces opérations ne sont pas dans `LOCALES` (tables d'histoires / de tutoriel / de météo côté serveur) ; la page attend donc un aller-retour pour afficher une bulle d'aide ou l'histoire d'un boss juste vaincu. Les textes de chroniques, eux, sont déjà dans l'export (`textes`, rafraîchis toutes les 60 s).
- Preuve : 18 appels `obtenirTutoriel` pour 19 menus visités (p23) ; 4 en 60 s au scénario A.
- Correctif suggéré : inclure guides de tutoriel et histoire du **prochain** boss (jamais les suivants : règle n°2) dans l'export et le rafraîchissement de `textes`.

### TRV-07 : le Worker local n'a ni délai ni bandeau de repli — Majeur — E — confiance M (lecture du code ; non reproduit en injectant une panne)
- Fichiers : `moteur-local-v1.js:143-149` (`parler` sans délai), `:261-264` (`worker.onerror`), `:383-401` (`pomper`), `standalone-bridge.js:360-366`, `moteur-local-v1.js:115-121` (`sauverCopie` exige `vivant`).
- Description : (1) un appel qui ne revient jamais (boucle infinie du moteur, Worker tué sans `onerror`) laisse `appelEnCours = true` : plus aucune action ne part, sans message ; (2) après un `onerror`, `callIdleV1` bascule sur le serveur sans bandeau ni rechargement ; l'état serveur est celui du dernier envoi (≤ 10 s à 60 s), donc **retour en arrière silencieux** ; `noterActionServeurV1` revendique alors la partie (`__serveur__`) ; la copie IndexedDB n'est plus mise à jour. Seule la copie déjà écrite protège (reprise au chargement suivant).
- Correctif suggéré : délai de 10 s sur `parler` (relance du Worker depuis la dernière copie), bandeau + rechargement automatique à l'échec, test par `worker.terminate()`.

### TRV-08 : auto-aventure V30 entièrement morte — Mineur (Majeur si déclenchée) — M — confiance H
- Fichiers : `soreal-idle-ui.js:633` (`let idleAutoAventureV30=false`), seules affectations (toutes `=false`) : `ui-actions-rapides-v1.js:887`, `ui-combat-1-v1.js:1400`, `ui-navigation-v1.js:514`, `ui-renaissance-v1.js:388` ; fonctions `arreterCombatAutoIdleV30_` (`ui-combat-1-v1.js:1396`), `peutRelancerCombatAutoIdleV30_` (`:1446`), `programmerCombatAutoIdleV30_` (`:1474`), `annulerTimerCombatAutoIdleV30_`, `sauverCombatAutoIdleV30_` ; stubs `definirCombatAutoAventureSorealIdle` (`idle-runtime-actions.js:1326`) et `combattreAventureSorealIdle` (`:1335`).
- Description : le drapeau n'est jamais vrai, donc `ui-navigation-v1.js:508-530` ne s'exécute jamais ; mais `arreterCombatAutoIdleV30_` (appelée en `ui-aventure-1-v1.js:624`) envoie un lot `autoAdventure` qui reçoit « ancienne mécanique désactivée » et le **message flottant « ❌ … »** (`ui-actions-rapides-v1.js:422-429`).
- Correctif suggéré : supprimer le bloc V30 et les deux stubs ; ajouter un test qui interdit un lot vers une opération désactivée.

### TRV-09 : HUD Or / EXP / AP à jour seulement à la synchro — Mineur — E — confiance M
- Fichiers : `ui-popups-v1.js:417-463`, `ui-noyau-v1.js:363, 764`, `ui-boucle-v1.js:403`.
- Description : voir (c). Un gain d'Or ou d'EXP qui ne vient ni de la Machine ni d'un cycle d'Augmentation s'affiche en paliers de 1,5 s (Combat, Entraînement, Chroniques, Défis…). Non mesuré sur un gain réel d'Aventure (aucun combat gagnable sur mes comptes).
- Correctif suggéré : écrire le HUD depuis la trajectoire du moteur à chaque image, ou forcer une synchro à chaque événement de gain.

### TRV-10 : charge CPU permanente du fil principal — Mineur — E — confiance M (rendu headless)
- Fichiers : 102 `setInterval(` dans `public/modules/*.js` (dont `titans-v1.js:487, 515`, `musique-titan-v1.js:203` à 40 ms, `tutoriel-v1.js:624` à 100 ms, `machine-sons-v1.js:82` à 125 ms, `nuke-blindage-v1.js:161` à 150 ms, `itopod-scene-v1.js:431` à 150 ms, `augmentations-page-v1.js:1832` à 150 ms, `hud-haut-v2.js:211` à 250 ms, `tutorial-hint-v1.js:123` à 250 ms, `titans-combat-ecran-v1.js:497` à 250 ms, `garderie-zoom-v1.js:116` à 250 ms), plus les animations CSS.
- Description : en jeu inactif, 33 à 69 % du fil principal occupé (mesuré), dont 12 à 17 % de recalcul de styles. Plusieurs minuteurs sont purement des « filets » (`balayer`, `appliquer` à 400-500 ms).
- Correctif suggéré : un seul planificateur partagé (rAF, pause quand `document.hidden` ou menu invisible) ; mesurer avec `diag-fluidite-v1.js` sur appareil réel.

### TRV-11 : une file d'actions à anti-rebonds empilés — Mineur — E — confiance H
- Fichiers : `ui-actions-rapides-v1.js:96-118` (70 ms), `:404-417` (220 ms), `:470-474` (resynchro 80 ms après chaque lot), `ui-actions-rapides` envoi à 120 ms si un verrou est pris (`:554`), anti-rebond d'allocation 75 ms (mesuré), `moteur-local-v1.js:126` (copie IndexedDB 400 ms), `prefs-compte-v1.js` (1,5 s).
- Description : chaque action cumule jusqu'à 75 ms d'anti-rebond, la réponse du moteur, puis une **seconde** exécution complète du moteur (synchro forcée) alors que la réponse contient déjà l'état (`joueur`). Mesuré : « Fight » → `definirCombatBoss` à +110 ms → synchro à +208 ms.
- Correctif suggéré : adopter `res.joueur` directement ; ne plus resynchroniser après un lot local.

### TRV-12 : sources de vérité multiples pour la ligne du joueur (client / serveur) — Mineur — I — confiance M
- Fichiers : `records-perso-v1.js:106` (`obtenirMesRangs`), `ui-chroniques-v1.js` (`obtenirClassement`), `src/idle-local-sync-v1.js` (`noterProgression`).
- Description : les rangs et classements sont calculés côté serveur sur la ligne du dernier envoi (retard 10 s si action, 60 s au repos) : « mon rang » peut ne pas refléter la partie affichée. Normal par construction, jamais signalé dans l'interface.
- Correctif suggéré : forcer un `envoyerMaintenant()` avant d'ouvrir Chroniques / rangs (comme `avantServeur`).

### TRV-13 : deux horloges — Mineur — I — confiance B
- Fichiers : `standalone-bridge.js:139-141, 136` (`__SOREAL_IDLE_HEURE_V1__ = Date.now() + écart`), `moteur-local-v1.js:132-136` (l'écart passe au Worker), 450 `Date.now()` bruts dans `soreal-idle-ui.js` + `modules/` contre 58 usages de l'heure serveur.
- Description : le moteur travaille à l'heure du serveur (décision documentée, 2026-10-19) ; l'interface utilise surtout l'horloge de l'appareil. Un échantillon de 30 lignes (`…Jusqua` / `Date.now()`) ne montre que des durées d'interface (anti-clic, brillance) : pas de bug trouvé, mais aucune règle ne protège un futur usage comparé à une date du moteur. L'écart n'est mesuré que par les réponses de `fetch` (`battement`, 20 s).
- Correctif suggéré : test de garde qui interdit `Date.now()` dans une comparaison avec un champ `…At / Jusqua / Until` venu du moteur.

### TRV-14 : allègement des catalogues actif en jeu local — Mineur — M — confiance H
- Fichiers : `standalone-bridge.js:252-338` (`cataloguesV1`, `restaurerCataloguesV1`, hachages), `:362` (envoi des empreintes au Worker), `src/idle-catalogues-v1.js`.
- Description : mécanisme prévu pour économiser du réseau ; en local la copie vers la page ne coûte rien (mesuré 26 ms avec contre 23 ms sans, 159 Ko dans les deux cas) mais `JSON.parse` / `stringify` de pièces et un chemin de repli « réponse complète » (`:387-396`) restent exécutés à chaque réponse.
- Correctif suggéré : passer `sansAllegement = true` quand le moteur est local ; garder le code pour le repli serveur.

### TRV-15 : double chargement au premier lancement d'un appareil — Cosmétique — E — confiance H (décision documentée)
- Fichiers : `modules/prefs-compte-v1.js`, `moteur-local-v1.js:228` (appliquer les préférences avant le démarrage).
- Description : un profil neuf recharge la page une fois (deux exports de 71,7 Ko, 509 scripts) quand les préférences du compte diffèrent de celles de l'appareil. Documenté (règle n°6) : listé ici pour l'effet « chargement qui se refait ».

### TRV-16 : animation de Renaissance à durée fixe — Cosmétique — E — confiance H (décision documentée)
- Fichiers : `ui-renaissance-v1.js:233-284` (`T = 1950`, révélation à `T + 120 ms − temps écoulé`).
- Description : le moteur répond en ≈ 40 ms, la révélation attend ≈ 2,1 s. Voulu (voyage dans le temps, Norman 2026-11-07 / 2026-11-09) ; à ne pas « corriger ».

### TRV-17 : clés, constantes et documentation orphelines — Cosmétique — M — confiance B à M
- `soreal_idle_diag_v1_reculs_tm` écrite par `ui-machine-temporelle-v1.js` sans `getItem` / `removeItem` littéral (peut être lue par une variable) ; `moteur-local-v1.js:43` nettoie encore l'ancienne clé `soreal_idle_moteur_local_v1 = "0"` (migration utile tant que des appareils anciens existent).
- AGENTS.md cite `IDLE_MENUS_VIVANTS_V1` avec `daycare` ; le code (`soreal-idle-ui.js:1351`) a `ngu, wandoos, yggdrasil, diggers, beards, wishes, hacks` (sans `daycare`) et la synchro rapide s'applique en plus à `tower` et `machine` (`ui-boucle-v1.js:1863`) : documentation à corriger.
- Opérations sans appelant client réel : `lireFlux`, `obtenirIdentite`, `testerAcces`, `marquerChroniqueEntiereAdmin`, `annulerVictoireTitanAdmin` (appelant éventuel dans l'interface d'administration à confirmer), `sauvegarderDispositionInventaire` (aucun test, aucun appelant, présente seulement dans le pont SOREAL-APP). Vérifier SOREAL-APP avant tout retrait (règle d'AGENTS.md).

### TRV-18 : fonctions héritées d'Apps Script — Cosmétique — M — confiance H
- `standalone-bridge.js:433-466` (émulation de `google.script.run` par `Proxy`), 43 usages `google.script.run` dans `public/`, tous les opérations du serveur gardent `exigerAccesSorealIdle_(sessionToken)`, `LockService.tryLock(5000)` et la réponse « occupée » (`idle-runtime-actions.js:155, 838`) alors qu'en Worker local aucun verrou concurrent n'existe. Fonctionne ; sert l'architecture historique. Pas à retirer sans plan de migration.

### TRV-19 : `battement` toutes les 20 s même en arrière-plan — Cosmétique — E — confiance H (décision documentée)
- `chat-v1.js:24, 505` : 3 requêtes / minute, 1,5 Ko, en onglet masqué aussi (commentaire explicite). Coût côté Durable Object en production. Garder.

## (e) Décisions documentées rencontrées (à ne pas « corriger »)
- Règle n°7 et ses précautions : jeu local par défaut, un seul appareil à la fois, copie IndexedDB, interrupteur général, heure du serveur (`standalone-bridge.js:135`, `moteur-local-v1.js:132`).
- Délais de synchro divisés par 10 en local (« Norman, 2026-10-19 : les menus doivent se mettre à jour beaucoup plus vite », `moteur-local-v1.js:413`) : décision documentée, mais l'effet CPU de TRV-04 n'y était pas mesuré.
- Cadence 30 s de l'envoi dans l'APK (`moteur-local-v1.js:21-23`), 60 s des textes admin, 3 min de la détection de version.
- Reprise après chargement : copie plus récente prioritaire, garde anti-retour sur le nombre de renaissances, copies écartées conservées (audits anti-rollback, 2026-10-21 / 2026-11-12 / 2026-11-14 / 2026-11-27).
- Cas « partie hors ligne » : bandeau (`moteur-local-v1.js:308-330`) ; refus durable après 6 envois (`:299`).
- Rechargement unique pour les préférences du compte (règle n°6) ; animation de Renaissance à 1 950 ms (Norman, 2026-11-07).
- Regroupement par opération `MODIFIENT_LE_JOUEUR` (envoi, appel serveur, rechargement, 400 ms) : documenté (`moteur-local-v1.js:19`).

## (f) Idées de tests de garde
1. **Aucune opération de `LOCALES` n'est un stub** : parcourir `LOCALES`, appeler chacune avec des arguments vides sur le vrai moteur et interdire `code` contenant `LEGACY` (échouerait aujourd'hui sur 18 opérations).
2. **Aucun lot vers un stub** : analyse statique de `ui-actions-rapides-v1.js` (types de lots) contre la liste des opérations actives.
3. **HUD = moteur** : après chaque `synchroniserSorealIdle` (faux navigateur), `pvJoueurMax`, Or, EXP, énergie affichés égaux à ceux du moteur à 1e-9 près ; verrait TRV-03.
4. **Budget de synchro** : sur 15 s dans chaque menu vivant, nombre de `synchroniserSorealIdle` ≤ 20 (aujourd'hui 112 en Machine) et temps Worker cumulé ≤ 10 % ; mesure déjà possible avec `etatDiag().syncMs`.
5. **Budget réseau** : sur 60 s de jeu simulé, octets envoyés ≤ 100 Ko et au plus 1 appel `/api/v1/call` par minute hors action du joueur ; échouerait avec `obtenirTutoriel` par menu et le `push` à 54 Ko.
6. **Taille de `push`** : refuser un envoi complet > 20 Ko non compressé ; exiger `content-encoding: gzip` quand `CompressionStream` existe.
7. **Panne du Worker** : `worker.terminate()` en cours de partie, puis un clic : attendre un bandeau et un rechargement en moins de 12 s, jamais une réponse du serveur plus ancienne (TRV-07).
8. **Pas de `Date.now()` contre un champ du moteur** (TRV-13).
9. **Chaque appel réseau de contenu** (`obtenirTutoriel`, `obtenirHistoireBoss`) doit être précédé d'un cache de l'export : test statique « aucune opération hors `LOCALES` appelée depuis un `considerer_` ».
10. **Documentation** : test qui compare la liste `IDLE_MENUS_VIVANTS_V1` du code et celle d'AGENTS.md.

## Annexe : fichiers temporaires (hors dépôt)
Dossier `C:\Users\n0rma\AppData\Local\Temp\claude\b883b574b5088a80\b4066ebc-7bf5-4a09-82c0-4bc51651386e\scratchpad\trv\` : `h.mjs` (démarrage), `inst.js` (instrumentation), `lat.mjs`, `p10.mjs` (latences), `p16.mjs` (CPU), `p17.mjs` (réconciliation), `p20.mjs` / `p23.mjs` (réseau), `ops.mjs`, `tab.mjs`, `dis.mjs` (cartographie).
