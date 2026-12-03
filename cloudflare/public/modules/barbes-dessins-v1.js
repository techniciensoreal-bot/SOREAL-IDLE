/* Dessins des 7 Barbes (menu Barbes). Norman (2026-12-01) : « Dans Desktop\Barbes il y a les 7 barbes différentes. Reproduis-les dans le menu Barbes pour le rendre plus joli et attractif ».
 * Ce sont des dessins ORIGINAUX (SVG, traits noirs sur fond gris comme dans le jeu), pas les images du jeu. Les légendes reprennent les annotations du jeu, traduites.
 * Un dessin n'apparaît que pour une barbe déjà débloquée (le menu ne liste que les pistes débloquées : règle n°2), et il ne dit rien de plus que son nom.
 * Exposé : window.__SOREAL_IDLE_BARBES_DESSINS_V1__ = { svg(id), legendes(id) }, id = identifiant de la piste du moteur (attack, drop, defense, ngu, pp, adventure, gold). */
(function(){
  'use strict';
  var ENCRE='#141414';
  /* Points pseudo-aléatoires reproductibles (jamais de tirage au sort : le dessin ne change pas d'un redessin à l'autre, règle n°4). */
  function points(graine,n,cx,cy,rx,ry,couleurs,rayon){
    var s=graine,out='';
    function r(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;}
    for(var i=0;i<n;i++){
      var a=r()*6.2832,d=Math.sqrt(r());
      out+='<circle cx="'+(cx+Math.cos(a)*d*rx).toFixed(1)+'" cy="'+(cy+Math.sin(a)*d*ry).toFixed(1)+'" r="'+(rayon*(0.6+r()*0.8)).toFixed(2)+'" fill="'+couleurs[Math.floor(r()*couleurs.length)]+'"/>';
    }
    return out;
  }
  function cadre(fond,corps){
    return '<svg class="barbe-svg-v1" viewBox="0 0 300 180" role="img" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
      '<rect x="0" y="0" width="300" height="180" rx="8" fill="'+fond+'"/>'+corps+'</svg>';
  }
  var T='fill="none" stroke="'+ENCRE+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';

  var DESSINS={
    /* Fu Manchu : deux longues moustaches blanches qui tombent de chaque côté de la bouche. */
    attack:function(){
      var m='<path d="M148 100 Q122 88 106 104 Q96 134 104 178 L113 178 Q111 138 120 120 Q132 106 148 106 Z" fill="#f4f4f4" stroke="'+ENCRE+'" stroke-width="2.4" stroke-linejoin="round"/>';
      return cadre('#c9c9c9',
        '<path d="M88 0 Q84 70 98 102 Q150 150 202 102 Q216 70 212 0" '+T+'/>'+
        '<path d="M126 112 Q150 124 174 112" '+T+'/>'+
        m+'<g transform="translate(300 0) scale(-1 1)">'+m+'</g>');
    },
    /* Neckbeard : chapeau feutre, menton couvert de poussière orange de snack. */
    drop:function(){
      return cadre('#c9c9c9',
        '<path d="M112 24 Q150 8 188 24 L194 50 L106 50 Z" fill="#4a4a4a" stroke="'+ENCRE+'" stroke-width="2.4" stroke-linejoin="round"/>'+
        '<rect x="108" y="40" width="84" height="8" fill="#222"/>'+
        '<ellipse cx="150" cy="54" rx="78" ry="11" fill="#5c5c5c" stroke="'+ENCRE+'" stroke-width="2.4"/>'+
        '<path d="M112 62 Q108 128 150 168 Q192 128 188 62" '+T+'/>'+
        points(7,150,150,138,36,30,['#e0702a','#f2a35a','#c4551a','#f7c08a'],1.7));
    },
    /* Reverse Beard (la barbe « à l'envers ») : la barbe couvre le haut de la tête, seule la bouche reste dégagée. */
    defense:function(){
      return cadre('#6e6e6e',
        '<path d="M96 168 Q92 100 100 60 Q112 18 150 16 Q188 18 200 60 Q208 100 204 168" fill="#2a2a2a" stroke="'+ENCRE+'" stroke-width="2.6"/>'+
        points(3,330,150,62,50,42,['#000','#111','#3a3a3a','#555'],1.5)+
        '<rect x="132" y="112" width="36" height="17" fill="#e6e6e6" stroke="'+ENCRE+'" stroke-width="1.6"/>'+
        '<path d="M112 168 Q118 150 150 150 Q182 150 188 168" '+T+'/>');
    },
    /* Beard Cage : une cage de barbe-titane brun rouge, avec sa porte. */
    ngu:function(){
      var R='#5e0b0b',bar='';
      for(var i=0;i<6;i++){var x1=92+i*23,x2=104+i*18.4;bar+='<path d="M'+x1+' 60 L'+x2+' 168" fill="none" stroke="'+R+'" stroke-width="4.2" stroke-linecap="round"/>';}
      return cadre('#c9c9c9',
        '<path d="M96 36 L204 36 L220 62 L80 62 Z" fill="none" stroke="'+R+'" stroke-width="4.4" stroke-linejoin="round"/>'+
        bar+
        '<path d="M104 168 L196 168" fill="none" stroke="'+R+'" stroke-width="5" stroke-linecap="round"/>'+
        '<path d="M132 168 Q134 138 150 138 Q166 138 168 168" fill="#c9c9c9" stroke="'+R+'" stroke-width="3.6"/>'+
        '<path d="M72 78 Q118 28 190 52" fill="none" stroke="'+ENCRE+'" stroke-width="2" opacity=".75"/>');
    },
    /* LadyBeard : deux couettes brunes repliées sur le visage, chouchous rouges, vraie barbe en dessous. */
    pp:function(){
      var c='<path d="M104 66 Q64 70 66 118 Q70 152 112 160 Q96 134 98 112 Q100 90 118 80 Z" fill="#c87b52" stroke="'+ENCRE+'" stroke-width="2.4" stroke-linejoin="round"/>'+
        '<circle cx="106" cy="54" r="12" fill="#e32626" stroke="'+ENCRE+'" stroke-width="2.4"/>';
      return cadre('#c9c9c9',
        '<path d="M104 54 Q100 18 150 18 Q200 18 196 54" '+T+'/>'+
        '<path d="M108 70 Q106 140 150 160 Q194 140 192 70" '+T+'/>'+
        '<path d="M150 20 L150 56" '+T+'/>'+
        points(11,90,150,152,30,13,['#d98a5a','#e8a87c','#b9653a'],1.4)+
        c+'<g transform="translate(300 0) scale(-1 1)">'+c+'</g>');
    },
    /* BEARd : un ours (bear) avec une barbe (beard). */
    adventure:function(){
      var S='stroke="'+ENCRE+'" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"';
      var patte=function(d,pied,fond){return '<path d="'+d+'" fill="'+fond+'" '+S+'/><path d="'+pied+'" fill="#6b2f1e" '+S+'/>';};
      return cadre('#c9c9c9',
        '<path d="M20 170 L280 170" fill="none" stroke="#9a9a9a" stroke-width="2" stroke-dasharray="6 6"/>'+
        /* pattes du fond, plus sombres */
        patte('M96 130 L120 130 L118 162 L92 162 Z','M90 160 L120 160 L120 169 L88 169 Z','#97502f')+
        patte('M184 134 L210 134 L208 162 L180 162 Z','M178 160 L210 160 L210 169 L176 169 Z','#97502f')+
        /* queue */
        '<path d="M250 98 Q270 92 268 108 Q264 116 252 112 Z" fill="#b6694a" '+S+'/>'+
        /* oreille */
        '<path d="M92 70 Q86 48 104 54 Q116 60 112 72 Z" fill="#97502f" '+S+'/>'+
        /* corps et tête : bosse sur les épaules, museau pointé vers la gauche */
        '<path d="M58 104 Q54 92 68 88 L78 82 Q82 68 98 66 Q132 52 174 54 Q224 54 248 84 Q264 106 256 132 Q252 148 236 148 L160 148 Q146 150 132 146 Q106 142 90 126 Q66 118 58 104 Z" fill="#b6694a" '+S+'/>'+
        '<path d="M120 96 Q170 66 232 92 Q244 110 238 128 Q180 146 132 132 Q110 120 120 96 Z" fill="#c98265" opacity=".55"/>'+
        /* pattes de devant, claires */
        patte('M132 136 L158 136 L162 162 L132 162 Z','M126 160 L164 160 L164 169 L124 169 Z','#b6694a')+
        patte('M216 134 L246 134 L250 162 L216 162 Z','M210 160 L252 160 L252 169 L208 169 Z','#b6694a')+
        /* visage : œil, sourcil, truffe, bouche */
        '<circle cx="84" cy="88" r="3" fill="'+ENCRE+'"/>'+
        '<path d="M76 81 Q84 77 92 82" fill="none" stroke="'+ENCRE+'" stroke-width="2.2" stroke-linecap="round"/>'+
        '<ellipse cx="58" cy="102" rx="5" ry="4" fill="'+ENCRE+'"/>'+
        '<path d="M62 108 Q76 114 92 110" fill="none" stroke="'+ENCRE+'" stroke-width="2.2" stroke-linecap="round"/>'+
        /* la barbe sous le museau */
        points(5,120,80,121,17,10,['#5a2e1a','#7a4128','#3e2011','#8e5334'],1.5));
    },
    /* Golden Beard : une liasse de billets scotchée sur la tête, barbe en poils d'or. */
    gold:function(){
      var liasse=function(x,y,a){return '<g transform="translate('+x+' '+y+') rotate('+a+')"><rect x="-17" y="-11" width="34" height="22" rx="3" fill="#53b455" stroke="'+ENCRE+'" stroke-width="2.2"/><circle cx="0" cy="0" r="7" fill="none" stroke="#1d6b21" stroke-width="1.6"/><text x="0" y="5" text-anchor="middle" font-size="13" font-weight="700" fill="#1d6b21" font-family="Arial,sans-serif">$</text></g>';};
      return cadre('#c9c9c9',
        '<path d="M96 18 Q94 100 112 128 Q150 168 188 128 Q206 100 204 18" '+T+'/>'+
        '<path d="M96 58 L204 40" stroke="#d6a98d" stroke-width="12" stroke-linecap="butt" opacity=".92"/>'+
        liasse(140,44,-8)+liasse(170,36,-8)+
        points(9,230,150,142,42,26,['#e8b92a','#f4d155','#c98f12','#fff3a6'],1.8));
    }
  };

  /* Annotations du jeu (traduites). */
  var LEGENDES={
    attack:['Maîtrise l’art de la guerre.','Imprégnée de la puissance de Bruce Lee, Jackie Chan et Ip Man à la fois.','Continue encore 15 mètres plus bas.'],
    drop:['Absence de vie sexuelle.','Poussière de Cheeto gardée pour plus tard.','Barbe parfaitement fusionnée avec les poils du torse, pour un effet symbiotique.'],
    defense:['Plutôt difficile à voir.','Connue sous le nom de « la Zone interdite ».'],
    ngu:['Construite en alliages de barbe-titane triple tressée.','Protège à 360° contre les ennemis.','Une vraie porte de barbe !'],
    pp:['Chouchou rouge vif pour plus de mignonnerie.','Couettes repliées sur le visage pour multiplier l’intensité de la barbe par 3.','Elle fait aussi pousser une vraie barbe.'],
    adventure:['C’est un ours.','Il a aussi une barbe.'],
    gold:['Liasse de billets scotchée sur la tête, sans rapport avec la barbe.','Cheveux faits d’or 24 carats.']
  };

  /* Moustache à la Dalí, dorée : décor du titre du menu. */
  function ornement(){
    var m='<path d="M60 26 Q44 8 22 14 Q8 20 8 34 Q16 24 28 24 Q42 26 50 36 Q56 42 60 38 Z" fill="url(#bm-or)" stroke="#2a130c" stroke-width="2.2" stroke-linejoin="round"/>';
    return '<svg class="barbes-ornement-v1" viewBox="0 0 120 46" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bm-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4426"/><stop offset=".55" stop-color="#3b1b0e"/><stop offset="1" stop-color="#1b0b07"/></linearGradient></defs>'+m+'<g transform="translate(120 0) scale(-1 1)">'+m+'</g></svg>';
  }

  /*
   * Barres d'avancement : chaque barre porte la fraction du niveau en cours (data-p) et la durée d'un niveau (data-t, 0 = arrêtée), toutes deux calculées par le moteur. L'animation ne fait que prolonger cette valeur
   * entre deux synchros ; elle est recalée après chaque redessin (règle n°4), sans minuterie.
   */
  function animerBarres(){
    var barres=document.querySelectorAll('[data-barbe-barre]');
    for(var i=0;i<barres.length;i++){
      var barre=barres[i],plein=barre.firstElementChild;
      if(!plein||!plein.animate)continue;
      var p=Math.min(1,Math.max(0,Number(barre.getAttribute('data-p'))||0)),t=Number(barre.getAttribute('data-t'))||0;
      if(plein.__anim){plein.__anim.cancel();plein.__anim=null;}
      /* Un niveau plus court qu'un quart de seconde : barre pleine, sans clignoter. */
      if(t>0&&t<0.25){plein.style.transform='scaleX(1)';continue;}
      plein.style.transform='scaleX('+p+')';
      if(!(t>0))continue;
      plein.__anim=plein.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:t*1000,iterations:Infinity});
      plein.__anim.currentTime=p*t*1000;
    }
  }
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(function(){try{animerBarres();}catch(_e){}});

  window.__SOREAL_IDLE_BARBES_DESSINS_V1__={
    svg:function(id){var f=DESSINS[id];return f?f():'';},
    legendes:function(id){return LEGENDES[id]||[];},
    ornement:ornement
  };
})();
