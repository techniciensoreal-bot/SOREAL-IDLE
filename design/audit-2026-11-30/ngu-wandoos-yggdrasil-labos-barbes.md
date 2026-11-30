# Audit 2026-11-30 : NGU, Wandoos, Yggdrasil, Labos (Hacks, savants, souhaits), Barbes

Lecture seule. Périmètre : `ngu-labo-v1.js`, `labos-page-v1.js`, `labos-savants-v1.js`, `wandoos-retro-v1.js`, `yggdrasil-diggers-page-v1.js`, `yggdrasil-elfes-v1.js`, `yggdrasil-sons-v1.js`, `wishes-page-v1.js`, `meta-progression-v130.js`, `barre-allocation-v1.js`, `alloc-pop-v1.js` (tous dans `cloudflare/public/modules/`), plus le moteur (`cloudflare/src/idle-ngu-*.js`, `idle-wandoos-os-v1.js`, `idle-yggdrasil-extra-v1.js`, `idle-wishes-v1.js`, `idle-r3-names-v1.js`).

Niveaux de confiance : **certain** (lu dans le code, ou mesuré avec le vrai traducteur) / **probable** / **à vérifier** (à confirmer dans le navigateur ou par Norman). Les chiffres des tables (coûts, formules, caps) ont déjà été recoupés avec l'IL par `design/audit-code-jeu/*` ; je n'ai pas refait ce travail, j'ai relu les écarts E1 à E4 de `wandoos-ngu-beards-blood-ygg.md` : E1 (No NGU = somme Énergie + Magie, `idle-ngu-snapshot.js:1370`) et E2 (l'allocation suit le NGU au changement de palier, `idle-ngu-bonus.js:495-511`) sont corrigés dans le moteur. Je n'ai pas vérifié E3 et E4. J'ai relu dans l'IL `FruitController::tierThreshold` (3600 s moins min(60 x quirk 13, 180)), `usePoop` (option « poop seulement au tier max ») et `tierFactor` (ceil(n^1,5)) : cohérents avec la page Yggdrasil.

---

## (a) Résumé : les 10 constats les plus graves

1. **SRV-01 (Majeur, certain)** : tout ce qui dépense de l'or, des graines ou de l'EXP dans ce périmètre (Labos : améliorer / niveau / travail ; Yggdrasil : Tier +1, Activer, Manger, Récolter ; Hacks et Barbes : placer / retirer de la ressource ; Souhaits : placer, choisir) attend la réponse du Worker puis redessine toute la page. Aucune mise à jour optimiste, un seul envoi à la fois, délais de 60 ms entre les envois en file. Seuls NGU, Wandoos et les Augmentations ont un affichage immédiat.
2. **SRV-02 (Majeur, certain)** : un achat répété rapide (même charge) est ABANDONNÉ en silence tant que le premier est en vol (« doublon exact », 700 ms) ; et la file est plafonnée à 12 avec `shift()` qui perd le plus ancien. Pour des achats relatifs (`upgradeDigger`, `upgradeYggFruit`) c'est un clic perdu, sans message.
3. **LAB-01 (Majeur, certain)** : la page Labos est en grande partie NON TRADUITE en anglais (mesuré avec le vrai traducteur) : « Mettre au travail », « Ouvrir le labo », étages, potions, quatre messages de refus, et plusieurs phrases mi-traduites (« Upgrade le labo », « Tes labos consomment 5 of 10 produits per second »).
4. **BAR-01 (Majeur, certain)** : les pages Hacks et Barbes (page générique) affichent le bandeau « Progression permanente » avec Sang, Graines, Difficulté, quel que soit ce qui est débloqué (fuite anti-spoil : Magie du sang, Yggdrasil).
5. **NGU-01 (Majeur, certain)** : « Tout reprendre » sur les NGU envoie UN appel moteur par NGU (jusqu'à 9 ou 16), en série, sans lot ; chaque appel reconstruit tout le classeur dans le Worker. Les Augmentations et l'Entraînement avancé ont déjà un lot, pas les NGU. « Cap all » n'a aucun affichage immédiat.
6. **SRV-03 (Majeur, certain)** : sondage permanent : dans les 7 menus « vivants », une synchro complète + redessin de la page racine toutes les 400 à 700 ms (4 s divisé par 10, borné par le coût mesuré), sauf si un champ de saisie a le focus. C'est le limiteur d'un serveur, recyclé.
7. **BAR-02 (Mineur, probable)** : le bouton « Activer / Désactiver » de la page générique est un interrupteur général qui n'existe pas dans le jeu. Sur les Barbes il coupe toute progression ; sur les Hacks il ne fait rien (le moteur ne lit pas `active` pour les Hacks).
8. **WAN-01 (Mineur, certain)** : regex cassée `(d+)` à la place de `(\d+)` dans `messageCopieWandoosV1_` : le niveau requis n'est jamais affiché.
9. **WSH-01 (Mineur, à vérifier)** : « Tous les souhaits (229) » liste tous les souhaits accessibles à la difficulté, avec nom et effet, et un total. Le test `idle-wish-slots-page-render` fige cette valeur. À confronter à la règle n°2.
10. **YGG-01 (Mineur, certain)** : « Manger / récolter tous… » déclenche les usages avec `setTimeout` de 350 ms x rang (délai artificiel), et l'animation part AVANT la réponse du moteur (si refus, l'animation a eu lieu quand même).

---

## (b) Liste de couverture

Pages / sous-menus identifiés par lecture de `ui-menus-v1.js:1662-1700` et `soreal-idle-ui.js:1351` :

| Menu (id) | Page | Module | Sous-menus / onglets |
|---|---|---|---|
| `ngu` | « La nuit des tuyaux » | `ngu-labo-v1.js` | onglet Énergie / Magie ; boutons de palier Normal / Evil / Sadistic ; résumé des effets ; aide ; barre d'outils Input, Plafond, Idle, Cap all, Tout reprendre ; Cible et « Faire suivre » par ressource |
| `wandoos` | Poste rétro | `wandoos-retro-v1.js` | bureau, BIOS / allumage, installation, chargement, OS 98 / MEH / XL, clavier, Synchro, couleur d'écran, CAP |
| `yggdrasil` | Arbre-Monde | `yggdrasil-elfes-v1.js` (+ `yggdrasil-sons-v1.js`) | pages de 9 fruits (Page 1, 2, …), aide, « Manger / récolter tous », Auto-Activate, Poop, fiche « i » ; repli : `yggdrasil-diggers-page-v1.js:33` |
| `diggers` | Labos | `labos-page-v1.js` + `labos-savants-v1.js` | 5 étages (rez-de-chaussée, 1er, 2e, sous-sols, caves), 12 labos, niveau actif, « Au maximum », travail / repos, amélioration |
| `hacks` | Hacks | page générique (`meta-progression-v130.js:1164-1183`) | bandeau, pistes (16 hacks dont le hack final), barre d'allocation R3, info-bulles |
| `beards` | Barbes | page générique (même code) | pistes (barbes), emplacements actifs, barre d'allocation Énergie et Magie |
| `wishes` | Souhaits | `wishes-page-v1.js` | slots (jusqu'à 4), choix du souhait, allocations Énergie / Magie / R3, liste « Tous les souhaits » |
| (transverse) | Allocation commune | `barre-allocation-v1.js`, `alloc-pop-v1.js`, file `augmentations-page-v1.js:187-276` | Input, Plafond, Idle, total placé |

Notes : « Labos » = menu `diggers` (moteur : Diggers). Les « savants » ne sont que le dessin des labos (`labos-savants-v1.js`, aucune logique de jeu). Il n'existe pas de page Hacks ni de page Barbes dédiée : elles passent par `pageSystemeMetaIdleV130_`.

Hors périmètre mais touchés : transport (`ui-synchro-v1.js`), cadence (`moteur-local-v1.js:414`), boucle (`ui-boucle-v1.js:1863`).

---

## (c) Constats

### Famille 3 : « ça se joue comme sur un serveur »

#### SRV-01 : les dépenses (Labos, Yggdrasil, Hacks, Barbes, Souhaits) n'ont aucun affichage immédiat
- Sévérité : **Majeur** (priorité de Norman). Confiance : certain.
- Fichiers : `meta-progression-v130.js:96-129` (`actionMetaIdleV130_`), `:178-307` (`actionMetaNoyauIdleV130_`), `:285-289` (`rendreIdleEtat_` complet après la réponse) ; `barre-allocation-v1.js:62-65, 168-181, 184-190` ; `labos-page-v1.js:208-224` ; `yggdrasil-elfes-v1.js:878-879` ; `wishes-page-v1.js:72, 90-93`.
- Description : chaque clic fait `__actionMetaV47__` / `__actionMetaIdleV130__` → `appelerProgressionIdleCloudflareV1_` (`ui-synchro-v1.js:57`) → `__SOREAL_IDLE_CALL_V1__` → Worker (`agirProgressionSorealIdle` est bien dans `LOCALES`, `moteur-local-v1.js:12`). Les soldes (or, graines, énergie libre, « Placé ») ne bougent qu'APRÈS la réponse, puis `rendreIdleEtat_` redessine la page entière. Un seul appel à la fois (`idleMetaBusyV130`).
- Preuve de latence : le Worker traite un appel à la fois et une synchro coûte 105 à 210 ms sur un gros compte (commentaires `moteur-local-v1.js:416-417`, AGENTS.md « Performance du moteur »). Un clic arrivé pendant une synchro attend donc jusqu'à ~200 ms, puis son propre calcul (reconstruction complète du classeur), puis un rendu de page de 250 à 340 ms mesuré à x4 (même commentaire). L'ordre de grandeur est un quart de seconde à une demi-seconde avant le moindre changement visible, ce qui est exactement le ressenti « serveur ».
- Contre-exemples (bien faits) : NGU (`ngu-labo-v1.js:1056-1097` : état local modifié, `rendreLocal_()`, ancrage de la barre refait), Wandoos (`wandoos-retro-v1.js:851-883`), Augmentations (`augmentations-page-v1.js:187-219` : file, anti-rollback `appliquerAllocationsVoulues`).
- Détail par action :
  - Hacks / Barbes : `ajuster` (`barre-allocation-v1.js:168-181`) calcule la cible depuis l'état et l'envoie ; seule une mémoire de 3 s (`VISEE`) évite que deux clics rapprochés envoient la même valeur. Aucun changement de « Placé » ni de l'énergie libre avant la réponse. L'anti-rollback (`R.voulu`) ne couvre PAS ces actions (elles ne passent pas par `envoyerAllocRapideV1_`, `augmentations-page-v1.js:215`).
  - Labos : `setDiggerLevel`, `toggleDigger`, `upgradeDigger` ; l'or affiché (`labos-page-v1.js:164`) vient de `systemes.currencies.gold`, tenu à jour tick par tick par `ui-boucle-v1.js:402`, mais le bouton « grisé » (`lp-manque`) est calculé au dernier rendu.
  - Yggdrasil : `API.ameliorer`, `API.activer`, `lancerUsage_` : graines, énergie et fruits ne changent qu'à la réponse. Les sons partent au clic (bien), l'état non.
  - Souhaits : `allocateWishSlot`, `setWishSlot` (la liste déroulante `onchange` attend la réponse, puis la page est redessinée en HTML).
- Correctif suggéré : généraliser le modèle « Wandoos / NGU » : état local modifié tout de suite, envoi en différé de la dernière valeur voulue via `envoyerAllocRapideV1_` (clé par cible), anti-rollback `R.voulu` étendu à `allocate` (hacks, beards) et `allocateWishSlot`. Pour les achats (`upgradeDigger`, `upgradeYggFruit`) : débiter localement le coût déjà envoyé par le moteur (`v.nextCost`, `e.nextTierCost`) et corriger à la réponse.

#### SRV-02 : clics perdus en silence (doublon 700 ms, file de 12)
- Sévérité : **Majeur**. Confiance : certain.
- Fichier : `meta-progression-v130.js:117-127`.
- Description : si un appel est en vol, un clic dont la charge est identique à la dernière envoyée (moins de 700 ms) ou à la dernière en file est ignoré. C'est voulu pour le double clic sur une valeur absolue (« setDiggerLevel »), mais `upgradeDigger` et `upgradeYggFruit` sont des achats RELATIFS : deux clics rapides = un seul achat, sans message ni retour visuel (l'écran ne bouge qu'à la réponse). `if(idleMetaFileV1.length>12)idleMetaFileV1.shift()` supprime le plus ancien sans prévenir (cas : « Manger / récolter tous » avec plus de 12 fruits prêts, ou rafale sur plusieurs cibles).
- Preuve : lignes 121-124 (dédoublonnage), 124 (`shift`). La fenêtre de perte vaut la durée de vol (100 à 300 ms), donc un double clic naturel tombe dedans.
- Correctif : ne dédoublonner que les actions à valeur absolue (liste blanche : `allocate*`, `setDiggerLevel`, `setWishSlot`, `toggle*`) ; pour les achats, mettre tous les clics en file ; remplacer le `shift()` par un refus visible, ou fusionner.

#### SRV-03 : sondage périodique des menus vivants
- Sévérité : **Majeur** (coût et ressenti). Confiance : certain pour le mécanisme, à vérifier pour le coût réel.
- Fichiers : `ui-boucle-v1.js:1863-1866`, `ui-noyau-v1.js:381-388`, `moteur-local-v1.js:414-419`, `soreal-idle-ui.js:1351`.
- Description : `IDLE_MENUS_VIVANTS_V1={ngu,wandoos,yggdrasil,diggers,beards,wishes,hacks}` : pour ces menus, une synchro complète part tant qu'aucun champ n'a le focus, avec un limiteur de 4 s divisé par 10 en jeu local (minimum 150 ms, et `4 x emaSyncMs`, `3 x emaRenduMs`). Puis la page racine est redessinée à chaque réponse (`rafraichirMenuRacineIdleV28_`, sauf Wandoos). C'est la mécanique « le serveur nous donne l'état » : dans un jeu local, le client pourrait déduire l'état par la trajectoire déjà calculée (règle n°5) et ne synchroniser que sur événement.
- Effets de bord relevés : (1) `champSaisieActifIdleV1_()` suspend le rafraîchissement dès qu'on tape dans « Cible » ou « Input » : les chiffres se figent ; (2) les tests `idle-menus-vivants-v1` et `idle-menus-temps-reel-v1` figent encore la formule « 4 s ».
- Correctif : remplacer par un événement du moteur (niveau gagné, fin de croissance, fin de souhait) ou par un patch ciblé comme Time Machine ; sinon documenter que le chiffre « 4 s » est un maximum.

#### NGU-01 : « Tout reprendre » et « Cap all » (NGU)
- Sévérité : **Majeur**. Confiance : certain.
- Fichiers : `ngu-labo-v1.js:1102-1120` (`vider` : une charge `allocateNgu` par NGU), `:756-762` (`capTout`), `augmentations-page-v1.js:226-276` (`viderAllocRapideV1_` ne groupe que `allocateAdvancedTraining` et `allocateAugment`).
- Description : 9 NGU d'énergie (jusqu'à 16 avec la magie) = jusqu'à 16 appels moteur successifs ; chacun relit et réécrit le classeur. L'affichage est immédiat (état local), le moteur rattrape ensuite ; pendant ce temps, la ressource libre du moteur diffère de l'écran et toute synchro intercalée peut renvoyer un état intermédiaire (l'anti-rollback couvre `allocateNgu`, mais seulement tant que `R.voulu` n'est pas soldé). `capTout` n'a aucun affichage immédiat : « la page se met à jour avec sa réponse » (commentaire ligne 760), alors que la formule locale existe déjà dans `ajuster(..., 'cap')`.
- Correctif : une opération `allocateNgus` (lot, comme `allocateAugments`, `idle-ngu-actions.js:390`) ; pour `capTout`, rejouer localement `capAllNguV1` comme le fait `ajuster`.

#### NGU-02 : première énergie dans un NGU vide : durée inconnue jusqu'à la réponse
- Sévérité : Mineur. Confiance : certain.
- Fichier : `ngu-labo-v1.js:1081-1087` (« sans allocation avant, on attend la réponse du serveur pour la durée d'un niveau »).
- Description : la durée d'un niveau est proportionnelle à l'allocation, mais le client ne reçoit que `secondsPerLevel` (nul sans allocation). La première énergie d'un NGU affiche donc une barre sans durée jusqu'à la réponse.
- Correctif : envoyer la constante K par NGU (comme `secondsK` pour les Augmentations).

#### NGU-03 : `setNguTier`, `setNguTarget`, `setNguAdvance`
- Sévérité : Cosmétique. Confiance : certain.
- Fichier : `ngu-labo-v1.js:845` (palier via `__actionMetaV47__` : attend la réponse, et le moteur déplace les allocations, `idle-ngu-bonus.js:501-507`, sans que le client le rejoue), `:1121-1137` (cible et « suivre » envoyés via la file rapide mais hors `R.voulu` : pas protégés contre un état en retard).

#### SRV-04 : restes de vocabulaire serveur dans la chaîne de rendu
- Sévérité : Cosmétique. Confiance : certain.
- `ui-synchro-v1.js:28-50` (`idleServeurOccupeV60_`, `SOREAL_IDLE_OCCUPE`), `augmentations-page-v1.js:519-524` (`__SOREAL_IDLE_RTT_V1__`, « demi aller-retour »), textes de commentaires « attendre le serveur ». Utiles tant que le mode serveur de secours existe (`?local=0`), mais à marquer pour ne pas les confondre avec un vrai comportement.

#### SRV-05 : minuteries permanentes
- Sévérité : Cosmétique. Confiance : certain.
- `barre-allocation-v1.js:133` (`setInterval(majTotaux_,600)` tant que la page est chargée, il sort si l'onglet est caché mais tourne dans tous les menus), `yggdrasil-elfes-v1.js:864` (`setInterval(...,500)`, `majActiver_`). Inoffensif seul ; à regrouper dans la boucle de tick.

#### YGG-01 : « Manger / récolter tous » : délais artificiels et animation avant le résultat
- Sévérité : Mineur. Confiance : certain.
- Fichier : `yggdrasil-elfes-v1.js:892-905` (`setTimeout(... , i*350)`), `:866-872` (`animer_` avant `action_`).
- Description : jusqu'à N x 350 ms avant le dernier usage, et pendant ce temps le tableau « prêt » est périmé (les fruits sont ré-éligibles tant que la réponse n'est pas arrivée : `tout` relit `lire_(H_().getIdleEtat())` au clic mais lance les usages plus tard). L'animation (fruits qui rétrécissent, graines qui tombent) se joue même si le moteur refuse l'action.
- Correctif : envoyer un lot (`useYggFruits`) et animer sur la réponse, ou valider l'état local (fruit prêt, poop disponible) avant d'animer.

---

### Famille 1 : incohérences

#### LAB-01 : page Labos non traduite en anglais
- Sévérité : **Majeur**. Confiance : certain (traducteur réel chargé avec le dictionnaire, script dans le scratchpad).
- Fichiers : `labos-page-v1.js:20-34, 148-151, 197-201, 222-224, 234` ; `labos-savants-v1.js:36-60` ; `meta-progression-v130.js:142-150`.
- Mesures (langue « en », vrai traducteur) :
  - inchangés : « Mettre au travail », « Mettre au repos », « Ouvrir le labo », « pas encore ouvert », « Au maximum », « Maintenant : x2 chance de drop », « Le rez-de-chaussée », « Le premier étage », « Les sous-sols », « Les caves profondes », potions « Sérum rétro-pixel », « Philtre de vigueur », « Fiole d'éclair », et les quatre refus « Pas assez d'or par seconde pour faire travailler ce labo… », « Toutes tes places de labo sont prises… », « Choisis d'abord un niveau… », « Pas assez d'or pour ce labo. » ;
  - mi-traduits : « Upgrade le labo », « Il améliorera : vitesse des NGU of energy », « Tes labos consomment 5 of 10 produits per second. », « Bonus de tous leurs niveaux : +3 % of each effet. », « 2 labos au travail of 3 places. », « Lab de Wandoos », « Lab des NGU of magic ».
- Correctif : ajouter les morceaux au dictionnaire (`traduction-anglais-dict-v1.json`) puis monter le `?v=` ; vérifier avec le script ; ajouter un test qui traduit les gabarits de `labos-page-v1.js` et refuse tout résultat contenant des mots français (comme `idle-audit-traduction-v1`, qui ne couvre pas cette page).

#### LAB-02 : messages de refus des labos et du sac non traduits
- Sévérité : Mineur. Confiance : certain. Voir LAB-01 (quatre messages, `meta-progression-v130.js:145-148`) ; en plus « Ton sac est plein : fais de la place… » (`:134`) et « Cet objet est déjà à la garderie. » (`:137`) restent en français (mesuré).

#### BAR-01 : fuite anti-spoil dans le bandeau de la page générique (Hacks, Barbes)
- Sévérité : **Majeur** (règle n°2). Confiance : certain pour le code, à vérifier en jeu avec un compte sans Yggdrasil ni Sang.
- Fichier : `meta-progression-v130.js:979-1001` (`bandeauMetaIdleV130_`), appelé en `:1177` pour tout système sans page propre (donc Hacks et Barbes).
- Description : « EXP · PP · QP · Or · Sang · Graines », puis « Difficulté : … », toujours affichés. « Sang » nomme la Magie du sang, « Graines » Yggdrasil, « QP » le Questing, « Difficulté » le système de difficulté. Aucun test ne couvre ce bandeau (`grep` : seul un test Money Pit mentionne « Progression permanente »).
- Correctif : retirer le bandeau des pages Hacks et Barbes, ou le filtrer par système découvert ; test anti-spoil dédié.

#### BAR-02 : interrupteur général « Activer / Désactiver » inventé
- Sévérité : Mineur. Confiance : probable.
- Fichiers : `meta-progression-v130.js:951-956` (bouton), `idle-ngu-actions.js:440-446` (`toggle`), `idle-ngu-pistes.js:40, 304` (Barbes : `s.active` conditionne tout), `:777-790` (Hacks : aucune lecture de `active`).
- Description : le jeu n'a pas d'interrupteur par système (seulement les barbes actives, 7 emplacements). Sur Barbes, `selectTrack` recalcule déjà `s.active = list.length>0` (`idle-ngu-snapshot.js:649`) ; le bouton permet donc d'arrêter toutes les barbes d'un coup sans décocher chaque emplacement, état qui ne correspond plus à la liste. Sur Hacks le bouton est sans effet et le libellé (« Désactiver ») laisse croire que les Hacks s'arrêtent alors qu'ils progressent.
- Correctif : retirer le bouton de la page générique pour Hacks et Barbes ; au besoin, ne garder le toggle que pour ce qui a une vraie page.

#### BAR-03 : la page générique montre des notions de barbe aux Hacks
- Sévérité : Cosmétique. Confiance : certain.
- `meta-progression-v130.js:941-945` : « Niveau x · temporaire y · permanent z » affiché aussi pour les Hacks (qui n'ont ni temporaire ni permanent) ; `:850` « Actives : a / b » est réservé aux barbes (correct). La description `s.desc` vient du serveur et n'est pas traduite par ce module.

#### WAN-01 : regex `(d+)` au lieu de `(\d+)`
- Sévérité : Mineur. Confiance : certain.
- Fichier : `meta-progression-v130.js:154` : `/^NIVEAU_COPIE_INSUFFISANT(?::(d+))?/` ne capture jamais de chiffres. Le moteur envoie bien `NIVEAU_COPIE_INSUFFISANT:<n>` (`idle-wandoos-os-v1.js:92`) et le message prévu (« il faut qu'elle soit au niveau n ou plus ») n'apparaît donc jamais. Probablement le piège d'outillage « antislash perdu » de l'AGENTS.
- Correctif : `(\d+)` + test sur le message (le test `idle-titan-arrivee-depart-v1` ne vérifie que la présence de la chaîne « Pas assez de niveaux »).

#### WSH-01 : « Tous les souhaits (N) » et message de difficulté
- Sévérité : Mineur. Confiance : à vérifier (décision de Norman ?).
- Fichiers : `wishes-page-v1.js:33, 106-116`, `idle-ngu-snapshot.js:516` (liste filtrée par difficulté et par système découvert, pas par « découvert »), test `idle-wish-slots-page-render.test.mjs:86` (« Tous les souhaits (229) »).
- Description : la règle n°2 interdit les totaux et veut des listes « uniquement découvertes ». Ici, tous les souhaits accessibles à la difficulté sont listés avec nom et effet, avec leur nombre ; et « Aucun souhait n'est disponible à cette difficulté pour l'instant. » révèle que les souhaits dépendent de la difficulté. Aucune exception de l'AGENTS ne couvre cette page.
- Correctif : n'afficher que les souhaits déjà commencés ou en cours de slot, sans total ; sinon enregistrer une exception de Norman.

#### NGU-04 : noms de NGU qui trahissent des systèmes
- Sévérité : Mineur. Confiance : à vérifier.
- Fichiers : `idle-ngu-catalog-v1.js:28-36`, `ngu-labo-v1.js:808-813` (le commentaire ne protège que les effets de magie).
- Description : les neuf NGU d'énergie portent « Augments », « Wandoos », « Magic NGU », « PP » (et le résumé « Effets de tous tes NGU » montre Wandoos, Augments, PP, Respawn). Avant que Wandoos, les Augments ou la magie soient découverts, ces noms sont des spoils au sens de la règle n°2. À confirmer avec l'ordre de déblocage réel : NGU arrive peut-être après Wandoos et les Augments, mais « Magic NGU » vient sans doute avant la découverte de la magie.
- Correctif : ne lister que les NGU dont le système cible est découvert (comme le fait déjà `labos-page-v1.js:166, 34`) ; test d'anti-spoil.

#### YGG-02 : 3 cartes d'info sans traduction exacte
- Sévérité : Cosmétique. « Informations » (`aria-label` de la fiche du fruit, `yggdrasil-elfes-v1.js:654`) reste en français en anglais ; « Auto-Activate », « Poop », « Brown Heart » sont des noms propres du jeu.

#### DOC-01 : AGENTS.md et le code divergent sur les menus vivants
- Sévérité : Cosmétique. Confiance : certain.
- AGENTS.md (règle n°4) cite `daycare` dans `IDLE_MENUS_VIVANTS_V1` ; `soreal-idle-ui.js:1351` ne le contient pas (7 menus), et le test `idle-menus-vivants-v1` fige cette liste de 7. Le commentaire du test `idle-menus-temps-reel-v1.test.mjs:9` cite pourtant « Garderie ». Soit la garderie n'est pas vivante (alors corriger la doc), soit elle manque.

---

### Famille 2 : code mort

Moteur : le balayage des exports des 13 fichiers `idle-ngu-*`, `idle-wandoos-os`, `idle-yggdrasil-extra`, `idle-wishes`, `idle-r3-names` ne montre aucune fonction exportée sans appelant : seuls 16 exports (surtout des constantes d'`idle-yggdrasil-extra-v1.js`) ne sont utilisés qu'en interne, donc exportés pour rien (cosmétique). Le code mort est donc côté client et contrats.

#### MORT-01 : opérations moteur sans appelant client
- `buyDigger` (`idle-ngu-actions.js:551`, alias d'`upgradeDigger`) : seul appelant `meta-progression-v130.js:967`, dans une branche jamais atteinte (voir MORT-02). Confiance : certain pour l'absence d'appelant réel (la page Labos appelle `upgradeDigger`, `labos-page-v1.js:224`).
- `allocateHack` (`idle-ngu-pistes.js:705`, ressource R3 d'un hack précis) : aucun appelant dans `public/` (seuls les tests, `idle-hacks-r3-par-hack-v1.test.mjs`). La page ne propose que l'allocation totale (`allocate` + `hacks` + `r3`). Confiance : certain pour `public/`, à vérifier pour `desktop/` et l'APK.
- Contrats « ancien contrat » des souhaits : `allocate` + `system:'wishes'` et `selectTrack` + `system:'wishes'` (`idle-ngu-actions.js:321-326`). Aucun appelant dans `public/modules` (`barre-allocation-v1.js:70-74` utilise `allocateWishSlot`). Confiance : probable.
- `action:'titan'` (`idle-ngu-actions.js:502`) : seul appelant `meta-progression-v130.js:970`, branche morte ; le combat de titan passe par `adventure/...` (`titans-v1.js:431, 483`). Confiance : probable.

#### MORT-02 : branches mortes de la page générique
- `meta-progression-v130.js:926-974` (`rendreSystemeMetaIdleV130_`) : depuis que chaque système a sa page (`:1137-1162`), seuls Hacks et Barbes passent ici. Branches inatteignables : `collecte` (yggdrasil, dailySpin, bloodMagic), `moneyPit`, `diggers` (`buyDigger`), `titans` (`action:'titan'`), `dailySpin`. Confiance : certain pour les routes `ui-menus-v1.js:1662-1700` ; à vérifier pour `titans` (repli `:1682`).
- `meta-progression-v130.js:627-660` (`ajusterAllocationMetaIdleV130_`, clamp 100 : « ±10 % » remplacé le 2026-10-09), avec `window.__ajusterAllocationMetaIdleV130__` et `__toggleSystemeMetaIdleV130__` : seul `idle-wandoos-retro-v1.test.mjs` et `idle-inventory-auto-no-full-render-v1.test.mjs` les citent. Confiance : probable (aucun appelant dans `public/`).
- `yggdrasil-diggers-page-v1.js:33-88` (`pageYggdrasilIdleV47_`), `:22-31` (`__basculerPoopYggIdleV1__`, `__utiliserFruitYggIdleV1__`) : repli de la page Yggdrasil quand `__SOREAL_IDLE_YGG_V1__` manque (`meta-progression-v130.js:1145-1146`). `yggdrasil-elfes-v1.js` est toujours chargé : repli jamais vu. Confiance : probable. Contient aussi `window.__acheterAutoYggIdleV1__` (utilisé par la vraie page, à conserver).
- `meta-progression-v130.js:761-774` (`__selectionnerPisteMetaIdleV131__`) est vivant (pistes Hacks et Barbes) ; `rendreAllocationsSystemeMetaIdleV130_` aussi.

#### MORT-03 : divers
- `alloc-pop-v1.js:101-107` : ne réagit qu'aux cadres `.soreal-idle-bt-allocation-v120`, `[data-idle-alloc-pop-v1]` et boutons de Basic Training / Time Machine / Blood ; aucun menu de ce périmètre n'en porte (NGU, Wandoos, Hacks, Barbes, Souhaits, Labos, Yggdrasil). Module sans effet ici (il sert d'autres pages). `valeur()` lit le DOM formaté (`parseInt` de « 1,2K » = 12) : sans conséquence, c'est cosmétique.
- `yggdrasil-sons-v1.js` : tous les sons déclarés servent (activer, ameliorer, manger, recolter, poop, tout, interrupteur, onglet, aide, pret, herses, portes, construire).
- Clés `localStorage` de ce périmètre : `soreal_idle_ygg_modes_v1:<nom>` et `soreal_idle_ygg_solomax_v1` (`yggdrasil-elfes-v1.js:37-38`), lues et écrites, liées au compte par `prefs-compte-v1.js` ; pas d'orphelin trouvé.

---

## (d) Décisions documentées rencontrées (non signalées comme bugs)

- Exceptions anti-spoil de Norman : succès, bouton Titans, roue, emplacement vide des Augmentations, prochaine augmentation verrouillée (aucune ne concerne ce périmètre).
- « Max » des barres génériques demande le plafond de la ressource et le moteur borne (`barre-allocation-v1.js:178`, Norman, retour sur le reliquat de R3 des Hacks).
- Cap NGU : formule exacte du jeu (`AllNGUController::cap`, `ngu-labo-v1.js:1064-1076`, lu le 2026-11-17).
- Wandoos : copie exacte de `wandoosAvancerTicksV1`, barre pleine et fixe à 50 niveaux/s, petit recul tenu 2,5 s (`wandoos-retro-v1.js:710-776`, Norman 2026-10-25, 2026-11-04).
- Yggdrasil : un fruit encore verrouillé n'apparaît pas, compteur « prêts / fruits portés » (Norman 2026-11-04), animation Manger / Récolter (Norman 2026-10-29), mémoire Manger / Récolter par fruit (2026-10-16).
- Labos : un labo dont le nom révèle un système n'apparaît qu'une fois ce système débloqué (Norman 2026-11-09) ; bouton « Au maximum » toujours cliquable (2026-11-09) ; bouton « + » grisé quand on n'a pas acheté le niveau (2026-11-14) ; or manquant : bouton grisé mais cliquable (le moteur tranche).
- Hacks : tous les hacks avec de la R3 avancent (jeu : `updateAllHacks`) ; le + / − de la barre agit sur la piste active.
- Souhaits : slots verrouillés invisibles, ressources non débloquées invisibles.
- Écarts SOREAL volontaires listés dans l'AGENTS (ITOPOD et Aventure en parallèle, « Appliquer » repositionne, PP de l'ITOPOD x0,6) : hors périmètre.
- Moteur local : cadence de synchro divisée par 10 (`moteur-local-v1.js:413`, Norman 2026-10-19).

---

## (e) Idées de tests de garde

1. **Réactivité des achats** : test sur un faux Worker lent (200 ms) qui vérifie, pour `upgradeDigger`, `upgradeYggFruit`, `allocate` (hacks, beards), `allocateWishSlot`, que l'état affiché (or, graines, « Placé ») change dans la même tâche que le clic (avant toute réponse).
2. **Clics en rafale** : deux `upgradeDigger` identiques envoyés à 50 ms d'intervalle doivent produire deux appels moteur ; 20 clics sur 15 cibles ne perdent rien (ni `shift()`).
3. **Lot NGU** : « Tout reprendre » sur 9 NGU doit produire un seul appel moteur (`allocateNgus`), et « Cap all » doit modifier l'écran avant la réponse.
4. **Traduction anglaise des pages** : charger le vrai traducteur et le dictionnaire, générer les chaînes de `labos-page-v1.js`, `meta-progression-v130.js` (refus, bandeau) et `wishes-page-v1.js`, refuser toute sortie qui contient encore un mot-outil français (méthode de `idle-audit-traduction-v1`, mais sur les gabarits de rendu et pas seulement sur le dictionnaire).
5. **Anti-spoil des pages génériques** : un compte avec Hacks et Barbes mais sans Yggdrasil ni Magie du sang ne doit voir ni « Sang » ni « Graines » ni « Difficulté » dans la page ; un compte sans Wandoos ni Augments ni magie ne doit voir ni leurs NGU ni leurs effets.
6. **Souhaits** : refuser `Tous les souhaits (` et tout total dans `wishes-page-v1.js` (ou inscrire l'exception de Norman dans l'AGENTS et dans le test).
7. **Regex** : test de `messageCopieWandoosV1_('NIVEAU_COPIE_INSUFFISANT:3')` qui exige le chiffre 3 dans le message.
8. **Interrupteur général** : la page Hacks ne doit pas contenir « Désactiver » ni « Activer » (ou, si conservé, le moteur doit tester `active` pour les Hacks).
9. **Code mort** : test qui échoue si une opération de `idle-ngu-actions.js` n'a aucun site d'appel client et n'est pas dans une liste d'opérations « admin / test » ; en particulier `buyDigger`, `allocateHack`, `allocate` + `wishes`.
10. **Menus vivants** : test qui compare la liste `IDLE_MENUS_VIVANTS_V1` à celle de l'AGENTS (garderie) et vérifie que chaque menu vivant n'est plus sondé quand l'onglet est caché.

---

## Annexe : commandes et vérifications faites

- Script de traduction : `scratchpad/trad2.mjs` (charge `traduction-anglais-v1.js` avec `traduction-anglais-dict-v1.json` dans un contexte `vm`, comme `idle-traduction-anglais-v1.test.mjs`).
- Balayage des exports du moteur : `scratchpad/exports.mjs` (comptage des références sur tout le dépôt, hors Worker construit).
- IL relu : `FruitController::tierThreshold`, `timeToNextTier`, `usePoop`, `tierFactor` (cache `ilcache.json`).
- Je n'ai lancé aucun serveur, aucun test de la suite et n'ai pas ouvert le jeu : tous les constats « à vérifier » le sont pour cette raison.
