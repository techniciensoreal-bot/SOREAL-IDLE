# Audit du menu « Chroniques » (2026-11-30) — lecture seule

Périmètre : menu Chroniques et tous ses sous-menus, plus les modules rattachés (album, titans de l'album, records perso, succès, classement, cinématiques, histoires de boss, lecteur de chroniques, notes de chronique, « En direct »).
Méthode : lecture du code client (`cloudflare/public/modules/*.js`), du moteur (`cloudflare/src/*.js`), des tests, petits scripts Node (catalogue des succès, dictionnaire anglais). Aucun fichier source modifié, aucun serveur lancé.
Niveaux de confiance : **certain** (vu dans le code, recherche d'usages exhaustive dans public/, src/, tests/), **probable**, **à vérifier**.

---

## (a) Résumé : les 10 constats les plus graves

Aucun constat Critique (aucune perte de données, aucune dépense d'or dans ce menu). Le menu Chroniques est quasi entièrement en lecture ; ses seules vraies dépendances serveur sont le Classement, les « mes rangs » des records perso et le chargement des histoires de boss.

1. **CHR-01 (Majeur, effet serveur)** : le Classement boucle sur des requêtes réseau quand elles échouent (hors ligne, APK, erreur serveur) : chaque échec redessine la page, ce qui relance la requête, sans temporisation.
2. **CHR-02 (Majeur, anti-spoil, à valider par Norman)** : `classementDebloqueSorealIdle_()` renvoie toujours `true` : le menu Chroniques (Classement + Cinématiques) existe dès la première seconde, et le Classement montre « Rebirths », « Nombre », « Succès », « Clics/Tap » à un joueur qui n'a rien débloqué. Le commentaire « Cinématiques jamais seule » est devenu sans objet.
3. **CHR-03 (Majeur, effet serveur / hors ligne)** : les histoires de boss (`obtenirHistoireBossSorealIdle`) ne passent pas par le moteur local : une requête réseau à chaque mort de boss, rien hors ligne, et en cas d'échec la nouvelle tentative a lieu à CHAQUE rendu (pas « au prochain chargement » comme le dit le commentaire).
4. **CHR-04 (Mineur, anti-spoil)** : le masquage du Classement (« Boss ??? ») est fait côté client seulement ; le serveur envoie boss, Rebirths, Nombre, EXP de tous les joueurs.
5. **CHR-05 (Mineur, anti-spoil)** : la liste des succès envoyée par le serveur contient l'`id` de chaque succès masqué (`secretNguMenu`, `secretBeastV4`, `boss_190`…), ce qui annule le masquage de nom/seuil décrit dans `idle-ngu-bonus.js`.
6. **CHR-06 (Mineur, code mort certain)** : tout le bloc « Personnage » (`pagePersonnageIdleV28_`, `rendreProfilIdleV26_`, `dateIdleV25_`, `dureeProfilIdleV25_`) et `pageCollectionIdleV22_` (menu `setsZones`) ne sont atteignables par aucun bouton ; un test (`idle-temps-de-jeu-profil-v1`) vérifie du code mort.
7. **CHR-07 (Mineur, code mort certain)** : `succesNonVusIdleV1_` + clé `soreal_idle_succes_vus_v1` + `idleSuccesNouveauxV1` : plus aucun appelant (le point rouge a été retiré le 2026-10-08).
8. **CHR-08 (Mineur, code mort probable + perf)** : le moteur construit et envoie à chaque état des entrées de bestiaire `source:'aventure'` que plus aucun code client n'affiche ni ne lit.
9. **CHR-09 (Mineur, effet serveur)** : « Cacher du classement » affiche tout de suite un toast de succès, mais l'effet n'existe pour les autres qu'au prochain envoi de la partie au serveur (jusqu'à 10 s, 30 s sur APK, 1 min au repos) ; les records perso sont calculés sur la copie serveur (retard + coût d'un classement complet toutes les 2 min).
10. **CHR-10 (Mineur, incohérence)** : trois définitions de « boss débloqué / carte gagnée » (album = vaincu, fiche et lecteur = `decouvert`, « Lire toute l'histoire » = `bossCatalogue.connu`) et un sous-titre qui promet « chaque créature se révèle après une rencontre » alors que l'album n'affiche que les boss vaincus.

---

## (b) Liste de couverture

Sous-menus et fonctions énumérés par lecture du code de navigation (`chroniquesOngletsIdleV1_`, `ui-chroniques-v1.js:221`) :

| Onglet / fonction | Audité | Fichiers lus |
|---|---|---|
| Barre d'onglets, design commun | oui | `page-chroniques-v1.js`, `ui-chroniques-v1.js` |
| Collection > Boss (album, couverture, pages, zoom, annonce et rangement des nouvelles cartes, fiche zoomée) | oui | `album-cartes-v1.js` (lu en entier), `ui-combat-2-v1.js` (fiche) |
| Collection > Boss > pages de Titans, pages de garde | partiel (début, logique de pages, exports ; gyroscope/fiche non relus) | `album-titans-v1.js` |
| Collection > Équipement (grille, pagination, boosts, filtre de butin) | oui | `ui-inventaire-v1.js:497-667` |
| Collection > Sets (cartes de set, sets d'objets, zoom de pièce) | oui | `page-chroniques-v1.js:106-244`, `sets-zoom-v1.js` (entête), `idle-adventure-v47.js:389-403` |
| Classement : Global, Boss, Rebirths, Nombre, EXP, Temps de jeu actif, Succès, Clics/Tap | oui | `ui-chroniques-v1.js:552-714`, `idle-runtime-joueurs.js:335-675` |
| Classement > Défis (un sous-menu par défi vu) | oui | idem |
| Succès (cases, médailles, légende, BP, bonus d'AP) | oui | `profile-v1.js`, `idle-achievements-v1.js`, `idle-ngu-bonus.js:88-120` |
| Cinématiques (rejouer l'intro) | oui | `ui-chroniques-v1.js:243-260`, `ui-tutoriel-v1.js:471-495`, `idle-ngu-actions.js:429` |
| Notifications : trophée (`achievement-notice-v1.js`), info de chronique (`chronique-notes-notice-v1.js`), records et montées de rang (`records-perso-v1.js`) | oui (têtes + logique serveur) | cités |
| Histoires de boss (moteur de lecture, lecteur flottant, « tout lire ») | oui, côté client | `story-engine-v1.js`, `lecteur-chroniques-v1.js` (tête), `ui-combat-2-v1.js:1099-1190`, `idle-histoires-v1.js` (tête) |
| « En direct » (flux) | partiel : ce n'est PAS un sous-menu de Chroniques mais un bandeau global ; seule la phrase « cinématique » et le rythme de sondage ont été vus | `flux-v1.js` (tête, `case 'cinematique'`) |

**Non audité (et pourquoi)** :
- `admin-histoires-v1.js` (1 402 lignes, éditeur Admin, hors joueur) : non lu, aucun lien avec le jeu du joueur.
- `release-notes*.js` (notes de version) : affichées dans les Réglages, pas dans Chroniques ; non relues.
- `cards-page-v1.js`, `cartes-v1.js`, `idle-cards-v1.js` : c'est le menu « Cards » du jeu (système de cartes à jouer avec Mayo), pas un sous-menu de Chroniques ; non audité. Ne pas confondre avec les cartes de l'album.
- `carte-boss-magic-v1.js` (rendu de la grande carte), CSS (`soreal-idle-chroniques.css`, `soreal-idle-album*.css`) : classes CSS inutilisées non recherchées.
- Comportement réel dans un navigateur (clignotement, règle n°4, fluidité du tour de page, redessin à chaque synchro) : aucun serveur lancé, rien mesuré.
- Les tests n'ont pas été exécutés.
- Traduction : vérification par recherche de sous-chaînes dans `traduction-anglais-dict-v1.json`, pas par le vrai traducteur ; les constats CHR-18 sont donc « probable ».
- Valeurs du jeu d'origine : la table des 153 succès a été recalculée (153 succès, 5 825 BP, 18 secrets, tous suivis : conforme au commentaire) mais PAS relue dans l'IL (déjà audité dans `design/audit-code-jeu/succes.md`).

---

## (c) Constats

### Effets « serveur » (famille 3)

Aucune action de dépense (or, EXP, AP, énergie) n'existe dans ce menu. Actions du joueur et leur chemin :
- changer d'onglet / sous-onglet / page d'équipement : purement local (`rafraichirMenuRacineIdleV28_` = réécriture complète de la racine, mais synchrone) ;
- tourner les pages, zoomer, sortir une carte, ranger les nouvelles cartes : purement local ;
- filtre de butin (🧹/🚫) : mise à jour optimiste du bouton avant l'action (`ui-amorcage-v1.js:1388`) ;
- cinématique : lancement immédiat, puis `watchCinematic` (moteur local, `agirProgressionSorealIdle`) ;
- Classement, Actualiser : appel serveur légitime (données partagées), mais voir CHR-01 ;
- histoire de boss : appel serveur (CHR-03) ;
- cacher/montrer mon classement : opération locale `definirClassementVisibleSorealIdle` (dans `LOCALES`, `moteur-local-v1.js:17`), voir CHR-09.

**CHR-01 — Majeur — effet serveur — `ui-chroniques-v1.js:598-629` et `:670-683`**
Description : `pageClassementIdleV1_` appelle `chargerClassementIdleV1_(false)` à CHAQUE rendu. Sur échec (`withFailureHandler`) ou `res.ok` faux, le code remet `chargement=false`, stocke l'erreur, puis appelle `rafraichirPage()` = `rafraichirMenuRacineIdleV28_()`, qui réécrit la page, qui rappelle `chargerClassementIdleV1_`. Tant que `donnees` est `null` (jamais chargé) ou périmé (>30 s), la condition d'arrêt `!force&&donnees&&Date.now()-dernier<30000` est fausse : nouvelle requête immédiate. Aucune temporisation, aucun compteur d'échecs. Hors ligne (APK/exe sans réseau) ou serveur en panne : boucle de requêtes + réécriture complète de la page à la cadence de la latence d'échec.
Preuve : lignes 600 (`if(!force&&idleClassementV1.donnees&&Date.now()-idleClassementV1.dernier<30000)return;`), 619-623 (échec puis `rafraichirPage()`), 671 (`chargerClassementIdleV1_(false)` dans le rendu). Pas d'anti-rebond dans `rafraichirMenuRacineIdleV28_` (`ui-menus-v1.js:280`).
Confiance : certain pour le code ; l'effet réel (cadence) à mesurer.
Correctif : mémoriser l'instant du dernier ÉCHEC et ne pas relancer avant ~30 s (ou ne relancer que sur clic « Actualiser ») ; afficher « Classement indisponible, réessayer » avec un bouton.
Test de garde : voir (e).

**CHR-03 — Majeur — effet serveur — `story-engine-v1.js:340-362`**
Description : `considerer_(j)` (appelé à chaque rendu d'état) interroge le serveur (`obtenirHistoireBossSorealIdle`, absente de `LOCALES`) une fois par boss et par chargement. Conséquences : (1) la scène de fin de boss attend un aller-retour réseau ; (2) hors ligne (exe, APK) elle ne se joue jamais ; (3) en cas d'échec, `delete dejaVerifie[boss]` fait RELANCER la requête au prochain rendu, alors que le commentaire dit « on retentera au prochain chargement » ; (4) la mémoire « vu » est locale (`marquerVusSorealIdle`) mais le contenu est serveur : incohérence de mode.
Preuve : `dejaVerifie[boss]=true;` puis `.catch(function(){ ... delete dejaVerifie[boss]; })`.
Confiance : certain pour le code ; cadence réelle à vérifier. Le contenu étant édité par l'administrateur sur le serveur, ce choix est probablement voulu : le défaut est surtout la reprise sans temporisation et l'absence de repli hors ligne.
Correctif : temporiser la reprise (ex. 60 s), précharger l'histoire du boss N+1 quand le boss N est en combat, mettre les histoires dans le jeu local (comme les textes) si le hors-ligne compte.

**CHR-09 — Mineur — effet serveur — `ui-chroniques-v1.js:750-769`, `records-perso-v1.js:62-86`, `idle-runtime-joueurs.js:443-675`**
Description : (a) `basculerClassementVisibleIdleV1_` : l'opération est locale (`LOCALES`), le toast « 🙈 Caché des autres dans le classement. » apparaît tout de suite, mais le classement est calculé par le serveur sur la copie de la partie, mise à jour seulement à l'envoi suivant (10 s, 30 s APK, 1 min au repos, `moteur-local-v1.js:23`). Pas de mise à jour optimiste du bouton : il ne change qu'à la réponse. (b) `records-perso` appelle `obtenirMesRangsSorealIdle` toutes les 2 min, lequel recalcule le classement complet (parcours et JSON.parse de la ligne de TOUS les joueurs) ; records et montées de rang sont donc annoncés avec le retard de l'envoi + 2 min, d'après la copie serveur et non l'état local.
Confiance : certain pour le chemin ; le coût réel à mesurer (il existe un test `idle-audit-perf-classement-v1`).
Correctif : toast « pris en compte au prochain envoi » ou envoi immédiat après l'opération ; records perso calculés localement (combatLong, number sont dans l'état local), rangs seulement à l'ouverture du Classement.

### Incohérences

**CHR-02 — Majeur — incohérence / anti-spoil — `idle-runtime-joueurs.js:365-368`, `ui-chroniques-v1.js:221-230`, `ui-navigation-v1.js:69`**
Description : `classementDebloqueSorealIdle_()` retourne `true` sans condition (« Classement public pour tous »). Donc `chroniquesOngletsIdleV1_` renvoie au minimum [Classement, Cinématiques] : le bouton Chroniques est disponible dès le départ (`id==='chroniques'` ⇒ `length>0`). Effets : (1) le commentaire « Cinématiques : jamais seule (elle ne doit pas faire apparaître le menu Chroniques d'un joueur qui n'a encore rien découvert) » est faux en pratique ; (2) un joueur neuf voit les onglets « Rebirths », « Nombre », « Temps de jeu actif », « Succès » et les noms/valeurs des autres (règle n°2 : Rebirth se débloque au boss 4) ; (3) la phrase de flux « cinématique » et les gardes `k.menus.chroniques` sont toujours vraies. Le test `idle-chroniques-menu-v1` fige ce comportement (`onglets({classement:{debloque:true}}) = ["classement","cinematiques"]`).
Confiance : certain. Rien n'indique que Norman ait décidé d'exposer ces onglets à un joueur neuf ; classé « à valider par Norman ».
Correctif : soit déclarer la décision (exception n°8 d'AGENTS.md), soit cacher les onglets Rebirths/Nombre/Succès tant que leur système n'est pas débloqué et attendre le boss N pour le menu.

**CHR-10 — Mineur — incohérence — `ui-chroniques-v1.js:455, 461, 473`; `ui-combat-2-v1.js:1099-1141`; `lecteur-chroniques-v1.js:27-31`**
Description : trois critères pour la même notion : album (`entrees` filtrées `e.vaincu`, `album-cartes-v1.js:227`), compteur du sous-onglet (`decouvert&&vaincu`), fiche zoomée et lecteur « à partir d'ici » (`decouvert`), « Lire toute l'histoire des boss débloqués » (`bossCatalogue` avec `b.connu` et `b.histoire`). Un boss rencontré mais pas encore vaincu est lu par « tout lire » mais n'a pas de carte. Le sous-titre de la page dit « Chaque créature se révèle après une véritable rencontre » (ligne 461) alors que l'album exige la victoire (commentaire ligne 342-343). Deux messages vides pour des états voisins : « Aucun boss vaincu pour l'instant. » (ligne 475) et « Aucune carte pour l'instant : bats un boss pour gagner sa carte. » (ligne 347).
Confiance : certain pour les trois critères ; `connu` vs `decouvert` peuvent coïncider côté moteur (à vérifier dans `idle-runtime-etat.js:1232`).
Correctif : un seul prédicat partagé ; corriger le sous-titre.

**CHR-11 — Mineur — incohérence — `ui-chroniques-v1.js:500-510` vs `idle-runtime-collection.js` (set) vs `ui-inventaire-v1.js:552-578`**
Description : trois définitions de « set terminé » : bonus du set obtenu = `completedSets[setId]` = toutes les pièces au niveau 100 (`idle-adventure-objets.js:765`) ; coche/couronne de la carte de set = `verts===total` (niveau 100 ET boosts 100 %, `page-chroniques-v1.js:232`) ; « Sets complétés (100 % boostés) » de l'onglet Équipement exige `fullyMaxed` partout. La coche de la carte (« terminé ») peut donc être absente alors que le bonus est déjà obtenu (texte « Bonus du set obtenu » + sceau lumineux). Voulu pour le « boost à compléter », mais l'en-tête `sc-compte` affiche juste le chiffre `verts` sans libellé.
Confiance : probable (lecture), pas vu à l'écran.
Correctif : libeller le compteur (« 100 % boostés ») ou unifier la coche.

**CHR-12 — Mineur — incohérence — `ui-chroniques-v1.js:455-456, 466`**
Description : le compteur du sous-onglet Équipement vaut `Object.keys(itemList).length` (tout, boosts compris, objets non « seen » compris), alors que la grille filtre (`setsDemarres`, `seen`) et que les boosts sont dans une grille à part. Le nombre affiché peut différer du nombre de cases visibles.
Confiance : à vérifier (dépend de ce que `itemList` contient avant `seen`).

**CHR-13 — Mineur — incohérence anti-spoil — `idle-adventure-v47.js:389-396`, `idle-ngu-bonus.js:104-113`**
Description : (a) `idleAdventureCatalogueSetsConnusV1` envoie pour tout set touché la liste COMPLÈTE `slots` (et la récompense) : le nombre de pièces d'un set est dans la réponse alors que l'interface n'en affiche jamais (règle n°2 : « la taille d'une liste ne doit pas révéler un total »). (b) Pour les succès masqués, `id` est toujours envoyé alors que le commentaire dit « un trophée caché ne dit pas ce qu'il faut faire » : `secretNguMenu`, `secretYggdrasilMenu`, `secretBeardsMenu`, `secretAtCorner`, `secretBeastV1..V4`, `secretNoHitWalderp`, `boss_190`… sont lisibles dans la réponse (CHR-05 ci-dessous).
Confiance : certain (code), visible seulement avec les outils de développement.

**CHR-04 — Mineur — anti-spoil — `ui-chroniques-v1.js:695-701`, `idle-runtime-joueurs.js:649-658`**
Description : le « Boss ??? » du Classement est un masquage client : la réponse serveur contient `valeurs.boss`, `rangs`, `valeurs.number`, `valeurs.rebirths` de tous. Le commentaire d'`idle-ngu-bonus.js:96` pose le principe inverse pour les succès (« le SERVEUR masque lui-même… ne jamais déplacer ce masquage côté client », AGENTS.md règle n°2, exception des succès). Les onglets Rebirths / Nombre / EXP affichent des valeurs d'autres joueurs sans aucun masque (voir CHR-02).
Correctif : le serveur remplace `valeurs.boss` des joueurs plus avancés que le spectateur par `null`/`-1` ; décider si Rebirths/Nombre doivent être masqués avant déblocage.

**CHR-05 — Mineur — anti-spoil — `idle-ngu-bonus.js:110`**
Description : voir CHR-13(b). Le test `idle-anti-spoil-*` ne couvre pas le contenu des `id`.
Correctif : envoyer un index opaque (`#12`) pour les succès non visibles, ou ne conserver `id` que si `visible`.

**CHR-14 — Mineur — libellé/incohérence — `profile-v1.js:168`, `ui-chroniques-v1.js:224-226`**
Description : l'onglet s'appelle « Succès », l'en-tête de page « 🎖️ Achievements » et le sous-titre « Succès et Bonus Points. » ; tuile « Bonus Points ». Les onglets du Classement mélangent anglais et français (« Rebirths », « Nombre », « Clics/Tap ») alors que le jeu dit « Renaissances ». `ui-amorcage-v1.js:649` mappe aussi le système sur `achievements`.
Confiance : certain. Cosmétique.

**CHR-15 — Cosmétique — `ui-chroniques-v1.js:709`**
Description : texte des points « pour chaque statistique » : la statistique `clics` est exclue du total Global (`idle-runtime-joueurs.js:355-360`) alors que l'onglet Clics/Tap est présenté comme les autres.

**CHR-16 — Mineur — comportement — `album-cartes-v1.js:159-164`**
Description : le commentaire de la ligne 165 dit « Un petit numéro de page non cliquable est sous le livre (sans total, règle n°2) » pour le PC ; sur téléphone la barre `navHtml` affiche « Page x / **n** » (`numeroHtml`), un total de pages. Ce n'est pas le total du jeu (n suit les cartes obtenues, plus les pages de garde qui trahissent « il y a des titans », décision documentée), mais le PC et le téléphone ne suivent pas la même règle.
Confiance : certain. À valider.

**CHR-17 — Mineur — traduction — `ui-chroniques-v1.js:651, 664-665`, `records-perso-v1.js:60`**
Description : absents du dictionnaire anglais (recherche exacte dans `traduction-anglais-dict-v1.json`) : « Aucun défi pour le moment. », « Personne n’a encore terminé ce défi. », « Le meilleur temps de chaque joueur pour terminer le défi, du plus court au plus long. » (une phrase voisine plus longue existe, pas celle-ci), et la ligne dynamique « Meilleur Nombre : … » du popup de record (la ligne « Combat de boss le plus long » existe, elle). Une autre chaîne, « Aucun défi disponible pour l’instant. », est présente mais n'est pas celle du code.
Confiance : probable (les chaînes dynamiques peuvent avoir une règle de préfixe dans le traducteur ; à confirmer avec le vrai traducteur).
Correctif : ajouter les entrées et un test qui parcourt les `title=`/chaînes littérales du module.

**CHR-18 — Cosmétique (commentaires périmés) — `album-titans-v1.js:3-9`, `:41-47`**
Description : l'en-tête dit « sans titan vaincu il n'y a AUCUNE page de titans » et que les dos sont visibles avant tout titan vaincu ; AGENTS.md (décision du 2026-11-03) dit l'inverse pour les dos, et `nbPagesAlbum` renvoie `Math.max(1,…)` dès qu'un titan est CONNU (même sans victoire). Le code suit AGENTS.md, pas le commentaire.

### Code mort

**CHR-06 — Mineur — code mort — certain — `ui-chroniques-v1.js:24-179, 483-489`, `ui-menus-v1.js:1587-1610, 1685-1686, 1705-1706`**
Description : `rendreProfilIdleV26_`, `dateIdleV25_`, `dureeProfilIdleV25_` ne servent qu'à `pagePersonnageIdleV28_` ; `case 'personnage'` n'a aucun bouton (aucun menu d'id `personnage` dans `ui-navigation-v1.js`). `pageCollectionIdleV22_` n'est appelé que par `case 'setsZones'`, et `ui-navigation-v1.js:66` : `if(id==='setsZones')return false;`. Aucun `onclick` ni pont `window.__` ne les atteint (recherche dans public/, src/, tests/).
Preuve de test périmé : `tests/idle-temps-de-jeu-profil-v1.test.mjs:16` vérifie du HTML de ce code.
Confiance : certain pour setsZones ; « probable » pour `personnage` (un appel dynamique par identifiant mémorisé n'est pas exclu, un ancien menu mémorisé est ramené sur `chroniques` seulement pour bestiaire/classement/succes, `ui-menus-v1.js:335`).
Correctif : supprimer ou archiver (le bouton « Zone dangereuse » de la page Personnage mérite une vérification avant suppression).

**CHR-07 — Mineur — code mort — certain — `ui-chroniques-v1.js:187-219`**
Description : `CLE_SUCCES_VUS_V1`, `succesVusIdleV1_`, `memoriserSuccesVusIdleV1_`, `idleSuccesNouveauxV1`, `succesNonVusIdleV1_` n'ont aucun appelant ; le test `idle-succes-point-rouge-v1.test.mjs:12` vérifie justement qu'il n'est plus appelé ; `window.__SOREAL_IDLE_SUCCES_NOUVEAUX_V1__` (`ui-amorcage-v1.js:813`) n'est plus qu'un stub qui renvoie `[]` et personne ne le lit. La clé `soreal_idle_succes_vus_v1` n'est donc plus jamais écrite (mais reste dans le jeu d'essai de `idle-prefs-compte-client-v1`).
Correctif : supprimer les cinq éléments et le stub.

**CHR-19 — Mineur — code mort — certain — `ui-chroniques-v1.js:334-419`**
Description : dans `rendreCollectionCreaturesIdleV1_`, la condition `albumIdle&&entrees.every(numero>0)` est toujours vraie (module `album-cartes-v1.js` chargé avant, `bossEntrees` = `source==='boss'` donc `numero>0`) : la grille de repli `soreal-idle-bestiary-grid-v110` (cartes `boss-card`, images R2, bouton « 🔊 Lire cette chronique », `attrLectureBossIdleV1_`) est inatteignable. Le sous-bloc final (créatures d'Aventure, `urlMobR2IdleV1_`) l'est doublement, depuis que l'onglet Aventure n'existe plus (2026-09-25, commentaire ligne 453).
Confiance : certain pour la branche créatures, probable pour la grille de boss (repli si le module de l'album ne charge pas).

**CHR-08 — Mineur — code mort + perf — probable — `idle-runtime-collection.js:1470-1560`**
Description : le moteur génère, pour chaque zone et chaque mob, des entrées `source:'aventure'` (avec noms réels, PV, attaque, `typeMob`…) et les envoie dans `bestiaire.entrees` (filtre `decouvert` seulement). Tous les consommateurs clients filtrent `source==='boss'` (`ui-chroniques-v1.js:445`, `ui-combat-2-v1.js:1103`, `lecteur-chroniques-v1.js:29`, `ui-amorcage-v1.js:1777`, `borne-led-v1.js:2297`, `carte-boss-magic-v1.js:112`). `bestiaire.entrees` est un chemin de tableaux allégés (`IDLE_TABLEAUX_CHEMINS_V1`) : le coût de construction et de transport est payé à chaque état.
Confiance : certain côté client, probable côté coût (non mesuré).
Correctif : ne plus construire les entrées d'Aventure (garder les compteurs d'encontres), ou les rendre à la demande.

**CHR-20 — Mineur — code mort — `album-cartes-v1.js:27-31, 390-398, 478, 568`**
Description : `etroit()` retourne `false` en dur (« gardés inertes », commentaire 31) ; de ce fait `demi()` est toujours faux, `glisser`, `glisserVers`, `demiCible`, les branches `if(etroit()&&…)`, la classe `.alb-rogne` et la variable `--alb-dx` ne s'exécutent jamais. `placer` et `peutPanner` restent utiles pour le zoom sur PC.
Confiance : certain. Décision documentée (inerte volontaire), donc seulement du poids à retirer.

**CHR-21 — Cosmétique — code mort probable — `album-titans-v1.js:56, 71-73, 372`, `page-chroniques-v1.js:54, 55, 49`**
Description : exports `nbPages`, `page`, `PAR_PAGE` de `window.__SOREAL_IDLE_ALBUM_TITANS_V1__` sans appelant dans `public/` (l'album utilise `nbPagesAlbum`, `pageHtml`) ; icônes SVG `jouer`, `med1`, `enclume` de `ICONES` jamais demandées (`icone('jouer')`, etc. : aucune occurrence). Probable : les tests pourraient s'en servir.

**CHR-22 — Mineur — code mort — certain — `idle-runtime-joueurs.js:417-425`, `idle-runtime-admin.js:373-394`, `idle-local-sync-v1.js:336`**
Description : la catégorie de classement « Combat le plus long » a été retirée du client (onglets : `ui-chroniques-v1.js:552-561`), mais le serveur continue de renvoyer `valeurs.combatLongGagne` (aucun lecteur dans `public/`, `src/`), de garder la table `idle_records_retires` et l'opération admin `retirerRecordCombatLongAdminSorealIdle` (appelée par `credit-exp-admin-v1.js:131`). `valeurs.combatLong` ne sert plus qu'au popup « Record personnel » de `records-perso-v1.js:57`.
Correctif : retirer `combatLongGagne` ; décider si le record popup « combat le plus long » doit survivre à la suppression du classement correspondant (les chiffres « forcément faux » qui ont motivé le retrait, Norman 2026-10-21, restent affichables par ce popup).

**CHR-23 — Cosmétique — duplication — `page-chroniques-v1.js:22-34` et `ui-inventaire-v1.js:608-616`**
Description : le calcul `specialsAll`/`power`/`toughness` d'une fiche de pièce est recopié à deux endroits ; trois tables de libellés de statistiques de classement (`ui-chroniques-v1.js:552`, `records-perso-v1.js:25`, serveur `idle-runtime-joueurs.js:344`) à tenir synchrones à la main (ajout d'une statistique = trois endroits).

### Cas vérifiés sans défaut

- Succès : 153 succès, 5 825 BP, 18 secrets, tous suivis (script Node sur `idle-achievements-v1.js`) ; barèmes et paliers de médailles cohérents (`palierDe`, légende `profile-v1.js:151-155`) ; masquage nom/seuil fait côté serveur (`achievementsSnapshotV1`) ; le numéro d'un boss masqué n'apparaît pas dans l'interface (`???`).
- Album : annonce des nouvelles cartes, rangement, saut de pages, retour de carte : aucune dépendance réseau ; les données lues sont dans l'état local.
- Puzzle de la page 0 : `floor(cartes*9/301)` donne 1 carte à 34 boss vaincus, 2 à 67, conforme au commentaire.
- Cinématiques : `watchCinematic` accepte seulement `intro` (`idle-ngu-actions.js:39`), cohérent avec l'unique carte du client.
- Aucune minuterie périodique (`setInterval`) dans `page-chroniques-v1.js`, `ui-chroniques-v1.js`, `album-cartes-v1.js` ; les `setTimeout` sont ponctuels (annonces, animations).

---

## (d) Décisions documentées rencontrées (non signalées comme bugs)

- Classement public pour tous (`classementDebloqueSorealIdle_`, « Classement public pour tous les joueurs ayant accès ») : voir CHR-02, seule la conséquence sur les onglets verrouillés est signalée.
- Exceptions anti-spoil de Norman : page des succès (2026-10-10, avec « 🔒 Tue le boss N pour voir les infos » et total « x / y »), bouton Titans.
- « Boss ??? » dans le Classement (Norman 2026-10-11 puis 2026-10-13).
- Joueur caché du classement (Norman 2026-09-27), Clics/Tap hors du Global (2026-09-27).
- Onglet Défis conditionné à un défi vu (Norman 2026-10-27), masqué côté serveur (`challengeClassementVuesV1`).
- Album : dos de titans uniquement derrière une carte existante, page de garde, pages de garde supplémentaires pour la parité (Norman 2026-11-01 à 2026-11-03) ; `etroit()` inerte volontaire (2026-10-30) ; tour de page à plat sur téléphone (2026-11-09).
- Sets : bonus du set en évidence, objet terminé = nom + ✓ seulement (Norman 2026-09-26, 2026-11-03).
- Boss secrets des trophées : valeurs SOREAL « choisies ici » (`idle-achievements-v1.js:120-125`), déjà dans le registre des constantes (à confirmer : le test `idle-constantes-soreal-registre-v1` ne cible que `src/*.js` : le commentaire des lignes 121-125 n'emploie pas la formule exacte « choix SOREAL » ; à vérifier qu'une entrée du registre existe).
- Succès : écart du wiki sur 5 825/5 815 corrigé selon le jeu (2026-11-16).

---

## (e) Idées de tests de garde à ajouter

1. **Classement sans boucle** : faux `google.script.run` qui échoue toujours ; rendre `pageClassementIdleV1_` 20 fois de suite ; exiger au plus 1 appel dans les 30 s simulées (CHR-01).
2. **Histoires hors ligne** : faux `__SOREAL_IDLE_CALL_V1__` qui rejette ; 10 appels de `considerer_` ; exiger au plus 1 requête par fenêtre de temporisation (CHR-03).
3. **Aucune fuite de nom dans les succès masqués** : le JSON `achievements.list` d'un joueur neuf ne contient aucune chaîne parmi `secretNgu`, `secretBeast`, `secretYgg`, `secretBeards`, `Walderp`, `boss_` ; ou test qui impose que `id` soit opaque quand `voirApresBoss>0` (CHR-05).
4. **Classement et joueur neuf** : sur un état sans Rebirth ni Succès, la liste d'onglets du Classement ne contient pas « Rebirths », « Nombre », « Succès » (ou le test écrit la décision de Norman) (CHR-02).
5. **Réponse serveur de classement** : `valeurs.boss` d'un joueur plus avancé que le spectateur est masqué DANS LA RÉPONSE, pas seulement à l'affichage (CHR-04).
6. **Code mort** : test qui échoue si une fonction définie dans `ui-chroniques-v1.js` n'est ni exportée dans `REG`, ni appelée dans le module, ni citée dans un `onclick` (aurait attrapé CHR-06, CHR-07).
7. **Entrées de bestiaire** : la réponse d'un état de test ne contient aucune entrée `source:'aventure'` (ou le test dit qui la consomme) (CHR-08).
8. **Cohérence « boss débloqué »** : un seul prédicat (`vaincu`) pour compteur, album, fiche et lecteur ; test sur un état avec un boss rencontré non vaincu (CHR-10).
9. **Traduction** : test qui extrait les littéraux français des modules de la liste « Chroniques » et exige leur présence dans le dictionnaire (ou une règle de préfixe) (CHR-17).
10. **Commentaires périmés** : test grep qui interdit « sans titan vaincu il n'y a AUCUNE page » dans `album-titans-v1.js` tant que `nbPagesAlbum` utilise `Math.max(1,…)` (CHR-18) ; ou simplement corriger le commentaire.
