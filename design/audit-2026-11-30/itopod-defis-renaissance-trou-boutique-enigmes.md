# Audit 2026-11-30 — ITOPOD, Défis, Renaissance, Trou sans fond, Boutiques, Perks/Quirks, Énigmes

Lecture seule. Aucun fichier source modifié. Niveaux de confiance : **certain** (preuve lue dans le code, aucune autre lecture possible), **probable**, **à vérifier** (hypothèse non confirmée dans le navigateur).
Passes non faites (par manque de temps, à ne pas lire comme « conforme ») : comparaison ligne à ligne des coûts des Perks/Quirks et des prix des boutiques avec le jeu (les audits `design/audit-code-jeu/perks.md`, `quirks-questing.md`, `boutiques.md`, `defis.md` les couvrent ; leurs valeurs viennent en partie de la scène Unity, non lisible dans l'IL), CSS orphelin, tests périmés un par un, mesures en navigateur.

## (a) Résumé : les 10 constats les plus graves

1. **META-01 (Majeur, certain) — Tous les refus d'achat/d'action sont muets.** `toastIdleV5_` n'écrit que dans `#sorealIdleToastV5`, élément qui n'existe nulle part (`ui-aventure-2-v1.js:84`, aveu dans `ui-inventaire-v1.js:1499`). « PP/QP/EXP/AP insuffisants », « atout au maximum », « difficulté requise », refus d'un défi (même traduit par `MESSAGES_ERREUR`), erreurs d'Appliquer de l'ITOPOD : aucun texte. Seul reste un son d'échec (`purchase-sound-v1.js`).
2. **META-02 (Majeur, certain) — Clics d'achat perdus.** Le canal unique `actionMetaIdleV130_` (`meta-progression-v130.js:114-129`) abandonne un clic identique au dernier en file (« A,A,A » → 1 envoyé + 1 en file, le reste jeté) et jette le plus ancien au-delà de 12 en file. Aucun achat n'a de mise à jour optimiste : le solde ne baisse qu'après la réponse du Worker + un redessin complet de la page (`:178-290`). Acheter 20 niveaux d'un Perk/Quirk, 166 emplacements d'inventaire AP ou spammer « Balance ton argent » donne moins d'achats que de clics.
3. **META-03 (Majeur, certain) — Aucun achat n'est « instantané ».** Le Worker local traite un appel à la fois (`moteur-local-v1.js:151-153`, 172 ms par synchro sur gros compte, 250-340 ms de rendu sur téléphone lent d'après les commentaires) : un clic attend la synchro en cours, le calcul, puis le redessin. Perks, Quirks, boutique d'EXP, boutique d'AP, Trou, défis, renaissance : tous dans ce cas ; seule la boutique d'énergie/entraînement a un vrai suivi optimiste.
4. **ENI-01 (Majeur, à vérifier) — Remise à zéro « une fois » exécutée pour TOUS les comptes.** `scummvm-page-v1.js:162` : si `soreal_idle_scummvm_reinit_v3` est absent, la page appelle `recommencer()` (efface la partie sur l'appareil ET sur le serveur, rejoue l'intro). Pensé pour le compte de Norman le 2026-11-24, jamais retiré. Le jour où Énigmes ouvrira aux joueurs, ou sur un 2e appareil dont les préférences ne sont pas encore arrivées, une partie avancée peut être effacée.
5. **ENI-02 (Majeur, certain) — Le moteur croit les nombres du client pour les AP d'Énigmes.** `idleScummvmProgresV1` (`idle-scummvm-progres-v1.js:129-182`) prend `unites`, `plafond`, `reference`, `croissance`, `parUnite`, `bonus` dans la charge envoyée par la page ; seule borne : 1 000 000 AP par jeu + 1 000 000 de bonus. C'est conforme à la décision « anti-triche en observation » (règle n°7) mais le catalogue `jeux.json` n'est jamais recoupé par le moteur : l'AP d'un compte local est librement fabricable (jusqu'à 2 M par appel). À arbitrer par Norman.
6. **REN-01 (Mineur à Majeur, probable) — En anglais, le « Nombre » et la « Variation » de la page Renaissance ne suivent plus l'horloge.** `rebirth-live-v1.js:82,92` retrouve les cases par le texte affiché ; une fois traduit (« Number if you Rebirth now », « Change », dictionnaire) aucun libellé de la liste ne correspond : seul le facteur de temps (« Rebirth Time Factor ») se met à jour.
7. **BOU-01 (Mineur, certain) — Code mort : toute la file d'achats d'entraînement V7** (`ui-boutique-v1.js:154-300`, `viderFileAchatsIdleV7_`, non exportée, jamais appelée hors d'elle-même) qui appelle `acheterEntrainementsSorealIdle`, opération désactivée côté moteur (`idle-runtime-actions.js:786`). 16 opérations « legacy désactivées » restent dans `LOCALES` et `IDLE_OPERATIONS`.
8. **DEF-01 (Mineur, certain) — Page Défis de repli morte** (`defis-page-v1.js:14-47`) : le module `challenges-v1.js` est toujours chargé, la branche « 🚧 En préparation » et ses `__demarrerDefiIdleV1__` en onclick inline ne sont jamais rendus.
9. **TRO-01 (Mineur, certain) — La météo du Trou appelle le serveur même désactivée.** `trou-meteo-v1.js:117` lance `charger_()` (fetch avec latitude/longitude) avant de tester `autorise_()` (ligne 118) : la case « Météo du Trou sans fond » des Réglages n'arrête pas l'envoi.
10. **ITO-01 (Mineur, certain) — Le sous-titre de l'ITOPOD ment sur les PPP.** `itopod-perks-page-v1.js:235` annonce « (ppBase + numéro de l'étage) » par ennemi ; le gain réel est × bonus de PP × 0,6 (`IDLE_ITOPOD_PP_RATE_V1`, `idle-ngu-systemes.js:1094`). Le champ `d.ppMult` (gain réel) existe déjà pour le journal de la scène.

## (b) Liste de couverture

| Zone | Fichiers lus | Statut |
|---|---|---|
| ITOPOD tour | itopod-perks-page-v1 (entier), itopod-vdom (usage), itopod-scene (boucle/roster), itopod-journal (en-tête), moteur `idle-ngu-systemes.js:895-1120`, actions `towerFloors/towerMaxFloor/towerShifter/towerTogglePill` | lu |
| ITOPOD badavatars | itopod-badavatars-v1 (non relu en détail ; catalogues générés, à ne pas toucher) | survolé |
| Perks / Quirks | itopod-perks-page-v1 (modèles, filtres, achats), `idle-ngu-snapshot.js:1846-1940`, `idle-perks-systemes-v1.js`, filtres anti-spoil `:430-436` | lu ; coûts non recoupés |
| Défis | defis-page-v1 (entier), challenges-v1 (intervalles, erreurs), `idle-ngu-snapshot.js:1435,1493`, audit `defis.md` | partiel |
| Renaissance | ui-renaissance-v1 (flux `renaitre`, reset total), rebirth-live-v1 (entier), temps-rebirth-v1 (entier) ; chiffres non refaits (audit du 2026-11-29) | lu |
| Trou sans fond | money-pit-page-v1 (boutons, minuteurs, guetteur de palier), roue-journaliere-v1 (lancement/arrêt), trou-meteo-v1 (entier), `idle-login-calendar-v1.js` (en-tête) ; trou-nuit, trou-recompenses, money-pit-vdom : présence/usage seulement | partiel |
| Boutique d'EXP | boutique-exp-page-v1 (appels d'achat), actions `buyExpShop`, `richJerks` | partiel |
| Boutique d'AP (Sellout) | ui-boutique-v1 (`pageSelloutShopIdleV1_`), `idle-sellout-shop-v1.js:438-495` | lu |
| Boutique d'énergie / entraînement | ui-boutique-v1 (file V7, réconciliation) | lu |
| Nouveautés / info « i » / musique / son d'achat | purchase-sound-v1 (en-tête), shop-music-v1 (boucle 500 ms), boutique-nouveautes, boutique-info-i (clés localStorage seulement) | survolé |
| Énigmes (ScummVM) | scummvm-page-v1 (remises à zéro, recommencer), scummvm-sync-v1 (en-tête, accès réseau), scummvm-progres-v1 (envoi), `idle-scummvm-v1.js`, `idle-scummvm-progres-v1.js` (entier) ; sauvegardes/acces serveur non relus | lu |
| Canal d'actions | meta-progression-v130.js:40-215 et 580-640, ui-synchro-v1, standalone-bridge.js:340-415, moteur-local-v1.js (LOCALES, parler, appeler) | lu |

## (c) Table action → opération → locale/serveur → attend ? → solde immédiat ?

Toutes passent par `agirProgressionSorealIdle` (LOCALE, `moteur-local-v1.js:12`) via `actionMetaIdleV130_` (file à une place, `idleMetaBusyV130`), sauf mention contraire. « Attend » = la page ne montre rien avant la réponse du Worker puis un `rendreIdleEtat_` complet (`meta-progression-v130.js:178-290`). Le serveur n'est jamais appelé pendant ces actions.

| Action | Charge (`action`) | Locale ? | Attend la réponse ? | Solde immédiat ? |
|---|---|---|---|---|
| Acheter un Perk / « Tout » | `buyPerk` / `buyPerkMax` | locale | oui (+ file, clic identique jeté) | non |
| Acheter un Quirk / « Tout » | `buyQuirk` / `buyQuirkMax` | locale | oui | non |
| Boutique d'EXP (achat, quantités) | `buyExpShop`, `richJerks`, `buyResource` | locale | oui | non |
| Boutique d'AP (Sellout) | `sellShopBuy` (x1 seulement, aucune quantité) | locale | oui | non |
| Boutique d'entraînement (force/endurance/organisation) | file V7 (`acheterEntrainementsSorealIdle`, désactivée côté moteur) — **code mort** ; le vrai achat passe par `ui-entrainement-v1` (non audité) | locale | n/a | n/a |
| Jeter de l'or dans le Trou | `moneyPit` | locale | oui | non (salve d'or après la réponse) |
| Récompense du jour (calendrier) | `loginCalendar` | locale | oui | non |
| Roue journalière | `collect` / `dailySpin` (`__collecterSystemeMetaIdleV130__`) | locale | oui, par conception (« le moteur d'abord, la roue ensuite », secours 9 s `roue-journaliere-v1.js:205`) | non (stAvant figé pendant l'animation, voulu) |
| Lancer un défi | `challenge` `mode:start` | locale | oui, l'animation de voyage est résolue par la réponse (`voyageDefiResoudreV1_`) | n/a |
| Valider / abandonner un défi | `challenge` `complete` / `stop` | locale | oui | non |
| Renaître | `renaitreSorealIdle` (opération directe, `google.script.run`) | locale | oui ; bouton grisé « Renaissance… » ; animation couvre l'attente | n/a |
| Reset total du compte | `reinitialiserCompteCompletSorealIdle` | **serveur** (`MODIFIENT_LE_JOUEUR`, la page se recharge) | oui, deux appels réseau | n/a (voulu) |
| ITOPOD : Appliquer / Optimal / Max / Entrer / Pilule / Shifter | `towerFloors`, `towerMaxFloor`, `towerToggle…`, `towerTogglePill`, `towerShifter` | locale | oui (brouillon effacé AVANT la réponse, `itopod-perks-page-v1.js:343`) | n/a |
| Énigmes : progrès / trophées / remise à zéro | `scummvmProgres`, `scummvmTrophees`, `scummvmReinitialiser` | locale | oui, mais en arrière-plan | AP crédités après la réponse (voulu) |
| Énigmes : accès au jeu, sauvegardes | `POST /api/v1/scummvm-acces`, `/api/v1/scummvm-sauvegardes` toutes les 20 s | **serveur** (fichiers R2, sauvegardes entre appareils) | non bloquant | sans objet |
| Météo du Trou | `GET /api/idle/media/meteo` (15 min) | **serveur** | non | sans objet |
| Roster de l'ITOPOD | `GET /api/idle/media/roster` (au chargement, retente toutes les 30 s si échec) | **serveur** | non | sans objet |
| Réconciliation boutique d'énergie | `obtenirEtatBoutiqueSorealIdle` | locale | non bloquant | suivi optimiste (`idleAchatsEnAttenteV7`) |

Opérations de `IDLE_OPERATIONS` absentes de `LOCALES` : 43, toutes administration, chat, textes, tutoriel, bugs, classements, accès, identité, battement : aucune action de jeu n'est oubliée (script de comparaison `contracts/idle-protocol.json` contre `LOCALES`).

## (d) Constats

### Famille 3 — « ça se joue comme sur un serveur »

**META-01 — Refus muets** · Majeur · certain
`ui-aventure-2-v1.js:80-100` (`toastIdleV5_` : `if(!el)return;`) ; `ui-inventaire-v1.js:1499` (« l'élément #sorealIdleToastV5 n'existe pas dans la page »). Recherche de `sorealIdleToastV5` dans `cloudflare/public` : une seule occurrence de lecture, aucune création. Appelants : 46 sites dans `modules/`, dont `meta-progression-v130.js:586-615` (échec d'une action : « Action impossible », `messageRefusJeuV1_`), `ui-renaissance-v1.js:~371` (« Renaissance impossible »), les `MESSAGES_ERREUR` des défis et des titans (`challenges-v1.js:25`, `titans-v1.js:15`, branchés par `toastIdleV5_` lui-même). Les codes moteur (`MONNAIE_INSUFFISANTE`, `PERK_AU_MAXIMUM`, `AP_INSUFFISANT`, `DIFFICULTE_REQUISE`, `DEFI_ECHOUE_TEMPS`) n'ont aucun texte visible. Exceptions qui passent par `messageFlottantIdleV32_` : refus de labo, sac plein, cap d'équipement.
Correctif : faire de `toastIdleV5_` un vrai bandeau (ou le router vers `messageFlottantIdleV32_`), traduire les codes d'achat (liste de `purchase-sound-v1.js:44` en point de départ), ne plus effacer le brouillon de l'ITOPOD avant la réponse.

**META-02 — Perte de clics et file qui jette** · Majeur · certain
`meta-progression-v130.js:117-126` : pendant qu'une action est en vol, un clic dont la clé JSON est identique à la dernière de la file est ignoré ; `if(idleMetaFileV1.length>12)idleMetaFileV1.shift()` supprime le plus ancien sans message ; la file est vidée par un minuteur de 60 ms (`:112,125`). Exemple : 10 clics rapides sur « + niveau » d'un même Perk → au plus 2 achats par fenêtre de réponse. La règle « double clic = un seul achat » est écrite pour une latence réseau (700 ms) qui n'existe plus en local.
Correctif : dédoublonner seulement les actions idempotentes ; pour les achats, ajouter une quantité (`quantity` existe pour `buyExpShop`) ou appliquer l'achat localement tout de suite (voir META-03).

**META-03 — Pas de mise à jour optimiste, redessin complet après achat** · Majeur · certain
`meta-progression-v130.js:178-215,247-289` : `idleMetaBusyV130` bloque jusqu'à la réponse ; au retour `rendreIdleEtat_` redessine toute la page. Aucun des modules `boutique-exp-page`, `itopod-perks-page`, `money-pit-page`, `defis-page`, `ui-renaissance` ne contient de mise à jour du solde avant réponse (recherche « optimiste » : seuls entraînement, magie/énergie, augmentations, inventaire, combat en ont). Le Worker traite un appel à la fois (`moteur-local-v1.js:151`) : un achat attend la synchro en cours (jusqu'à 172 ms sur gros compte d'après `:416`) puis son calcul puis le rendu.
Correctif : pour les achats à coût plat (Perks, Quirks, AP, EXP), soustraire le coût de l'état affiché et griser le bouton pendant que la file part ; réconcilier à la réponse (le patron existe : `idleAchatsEnAttenteV7` de la boutique d'énergie).

**META-04 — Une action, un seul vol à la fois, sans délai de garde** · Mineur · à vérifier
`moteur-local-v1.js:143-149` : `parler()` n'a pas de délai d'attente ; `idleMetaBusyV130` (`:189`) ne repasse à faux que si la promesse se résout. Un Worker qui ne répond plus (boucle, très gros compte) laisse tout achat en file puis jeté, sans message (voir META-01). `worker.onerror` couvre seulement l'erreur franche (`:261`).
Correctif : délai de 15 s, puis erreur visible.

**META-05 — Sondages périodiques sans arrêt en pause** · Cosmétique · certain
`challenges-v1.js:880` (1 s) et `:552` (1 s, sans test `document.hidden`), `:987` (400 ms, `declarerTrolls` + `verifierTroll` en permanence), `itopod-scene-v1.js:431` (150 ms, `querySelectorAll` même hors page ITOPOD), `shop-music-v1.js:94` (500 ms), `temps-rebirth-v1.js:37-38` et `rebirth-live-v1.js:95` (1 s ×3). Sans effet réseau, coût CPU petit mais continu, y compris sur les pages qui ne les affichent pas.

**TRO-01 — Météo : envoi avant consentement** · Mineur · certain
`trou-meteo-v1.js:117-118` : `if(!enCours&&Date.now()-derniereLecture>RAFRAICHIR_MS)charger_();` puis seulement ensuite `autorise_()`. Avec « Météo du Trou sans fond » décochée, la position approximative est quand même envoyée toutes les 15 min dès que la scène du Trou est affichée.
Correctif : tester `autorise_()` avant `charger_()`.

**TRO-02 — Garde de palier du Trou : 1 s de sondage + synchro forcée** · Mineur · certain
`money-pit-page-v1.js:62-87` : toutes les secondes, compare l'Or affiché à la plage du palier ; si franchie, demande une synchro (au plus toutes les 4 s). En local c'est un appel Worker, pas un réseau, mais la synchro compete avec les clics (META-03). Alternative : le moteur renvoie le prochain seuil, et la page déclenche une seule synchro à l'instant du franchissement calculé.

**REN-02 — Renaissance : bouton « Renaissance… » sans sortie de secours** · Mineur · à vérifier
`ui-renaissance-v1.js:325-345` : `REG.idleRenaissanceEnCoursV14=true` et bouton grisé ; seuls `withSuccessHandler` et `withFailureHandler` le libèrent. Avec META-04, un Worker muet laisse la page figée sur l'animation.

### Famille 1 — incohérences

**REN-01 — Libellés traduits non reconnus** · Mineur/Majeur · probable
`rebirth-live-v1.js:81-92` (`valeurDe(bloc,[...])` compare `textContent` trimmé) ; libellés de la page : `ui-renaissance-v1.js:140` (« Nombre si tu renais maintenant »), « Variation » ; dictionnaire `traduction-anglais-dict-v1.json` : « Number if you Rebirth now », « Change ». Liste reconnue : `['Nombre si tu renais maintenant','Nombre à la Renaissance','NUMBER au Rebirth']` et `'Variation'` : aucune ne correspond à l'anglais. « Rebirth Time Factor » est reconnu par hasard (ancien libellé NGU = traduction). Règle n°4 d'AGENTS.md dit déjà de ne jamais comparer au texte affiché.
Correctif : poser des attributs `data-rb-champ="facteur|nombre|variation"` dans `ui-renaissance-v1.js` et les lire ici. Garde : test qui exécute `maj()` avec la langue anglaise active.

**REN-03 — `facteurTemps` dupliqué** · Mineur · certain
`rebirth-live-v1.js:13-28` recopie `calculateTimeMulti` du moteur. Le commentaire annonce un test qui les verrouille ; à vérifier qu'il couvre toutes les bornes (< 60 s, 2 min, 3-4-5-7-10-12-15-30-60 min).

**ITO-01 — Sous-titre ITOPOD** · Mineur · certain — voir résumé 10. Il cite aussi « Atouts » sans condition (`:235`) alors que la vue Atouts n'apparaît que `atoutsOuverts` (anti-spoil : à vérifier que ITOPOD et Atouts s'ouvrent au même boss ; sinon fuite du mot « Atouts »).

**ITO-02 — `htmlItopodIdleV1_` exportée « jamais utilisée par la page »** · Cosmétique · certain
`itopod-perks-page-v1.js:262-270,395` : uniquement pour tests.

**PERK-01 — Asymétrie des gardes d'achat** · Mineur · certain
`idle-ngu-snapshot.js:1846-1863` (`buyPerkV1`) ne vérifie que système et difficulté ; `buyQuirkV1` (`:1919-1928`) ajoute des listes d'identifiants en dur (R3 : 47-49, 67-69, 86-88 ; souhaits : 54, 56 ; cartes : 99-169) au lieu du filtre `systemesPerkOuvertsV1` qui masque l'affichage. Deux sources de vérité pour « ce quirk est-il accessible ». Un achat forgé d'un atout lié à un système verrouillé (barbes, cartes…) passe côté moteur.
Correctif : appeler `systemesPerkOuvertsV1` dans `buyPerkV1`/`buyQuirkV1`, et supprimer les listes.

**PERK-02 — Filtre anti-spoil des atouts par expression régulière** · Mineur · à vérifier
`idle-perks-systemes-v1.js:7-28` : le système d'un atout est deviné d'après son texte (`/\bcard|\bmayo|chonk/i`, `/\bqp\b/i`…). Un nouvel atout dont le texte nomme un système absent de la liste, ou un mot qui coïncide, passe à travers ou est caché à tort. Test de garde proposé plus bas.

**BOU-02 — Boutique d'AP : « 166 » en dur** · Cosmétique (décision documentée) · certain
`ui-boutique-v1.js` carte : `'/166 achetés'` pour `extraInventorySpace` ; décision de Norman du 2026-10-15 (commentaire). Rappel : la valeur est dupliquée côté client, à lire du moteur (`item.max`).

**BOU-03 — Boutique d'AP : un achat à la fois** · Mineur · certain
`ui-boutique-v1.js` : seul bouton « Acheter » (`sellShopBuy`, une unité). Pour les articles à niveaux (`item.max` > 1), acheter N exemplaires = N clics, donc META-02. La boutique d'EXP a des quantités (`quantity`).

**BOU-04 — En-tête de `purchase-sound-v1.js` périmé** · Cosmétique · certain
`:4` « tout achat du jeu est un appel serveur (google.script.run) » ; liste `OPERATIONS` (`:15-20`) : opérations désactivées (`acheterAmeliorationSorealIdle`… voir BOU-01) qui ne reviennent jamais `ok`.

**DEF-02 — Défi 24 h : écart signalé et partiellement traité** · Mineur · à vérifier
`defis.md:61` : le jeu fait échouer le défi tout seul à 86 400 s ; `idle-ngu-snapshot.js:1435,1493` le corrige à la validation seulement (`DEFI_ECHOUE_TEMPS`) — et ce refus est muet (META-01). Vérifier que le moteur fait aussi échouer le défi actif à l'échéance pendant la synchro (ligne 1435).

**ENI-03 — Compteurs de la page** · Mineur · à vérifier
Décisions 6 et 7 d'AGENTS.md (« x / 150 000 », « Découvertes x / 350 ») : les totaux viennent du catalogue `jeux.json`, déjà décalés plusieurs fois (400 → 348 → 350, `idle-scummvm-progres-v1.js:83-92`). La constante `IDLE_SCUMMVM_COURBES_V1` (`:90`) duplique `plafond/reference/croissance/bonus` : à synchroniser avec `jeux.json` (test `idle-scummvm-courbe-recalee-v1` censé le faire).

### Famille 2 — code mort

| ID | Quoi | Où | Confiance |
|---|---|---|---|
| BOU-01 | `viderFileAchatsIdleV7_` + `REG.idleAchatsEnAttenteV7`/`idleAchatsEnvoyesV23`/`coutPendingIdleV7_` côté boutique (file d'entraînement V7) | `ui-boutique-v1.js:154-300` ; seul appel externe possible : aucun (grep : fonction absente de `Object.assign(REG,…)` et de tout autre fichier). Les `REG.idleAchatsEnAttenteV7` sont encore lus par `ui-magie-energie-v1.js:611-626` et `ui-aventure-1-v1.js:188` (donc toujours à 0) | certain pour la fonction ; à vérifier pour les compteurs |
| BOU-05 | 16 opérations « legacy désactivées » (`equiperObjets`, `fusionnerObjet(s)`, `ameliorerEquipement(s)Forge`, `agrandirInventaire(Plusieurs)`, `acheterEntrainement(s)`, `acheterSort(s)`, `lancerSort`, `recyclerObjet(s)`, `definirCombatAutoAventure`, `combattreAventure`) renvoient `SOREAL_IDLE_V47_LEGACY_DISABLED` (`idle-runtime-actions.js:179…1339`) mais restent dans `IDLE_OPERATIONS`, `LOCALES` (`moteur-local-v1.js:12-17`), `OPERATIONS_DE_JEU_V1` et le contrat | `idle-sqlite-runtime.js:1045+` | certain (stubs) ; sites d'appel client encore présents : `ui-magie-energie-v1.js:914,1144` (sorts), `ui-inventaire-v1.js:487` (recyclage), `ui-actions-rapides-v1.js` — hors périmètre, à faire vérifier (un sort qui appelle `lancerSortSorealIdle` échouerait toujours) |
| DEF-01 | Page Défis de repli (`🚧 En préparation`, `__demarrerDefiIdleV1__`, `__validerDefiIdleV1__`, `__abandonnerDefiIdleV1__` : les ponts restent utilisés par `challenges-v1.js`, seul le HTML de repli est mort) | `defis-page-v1.js:14-47` | probable |
| ENI-04 | `apActifV1` est `true` en dur ; `idleScummvmAnnulerCreditsV1` (`:32-45`), les branches `if(!apActifV1)` (`:131,198`) et `idleScummvmDefinirApActifV1` ne servent qu'aux tests ; côté client `AP_ACTIF` de `scummvm-progres-v1.js` | `idle-scummvm-progres-v1.js` | certain en production |
| ENI-05 | Remises à zéro « une fois » : `idleScummvmCorrectionUniqueV1` (version 3 des crédits, exécutée à chaque synchro), clés `soreal_idle_scummvm_reset_admin_v2` et `reinit_v3` | `idle-ngu-bonus.js:121-123`, `scummvm-page-v1.js:156-162` | probable (à retirer après la dernière migration ; hors production tant que le menu est fermé) |
| ITO-03 | `itopod-vdom-v1.js` et `money-pit-vdom-v1.js` ne sont PAS morts (`C.Page/Perks/Quirks` et `__SOREAL_IDLE_MONEY_PIT_VDOM_V1__` utilisés par `itopod-perks-page-v1.js:162,180,255,…` et `money-pit-page-v1.js:696`) | — | certain (pour écarter l'hypothèse) |

### Famille 1 bis — Énigmes

**ENI-01 — Remise à zéro universelle** · Majeur · à vérifier
`scummvm-page-v1.js:162` : `if(localStorage.getItem('soreal_idle_scummvm_reinit_v3')!=='1'){setItem('…','1');setTimeout(recommencer,0);}`. `recommencer()` (`:559-585`) retire l'iframe, efface la sauvegarde locale ET distante (`S.effacer(jeu)`), retire l'intro. Pas de test « compte administrateur » (contrairement à la ligne 156, qui l'exige). La clé est une préférence du compte (règle n°6 : synchro 1,5 s après changement) : sur un appareil neuf, le repère peut ne pas être arrivé avant le chargement du catalogue, d'où un second effacement possible.
Correctif : supprimer ces deux blocs (la remise à zéro a eu lieu), ou les limiter à `estAdminSorealIdle_()` avec un repère côté serveur.

**ENI-02 — Gain d'AP piloté par le client** · Majeur (arbitrage) · certain
`idle-scummvm-progres-v1.js:129-182`, `:196-235`. Voir résumé 5. `scummvmTrophees` accepte jusqu'à 50 trophées de n'importe quel `ap` par appel, plafonné par le `plafond` envoyé (≤ 1 000 000), 500 trophées au plus. Décision documentée « choix SOREAL » à valider ; ici seulement la remarque que le catalogue n'est pas relu côté moteur.

**ENI-06 — Réseau pendant le jeu** · Cosmétique · certain
`scummvm-sync-v1.js` : une requête POST toutes les 20 s (`PERIODE_MS`) tant que le jeu tourne (documenté, nécessaire pour la reprise entre appareils). `scummvm-page-v1.js:129` : un POST d'accès à l'ouverture. Aucun achat n'est lié.

**ENI-07 — Anti-spoil Énigmes** · aucun écart trouvé · probable
Menu fermé tant que `scummvm/ouvert` n'existe pas (`idle-scummvm-v1.js:19-23`), crédits ignorés tant que `systems.scummvm.unlocked` est faux (`:130,197`). Test existant `idle-anti-spoil-scummvm-v1`.

### Autres observations

- **DEF-03** (Mineur, certain) : le compte à rebours du bouton « Jouer » des défis (`challenges-v1.js:534-548`) lit `resteAvantDefi()` ; en cas de refus du moteur (3 minutes minimum du Rebirth), l'animation de voyage est annulée (`voyageDefiResoudreV1_`) mais aucun texte (META-01).
- **ITO-04** (Mineur, à vérifier) : « Appliquer » efface le brouillon avant la réponse (`itopod-perks-page-v1.js:343`) ; un refus du moteur (valeurs hors 0-1600, tour non ouverte) remet les anciennes valeurs sans rien dire.
- **TRO-03** (Cosmétique, certain) : l'alias `idleLoginCalendarJourParisV1` et les commentaires disent « Paris » alors que le calcul est celui de Bruxelles (`idle-login-calendar-v1.js`, même fuseau).
- **ITO-05** (Mineur, à vérifier) : `itopod-scene-v1.js:438-447` récupère `/api/idle/media/roster` ; en jeu local sans réseau la scène reste sans profils, sans erreur. Normal, à confirmer en hors ligne (exe/APK).

## (e) Décisions documentées rencontrées (non présentées comme bugs)

- Règle SOREAL : ITOPOD et Aventure en parallèle ; « Appliquer » repositionne ; PP de l'ITOPOD × 0,6 (`idle-ngu-systemes.js:899-904`).
- Le filtre « abordables » garde les atouts au maximum, comme `filterAffordable` du jeu (`itopod-perks-page-v1.js:80`) ; les paliers du Fibonacci Perk n'affichent que le prochain « ?????? » (règle n°2).
- Roue : le moteur tire puis la roue s'arrête sur le résultat, solde figé pendant l'animation (`roue-journaliere-v1.js:190-276`, décision 2026-10-31).
- Énigmes : AP brut sans multiplicateur, plafond 150 000, bonus de fin 50 000, remises à zéro de Norman (2026-11-22 à 2026-11-29), interrupteur `scummvm/ouvert`.
- Calendrier de connexion : 150 000 AP par mois, 10 % de pénalité par jour raté, mois d'octobre 2026 offert (`idle-login-calendar-v1.js`).
- Boutique d'AP : « /166 achetés » assumé (2026-10-15) ; page des succès et exceptions anti-spoil de la roue.

## (f) Idées de tests de garde

1. **Toast visible** : parcourir tous les sites `toastIdleV5_(` et vérifier que `document.getElementById('sorealIdleToastV5')` ou un équivalent est créé par le module ; faire échouer si un refus d'achat (`MONNAIE_INSUFFISANTE`, `AP_INSUFFISANT`, `PERK_AU_MAXIMUM`) ne produit aucun texte dans le DOM.
2. **Achats en rafale** : sur un faux navigateur, 10 clics `buyPerk` du même atout avec un Worker simulé de 100 ms → les 10 niveaux doivent être achetés (ou le bouton doit se désactiver) ; vérifier aussi que la file ne dépasse jamais 12 sans message.
3. **Solde immédiat** : après un clic d'achat, avant toute réponse, le solde affiché a baissé (une fois META-03 traité).
4. **Renaissance en anglais** : `rebirth-live.maj()` avec la langue anglaise active met bien à jour le « Number » et le « Change ».
5. **Météo coupée** : avec `soreal_idle_effet_meteo_v1='0'`, aucun `fetch` n'est émis (`trou-meteo-v1.js`).
6. **Remises à zéro uniques** : un compte quelconque ouvrant la page Énigmes ne déclenche jamais `recommencer` sans clic.
7. **Opérations mortes** : toute opération de `IDLE_OPERATIONS` qui renvoie `LEGACY_DISABLED` doit être absente de `LOCALES` et n'avoir aucun site d'appel dans `public/modules` (hors liste d'exceptions justifiée).
8. **Anti-spoil des atouts** : pour chaque atout du catalogue, `systemesRequisPerkV1` ne renvoie un système que si le texte et la clé de bonus le justifient ; liste figée des atouts dont le texte contient un mot de système ; fait échouer l'ajout d'un atout au texte non classé.
9. **Gardes d'achat symétriques** : `buyPerkV1` et `buyQuirkV1` refusent exactement les identifiants que `perkDefinitions`/`quirkDefinitions` ne listent pas.
10. **Sous-titre ITOPOD** : le gain annoncé par kill égale `d.ppMult × (ppBase + étage)` du moteur pour un état de référence.
