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
      return cadre('#c9c9c9',
        '<path d="M78 98 Q74 74 104 66 Q132 52 176 62 Q226 62 236 100 Q242 128 232 142 L240 164 L212 164 L204 144 L132 144 L124 164 L96 164 L98 140 Q84 126 78 98 Z" fill="#b6694a" stroke="'+ENCRE+'" stroke-width="2.8" stroke-linejoin="round"/>'+
        '<path d="M96 164 L124 164 M212 164 L240 164" '+T+'/>'+
        '<path d="M84 90 Q80 98 86 104" '+T+'/>'+
        '<circle cx="96" cy="86" r="2.6" fill="'+ENCRE+'"/>'+
        points(5,60,98,112,13,9,['#6b3a22','#8b4f33','#4d2a18'],1.4));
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

  window.__SOREAL_IDLE_BARBES_DESSINS_V1__={
    svg:function(id){var f=DESSINS[id];return f?f():'';},
    legendes:function(id){return LEGENDES[id]||[];}
  };
})();
