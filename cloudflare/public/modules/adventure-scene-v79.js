/*
 * SOREAL IDLE standalone auxiliary frontend module.
 * Migrated from SOREAL-APP/cloudflare/features/idle/adventure-scene-v79.html
 * during standalone frontend cutover.
 */
(function(){
  'use strict';

  if(window.__SOREAL_IDLE_ADVENTURE_SCENE_V79__)return;
  window.__SOREAL_IDLE_ADVENTURE_SCENE_V79__=true;

  var runtime=window.__SOREAL_IDLE_RUNTIME_V1__||null;
  var timer=0;

  function root_(){return document.querySelector('.soreal-idle-page-root-v28');}
  /*
   * V1 combat de zone (2026-09-09) — le bouton Combattre n'appelle plus
   * combattreZoneAdventureIdleV47_ (kill instantané, retiré de l'écran),
   * et disparaît carrément pendant un combat actif (remplacé par la vue
   * de combat). Détecter la page Adventure sur un marqueur toujours
   * présent plutôt que sur un texte/attribut fragile.
   *
   * BUG (2026-09-10, Norman : "je ne vois plus d'image en aventure") :
   * le sélecteur de zone est passé d'une liste de boutons onclick à une
   * liste déroulante (<select onchange=...>) + 2 flèches — le marqueur
   * `[onclick*="selectionnerZoneAdventureIdleV47_"]` ne correspondait
   * donc plus à RIEN, désactivant tout le module en silence. Détecte
   * maintenant sur le conteneur du sélecteur lui-même (toujours présent,
   * quel que soit l'état du combat).
   */
  /*
   * Norman (2026-09-14) : le sélecteur de zone est passé d'un <select>
   * natif (.soreal-idle-zone-select-v1) à un menu déroulant personnalisé
   * (.soreal-idle-zone-custom-v1, même style que "Trier par" en Équipe) —
   * même piège déjà documenté ici une fois (2026-09-10) : ce marqueur doit
   * suivre le vrai balisage à chaque fois qu'il change, jamais un texte
   * devenu fragile.
   */
  function adventurePage_(root){return Boolean(root&&root.querySelector('.soreal-idle-zone-custom-v1'));}
  function adventure_(state){return state&&state.systemes&&state.systemes.adventure&&typeof state.systemes.adventure==='object'?state.systemes.adventure:null;}
  function number_(v){var n=Number(v);return Number.isFinite(n)?n:0;}
  function int_(v){return Math.max(0,Math.floor(number_(v)));}
  function html_(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}
  function currentZone_(a){
    var zones=Array.isArray(a&&a.zones)?a.zones:[];
    return zones.find(function(z){return z&&z.id===a.selectedZone;})||zones.find(function(z){return z&&z.unlocked;})||zones[0]||null;
  }

  /*
   * Correctif 2026-09-17 (Norman : "tu peux supprimer les backgrounds
   * pour le mode aventure. L'image en a déjà 1.") : les nouvelles images
   * de monstre (idle/aventure/<Zone>/Adv_<id>_<nom>.png) sont déjà des
   * scènes complètes avec leur propre décor — plus besoin d'une image de
   * fond de zone séparée (idle/backgrounds/adventure/) superposée
   * derrière un petit monstre à 55% de hauteur. L'appel réseau vers le
   * média de fond de zone est retiré ; l'image du monstre remplit
   * maintenant tout le cadre.
   */
  /*
   * Bug signalé par Norman (2026-09-17) : "Les noms des mobs ne
   * correspondent pas aux images dans aventure tutorial zone... il n'y a
   * que A Small Mouse qui a le bon nom." Déjà vrai avec les anciennes
   * images — pas une régression du jour. Cause confirmée : l'image
   * affichée ICI utilisait un "seed" = Date.now() (horodatage arbitraire,
   * change à chaque nouveau combat), alors que le NOM affiché dans le
   * journal de combat (libelleEnnemiAdventureIdleV1_, Soreal_Idle_UI.html)
   * résout depuis fight.monsterIndex (le vrai index tiré côté serveur,
   * idle-adventure-v47.js). Deux seeds complètement différents envoyés à
   * choisirCleMobR2_ (worker.js), qui indexe le même dossier par
   * seed%pool.length -- l'image et le nom ne tombaient donc sur le même
   * fichier QUE par coïncidence (Date.now()%pool.length===monsterIndex%
   * pool.length). "A Small Mouse" (seul boss de Tutorial, pool.length=1)
   * tombait TOUJOURS juste par construction (modulo 1 vaut toujours 0),
   * masquant que tous les mobs normaux (pool.length=3) étaient faux.
   * Corrigé : la même valeur (fight.monsterIndex) sert maintenant à la
   * fois pour l'image ET le nom, plus jamais deux seeds indépendants pour
   * la même créature.
   */
  function mobUrl_(fight){
    /* Titan (Norman, 2026-10-02) : son image est cherchée par titan, palier ou forme (route /api/idle/media/titan). */
    if(fight&&fight.titanId){
      var pt=new URLSearchParams();
      pt.set('id',String(fight.titanId));
      if(fight.titanForm>=0)pt.set('form',String(fight.titanForm));
      else if(fight.titanTier)pt.set('tier',String(fight.titanTier));
      return '/api/idle/media/titan?'+pt.toString();
    }
    var p=new URLSearchParams();
    p.set('zone',String(fight&&fight.zone||''));
    p.set('boss',fight&&fight.boss?'1':'0');
    p.set('seed',String(Math.max(0,int_(fight&&fight.monsterIndex))));
    /* Le vrai nom NGU du mob (bestiaire) choisit son image par nom quand un fichier du meme nom existe (voir choisirCleMobR2_). */
    if(fight&&fight.mobName)p.set('name',String(fight.mobName));
    var base='/api/idle/media/mob?'+p.toString();
    /* Thème d'images (theme-images-v1.js) : un ennemi d'Aventure est le boss de même nom ; avec le thème, le serveur renvoie vers l'image du thème de ce boss (« &theme=magic »). Image de base les 5 premières secondes, puis fondu. Evil et Sadistic gardent leurs images. */
    var th=window.__SOREAL_IDLE_THEME_V1__,diff=window.__SOREAL_IDLE_ITEM_DIFFICULTE_V1__?window.__SOREAL_IDLE_ITEM_DIFFICULTE_V1__.difficulte():'';
    return th&&!diff&&fight&&fight.mobName?th.habiller('mob',String(fight.mobName),base,base+'&theme=magic'):base;
  }

  function safeZoneVisualZone_(a){
    var selected=String(a&&a.selectedZone||'safe').trim().toLowerCase();
    if(selected==='safe'){
      return String(a&&a.lastCombatZone||'tutorial').trim().toLowerCase()||'tutorial';
    }
    return selected||'tutorial';
  }

  function safeZoneUrl_(a){
    var p=new URLSearchParams();
    var zoneVisuelle=safeZoneVisualZone_(a);
    p.set('zone',zoneVisuelle);
    /* Evil : safe zones en 3D ; Sadistic : en photo (le serveur retombe sur l'image normale si elle manque). */
    var diff=window.__SOREAL_IDLE_ITEM_DIFFICULTE_V1__?window.__SOREAL_IDLE_ITEM_DIFFICULTE_V1__.difficulte():'';
    if(diff)p.set('difficulty',diff);
    var base='/api/idle/media/safe-zone?'+p.toString();
    /* Thème d'images (theme-images-v1.js) : image de base les 5 premières secondes, puis celle du thème ; Evil et Sadistic gardent les leurs. */
    var th=window.__SOREAL_IDLE_THEME_V1__;
    return th&&!diff?th.habiller('safe',zoneVisuelle,base):base;
  }

  /*
   * Bug signalé par Norman (2026-09-09) : "je vois les points de vie de
   * l'ennemi clignoter entre 54 et 0 rapidement" + "j'ai été en safe zone
   * et l'ennemi est toujours présent." Deux causes distinctes :
   *
   * 1) DEUX écrivains indépendants mettaient à jour #sorealIdleAdventureFightPvV1
   *    / -BarV1 : ce module (rendu débounced ~60ms sur un état mis en
   *    cache par le runtime partagé, CACHE_MS=2000) ET le tick rapide de
   *    Soreal_Idle_UI.html (mettreAJourJeuIdleLocalV7_, 100ms, lit
   *    idleEtat en direct). Le second est la seule source fraîche et
   *    rapide pour un combat — ce module ne fait plus que CRÉER les deux
   *    éléments (contenu initial vide), jamais les réécrire ensuite.
   * 2) selectZone (serveur) ne vidait jamais un combat actif resté sur
   *    l'ancienne zone quand le joueur changeait de zone en cours de
   *    combat — le combat "fantôme" restait actif et son ennemi
   *    continuait de s'afficher même sur le décor de la Safe Zone.
   *    Corrigé côté serveur (idle-adventure-v47.js), mais une sauvegarde
   *    déjà bloquée dans cet état doit aussi être ignorée ici tant que la
   *    zone du combat ne correspond plus à la zone sélectionnée.
   */
  /*
   * Correctif 2026-09-18 (Norman : "je veux que la barre de vie de
   * l'ennemi et la nôtre soient superposées dans le cadre noir. La barre
   * de l'ennemi au dessus et la nôtre juste en dessous.") — les 2 barres
   * (PV label + barre) vivent maintenant dans le cadre noir
   * (.soreal-idle-v79-adventure-bars, créées une fois par scene_ ci-
   * dessous), plus dans ce wrap superposé à l'image. Ce wrap ne gère
   * donc plus QUE l'image du monstre + son étiquette "Boss de zone" ;
   * la ligne "PV ennemi" (dans le cadre noir) est simplement montrée/
   * masquée selon qu'un combat est actif, jamais recréée à chaque tick.
   *
   * Correctif 2026-09-18 (suite, Norman, en direct : "je ne veux pas que
   * l'interface se réduise quand la barre de l'ennemi disparait. Les
   * emplacements de nos barres de vie à l'ennemi et moi doivent rester
   * telle quel") — display:none retirait entièrement ligneEnnemi du flux
   * (hauteur 0), donc tout ce qui suit (notre propre barre, en dessous)
   * remontait et le cadre entier rétrécissait à chaque respawn/kill —
   * d'autant plus visible maintenant que les combats s'enchaînent seuls
   * (plus de bouton "Combattre", le motif clignote en continu).
   * visibility:hidden masque le contenu SANS retirer la ligne du flux :
   * son espace reste réservé, la nôtre ne bouge plus jamais.
   */
  function overlay_(root,a){
    var media=root.querySelector('.soreal-idle-v79-adventure-media');
    var ligneEnnemi=root.querySelector('.soreal-idle-v79-adventure-enemy-row');
    if(!media)return;
    var fight=a&&a.fight;
    var zoneCombat=String(fight&&fight.zone||'');
    var zoneSelectionnee=String((a&&a.selectedZone)||'');
    var actif=Boolean(fight&&fight.active&&(!zoneCombat||zoneCombat===zoneSelectionnee));

    var fallback=media.querySelector('.soreal-idle-v79-adventure-fallback');

    if(!actif){
      var old=media.querySelector('.soreal-idle-v79-adventure-mob-wrap');
      if(old)old.remove();
      if(ligneEnnemi)ligneEnnemi.style.visibility='hidden';

      var safeWrap=media.querySelector('.soreal-idle-v79-adventure-safe-wrap');
      if(!safeWrap){
        safeWrap=document.createElement('div');
        safeWrap.className='soreal-idle-v79-adventure-safe-wrap';
        safeWrap.innerHTML='<img class="soreal-idle-v79-adventure-safe-image" alt="" loading="eager">';
        media.appendChild(safeWrap);
      }

      var safeImg=safeWrap.querySelector('.soreal-idle-v79-adventure-safe-image');
      var safeUrl=safeZoneUrl_(a);
      /*
       * Image absente au chargement (Norman, 2026-10-04 : « j'ai ajouté idle/aventure/The_Sky/sky_safe_zone.webp mais je ne la vois pas ») : le serveur accepte déjà webp, png, jpg, jpeg et avif ; mais une image déposée dans R2
       * APRÈS le chargement de la page n'était jamais redemandée (la même adresse n'est pas rechargée), il fallait recharger. Une image introuvable est maintenant redemandée toutes les 20 s (adresse neuve, donc jamais
       * servie depuis un cache), 15 fois au plus, tant que la zone ne change pas.
       */
      if(safeImg&&safeImg.getAttribute('data-base')!==safeUrl){
        safeImg.setAttribute('data-base',safeUrl);
        safeImg.__essais=0;
        clearTimeout(safeImg.__relance);
        if(fallback)fallback.style.display='grid';
        safeImg.style.display='none';
        safeImg.onload=function(){
          clearTimeout(safeImg.__relance);
          safeImg.style.display='block';
          if(fallback)fallback.style.display='none';
        };
        safeImg.onerror=function(){
          safeImg.style.display='none';
          if(fallback)fallback.style.display='grid';
          if((safeImg.__essais||0)>=15)return;
          clearTimeout(safeImg.__relance);
          safeImg.__relance=setTimeout(function(){
            if(safeImg.getAttribute('data-base')!==safeUrl)return;
            safeImg.__essais=(safeImg.__essais||0)+1;
            safeImg.setAttribute('src',safeUrl+(safeUrl.indexOf('?')>=0?'&':'?')+'r='+Date.now());
          },20000);
        };
        safeImg.setAttribute('src',safeUrl);
      }
      return;
    }

    var safeOld=media.querySelector('.soreal-idle-v79-adventure-safe-wrap');
    if(safeOld)safeOld.remove();
    if(fallback)fallback.style.display='none';
    if(ligneEnnemi)ligneEnnemi.style.visibility='';

    var wrap=media.querySelector('.soreal-idle-v79-adventure-mob-wrap');
    if(!wrap){
      wrap=document.createElement('div');
      wrap.className='soreal-idle-v79-adventure-mob-wrap';
      wrap.innerHTML=''
        +(fight.boss?'<div class="soreal-idle-v79-adventure-mob-boss-tag">🐉 Boss de zone</div>':'')
        +'<img id="sorealIdleAdventureSceneMobV1" class="soreal-idle-v79-adventure-mob" alt="" loading="eager">';
      media.appendChild(wrap);
    }

    var img=wrap.querySelector('#sorealIdleAdventureSceneMobV1');
    var url=mobUrl_(fight);
    /* Image du monstre qui n'arrive pas (Norman, 2026-11-09) : les nouvelles tentatives sont faites pour TOUTES les images du jeu par modules/images-retentes-v1.js ; ici l'adresse demandée est seulement mémorisée, pour ne relancer le chargement que si elle change (jamais à chaque rendu). */
    if(img&&img.__urlV1!==url){img.__urlV1=url;img.__essaisV1=0;img.setAttribute('src',url);}
  }


  /* Fait tenir un nom sur une ligne : la police rétrécit par demi-pixel (jusqu'à 8 px) tant que le texte dépasse la largeur disponible. */
  function uneLigneIdleV1_(el){
    if(!el)return;
    try{
      el.style.removeProperty('font-size');
      var taille=parseFloat(window.getComputedStyle(el).fontSize)||15;
      var essais=0;
      while(el.scrollWidth>el.clientWidth+0.5&&taille>8&&essais<30){
        taille-=0.5;
        essais+=1;
        el.style.fontSize=taille+'px';
      }
    }catch(_){}
  }

  /*
   * Audit d'Aventure (Norman, 2026-10-05) : ce rendu tourne à chaque modification de la page et réécrivait tous les chiffres des cartes (nom, puissance, endurance, PV, régénération, ennemi) à chaque fois, même
   * identiques : ~120 modifications de page par seconde en combat, qui relançaient le rendu lui-même. Un texte n'est réécrit que s'il change.
   */
  function ecrire_(el,texte){
    if(el&&el.textContent!==texte)el.textContent=texte;
  }
  /* La police d'un nom est réajustée quand son texte OU la largeur disponible change (fenêtre redimensionnée), jamais à chaque rendu. */
  function largeurChangee_(el){
    /* Relue au plus une fois par seconde : clientWidth force un calcul de mise en page à chaque rendu de la scène. */
    var maintenant=Date.now();
    if(el.__largeurLueAV1&&maintenant-el.__largeurLueAV1<1000)return false;
    el.__largeurLueAV1=maintenant;
    var l=el.clientWidth;
    if(el.__largeurV1===l)return false;
    el.__largeurV1=l;
    return true;
  }

  function stats_(root,a){
    var stats=a&&a.stats||{};
    var rewards=a&&a.setRewards||{};
    var fight=a&&a.fight||{};
    var active=Boolean(fight.active&&(!fight.zone||fight.zone===a.selectedZone));
    var player=root.querySelector('.soreal-idle-v79-player-card');
    var enemy=root.querySelector('.soreal-idle-v79-enemy-card');
    if(!player||!enemy)return;
    var playerName=player.querySelector('.soreal-idle-v79-card-name');
    if(playerName){
      var nomTexte=typeof window.__nomJoueurIdleV1__==='function'?String(window.__nomJoueurIdleV1__()||'Joueur'):'Joueur';
      if(playerName.textContent!==nomTexte){
        playerName.textContent=nomTexte;
        uneLigneIdleV1_(playerName);
        playerName.__largeurV1=playerName.clientWidth;
      }else if(largeurChangee_(playerName))uneLigneIdleV1_(playerName);
    }
    var basePower=10+number_(rewards.adventurePower);
    var baseToughness=10+number_(rewards.adventureToughness);
    var baseHp=50+number_(rewards.adventureHp);
    var baseRegen=Math.max(0,number_(stats.regenBase)||1);
    var totalRegen=Math.max(baseRegen,number_(stats.regen));
    var cubePower=Math.max(0,number_(stats.cubePowerContribution));
    var cubeToughness=Math.max(0,number_(stats.cubeToughnessContribution));
    var selectedZone=String(a&&a.selectedZone||'safe');
    var safeMultiplier=a&&a.setRewards&&a.setRewards.safeZoneRegen10x?10:5;
    /* Le ×5 (×10 avec le set GRB) est celui du REPOS en Zone sûre : pendant un combat de Titan, livré en Zone sûre, la régénération reste la normale (Norman, 2026-10-12 : « le ×5 s'affiche encore contre un Titan »). */
    var reposSafe=selectedZone==='safe'&&!(fight&&fight.active);
    var effectiveRegen=reposSafe?totalRegen*safeMultiplier:totalRegen;
    /*
     * Norman (2026-09-29) : « ne plus avoir (+0 cube) mais juste (+0) ». Cause réelle : cube>0
     * passait déjà (ex. une contribution Cube de 0,4 après le softcap) mais format_(cube,precision)
     * arrondit à l'entier le plus proche (maximumFractionDigits par défaut 0) -- "0,4" s'affichait
     * donc littéralement "(+0 cube)", une contribution réelle mais illisible sous cette forme. Le
     * repère "cube" n'a de sens que si un chiffre non nul l'accompagne : on compare désormais le
     * texte déjà FORMATÉ (celui réellement affiché) à "0", exactement comme le fait déjà le tag
     * .soreal-idle-v79-stat-bonus juste au-dessus pour le même genre d'arrondi.
     */
    /* Norman (2026-10-13) : « une fois que le cube passe au tiers 1, ne laisse que le chiffre mauve entre parenthèses (+68) au lieu de (+68 cube) » */
    var cubePalierN=Math.floor(number_(a&&a.cubeTier&&a.cubeTier.tier));
    /* Défi sans équipement (Norman, 2026-10-17) : ce que l'équipement porté donnerait reste affiché, BARRÉ (jamais compté). Absent hors du défi. */
    var bloqueStats=a&&a.statsEquipementBloque&&typeof a.statsEquipementBloque==='object'?a.statsEquipementBloque:null;
    var bloqueCube=a&&a.statsCubeBloque&&typeof a.statsCubeBloque==='object'?a.statsCubeBloque:null;
    function ecrireBloque_(line,key,precision){
      var el=line.querySelector('.soreal-idle-v79-stat-bloque');
      if(el){
        var v=bloqueStats?Math.max(0,number_(bloqueStats[key])):0;
        var t=format_(v,precision);
        ecrire_(el,v>0&&t!=='0'?' (+'+t+')':'');
      }
      /* La part du Cube qui ne compte pas pendant le défi : mauve, barrée aussi. */
      var ec=line.querySelector('.soreal-idle-v79-stat-cube-bloque');
      if(ec){
        var vc=bloqueCube?Math.max(0,number_(bloqueCube[key])):0;
        var tc=format_(vc,precision);
        ecrire_(ec,vc>0&&tc!=='0'?' (+'+tc+(cubePalierN>=1?'':' cube')+')':'');
      }
    }
    function playerStat(key,base,total,precision,cubeContribution){
      var line=player.querySelector('[data-player-stat="'+key+'"]');
      if(!line)return;
      /* Le TOTAL déjà additionné (Norman, 2026-11-11 : « je ne veux plus puissance de base, en vert le stuff et en mauve le cube : le total déjà additionné, écrit en vert ») ; vert (celui du multiplicateur de drop) dès qu'il y a un bonus au-dessus de la base ; la provenance de chaque part est dans le « i ». */
      var det=a&&a.statsDetail&&a.statsDetail[key]?a.statsDetail[key]:null;
      var base0=det?number_(det.base):base;
      var baseEl=line.querySelector('.soreal-idle-v79-stat-base');
      ecrire_(baseEl,format_(total,precision));
      if(baseEl&&baseEl.classList)baseEl.classList.toggle('soreal-idle-v79-stat-vert',total>base0+1e-9);
      ['stat-bonus','stat-bloque','stat-cube','stat-cube-bloque'].forEach(function(n){ecrire_(line.querySelector('.soreal-idle-v79-'+n),'');});
    }
    playerStat('power',basePower,number_(stats.power),0,cubePower);
    playerStat('toughness',baseToughness,number_(stats.toughness),0,cubeToughness);
    playerStat('hp',baseHp,number_(stats.hp),0,0);
    /* Multiplicateur de drop (Norman, 2026-10-19 : « le 100 % de drop n'est pas logique, ça voudrait dire qu'on loote à chaque fois »). Ce n'est PAS une chance de loot : c'est le multiplicateur qui s'applique à la chance propre de chaque objet. Base ×1 ; entre parenthèses le total avec l'équipement et tous les autres bonus (valeurs du serveur : a.dropChance). */
    var dropLine=player.querySelector('[data-player-stat="drop"]');
    if(dropLine){
      var dc=a&&a.dropChance&&typeof a.dropChance==='object'?a.dropChance:null;
      var dBase=dc?Math.max(0,number_(dc.base)):1;
      var dTotal=dc?Math.max(0,number_(dc.total)):1;
      /* Avec un bonus (Norman, 2026-10-25 : « il faut juste mettre ×1.73 en vert ; quand c'est vert, c'est qu'il y a un bonus, pas besoin de la phrase ») : le total remplace la base, en vert, sans « (×1.73 avec les bonus) ». */
      var dropBase=dropLine.querySelector('.soreal-idle-v79-stat-base');
      var dropBonus=dTotal>dBase+1e-9;
      ecrire_(dropBase,'×'+format_(dropBonus?dTotal:dBase,2));
      if(dropBase&&dropBase.classList)dropBase.classList.toggle('soreal-idle-v79-stat-vert',dropBonus);
      ecrire_(dropLine.querySelector('.soreal-idle-v79-stat-bonus'),'');
    }
    /* Autres bonus actifs (Norman, 2026-12-01 : « toutes les statistiques actives : % de gold, etc. ») : une ligne par bonus, créée à la première fois qu'il est actif et masquée quand il ne l'est plus (rien d'affiché pour un système qui ne donne rien : règle n°2). Valeurs du serveur : a.statsBonus. */
    if(dropLine){
      var sb=a&&a.statsBonus&&typeof a.statsBonus==='object'?a.statsBonus:null;
      [['gold','Multiplicateur d’or','x'],['xp','Multiplicateur d’EXP','x'],['respawn','Délai d’apparition','p'],['hack','Vitesse des Hacks','x'],['wish','Vitesse des Souhaits','x']].forEach(function(d){
        var v=sb?number_(sb[d[0]]):(d[2]==='p'?0:1);
        var actif=d[2]==='p'?v>1e-6:v>1+1e-9;
        var ligne=player.querySelector('[data-player-stat="'+d[0]+'"]');
        if(!ligne){
          if(!actif)return;
          ligne=document.createElement('div');
          ligne.setAttribute('data-player-stat',d[0]);
          ligne.innerHTML='<span class="soreal-idle-v79-stat-label">'+d[1]+'</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base soreal-idle-v79-stat-vert"></b></span>';
          dropLine.parentNode.appendChild(ligne);
        }
        var vu=actif?'':'none';if(ligne.style.display!==vu)ligne.style.display=vu;
        if(actif)ecrire_(ligne.querySelector('.soreal-idle-v79-stat-base'),d[2]==='p'?'−'+format_(v*100,1)+' %':'×'+format_(v,2));
      });
    }
    var regenLine=player.querySelector('[data-player-stat="regen"]');
    if(regenLine){
      var regenValue=regenLine.querySelector('.soreal-idle-v79-stat-base');
      var regenBonus=regenLine.querySelector('.soreal-idle-v79-stat-bonus');
      if(regenValue){
        ecrire_(regenValue,format_(effectiveRegen,2));
        regenValue.classList.toggle('soreal-idle-v79-safe-regen',reposSafe);
      }
      if(regenBonus){
        ecrire_(regenBonus,reposSafe?' (×'+safeMultiplier+' Safe Zone)':'');
      }
      ecrireBloque_(regenLine,'regen',2);
    }
    enemy.style.visibility=active?'visible':'hidden';
    if(!active)return;
    /*
     * Norman (2026-09-27) : « je voudrais quelque chose de plus chouette pour indiquer que c'est le Boss de
     * zone. Et si possible sur une ligne » -- le simple suffixe texte " (BOSS)" (moins compact qu'un badge,
     * concurrence le nom pour la largeur disponible) est remplacé par une petite couronne dorée devant le nom,
     * dans la même ligne (voir .soreal-idle-v79-boss-crown-v1 ci-dessous, un simple <span> en ligne avec le nom) ;
     * uneLigneIdleV1_ continue de rétrécir la police si besoin, sur le nom ET la couronne (un seul bloc de texte).
     */
    var nomMonstre=enemy.querySelector('.soreal-idle-v79-card-name');
    var nomHtml=(fight.boss?'<span class="soreal-idle-v79-boss-crown-v1" title="Boss de zone">👑</span>':'')+html_(fight.mobName||'Ennemi');
    if(nomMonstre.getAttribute('data-nom-v1')!==nomHtml){
      nomMonstre.setAttribute('data-nom-v1',nomHtml);
      nomMonstre.innerHTML=nomHtml;
      uneLigneIdleV1_(nomMonstre);
      nomMonstre.__largeurV1=nomMonstre.clientWidth;
    }else if(largeurChangee_(nomMonstre))uneLigneIdleV1_(nomMonstre);
    var enemyValues={power:fight.mobPower,toughness:fight.mobToughness,hp:fight.monsterHpMax,regen:fight.mobHpRegen,type:fight.mobType||'normal'};
    Object.keys(enemyValues).forEach(function(key){
      var value=enemy.querySelector('[data-enemy-stat="'+key+'"]');
      if(value)ecrire_(value,key==='type'?String(enemyValues[key]):format_(enemyValues[key],key==='regen'?2:0));
    });
  }

  /* Les formateurs sont créés UNE fois (en construire un à chaque nombre affiché coûtait des dizaines de ms par rendu sur un téléphone ; journal de Norman, 2026-10-20 : tâches longues en Aventure). */
  var formateursV1={};
  function formateur_(precision,compact){
    var k=(compact?'c':'n')+(precision||0);
    return formateursV1[k]||(formateursV1[k]=new Intl.NumberFormat('fr-FR',compact?{notation:'compact',maximumFractionDigits:2}:{maximumFractionDigits:precision||0}));
  }
  function format_(value,precision){
    var n=number_(value);
    if(Math.abs(n)<1000000)return formateur_(precision,false).format(n);
    return formateur_(0,true).format(n);
  }

  function scene_(root,a){
    var zone=currentZone_(a);if(!zone)return;
    var key=String(zone.id||zone.name||'')+'|'+String(zone.name||'');
    var old=root.querySelector('.soreal-idle-v79-adventure-scene');
    if(old&&old.dataset.zoneKey===key)return;
    if(old)old.remove();

    var block=document.createElement('section');
    block.className='soreal-idle-v79-adventure-scene ready';
    block.dataset.zoneKey=key;
    /* Fond peint de la zone derrière tout le cadre (module adventure-fond-zone-v1). */
    if(window.__SOREAL_IDLE_FOND_ZONE_V1__)window.__SOREAL_IDLE_FOND_ZONE_V1__.appliquer(block,String(zone.id||''));
    /* Bloc posé par ce module : le rendu sur place de la page (morpherHtmlIdleV1_) ne le détruit pas, sinon 700 px de hauteur disparaissent puis reviennent. */
    block.setAttribute("data-morph-garder","1");
    block.setAttribute("data-morph-avant",".soreal-idle-adventure-player-panel-v1");
    block.innerHTML=''
      /*
       * Norman (2026-09-14) : "dans aventure, enlève les 'Power conseillé
       * : 10 · Toughness : 10'." Retiré ici aussi (bandeau décoratif de
       * scène, occurrence séparée de celle déjà retirée dans
       * Soreal_Idle_UI.html) — l'info reste consultable en info-bulle sur
       * chaque option du menu déroulant de zone.
       *
       * Correctif 2026-09-18 (Norman : "je veux que la barre de vie de
       * l'ennemi et la nôtre soient superposées dans ce cadre noir. La
       * barre de l'ennemi au dessus et la nôtre juste en dessous.") — les
       * 2 barres vivent maintenant ICI, dans le cadre noir "ADVENTURE",
       * au lieu d'être superposées sur l'image (ennemi) ou plus bas dans
       * le panneau joueur (Soreal_Idle_UI.html). Créées vides une seule
       * fois ; overlay_ ci-dessus se contente de montrer/masquer la ligne
       * ennemie, mettreAJourJeuIdleLocalV7_ (Soreal_Idle_UI.html, tick
       * 100ms) reste l'unique écrivain du contenu (mêmes id/classes
       * qu'avant, jamais renommés) — voir son commentaire pour le détail.
       */
      +'<div class="soreal-idle-v79-adventure-copy">'
      +  '<h2>'+html_(zone.name||zone.id)+'</h2>'
      +'</div>'
      +'<div class="soreal-idle-v79-arena">'
      +  '<div class="soreal-idle-v79-adventure-media"><div class="soreal-idle-v79-adventure-fallback">🗺️</div></div>'
      +  '<div class="soreal-idle-v79-tenues-v1" role="group" aria-label="Configurations d’équipement"></div>'
      +  '<div class="soreal-idle-v79-combat-health">'
      +    '<div class="soreal-idle-v79-card-health soreal-idle-v79-adventure-enemy-row" style="visibility:hidden">'
      +      '<div class="soreal-idle-v79-health-track-v200">'
      +        '<div id="sorealIdleAdventureFightBarV1" class="soreal-idle-bossbar-v7 soreal-idle-v79-health-fill-v200" style="width:0%"></div>'
      +        '<div id="sorealIdleAdventureFightPvV1" class="soreal-idle-v79-adventure-mob-pv soreal-idle-v79-health-label-v200"></div>'
      +      '</div>'
      +    '</div>'
      +    '<div class="soreal-idle-v79-card-health soreal-idle-v79-player-health">'
      +      '<div class="soreal-idle-v79-health-track-v200">'
      +        '<div id="sorealIdleAdventureJoueurBarV1" class="soreal-idle-playerbar-v15 soreal-idle-v79-health-fill-v200" style="width:0%"></div>'
      +        '<div id="sorealIdleAdventureJoueurPvLabelV1" class="soreal-idle-adventure-player-pv-label-v1 soreal-idle-v79-health-label-v200"></div>'
      +      '</div>'
      +    '</div>'
      +  '</div>'
      +  '<div class="soreal-idle-v79-stats-grid">'
      +    '<div class="soreal-idle-v79-player-card soreal-idle-v79-stat-card">'
      +      '<div class="soreal-idle-v79-card-name"></div>'
      +      '<div class="soreal-idle-v79-stat-lines">'
      +        '<div data-player-stat="power"><span class="soreal-idle-v79-stat-label">Puissance</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base"></b><b class="soreal-idle-v79-stat-bonus"></b><b class="soreal-idle-v79-stat-bloque"></b><b class="soreal-idle-v79-stat-cube"></b><b class="soreal-idle-v79-stat-cube-bloque"></b></span><b class="soreal-idle-v79-info-btn" role="button" tabindex="0" data-info-stat="power" title="Détail de la provenance" aria-label="Détail">i</b></div>'
      +        '<div data-player-stat="toughness"><span class="soreal-idle-v79-stat-label">Endurance</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base"></b><b class="soreal-idle-v79-stat-bonus"></b><b class="soreal-idle-v79-stat-bloque"></b><b class="soreal-idle-v79-stat-cube"></b><b class="soreal-idle-v79-stat-cube-bloque"></b></span><b class="soreal-idle-v79-info-btn" role="button" tabindex="0" data-info-stat="toughness" title="Détail de la provenance" aria-label="Détail">i</b></div>'
      +        '<div data-player-stat="hp"><span class="soreal-idle-v79-stat-label">PV Max</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base"></b><b class="soreal-idle-v79-stat-bonus"></b><b class="soreal-idle-v79-stat-bloque"></b></span><b class="soreal-idle-v79-info-btn" role="button" tabindex="0" data-info-stat="hp" title="Détail de la provenance" aria-label="Détail">i</b></div>'
      +        '<div data-player-stat="regen"><span class="soreal-idle-v79-stat-label">Regen PV/s</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base"></b><b class="soreal-idle-v79-stat-bonus"></b><b class="soreal-idle-v79-stat-bloque"></b></span><b class="soreal-idle-v79-info-btn" role="button" tabindex="0" data-info-stat="regen" title="Détail de la provenance" aria-label="Détail">i</b></div>'
      +        '<div data-player-stat="drop"><span class="soreal-idle-v79-stat-label">Multiplicateur de drop</span><span class="soreal-idle-v79-stat-value"><b class="soreal-idle-v79-stat-base"></b><b class="soreal-idle-v79-stat-bonus"></b></span></div>'
      +      '</div>'
      +    '</div>'
      +    '<div class="soreal-idle-v79-enemy-card soreal-idle-v79-stat-card" style="visibility:hidden">'
      +      '<div class="soreal-idle-v79-card-name"></div>'
      +      '<div class="soreal-idle-v79-stat-lines">'
      +        '<div><span class="soreal-idle-v79-stat-label">Puissance</span><span class="soreal-idle-v79-stat-value"><b data-enemy-stat="power"></b></span></div>'
      +        '<div><span class="soreal-idle-v79-stat-label">Endurance</span><span class="soreal-idle-v79-stat-value"><b data-enemy-stat="toughness"></b></span></div>'
      +        '<div><span class="soreal-idle-v79-stat-label">PV Max</span><span class="soreal-idle-v79-stat-value"><b data-enemy-stat="hp"></b></span></div>'
      +        '<div><span class="soreal-idle-v79-stat-label">Regen PV/s</span><span class="soreal-idle-v79-stat-value"><b data-enemy-stat="regen"></b></span></div>'
      +        '<div><span class="soreal-idle-v79-stat-label">Type</span><span class="soreal-idle-v79-stat-value"><b data-enemy-stat="type"></b></span></div>'
      +      '</div>'
      +    '</div>'
      +  '</div>'
      +'</div>';

    /*
     * Norman (2026-09-15) : "je veux le menu déroulant des zones tout en
     * haut, au-dessus de l'image de combat." + "je veux la barre de vie du
     * joueur en dessous de la barre de vie de l'ennemi." Le décor/ennemi
     * (avec sa barre de PV superposée, voir overlay_ ci-dessus) était
     * toujours placé en TÊTE de page (root.prepend), avant même le menu de
     * zone. Inséré maintenant juste avant la section Combat (repérée par le
     * panneau joueur .soreal-idle-adventure-player-panel-v1, toujours
     * présent dès qu'une zone est sélectionnée) : le menu de zone (rendu
     * avant cette section dans pageAventureIdleV28_) reste au-dessus.
     *
     * Correctif 2026-09-18 : .soreal-idle-adventure-player-panel-v1 n'est
     * plus enveloppé dans un .soreal-idle-section-v8 (retiré, "⚔️
     * Tutoriel SOREAL" supprimé) — .closest('.soreal-idle-section-v8')
     * ne trouvait donc plus rien et faisait silencieusement retomber ce
     * décor en tête de page (root.prepend, au-dessus du menu de zone,
     * régression du correctif du 2026-09-15 ci-dessus). Le panneau
     * joueur est maintenant un élément direct de `root` : utilisé
     * directement comme repère d'insertion, sans .closest().
     */
    var combatSection=root.querySelector('.soreal-idle-adventure-player-panel-v1');
    if(combatSection&&combatSection.parentNode===root){
      root.insertBefore(block,combatSection);
    }else{
      root.prepend(block);
    }
  }


  /* ---------- détail de la provenance d'une statistique (le « i ») ---------- */
  var derniereAdv_=null;
  var LIB_STAT_V1={power:'Puissance',toughness:'Endurance',hp:'PV Max',regen:'Regen PV/s'};
  var LIB_SOURCE_V1={defi:'Défis',perk:'Perks',quirk:'Quirks',souhait:'Souhaits',set:'Bonus de set',barbe:'Barbes',labo:'Labos',ngu:'NGU',hack:'Hacks',avance:'Entraînement avancé',cartes:'Cartes',macguffins:'MacGuffins'};
  var LIB_PLAT_V1={fruit:'Fruit d’Aventure',perk:'Perk (bonus fixe)',pilule:'Pilule de fer'};
  function fermerDetailStat_(){var d=document.getElementById('sorealIdleStatDetailV1');if(d)d.remove();}
  function ouvrirDetailStat_(key){
    var a=derniereAdv_;if(!a||!LIB_STAT_V1[key])return;
    var det=a.statsDetail&&a.statsDetail[key]?a.statsDetail[key]:null;
    var prec=key==='regen'?2:0,total=number_(a.stats&&a.stats[key]);
    var l=[];
    function ligne(lib,txt,cl){l.push('<div class="sd-l'+(cl?' '+cl:'')+'"><span>'+html_(lib)+'</span><b>'+html_(txt)+'</b></div>');}
    if(det){
      ligne('Base','+'+format_(det.base,prec));
      if(number_(det.equipement)>0)ligne('Équipement','+'+format_(det.equipement,prec));
      if(number_(det.cube)>0)ligne('Cube','+'+format_(det.cube,prec),'sd-cube');
      if(number_(det.permanent)>0)ligne('Bonus permanents','+'+format_(det.permanent,prec));
      Object.keys(det.plats||{}).forEach(function(k){var v=number_(det.plats[k]);if(v>0&&LIB_PLAT_V1[k])ligne(LIB_PLAT_V1[k],'+'+format_(v,prec));});
      var somme=number_(det.base)+number_(det.equipement)+number_(det.cube)+number_(det.permanent)+number_(det.plat);
      ligne('Sous-total',format_(somme,prec),'sd-st');
      var m=number_(det.multiplicateur);
      if(m>1.0000001||m<0.9999999){
        l.push('<div class="sd-t">Multiplicateur</div>');
        (det.sources||[]).forEach(function(s){if(s&&LIB_SOURCE_V1[s[0]])ligne(LIB_SOURCE_V1[s[0]],'×'+format_(s[1],2));});
        ligne('Multiplicateur total','×'+format_(m,2),'sd-st');
      }
    }
    var bl=a.statsEquipementBloque&&number_(a.statsEquipementBloque[key])>0?number_(a.statsEquipementBloque[key]):0;
    if(bl>0)ligne('Équipement bloqué par le défi','(+'+format_(bl,prec)+')','sd-bloque');
    ligne('Total',format_(total,prec),'sd-total');
    fermerDetailStat_();
    var d=document.createElement('div');d.id='sorealIdleStatDetailV1';d.className='sd-fond';
    d.innerHTML='<div class="sd-carte" role="dialog" aria-label="Détail"><div class="sd-tete"><h4>'+html_(LIB_STAT_V1[key])+'</h4><small>Détail</small><button type="button" class="sd-x" aria-label="Fermer">×</button></div>'+l.join('')+'</div>';
    d.addEventListener('click',function(e){if(e.target===d||(e.target.closest&&e.target.closest('.sd-x')))fermerDetailStat_();});
    document.body.appendChild(d);
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('.soreal-idle-v79-info-btn'):null;
    if(b){e.stopPropagation();ouvrirDetailStat_(b.getAttribute('data-info-stat'));}
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')fermerDetailStat_();
    else if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.classList&&e.target.classList.contains('soreal-idle-v79-info-btn')){e.preventDefault();ouvrirDetailStat_(e.target.getAttribute('data-info-stat'));}
  });

  /* Raccourcis des configurations d'équipement à droite de l'image (Norman, 2026-12-01 : « les icônes des tenues sur la droite de l'image du boss, pour savoir quand les activer ou les désactiver tout en voyant le boss »). Mêmes actions et même mise en avant que la ligne fine de l'Inventaire (modules/inventory-configs-v1.js) ; seules les configurations déjà enregistrées apparaissent. */
  function tenues_(root,state){
    var cont=root.querySelector('.soreal-idle-v79-tenues-v1');if(!cont)return;
    var C=window.__SOREAL_IDLE_INV_CONFIGS_V1__;
    var s=state&&state.systemes&&state.systemes.inventoryAuto;
    var h='';
    if(C&&s&&Array.isArray(s.loadouts)){
      var nb=Math.max(0,Math.floor(number_(s.loadoutSlots)));
      for(var i=0;i<nb&&i<s.loadouts.length;i++){
        var lo=s.loadouts[i];
        if(!lo||lo.vide||!(lo.items&&lo.items.length))continue;
        var actif=s.loadoutActif!==undefined&&s.loadoutActif!==null&&Math.floor(number_(s.loadoutActif))===i;
        var nom=lo.name?String(lo.name):'Configuration '+(i+1);
        h+='<button type="button" class="ic-tenue'+(actif?' ic-actif':'')+'" aria-pressed="'+(actif?'true':'false')+'" title="'+html_(nom)+'" aria-label="'+(actif?'Désactiver : ':'Équiper : ')+html_(nom)+'" onclick="window.__inventaireAutoConfigV1__(\'equiper\','+i+')">'+C.svg(lo.icon||'')+'</button>';
      }
    }
    if(cont.__sigV1!==h){cont.__sigV1=h;cont.innerHTML=h;}
  }
  function render_(){
    var root=root_();if(!adventurePage_(root))return;
    runtime=window.__SOREAL_IDLE_RUNTIME_V1__||runtime;
    if(!runtime||!runtime.getState)return;
    runtime.getState(false).then(function(state){
      if(root_()!==root||!adventurePage_(root))return;
      var a=adventure_(state);
      if(!a)return;
      derniereAdv_=a;
      scene_(root,a);
      overlay_(root,a);
      stats_(root,a);
      tenues_(root,state);
    }).catch(function(){});
  }
  function schedule_(){clearTimeout(timer);timer=setTimeout(render_,60);}
  function style_(){
    if(document.getElementById('soreal-idle-adventure-scene-v79-style'))return;
    /*
     * Norman (2026-09-17) : "il faut réduire le cadre par rapport à
     * l'image dans aventure." Cause confirmée : le cadre précédent était
     * une large boîte paysage (largeur pleine, hauteur clampée jusqu'à
     * 590px) pensée pour un futur fond de zone haute résolution — les
     * vraies images de monstre (idle/aventure/) sont carrées (184x184
     * confirmé), donc beaucoup d'espace mort de chaque côté avec
     * object-fit:contain. Cadre passé à un vrai carré (aspect-ratio:1/1,
     * plafonné en largeur) qui colle exactement au format des images.
     */
    var st=document.createElement('style');st.id='soreal-idle-adventure-scene-v79-style';st.textContent='\
      .soreal-idle-v79-adventure-scene{position:relative;overflow:hidden;margin:0 0 14px;border:1px solid color-mix(in srgb,var(--nav-color,#22c55e) 22%,rgba(166,188,229,.16));border-radius:20px;background:linear-gradient(180deg,#121b2b,#0d1523);box-shadow:0 16px 34px rgba(3,8,18,.30),0 0 26px color-mix(in srgb,var(--nav-color,#22c55e) 8%,transparent)}\
      .soreal-idle-v79-arena{display:flex;flex-direction:column;align-items:stretch;gap:7px;padding:8px 10px 10px}.soreal-idle-v79-adventure-media{align-self:center;max-width:380px}.soreal-idle-v79-combat-health{display:grid;gap:5px;max-width:620px;width:100%;margin:0 auto}.soreal-idle-v79-combat-health .soreal-idle-v79-card-health{margin:0;padding:0 2px;text-align:center}.soreal-idle-v79-combat-health .soreal-idle-playerbar-wrap-v15,.soreal-idle-v79-combat-health .soreal-idle-bossbar-wrap-v7{width:100%;max-width:none}.soreal-idle-v79-stats-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;max-width:620px;width:100%;margin:0 auto}.soreal-idle-v79-adventure-media{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:1/1;background:#05080d;border-radius:14px;overflow:hidden;border:1px solid rgba(166,188,229,.10);box-shadow:inset 0 0 0 1px rgba(255,255,255,.02)}.soreal-idle-v79-adventure-fallback{display:grid;place-items:center;font-size:72px;color:#8590a5;width:100%;height:100%}\
      .soreal-idle-v79-adventure-copy{padding:7px 12px;border-bottom:1px solid rgba(166,188,229,.10);background:linear-gradient(135deg,color-mix(in srgb,var(--nav-color,#22c55e) 18%,#202d45),#182236 64%,#121b2b);font-family:"Segoe UI Variable Display","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif}.soreal-idle-v79-adventure-copy span{font-size:12px;font-weight:800;letter-spacing:.16em;color:color-mix(in srgb,var(--nav-color,#22c55e) 82%,#ffffff);text-shadow:0 0 14px color-mix(in srgb,var(--nav-color,#22c55e) 30%,transparent)}.soreal-idle-v79-adventure-copy h2{margin:3px 0 0;color:#f4f7ff;font-size:18px;font-weight:750;letter-spacing:.015em}\
      .soreal-idle-v79-stat-bloque,.soreal-idle-v79-stat-cube-bloque{margin-left:0!important;text-decoration:line-through;text-decoration-thickness:2px;opacity:.6;font-weight:800!important}.soreal-idle-v79-stat-bloque{color:#55e188!important}.soreal-idle-v79-stat-cube-bloque{color:#a98cff!important}.soreal-idle-v79-stat-card{display:flex;flex-direction:column;min-width:0;padding:9px 10px 8px;background:linear-gradient(155deg,#26344f 0%,#1b273d 55%,#162136 100%);color:#dce5f3;border:1px solid rgba(166,188,229,.16);border-radius:16px;box-shadow:0 10px 24px rgba(5,9,18,.24),inset 0 1px 0 rgba(255,255,255,.04);font-family:"Segoe UI Variable Text","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif;font-size:15px}.soreal-idle-v79-player-card{border-top:3px solid var(--nav-color,#22c55e);box-shadow:0 10px 24px rgba(5,9,18,.24),0 0 18px color-mix(in srgb,var(--nav-color,#22c55e) 8%,transparent),inset 0 1px 0 rgba(255,255,255,.04)}.soreal-idle-v79-enemy-card{border-top:3px solid #d95b68}.soreal-idle-v79-card-name{font-family:"Segoe UI Variable Display","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif;font-weight:800;font-size:15px;line-height:1.2;letter-spacing:.018em;color:#f5f7fc;min-height:34px;padding:1px 0 9px;margin-bottom:8px;border-bottom:1px solid rgba(166,188,229,.10);overflow-wrap:anywhere}.soreal-idle-v79-stat-lines{display:grid;gap:6px;line-height:1.3}.soreal-idle-v79-stat-lines>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px;min-width:0;white-space:nowrap;color:#aebbd4;font-size:14px}.soreal-idle-v79-stat-label{flex:1 1 auto;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis}.soreal-idle-v79-stat-value{display:inline-flex;flex:0 0 auto;align-items:baseline;justify-content:flex-end;gap:0;white-space:nowrap;text-align:right}.soreal-idle-v79-stat-lines b{color:#f4f7ff;font-size:15px;font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:.01em}.soreal-idle-v79-stat-bonus{margin-left:0!important;color:#55e188!important;font-weight:800!important}.soreal-idle-v79-stat-cube{margin-left:0!important;color:#a98cff!important;font-weight:800!important}.soreal-idle-v79-safe-regen{color:#55e188!important;text-shadow:0 0 10px rgba(85,225,136,.20)}.soreal-idle-v79-card-health{margin-top:auto;padding-top:8px;text-align:center}.soreal-idle-v79-stat-card .soreal-idle-playerbar-wrap-v15,.soreal-idle-v79-stat-card .soreal-idle-bossbar-wrap-v7{width:100%;max-width:none}.soreal-idle-v79-stat-card .soreal-idle-adventure-player-pv-label-v1,.soreal-idle-v79-stat-card .soreal-idle-v79-adventure-mob-pv{color:#dce5f3;text-shadow:none;font-family:"Segoe UI Variable Text","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif;font-variant-numeric:tabular-nums}\
      /* Nom du monstre et du joueur sur une seule ligne (Norman 2026-09-26), police reduite au besoin par uneLigneIdleV1_ */\
      .soreal-idle-v79-stat-card .soreal-idle-v79-card-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}\
      @media(max-width:700px){.soreal-idle-v79-arena{gap:5px;padding:6px}.soreal-idle-v79-adventure-media{width:min(100%,250px);margin:auto}.soreal-idle-v79-stat-card{padding:7px 8px}.soreal-idle-v79-card-name{min-height:0;padding-bottom:5px;margin-bottom:4px;font-size:14px}.soreal-idle-v79-stat-lines{gap:2px}.soreal-idle-v79-stat-lines>div{font-size:12px}.soreal-idle-v79-stat-lines b{font-size:12.5px}.soreal-idle-v79-adventure-copy{padding:6px 9px}.soreal-idle-v79-adventure-copy h2{font-size:14px;margin-top:1px}.soreal-idle-v79-adventure-copy span{font-size:11px}.soreal-idle-v79-combat-health{gap:3px}.soreal-idle-v79-adventure-mob-pv,.soreal-idle-v79-stat-card .soreal-idle-adventure-player-pv-label-v1{font-size:12px;margin-bottom:1px}.soreal-idle-v79-stats-grid{gap:5px}}@media(max-width:470px){.soreal-idle-v79-adventure-media{width:min(100%,210px)}.soreal-idle-v79-stats-grid{grid-template-columns:1fr}.soreal-idle-v79-stat-lines>div{font-size:13px;gap:6px}.soreal-idle-v79-stat-lines b{font-size:13.5px}.soreal-idle-v79-card-name{font-size:13px}.soreal-idle-v79-arena{padding:4px}.soreal-idle-v79-adventure-scene{margin-bottom:7px}}\
      /* Téléphone (audit de visibilité 2026-11-17) : nom de la zone coupé (« Zo… ») entre deux flèches de 46 px, et indication de recherche du Coffre coupée : flèches plus étroites, libellé « Zone » au-dessus du nom, nom sur deux lignes au besoin. */\
      @media(max-width:470px){html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="aventure"] .soreal-idle-zone-picker-v1{gap:6px}html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="aventure"] button.soreal-idle-zone-arrow-v1{width:34px;height:46px;flex:0 0 34px}html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="aventure"] .soreal-idle-zone-custom-v1 .team-sort-trigger{gap:6px}html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="aventure"] .soreal-idle-zone-custom-v1 .team-sort-trigger-main{flex-direction:column;align-items:flex-start;gap:0}html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="aventure"] .soreal-idle-zone-custom-v1 .team-sort-trigger-value{white-space:normal;font-size:15px;line-height:1.15;overflow-wrap:anywhere}html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-coffre-v1 .soreal-idle-coffre-recherche-v1{font-size:12.5px;padding:10px}}\
      .soreal-idle-v79-adventure-safe-wrap{position:absolute;inset:0;z-index:1;pointer-events:none;background:#05080d}\
      .soreal-idle-v79-adventure-safe-image{display:none;width:100%;height:100%;object-fit:cover}\
      .soreal-idle-v79-adventure-mob-wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}\
      .soreal-idle-v79-adventure-mob{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 10px 22px rgba(0,0,0,.55))}\
      .soreal-idle-v79-adventure-mob-boss-tag{position:absolute;top:14px;left:50%;transform:translateX(-50%);font-size:14px;font-weight:900;padding:5px 12px;border-radius:999px;background:rgba(255,196,60,.22);color:#ffcf5c;text-shadow:0 1px 3px rgba(0,0,0,.5);z-index:1;white-space:nowrap}\
      .soreal-idle-v79-boss-crown-v1{display:inline-block;margin-right:.32em;filter:drop-shadow(0 0 4px rgba(255,196,60,.75));animation:sorealIdleBossCrownPulseV1 1.8s ease-in-out infinite}\
      @keyframes sorealIdleBossCrownPulseV1{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}\
      .soreal-idle-v79-adventure-mob.impact-boss-v46{animation:sorealIdleBossHitV46 .26s ease-out}\
      \
      .soreal-idle-v79-adventure-enemy-row{display:flex;flex-direction:column;align-items:center;width:100%}\
      .soreal-idle-v79-adventure-mob-pv{font-size:15px;font-weight:900}\
      .soreal-idle-v79-health-track-v200{position:relative;width:100%;height:28px;overflow:hidden;border:2px solid #111827;border-radius:6px;background:linear-gradient(180deg,#f4f7fb 0%,#dce3ec 100%);box-shadow:0 2px 8px rgba(0,0,0,.30),inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(15,23,42,.12)}.soreal-idle-v79-health-track-v200 .soreal-idle-v79-health-fill-v200{position:absolute;left:0;top:0;bottom:0;height:100%!important;border:0!important;border-radius:3px 0 0 3px!important;background:linear-gradient(180deg,#ff5a63 0%,#ef3742 47%,#ce202d 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset -1px 0 0 rgba(84,0,8,.22),0 0 10px rgba(239,55,66,.20)!important}.soreal-idle-v79-player-health .soreal-idle-v79-health-fill-v200{background:linear-gradient(180deg,#62e58d 0%,#22c55e 48%,#159447 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.38),inset -1px 0 0 rgba(4,79,39,.26),0 0 10px rgba(34,197,94,.24)!important}.soreal-idle-v79-health-label-v200{position:absolute!important;inset:0!important;z-index:3!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0 8px!important;color:#fff!important;font-family:\"Segoe UI Variable Display\",\"Segoe UI Variable\",\"Segoe UI\",system-ui,-apple-system,sans-serif!important;font-size:15px!important;font-weight:900!important;letter-spacing:.025em!important;font-variant-numeric:tabular-nums!important;line-height:1!important;text-align:center!important;pointer-events:none!important;text-shadow:0 1px 0 #000,0 0 3px rgba(0,0,0,.95),0 0 6px rgba(0,0,0,.8)!important}@media(max-width:700px){.soreal-idle-v79-health-track-v200{height:26px}.soreal-idle-v79-health-label-v200{font-size:14px!important}}\
    ';document.head.appendChild(st);
  }

  window.__SOREAL_IDLE_ADVENTURE_SCENE_V79_TEST__={currentZone:currentZone_};
  /*
   * Page Aventure qui se redessine à l'entrée (Norman, 2026-10-17 : « Aventure affiche une fraction de seconde l'inventaire avant de montrer le haut de la fenêtre »). La scène (≈ 700 px) n'était insérée qu'environ 130 ms
   * après le rendu de la page (rafraîchissement du runtime puis minuterie de 60 ms) : pendant ce temps le bas de la page, l'inventaire, était à l'écran, puis la scène le repoussait. Un observateur de mutations
   * (exécuté avant la peinture) la construit maintenant tout de suite, dans le même tour, à partir de l'état déjà en mémoire ; la minuterie reste pour les mises à jour suivantes.
   */
  var enConstruction=false;
  function ajoutElementUtile_(lots){
    for(var i=0;i<lots.length;i+=1){
      var ajoutes=lots[i].addedNodes;
      for(var j=0;j<ajoutes.length;j+=1){
        var n=ajoutes[j];
        if(n.nodeType===1&&!(n.classList&&n.classList.contains('nb-suf')))return true;
      }
    }
    return false;
  }
  function observerEntree_(){
    var hote=document.getElementById('app')||document.body;
    if(!hote||typeof MutationObserver==='undefined'){setTimeout(observerEntree_,0);return;}
    new MutationObserver(function(lots){
      if(enConstruction)return;
      /* Audit de fluidité (2026-11-02) : seuls de VRAIS éléments ajoutés peuvent amener la page Aventure ; les spans nb-suf des chiffres colorés (recréés ~30 fois par seconde en combat) ne comptent pas (deux recherches DOM évitées à chaque lot). */
      if(!ajoutElementUtile_(lots))return;
      var root=root_();
      if(!root||!adventurePage_(root)||root.querySelector('.soreal-idle-v79-adventure-scene'))return;
      runtime=window.__SOREAL_IDLE_RUNTIME_V1__||runtime;
      if(!runtime||!runtime.getState)return;
      enConstruction=true;
      render_();
      Promise.resolve().then(function(){return null;}).then(function(){enConstruction=false;});
    }).observe(hote,{childList:true,subtree:true});
  }
  function init_(){
    style_();runtime=window.__SOREAL_IDLE_RUNTIME_V1__||runtime;
    if(runtime&&runtime.onRender)runtime.onRender(schedule_);
    observerEntree_();
    schedule_();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init_,{once:true});else init_();
})();
