/* Dessins des 7 Barbes (menu Barbes). Norman (2026-12-01) : « Dans Desktop\Barbes il y a les 7 barbes différentes. Reproduis-les dans le menu Barbes pour le rendre plus joli et attractif ».
 * Ce sont des dessins ORIGINAUX (SVG, traits noirs sur fond gris comme dans le jeu), pas les images du jeu. Les annotations du jeu sont traduites et écrites dans le dessin, avec leurs traits (Norman, 2026-12-03 : « Ils doivent être pareil »), sur le même gris clair.
 * Un dessin n'apparaît que pour une barbe déjà débloquée (le menu ne liste que les pistes débloquées : règle n°2), et il ne dit rien de plus que son nom.
 * Exposé : window.__SOREAL_IDLE_BARBES_DESSINS_V1__ = { svg(id), legendes(id) }, id = identifiant de la piste du moteur (attack, drop, defense, ngu, pp, adventure, gold). */
(function(){
  'use strict';
  var ENCRE='#080808',GRIS='#c9c9c9';
  /* Grain de poils : un seul tracé par couleur (des centaines de petits carrés), reproductible (jamais de tirage au sort : le dessin ne change pas d'un redessin à l'autre, règle n°4). */
  function grain(graine,n,x,y,l,h,couleur,c){
    var s=graine,d='';
    function r(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;}
    for(var i=0;i<n;i++)d+='M'+(x+r()*l).toFixed(1)+' '+(y+r()*h).toFixed(1)+'h'+c+'v'+c+'h-'+c+'z';
    return '<path d="'+d+'" fill="'+couleur+'"/>';
  }
  function cadre(corps){
    return '<svg class="barbe-svg-v1" viewBox="0 0 300 180" role="img" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
      '<rect x="0" y="0" width="300" height="180" rx="8" fill="'+GRIS+'"/>'+corps+'</svg>';
  }
  /*
   * Chaque barbe est tracée dans les coordonnées de l'image du jeu, puis ramenée dans le cadre de 300 × 180 : x = (xImage − cx) × k + 150, y = (yImage − sy) × k + oy.
   * Les annotations (texte et trait) sont dans le dessin comme dans le jeu ; une ligne = une entrée du dictionnaire anglais.
   */
  function vue(k,cx,sy,oy){
    var X=function(x){return ((x-cx)*k+150).toFixed(1);},Y=function(y){return ((y-sy)*k+oy).toFixed(1);};
    return {
      k:k,
      forme:function(corps){return '<g transform="translate('+(150-cx*k).toFixed(2)+' '+(oy-sy*k).toFixed(2)+') scale('+k+')">'+corps+'</g>';},
      /* trait noir d'épaisseur constante à l'écran */
      T:function(d,fond,e){return '<path d="'+d+'" fill="'+(fond||'none')+'" stroke="'+ENCRE+'" stroke-width="'+((e||2.3)/k).toFixed(1)+'" stroke-linecap="round" stroke-linejoin="round"/>';},
      trait:function(x1,y1,x2,y2){return '<path d="M'+X(x1)+' '+Y(y1)+' L'+X(x2)+' '+Y(y2)+'" fill="none" stroke="'+ENCRE+'" stroke-width="1.5"/>';},
      note:function(x,y,lignes,aDroite){
        return lignes.map(function(t,i){
          return '<text x="'+X(x)+'" y="'+(Number(Y(y))+i*8.2).toFixed(1)+'"'+(aDroite?' text-anchor="end"':'')+' font-family="Rubik,Arial Narrow,Arial,sans-serif" font-size="6.8" font-weight="800" fill="'+ENCRE+'" style="text-transform:uppercase">'+t+'</text>';
        }).join('');
      }
    };
  }

  /* Annotations du jeu (traduites), découpées comme à l'écran. */
  var NOTES={
    attack:[['Maîtrise l’art','de la guerre'],['Imprégnée de la','puissance de Bruce','Lee, Jackie Chan et','Ip Man à la fois'],['Continue encore','15 mètres plus bas']],
    drop:[['Absence de','vie sexuelle'],['Poussière de','Cheeto gardée','pour plus tard'],['Barbe fusionnée','aux poils du torse','pour un effet','symbiotique']],
    defense:[['Plutôt difficile','à voir'],['Appelée « la','Zone interdite »']],
    ngu:[['Construite en','alliages triple','tressés de','barbe-titane'],['Protège à 360°','contre les ennemis'],['Une vraie porte','de barbe !']],
    pp:[['Chouchou rouge','vif pour plus','de mignonnerie'],['Couettes repliées','sur le visage pour','tripler la barbe'],['Une vraie barbe','pousse aussi']],
    adventure:[['C’est un ours.'],['Il a aussi','une barbe.']],
    gold:[['Liasse de billets','scotchée sur la','tête. Sans rapport','avec la barbe.'],['Poils en or','24 carats']]
  };

  /* Cou commun aux têtes (deux traits qui s'évasent). */
  function cou(v,g,d){return v.T(g)+v.T(d);}

  var DESSINS={
    /* Fu Manchu : deux longues moustaches blanches qui tombent de chaque côté de la bouche. */
    attack:function(){
      var v=vue(0.49,338,505,180),n=NOTES.attack;
      return cadre(v.forme(
        v.T('M249 207 C248 245 258 295 267 326')+v.T('M427 207 C426 255 418 300 408 330')+
        v.T('M273 345 C287 366 308 386 325 388 L348 388 C368 378 392 368 401 344')+
        v.T('M286 362 C283 383 278 392 267 398')+v.T('M395 360 C395 382 399 391 409 398')+
        v.T('M281 508 C270 470 258 420 256 390 C258 345 266 308 292 297 C305 292 324 296 327 301 C329 312 314 317 297 320 C279 323 272 340 270 358 C264 385 265 400 268 425 C273 455 281 490 285 508','#f2f2f2')+
        v.T('M390 508 C400 470 413 420 416 390 C414 345 405 308 380 297 C368 292 352 295 349 301 C346 312 362 317 378 319 C395 322 402 340 404 358 C409 385 408 400 406 425 C402 455 396 490 395 508','#f2f2f2'))+
        v.trait(252,303,301,308)+v.note(249,304,n[0],true)+
        v.trait(438,277,371,300)+v.note(446,245,n[1])+
        v.trait(435,469,396,495)+v.note(440,455,n[2]));
    },
    /* Neckbeard : grand chapeau, poils brun-rouge sous le menton, poussière orange qui déborde sur le cou. */
    drop:function(){
      var v=vue(0.22,752,965,180),n=NOTES.drop;
      return cadre(v.forme(
        '<clipPath id="barbe-neck-clip"><path d="M572 690 L635 735 L692 782 L760 744 L852 762 L932 702 L917 800 L878 880 L890 965 L620 965 L636 878 L590 800 Z"/></clipPath>'+
        '<g clip-path="url(#barbe-neck-clip)">'+grain(41,620,570,700,365,265,'#6e2c24',7)+grain(43,260,570,730,365,235,'#8d4a3c',6)+grain(47,260,635,848,245,72,'#d2621f',8)+grain(53,90,660,872,200,42,'#f08a3a',7)+'</g>'+
        v.T('M551 525 C546 600 560 710 592 790 C628 872 692 930 752 930 C820 930 882 868 915 790 C946 705 958 620 964 522')+
        cou(v,'M635 866 C631 920 607 945 568 956','M888 856 C890 912 900 940 921 956')+
        v.T('M595 398 C530 408 480 445 482 475 C484 505 520 516 556 521 C610 537 690 545 752 545 C835 545 915 534 970 515 C1010 500 1032 480 1029 460 C1022 425 975 404 918 400')+
        v.T('M650 272 L570 440 C635 464 695 478 752 478 C815 478 880 464 935 450 L865 272')+
        v.T('M706 301 C745 305 780 296 800 276'))+
        v.trait(955,428,1044,406)+v.note(1062,415,n[0])+
        v.trait(508,872,678,872)+v.note(486,828,n[1],true)+
        v.trait(882,936,980,878)+v.note(995,822,n[2]));
    },
    /* Reverse Beard (la barbe « à l'envers ») : tête entière, barbe en grain sous le front, petit rectangle dégagé à la place de la bouche. Coordonnées de l'image de 300 × 159. */
    defense:function(){
      var v=vue(1,150,0,21),n=NOTES.defense;
      var tete='M140 14 C158 14 175 24 182 36 C188 46 189 56 189 66 C189 88 186 102 182 113 C176 132 166 146 152 153 C147 155.5 141 155.5 136 153 C122 147 111 134 105 119 C99 102 95.5 84 95.5 66 C95.5 44 101 30 114 21 C121 16 130 14 140 14 Z';
      return cadre(v.forme(
        '<clipPath id="barbe-envers-clip"><path d="'+tete+'"/></clipPath>'+
        '<g clip-path="url(#barbe-envers-clip)">'+
          '<path d="M90 40 L102 38 L116 40 L132 38 L150 39.5 L166 37.5 L180 39 L194 38 L194 160 L90 160 Z" fill="#1b1c1b"/>'+
          grain(3,1500,94,40,96,116,'#050505',1.3)+
          grain(7,900,94,40,96,116,'#3a3b3a',1.1)+
          grain(13,480,94,40,96,116,'#5a5c5a',0.9)+
          grain(17,150,94,35,96,6,'#242524',0.9)+
          grain(23,34,102,112,8,34,'#3d0f0c',1)+grain(29,22,114,143,52,12,'#3d0f0c',0.9)+
        '</g>'+
        v.T(tete)+
        cou(v,'M115 137 C114.5 147 109 154 99.5 158','M172 137 C172.5 147 175 153 180.5 158')+
        '<rect x="131" y="96" width="20.5" height="12" fill="'+GRIS+'"/>')+
        v.trait(205,51,156,61)+v.note(208,47,n[0])+
        v.trait(77,101.5,138,103.5)+v.note(74,99,n[1],true));
    },
    /* Beard Cage : une cage de barbe-titane brun très foncé, au trait bombé, par-dessus la tête, avec sa porte. */
    ngu:function(){
      var v=vue(0.36,850,790,180),n=NOTES.ngu,R='#450303',graine=61;
      /* trait « à la bombe » : un trait plein puis des éclaboussures le long du segment */
      function bombe(x1,y1,x2,y2,e){
        var s=graine+=7,d='',i,t;
        function r(){s=(s*1664525+1013904223)%4294967296;return s/4294967296;}
        for(i=0;i<70;i++){t=r();d+='M'+(x1+(x2-x1)*t+(r()-0.5)*e*2.1).toFixed(0)+' '+(y1+(y2-y1)*t+(r()-0.5)*e*1.6).toFixed(0)+'h5v5h-5z';}
        return '<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" fill="none" stroke="'+R+'" stroke-width="'+e+'" stroke-linecap="round"/><path d="'+d+'" fill="'+R+'"/>';
      }
      var barres=[[686,470,733,752],[720,470,750,752],[756,470,772,752],[795,470,803,652],[850,470,848,652],[911,470,886,752],[951,470,921,752],[996,470,956,752]];
      return cadre(v.forme(
        v.T('M770 756 C728 712 716 610 722 540 C730 458 770 418 836 415 C905 418 950 465 956 540 C962 625 944 712 908 756')+
        cou(v,'M770 756 C766 774 750 780 730 785','M908 756 C912 772 928 778 946 782')+
        bombe(676,466,722,420,17)+bombe(722,420,800,392,17)+bombe(800,392,920,398,17)+bombe(920,398,1000,466,17)+bombe(676,468,1000,468,19)+
        barres.map(function(b){return bombe(b[0],b[1],b[2],b[3],15);}).join('')+
        bombe(796,662,878,662,15)+bombe(796,662,796,752,15)+bombe(878,662,878,752,15)+
        bombe(734,755,956,750,26)+bombe(745,775,940,772,14)+
        '<circle cx="814" cy="702" r="9" fill="'+R+'"/>')+
        v.trait(668,533,696,531)+v.note(442,486,n[0])+
        v.trait(900,553,1012,550)+v.note(1022,546,n[1])+
        v.trait(664,694,790,696)+v.note(442,676,n[2]));
    },
    /* LadyBeard : deux couettes brunes repliées sous la bouche, chouchous rouges, vraie barbe en dessous. */
    pp:function(){
      var v=vue(0.205,755,965,176),n=NOTES.pp,C='#bb7755';
      var couette='M578 345 C480 368 388 398 370 478 C360 530 366 640 390 698 C428 782 505 836 600 848 C655 854 700 828 736 807 L640 801 C590 800 560 786 530 742 C494 690 490 640 492 580 C496 492 525 440 582 396 Z';
      return cadre(v.forme(
        grain(71,420,596,722,305,82,'#c0764c',6)+grain(73,300,660,812,190,112,'#c0764c',6)+
        v.T('M750 325 C860 325 930 385 952 480 C968 580 950 700 920 800 C890 868 810 932 752 933 C695 930 628 872 600 800 C570 710 550 600 556 505 C570 385 640 325 750 325 Z')+
        cou(v,'M633 862 C629 920 606 945 568 958','M881 860 C883 912 896 944 916 958')+
        v.T(couette,C)+'<g transform="translate(1510 0) scale(-1 1)">'+v.T(couette,C)+'</g>'+
        v.T('M572 375 a43 43 0 1 0 86 0 a43 43 0 1 0 -86 0 Z','#ee1020')+v.T('M852 375 a43 43 0 1 0 86 0 a43 43 0 1 0 -86 0 Z','#ee1020'))+
        v.trait(910,362,1126,354)+v.note(1140,330,n[0])+
        v.trait(870,826,1056,854)+v.note(1068,830,n[1])+
        v.trait(440,889,690,874)+v.note(432,880,n[2],true));
    },
    /* BEARd : un ours (bear) vu de profil, tête à gauche, avec un début de barbe sur le museau. */
    adventure:function(){
      var v=vue(0.215,752,637,98),n=NOTES.adventure;
      return cadre(v.forme(
        v.T('M432 630 C440 615 466 604 474 588 L480 555 L506 530 L494 506 L505 495 L532 495 L553 505 L560 481 L588 478 L606 492 L650 446 C680 436 715 446 762 455 C800 468 832 474 872 461 C905 448 945 446 976 458 C1020 474 1052 502 1066 542 C1082 590 1082 640 1096 702 L1118 728 L1141 746 L1136 774 L1120 812 L1104 826 L1090 820 L1080 794 L1042 766 L1002 744 L982 756 L976 784 L942 800 L900 810 L861 808 L862 791 L890 778 L901 746 L897 712 L872 697 L842 696 L822 705 L822 744 L831 774 L815 800 L790 821 L732 830 L714 820 L719 805 L746 795 L751 774 L741 740 L716 715 L687 700 L652 745 L616 800 L576 821 L520 828 L491 820 L485 802 L500 783 L541 775 L570 732 L606 658 L555 655 L470 660 L444 645 Z','#bb7755',3.6)+
        '<path d="M505 818 Q535 806 575 806 L565 818 L520 822 Z M740 822 L788 800 L806 800 L785 817 Z M900 802 L965 782 L968 790 L935 803 Z M1092 808 L1128 764 L1136 772 L1118 808 L1104 820 Z" fill="#5a2320"/>'+
        grain(83,150,500,592,118,52,'#3a2014',5)+grain(89,70,540,600,70,40,'#140a06',5))+
        v.trait(992,547,1132,537)+v.note(1154,546,n[0])+
        v.trait(497,720,576,632)+v.note(478,726,n[1],true));
    },
    /* Golden Beard : une liasse de billets sous un ruban adhésif en travers du crâne, poils d'or sous le menton. */
    gold:function(){
      var v=vue(0.22,756,965,180),n=NOTES.gold;
      var dollar=function(x,y){return '<text x="'+x+'" y="'+y+'" transform="rotate(40 '+x+' '+y+')" text-anchor="middle" font-family="Arial,sans-serif" font-size="58" font-weight="900" fill="#13752b">$</text>';};
      return cadre(v.forme(
        '<clipPath id="barbe-or-clip"><path d="M578 702 L645 752 L742 852 L828 762 L912 734 L898 862 L858 902 L888 965 L622 965 L648 890 L600 820 Z"/></clipPath>'+
        '<g clip-path="url(#barbe-or-clip)">'+grain(91,640,575,700,340,265,'#f5c21c',8)+grain(93,420,575,780,340,185,'#ffd633',8)+grain(97,200,640,860,240,105,'#e9ad0c',8)+'</g>'+
        v.T('M752 325 C865 325 935 388 958 480 C970 580 950 700 918 800 C885 870 815 928 755 933 C695 928 630 870 600 800 C570 720 548 610 548 540 C555 410 630 325 752 325 Z')+
        cou(v,'M636 870 C630 925 610 948 570 958','M887 866 C890 915 900 944 921 958')+
        '<path d="M668 428 L668 466 L790 562 L848 512 L848 478 L790 530 Z" fill="#168c30" stroke="#0e5c20" stroke-width="6" stroke-linejoin="round"/>'+
        '<path d="M668 428 L728 375 L848 478 L790 530 Z" fill="#b8ee12" stroke="#168c30" stroke-width="12" stroke-linejoin="round"/>'+
        dollar(722,445)+dollar(790,502)+
        '<path d="M572 668 L718 520 L718 482 L858 345" fill="none" stroke="#d0ac98" stroke-width="26" stroke-linejoin="round"/>')+
        v.trait(478,512,682,487)+v.note(468,498,n[0],true)+
        v.trait(842,820,1055,825)+v.note(1085,818,n[1]));
    }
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
  /* Compte à rebours « Prochain niveau » : lu sur l'animation de la barre (même horloge), réécrit seulement quand la valeur change ; la minuterie s'arrête dès que la page des barbes n'est plus là. */
  var minuterie=0;
  function decompter(frais){
    minuterie=0;
    var restes=document.querySelectorAll('[data-barbe-reste]'),page=window.__SOREAL_IDLE_BARBES_PAGE_V1__;
    for(var i=0;i<restes.length;i++){
      var el=restes[i],carte=el.closest('.barbe-carte-v1'),plein=carte&&carte.querySelector('[data-barbe-barre] i'),anim=plein&&plein.__anim,t=Number(el.getAttribute('data-t'))||0;
      if(!anim||!page||!(t>0))continue;
      var texte=page.reste(t-((Number(anim.currentTime)||0)/1000)%t);
      if(el.__ecrit!==texte||frais){el.__ecrit=texte;el.textContent=texte;}
    }
    if(restes.length)minuterie=window.setTimeout(decompter,200);
  }
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(function(){try{animerBarres();if(minuterie)window.clearTimeout(minuterie);decompter(true);}catch(_e){}});

  window.__SOREAL_IDLE_BARBES_DESSINS_V1__={
    svg:function(id){var f=DESSINS[id];return f?f():'';},
    /* lignes des annotations écrites dans le dessin (pour la traduction) */
    legendes:function(id){return (NOTES[id]||[]).reduce(function(a,l){return a.concat(l);},[]);},
    ornement:ornement
  };
})();
