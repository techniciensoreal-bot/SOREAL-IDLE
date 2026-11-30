# Audit 2026-11-30 — Réglages, Chat / En direct, Admin, Tutoriel, Profil, Connexion, Synchro, Notifications, Traduction, Préférences

Périmètre : menus et systèmes « de service ». Lecture seule (aucun fichier source, test ni configuration modifié ; seuls des scripts jetables hors dépôt ont servi aux vérifications mécaniques). Les 23 tests ciblés lancés (prefs-compte x3, audit-traduction, traduction-anglais, reglages-design, notes x4, chat, flux, bug-report, connexion-récompense, apk-connexion, desktop-liaison, profil-badavatar, audio-settings, divers-2026-10-23, sons-défaite, audit-architecture) passent tous : les constats ci-dessous sont des trous que la suite actuelle ne voit pas.

Légende confiance : **certain** = vérifié par script ou lecture de tous les appelants ; **probable** = raisonnement solide, pas exécuté dans un navigateur ; **à vérifier** = hypothèse.

---

## (a) Résumé : les 10 constats les plus graves

1. **TRA-01 (Majeur, certain)** — Le traducteur anglais remplace *morceau par morceau* : tout texte français absent du dictionnaire sort mélangé (« Partie reprise of un autre appareil », « Cooldown la page », « mise à day », « You règles ta Time Machine »). Aucun test ne contrôle les textes écrits dans le code client (le test d'audit ne regarde que les *valeurs* du dictionnaire). Touche : écran de conflit du jeu local, bandeau de mise à jour exe, une partie des Réglages > Ma partie, l'APK, et ~113 phrases du bandeau « En direct ».
2. **TRA-02 (Majeur, probable)** — Entrées du dictionnaire dangereuses en mode English : `Boss`→`Bosses` (« Fight Boss » → « Fight Bosses »), `gave`→`stuffs` (« The Dev gave you » → « The Dev stuffs you »), `sur`→`of`, `Md`→`B`, `Épé`→`Wee pin`, `Toc`→`OCD`. Elles s'appliquent aux textes déjà anglais (noms venus du serveur).
3. **TUT-01 (Majeur, à vérifier)** — « Ça se joue comme un serveur » : le verrou « la voix parle » du tutoriel bloque les clics jusqu'à 90 s ; la voix est téléchargée sur R2 sans délai (`fetch` sans abandon) ; réseau lent = joueur bloqué. De plus `introFinie()` d'un nouveau joueur dépend d'une réponse du serveur (`obtenirTutorielSorealIdle`) : hors ligne, les popups d'annonce ne viennent jamais.
4. **SYN-01 (Majeur, à vérifier)** — Exe : une liaison de compte échue au démarrage fait basculer l'application en « compte local » sans aucun bandeau (Chat, En direct, classements, badavatars deviennent des fantômes locaux ; la partie ne part plus au serveur). Seul le texte de Réglages > Ma partie le dit.
5. **REG-01 (Majeur, à vérifier, règle n°2)** — La carte « Special Prize » (Réglages > Infos) est montrée à tout le monde dès le départ, avec « 50 000 AP », un « JOLI CHATON » et, une fois réclamée, « Ton chaton t'attend dans la Garderie » : cite un système peut-être encore verrouillé.
6. **COD-01 (Mineur, certain)** — Quatre sections « (développement) » des Réglages sont mortes (fonctions jamais appelées) avec leurs ponts, leurs exports audio et des tests qui les gardent en vie.
7. **COD-02 (Mineur, certain)** — Quatre hooks appelés par le code mais définis nulle part (`__SOREAL_IDLE_CHAT_MAJ_MENU__`, `__SOREAL_IDLE_FORCER_SYNCHRO_V1__`, `__jouerSonClicSorealV1__`, `__SOREAL_IDLE_NARRATION_AUDIO_MANIFEST__`).
8. **PRF-01 (Mineur, certain)** — Réglages de son/audio non exclus de la synchro du compte, contre la décision du 2026-11-05 : `soreal_idle_ambient_gain_v1:*` (gain d'ambiance par piste), `soreal_idle_lhu_bip_v1` (timbre du bip), et `soreal_idle_diag_suspects_v1` (interrupteur de diagnostic).
9. **REG-02 (Mineur, probable)** — Changer de langue : 0,5 s + jusqu'à 6 s d'attente d'un envoi réseau avant le rechargement, alors que le journal des préférences non confirmées (prefs-compte) protège déjà la valeur locale.
10. **SYN-02 (Mineur, à vérifier)** — Aucune route `/api/v1/local/{alertes,sauvegardes,restaurer,interrupteur}` n'a d'appelant ni de test : outils d'urgence uniquement utilisables à la main (curl), jamais vérifiés par la suite.

---

## (b) Liste de couverture

**Réglages** (`ui-reglages-v1.js`, `reglages-design-v1.js`, 6 onglets `REGLAGES_ONGLETS_IDLE_V1`, l.442) :
- *Mon jeu* : pseudo (`htmlProfilPseudoIdleV1_`), classement visible, langue + Aides de Cthulhu, nom de la 3e ressource (`perso-boutons-v1.js`).
- *Profil* : éditeur de badavatar (`profil-badavatar-editeur-v1.js`, `profil-badavatar-v1.js`, `profil-visage-v1.js`, catalogues itopod-badavatars*).
- *Audio* : 4 volumes + 4 cases (`audio-volume-v1.js`).
- *Affichage* : thème d'images (admin seulement), 5 effets visuels (`effets-legers-v1.js`, `feu-v1.js`, `orage-v1.js`, `trou-meteo-v1.js`).
- *Ma partie* : Mes parties A/B/C, Envoyer ma partie, Exporter/Charger un fichier (`moteur-local-v1.js`), Reconnecter (APK), Forcer la partie (APK), Mises à jour (exe), Compte/liaison (exe), Steam (exe), Tout recommencer.
- *Infos* : Info repliable (Special Prize, récap des menus, « Norman & Sébastien »), Version + code APK + Notes de mise à jour paginées, Signaler un bug, et pour l'admin : Signalements reçus, Journal de fluidité, Mesure de référence.

**Chat / En direct** : `chat-v1.js` (page Chat, présence, battement 20 s), `flux-v1.js` (bandeau « EN DIRECT », panneau « Activité des joueurs »), serveur `idle-chat-v1.js`, `idle-flux-v1.js`.

**Admin** (`ui-admin-v1.js`, groupe « admin » du chargeur : `studio-pilote`, `credit-exp-admin`, `admin-histoires`, `admin-tutoriel`, `mesure-reference` ; plus `textes-admin-v1.js` chargé pour tous) et `bug-report-v1.js` (côté admin).

**Tutoriel** : `tutoriel-v1.js` (guides éditables), `ui-tutoriel-v1.js` (intro en images, rejeu), `tutorial-hint-v1.js`, `tutorial-framing-v1.js`, `tutorial-tts-v202.js` (voix), `cthulhu-*.js`, `lhu-voix-v1.js`, `voix-*.js`.

**Profil / succès** : `profile-v1.js` (en réalité la page Achievements), badavatar (voir Réglages > Profil). **Connexion/récompense du jour** : `connexion-recompense-v1.js`.

**Synchro** : `moteur-local-v1.js` (+ Worker), `apk-connexion-v1.js`, `apk-synchro-v1.js`, `liaison-v1.js`, `steam-v1.js`, `maj-v1.js`, `desktop/` (`main.js`, `coeur.js`, `src/liaison.mjs`, `src/maj.mjs`, `preload.js`), serveur `idle-relais-apk-v1.js`, `idle-partie-fichier-v1.js`, `idle-local-sync-v1.js`, `idle-worker-entry-v1.js`.

**Notifications** : `nouvelle-version-v1.js`, annonce de récompense de connexion, notifications admin « En direct » (bugs), `fade-notice`/`achievement-notice` (survol).

**Traduction** : `traduction-anglais-v1.js`, `traduction-interface-v1.js`, `traduction-anglais-dict-v1.json` (7 660 entrées, 1,06 Mo), serveur `idle-traductions-v1.js` (survol).

**Préférences** : `prefs-compte-v1.js` (liste EXCLUES), `idle-ui-prefs-v1.js`.

**Non lus en profondeur** (honnêteté) : `admin-histoires-v1.js` (1 402 l.) et `textes-admin-v1.js` (2 053 l.) lus par sondages ; `audio-effects-v199.js`, `audio-coffre-v1.js`, `cthulhu-scene-v1.js`, `steam-v1.js`, `credit-exp-admin-v1.js`, `idle-flux-v1.js`, `idle-profile-v1.js`, `idle-tutoriel-v1.js`, `idle-textes-v1.js`, `idle-traductions-v1.js`, `desktop/src/env-local.mjs`/`steam.mjs` seulement survolés.

Vérifications mécaniques faites : extraction de toutes les clés `localStorage` de `public/` vs `EXCLUES` ; simulation fidèle de l'algorithme du traducteur anglais sur les chaînes françaises du périmètre ; graphe « appelé / défini » des ponts `window.__…__` de tout `public/` ; contrôle des notes de version (64 entrées, ordre, dates, numéros, groupes, hommage) ; index.html vs modules ; routes du Worker vs appelants ; garde admin de chaque opération `*Admin*`.

---

## (c) Constats

### Traduction (TRA)

**TRA-01 — Majeur — famille 1 — certain**
`traduction-anglais-v1.js:65-89` (`traduireTexte_`), dictionnaire `traduction-anglais-dict-v1.json`.
Un texte sans entrée exacte est traduit par remplacement de morceaux, ce qui donne du franglais quand quelques mots courts sont connus. Preuve (algorithme recopié, mêmes entrées) : `Partie reprise sur un autre appareil` → « Partie reprise **of** un autre appareil » (`sur`→`of`) ; `Recharge la page…` → « **Cooldown** la page… » (`Recharge`→`Cooldown`) ; `de la mise à jour…` → « de la mise à **day**… » (`jour`→`day`, le test d'audit interdisait « à day » dans les *valeurs* seulement) ; `Tu as gagné` → « You as gagné » ; `Ta partie est sur le serveur` → « Your partie est of le serveur ». Les phrases les plus touchées : `moteur-local-v1.js:295` (écran « Partie reprise sur un autre appareil », ajouté à `<body>`, non exclu), `:506`, `:525`, `:539`, `:547`, `:551`, `:567` (Exporter/Charger/Envoyer ma partie : 15 chaînes, aucune entrée), `maj-v1.js:60-63` (bandeau de mise à jour exe), `apk-connexion-v1.js` (15 chaînes), `liaison-v1.js:50`, `ui-reglages-v1.js:122,369,371` (confirmation « Remplacer la partie… », « Ton chaton t'attend dans la Garderie »), `flux-v1.js` (113 morceaux sans entrée : phrases de la Machine temporelle, Wandoos, NGU, labos, étages…).
Correctif : (1) ajouter les chaînes ; (2) mieux : refuser le remplacement par morceaux pour les textes « phrase » (≥ 4 mots dont ≥ 1 mot-outil français) quand l'entrée exacte manque — mieux vaut du français propre que du franglais ; (3) test de garde (voir (e)).

**TRA-02 — Majeur — famille 1 — probable**
`traduction-anglais-dict-v1.json` (clés courtes), `traduction-anglais-v1.js:44-63`.
Le dictionnaire contient des clés qui sont de l'anglais ou des mots-outils français très courts, appliqués aussi aux textes déjà anglais (noms d'objets/boss renvoyés en anglais par le serveur) : `Boss`→`Bosses` (« Fight Boss »→« Fight Bosses », « Boss 12 »→« Bosses 12 »), `gave`→`stuffs`, `sur`→`of`, `Md`→`B`, `Toc`→`OCD`, `Épé`→`Wee pin`, `Cassque`→`Hamlet`, `Botes`→`Booms`, `Mai`→`May`, `Plus`→`More`, `Fin`→`End`, `Sort`→`Spell`, `Tu`→`You`. Sortie reproduite par script. À confirmer en navigateur : les nœuds contenant exactement « Fight Boss » ont peut-être une entrée exacte qui gagne.
Correctif : retirer les clés ASCII anglaises et les mots-outils de ≤ 3 lettres du remplacement par morceaux (les garder seulement en correspondance exacte) ; test : traduire chaque valeur anglaise du dico doit rester inchangée (idempotence).

**TRA-03 — Mineur — certain**
`traduction-interface-v1.js:25` : `ATTRIBUTS=['title','placeholder','aria-label']` ; `traduction-anglais-v1.js:18` : `['title','placeholder','aria-label','alt']`. Le français ne traduit pas `alt` (images en anglais restent anglaises en mode Français). Cosmétique/accessibilité.

**TRA-04 — Mineur — certain**
Formats de date/nombre figés sur le français quelle que soit la langue : `chat-v1.js:151` (`'fr-FR'`), `connexion-recompense-v1.js:17` (`toLocaleString('fr-FR')`), `bug-report-v1.js:122` (`'fr-BE'`, admin), `moteur-local-v1.js:525` (`quand.toLocaleString("fr-FR")`), `profile-v1.js:15` (`,` décimale). `ui-reglages-v1.js:143-152` gère bien la date des notes dans les deux langues : le modèle existe.

**TRA-05 — Mineur — certain**
Notes de version : 14 lignes/titres sans entrée exacte (titres de groupe « Entraînement » 6.6/6.5/6.1, « Tour » 6.2/6.1, « Wishes » 6.1→4.9, « Basic Training » 3.8, « Cards » 2.9 ; lignes 6.1 « Trois portraits… », 3.5 « Un combat de boss mené… ») et **13 noms de version** non traduits (7.2 « Sauvegarde fiable », 6.9, 5.4, 5.3, 5.2, 4.7, 4.6, 3.9, 3.7, 3.1, 3.0, 2.9…), donc affichés partiellement traduits dans Réglages > Infos (`ui-reglages-v1.js:406`). Les notes courantes (7.4→) sont complètes.

**TRA-06 — Mineur — probable**
`standalone-bridge.js`/`traduction-anglais-v1.js:246-256` : le dictionnaire (1,06 Mo) est chargé par `fetch` *après* le premier rendu ; en mode English, un flash de français est possible au démarrage à froid (le `force-cache` n'aide pas la toute première visite). Pas de test.

**TRA-07 — Cosmétique — certain**
`apk-synchro-v1.js:122` marque son voile de conflit `data-sans-traduction` (reste en français pour un joueur English), alors que `moteur-local-v1.js:295` n'a pas le drapeau (reçoit du franglais, voir TRA-01) : deux écrans identiques, deux traitements. Choisir : ajouter les deux textes au dico et retirer le drapeau.

### Préférences du compte (PRF)

**PRF-01 — Mineur — famille 1 — certain**
`prefs-compte-v1.js:18` (`EXCLUES`) vs clés écrites par les modules (script d'extraction) :
- `soreal_idle_ambient_gain_v1:<piste>` (`ambient-audio-v1.js:40,141`) : gain de normalisation de sonie calculé *sur l'appareil* (dépend d'iOS/Web Audio), écrit une fois par piste, **synchronisé** ; un réglage de son propre à l'appareil selon la décision du 2026-11-05 (plusieurs dizaines de clés possibles, bruit dans `uiPrefs` limité à 400 clés / 96 000 caractères).
- `soreal_idle_lhu_bip_v1` (`lhu-voix-v1.js:12`) : timbre du bip de Cthulhu = réglage de son, non exclu ; l'en-tête (l.4) affirme « stockage du compte ».
- `soreal_idle_diag_suspects_v1` (`diag-fluidite-v1.js:334`) : interrupteur de diagnostic, non exclu (l'exclusion `soreal_idle_diag_v1` est un préfixe qui ne le couvre pas) ; si posé à la main il part sur tous les appareils et alourdit le téléphone lent.
Correctif : ajouter `soreal_idle_ambient_gain_|soreal_idle_lhu_bip_|soreal_idle_diag_` à `EXCLUES` (et tester, voir (e)). *Décision documentée à confirmer par Norman pour `lhu_bip`.*

**PRF-02 — Mineur — probable**
`profil-badavatar-editeur-v1.js:13,302` : le brouillon du badavatar (`soreal_idle_profil_badavatar_brouillon_v1`, `JSON.stringify({base,reglages,choix,depuis})`) est synchronisé mais plafonné à 8 000 caractères (`prefs-compte-v1.js:17,47`) : un profil chargé de choix (9 catégories) peut dépasser et reste alors local — comportement différent d'un appareil à l'autre sans que rien ne le dise. Le garde « périmé » (`depuis`) limite les dégâts (bug du 2026-11-22).

**PRF-03 — Cosmétique — certain**
Commentaires périmés après la décision du 2026-11-05 : `effets-legers-v1.js:5` (« mémorisés sur le compte (clé soreal_idle_effet_*, règle n°6) » — c'est l'inverse, elles sont exclues) ; `ui-reglages-v1.js:171` (langue « mémorisée sur cet appareil » alors qu'elle est liée au compte, règle n°6) ; `audio-volume-v1.js:11-23` (défauts historiques « Ambiance 2 % / voix 40 % » : le défaut réel est 0,75) ; `lhu-voix-v1.js:4`.

**PRF-04 — Cosmétique — certain**
`moteur-local-v1.js:10,41-45` : la clé `soreal_idle_moteur_local_v1` n'est plus jamais écrite ; il ne reste que le nettoyage (`removeItem`) d'une valeur « 0 » ancienne. Code de migration à retirer quand plus aucun appareil ne l'a (non datable).

**PRF-05 — Information — certain** : `idle-prefs-compte-cles-v1` vérifie seulement le *préfixe* des clés écrites ; rien ne vérifie la *classification* appareil/compte (voir idée de test (e)).

### Réglages (REG)

**REG-01 — Majeur — famille 1 (règle n°2) — à vérifier**
`ui-reglages-v1.js:116-131` (`carteSpecialPrizeIdleV1_`), message l.122 « Ton chaton t'attend dans la Garderie. » ; test `idle-special-prize-choice-v1` (« Pas de condition de déblocage : disponible dès le départ »).
La carte est rendue dans Infos pour tout joueur dès qu'`portraits.specialPrize` est présent. Elle annonce « 50 000 AP » (monnaie peut-être non débloquée) et une fois réclamée nomme la **Garderie** sans vérifier `daycare.disponible` (la fonction `menusPossedesNotesMajIdleV1_` sait pourtant le faire, l.314-318). Le jeu d'origine l'affiche dès le début (fidélité) mais AGENTS.md n'inscrit pas d'exception Norman à la règle n°2 pour cette carte. À trancher par Norman ; au minimum, ne nommer la Garderie que si elle est débloquée.

**REG-02 — Mineur — famille 3 — probable**
`ui-amorcage-v1.js:1615-1628` (`__changerLangueIdleV1__`).
Après le choix de langue : `prefs.envoyer()`, puis, 500 ms plus tard, attente de `ML.envoyerMaintenant()` (jusqu'à 6 s) avant `location.reload()`. Raison écrite : le choix pouvait être perdu (retour au français). Depuis, `prefs-compte-v1.js` tient un **journal des changements non confirmés** (`CLE_JOURNAL`) qui garde la valeur locale face à une vieille valeur du compte : l'attente réseau n'est plus nécessaire pour la langue ; sur connexion lente le joueur voit une page figée 6,5 s. De plus `__SOREAL_IDLE_LANGUE_CHANGEE_V1__` (traduction immédiate) est inutile puisque la page recharge.
Correctif : recharger tout de suite (le journal fait foi), garder l'envoi en tâche de fond.

**REG-03 — Mineur — famille 3 — probable**
Changement de pseudo (`ui-aventure-2-v1.js:2560-2577`, `definirPseudoSorealIdle`, listé dans `MODIFIENT_LE_JOUEUR`, `moteur-local-v1.js:20`) : push de la partie (`avantServeur`, jusqu'à 5 s d'attente), appel serveur, toast « Pseudo enregistré », puis **rechargement complet** 400 ms plus tard (`apresServeur`). Un simple changement de nom redémarre le moteur local. Unicité du pseudo = le serveur doit décider (décision documentée), mais le rechargement pourrait être évité en rapatriant la nouvelle identité dans l'état local.

**REG-04 — Mineur — famille 1 (règle n°4) — probable**
`ui-reglages-v1.js:488` : `requestAnimationFrame(EDI.monter);setTimeout(EDI.monter,150);` à chaque rendu de l'onglet Profil, alors que l'éditeur s'accroche déjà dans `window.__SOREAL_IDLE_APRES_REDESSIN_V1__` (`profil-badavatar-editeur-v1.js:583`). Le `setTimeout` est précisément l'« attente entre redessin et remise en état » que la règle n°4 interdit ; `parametres` n'est pas dans `IDLE_MENUS_VIVANTS_V1`, donc pas de clignotement mesurable, mais le second mécanisme est redondant.

**REG-05 — Information — certain (corrigé après relecture : pas un défaut)**
`ui-reglages-v1.js:48-62` définit le vrai `jouerEffetAudioIdleV199_` (exporté l.620) ; `ui-amorcage-v1.js:77` n'en est que la cale. Pas de doublon. Seul point : une fonction de lecture de son vit dans le module Réglages alors qu'elle sert Augmentations, Blood Magic, NGU, Défis, Renaissance (sept modules) — mauvais emplacement, sans conséquence.

**REG-06 — Cosmétique — certain**
`ui-reglages-v1.js:574-575` : « 🎙️ Norman & Sébastien » et son texte sont en dur ; `ui-tutoriel-v1.js` aussi. Entrée dico absente pour le titre seul (nom propre, donc conforme).

**REG-07 — Cosmétique — à vérifier**
`reglages-design-v1.js:49-52` : `iconeSection` choisit l'icône par sous-chaîne (`'son'` match « …son… » dans tout titre) ; `habiller` (l.63-69) fait du remplacement de texte sur le HTML (`split(...).join`) et supprime des couleurs inline par regex ; l'en-tête admet « aucun script ne les cherche par classe » mais rien ne le garantit (`rg2-bouton` remplace `soreal-idle-expand-button-v25` dans tout l'onglet, y compris dans `liaison-v1`/`steam-v1`/`bug-report`). Fragile, pas cassé.

**REG-08 — Mineur — famille 3 — certain (par conception)**
Exporter / Charger une partie (`moteur-local-v1.js:487-555`) ne marche que si le moteur local est vivant (`vivant`). En mode serveur de repli (`?local=0`, Worker KO) la section « Ma partie » est masquée (`ui-reglages-v1.js:500`) : pas d'export de secours quand le moteur local est en panne alors que c'est précisément là qu'on en aurait besoin. Documenté (« jeu local actif ») mais à signaler.

**REG-09 — Cosmétique — certain**
Le fichier exporté contient la ligne complète du joueur (38 colonnes, dont **e-mails**, colonnes 18-19 — `idle-partie-fichier-v1.js:18`, `moteur-local-v1.js:499`) : un joueur qui partage son fichier de partie partage son e-mail. L'import restitue bien l'identité du compte qui charge. Le texte « Garde-le précieusement » ne le dit pas.

**REG-10 — Cosmétique — certain**
`ui-reglages-v1.js:442-449` : le test d'onglet par défaut accepte l'ancien id `son` (migrage 2026-11-11) : code de compatibilité, sans date de fin.

### Chat / En direct (CHA)

**CHA-01 — Mineur — famille 2 — certain**
`chat-v1.js:502` appelle `window.__SOREAL_IDLE_CHAT_MAJ_MENU__` : défini nulle part dans `public/`, `src/`, `tests/` (script « appelé/défini »). Le menu « Chat » n'apparaît que si `disponible()` (`ui-navigation-v1.js:83`) ; le rafraîchissement du menu prévu à ce moment n'a jamais lieu, il attend un redessin quelconque.

**CHA-02 — Mineur — famille 3 — certain**
Aucune indication « hors ligne / serveur injoignable » dans la page Chat : `battement()` (l.116-131) et `chargerRecents()` avalent toutes les erreurs ; la liste « 🟢 N en ligne » et les messages restent figés comme s'ils étaient à jour. L'envoi est bien « instantané » (bulle « envoi… », l.285-295) et le texte revient dans le champ en cas d'échec, mais l'erreur passe par `window.alert` (l.355, 373), détourné vers la fenêtre du site par `dialogue-site-v1.js:87` (non bloquant) — correct.

**CHA-03 — Mineur — famille 3 — certain**
Double sondage quand la page Chat est ouverte : `battement()` toutes les 20 s (donne déjà `dernierChatId`, l.129) **et** `chargerRecents()` toutes les 4 s (`INTERVALLE_OUVERT_MS`, l.481-484) même sans nouveau message. Le serveur « traite les requêtes une par une » (commentaire l.281) : ces appels s'intercalent avec les synchros du joueur. Suffirait : relire seulement si `dernierChatId` a bougé, avec un pas de 4 s uniquement pendant la saisie.

**CHA-04 — Mineur — famille 3 — certain**
`flux-v1.js:696-697,742` : la boucle d'animation `requestAnimationFrame(boucle)` tourne en permanence dès la première réponse du serveur, même bandeau vide (elle ne fait que `return` ligne 713). Un rAF permanent par page, jamais arrêté au repos ; un `cancelAnimationFrame` quand `piste` est vide suffirait.

**CHA-05 — Cosmétique — à vérifier**
`flux-v1.js` : le bandeau « EN DIRECT » écrit des phrases françaises construites côté client (113 morceaux sans entrée, voir TRA-01) ; aucune branche anglaise dédiée alors que le reste des textes serveur est déjà localisé.

**CHA-06 — Décision/observation — certain**
`idle-chat-v1.js:95-101` : le temps de jeu « actif » du classement est incrémenté sur simple déclaration du client (`connecte===true || actif===true`), borné à 90 s par battement : falsifiable avec un script qui envoie un battement toutes les 20 s. Cohérent avec « anti-triche en OBSERVATION » (règle n°7), à signaler à Norman.

**CHA-07 — Cosmétique — certain**
Le chat n'a ni signalement, ni sourdine, ni filtre de contenu (seulement 1,5 s entre messages et suppression par l'admin) : acceptable pour « peu de joueurs », à noter.

### Admin (ADM)

**ADM-01 — Mineur — famille 3 — certain**
`ui-admin-v1.js:112-114` : en cas d'échec réseau de `estAdminSorealIdle`, `idleEstAdminV1=false` est mémorisé (« jamais admin » jusqu'au rechargement). Un administrateur dont la première vérification échoue (hors ligne au chargement) perd ses outils toute la session, alors que `reglages` est normalement dans l'état (l.93). Contraste avec la branche APK (l.59-60, « on ne mémorise RIEN de faux »).

**ADM-02 — Cosmétique — certain**
`ui-admin-v1.js:52` : e-mail administrateur en dur dans le client (`technicien.soreal@gmail.com`) ; le serveur revérifie de toute façon (toutes les opérations `*Admin*` de `idle-runtime-admin.js` lèvent `SOREAL_IDLE_ADMIN_REQUIS`, vérifié une par une ; `preparerPartieTest`/`copierPartieASurB` exigent `idleDevEstAdminV1`). Branche vraisemblablement morte dans l'application autonome (`SOREAL_USER` n'est qu'un objet vide, `standalone-bridge.js:713`).

**ADM-03 — Mineur — famille 2 — certain**
`textes-admin-v1.js:1325` : appelle `window.__SOREAL_IDLE_FORCER_SYNCHRO_V1__` (jamais défini) après la sauvegarde d'un texte ; le moteur local est tout de même rafraîchi par `callIdleV1` (`standalone-bridge.js:385`), donc sans effet visible, mais le hook est mort.

**ADM-04 — Mineur — famille 2 — probable**
`textes-admin-v1.js` (127 Ko, 2 053 l.) est chargé par `<script defer>` pour TOUS les joueurs (`index.html:420`), alors que les autres modules d'édition ont été déplacés dans le groupe « admin » à la demande (`index.html:224-232`, audit 2026-11-09, vague 1). Seul `__SOREAL_IDLE_TEXTES_V1__.surcharge/appliquer*` (lignes 26 et 2007) sert aux joueurs ; l'éditeur (≈ 1 500 lignes) pourrait suivre les autres dans le chargeur.

**ADM-05 — Cosmétique — certain**
Duplication entre `admin-histoires-v1.js` (l.22, 42, 854, 1159-1199) et `textes-admin-v1.js` (l.35, 66, 891-924) : `STUDIO_URL`, `jeton_()`, liste et éditeur de corrections de prononciation, `esc`. Les commentaires disent « même liste » mais ce sont deux copies de code (une clé localStorage partagée `soreal_idle_admin_prononciations_v1`).

**ADM-06 — Mineur — famille 2 — probable**
`admin-tutoriel-v1.js:441-450` `basculerAncien_(…,'tutoriel')` et tout le suivi `ancienActif` (`tutoriel-v1.js:24,810,830,989,994` ; `idle-runtime-admin.js:496`) : « l'ancien tutoriel de départ » est supprimé depuis le 2026-10-26 ; l'éditeur n'a plus de case pour lui (seule `data-at="ancienmenus"`, l.117) mais garde le message « L'ancien tutoriel de départ est de nouveau joué ». Branche morte (le serveur la supporte encore).

**ADM-07 — Mineur — famille 3 — certain**
`bug-report-v1.js:156-174` : interrogation du serveur toutes les 3 min pour l'admin, première à 25 s ; correct, mais avec `visibilityState` seulement ; sans réseau, appel silencieux (OK). Le message de notification est écrit en dur (« Réglages › Signalements reçus » : « › » ne passe pas par le dico).

**ADM-08 — Information — certain**
Routes administrateur du Worker (`idle-worker-entry-v1.js:518-524,586-610`) : `voice-purge`, `story-upload`, `voice-upload` ont des appelants et des tests ; `local/alertes`, `local/sauvegardes`, `local/restaurer`, `local/interrupteur` n'ont **ni appelant ni test de route** (seulement des fonctions testées côté `idle-local-sync`). Voir SYN-02.

### Tutoriel / Cthulhu (TUT)

**TUT-01 — Majeur — famille 3 — à vérifier**
`tutoriel-v1.js:312` (verrou voix 90 s), `tutorial-tts-v202.js:304-311` (`chargerVoixR2_`), `tutoriel-v1.js:974-985` (`introFinie`).
(a) Sur une étape qui impose de cliquer (Fight, etc.), `voixVerrouille_` bloque les clics tant que la voix « parle », jusqu'à 90 s. La voix est un `fetch` sans `AbortController` ni délai ; si la requête pend (réseau lent), `voixEnCours` reste vrai jusqu'à la limite. (b) Pour un `nouveauJoueur`, `introFinie()` renvoie faux tant que `etat.debutResolu` n'est pas posé, et `debutResolu` ne l'est que par la réponse du serveur à `obtenirTutorielSorealIdle` : hors ligne (ou serveur lent) les popups « Garderie, portrait… » n'arrivent jamais. (c) `obtenirTutorielSorealIdle` n'est pas dans `LOCALES` (`moteur-local-v1.js:11-18`) : le tutoriel de **chaque menu** demande au serveur à la première ouverture (`demander_`, l.805-821), et réessaie toutes les 1,5 s en cas d'erreur.
Correctif : délai de 8 s sur le téléchargement de voix ; `debutResolu` après un délai de grâce hors ligne ; mettre `obtenirTutorielSorealIdle` dans l'export du moteur local (les guides sont une donnée du catalogue, rangeable dans l'export au démarrage comme les textes d'admin).

**TUT-02 — Mineur — famille 3 — certain**
`tutoriel-v1.js:851-857` : `setInterval(…,1500)` permanent (vérifie l'état à chaque tick, même quand le tutoriel est fini et tous les guides déjà demandés). `connexion-recompense-v1.js:83` : même principe, minuteur 1,5 s qui ne s'arrête qu'après la tentative — donc *jamais* tant que le calendrier n'est pas visible (Trou sans fond non débloqué). `effets-legers-v1.js:60` : `setInterval(appliquer,3000)` « le compte peut remettre les préférences APRÈS le chargement » alors que `soreal_idle_effet_*` est exclu de la synchro (aucun retour du compte possible) : minuteur inutile. Trois minuteries permanentes pour rien ; `tutorial-hint-v1.js:123` (250 ms) est borné au tutoriel.

**TUT-03 — Mineur — famille 2 — certain**
`lhu-voix-v1.js:33` : `choisir(id)` et 8 timbres (« Plusieurs timbres au choix ») mais aucun écran ne l'appelle (seul `courant()` est lu, `tutoriel-v1.js:531`) ; 7 timbres sur 8 sont inutilisés, hors test `idle-tuto-cthulhu-texte-seul-v1`. Décision du 2026-11-09 (« Bulle » choisi) : le sélecteur n'a plus de raison d'être.

**TUT-04 — Mineur — famille 2 — certain**
`tutorial-tts-v202.js:169` lit `window.__SOREAL_IDLE_NARRATION_AUDIO_MANIFEST__` (jamais défini ; aussi cité par `tools/audit-architecture.mjs`) ; `ui-menus-v1.js:1715` appelle `window.__jouerSonClicSorealV1__` (hérité de l'ancien APP, jamais défini). Ponts morts.

**TUT-05 — Information — certain**
`tutorial-tts-v202.js:36,1408` exporte `__SOREAL_IDLE_TUTORIAL_TTS_V208__` (nom d'une ancienne version) sans lecteur ; `V209` est celui utilisé. Nom hérité.

**TUT-06 — Mineur — famille 3 — certain**
Voix hors ligne : les voix sont téléchargées par `fetch(VOICE_ROUTE+hash)` à chaque page (en mémoire seulement, `blocsFichiers`) et `sw-idle-v1.js:151,156-159` ne garde ni les requêtes à `/api/` ni les « Range » : en jeu web hors ligne (ou réseau lent), toutes les voix sont muettes (« Sans fichier de voix : MUET »). Cohérent avec le choix 2026-11-07 (plus de voix de secours) ; l'exe embarque les voix (`desktop/`), l'APK/le web non. Ce n'est un défaut que si « le jeu local continue sans internet » inclut la narration.

### Profil / Succès / Connexion (PRO)

**PRO-01 — Mineur — famille 2 — certain**
`profile-v1.js` s'appelle « profil » mais est la page **Achievements** (succès) ; le « profil de badavatar » vit dans `profil-badavatar-*.js`. Ambiguïté pour tout audit/entretien. (Le test s'appelle `idle-profile-page`.) Export mort : `window.__SOREAL_IDLE_SUCCES_OBJECTIF_V1__` (l.81, aucun lecteur).

**PRO-02 — Mineur — famille 3 — certain**
`profil-badavatar-v1.js:62-68` `appeler` : `fetch` sans délai ni `AbortController` pour lire/enregistrer/réinitialiser le profil ; sur réseau qui pend, l'éditeur reste en attente indéfiniment (c'est une donnée partagée : le serveur est légitime, mais l'attente devrait être bornée comme `moteur-local` le fait pour ses envois, 20 s). Hors ligne, le message « Pas de connexion au serveur » est bon.

**PRO-03 — Information — certain**
`profil-badavatar-v1.js:21-33` : la liste publique des profils est relue au plus une fois par minute (`no-cache`) ; `profils-badavatar` expose une carte `nom normalisé → réglages` pour tous (en-tête `access-control-allow-origin:*`, `idle-worker-entry-v1.js:495`, cache 30 s) : conforme à « jamais d'e-mail ».

**PRO-04 — Mineur — famille 3 — certain**
`connexion-recompense-v1.js` : la récompense est bien réclamée en local (instantané). Hors condition `cal.reclamable`, `tentee=true` seulement quand le calendrier existe : voir TUT-02 (minuteur permanent). Texte de la carte conforme aux règles (case du jour, AP, série) — pas de spoil, car conditionné à `loginCalendar` visible.

### Synchro APK / exe / liaison (SYN)

**SYN-01 — Majeur — famille 3 — à vérifier**
`desktop/coeur.js:181-183,198-210`, `desktop/src/liaison.mjs:144-146`, `moteur-local-v1.js:565`.
Une liaison dont la session a expiré **au démarrage** (`liaisonPerimee`) remet `liaison={lie:false}` : l'exe joue « comme avant la liaison », tous les appels (`/api/v1/call`, `/local/*`) sont traités par le Worker embarqué (`env.fetch`). Aucun événement `liaison:expiree` n'est envoyé dans ce cas (seul un 401 en cours de session le fait, l.205), donc aucun bandeau. Conséquences : (1) la partie ne part plus au serveur ; (2) Chat, En direct, classements, profils de badavatar deviennent *locaux* (un chat où l'on est seul « en ligne ») sans le dire ; (3) seul Réglages > Ma partie > Compte (`liaison-v1.js:51`) l'explique. Vérifier en navigateur/exe avec une liaison échue. Correctif : bandeau persistant (comme `afficherBandeauSauvegarde("session")`) quand `liaisonPerimee`, et masquer Chat/En direct tant que non relié.

**SYN-02 — Mineur — famille 2 — certain**
Routes sans appelant ni test : `idle-worker-entry-v1.js:586,591,601,605`. Elles sont documentées dans AGENTS.md comme outils de l'administrateur ; aucun outil `cloudflare/tools/` ne les appelle (grep des quatre fragments : 0 occurrence hors `design/SCUMMVM.md` et `docs/AUDIT-ROLLBACK`). Une restauration de partie en urgence repose donc sur une procédure jamais rejouée.

**SYN-03 — Mineur — famille 2 — certain**
`moteur-local-v1.js:382` : `OPS_LEGERES` contient `battementSorealIdle`, mais `battementSorealIdle` n'est pas dans `LOCALES` : il ne passe jamais par cette file (chat et présence vont au serveur). Entrée morte.

**SYN-04 — Mineur — famille 3 — certain**
`moteur-local-v1.js:567` : en cas d'échec de « Envoyer ma partie vers le serveur », le message unique « L'envoi a échoué. Vérifie ta connexion et réessaie » mélange refus (conflit d'appareil, 401, `ecrit:false` → `refus`) et réseau absent. Le bandeau `session` (l.309) et le conflit (l.295) disent mieux ; le bouton ne les consulte pas (`envoyerMaintenant` renvoie un booléen).

**SYN-05 — Mineur — famille 3 — certain**
APK : `apk-synchro-v1.js:298-299,300-302` ; trois `setInterval`/évènements : `lancer()` toutes les 4 s tant que `etat.pret` est faux (sortie immédiate ensuite, 30 s entre essais hors ligne : OK), `tick` toutes les 60 s qui appelle `exporterLigne()` (copie de toute la ligne joueur depuis le Worker) même si rien n'a changé. Le coût d'`exporterLigne` n'est pas mesuré ici ; à vérifier sur téléphone lent (« chaque battement réveille le service worker », commentaire de `chat-v1.js:21`).

**SYN-06 — Information — certain**
`/api/v1/maj/fichier?cle=idle/…` (`idle-worker-entry-v1.js:442-449`) : lecture publique de tout objet R2 sous `idle/` (voix, histoires, médias). Cohérent avec l'intention (« le contenu est celui que le jeu sert déjà à tout le monde »), avec CSP `sandbox` et `nosniff`. Les sauvegardes (`backups/idle/…`) sont hors préfixe : sûr.

**SYN-07 — Cosmétique — certain**
`apk-synchro-v1.js:23` et `apk-connexion-v1.js` : URL de production en dur (`https://soreal-idle.technicien-soreal.workers.dev`) ; l'exe a `SOREAL_LIAISON_URL`/`majModule.URL_PRODUCTION`. Pas de configuration unique.

### Notifications (NOT)

**NOT-01 — Mineur — famille 3 — certain**
`nouvelle-version-v1.js:73` relit `/index.html` (`no-store`) toutes les 3 min dans le navigateur ; sur l'exe, la page est servie par le protocole `app://` donc la comparaison n'a pas de sens (pas d'`EST_APK` ici, mais le module se désarme seulement pour l'APK, l.64-67) : à vérifier si l'exe déclenche des relectures inutiles ; commentaire l.5 (« progression sauvegardée côté serveur ») périmé depuis le jeu local (règle n°7) : un « Rafraîchir » ferme la page ; `pagehide` envoie la partie, mais le texte devrait le dire.

**NOT-02 — Cosmétique — certain**
`release-notes-v1.js` (89 Ko) + `release-notes-anciennes-1/2` (86 Ko + 85 Ko) = 260 Ko de JS analysés au chargement chez tous les joueurs alors que les notes sont repliées par défaut (`ui-reglages-v1.js:394-418`). À charger à l'ouverture de « Notes de mise à jour ».

**NOT-03 — Information — certain**
Notes de version, contrôle mécanique : 64 entrées, `courante`=7.4=première version, numéros et dates strictement décroissants, aucun doublon, tous les groupes non vides, hommage présent, aucun mot « wiki », aucune date invalide. Trois trous de dates (10-07→10-10, 10-17→10-19, 11-25→11-27) = jours sans modification (cohérent). La note du jour (2026-11-30) n'existe pas : normal tant qu'aucun changement visible n'est fait aujourd'hui (`verifier-note-du-jour.mjs`).

### Code mort (COD)

**COD-01 — Mineur — famille 2 — certain**
Sections « (développement) » des Réglages, retirées du menu le 2026-10-25 / 2026-11-11 mais jamais supprimées :
- `htmlReglagesDiarrheesIdleV1_` (`ui-reglages-v1.js:243`), `htmlReglagesSonsDefaiteIdleV1_` (l.258) ; ponts `window.__ecouterDiarrheeIdleV1__` / `__ecouterSonDefaiteIdleV1__` (`ui-amorcage-v1.js:1646,1657`) ; `diarrheeList`, `defeatList`, `previewDiarrhee`, `previewDefeat` (`audio-effects-v199.js:2619-2624`).
- `htmlReglagesMusiqueTitanIdleV1_` (`ui-combat-2-v1.js:1720`, exportée l.2086) ; `__apercuMusiqueTitanIdleV1__` (`ui-amorcage-v1.js:1666`) ; `lancerApercu/arreterApercu` (`musique-titan-v1.js:230-231`).
- `htmlReglagesOrageSortsIdleV1_` (`ui-magie-energie-v1.js:1711`, exportée l.1747) ; `__apercuOrageSortIdleV1__` (`ui-amorcage-v1.js:1676`).
Aucun appelant (graphe complet de `public/`). Tests qui les maintiennent en vie ou les assertent : `idle-musique-titan-v1.test.mjs:13` (« aperçu dans les Réglages de développement » — faux depuis le 2026-11-11), `idle-sons-defaite-choix-v1.test.mjs:19-23`, `idle-orage-sorts-blood-v1.test.mjs:16`, `idle-divers-2026-10-23-v1.test.mjs:283`. Si Norman veut garder ces écoutes pour lui, les mettre derrière un seul module « admin » chargé à la demande.

**COD-02 — Mineur — famille 2 — certain**
Hooks définis nulle part : `__SOREAL_IDLE_CHAT_MAJ_MENU__` (`chat-v1.js:502`), `__SOREAL_IDLE_FORCER_SYNCHRO_V1__` (`textes-admin-v1.js:1325`), `__jouerSonClicSorealV1__` (`ui-menus-v1.js:1715`), `__SOREAL_IDLE_NARRATION_AUDIO_MANIFEST__` (`tutorial-tts-v202.js:169`). (`__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__` et `__SOREAL_IDLE_LOADING_COMPLETE_V206__` sont définis en ligne dans `index.html`, donc vivants.)

**COD-03 — Mineur — famille 2 — certain**
`lhu-voix-v1.js` : sélecteur de timbre inutilisé (voir TUT-03). `admin-tutoriel-v1.js`/`tutoriel-v1.js` : branche « ancien tutoriel » (ADM-06). `moteur-local-v1.js:382` `battementSorealIdle` (SYN-03).

**COD-04 — Cosmétique — certain**
Aucun module de `public/modules/` n'est orphelin de `index.html` (contrôle automatique : 0 fichier `.js` hors liste, hors `traduction-anglais-dict-v1.json` lu par `fetch`). Les deux fichiers `public/_ecoute-coffre.html` et `_maquette-voix.html` ne sont référencés nulle part mais **ne sont pas publiés** (`public/.assetsignore` contient `_*.html`) : maquettes de développement versionnées.

**COD-05 — À vérifier — outils**
`cloudflare/tools/` : une vingtaine d'outils ne sont cités qu'une fois (souvent seulement par leur propre test ou par `inventaire-visuels`) : `essai-local.mjs`/`essai-local-ngu.mjs`/`essai-local-ngu-complet.mjs`, `balayage-animations-lourdes.mjs` / `balayer-animations-lourdes.mjs` / `balayer-animations-lourdes-modules.mjs` (trois noms voisins), `deployer-local.mjs`, `lancer-jeu-local.bat`. Non lus : confiance faible.

### Documentation / cohérence (DOC)

**DOC-01 — Cosmétique — certain**
AGENTS.md (règle n°4) liste `daycare` parmi `IDLE_MENUS_VIVANTS_V1` ; le code (`soreal-idle-ui.js:1351`) contient `{ngu, wandoos, yggdrasil, diggers, beards, wishes, hacks}` sans `daycare` (la Garderie est devenue un onglet de l'Aventure). Mettre AGENTS.md à jour ou ajouter `daycare` si l'onglet se met à jour en direct.

**DOC-02 — Cosmétique — certain**
`liaison-v1.js`, `maj-v1.js` : textes d'exe uniquement ; en cas de joueur English sur l'exe, voir TRA-01 (bandeau de mise à jour entre autres). Aucun test ne charge ces modules avec une fausse `window.sorealDesktop` en mode English.

---

## (d) Décisions documentées rencontrées (non signalées comme bugs)

- Règle n°7 : moteur local actif par défaut ; `?local=0` valable pour la page seulement, plus enregistré (`moteur-local-v1.js:41`) ; anti-triche en observation.
- Règle n°6 / décision Norman 2026-11-05 : volumes, cases de son, voix automatique du tutoriel, effets visuels, rotation des sons de victoire, zoom de l'album = propres à l'appareil (`EXCLUES`).
- Règle n°2, exceptions 1-7 (succès, bouton Titans, roue, emplacement vide Augmentations, prochaine augmentation, compteurs Énigmes) : `profile-v1.js` applique l'exception du 2026-10-10 (x / y des trophées), conforme.
- Norman 2026-11-09 : plus aucune voix de Cthulhu (texte lettre par lettre + bip) ; 2026-11-07 : plus de voix de secours Piper (voix muette sans fichier) ; 2026-11-11 : refonte « jeu vidéo » des Réglages et retrait des sections de développement.
- Norman 2026-10-26 : « 3 parties pour tout le monde (A, B, C) » (`rendrePartiesDevIdleV1_`) ; 2026-11-03 : l'APK garde la partie la plus récente sans question (`apk-synchro-v1.js`).
- Norman 2026-11-14 (audit) : confirmation obligatoire avant tout envoi du jeton de liaison/relais (`standalone-bridge.js:610,636`).
- Unicité du pseudo décidée côté serveur (`apk-connexion`/`/api/v1/pseudo`) ; `definirPseudoSorealIdle` au serveur puis rechargement : décision (REG-03 seulement signalé comme coût).
- `/api/v1/maj/fichier` public sous `idle/` (documenté, README exe).
- Aucune valeur de jeu inventée ni « choix SOREAL » rencontré dans ce périmètre.

---

## (e) Idées de tests de garde

1. **Classification appareil/compte des clés** : liste explicite `PROPRES_A_L_APPAREIL` (volumes, `son_actif`, `effet_`, `ambient_gain_`, `lhu_bip`, `diag_`, `boss_gong_index`, `victoire_boss_index`, `album_zoom`, `tutorial_tts_auto`) ; le test extrait toutes les clés écrites (réutiliser `idle-prefs-compte-cles-v1`) et échoue si une clé de cette liste est suivie par `suivie()` ; inversement, échoue si une clé non listée porte « volume/son/audio/gain/timbre ».
2. **Franglais** : charger le vrai `traduction-anglais-v1.js` + le dico, extraire (comme `trad2.mjs`) les chaînes françaises de `ui-reglages`, `moteur-local`, `maj-v1`, `liaison-v1`, `chat-v1`, `bug-report`, `connexion-recompense` ; échouer si une chaîne traduite contient encore un mot-outil français (liste fixe) *ou* si le résultat diffère d'une entrée exacte attendue. Garde de non-régression : plafond du nombre de chaînes non couvertes (baseline actuelle : 8 pour Réglages, 15 pour le jeu local, 113 pour le flux).
3. **Idempotence anglaise** : `traduire(valeur_anglaise_du_dico) === valeur` pour toutes les valeurs, et liste noire de clés ≤ 3 lettres / ASCII anglaises (`Boss`, `gave`, `Md`, `sur`, `Toc`…) en remplacement par morceaux.
4. **Hooks fantômes** : script `hooks.mjs` en test (tout `window.__X__` lu par `typeof …==='function'` doit être défini quelque part dans `public/` ou `index.html`).
5. **Sections mortes** : échouer si une fonction `htmlReglages*IdleV1_` n'est pas appelée par `pageParametresIdleV28_` (ou la déclarer explicitement « conservée »), et transformer `idle-musique-titan-v1`/`idle-sons-defaite-choix-v1` en tests de ce qui est vivant.
6. **Hors ligne tutoriel** : avec un `google.script.run.obtenirTutorielSorealIdle` qui ne répond jamais, vérifier qu'un nouveau joueur reçoit `introFinie()===true` après un délai de grâce et que le verrou de voix se lève en < 10 s si le `fetch` de voix pend (TUT-01).
7. **Exe lié puis échu** : test sur `desktop/coeur.js` (ou sa fonction pure) : `liaisonPerimee` ⇒ évènement `liaison:expiree` émis au chargement de la page (SYN-01).
8. **Routes d'urgence** : test de bout en bout avec un faux `env` pour `/api/v1/local/{sauvegardes,restaurer,interrupteur,alertes}` (403 sans admin, 200 avec) — aujourd'hui sans aucune vérification.
9. **Langue et rechargement** : test que `__changerLangueIdleV1__` recharge sans attendre un envoi réseau quand le journal des préférences est actif (REG-02).
10. **Notes de version** : étendre `idle-release-notes-v1` : tout nom de version et titre de groupe a une entrée du dictionnaire (14 lignes + 13 noms manquants aujourd'hui).
