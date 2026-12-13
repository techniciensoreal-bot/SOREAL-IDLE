/*
 * SOREAL IDLE — page « Barbes » (Norman, 2026-12-05) : un salon de barbier avec un onglet par ressource (barbes d'Energy : électricité ; barbes de Magic : barbe d'enchanteur),
 * des cadres à franges de poils, les barbes qui poussent mises en évidence (poteaux de barbier qui tournent) et un bouton « Désactiver / Activer toutes les barbes ».
 * Anti-spoil (AGENTS.md règle n°2) : une barbe verrouillée n'apparaît pas ; un onglet n'existe que s'il contient une barbe débloquée.
 * Aucune formule ici : tout vient du moteur (p.info, barbesActives). Dépendances lues à l'exécution : __SOREAL_IDLE_META_HOST_V130__, __SOREAL_IDLE_META_PARTAGE_V130__, __SOREAL_IDLE_BARBES_DESSINS_V1__.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_BARBES_PAGE_V1__)return;

  var CLE='soreal_idle_barbes_onglet_v1';
  function H(){return window.__SOREAL_IDLE_META_HOST_V130__;}
  function emojiNom_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.emojiNomIdleV1_.apply(null,arguments);}
  function D(){return window.__SOREAL_IDLE_BARBES_DESSINS_V1__;}

  var ONGLETS={
    energy:{titre:'Barbes d’Energy',texte:'Elles poussent tant que ta barre d’Energy est pleine, sans rien y placer. Leur vitesse dépend de tes barres et de ta puissance d’Energy.'},
    magic:{titre:'Barbes de Magic',texte:'Elles poussent tant que ta barre de Magic est pleine, sans rien y placer. Leur vitesse dépend de tes barres et de ta puissance de Magic.'}
  };

  /* Emblèmes (dessins originaux) : l'éclair pris dans une barbe pour l'Energy, le chapeau d'enchanteur et sa longue barbe blanche pour la Magic. */
  var EMBLEMES={
    energy:'<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M6 16 Q8 34 20 38 Q32 34 34 16 Q28 22 20 20 Q12 22 6 16 Z" fill="#8a5a34" stroke="#000" stroke-width="2" stroke-linejoin="round"/><path d="M22 2 L12 19 H19 L16 31 L29 13 H21 L26 2 Z" fill="#7dffa8" stroke="#000" stroke-width="2" stroke-linejoin="round"/></svg>',
    magic:'<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path d="M11 19 Q10 33 20 39 Q30 33 29 19 Q25 25 20 23 Q15 25 11 19 Z" fill="#eef2ff" stroke="#000" stroke-width="2" stroke-linejoin="round"/><path d="M8 18 L21 1 Q23 10 32 18 Z" fill="#6a49d6" stroke="#000" stroke-width="2" stroke-linejoin="round"/><path d="M4 19 Q20 14 36 19 Q20 23 4 19 Z" fill="#4a2fb0" stroke="#000" stroke-width="2" stroke-linejoin="round"/><path d="M20 7l1.4 3 3 .4-2.2 2 .6 3-2.8-1.6-2.8 1.6.6-3-2.2-2 3-.4z" fill="#9fe6ff"/></svg>'
  };

  function ressource_(p){return (p&&p.info&&p.info.ressource)==='magic'?'magic':'energy';}
  function lire_(){try{return window.localStorage.getItem(CLE)||'';}catch(_e){return '';}}
  function choisir(r){
    try{window.localStorage.setItem(CLE,r==='magic'?'magic':'energy');}catch(_e){}
    var h=H();
    if(h&&typeof h.rafraichirMenuRacineIdleV28_==='function')h.rafraichirMenuRacineIdleV28_();
  }
  function toutBasculer(active){
    var f=window.__actionMetaIdleV130__;
    if(typeof f==='function')f({action:'toggleAllBeards',active:Boolean(active)});
  }

  function duree_(sec){
    var t=Math.max(0,Math.round(Number(sec)||0));
    var j=Math.floor(t/86400);t-=j*86400;
    var hh=Math.floor(t/3600);t-=hh*3600;
    var mm=Math.floor(t/60);t-=mm*60;
    return (j?j+' j ':'')+((j||hh)?hh+' h ':'')+((j||hh||mm)?mm+' min ':'')+t+' s';
  }
  /* Temps RESTANT avant le niveau suivant (la durée d'un niveau entier ne bouge pas : Norman, 2026-12-13, « le timer ne diminue pas »). Décompté en direct par barbes-dessins-v1.js. */
  function reste_(sec){return sec<1?'< 1 s':duree_(sec);}
  /* Les chiffres sous la barbe (BeardController::showTooltip) : une ligne par donnée, chaque chiffre dans sa couleur ; l'état ACTIVE / INACTIVE est l'étiquette de la carte. */
  function info_(p){
    var i=p&&p.info;
    if(!i)return '';
    var f=function(v){return H().formatGrandNombreIdleV70_(Number(v)||0,2);};
    var ligne=function(cle,libelle,valeur){return '<span class="barbe-ligne-v1" data-ligne="'+cle+'"><span>'+H().idleHtml_(libelle)+'</span>'+valeur+'</span>';};
    var l='';
    if(i.actif&&i.pleine===false)l+='<span class="barbe-pause-v1">'+H().idleHtml_(i.ressource==='magic'?'En pause : ta barre de Magic n’est pas pleine.':'En pause : ta barre d’Energy n’est pas pleine.')+'</span>';
    if(i.secondsPerLevel!=null){
      var s=Number(i.secondsPerLevel)||0;
      l+=ligne('prochain','Prochain niveau','<b data-barbe-reste data-t="'+s+'">'+reste_(s*(1-Math.min(1,Math.max(0,Number(i.progression)||0))))+'</b>');
    }
    l+=ligne('temp','Bonus temporaire','<b>'+f(i.bonusTemp)+' %</b>');
    l+=ligne('perm','Bonus permanent','<b>'+f(i.bonusPerm)+' %</b>');
    l+='<span class="barbe-rebirth-v1"><span class="barbe-rebirth-titre-v1">Si elle est active au Rebirth</span>'+
      ligne('gain','Niveaux permanents gagnés','<b>+'+H().idleEntier_(i.gagneAuRebirth)+'</b>')+
      ligne('apres','Bonus permanent','<b><i>'+f(i.permAvant)+' %</i> → '+f(i.permApres)+' %</b>')+
    '</span>';
    return '<span class="barbe-info-v1">'+l+'</span>';
  }
  /* Barre d'avancement d'une barbe, au-dessus du dessin comme dans le jeu (BeardController::updateSlider). */
  function barre_(p){
    var i=p&&p.info;
    if(!i)return '';
    return '<span class="barbe-barre-v1" data-barbe-barre data-p="'+(Number(i.progression)||0)+'" data-t="'+(i.actif&&i.pleine!==false?(Number(i.secondsPerLevel)||0):0)+'"><i style="transform:scaleX('+Math.min(1,Math.max(0,Number(i.progression)||0))+')"></i></span>';
  }
  function dessin_(id){
    var d=D(),svg=d?d.svg(id):'';
    return svg?'<span class="barbe-dessin-v1">'+svg+'</span>':'';
  }
  function carte_(p){
    var h=H(),st=p.state||{},i=p.info||{};
    var niveau=h.idleNombre_(st.level)+h.idleNombre_(st.tempLevel)+h.idleNombre_(st.permanentLevel);
    var etat=p.active?(i.pleine===false?'pause':'pousse'):'repos';
    return '<button type="button" class="barbe-carte-v1" data-barbe="'+h.idleHtml_(p.id)+'" data-actif="'+(p.active?1:0)+'" data-etat="'+etat+'" aria-pressed="'+(p.active?'true':'false')+'" onclick="window.__selectionnerPisteMetaIdleV131__(\'beards\',\''+h.idleHtml_(p.id)+'\')">'+
      '<span class="barbe-poteau-v1" aria-hidden="true"></span><span class="barbe-poteau-v1 droite" aria-hidden="true"></span>'+
      '<span class="barbe-etiquette-v1">'+(p.active?'ACTIVE':'INACTIVE')+'</span>'+
      barre_(p)+dessin_(p.id)+
      '<span class="barbe-nom-v1">'+h.idleHtml_(emojiNom_('beards',p.id,p.name||p.id))+' · '+h.formatGrandNombreIdleV70_(niveau)+'</span>'+
      '<small>'+h.idleHtml_(p.effect||'')+'</small>'+
      info_(p)+
      '<span class="barbe-frange-v1" aria-hidden="true"></span>'+
    '</button>';
  }

  function corps(s){
    var h=H(),d=D(),st=s.state||{};
    var pistes=Array.isArray(s.tracks)?s.tracks.filter(function(p){return p&&p.unlocked!==false;}):[];
    var groupes=['energy','magic'].filter(function(r){return pistes.some(function(p){return ressource_(p)===r;});});
    var voulu=lire_();
    var onglet=groupes.indexOf(voulu)!==-1?voulu:(groupes[0]||'energy');
    var places=s.barbesActives||null;
    var actives=places?h.idleEntier_(places.actives):pistes.filter(function(p){return p.active;}).length;
    var nombre=function(v){return h.formatGrandNombreIdleV70_(v||0);};
    return '<div class="barbes-page-v1" data-onglet="'+onglet+'">'+
      '<div class="barbes-titre-v1">'+(d&&d.ornement?d.ornement():'')+'<span>'+h.idleHtml_(s.name||s.id)+'</span>'+(d&&d.ornement?d.ornement():'')+'</div>'+
      (pistes.length?'<button type="button" class="barbes-maitre-v1" data-eteindre="'+(actives>0?1:0)+'" onclick="window.__SOREAL_IDLE_BARBES_PAGE_V1__.toutBasculer('+(actives>0?'false':'true')+')">'+(actives>0?'Désactiver toutes les barbes':'Activer toutes les barbes')+'</button>':'')+
      '<div class="barbes-compte-v1">'+
        (places?'<span>Actives : '+h.idleEntier_(places.actives)+' / '+h.idleEntier_(places.emplacements)+'</span>':'')+
        '<span>Niveau <strong>'+nombre(st.level)+'</strong> · temporaire <strong>'+nombre(st.tempLevel)+'</strong> · permanent <strong>'+nombre(st.permanentLevel)+'</strong></span>'+
      '</div>'+
      (groupes.length?'<div class="barbes-onglets-v1" role="tablist">'+groupes.map(function(r){
        var n=pistes.filter(function(p){return p.active&&ressource_(p)===r;}).length;
        return '<button type="button" role="tab" class="barbes-onglet-v1" data-ressource="'+r+'" aria-selected="'+(r===onglet?'true':'false')+'" onclick="window.__SOREAL_IDLE_BARBES_PAGE_V1__.choisir(\''+r+'\')">'+EMBLEMES[r]+'<span>'+h.idleHtml_(ONGLETS[r].titre)+'</span>'+(n?'<b class="barbes-pastille-v1">'+n+'</b>':'')+'</button>';
      }).join('')+'</div>':'')+
      groupes.map(function(r){
        /* Les deux salons sont dessinés, un seul est montré : « Actives » et les barres restent justes au changement d'onglet. */
        return '<div class="barbes-salon-v1" role="tabpanel" data-ressource="'+r+'"'+(r===onglet?'':' hidden')+'>'+
          '<div class="barbes-groupe-v1">'+h.idleHtml_(ONGLETS[r].texte)+'</div>'+
          '<div class="barbes-grille-v1">'+pistes.filter(function(p){return ressource_(p)===r;}).map(carte_).join('')+'</div>'+
        '</div>';
      }).join('')+
    '</div>';
  }

  window.__SOREAL_IDLE_BARBES_PAGE_V1__={corps:corps,reste:reste_,choisir:choisir,toutBasculer:toutBasculer};
})();
