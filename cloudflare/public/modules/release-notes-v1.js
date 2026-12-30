/*
 * Notes de mise à jour de SOREAL IDLE (Norman, 2026-09-25 ; refonte 2026-10-02 ; regroupées par menu 2026-10-11).
 *
 * UNE entrée PAR JOUR, qui reprend tout ce qui a été fait ce jour-là. Numérotation : le premier jour (2026-09-23) vaut 1.0, puis +0.1 par jour
 * (1.1, 1.2, … 1.9, 2.0…). La plus récente est EN TÊTE de `versions`.
 *
 * FORMAT (Norman, 2026-10-11) : les lignes de chaque version sont REGROUPÉES PAR MENU. Chaque version porte `groupes:[{menu, titre, points:[…]}]` :
 *  - `menu` = un id de IDLE_MENUS_V1 (soreal-idle-ui.js : entrainement, combat, aventure, tower, sang…) ou le mot spécial 'general' (interface, en-tête, barres
 *    du haut, voix, sécurité, traductions, performances, « En direct »…) ; inventaire, coffre, équipement, objets, boosts, cube et journal d’aventure vont dans 'aventure' ;
 *  - `titre` = le nom français du menu tel qu’affiché dans le jeu ;
 *  - ordre des groupes : 'general' d’abord, puis les menus dans l’ordre de IDLE_MENUS_V1 ; dans un groupe, le plus récent en haut ; une ligne qui parle de
 *    plusieurs menus est coupée en une ligne par menu.
 * ANTI-SPOIL (AGENTS.md règle n°2) : le moteur n’affiche un groupe que si le joueur possède déjà ce menu (le `titre` peut donc porter le nom du menu), mais les
 * LIGNES restent neutres : jamais le nom d’un système encore verrouillé ni un total caché.
 *
 * RÈGLE (Norman, 2026-10-21 : « n’oublie pas le patch note, je ne veux plus avoir à te le rappeler ; dès qu’on modifie, nouveau patch note du jour ») : DÈS QU’UN JOUR COMPORTE UNE MODIFICATION visible par les joueurs, ajouter (ou compléter) l’entrée du jour
 * et mettre `courante` à jour, SANS attendre qu’on le demande ; la veille est résumée à son état final. Texte destiné aux joueurs : AUCUN spoil (ne jamais nommer un
 * système encore verrouillé ni un total caché).
 */
(function(){
  'use strict';
  window.__SOREAL_IDLE_RELEASE_NOTES_V1__={
    courante:'10.1',
    /* Hommage (Norman, 2026-10-08) : une ligne en bas de CHAQUE note de mise à jour, à conserver dans toutes les versions à venir. */
    hommage:'🐾 En hommage à Grizboule',
    versions:[
      {
        version:'10.1',
        nom:'Repères de couleur',
        date:'2026-12-30',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Une application restée sur une ancienne version ne peut plus remplacer ta partie par une version appauvrie : elle demande sa mise à jour.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Un tuyau où tu as placé une ressource se repère d’un coup d’œil : cadre vert pour l’énergie, bleu pour la magie.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Les fruits sont de nouveau bien placés sur leurs arbres.',
            'Quand tu manges ou récoltes, tous les fruits partent d’un coup, puis les arbres jouent leur scène l’un après l’autre, l’arbre en cours au milieu de l’écran.',
            'Touche ou fais défiler l’écran pour qu’il arrête de suivre les arbres.',
            'Le fruit ne vient plus en grand à l’écran.'
          ]}
        ]
      },
      {
        version:'10.0',
        nom:'Petites retouches',
        date:'2026-12-29',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Badavatar : sur les applications Windows et Android hors ligne, les images qui manquaient dans le choix des éléments sont de retour.',
            'Sur Android hors ligne, une ancienne partie du téléphone ne remplace plus ce que tu as fait ensuite ailleurs.',
            'Quand plusieurs portes s’ouvrent, elles le font à tour de rôle : plus de ralentissement.',
            'Sur Android hors ligne, charger la partie du compte reprend aussi tes filtres et tes réglages.',
            'Sur téléphone, toutes les attaques tiennent à l’écran pendant les grands combats.',
            'Sur Android hors ligne, le téléchargement d’une mise à jour se voit et reprend là où il s’était arrêté.',
            'Sur Android hors ligne, un bouton des Réglages cherche une mise à jour.',
            'La protection des comptes a été renforcée.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
             'Avant de placer une pièce dans une tenue, tu vois ses statistiques.',
             'Un champ de recherche filtre les pièces avec un mot.',
             'En modifiant une tenue enregistrée, tu vois la copie de tes cases et tu y places les pièces une par une.',
             'Activer une tenue ne change que les cases que tu as remplies : le reste de l’équipement ne bouge pas.'
           ]},
           {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'La nuit, ça ne sonne plus comme le jour.',
            'Chaque porte a maintenant sa propre animation d’ouverture.',
            'Les bords clairs d’une porte sont maintenant noirs.',
            'Les fruits pendent maintenant au bout de leur tige, qui reste fixe dans le feuillage.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'Un atout qui n’avait pas d’image en a maintenant une.'
          ]}
        ]
      },
      {
        version:'9.9',
        nom:'Sacrifices au bon moment',
        date:'2026-12-27',
        groupes:[
          {menu:'chroniques', titre:'Chroniques', points:[
            'Sur téléphone, sauter de 10 pages dans l’album des cartes est maintenant fluide.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Encore un sacrifice change entièrement de scène.',
            'Deux sacrifices ont une toute nouvelle scène.',
            'La barre d’avancement d’un des rituels est de retour sous sa scène.',
            'La scène d’un sacrifice ne se joue plus en continu : elle se déclenche seulement quand un niveau de ce rituel est accompli.',
            'Un des rituels n’a plus de bassine ni de poche à perfusion sous sa scène.'
          ]}
        ]
      },
      {
        version:'9.8',
        nom:'Retouches des labos',
        date:'2026-12-26',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Version Windows : le menu d’administration affiche maintenant la liste des joueurs.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Chaque sacrifice est maintenant une vraie scène animée, bien plus sanglante.',
            'Chaque rituel a son propre rideau : il s’ouvre quand tu places de la Magie et se ferme quand tu la retires.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Lhu présente l’Aventure aux débutants : équiper un objet, choisir une zone, puis fusionner deux pièces identiques, sans jamais empêcher de jouer.',
            'Une bulle de Lhu laissée longtemps à l’écran ne reste plus figée : la toucher la fait toujours avancer.',
            'Le Cube de l’infini a un cadre qui change de couleur et s’embellit à chaque évolution.',
            'Le Cube de l’infini a de nouvelles images pour certaines de ses évolutions.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Le tapis du labo d’aventure a de nouveaux motifs et des franges bien alignées.',
            'Un nouveau panneau décore l’un des labos.',
            'Les cheveux et les bonnets des savants ne clignotent plus.',
            'Le chat porte-bonheur lève maintenant sa patte vers l’avant.',
            'Le pan du turban retombe mieux sur l’épaule.',
            'Le savant passe derrière sa barre avant de la soulever.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Une fois le niveau maximum atteint, les copies ne sont plus consommées : un message le dit et la copie reste dans le sac.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Les décors de nuit des arbres sont plus nets : le grain du ciel a disparu.',
            'Manger trop de fruits d’un coup a désormais des conséquences…',
            'Chaque arbre a une nouvelle porte au thème de son fruit, et la couleur de sa carte s’accorde avec elle.',
            'Chaque arbre de l’Arbre-Monde a un nouveau décor dans le même style que ses fruits, avec une version de jour et une version de nuit qui suivent le lever et le coucher du soleil.',
            'Les fruits sont accrochés dans le feuillage de chaque arbre et sont un peu plus petits.',
            'Quand tu manges ou récoltes, tous les fruits mûrs tombent et un personnage propre à l’arbre vient les avaler ou ramasser les graines.',
            'Un petit « pop » signale un fruit qui vient de mûrir.',
            'Les fruits de l’Arbre-Monde sont redessinés et animés, directement sur leurs branches.'
          ]}
        ]
      },
      {
        version:'9.7',
        nom:'NGU plus léger',
        date:'2026-12-25',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Dans « En direct », chaque évènement n’est plus annoncé qu’une seule fois.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Les savants des labos sont maintenant dessinés en pixel art animé : chacun a sa pièce, sa silhouette et ses gestes.',
            'Un labo au repos est fermé : sa porte ou son rideau s’ouvre quand tu le mets au travail, et se referme quand il s’arrête.',
            'Les boutons des labos sont placés sous l’image et ne cachent plus la scène.',
            'Le menu Labos s’ouvre plus vite, et revenir dessus est immédiat.',
            'Les portes et les rideaux s’ouvrent et se ferment avec plus de fluidité.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'La page NGU est maintenant dessinée par la carte graphique : elle demande moins d’efforts à ton appareil, de jour comme de nuit.',
            'De nuit, quand une barre est au maximum, son tuyau est entièrement rempli, avec les étoiles qui défilent par-dessus.'
          ]}
        ]
      },
      {
        version:'9.6',
        nom:'Des nuages d’un bord à l’autre',
        date:'2026-12-24',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Le jeu garde moins de choses en mémoire quand tu passes d’un menu à l’autre : il reste léger même après une longue partie.',
            'Sur PC, les décors illustrés descendent maintenant jusqu’au bas de l’écran, même sur les pages courtes.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Quand tu trouves un adversaire caché dans un menu et que tu cliques dessus, une animation montre que tu l’as bien attrapé.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Les animaux et les oiseaux arrivent maintenant un par un quand les barres accélèrent, jusqu’à 50 niveaux par seconde.',
            'La page NGU est bien plus fluide quand les nuages sont partis.',
            'Décors de jour et de nuit en bien meilleure définition.',
            'De jour, des nuages de formes différentes couvrent toute la page ; dès que tu places de l’énergie, ils s’en vont tous.',
            'Après un clic, descendre tout en bas avec la barre de défilement ne renvoie plus la page en haut.',
            'De nuit, sans magie tout est éteint ; avec de la magie la lune, les étoiles et le paysage s’illuminent, les fenêtres du château vacillent comme des bougies, et plus les barres vont vite, plus ça brille.',
            'De jour, avec de l’énergie, des animaux et des oiseaux s’animent dans le paysage, de plus en plus nombreux quand les barres vont vite ; ils passent derrière les plantes du premier plan.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Les boutons pour ouvrir ou améliorer un labo sont bien plus lisibles quand tu as assez d’or.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'La page est bien plus fluide.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'La Machine temporelle est plus fluide quand on y revient souvent.'
          ]}
        ]
      },
      {
        version:'9.5',
        nom:'La page reste où tu la mets',
        date:'2026-12-23',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Les cases Attaque, Défense, Or, EXP, AP et Temps en haut de l’écran ont un nouveau style en verre lumineux, avec leurs propres dessins.',
            'Placer de l’énergie puis faire défiler la page avec la barre de défilement ne la ramène plus à l’endroit du clic.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'NGU a un nouveau décor peint, de jour et de nuit, où le soleil, la lune, les étoiles et les lumières brillent.',
            'De jour, de nouveaux nuages en relief couvrent le ciel et se dissipent quand tu places de l’énergie.'
          ]}
        ]
      },
      {
        version:'9.4',
        nom:'Repos à la bonne taille',
        date:'2026-12-22',
        groupes:[
          {menu:'general', titre:'Général', points:[
            '« En direct » raconte ce que font les autres joueurs avec beaucoup plus de phrases différentes, des chiffres intéressants (victoires, trophées, niveaux…) et de nouveaux sujets, toujours seulement pour les menus que tu as déjà.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Transformer un objet n’affiche plus de message d’attente : la transformation est immédiate.',
            'Certains objets spéciaux montés au niveau 100 affichent maintenant leur bonus permanent sur leur fiche, avec un message au moment où tu l’obtiens.',
            'Sur téléphone, l’image de la zone de repos a la même dimension que celle des ennemis : on la voit entière, sans être étirée sur toute la largeur.'
          ]},
          {menu:'tower', titre:'I.T.O.P.O.D', points:[
            'Nouveau fond : la page est maintenant à l’intérieur de la tour.',
            'Le délai avant l’ennemi suivant est toujours respecté, même quand tes statistiques montent pendant le combat.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Nouveau fond : une arène avec ses bannières et ses braseros.'
          ]},
          {menu:'questing', titre:'Quêtes', points:[
            'Nouveau fond : la taverne et son tableau de quêtes, avec des panneaux transparents.'
          ]},
          {menu:'wishes', titre:'Souhaits', points:[
            'Nouveau fond : un vieux puits sous les étoiles.'
          ]},
          {menu:'cards', titre:'Cartes', points:[
            'Nouveau fond : la salle d’un collectionneur de cartes.'
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Nouveau fond : une salle d’armes avec ses mannequins et ses cibles.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Nouveau fond : un laboratoire avec ses fioles et ses tuyaux, visible aussi quand la page s’allonge.'
          ]},
          {menu:'macguffins', titre:'MacGuffins', points:[
            'Nouveau fond : une réserve d’objets bizarres, avec des panneaux transparents.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Nouveau fond : le pied de l’arbre-monde dans la brume.',
            'Alerte de récolte : le bouton s’allume et clignote dès que le fruit est prêt, sans attendre que tu cliques quelque part.'
          ]},
          {menu:'chroniques', titre:'Chroniques', points:[
            '« Temps de jeu actif » : le compteur ne revient plus en arrière pendant que tu joues.'
          ]}
        ]
      },
      {
        version:'9.3',
        nom:'L’eau coule dans le trou',
        date:'2026-12-20',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Sur téléphone, les fonds d’écran de certains menus, absents jusque-là, s’affichent maintenant comme sur ordinateur (on en voit moins, mais ils sont là).'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Auto Merge et Auto Boost : dans la dernière minute, le compte à rebours ne passe plus de 7 à 8 secondes avant de revenir à 7.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Avec l’Alerte de récolte achetée, les deux icônes du bouton s’illuminent dès qu’un fruit a atteint au moins le niveau 1, et le contour ne clignote que lorsqu’un fruit a poussé complètement.',
            'L’éclat blanc qui parcourait les fruits prêts est retiré (il débordait des cadres) ; le zoom avant-arrière ne touche plus que les fruits à taille pleine, pas celui qui grossit encore.'
          ]},
          {menu:'moneyPit', titre:'Trou sans fond', points:[
            'Dans la pluie et la neige, l’eau et les flocons ne s’écrasent plus sur le trou comme sur le sol : sur la partie brun foncé, ils coulent doucement vers le noir et y disparaissent.',
            'Les pièces d’or jetées dans le trou sont plus petites, et leur nombre grandit par paliers avec l’Or jeté (de 3 pièces à 60).'
          ]}
        ]
      },
      {
        version:'9.2',
        nom:'Une barre d’Input propre partout',
        date:'2026-12-19',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Tu peux maintenant jouer sans compte Google : il suffit de choisir un pseudo. Pour retrouver ta partie sur un autre appareil, lie ton compte Google dans les Réglages (si ce compte a déjà une partie, tu choisis laquelle garder ; l’autre est conservée 30 jours). Ceux qui jouent déjà avec Google ne changent rien.',
            'Sur téléphone, la barre du haut (Input, plafonds, Idle) est corrigée dans tous les menus qui l’ont : le champ Input n’est plus minuscule, son libellé passe au-dessus, et les cadres « Énergie placée » et « Magie placée » ne se superposent plus aux boutons.',
            'La barre des menus sur PC ne bouge plus d’un pixel quand on passe d’un menu à l’autre, même sur une page courte ou en bas de page.',
            'Les écritures sont nettes : plus de contour ni d’ombre noire qui brouillait les lettres sombres des boutons (Max, +, −, Manger, Page, Trier…) et le très petit texte.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Combat de la tour : un personnage qui apparaissait une fraction de seconde puis mourait (combat enchaîné trop vite après une mise à jour) reste maintenant visible aussi longtemps que les autres.',
            'Inventaire : sur grand écran, une case du sac ne dépasse plus 100 pixels, quel que soit le nombre d’objets.',
            'Inventaire : sur grand écran, les cases du sac sont maintenant carrées et collent à leurs images, au lieu de s’étirer en hauteur.',
            'Inventaire : sur grand écran, les images des objets remplissent maintenant leurs cases au lieu de rester petites au milieu.',
        'Inventaire : sur grand écran, les cases du sac s’agrandissent pour remplir tout le cadre, et « Sac (x / y) » n’est plus souligné.',
            'De nombreux titres de page ont maintenant leur illustration dessinée : un seul cadre en haut, avec un dessin de chaque côté du titre (la Machine temporelle n’a plus qu’un cadre).',
            'Inventaire : « Sac (x / y) », les trois boutons de boost, les pages, « Trier » et la corbeille tiennent sur une seule ligne sur grand écran, et le cadre du sac descend jusqu’au bas du cadre d’équipement.',
            'Sur PC, les icônes d’attaque ne prennent plus toute la largeur de leur case.',
            'Les icônes d’attaque sont redessinées en rectangles simples, façon dessin animé, qui remplissent toute leur case.',
            'Tant qu’un effet est actif (régénération, blocage, défense, puissance, bonus ultime, paralysie), le bouton le montre : anneau de couleur qui pulse, lumière qui monte et symbole qui flotte. La parade déclenche un éclat au moment où elle agit.',
            'Une horloge grise se dégrise sur l’icône pendant la recharge d’une attaque, et fait le tour exactement en autant de temps que la recharge.',
            'La page Aventure prend partout la matière du panneau des attaques : cuir, bronze et parchemin à la place du vert, du bleu nuit et de l’indigo (en-tête, onglets, zones, fiches, journal, équipement, sac).',
            'Sur téléphone, l’image de l’ennemi (avec le fond de la zone) et toutes les attaques tiennent maintenant sur le même écran.',
            'Les flèches du journal restent collées au journal quand le Mode Idle apparaît ou disparaît, au lieu de rester par-dessus les attaques.'
          ]},
          {menu:'daycare', titre:'Garderie', points:[
            'La Garderie dessine toujours toutes les places achetées, même vides ; retirer un objet ne déplace plus les autres, et chaque objet reste visible à travers le liquide.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'La partie énergie de la barre du haut est verte, comme l’énergie de la machine ; la magie reste violette. Les boutons ne sont plus coupés à droite sur PC.',
            'Sur grand écran, la barre du haut est compacte : l’Input et ses boutons sur une ligne, puis l’énergie et la magie côte à côte (tout sur une ligne au-dessus de 1450 px).'
          ]}
        ]
      },
      {
        version:'9.1',
        nom:'Des compteurs honnêtes',
        date:'2026-12-18',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Les compteurs n’affichent plus jamais plus que ce que tu possèdes : 49 960 s’écrit « 49.9K » (et non « 50K »), ce qui évite un achat refusé alors que le compteur semblait suffisant.',
            'La barre du haut (Input, plafonds, Idle) est identique dans tous les menus, comme dans Basic Training ; quand il y a de l’énergie et de la magie, chacune a sa ligne et ses couleurs.',
            'Sur téléphone, cette barre tient dans l’écran avec les mêmes boutons que dans Basic Training.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le panneau des attaques est refait : un médaillon peint pour chaque compétence dans un cadre de métal et de cuir, la touche du clavier en petit sur PC, le temps de recharge au centre du médaillon, et un emplacement vide qui attend la prochaine attaque.',
            'Quand un ennemi te demande de frapper avec une attaque précise, elle s’allume en vert sur le panneau : à toi de voir si tu dois l’utiliser ou non.',
            'Les anneaux gardent leur case : en retirer un ne déplace plus les autres, et tu peux échanger deux anneaux en glissant l’un sur l’autre.',
            'Les trois boutons de transformation des boosts sont sur la même ligne que « Page x / y » : l’inventaire est plus compact.',
            'La fenêtre « Enregistrer » d’un set d’équipement s’ouvre devant la fenêtre des sets.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Recharger la configuration des Labos arrête d’abord les Labos au travail : plus de Labo qui reste éteint faute d’or.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Quand tu manges les fruits d’un arbre de Magie, tous les fruits gardent leur filtre bleuté pendant l’animation, pas seulement celui qui est zoomé.'
          ]},
          {menu:'hacks', titre:'Piratages', points:[
            'Ce menu est refait comme une console de pirate : illustration, mode d’emploi en trois gestes (choisir, placer la ressource, profiter), console du piratage actif avec son niveau, sa progression et ses réglages, puis une petite fenêtre par piratage.'
          ]},
          {menu:'cooking', titre:'Cuisine', points:[
            'Ce menu est refait : une illustration pour chacun des 20 ingrédients, un mode d’emploi en trois gestes, une grande jauge d’efficacité du repas, les gains d’EXP bien visibles et un plan de travail avec un curseur de dosage par ingrédient.'
          ]},
          {menu:'wishes', titre:'Souhaits', points:[
            'Ce menu est refait sur le thème du génie : une lampe par emplacement avec la bulle du génie qui dit le vœu en cours, un mode d’emploi en trois gestes, une barre de progression et les boutons regroupés sous « Nourris la lampe ».'
          ]},
          {menu:'macguffins', titre:'MacGuffins', points:[
            'Ce menu est refait en salle des trésors : une icône pour chaque type de fragment, un mode d’emploi en trois gestes, des vitrines pour les fragments équipés, l’inventaire groupé par type et des barres de progression pour les compteurs de drop.'
          ]}
        ]
      },
      {
        version:'9.0',
        nom:'Les chats de la garderie',
        date:'2026-12-16',
        groupes:[
          {menu:'daycare', titre:'Garderie', points:[
            'Garderie : les chats Chauve-souris, Tchernobyl, Pirate et Noël s’obtiennent maintenant avec l’achat « Daycare Kitty Art! », comme dans le jeu d’origine ; Chauve-souris et Noël restent aussi offerts pendant leur fête.',
            'Le chat de Noël est offert du 15 décembre au 7 janvier (au lieu du 24 décembre au 2 janvier).'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Inventaire : les trois boutons de transformation des boosts (Puissance, Endurance, Spécial) sont plus beaux, et chacun a sa case à cocher : cochée, les boosts que tu reçois prennent automatiquement cette couleur.',
            'Le réglage « Boosts reçus » du panneau d’automatisation de l’inventaire est remplacé par ces cases.'
          ]}
        ]
      },
      {
        version:'8.9',
        nom:'Chaque rayon a sa couleur',
        date:'2026-12-15',
        groupes:[
          {menu:'shop', titre:'Boutique', points:[
            'Les deux boutiques sont refaites : chaque rayon a ses couleurs, son pictogramme et sa grande bannière, on sait tout de suite où l’on est.',
            'Les boutons d’achat sont plus gros, plus lisibles et réagissent au survol et au clic.',
            'Sur ordinateur, les rayons se rangent en colonne à gauche et les achats s’affichent sur deux colonnes.',
            'Dans la boutique, les titres des cartes (Puissance, Plafond…) sont plus grands et plus lisibles.',
            'Sur les petites cases d’accessoires, le niveau et le « V » vert sont réduits pour laisser voir l’image.',
            'Les accessoires sont plus grands et s’empilent en colonnes de chaque côté de l’équipement, sur exactement la hauteur du set.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Un bouton « Disposer » permet de placer chaque accessoire où tu veux, tout autour de ton équipement, y compris de chaque côté de la tête ; ta disposition est gardée sur ton compte. L’arme est à hauteur du torse et le Cube juste en dessous.'
          ]}
        ]
      },
      {
        version:'8.8',
        nom:'Comme on l’avait laissé',
        date:'2026-12-14',
        groupes:[
          {menu:'diggers', titre:'Labos', points:[
            'Recharger la configuration des Labos remet maintenant aussi leurs niveaux. Enregistre de nouveau ta configuration pour en profiter.'
          ]}
        ]
      },
      {
        version:'8.7',
        nom:'Voyager léger',
        date:'2026-12-13',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Applications Windows et Android : une nouvelle version à installer prend moins de place.'
          ]},
          {menu:'scummvm', titre:'Énigmes', points:[
            'Applications Windows et Android : certaines énigmes se jouent maintenant sans internet.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Le temps avant le prochain niveau d’une barbe diminue maintenant en direct.',
            'Sous chaque barbe, les chiffres sont rangés ligne par ligne, avec une couleur par information.'
          ]}
        ]
      },
      {
        version:'8.6',
        nom:'Chaque chose en son temps',
        date:'2026-12-12',
        groupes:[
          {menu:'general', titre:'Général', points:[
            '« En direct » : une annonce qui revenait trop souvent se fait maintenant bien plus rare.',
            'Application Android : une nouvelle version à installer renforce la sécurité.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Borne : les petits boutons au bas du pupitre sont maintenant placés de façon symétrique.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Défis : un défi pouvait s’ouvrir un peu trop tôt ; il attend maintenant la bonne condition.'
          ]}
        ]
      },
      {
        version:'8.5',
        nom:'À sa taille',
        date:'2026-12-11',
        groupes:[
          {menu:'wishes', titre:'Souhaits', points:[
            'Un signe « % » affiché en double dans une description a été corrigé.'
          ]},
          {menu:'parametres', titre:'Réglages', points:[
            'En anglais, des info-bulles et des textes restés en français sont maintenant traduits.',
            'Sécurité : le jeu ne peut plus être affiché à l’intérieur d’un autre site que SOREAL.'
          ]},
          {menu:'entrainement', titre:'Entraînement de base', points:[
            'Entraînement de base : « Synchroniser attaque et défense » reprend ton ancien réglage.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Équipement : sur ordinateur, le sac prend maintenant toute la largeur, sans vide sur les côtés.',
            'Équipement : sur ordinateur, ton personnage est à gauche du sac, à sa propre hauteur, avec les accessoires rangés en dessous.',
            'Sets d’équipement : changer de set est refusé s’il faut d’abord libérer de l’énergie ou de la magie, au lieu de vider l’Entraînement de base.',
            'Équipement : sur ordinateur, les pièces du set et les armes sont un peu moins grandes, et les accessoires nombreux forment un rectangle avec elles.'
          ]}
        ]
      },
      {
        version:'8.4',
        nom:'Plein, c’est vert',
        date:'2026-12-10',
        groupes:[
          {menu:'aventure', titre:'Aventure', points:[
            'Équipement : sur ordinateur, son cadre a la même taille que le sac, avec le set et les armes en grand et les accessoires bien rangés à côté.',
            'Équipement : sur ordinateur, les cases ne deviennent plus minuscules quand les accessoires sont nombreux.',
            'Équipement : quand les accessoires deviennent nombreux, ils se rangent en un bloc compact à côté de ton set.',
            'Fiche d’objet : une statistique pleine reste en vert, même quand ses valeurs sont réduites.'
          ]}
        ]
      },
      {
        version:'8.3',
        nom:'Au choix',
        date:'2026-12-08',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Les statistiques détaillées affichent de nouveaux totaux : boss vaincus, plus gros coup porté, AP et Or gagnés. Une partie déjà commencée part de ce qui est sûr.',
            'Un grand passage compare le jeu au jeu d’origine : beaucoup de règles ont été corrigées, menu par menu.',
            'Des emplacements et des effets déjà obtenus ne se perdent plus.',
            'L’EXP se gagne en nombres entiers, et les récompenses d’EXP spéciales profitent de tes bonus.',
            'Une confirmation est demandée avant de dépenser.',
            'Le format des grands nombres peut être choisi dans les Réglages.',
            'Les bulles d’aide peuvent être coupées (Réglages).'
          ]},
          {menu:'parametres', titre:'Réglages', points:[
            'Exporter ta partie rapporte 200 AP, une fois toutes les 23 heures.'
          ]},
          {menu:'entrainement', titre:'Entraînement de base', points:[
            'L’avancement automatique fait suivre le surplus en continu.',
            'Le bouton Cap ne pose que l’énergie utile.',
            'Une nouvelle case synchronise l’attaque et la défense.',
            'Après une farce qui reprend l’énergie, celle que tu replaces n’est plus retirée sans arrêt.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Attaque et Défense ne comptent plus que les objets portés, arrondis un par un : ni le Cube ni les bonus de série. Tes chiffres peuvent baisser.',
            'Si le boss et toi tombez au même instant, c’est une défaite.',
            'Le survol de l’interrupteur AUTO indique le temps avant le prochain Nuke automatique.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le compteur d’une attaque spéciale est de retour sur son bouton.',
            'Après une absence, l’Or et les AP gagnés par le combat automatique sont enfin versés.',
            'Plusieurs chances de butin ont été alignées sur le jeu d’origine, presque toutes à la hausse.',
            'Certains objets rares peuvent tomber avec un niveau de plus quand tu as la chance de niveau bonus.',
            'Le Blocage et la Parade protègent aussi contre les ennemis qui explosent.',
            'Bloquer réduit le coup entier : un coup trop fort peut maintenant te mettre K.O. même bloqué.',
            'Un boss capricieux peut maintenant te paralyser, et plus seulement t’empoisonner.',
            'Le panneau des bonus d’équipement ne compte plus que les objets portés.',
            'Les objets qui ne sont pas des accessoires ne se portent plus ; ceux qui l’étaient sont de retour dans le sac.',
            'Sur quelques accessoires, les boosts Special remplissent leurs lignes dans le bon ordre.',
            'Les 10 000 AP du Cube d’initiation sont maintenant versés, même si tu l’avais déjà terminé.',
            'Un même objet ne peut plus être porté deux fois : l’exemplaire en trop retourne dans ton sac.',
            'Certaines bottes sont de vraies bottes, une seule à la fois, et certaines armes rares se portent comme les autres.',
            'Blocage et Parade profitent de Charge, et Paralysie fige le compte à rebours de l’ennemi.',
            'Au repos, la régénération profite aussi du mode Idle.',
            'Avec l’avancement automatique, choisis la zone jusqu’où aller après une Renaissance (bouton sous les zones). Sans réglage, c’est la première zone : règle-la une fois.',
            'Le filtre de butin peut écarter les boosts et les objets divers, et un bouton vide tous les filtres d’objets.',
            'Un objet protégé n’est plus consommé ni transformé.',
            'Raccourcis clavier pour les attaques, les zones et l’inventaire.',
            'Une nouvelle option rend tes ressources quand tu changes de configuration d’équipement.'
          ]},
          {menu:'renaissance', titre:'Renaissance', points:[
            'La fenêtre de Renaissance rappelle ce qu’il reste à faire avant de renaître.',
            'Un choix apparaît sur l’écran de Renaissance quand une autre difficulté est à ta portée.'
          ]},
          {menu:'moneyPit', titre:'Trou sans fond', points:[
            'Le trou nomme et donne maintenant tous ses lots, avec les chances du jeu d’origine.',
            'Un seul bonus unique par jet, annoncé et compté dans les totaux ; l’or des petits jets compte aussi.',
            'Une pièce montée à 100 par le trou entre dans ta collection.',
            'La roue indique le prochain palier et peut tirer sans animation.'
          ]},
          {menu:'augmentations', titre:'Augmentations', points:[
            'Faire suivre l’énergie passe à la piste suivante du même type, puis revient au début.',
            'Une cible à -1 rend toujours l’énergie, et un niveau qui demanderait des mois n’avance plus.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Les niveaux cibles restent après une Renaissance, et atteindre la cible ne vide plus la barre.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Un bouton Cap all remplit les rituels du plus haut au plus bas.',
            'Sur une nouvelle partie, la Pilule de fer attend sa recharge avant le premier lancer.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Le défi sans augmentations garde le bonus de ses réussites.',
            'Pendant le défi à farces, certaines farces attendent d’être allé assez loin dans la partie en cours, comme dans le jeu d’origine.',
            'Les défis sans progression hors ligne se comportent comme dans le jeu d’origine : après une absence, rien n’a avancé, et les attentes n’ont pas diminué.'
          ]},
          {menu:'shop', titre:'Boutique', points:[
            'L’EXP achetée en AP profite de tous tes bonus d’EXP.',
            'Une potion β déjà active ne peut plus être consommée pour rien.',
            'Dix emplacements d’inventaire, ou les trois quantités d’une ressource, s’achètent d’un coup.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Les victoires automatiques donnent bien l’Or, les AP et les autres récompenses, et plus seulement l’EXP.',
            'En ligne, une victoire automatique rapporte tout ce qu’un combat rapporte.',
            'Le bonus d’EXP des premiers titans et les victoires pendant ton absence suivent les règles du jeu d’origine.',
            'Un titan invincible ne perd plus de vie.',
            'Le nombre de titans vaincus est compté comme dans le jeu d’origine.',
            'Certains butins, et un titan qui réagit à ton équipement, ont été corrigés.',
            'Chaque titan s’ouvre dès que son boss est vaincu.',
            'L’auto-kill vise la difficulté que tu as sélectionnée.',
            'Leurs affaiblissements ne touchent plus que l’Attaque et la riposte de Parade.'
          ]},
          {menu:'daycare', titre:'Garderie', points:[
            'Les boosts peuvent aller en garderie : 1 niveau toutes les 2 h.',
            'Les liquides et les objets de quête peuvent y être déposés ; une arme portée n’y part plus.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Une cible à -1 rend toujours l’énergie, ou la fait suivre, même case décochée.',
            'Le réglage du Cap des NGU accepte jusqu’à 300 %.'
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Une cible à -1 retire toujours l’énergie de la compétence, même sans « Faire suivre l’énergie ».'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Le détail des statistiques montre d’où viennent les niveaux d’OS.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'La case « seulement au tier max » vaut aussi pour un fruit utilisé seul.',
            'L’aperçu des fruits tient mieux compte de tes bonus.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Clic droit ou appui long : tous les niveaux payables d’un coup.',
            '« Au maximum » met aussi le labo au travail, et ta configuration peut être enregistrée puis rechargée.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Quand les places sont prises, il faut couper une barbe avant d’en activer une autre.',
            'Couper la barbe d’or met les labos au repos.',
            'Les flèches du clavier changent de salon.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'La tour indique combien d’ennemis restent avant les prochaines récompenses.'
          ]},
          {menu:'questing', titre:'Quêtes', points:[
            'Une case permet d’enchaîner les quêtes automatiquement.',
            'La remise des objets de quête donne la bonne valeur.'
          ]},
          {menu:'hacks', titre:'Hacks', points:[
            'Chaque hack peut avoir une cible ; la ressource passe ensuite au suivant. La ressource 3 peut porter le nom que tu veux (Réglages).'
          ]},
          {menu:'wishes', titre:'Wishes', points:[
            'La liste n’affiche plus de total.',
            'Un vœu terminé rend ses ressources ; la liste peut être filtrée et triée.'
          ]},
          {menu:'cards', titre:'Cartes', points:[
            'Maj + clic protège une carte, Ctrl + clic la jette.',
            'Les cartes dorées gardent leur cadre doré.',
            'Le deck ne dépasse plus sa taille maximale.'
          ]}
        ]
      },
      {
        version:'8.2',
        nom:'La bonne partie',
        date:'2026-12-07',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Plus de fenêtre « Deux parties différentes » à la connexion : la partie la plus avancée est reprise toute seule.',
            'La partie gardée est celle qui a le plus progressé ; à progression égale, celle qui a le plus de temps de jeu.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Lancer ou abandonner un défi demande maintenant une confirmation.',
            'Un défi terminé pendant ton absence, ou perdu faute de temps, est maintenant annoncé.',
            'Le défi en cours affiche le temps restant ou les niveaux utilisés quand ses règles en parlent.',
            'Les récompenses et les gains annoncés sur les fiches sont corrigés.',
            'Un défi qui masque l’écran en cache de plus en plus à chaque réussite, comme dans le jeu d’origine.',
            'Les interdictions et les effets des défis ont été comparés au jeu d’origine et corrigés un par un.'
          ]}
        ]
      },
      {
        version:'8.1',
        nom:'Sang et fenêtres',
        date:'2026-12-06',
        groupes:[
          {menu:'sang', titre:'Magie du sang', points:[
            'Sangsue : les boules qui traversent son ventre ressortent toujours, sans qu’il faille changer de menu.',
            'La durée des animations de la sangsue et du fil barbelé ne saute plus quand la page se met à jour.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'La carte « Es-tu assez costaud ? » compare aussi la régénération pour l’Auto-kill, au lieu d’annoncer « Prêt » sans elle.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Dans la barre des menus, l’icône de ce menu s’illumine maintenant quand une barbe pousse, même sans rien y placer.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Deux des systèmes ont un écran refait, en couleur : l’un façon Windows 3.11, l’autre façon Windows XP.',
            'Sur ces écrans, la touche COULEUR change la couleur du bureau ou du ciel.',
            'Au démarrage, ces deux systèmes ont aussi leur propre écran, avec leurs graphismes.'
          ]}
        ]
      },
      {
        version:'8.0',
        nom:'Chacun sa place',
        date:'2026-12-05',
        groupes:[
          {menu:'hacks', titre:'Hacks', points:[
            'L’encadré « Progression permanente », sans rapport avec cette page, a disparu.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Le menu devient un salon de barbier, avec un onglet pour l’Energy et un onglet pour la Magic.',
            'Ce qui pousse saute aux yeux : grand cadre de couleur, poils longs et poteaux de barbier qui tournent.',
            'Un seul bouton arrête tout, puis relance les derniers choix.',
            'L’encadré « Progression permanente », sans rapport avec cette page, a disparu.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Un bouton désactive tous les labos, puis remet au travail les derniers utilisés.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Certains accessoires ne contournent plus la limite d’emplacements, comme dans le NGU d’origine : ceux en trop retournent dans le sac, sans rien perdre.'
          ]}
        ]
      },
      {
        version:'7.9',
        nom:'Trois couleurs',
        date:'2026-12-04',
        groupes:[
          {menu:'challenges', titre:'Défis', points:[
            'Au clavier AZERTY, les transformations passent sur A, Z et E, et les trois boutons remettent comme elles le niveau des boosts à 0.',
            'Après la dernière réussite d’un certain défi, trois boutons de couleur en haut du sac transforment tous tes boosts d’un coup, sans perdre de palier.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Sur un clavier AZERTY, « tout booster » se fait maintenant avec Q + clic.'
          ]}
        ]
      },
      {
        version:'7.8',
        nom:'Blessures gardées',
        date:'2026-12-03',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Deux appareils : celui resté ouvert n’écrase plus la partie jouée sur l’autre ; si les deux ont joué, tu choisis laquelle garder.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Deux boss ont désormais leur propre mort, avec le bruit qui va avec.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            '« PP gagnés au total » compte maintenant aussi tout ce que tu avais gagné avant l’arrivée du compteur (retrouvé à partir de tes achats), ainsi que les autres sources.',
            'La page défile maintenant normalement même quand la souris ou le doigt se trouve sur le journal de combat.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Menu refait : dessins fidèles au jeu, grands cadres, deux groupes Energy et Magic et une barre d’avancement par barbe.',
            'Une barbe active avance dès que ta barre d’Energy ou de Magic est pleine, sans rien y placer.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Certains combats : l’ordre de ton adversaire s’affiche en grand au-dessus de lui, en français ou en anglais.',
            'Changer de zone ne soigne plus : si tu quittes un combat en cours, tu gardes les points de vie qui te restaient, et seule la régénération les remonte.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Nouvel objectif de sang : indique la quantité voulue ; une fois atteinte, les rituels s’arrêtent et ta Magic t’est rendue. Il remplace la cible de chaque rituel.'
          ]}
        ]
      },
      {
        version:'7.7',
        nom:'Cap de sang',
        date:'2026-12-02',
        groupes:[
          {menu:'aventure', titre:'Aventure', points:[
            'Hors ligne, l’Aventure se joue comme en ligne : un sac plein n’arrête plus rien (l’objet est perdu, mais les kills, l’Or et l’EXP continuent), le butin suit la durée de ton absence jusqu’à 8 h, chaque ennemi tué compte comme rencontré, et le filtre de butin et les quêtes passent après chaque kill.',
            'Hors ligne, les effets spéciaux de certains ennemis comptent aussi dans le farm d’Aventure : leurs attaques particulières et leur rythme font maintenant perdre de la vie pendant ton absence, comme en jeu, et peuvent te mettre K.O.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Le bouton Max de chaque rituel devient Cap : la durée d’un rituel ne change pas d’un niveau à l’autre, donc Cap place seulement la Magie qui l’amène à 50 niveaux par seconde (toute ta Magie libre si elle ne suffit pas), et pas un point de plus.'
          ]}
        ]
      },
      {
        version:'7.6',
        nom:'Tenues à portée',
        date:'2026-12-01',
        groupes:[
          {menu:'beards', titre:'Barbes', points:[
            'Le menu a été entièrement redécoré : panneau acajou et or, une carte colorée par barbe avec son propre dessin et les annotations du jeu.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Les icônes de tes configurations d’équipement sont à droite de l’image du boss : un clic active ou désactive la configuration, celle qui est active est entourée de vert.',
            'La fenêtre d’une configuration (crayon) liste les bonus qu’elle apporte.',
            'La fenêtre d’une configuration (crayon) montre aussi ce que ton équipement porté apporte et l’écart avec la configuration (en vert ce que tu gagnerais, en rouge ce que tu perdrais) : ça se met à jour dès que tu changes une pièce.',
            'La carte de statistiques du joueur affiche maintenant tous tes bonus actifs : multiplicateur d’or, d’EXP, délai d’apparition des ennemis, et les autres dès qu’ils dépassent leur valeur de base (en plus du multiplicateur de drop).'
          ]}
        ]
      },
      {
        version:'7.5',
        nom:'Grand ménage',
        date:'2026-11-30',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Quand un achat ou une action est refusé (ressources insuffisantes, déjà au maximum, difficulté insuffisante), un message le dit maintenant : jusque-là, rien ne s’affichait.',
            'Les pages qui récapitulent tes ressources n’affichent plus que celles que tu possèdes déjà.',
            'Version anglaise : plus de phrases à moitié traduites, et une centaine de textes manquants ajoutés (écran de partie reprise, confirmations des réglages…).',
            'L’envoi de ta partie au serveur est compressé : environ sept fois moins de données envoyées.',
            'Si le moteur du jeu s’arrête en pleine partie, un message le dit et la page reprend la dernière partie gardée sur ton appareil, au lieu de revenir sans prévenir à une ancienne sauvegarde.'
          ]},
          {menu:'moneyPit', titre:'Trou sans fond', points:[
            'La météo du Trou sans fond est refaite : pluie qui éclabousse le sol et fait des ronds dans le trou, neige à plusieurs profondeurs, nuages moelleux, brouillard qui respire.',
            'Nouveau : par grand vent, des feuilles et des traînées de vent traversent la scène ; par beau temps de jour, des papillons et des oiseaux passent.'
          ]},
          {menu:'entrainement', titre:'Entraînement', points:[
            'Tes PV maximum ne clignotent plus entre 1 000 et 1 010 : la page calcule maintenant le même total que le jeu.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Titans : l’Auto-kill ne peut plus être coché, ni annoncé comme actif, sans la Régénération que le jeu exige (le titan n’était jamais vaincu).',
            'Titans : l’écran « Un Titan approche » disparaît tout de suite quand le combat est refusé, et l’image du titan n’est révélée qu’une fois le combat accepté.',
            'Titans : la difficulté choisie pour chaque titan est gardée avec ton compte.',
            'Titans : le Squelette gardien devient plus fort de 1 % à chaque attaque, comme dans le jeu, et ne frappe plus d’un premier coup surpuissant.'
          ]},
          {menu:'renaissance', titre:'Renaissance', points:[
            'Renaissance en anglais : le Nombre annoncé et la Variation se mettent de nouveau à jour en direct (ils restaient figés).'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le détail des bonus d’un des onglets de l’Aventure ne liste plus que les sources déjà actives.',
            'Infos : le Special Prize ne cite plus un système qui n’est pas encore débloqué.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Le message d’une copie trop faible indique de nouveau le niveau requis.'
          ]},
          {menu:'scummvm', titre:'Énigmes', points:[
            'Énigmes : une partie en cours n’est plus jamais effacée par une remise à zéro automatique sur un nouvel appareil.'
          ]}
        ]
      },
      {
        version:'7.4',
        nom:'Barème d’Énigmes',
        date:'2026-11-29',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Écrans 120 Hz : les barres (combat, PV, énergie, compteurs) suivent maintenant le rythme réel de l’écran au lieu de tourner à une image sur deux ; rien ne change sur un écran 60 Hz ni sur un appareil lent.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Titans : un titan débloqué se lance toujours en combat manuel, même sans l’équipement de protection que le jeu n’exige pas pour l’affronter (un titan restait impossible à lancer).'
          ]},
          {menu:'renaissance', titre:'Renaissance', points:[
            'Renaissance : la phrase « Ton Nombre sera … fois plus grand » suit maintenant l’horloge comme la Variation (elle restait figée et se contredisait), et n’apparaît qu’à partir de 17 boss battus, comme dans le jeu.',
            'Renaissance : le Nombre annoncé si tu renais maintenant est suivi exactement pendant que la partie avance, y compris avec un NGU NUMBER élevé (l’ancien calcul s’éloignait de la vraie valeur).',
            'Renaissance : le bonus du NGU NUMBER est affiché comme dans le jeu, sans le facteur de temps ; le facteur de temps s’écrit avec les mêmes décimales au chargement et en direct.',
            'Renaissance : la durée minimale avant de pouvoir renaître tient compte du souhait qui la réduit au lieu d’afficher toujours « 3 minutes ».'
          ]},
          {menu:'scummvm', titre:'Énigmes', points:[
            'Énigmes : le barème d’AP de Day of the Tentacle est corrigé pour qu’une partie menée jusqu’au bout atteigne bien le maximum ; l’AP déjà gagné est recalculé une fois sur ce barème.',
            'Énigmes : les deux premiers objets de Day of the Tentacle (l’offre d’emploi et le prospectus) comptent maintenant comme des découvertes et rapportent de l’AP.',
            'Énigmes : le compteur « Découvertes » indique maintenant aussi le nombre à trouver (par exemple 4 / 350).',
            'Énigmes : le bandeau « Partie reprise sur un autre appareil » ne revient plus en boucle après un « Recommencer la partie » : l’ancienne sauvegarde encore présente sur un autre appareil est abandonnée au lieu de bloquer « Reprendre ici ».'
          ]}
        ]
      },
      {
        version:'7.3',
        nom:'Chrono des défis',
        date:'2026-11-28',
        groupes:[
          {menu:'machine', titre:'Machine temporelle', points:[
            'Machine temporelle : la barre ne saute plus en arrière (de 5 à 16 points avant) quand tu ajoutes ou retires de l’énergie très vite.',
            'Machine temporelle (et tous les menus où l’on place de l’énergie ou de la magie) : quand tu en prends ou en mets très vite, les clics ne te sont plus rendus par une réponse en retard du jeu en arrière-plan.'
          ]},
          {menu:'augmentations', titre:'Augmentations', points:[
            'Augmentations : quand tu places beaucoup d’énergie d’un coup sur une piste, la barre ne recule plus d’un bond à la réponse du jeu : elle ralentit un instant puis reprend son rythme.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Magie du sang : même correction, la barre d’un rituel ne recule plus quand tu places de la magie très vite.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Défis : le « Facteur de temps de Renaissance » ne compte plus le temps passé hors ligne pendant un défi sans progression hors ligne (100 niveaux, 24 heures, Troll).',
            'Défis : pendant le défi des 100 niveaux (comme pour les défis 24 heures et Troll), le compteur « Temps écoulé » ne défile plus quand le jeu est fermé.'
          ]}
        ]
      },
      {
        version:'7.2',
        nom:'Sauvegarde fiable',
        date:'2026-11-27',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Sauvegarde : sur une connexion très lente, le jeu attend maintenant jusqu’à 3 minutes la partie du serveur avant de s’ouvrir (il n’ouvre plus l’ancienne copie gardée sur l’appareil) ; seule une vraie coupure d’internet l’ouvre hors ligne, avec le bandeau rouge.',
            'Sauvegarde : une session lancée depuis SOREAL TV n’expire plus au bout de 8 h tant que tu joues (elle se prolonge à chaque envoi, 14 jours au plus) ; si ta partie ne peut plus être envoyée (connexion expirée) ou si le jeu s’est ouvert hors ligne sur une ancienne copie, un bandeau rouge le dit et reste affiché, avec un bouton « Recharger le jeu ».',
            'Application Windows : le bouton « Envoyer ma partie vers le serveur » n’affiche plus « Ta partie est sur le serveur » quand le compte n’est pas relié ou que la connexion a expiré ; il le dit clairement et demande de relier le compte.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Aventure : la barre de vie du monstre en combat n’est plus remise à zéro quand un boss est vaincu en même temps.',
            'Combat de boss : les chroniques, les noms du Collection et la scène de fin ne se décalent plus d’un boss à l’autre.',
            'Combat de boss : l’EXP annoncée pour un boss est maintenant celle que tu reçois vraiment (y compris le bonus de première victoire).',
            'Combat de boss : un boss dont les PV sont énormes ne reste plus vivant à « 0 % » après sa mort, et un boss ou un joueur encore vivant n’est plus arrondi à 0 PV.',
            'Combat de boss : si le boss et le joueur tombent à 0 PV en même temps, c’est une victoire, sans défaite comptée en plus.',
            'Combat de boss : si le moteur dit que le combat est fini (défaite pendant que l’onglet était caché, ordre ignoré), l’écran ne continue plus à se battre tout seul : il suit le moteur au bout de quelques secondes.',
            'Combat de boss : un Fight lancé à 0 PV ne compte plus une défaite ni un essai de plus sans combat.',
            'Combat de boss : le bouton « Combattre » de la carte d’un boss ne soigne plus le joueur et ne remplit plus le boss quand tu es déjà sur ce boss.',
            'Combat de boss : le calque noir sur le boss suivant ne reste plus après un combat arrêté, et un Fight lancé pendant un Nuke (ou l’inverse) n’est plus perdu en silence.',
            'Sauvegarde : une copie ancienne gardée sur un appareil, avec un boss moins avancé que celui du serveur, ne remplace plus ta partie.'
          ]}
        ]
      },
      {
        version:'7.0',
        nom:'Énigmes à l’écran',
        date:'2026-11-25',
        groupes:[
          {menu:'scummvm', titre:'Énigmes', points:[
            'Énigmes : sur PC, l’image de fond s’affiche maintenant en entier, sans être coupée, et le jeu est placé pile dans le cadre de l’image ; le titre au-dessus de la page est retiré.',
            'Énigmes : le « +N AP » qui s’envole suit maintenant le jeu lui-même (y compris en plein écran), il ne disparaît plus hors de l’écran, et le jeu n’est plus redimensionné inutilement (moins de saccades).',
            'Énigmes : sur PC, l’avancement (AP obtenus, découvertes) se place juste sous le cadre, au-dessus des boutons.',
            'Énigmes : l’image de fond ne s’écrase plus quand on quitte le plein écran du jeu.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Aventure : quand le Nuke automatique se déclenche, la barre de vie du monstre en combat n’est plus remise à zéro.'
          ]}
        ]
      },
      {
        version:'6.9',
        nom:'Petits ajustements',
        date:'2026-11-24',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Petits réglages de fiabilité et de fluidité après la mise à jour d’hier.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Tu peux affronter un Titan dès qu’il est débloqué, même sans les stats conseillées. Les stats conseillées restent affichées à titre d’indication.'
          ]},
          {menu:'scummvm', titre:'Énigmes', points:[
            'Le menu Énigmes s’ouvre pour tous ceux qui ont vaincu le boss 120.',
            'Cthulhu t’accueille à la première visite, et le jeu s’affiche dans un décor de vieux bureau à la bougie.',
            'Les AP arrivent environ une seconde après chaque objet, avec un « +N AP » qui s’envole.',
            'Le jeu se met en pause quand tu quittes le menu ou l’onglet.',
            '« Recommencer la partie » garde ce que tu as déjà découvert (dialogues et objets) : en rejouant, tu complètes ce que tu as raté, rien n’est compté deux fois.',
            'Sur téléphone : la musique est toujours jouée et la souris est plus lente.',
            'Le menu Énigmes est aussi disponible dans l’application Windows (compte relié et connexion internet nécessaires).',
            'Dans En direct, les gains d’AP d’Énigmes sont annoncés aux joueurs qui ont ce menu.'
          ]}
        ]
      },
      {
        version:'6.8',
        nom:'Petits réglages',
        date:'2026-11-23',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Petits réglages d’affichage et de fluidité après la grande mise à jour d’hier.',
            'Le chargement est un peu plus rapide : les fichiers du moteur local restent plus longtemps en cache.',
            'Moins de ralentissements pendant les longues parties : certains calculs sont mieux gardés en mémoire.'
          ]}
        ]
      },
      {
        version:'6.7',
        nom:'Borne à interrupteur',
        date:'2026-11-22',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Le jeu est un peu plus rapide : environ 16 % de temps de calcul en moins à chaque synchronisation.',
            'Nouveau : cliquer sur une statistique ou une ressource ouvre son détail facteur par facteur (Énergie, Magie, vitesses, gains d’EXP, d’AP et de PP, statistiques d’Aventure, divers), seulement avec ce que tu as déjà débloqué ; le total d’Attaque et de Défense juste après un Rebirth est corrigé.',
            'Badavatar : dans le profil des Réglages, tes pièces ne sont plus déplacées par un ancien brouillon après un enregistrement ; ce que tu as enregistré est ce qui s’affiche partout.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Tes PV maximum valent 10 + 10 × ton Attaque, sans plancher, et ta régénération en combat suit le jeu d’origine.',
            'Le lancement automatique du Nuke suit un rythme fixe : à chaque échéance il ne tente que si un boss peut être tué, sinon il attend l’échéance suivante au lieu de partir dès qu’un boss devient tuable.',
            'Nouveau sur la borne : un petit interrupteur « AUTO » pour couper ou remettre un lancement automatique, quand tu en possèdes un.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Nouvelles infobulles : chances de butin dans les cartes des combats spéciaux que tu as débloqués et dans la liste des zones, et « Stats (X %) » avec les valeurs réduites dans la fiche d’un objet.',
            'Le butin des combats spéciaux suit le jeu d’origine : le bonus de niveau du défi No Rebirth s’applique aux objets qui le prévoient, et la chance de la Calculatrice ordinaire est corrigée.',
            'Les boosts filtrés qui partent dans le cube comptent comme dans le jeu d’origine : tous les bonus de boost s’appliquent à chaque boost avalé, et il est avalé même si tu n’as pas encore trouvé le cube.',
            'Tous les journaux de combat suivent la langue du jeu, y compris « (filtré) » à côté des objets filtrés.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'Sur téléphone, la boutique d’atouts n’a plus qu’une colonne et ne déborde plus de l’écran.',
            'Atouts : bonus actuel et bonus du niveau suivant sur chaque carte, et les mêmes filtres, tri et bouton « Tout » sur toutes les boutiques d’atouts que tu as débloquées.',
            'La tour tournant en continu, la progression de ses points d’atout est réduite de 40 % ; tous les atouts restent accessibles, seulement plus lentement.',
            'La tour est alignée sur le jeu d’origine : étages 0 à 20 par défaut sans montée automatique, retour à ton étage de départ quand tu es battu, et la tour continue de tourner en même temps que l’Aventure. « Appliquer » interrompt le combat et te place tout de suite sur ton étage de départ.',
            'Nouveaux boutons de la tour : « Max », « Optimal » et l’interrupteur du Lazy Floor Shifter (quand tu l’as acheté) ; les statistiques de l’ennemi et du joueur s’affichent dans l’arène.',
            'Hors ligne, la tour te laisse à ton étage et compte ses récompenses comme le jeu d’origine ; le butin du dixième ennemi d’un étage se calcule sur l’étage suivant.',
            'Boutique des Atouts : bouton « Tout », tri par numéro, coût de base ou coût total, filtre « Masquer les maximums », paliers de Fibonacci atteints, « PP gagnés au total » et mention de difficulté ; le seuil de déblocage d’une difficulté plus dure suit le jeu, et certains atouts restent actifs si tu reviens à une difficulté plus basse.',
            'Les ennemis de la tour récupèrent de la vie entre deux coups, comme dans le jeu : il faut parfois un coup de plus pour les tuer.',
            'Après « Appliquer », la tour affiche tout de suite les ennemis du nouvel étage au lieu de ceux de l’ancien.',
            'Dans la tour, les ennemis écrivent maintenant chacun de leurs coups dans le journal, ta défaite est notée et te ramène à ton étage de départ, et la vie de l’ennemi s’affiche sous sa barre.',
            'Le journal de combat de la tour est écrit dans la langue du jeu : en français pour la version française, avec les phrases du jeu d’origine pour l’anglais.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Les NGU et les Hacks affichent leurs chiffres comme le jeu : effet par niveau, bonus par difficulté atteinte et jalons ; l’avance automatique de l’énergie boucle sur la liste.'
          ]}
        ]
      },
      {
        version:'6.6',
        nom:'Entraînement qui suit',
        date:'2026-11-21',
        groupes:[
          {menu:'general', titre:'Général', points:[
            '« En direct » ne montre plus que ce que tu fais toi-même : les actions qui se déclenchent toutes seules n’y apparaissent plus.'
          ]},
          {menu:'moneyPit', titre:'Trou sans fond', points:[
            'Les tableaux « Bonus obtenus » se placent sous les boutons du trou et de la roue, côte à côte sur PC.'
          ]},
          {menu:'sang', titre:'Sang', points:[
            'Magie du sang : « Bonus actuel » et « En le lançant maintenant » du sort du Nombre suivent ton sang en direct, sans changer d’onglet.',
            'D’après le code du jeu : une fois le cap franchi pour la première fois, la Magie continue de se produire et de s’allouer après chaque Renaissance, sans attendre de refranchir ce cap.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'NGU : le décompte « Niveau suivant dans… » s’affiche dès que tu places de l’énergie ou de la magie, sans changer de menu ; le même défaut qui figeait la page en cas de champ rempli est corrigé pour les autres menus à pages mises à jour en direct.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Quand tu manges un fruit de Magie, le fruit zoomé à l’écran garde sa teinte bleutée.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'Ta barre de vie s’affiche sous l’ennemi, avec un journal de combat (coups portés, ennemi vaincu, progression vers ton prochain Point d’Atout), comme dans le jeu d’origine.',
            'Badavatar : celui que tu as créé réapparaît bien dans la tour sous ton nom de compte (il avait disparu quand le doublon de ton prénom a été retiré).',
            'D’après le code du jeu : l’étage de fin est d’au moins 1 ; hors ligne, rien ne progresse entre 650 et 700 de Puissance ni tant qu’aucun étage n’a été atteint.',
            'Badavatar : dans la section Profil des Réglages, tu peux désormais choisir parmi tous les éléments (corps, vêtements, cheveux, yeux, oreilles, nez, bouche, barbe, accessoires), comme sur Soreal TV. Ton badavatar de départ reste tiré au hasard.',
            'Les doublons « Norman » et « Sébastien » qui n’étaient liés à aucun compte ne sont plus dans la tour : seuls les comptes principaux restent.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Un autre boss a lui aussi sa mort : il est comme une pancarte dont le pied reste fixe et dont tout le reste bascule vers l’arrière, puis un petit pet de flamme sort du bas de l’écran.',
            'Un boss a désormais une mort qui lui est propre : il se vide comme de l’eau dans un évier, avec le bruit de la vidange.',
            'Arrivée d’un boss : fin du clignotement noir très bref qui apparaissait souvent juste après l’animation.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le journal de combat reprend les phrases du jeu d’origine, traduites en français : tes coups, les attaques des ennemis, les victoires et le butin d’or.',
            'Cube, d’après le code du jeu : le seuil au-delà duquel le Cube compte moins inclut la base de 10 et tous les gains plats permanents, pas seulement l’équipement.',
            'Butin : le filtre de butin d’un kill est celui de la zone où le kill a eu lieu.'
          ]},
          {menu:'entrainement', titre:'Entraînement', points:[
            'Entraînement de base : l’énergie passe de nouveau à la compétence suivante au bon moment, même quand la précédente est tout juste au seuil de déblocage.',
            'Entraînement avancé, d’après le code du jeu : il s’ouvre dès que la cinquième compétence d’attaque et celle de défense ont au moins 25 000 niveaux (et non plus toutes les compétences débloquées).'
          ]}
        ]
      },
      {
        version:'6.5',
        nom:'Fiches comme le jeu',
        date:'2026-11-20',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Ressources, d’après le code du jeu : les barres sont tronquées à l’entier et les plafonds arrondis, comme dans le jeu.',
            'Affichage : les maximums des bonus spéciaux affichés sur les fiches suivent la même règle d’arrondi que le jeu.'
          ]},
          {menu:'entrainement', titre:'Entraînement', points:[
            'Entraînement de base, d’après le code du jeu : une compétence se débloque à plus de 5 000 niveaux (et non exactement 5 000) de la précédente, et ainsi de suite.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Combat de boss, d’après le code du jeu : il n’y a plus d’arrêt au boss 20 avant la première Renaissance.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Aventure, d’après le code du jeu : les PV et la régénération comptent la part du Cube, et l’Or gagné additionne les bonus des objets et du Cube au lieu de les multiplier.',
            'Collection, d’après le code du jeu : les bonus spéciaux d’une fiche à un niveau donné sont arrondis vers le bas, comme dans le jeu.',
            'Aventure hors ligne : la réduction du temps d’apparition des ennemis compte aussi pendant ton absence, comme en jeu.',
            'D’après le code du jeu : le temps minimal d’un niveau n’a plus de plancher inventé, seules les réductions du jeu s’appliquent.',
            'Cartes, d’après le code du jeu : la carte la plus rare exige une place libre dans l’inventaire pour être jouée.',
            'Cuisine, d’après le code du jeu : chaque ligne « Cuisine % » d’un objet équipé compte pour le bonus, pas seulement l’objet.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'D’après le code du jeu : hors ligne, les objets rares ne tombent plus ; le bouton Auto et le Lazy Floor Shifter se placent sur l’étage optimal, au plus un étage sous le plus haut atteint.'
          ]},
          {menu:'moneyPit', titre:'Trou sans fond', points:[
            'Le Trou sans fond affiche la météo de l’endroit où tu joues : pluie, neige, orage, brouillard… (déduite du fuseau horaire de ton appareil, sans géolocalisation ; à décocher dans Réglages, section Effets visuels).'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Blood Magic : chaque rituel a une cible de complétions. Une fois atteinte, il s’arrête avant de prendre l’Or du niveau suivant.',
            'Magie, d’après le code du jeu : dès le premier boss 37, elle démarre avec un plafond de 10 000 et une vitesse de 3, conservés après chaque Renaissance.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'NGU, d’après le code du jeu : changer de piste de niveau garde l’énergie et la magie allouées.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Défi sans NGU, d’après le code du jeu : le déblocage additionne les niveaux d’énergie et de magie.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'D’après le code du jeu : après une absence, la vitesse de démarrage atteinte à la fin s’applique à toute la période, et un plantage ne remet que les niveaux à zéro.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Sur téléphone, un « i » sur les arbres ouvre leurs informations dans une fenêtre au lieu de couvrir l’image ; sur PC, la mention de la Poop se place à droite de la ligne « Manger ».'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'En anglais, le menu et ses textes s’appellent maintenant « Labs ».'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'Titans, d’après le code du jeu : délais et accès de deux titans tardifs réalignés ; un titan n’apparaît dans la liste qu’une fois atteignable.',
            'Titans, d’après le code du jeu : l’accès à un titan tardif suit maintenant les règles du jeu ; les parties qui y avaient déjà accès le gardent.'
          ]}
        ]
      },
      {
        version:'6.4',
        nom:'Objets du vrai jeu',
        date:'2026-11-19',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Affichage : les maximums affichés suivent la même règle d’arrondi que le jeu.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Équipement, d’après le code du jeu : le maximum d’une statistique est arrondi vers le bas (par exemple 4 et non 4,5 pour un objet de base 3 au niveau 50), un objet tombe avec sa statistique de départ (jamais au maximum) et doit être boosté, et après une fusion il faut de nouveau le booster.',
            'Boosts de Special, d’après le code du jeu : les bonus spéciaux d’un objet se remplissent dans l’ordre du jeu, et une ligne « Énergie et Magie » compte pour une seule ligne (avant, elle demandait deux fois plus de points de boost).'
          ]}
        ]
      },
      {
        version:'6.3',
        nom:'Boutons Cap',
        date:'2026-11-18',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Interface : plusieurs pages lourdes sont dessinées de façon plus fine (moins de recalcul à chaque rafraîchissement), pour plus de fluidité, surtout sur téléphone.',
            'Fluidité sur téléphone : certaines animations (lueurs de la borne, décors animés) ne forcent plus le téléphone à recalculer toute la page à chaque rafraîchissement ; l’aspect est identique.',
            'Sur un appareil lent, les mises à jour automatiques des menus s’espacent d’elles-mêmes quand l’affichage devient lourd, pour que le jeu reste fluide ; sur un appareil rapide, rien ne change.',
            'Changer de menu est plus rapide sur téléphone : les mesures d’affichage sont regroupées au lieu d’être refaites plusieurs fois de suite.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'NGU : les boutons « Cap » et « Cap all » s’écrivent bien « Cap » (ils étaient traduits « Plafond » et coupés).'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Nuke automatique : il ne se lance plus que si un boss au moins peut être tué par un Nuke (fini le son toutes les minutes pour rien).'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Aventure : les sons des effets (poison, explosion, paralysie, capacités) ne s’entendent plus que sur la page Aventure.'
          ]},
          {menu:'cards', titre:'Cartes', points:[
            'Cartes, d’après le code du jeu : la difficulté ne touche plus la taille du deck, les tags ni les paliers (seulement les vitesses), le recyclage ne garde plus le surplus du minuteur, et les Chonkers sont générés avant les cartes normales hors ligne.'
          ]}
        ]
      },
      {
        version:'6.2',
        nom:'Défilement fluide',
        date:'2026-11-17',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Défilement sur téléphone : la page ne revient plus en arrière toutes les 4 secondes pendant que tu la fais défiler.',
            'Affichage sur téléphone : de nombreux textes et chiffres coupés ou cachés sont corrigés dans la plupart des menus, au bandeau du haut et dans les fenêtres.',
            'Répartitions d’énergie et de magie : en cliquant très vite sur + ou − (1M, etc.), aucun clic n’est plus perdu dans les menus concernés.',
            'Borne : la vague de victoire demande beaucoup moins de travail à l’écran (moins de baisse de fps, y compris sur PC).',
            'D’après le code du jeu : un arrondi en cascade et une condition d’affichage ont été corrigés, après vérification de toutes les valeurs de scène du jeu.',
            'Boutique d’EXP, d’après le code du jeu : l’achat de plafond d’énergie n’est proposé qu’une fois le plafond de base gagné grâce aux Rebirths.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Aventure, d’après le code du jeu : la réduction de recharge des objets n’a plus de plafond (délai divisé par 1 + bonus), et quelques taux de drop et pièces de départ ont été corrigés.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Défis, d’après le code du jeu : conditions de déblocage, lancement (au moins un boss vaincu dans la run), échec automatique à 24 h et bonus d’or alignés.'
          ]},
          {menu:'questing', titre:'Quêtes', points:[
            'Quêtes : les arrondis des récompenses suivent le jeu, et certains achats demandent maintenant le système correspondant.',
            'Quêtes, d’après le code du jeu : le beurre s’utilise à la main pendant la quête (une fois par quête), et plusieurs règles de remise et de relance automatique suivent le jeu.',
            'Quêtes : les objets de quête se rangent maintenant dans les emplacements du sac d’Aventure, comme dans le jeu (ils prennent de la place) ; la remise « tout » suit l’ordre des cases, et ton stock actuel est converti sans perte.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'NGU, d’après le code du jeu : boutons Cap et Cap all, et le bouton Max n’est plus modifié par le réglage du plafond.'
          ]},
          {menu:'tower', titre:'Tour', points:[
            'La petite pilule bleue se règle maintenant par un bouton, comme dans le jeu.'
          ]}
        ]
      },
      {
        version:'6.1',
        nom:'Chiffres du vrai jeu',
        date:'2026-11-16',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Fluidité sur téléphone : les animations en boucle (lueurs, pulsations, défilements des barres, en-têtes et boutons, fruits mûrs) n’obligent plus le téléphone à tout repeindre à chaque image ; leur aspect reste très proche.',
            'Hors ligne, une absence d’un an est calculée en entier, sans plafond intermédiaire.',
            'Hors ligne, le temps compté monte à un an au maximum, et le jeu local passe de nouveau par les mêmes règles.',
            'Hors ligne, les potions, charmes et boosts consommables restent figés (seuls deux d’entre eux s’écoulent) et n’entrent plus dans la production hors ligne ; l’achat d’énergie suit le record de boss.',
            'Atouts, d’après le code du jeu : les bonus de même type venant d’atouts différents se multiplient (vitesse de certains systèmes, chance de drop, troisième ressource), l’atout de difficulté maximale vaut ×10, et les banques de temps sont plafonnées à 75 %.',
            'Les Points Arbitraires d’un Rebirth se calculent comme dans le jeu : (secondes − 3600) / 500, et les prix de plusieurs articles de la boutique ont été corrigés d’après le code du jeu ; les cœurs achetés arrivent au niveau 10.',
            'Plusieurs systèmes de jeu ont été alignés sur le code du jeu : minuteurs, plafonds, répartition des coûts et facteurs de temps.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Le NUMBER gagné au Rebirth suit le temps de Rebirth comme dans le jeu, et les coefficients de plusieurs bonus de niveau ont été corrigés d’après le code du jeu.',
            'Les valeurs de base de l’entraînement de base et la réduction du facteur de buff de défense sur les dégâts reçus suivent maintenant les valeurs lues dans le code du jeu.',
            'Les cœurs Rouge et Jaune complets remplacent le bonus de l’objet équipé (EXP et AP) au lieu de prendre le plus grand des deux, comme dans le vrai jeu.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'La régénération des boss suit le rythme du jeu (elle s’applique 50 fois par seconde), et la réflexion de dégâts et le ralentissement des attaques de certains ennemis suivent les formules du jeu.',
            'Équipement, d’après le code du jeu : chaque objet ne donne la totalité de ses stats qu’une fois un certain boss atteint dans le Rebirth en cours (avant, la part proportionnelle), plusieurs bonus d’objets ont été corrigés, et un set demande maintenant que la troisième ressource soit active.',
            'Une longue chaîne d’objets cachés du jeu a été ajoutée, avec la fabrication, l’assemblage et les boutons « Utiliser » sur les objets concernés.',
            'Le premier coup d’un ennemi arrive à 1,5 × son intervalle d’attaque, comme dans le jeu, et le défi de 24 h demande un temps de base strictement inférieur à 24 h.',
            'Aventure, d’après le code du jeu : l’or de la première zone, plusieurs taux de drop, l’EXP des boss (base du Challenge de 24 h, +2 % par complétion, atout séparé), l’exposant de la racine cubique du drop, le temps de recharge de Oh Shit et quelques valeurs d’objets ont été corrigés.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Trois portraits « tous les défis au maximum » sont ajoutés et le seuil d’un portrait de fragment est corrigé.',
            'La récompense d’EXP d’un défi reçoit maintenant tous les bonus d’EXP, et le bonus d’Aventure du défi de base se multiplie avec son bonus de difficulté.'
          ]},
          {menu:'questing', titre:'Quêtes', points:[
            'Le fruit de quêtes et le beurre appliqué aux récompenses de certaines quêtes suivent les règles du jeu.',
            'Quêtes : Sewers est toujours disponible, on démarre avec 3 Major en banque, le minuteur continue banque pleine, et le beurre n’est plus consommé automatiquement.',
            'Quêtes : le +2 de l’atout de quête mineure s’applique dès qu’il est possédé (base plafonnée à 16), les AP de quête ont une base fixe, et les bonus de récompense active se multiplient entre eux.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Ce système commence par une installation de 24 h (en ligne, conservée au Rebirth) avant de produire, comme dans le jeu ; les parties qui l’utilisaient déjà la gardent installée.',
            'Le cap d’énergie de ce système se calcule comme dans le jeu : la part entière de l’énergie nécessaire, plus un.'
          ]},
          {menu:'titans', titre:'Titans', points:[
            'L’accès à un titan tardif suit maintenant les règles du jeu ; les parties qui y avaient déjà accès le gardent. Plusieurs objets liés (notes, indices) ont leurs textes et images du jeu.',
            'Titans : les capacités des titans suivants (Walderp, la Bête, le Nerd, la Marraine, l’Exilé, IT HUNGERS, le Homard, l’Amalgame, Tippi, le Traître) suivent maintenant le jeu, et la régénération, les nuages, les explosifs et les paralysies sont corrigés d’après le code du jeu.',
            'Titans : la cachette de Walderp (opacités), sa cadence d’attaque, les sauterelles, les paralysies et les statistiques de Rock Lobster suivent les valeurs lues dans le jeu.',
            'Récompenses de titan, d’après le code du jeu : le facteur du défi d’EXP s’applique avant les autres, et le bonus d’EXP des premières victoires porte sur une victoire de moins par niveau (3 × niveau − 1), comme dans le vrai jeu.'
          ]},
          {menu:'entrainement', titre:'Entraînement', points:[
            'L’achat « Synchro Basic Training », qui n’existe pas dans le jeu, est retiré : les 50 EXP dépensés sont remboursés une seule fois.',
            'L’achat qui place de l’énergie dans l’entraînement au Rebirth met toujours 6 en attaque et 6 en défense, comme dans le jeu (plus de condition d’achat supplémentaire).'
          ]},
          {menu:'tower', titre:'Tour', points:[
            'Le temps de réapparition des ennemis de la Tour suit la formule du jeu (sans plancher inventé, plafond des objets à 80 %).',
            'Hors ligne, la Tour joue un seul étage (le meilleur étage possible, sans dépasser le plus haut atteint), sans nouvel étage ni PP de première atteinte, et ne donne plus d’objets de boost sans le filtre du Cube.',
            'Tour : les ennemis attaquent maintenant comme dans le jeu (16 ennemis aux comportements variés), tu peux y perdre ta vie et retomber à l’étage de départ, et l’étage optimal se calcule comme dans le jeu.'
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'La banque de niveaux se calcule pour chaque barbe séparément, comme dans le jeu.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Magie du sang : un bouton « Automatique » apparaît sur chaque sort déjà découvert (Nombre, Spaghetti, Or) : le sang est réparti à parts égales entre les sorts cochés et lancé chaque seconde, comme dans le jeu. Un sort lancé sans l’objet nécessaire consomme quand même le sang.',
            'Magie du sang : arrondis, plafonds et conditions des sorts corrigés d’après le code du jeu.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Certains fruits n’apparaissent qu’une fois leur condition remplie, comme dans le jeu, et le fruit d’Or n’arrondit plus en minutes.'
          ]},
          {menu:'wishes', titre:'Wishes', points:[
            'Les bonus de puissance, de plafond et de barres se multiplient maintenant d’un souhait à l’autre (au lieu de s’additionner), un souhait de vitesse est corrigé, et la QP de certains combats suit le jeu.'
          ]},
          {menu:'daycare', titre:'Garderie', points:[
            'Garderie : tous les objets ont maintenant leur taux du jeu (87 ajoutés, 3 corrigés), et les fragments peuvent y être placés avec l’atout adapté.'
          ]},
          {menu:'moneyPit', titre:'Money Pit', points:[
            'Le chrono du tour de la roue démarre à 23 h comme dans le jeu (le premier tour est prêt après une heure de jeu).',
            'Money Pit, d’après le code du jeu : chaque lot est un tirage distinct (Puissance et Endurance séparées, trois boosts, un cas « rien » au premier palier), de nouveaux lots font monter d’un niveau l’équipement porté, et les paliers les plus hauts (pilule de fer, graines, EXP selon le nombre de jets) sont ajoutés.'
          ]}
        ]
      },
      {
        version:'6.0',
        nom:'Des cartes qui comptent',
        date:'2026-11-15',
        groupes:[
          {menu:'titans', titre:'Titans', points:[
            'Combats de titans, valeurs lues dans le jeu : le Saignement retire 2 PV/s de régénération par cumul, le nuage d’énergie multiplie les dégâts subis par 1,5, l’attaque puissante d’UUG arrive une fois sur deux, et la croissance de force d’un titan est additive (+1 % de sa puissance de base par attaque) et s’applique après ta Robustesse.'
          ]},
          {menu:'questing', titre:'Quêtes', points:[
            'Les bonus « Major plus rapides » raccourcissent maintenant l’intervalle de 20 % et de 10 % (et non plus de 17 % et 9 %), et se multiplient entre eux (mesuré dans le vrai jeu).',
            'Les bonus de récompense de quête venant d’atouts différents se multiplient entre eux (mesuré dans le vrai jeu) au lieu de s’additionner.',
            'Quêtes, valeurs lues dans le jeu : le butin d’objets de quête multiplie l’équipement et l’atout au lieu de les additionner, chaque objet de quête niveau 100 donne +2 % de QP composé, et les bonus de récompense active s’appliquent aussi aux AP.'
          ]},
          {menu:'wishes', titre:'Wishes', points:[
            'Un souhait de bonus d’Attaque et de Défense de la série la plus haute demande plus de temps (valeur corrigée d’après les données du jeu).',
            'Les bonus de vitesse venant de souhait différent se multiplient entre eux (et non plus additionnés), et l’équipement et le cube s’additionnent pour la vitesse de chaque souhait et des Hacks, comme dans le jeu.'
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'L’Or d’un niveau de barre est payé au début du niveau, comme dans le vrai jeu : sans Or la barre ne démarre pas et reste à zéro.',
            'La génération d’énergie et de magie se fait par remplissages entiers de la barre (vitesse de 1 à 50), le cap d’énergie au Rebirth se calcule depuis l’énergie obtenue au total, et NUMBER vaut 1 + le produit de ses facteurs.',
            'Le taux de drop (équipement et cube additifs, sets séparés), le temps de plusieurs systèmes de vitesse et le « 100 » naturel d’Attaque et de Défense suivent maintenant les formules lues dans le code du jeu.',
            'Les barres de progression suivent le vrai jeu : un niveau dure un nombre entier de ticks (au plus un niveau par tick) et la barre repart de zéro sans report ; l’écran rejoue les niveaux avec exactement la même règle que le moteur.',
            'Les NGU de la difficulté la plus haute avancent 50 fois plus vite : le coût de base a été mesuré dans le vrai jeu et était 50 fois trop élevé.',
            'Formules alignées sur le code du jeu : les bonus de vitesse des sets se multiplient entre eux, les NGU et les Augmentations suivent l’ordre exact de calcul du jeu (bonus total, défis), et le coût de deux NGU de la difficulté intermédiaire est corrigé de 1 %.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Une copie consommée alors que le niveau de son système est déjà au maximum est maintenant détruite sans effet, comme dans le jeu, au lieu d’être refusée.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Les ennemis spéciaux suivent maintenant le cycle réel du jeu : le poison revient tous les 7 coups (3 ticks de 20 % de la Puissance de l’ennemi), le chargeur frappe x4 au 5e tour après deux tours sans attaque, la paralysie revient tous les 12 tours (2 s), le rapide fonce pendant 6 coups, le grandisseur gagne 20 % tous les 2 coups, et l’explosion vaut 1000 fois un coup ordinaire.',
            'Les configurations d’équipement s’activent et se désactivent : activer un set remplace seulement les pièces qu’il contient (une case vide ne change rien), et le désactiver rééquipe ce que tu portais avant et renvoie les pièces d’où elles venaient (sac ou coffre).',
            'Aventure : la vitesse NGU d’un accessoire de set est corrigée (600 au lieu de 500 au niveau 0).',
            'Les dégâts de combat sont arrondis vers le bas, comme dans le jeu, et le facteur de temps des deux premières minutes d’un Rebirth est corrigé.'
          ]},
          {menu:'daycare', titre:'Garderie', points:[
            'Les cartes « Vitesse du Daycare » accélèrent maintenant vraiment les objets en garderie (elles ne comptaient que dans l’affichage).'
          ]}
        ]
      },
      {
        version:'5.9',
        nom:'Un jeu mieux gardé',
        date:'2026-11-14',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Dans « En direct », de nouveaux messages apparaissent pour d’autres menus.',
            'Relier l’application Android à ton compte demande maintenant une confirmation, avec un court code à comparer à celui affiché dans l’application : un lien piégé ne peut plus le faire à ta place. Même confirmation pour relier l’application Windows.',
            'Une partie envoyée avec des données abîmées (copie tronquée, date illisible) est refusée au lieu d’écraser ta bonne partie.',
            'Le serveur n’envoie plus la liste des zones, des sets, des sorts ni des déblocages que tu n’as pas encore atteints.',
            'Les animations d’indice du tutoriel et de la récompense de connexion s’arrêtent quand « réduire les animations » est activé.',
            'Si le serveur refuse ta sauvegarde plusieurs fois de suite, un bandeau te prévient au lieu de te laisser jouer sans que rien ne soit enregistré.',
            'Sur Windows, la base de ta partie a une copie de secours par jour (les 5 dernières sont gardées) et se restaure toute seule si elle est abîmée.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Un boss a désormais une mort qui lui est propre : il se déchire comme une feuille de papier.',
            'Après une défaite, le retour en fondu d’ouverture avec le chœur de voix revient de temps en temps (il n’était plus jamais joué).'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Dans « En direct », manger ou récolter un fruit annonce le fruit s’il est seul, ou un message de groupe si plusieurs fruits sont consommés d’un coup.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Les mineurs se règlent au plus haut niveau que le rendement net permet, selon la formule du jeu.',
            'Dans « En direct », quand un joueur met un labo au travail, la phrase dit lequel (seulement un labo que tu as déjà ouvert).',
            'Labos : quand le moteur refuse de faire travailler un labo (pas assez d’or par seconde à ce niveau, plus de place libre, aucun niveau choisi), un message le dit maintenant au lieu de ne rien afficher.',
            'Labos : le bouton + est maintenant bien grisé quand tu n’as pas acheté le niveau suivant, pour montrer que tu es au maximum de ce que tu as acheté.'
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Entraînement avancé : le texte sous chaque barre (bonus, puis temps avant le prochain niveau) reste maintenant toujours sur une seule ligne sur ordinateur (au lieu de passer parfois sur deux selon le nombre ou la durée affichés) ; sur téléphone, il se met sur deux lignes si la place manque, toujours de la même façon.'
          ]},
          {menu:'chroniques', titre:'Chroniques', points:[
            'Tous les succès sont maintenant obtenables : les succès secrets qui ne se débloquaient jamais (survivre à un ennemi explosif, vaincre certains ennemis avant qu’ils n’attaquent) fonctionnent enfin.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Les ennemis qui empoisonnent, paralysent ou explosent font maintenant ce qu’ils annoncent, avec leurs effets et leurs sons : le poison te ronge pendant 5 s, la paralysie coupe tes compétences 2 s, un ennemi explosif explose au bout de son compte à rebours si tu ne l’as pas vaincu avant (environ 2 500 dégâts pour le plus faible), un chargeur frappe un très gros coup toutes les 4 attaques, et quand un combat dure trop longtemps (plus de 20 s) un ennemi rapide s’accélère et un ennemi qui grandit tape de plus en plus fort.',
            'Quand tu changes de configuration d’équipement, les pièces venues du coffre y retournent au lieu de finir dans le sac ; celles venues du sac y restent.',
            'Quand la zone des cases d’automatisation du sac est repliée, les compteurs de temps avant la prochaine exécution restent visibles sur la ligne fine.',
            'Les compétences d’Aventure que tu n’as pas encore débloquées ne sont plus dessinées.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'Les atouts et les manies qui concernent un système que tu n’as pas encore débloqué ne sont plus affichés : ils apparaissent quand tu découvres le système.'
          ]},
          {menu:'wishes', titre:'Wishes', points:[
            'Même règle ici : une entrée liée à un système encore fermé n’apparaît pas.'
          ]}
        ]
      },
      {
        version:'5.8',
        nom:'Le sang sans coupure',
        date:'2026-11-13',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Sur l’application Windows, quand la liaison du compte est échue, le jeu s’ouvre quand même (partie locale) au lieu d’afficher « La connexion directe n’est pas encore ouverte » ; il suffit de relier de nouveau le compte dans les Réglages.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'La mort propre à un boss se joue maintenant aussi quand tu le tues en un seul coup avec Fight.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Un adversaire qui se cache se cherche maintenant pour de vrai : plus aucun indice, sa petite image apparaît dans un de tes menus, presque invisible puis de plus en plus visible, et il change de cachette toutes les 3 minutes.',
            'Il ne peut plus se cacher dans un endroit impossible à ouvrir.',
            'Son Auto-kill demande désormais 3 victoires sur sa dernière forme, en plus des statistiques.',
            'Le délai entre deux de ses formes profite maintenant des réductions de délai que tu as déjà gagnées.'
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Sur téléphone, le cadre du haut ne coupe plus le titre ni la mini phrase.'
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'Les atouts qui augmentent l’attaque et la défense se multiplient maintenant entre eux au lieu de s’additionner : dès que tu en as plusieurs, ton attaque et ta défense montent. Il en va de même pour les autres bonus du même genre que tu débloqueras.'
          ]}
        ]
      },
      {
        version:'5.7',
        nom:'Une défaite plus nette',
        date:'2026-11-12',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Le jeu calcule plus vite (environ 10 à 15 % sur chaque synchronisation) et dépense moins de ressources quand l’onglet est caché.',
            'Une ancienne partie gardée sur un appareil ne peut plus écraser une partie plus avancée de ton compte : elle est refusée et mise de côté.',
            'Quand tu perds un combat, la borne joue soit l’animation des yeux, soit l’écran « Perdu. On recommence ? », mais plus les deux à la suite : la défaite est plus courte.',
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'La zone du sac est réorganisée : une ligne fine repliable regroupe les cases d’automatisation et des boutons à dessin au choix, au-dessus du cadre du sac.',
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Un boss a désormais une mort qui lui est propre.',
          ]},
          {menu:'tower', titre:'ITOPOD', points:[
            'L’image de deux perks a été remplacée.',
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Les portes des fruits ont de nouvelles images, transparentes sur les bords : les ornements dépassent du cadre et les longs bords tombent pile sur le cadre de l’arbre.'
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Les touches CAP et + ne placent plus que des unités entières : une fraction d’énergie ou de magie (affichée 0 dans la barre) ne se retrouve plus placée, puis reprise sans jamais réapparaître.'
          ]}
        ]
      },
      {
        version:'5.6',
        nom:'Une télé d’un autre temps',
        date:'2026-11-11',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Au rechargement du jeu, les dernières secondes de progression (Or, niveaux, barres) ne sont plus perdues : la partie gardée sur l’appareil est maintenant bien reprise quand elle est plus récente que celle du serveur.',
            'Les barres qui coûtent de l’Or ne reculent plus au démarrage : l’heure du calcul est suivie sans à-coup, et un Or encore inconnu ne fige plus la barre.',
            'La barre des menus ne bouge plus quand tu cliques sur un bouton d’une page dont les lignes changent de texte : chaque ligne réserve désormais sa place, plus aucun saut.',
            'La page ne fait plus de saut quand une barre d’énergie ou de magie du haut disparaît ou revient (par exemple après avoir tout dépensé d’un coup) : le bandeau et son décalage changent en même temps.',
            'Les barres d’énergie et de magie du haut ne clignotent plus quand tu dépenses tout d’un coup : elles ne disparaissent que si elles restent vraiment vides (plus de flash du fond ni des écritures).',
            'Tous les textes du jeu changent de police : fini l’écriture « traitement de texte », place à une police de jeu vidéo plus nette et plus lisible, la même que celle des Chroniques et des Réglages.',
            'Les Réglages sont entièrement refaits, dans un style jeu vidéo : plaques d’acier colorées pour chaque catégorie (Mon jeu, Profil, Audio, Affichage, Ma partie, Infos), cadres, icônes dessinées, interrupteurs à levier, curseurs de volume et gros boutons lisibles. Le son et l’image sont maintenant deux catégories séparées, et les sections de test de développement ont disparu.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'En Aventure, la fenêtre de statistiques affiche maintenant directement le total (Puissance, Endurance, PV Max, Regen), en vert quand tu as des bonus, au lieu de la base avec l’équipement et le Cube entre parenthèses. Un petit « i » à côté de chaque statistique ouvre le détail : la base, l’équipement, le Cube, puis chaque source de bonus avec son multiplicateur.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Quand tu gagnes un combat, la borne joue soit les yeux contents (arcs heureux ou cœurs), soit la vague, mais plus les deux à la suite : la victoire est bien plus courte et le nom du boss suivant arrive plus vite.',
            'La vague de victoire sur la borne est refaite en vrai ras de marée : un mur d’eau haut qui déferle de gauche à droite avec sa crête de mousse, qui porte le mot VICTOIRE ! avant de se retirer.',
            'Les yeux de la borne ont de nouvelles animations. Quand tu perds un combat, ils jouent au hasard l’une de ces fins : explosion, spirale hypnotique, larmes, télé qui s’éteint ou croix. Quand tu gagnes : les yeux en U à l’envers ou qui se transforment peu à peu en cœurs. Les larmes, la vague, FIGHT !, VICTOIRE ! et K.O. sont accélérés de moitié. Et après deux minutes sans rien faire sur le combat de boss, une mouche vient les embêter.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Dans un défi, les récompenses parlent maintenant de labos au lieu de Diggers (bonus global des labos, emplacement de labo).'
          ]},
          {menu:'chroniques', titre:'Chroniques', points:[
            'Dans l’onglet Équipement, chaque objet déjà découvert (boosts compris) a le même bouton de filtre que le Coffre : un objet filtré n’est plus ramassé en Aventure. La liste est la même que celle du Coffre. Un boost filtré part directement dans le Cube si tu as acheté l’option. Disponible une fois le filtre amélioré acheté.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Les deux ronds du haut des tours Énergie et Magie reprennent le même baromètre que la machine centrale : graduations de 0 à 50, aiguille dorée qui suit la vitesse de la barre, et bulle de verre par-dessus le rouage ou l’orbe qui tourne toujours derrière.',
            'Le baromètre de la machine centrale est refait : graduations de 0 à 50 tics avec leurs chiffres (la zone chaude en orange), une aiguille dorée de machine à remonter le temps, et le tout sous une bulle de verre bombée avec son reflet.',
            'L’écran du monstre de la Machine temporelle a un vrai effet de tube cathodique : vitre bombée, couleurs légèrement décalées vers les bords, lignes de balayage douces, reflet sur la vitre et bords sombres, à la place de l’ancienne grille de points.',
            'Dans la Machine temporelle, la tour Magie a maintenant le même alignement des textes que la tour Énergie (afficheurs, ligne Cible, boutons + − Max 0 bien centrés), et la vitesse et le multiplicateur de la machine centrale sont centrés en hauteur.',
            'Les pièces de la Machine temporelle tombent maintenant de l’arrière du décor : elles sortent de derrière le haut du réceptacle noir au lieu d’apparaître en plein milieu.',
            'L’écran du monstre de la Machine temporelle est maintenant en couleurs, avec l’aspect d’une vraie télé cathodique : couleurs un peu délavées, image légèrement floue, petits points rouges, verts et bleus, lignes de balayage, coins arrondis et bords sombres, plus les interférences.'
          ]}
        ]
      },
      {
        version:'5.5',
        nom:'Une version sans fausse alerte',
        date:'2026-11-10',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Les sons d’ambiance et les musiques de menu s’arrêtent dès que tu quittes le jeu (changement d’appli, écran éteint) : plus de lecteur multimédia qui reste affiché sur le téléphone. Ils repartent quand tu reviens.',
            'La bannière « Nouvelle version disponible » ne revient plus toutes les 3 minutes alors que rien n’a changé : elle n’apparaît que si une vraie nouvelle version est sortie.'
          ]},
          {menu:'shop', titre:'Boutique', points:[
            'L’image de l’« emplacement de labo » dans la boutique est maintenant une fiole au lieu d’une pelle.'
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Son bouton de menu passe à un mélange de rose et de mauve : il ne ressemble plus à ses voisins.',
            'Quand « Faire suivre l’énergie » est cochée, le compteur « Énergie placée » de chaque ligne se met maintenant à jour tout de suite quand l’énergie passe à la ligne suivante, au lieu d’attendre ton prochain clic.',
            'Chaque ligne de l’Entraînement avancé a un bouton « Max » : il place sur cette compétence toute l’énergie idle disponible.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'L’écran du monstre de la Machine temporelle devient une télé en noir et blanc : l’image remplit tout le cadre et subit des interférences (bandes qui décalent l’image, grain, lignes de balayage).',
            'Les tours Énergie et Magie sont un peu réduites et mieux placées : leurs connecteurs sont maintenant en face de ceux de la machine centrale.',
            'La Machine temporelle a un nouveau décor : le liquide des tubes d’Énergie et de Magie et l’image du monstre passent derrière le cadre de la machine, qui leur sert de filtre, et remplissent toute leur ouverture (de tout en bas à tout en haut).'
          ]}
        ]
      },
      {
        version:'5.4',
        nom:'Les monstres reviennent',
        date:'2026-11-09',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Dans le tutoriel, Cthulhu n’a plus de voix : son texte s’écrit lettre après lettre avec un petit bip, comme dans les vieux jeux, et il suffit de toucher l’écran pour passer au texte suivant (« Touchez l’écran » apparaît quand la phrase est finie).',
            'Le cadre qui contient tous les menus ne bouge plus quand tu passes d’une page longue à une page courte : la place de la barre de défilement est toujours réservée.'
          ]},
          {menu:'shop', titre:'Boutique', points:[
            'Un consommable acheté ne s’utilise plus à l’achat : il est mis de côté et attend que tu décides de l’utiliser, comme les potions.'
          ]},
          {menu:'challenges', titre:'Défis', points:[
            'Lancer un défi joue maintenant la même animation que la Renaissance : l’horloge qui fonce vers l’écran, l’éclair, puis l’arrivée sur la borne de combat.',
            'Le bouton « Jouer » d’un défi est grisé tant que les 3 minutes de la partie ne sont pas passées (avec le temps restant), puis il s’allume tout seul, comme la Renaissance. Plus de bruit de machine sans que le défi se lance.'
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Sur téléphone, le défilement de la page et de la barre de menus démarre plus vite : seul un doigt posé sur une case d’objet ou sur le Cube attend l’écran, le reste de l’écran répond tout de suite.',
            'Les monstres d’Aventure dont le nom a changé (« Un slime métallique », « 743 poulets furax »…) retrouvent leur image.',
            'Dans tout le jeu, une image qui n’arrive pas (un monstre en Aventure, un boss, un décor…) est redemandée toute seule trois fois, après 1,5, 4 puis 9 secondes, au lieu de rester vide jusqu’à ce que tu changes d’onglet.'
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'Dans les difficultés supérieures, les images des boss sont de nouveau celles de ta difficulté au lieu de l’image normale.',
            'Boss 106 : une fois visible derrière sa mort, le boss suivant n’a plus sa scène d’apparition ; le fait qu’il soit derrière l’autre image suffit.'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Les pelles deviennent des scientifiques partout : récompenses des défis, boutiques (« emplacement de labo »), phrases d’« En direct », menu et Machine temporelle. Seuls les textes lus pendant les défis gardent leurs anciens mots.',
            'Après une renaissance, le niveau de la Machine temporelle ne recule plus pendant la première seconde quand tu mets de l’énergie : il n’affiche plus un niveau de trop pendant quelques images.'
          ]},
          {menu:'entrainement', titre:'Entraînement de base', points:[
            'Quand toutes les barres sont allumées, l’allumage du menu ne fait plus un énorme bruit : seul le son de la plus grosse barre est joué.'
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Sur téléphone, la page ne saute plus quand un fruit devient mûr : l’aperçu de ce qu’il donne se pose sur son image au lieu d’agrandir la carte, et « Récolter » n’est plus coupé.',
            'Le cadre « Manger / récolter tous les fruits » est maintenant en haut de la page, juste sous tes compteurs de graines, et ses boutons tiennent sur une seule ligne.'
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Sur un bouton grisé (« Améliorer le labo », « Ouvrir le labo »), le prix reste bien lisible : fond plus sombre, lettres plus grosses, et l’unité (Qi, K…) a la même couleur claire que le reste du prix.',
            'Le bouton « Au maximum » est toujours cliquable, même quand le niveau actif est déjà au niveau maximal : il remet le plus haut niveau que ton or supporte.',
            'Un labo n’apparaît plus avant que le système dont il porte le nom soit débloqué.'
          ]},
          {menu:'chroniques', titre:'Chroniques', points:[
            'Quand tu zoomes sur une carte, les lettres des grands nombres (Tvg, Uvg…) sont en couleur, comme quand la carte est rangée dans l’album.',
            'Sur téléphone, les pages de l’album tournent en glissant à plat vers la gauche, plus vite et sans pivot en 3D : bien moins de choses à redessiner. Sur PC, le tour de page ne change pas.'
          ]}
          ,{menu:'renaissance', titre:'Renaissance', points:[
            'Le menu Renaissance apparaît tout seul à la fin des 3 minutes de la partie, sans avoir besoin de cliquer sur un autre menu.'
          ]}
        ]
      },
      {
        version:'5.3',
        nom:'Des cartes avec leurs textes',
        date:'2026-11-08',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Admin : dans la fenêtre « Voix » d’un guide du tutoriel, un bouton « Tout régénérer » refait d’un coup les voix de toutes les étapes avec la voix choisie (« Lhu malicieux » d’office), sans passer étape par étape.',
            'Les 27 étapes du tutoriel de Lhu sont relues par un Lhu malicieux.',
            'Le tutoriel avec Cthulhu enchaîne plus vite : la bulle suivante arrive presque tout de suite après la voix, l’étape suivante moins d’une demi-seconde après ton clic, et ses déplacements sont plus courts.',
            'Quand tu retires toute l’énergie ou toute la magie d’une barre de tube, elle s’arrête net au lieu de continuer à monter un instant.',
            'Redimensionner la fenêtre ne provoque plus d’erreur dans les barres lumineuses.',
            'Thème Magic : 45 cartes de boss retrouvent les écritures de l’image d’origine (noms, chiffres, panneaux).'
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Dans « En direct », quand un joueur règle sa Machine temporelle (il y ajoute de l’énergie ou de la magie), la phrase dit combien d’or par seconde elle produit chez lui (« 1,37 Qa d’or par seconde »).',
            'Le tas d’or sous la goulotte grossit avec l’or par seconde de la machine (B, T, Qa, Qi, Sx… par seconde) et non plus avec le butin d’une barre : dix tas différents.',
            'L’image du monstre sur l’écran de la Machine temporelle est maintenant entière et centrée : elle n’est plus agrandie ni coupée (un slime métallique apparaissait zoomé et mal placé).',
          ]},
          {menu:'diggers', titre:'Labos', points:[
            'Ce menu devient celui des Labos : chaque labo est une pièce du donjon, différente et en rapport avec ce qu’il améliore, où un savant fou brasse une potion.',
            'Au travail, le savant marche derrière l’établi et verse sa potion dans le flacon, les tubes et le bécher ; au repos, la pièce est dans la pénombre et il garde les bras baissés.',
            'La page est refaite : nom du labo, potion, effet, niveau et boutons sont posés sur la scène ; l’or par seconde consommé et les emplacements gardent leur place en haut.',
            'Dans « En direct » et dans la Machine temporelle, les phrases parlent maintenant de labos.',
            'Nouveau bouton dans la barre des menus (une fiole et un bécher qui bouillonnent quand les labos travaillent), nouveau cadre du haut et nouveau fond : violet nuit et vert des potions, plus de brun.'
          ]}
        ]
      },
      {
        version:'5.2',
        nom:'Une borne plus légère',
        date:'2026-11-07',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Admin : onze voix de Lhu (l’enfant et dix nouvelles, dont plusieurs « ados ») sont dans la liste des voix des textes et du tutoriel.',
            'Le titre « Rob Boss » d’une chronique n’est plus lu avec la voix anglaise quand le jeu est en français (le filtre vaut aussi pour les voix déclarées par la chronique).',
            'Les petits textes gris et fins sous les barres et dans les cadres de plusieurs menus sont plus lisibles : plus clairs et plus gras.',
            'La voix de secours est supprimée du jeu : seuls les textes qui ont une voix générée sont lus (les autres restent muets), et le jeu est plus fluide.',
            'Réglages : une case permet de couper les aides du tutoriel.',
            'Le tutoriel du début est entièrement refait : des bulles courtes, une idée par bulle, qui passent toutes seules.',
            'Quand le jeu est en français, le nom d’un boss écrit pareil dans les deux langues (« Rob Boss ») n’est plus lu avec la voix anglaise.',
            'Quand tu tues un boss, le suivant ne se montre plus une demi-seconde avant son animation d’arrivée, quelles que soient les images utilisées.',
            'Le moteur du jeu calcule un peu plus vite (environ 6 % de moins par action et par synchronisation).',
            'En anglais, les chroniques d’origine des boss restent affichées pour tous les boss, même quand l’un d’eux a été renommé.',
            'Un boss renommé garde son nouveau nom partout, y compris dans le journal de combat quand il apparaît comme ennemi d’Aventure (« 743 poulets furax » ne redevient plus « 743 coucous furax »).',
            'Boss 106 : derrière son animation de mort, on voit déjà la photo du boss suivant (le même boss, transformé).',
            'Dans le tutoriel de Lhu, la bulle suivante arrive dès que la voix a fini de lire (une courte respiration), au lieu d’attendre un temps fixe.',
            'Les points de vie s’écrivent toujours avec deux décimales à partir du million (2,90M et non 2,9M) : les chiffres ne bougent plus quand un zéro final apparaît ou disparaît.',
            'Quand Lhu parle de la barre verte, elle est entourée.',
            'Lhu vole (ailes qui battent) quand il retourne se poser sur la borne, au lieu de glisser debout.',
            'Après le premier boss, seule la case de l’image du boss reste noire (plus toute la borne), et le nom du boss suivant n’est plus prononcé avant le départ de Lhu.',
            'Le texte de l’introduction ne se relit plus depuis le début à chaque nouvelle image, et ce sont bien tes nouvelles voix qui sont lues (l’ancienne voix de la page pouvait démarrer avant l’arrivée des voix par image).',
          ]},
          {menu:'entrainement', titre:'Entraînement de base', points:[
            'Le menu Entraînement de base ne se rallume plus à chaque rechargement de la page : l’allumage néon n’a lieu qu’une seule fois par Renaissance.',
            'La barre d’outils du haut de l’Entraînement de base tient sur une seule ligne et reste lisible : Input, Plafond d’énergie, Idle et la carte « Énergie placée » à droite, avec des libellés et des boutons plus grands, et des crayons discrets pour tes boutons personnalisés. Sur téléphone : Input et « Énergie placée » côte à côte, puis une ligne par rangée, avec des boutons larges.',
            'Le son du néon qui s’allume est celui de toutes les barres, et il devient plus impressionnant à chaque barre suivante : plus d’amorces, un accord de plus en plus riche, une basse profonde, une montée en puissance et, pour la dernière barre, un carillon.',
            'Sous chaque barre, les textes (vitesse, Cap, prochain, temps par niveau) sont en blanc franc et en gras, bien plus faciles à lire, et le mot « Cap » reste « Cap ».',
            'L’Entraînement de base est refait : chaque barre a son emblème et son habillage, de plus en plus travaillés et de plus en plus grands à chaque barre débloquée (cadre, lueur, motif dans la barre) ; les boutons de la défense sont bleus.',
            'À la première ouverture de l’Entraînement de base après une Renaissance, toutes les barres clignotent de nouveau comme des tubes néon avant de tenir.',
            'La barre d’outils de l’Entraînement de base (saisie, plafonds, idle, énergie placée) tient maintenant sur une seule ligne.',
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'À la fin du tutoriel, la partie du boss reste noire tant que Lhu n’est pas parti ; 2 secondes après son départ, le nouveau boss apparaît en fondu et sa chronique est lue en entier (avant, seul son nom était prononcé).',
            'Quand tu raccourcis le tutoriel dans l’Admin, Lhu vole tout seul près du bouton à cliquer, même si l’étape qui le plaçait a été supprimée.',
            'Les yeux de la borne qui regardent la barre de vie s’arrêtent maintenant à la fin de chaque combat, même quand tu fuis ou que le combat s’arrête sans victoire ni défaite.',
            'Ta vie (barre du haut et duel) et le texte de vie de la borne s’écrivent maintenant en nombres entiers avant le million : 1000, 10.000, 100.000, 999.999, puis 1M, 1,5M…',
            'Quand les yeux de la borne regardent ta barre de vie, ils visent le bout de la partie pleine, là où elle s’arrête : vie haute, regard vers la droite ; vie basse, vers la gauche.',
            'Quand un combat est serré, les yeux de la borne regardent la barre de vie du boss puis la tienne, plusieurs fois, sans se presser.',
            'Les yeux de la borne se rapprochent et s’éloignent : ils arrivent d’un bond depuis le fond, reculent à chaque coup reçu, se penchent vers l’écran quand le boss faiblit, viennent tout près quand il va tomber, et à la défaite les deux croix s’éloignent dans le lointain.',
            'L’écran LED de la borne demande moins de calcul à chaque image : même aspect, moins de petits à-coups en combat, surtout sur téléphone.',
            'Pendant un combat, la borne n’a plus d’animation de personnage (le bonhomme qui court, le clown, la tronçonneuse, Twin Peaks et les hommes qui rient sont retirés pour l’instant, ils reviendront plus tard) : à la place, elle a des yeux ! Ils apparaissent dès le lancement du combat et regardent la barre de vie du boss. Leur humeur suit le combat : concentrés, déterminés quand le boss faiblit, ravis quand il va tomber, inquiets puis apeurés quand ta vie baisse, avec une grimace à chaque coup reçu. Victoire : yeux heureux et étincelles. Défaite : deux croix.',
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le filtre d’objets avancé du Coffre est gardé dans ton compte : si le jeu le remet à zéro par erreur, les objets que tu avais cochés sont remis tout seuls, et ils suivent aussi d’un appareil à l’autre.',
          ]},
          {menu:'renaissance', titre:'Renaissance', points:[
            'Quand tu renais, l’horloge fonce vers l’écran en emballant ses aiguilles à rebours, un éclair blanc couvre tout, puis s’ouvre en cercle sur le Combat de boss : le bord du cercle devient de plus en plus transparent, comme de la fumée.',
            'La fenêtre de Renaissance est refaite : un décor magique avec une horloge qui tourne à rebours, le nombre de fois où tu seras plus fort écrit clairement, les boss qui tombent plus vite, ce qui repart de zéro, ce qui se referme pour l’instant et ce que tu gardes.',
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Les boutons « Tout retirer » s’appellent maintenant « Tout reprendre », et le mot n’est plus coupé nulle part (dans la Machine temporelle ses boutons ont aussi un fond plus sombre, plus lisible).',
            'Le « ding » qui sonnait quand une barre de la Machine temporelle gagnait un niveau est retiré.',
            'Il n’y a plus de bulles dans les tubes Énergie et Magie quand aucune ressource n’est placée dessus, même s’il reste du liquide.',
            'La Machine temporelle a ses propres sons : les boutons + (un cliquet qui monte), − (qui redescend) et Max (la machine se charge puis se cale d’un coup sourd et d’une cloche) font des bruits de mécanique bien audibles, un bouton sans effet fait un choc sourd, et un balayage suivi d’une cloche annonce un niveau gagné.',
            'Sur les tours Énergie et Magie, le mot « Allouée » est remplacé par une icône (éclair ou étoile) : le montant n’est plus coupé.',
            'La Machine temporelle change encore de look sur PC (nouvelle image) : un petit écran pour l’image du boss, avec un effet d’écran (lignes de balayage, bords sombres, bande lumineuse qui descend), et un autre écran pour son nom et son butin. Les afficheurs ont des écritures de science-fiction, inclinées, comme un écran qui saute dans le temps. Le tas d’Or en bas est maintenant un vrai tas de pièces, et chaque pièce entre par le haut de la sortie et tombe dedans. Le socle de l’Énergie n’a plus qu’un seul grand rouage, vert, et le cadran n’a plus que son aiguille.',
            'Quand tu mets de la Magie dans la Machine temporelle, la barre d’Énergie ne recule plus.',
          ]},
          {menu:'augmentations', titre:'Augmentations', points:[
            'Les diviseurs de vitesse des augmentations aux difficultés élevées et les bonus de base de deux d’entre elles sont corrigés d’après les valeurs exactes du jeu.',
            'Les barres de la page Augmentations avancent maintenant à 60 images par seconde, avec une colonne en cours qui monte en intensité de façon continue, au lieu de saccader.',
            'Une ligne dont la « Cible » est à -1 fait maintenant passer son énergie à la ligne suivante quand « Faire suivre l’énergie » est coché (jusqu’à la dernière ligne pour l’Entraînement avancé), au lieu de la garder ou de te la rendre.',
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Entraînement avancé : la case « Faire suivre l’énergie » est maintenant bien visible sous le titre (elle était cachée sous la barre d’énergie et de vie).',
            'Entraînement avancé : quand le moteur te rend l’énergie d’une compétence (cible atteinte) ou la fait passer à la suivante, « Énergie placée » se met à jour tout de suite, sans attendre un clic.',
            'Une « Cible » à -1 reste à -1 à l’écran de l’Entraînement avancé : elle s’affichait 0 alors que le jeu la gardait bien en mémoire (elle reste liée à ton compte, comme toutes les cibles).',
            'Une ligne dont la « Cible » est à -1 fait maintenant passer son énergie à la ligne suivante quand « Faire suivre l’énergie » est coché (jusqu’à la dernière ligne pour l’Entraînement avancé), au lieu de la garder ou de te la rendre.',
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Une ligne dont la « Cible » est à -1 fait maintenant passer son énergie à la ligne suivante quand « Faire suivre l’énergie » est coché (jusqu’à la dernière ligne pour l’Entraînement avancé), au lieu de la garder ou de te la rendre.',
          ]},
          {menu:'diggers', titre:'Mineurs d’or', points:[
            'Le bouton « Au maximum » met le mineur au plus haut niveau que ton or par seconde peut supporter (au lieu d’être refusé quand le niveau possédé est trop gourmand).',
            'Les boutons grisés se lisent maintenant (texte clair sur fond sombre, au lieu de gris sur gris).',
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Magie du sang : quand un rituel dépasse 1 niveau par seconde, l’animation de la scène ne s’arrête plus un instant à chaque synchronisation : elle reste continue.',
            'Magie du sang : le sang monte d’un seul bloc à chaque rituel accompli (60 000 d’un coup pour le bol de fil barbelé), au lieu de grimper doucement pendant toute l’animation.',
            'Magie du sang : le « Sang collecté » sous chaque rituel est maintenant exactement ce que ce rituel a rapporté (multiplicateurs compris) : leur somme égale le sang disponible, et lancer un sort remet tous ces compteurs à 0.',
          ]},
        ],
      },
      {
        version:'5.1',
        nom:'Une borne vivante',
        date:'2026-11-06',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Dans tous les menus, la page cherche beaucoup moins souvent ses éléments à chaque image (l’Entraînement de base, par exemple, ne se met plus à jour quand tu es ailleurs) : moins de petits à-coups, surtout sur téléphone.',
            'Chaque réponse du moteur est traitée plus légèrement par la page (la copie de sécurité de l’Aventure est faite seulement quand elle sert) : moins de petits à-coups au moment des synchronisations, surtout sur téléphone.',
            'Quand une information arrive dans le bandeau « En direct », l’affichage ne saccade plus : la page n’est plus recalculée en entier à ce moment-là.',
            'Le jeu calcule environ 15 % plus vite à chaque synchronisation et à chaque action : moins de petits à-coups, surtout sur les parties avancées.',
            'Dans la barre de vie, la régénération est maintenant écrite à gauche, et à droite un compte à rebours dit dans combien de temps la vie sera pleine (✔ quand elle l’est).',
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'L’animation du ballon, quand le bonhomme réapparaît, est beaucoup plus brève.',
            'Quand un combat est très serré, long ou court, la borne joue maintenant une de ses animations (le clown, la tronçonneuse…) au lieu de rester sur FIGHT !. Un combat qui dure encore après quelques secondes bascule aussi sur l’animation.',
            'De temps en temps, quand tu n’as pas cliqué depuis quelques secondes, la borne a des yeux sur son écran LED : ils regardent à gauche, à droite, sont heureux, tristes, suspicieux… Un clic ou un combat les arrête.',
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'La Machine temporelle a un tout nouveau look : trois images, la tour Énergie (verte), la machine au centre et la tour Magie (bleue), collées bord à bord et à la bonne taille sur PC comme sur téléphone. Les engrenages s’imbriquent vraiment : chaque dent passe dans le creux du rouage voisin. La petite barre en double dans « Temps restant » est retirée, et la page est beaucoup plus légère (moitié moins d’éléments à dessiner).',
            'Les bulles des deux tubes sont dessinées d’un seul tenant au lieu d’une par une : même aspect, mais la page est plus légère à afficher, surtout sur téléphone.',
          ]},
          {menu:'augmentations', titre:'Augmentations', points:[
            'Tu peux maintenant mettre -1 dans une zone « Cible » : cette ligne est ignorée par « Faire suivre l’énergie ». Quand toutes les cibles sont atteintes ou à -1, l’énergie t’est rendue.',
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Tu peux maintenant mettre -1 dans une zone « Cible » : cette ligne est ignorée par « Faire suivre l’énergie ». Quand toutes les cibles sont atteintes ou à -1, l’énergie t’est rendue.',
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'Tu peux maintenant mettre -1 dans une zone « Cible » : cette ligne est ignorée par « Faire suivre l’énergie ». Quand toutes les cibles sont atteintes ou à -1, l’énergie t’est rendue.',
          ]},
          {menu:'aventure', titre:'Aventure', points:[
            'Le kill automatique applique maintenant le filtre de butin : un objet filtré (🚫 dans le Coffre) n’entre plus dans le sac quand il tombe en kill automatique.',
            'Le filtre d’un objet précis (le bouton 🧹 du Coffre) est maintenant le même dans toutes les zones : un objet coché n’est plus ramassé nulle part et reste coché quand tu changes de zone. Tes filtres déjà réglés par zone sont réunis, rien n’est perdu.',
          ]},
        ],
      },
      {
        version:'5.0',
        nom:'Menus plus légers',
        date:'2026-11-05',
        groupes:[
          {menu:'general', titre:'Général', points:[
            'Les réglages de son (volumes, cases de son, lecture automatique de la voix) et les effets sont maintenant propres à chaque appareil : couper la musique chez toi ne la coupe plus ailleurs.',
            'Les menus s’ouvrent plus légèrement, surtout sur téléphone.',
          ]},
          {menu:'combat', titre:'Combat de boss', points:[
            'La victoire du bonhomme qui court est plus courte : elle s’arrête dès la fin des feux d’artifice.',
          ]},
          {menu:'augmentations', titre:'Augmentations', points:[
            'Comme dans NGU Idle, une Augmentation gagne au plus 50 niveaux par seconde, même avec une énorme quantité d’énergie, hors ligne comme en ligne.',
            'Les panneaux LED des barres ne sont dessinés que lorsqu’ils sont à l’écran : la page est plus fluide, au défilement comme à l’ouverture.',
          ]},
          {menu:'machine', titre:'Machine temporelle', points:[
            'Les touches R (énergie) et T (magie) arrêtent la barre de la Machine temporelle au moment du clic : elle ne continue plus d’avancer un instant, puis ne recule plus.',
            'Comme dans NGU Idle, l’Or arrive progressivement pendant la montée de niveaux : quand l’Or manque, le niveau s’achète dès qu’il est assez rentré, et le niveau affiché ne recule plus d’un cran.',
            'Comme dans NGU Idle, une barre gagne au plus 50 niveaux par seconde : le jeu tourne à 50 mises à jour par seconde, une barre ne peut pas se remplir plus d’une fois par mise à jour.',
            'À chaque passage de niveau, la barre de la Machine temporelle suit exactement le calcul du jeu : plus de saut juste après une renaissance, quand la barre va très vite.',
            'Les barres de la Machine temporelle ne reculent plus quand tu changes une allocation, même quand elles vont très vite, et les actions d’allocation sont environ un tiers plus rapides à traiter.',
            'Quand tu retires l’énergie ou la magie d’une barre (ou que tu changes sa répartition), elle s’arrête exactement à cet instant : plus de progression en trop ni de retour en arrière, dans tous les menus à répartition.',
          ]},
          {menu:'sang', titre:'Magie du sang', points:[
            'Comme dans NGU Idle, un rituel dure au moins un tick : jamais plus de 50 rituels par seconde, et le compteur ne saute plus d’un rituel quand la barre se termine pile.',
          ]},
          {menu:'ngu', titre:'NGU', points:[
            'La barre d’un NGU suit exactement le calcul du jeu : chaque niveau coûte plus que le précédent, donc elle n’avance plus trop vite pour reculer ensuite.',
          ]},
          {menu:'avance', titre:'Entraînement avancé', points:[
            'Comme dans NGU Idle, une compétence gagne au plus 50 niveaux par seconde, quel que soit le moment où la page se synchronise : la barre et le compteur donnent toujours le même résultat.',
          ]},
          {menu:'beards', titre:'Barbes', points:[
            'Une barre de Barbe ne dépasse plus 50 niveaux par seconde, même quand elle est au maximum de sa vitesse.',
          ]},
          {menu:'hacks', titre:'Hacks', points:[
            'Chaque hack a maintenant sa propre Resource 3 et tous ceux qui en ont avancent ensemble, comme dans le jeu.',
            'Un Hack gagne au plus un niveau par tick (50 par seconde), comme dans NGU Idle, même avec un très gros débit de Ressource 3.',
          ]},
          {menu:'wishes', titre:'Wishes', points:[
            'Un Wish qui accélère les Wishes joue dès qu’il gagne un niveau, et non à la synchronisation suivante : le résultat ne dépend plus du moment où la page se met à jour.',
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'Pendant le démarrage de l’OS, la barre de niveau suit la montée progressive de la vitesse comme le jeu : le niveau affiché ne retarde plus sur le niveau réel.',
          ]},
          {menu:'wandoos', titre:'Wandoos', points:[
            'La barre orange de chargement de l’OS ne saute plus quand une barre de niveau avance : ses rayures défilent sans interruption.',
          ]},
          {menu:'yggdrasil', titre:'Yggdrasil', points:[
            'Quand tu ne peux pas encore acheter une amélioration, une fenêtre t’explique le prérequis, avec un son d’échec.',
          ]},
        ],
      }
    ].concat(window.__SOREAL_IDLE_RELEASE_NOTES_ANCIENNES_V1__||[])
  };
})();
