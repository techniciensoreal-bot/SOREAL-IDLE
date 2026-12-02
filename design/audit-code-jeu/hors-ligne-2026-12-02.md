# Audit du hors ligne, volet butin et Or du farm d'Aventure (2026-12-02)

Demande de Norman : vérifier que tout ce qui doit compter hors ligne compte, que le % de butin suit la durée d'absence, le nombre d'ennemis rencontrés, la diversité, le taux de drop de chaque objet, l'Or, « absolument tout ».
Rien n'a été modifié dans le code. Les chiffres viennent de simulations rejouées avec le vrai moteur (scripts dans le dossier de travail de la session, non versionnés) et de la lecture du code.

Périmètre : le farm d'Aventure hors ligne (`advanceAdventureZoneAutoFarmOfflineV1`, `idle-adventure-combat.js`) est la seule partie qui tire du butin hors ligne. Les autres systèmes (énergie, magie, entraînement, NGU, barbes, hacks, Yggdrasil, ITOPOD, Titans, cartes, cuisine, roue…) restent régis par `design/audit-code-jeu/hors-ligne.md` (2026-11-16, tous les écarts E1 à E11 traités ou décidés) ; leurs tests passent (suite complète verte au 2026-12-02).

## Ce qui est conforme (vérifié)

- **Taux de drop de chaque objet** : le farm appelle `rollKill`, la MÊME fonction que le combat en ligne, avec le même multiplicateur de butin (`dropMultiplier` lu dans `idleNguBonuses`) et `dropMultiplierIncludesGear`. Chaque tirage hors ligne a donc exactement la probabilité d'un kill en ligne (objets d'ennemi nommé, boosts, spéciaux, anneau d'apathie, caca d'Icarus, Flubber, ingrédients de la GLOP, Marraine).
- **Or et EXP par kill** : mêmes plages (`ZONE_GOLD_RANGES_V1`), même multiplicateur d'Or, EXP de boss avec la même chance ; crédités ensuite par `crediterRecompensesAventure` (EXP x multiplicateur d'EXP, Or, AP, caca) comme après un kill en ligne.
- **Part de boss et choix de l'ennemi** : `z.bossChance` propre à la zone et tirage uniforme dans le bestiaire de la zone, identiques à `startZoneFight`.
- **Contexte** : `difficulty` et `difficultyPeaks` sont bien dans le contexte du moteur (`idle-runtime-progression.js:2519`), donc les zones Evil / Sadistic se farment.
- **Formules de combat** : dégâts joueur et ennemi identiques à l'écran (`degatsJoueurAdventureIdleV2_`, `degatsEnnemiAdventureIdleV2_`) avec le facteur aléatoire remplacé par sa moyenne ; délai de réapparition 4 s x (1 - réduction), cadence d'attaque 1 s (0,8 s avec le Red Liquid).
- **Filtre d'inventaire** : appliqué au lot après le farm (`idleInventoryProcessNewDropsV1`).

## Écarts trouvés

### H1 (le plus lourd) : le farm s'arrête dès que le sac est plein, Or et EXP compris

`while(...){ if(inventoryUsedAdventureV1(s)>=capaciteFarm)break; ...}` : sac plein = fin de TOUT le farm. En ligne, un sac plein ne stoppe rien : `add()` renvoie null (l'objet est perdu), les kills, l'Or et l'EXP continuent.
Pire : le filtre de butin (jeter, verser dans le Cube, transformer) n'est appliqué qu'APRÈS la boucle ; en ligne il passe après CHAQUE kill et libère la place. Hors ligne, des objets que ton filtre aurait jetés bouchent le sac.
Mesures (moteur réel, `synchroniserSorealIdle`) :
- partie de référence 1 (sac 116 / 108, déjà plein) : 6 combats, 6 victoires, **pour 30 minutes comme pour un an** ;
- partie de référence 2 (sac 106 / 108) : 72 combats, identiques de 30 minutes à un an ;
- sac neuf (24 places) : 24 objets atteints en 0,1 h, résultat identique à 24 h.
Conséquence : le butin, l'Or du farm, l'EXP de boss et les kills hors ligne ne dépendent PAS de la durée dès que le sac est presque plein. C'est le point qui répond à « le % de loot suit-il la durée » : non.

### H2 : plafond de 4 000 combats par absence

`cycles<4000` coupe la boucle. À pleine puissance (kills quasi instantanés) la boucle fait 900 kills par heure : 8 h devraient donner 7 200 kills, le moteur en donne 4 000 (mesuré : 4 h = 3 600, 8 h = 4 000, 24 h = 4 000). Perte de 44 % du butin, de l'Or et de l'EXP sur 8 h pour un joueur fort ; sans effet pour un joueur qui met plus de 7,2 s par kill.

### H3 : les ennemis rencontrés ne sont pas comptés (Collection, diversité)

`startZoneFight` incrémente `zone.encounters`, `zone.bossEncounters`, `zone.mobEncountersByIndex`, `zone.bossEncountersByIndex` (ce qui alimente la Collection / bestiaire, « rencontre(s) » et la découverte de chaque ennemi). Le farm n'appelle jamais ce code. Mesuré : après 900 kills hors ligne en Forêt, `encounters` reste à 1, `bossEncounters`, `mobEncountersByIndex` et `bossEncountersByIndex` restent vides. Un ennemi (ou un boss) jamais vu en ligne et tué hors ligne n'est pas découvert, et les compteurs par ennemi ne bougent pas, alors que le tirage est bien varié.

### H4 : effets de kill qui ne passent que par une action en ligne

Ce que l'action d'Aventure fait après un kill en ligne et que le farm n'a pas :
- compteur de kills de zone des MacGuffins (`macguffinAfterAdventureV1` compare les kills AVANT et APRÈS l'action, le farm a lieu avant son instantané : jamais compté) ;
- objets de Quêtes tirés sur un kill de zone (`idleQuestingOnZoneKillV1`) ;
- record d'Or d'un kill du run pour la Time Machine (`bestGoldThisRun`, `bestGoldMob`).
À décider avec Norman : le jeu d'origine n'a pas de farm hors ligne, donc la règle est celle de SOREAL ; le plus cohérent est de considérer qu'un kill hors ligne vaut un kill en ligne.

### H5 : durée d'un combat sous-estimée pour un joueur fort

En ligne, le premier coup du joueur part 1 intervalle après le début du combat (`ui-combat-2-v1.js:1447`) et chaque coup tombe à intervalle fixe : un kill en n coups dure n x 1 s. Hors ligne le temps est continu : PV / (dégâts par seconde), donc 0,1 s pour un kill en un coup. Un joueur qui tue en un coup fait 900 kills par heure hors ligne contre environ 720 en ligne (4 s de réapparition + 1 s) : jusqu'à 25 % de butin en trop avant le plafond H2, +0,5 coup en moyenne pour les autres. Correction simple : durée = ceil(PV / dégâts par coup) x intervalle.

### H6 : mineurs

- Pas de régénération du joueur pendant les 4 s de réapparition (`playerHp` ne bouge que pendant le combat) : un joueur juste à la limite meurt hors ligne alors qu'il survivrait en ligne.
- Types d'ennemis (poison, paralysie, explosion, ennemi rapide : `mobs-types-v1.js`) ignorés hors ligne : le risque de mort est sous-estimé.
- Seuil de 5 min : une absence de 4 min 59 s ne donne aucun farm (volontaire, évite le double comptage avec le combat en ligne, voir `idle-ngu-systemes.js:1534`).
- La boucle s'arrête à `used >= capacité` alors que `add()` réserve en plus les places de fusion (`mergeSlotsVides`) : quelques kills en fin de farm perdent leur butin sans que le farm s'arrête.
- 8 h maximum de farm (décision de Norman, 2026-09-29) : au-delà d'une absence de 8 h le butin ne grandit plus, par choix.

## Correctifs proposés (ordre de priorité)

1. **H1** : ne plus s'arrêter au sac plein ; continuer la boucle (kills, Or, EXP) et laisser `add()` perdre les objets comme en ligne ; appliquer le filtre de butin après chaque kill (fonction passée dans le contexte, car `idle-inventory-auto-v1.js` n'est pas importé par le combat). Test : même nombre de kills pour 30 minutes et 8 h seulement si le sac est vraiment plein de choses gardées, kills proportionnels à la durée sinon.
2. **H2** : remplacer le plafond de 4 000 par un plafond cohérent avec 8 h (ou formule fermée : kills = durée / durée moyenne d'un combat, butin tiré au prorata).
3. **H3** : incrémenter `encounters`, `bossEncounters`, `mobEncountersByIndex`, `bossEncountersByIndex` dans la boucle, comme `startZoneFight`.
4. **H5** : durée discrète (ceil) pour que 1 h hors ligne = 1 h de combat en ligne.
5. **H4** et **H6** : à décider.

Chaque correctif touche `cloudflare/src` : moteur local à reconstruire (`build-moteur-local.mjs`), pins, note du jour, test de non-régression (modèle : `idle-adventure-offline-farm-limits-v1`).
