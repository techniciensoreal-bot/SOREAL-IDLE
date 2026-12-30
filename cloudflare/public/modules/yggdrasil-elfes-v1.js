/*
 * SOREAL IDLE — page Yggdrasil « elfique » (Norman, 2026-10-06 : « retravaille entièrement la page, elle doit faire penser aux elfes, même disposition que
 * l'Yggdrasil original de NGU Idle : 9 fruits par page, chaque fruit avec son image, les graines et la poop, cadre ITOPOD mélangé aux elfes »).
 *
 * Disposition de l'original : titre, bouton d'aide, onglets « Page 1 / Page 2 », grille 3 x 3 de fruits (nom et tier, barre de croissance, bouton principal
 * Activer / Manger / Récolter, bouton Améliorer, case Poop, choix Manger ou Récolter), puis un bandeau du bas : graines, poop, bonus, « tout manger / récolter »
 * et la case « poop seulement sur les fruits au tier maximum ».
 *
 * Aucune règle de jeu ne change : mêmes actions serveur (activateYggFruit, upgradeYggFruit, useYggFruit, achat Auto-Activate). Les images viennent de R2
 * (dossier idle/yggdrasil/, route /api/idle/media/ygg?name=<id du fruit | seed | poop>) ; tant qu'une image n'existe pas, le fruit garde son dessin (emoji).
 * Anti-spoil (règle n°2) : un fruit encore verrouillé n'apparaît pas, ni la page 2 tant qu'elle est vide, ni un total.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_YGG_V1__)return;

  var PAR_PAGE=9;
  var etat={page:1,aide:false,soloMax:false,choix:{},manquantes:{},chargees:{},pretsVus:null,fermees:{},ouvre:{}};
  function son_(nom,option){var S=window.__SOREAL_IDLE_YGG_SONS_V1__;if(S&&S.jouer)S.jouer(nom,option);}

  function H_(){return window.__SOREAL_IDLE_META_HOST_V130__;}
  function nb_(v){var n=Number(v);return Number.isFinite(n)?n:0;}
  function ent_(v){return Math.max(0,Math.floor(nb_(v)));}
  function grand_(v){var H=H_();return H&&H.formatGrandNombreIdleV70_?H.formatGrandNombreIdleV70_(v):String(Math.floor(nb_(v)));}
  function emoji_(id,nom){
    var I=window.__SOREAL_IDLE_ICONES_V1__;
    var e=I&&I.pour?I.pour('yggdrasil',id,nom):'';
    return e||'🌿';
  }
  function choix_(id){return etat.choix[id]||(etat.choix[id]={mode:'eat',poop:false});}
  /*
   * Manger ou Récolter, fruit par fruit, est MÉMORISÉ (Norman, 2026-10-16) : sur l'appareil, par partie (même principe que le palier du Cube vu). Lu une fois à l'ouverture de la page de la partie en cours,
   * écrit à chaque changement ; seuls les fruits sur « Récolter » sont gardés (Manger est le choix par défaut). Le Poop, lui, se décoche après chaque usage : il n'est pas mémorisé.
   */
  var CLE_MODES_='soreal_idle_ygg_modes_v1:';
  var CLE_SOLO_='soreal_idle_ygg_solomax_v1';
  function chargerModes_(nom){
    nom=String(nom||'');
    if(etat.modesPour===nom)return;
    etat.modesPour=nom;
    var brut=null;
    try{brut=localStorage.getItem(CLE_MODES_+nom);}catch(_e){}
    var memo={};
    try{memo=brut?JSON.parse(brut):{};}catch(_e){memo={};}
    if(!memo||typeof memo!=='object')memo={};
    Object.keys(memo).forEach(function(id){if(memo[id]==='harvest')choix_(id).mode='harvest';});
    /* Case « Poop seulement sur les fruits au tier max » : mémorisée elle aussi (liée au compte, voir prefs-compte-v1.js). */
    var solo=null;try{solo=localStorage.getItem(CLE_SOLO_);}catch(_e){}
    if(solo!==null)etat.soloMax=solo!=='0';
  }
  function sauverModes_(){
    var memo={};
    Object.keys(etat.choix).forEach(function(id){if(etat.choix[id].mode==='harvest')memo[id]='harvest';});
    try{localStorage.setItem(CLE_MODES_+String(etat.modesPour||''),JSON.stringify(memo));}catch(_e){}
  }
  function action_(payload){if(typeof window.__actionMetaV47__==='function')window.__actionMetaV47__(payload);}
  function rafraichir_(){
    var H=H_();
    if(H&&typeof H.rafraichirMenuRacineIdleV28_==='function')H.rafraichirMenuRacineIdleV28_();
  }

  /*
   * Rendu par composants Preact (chantier de fluidité, 2026-11-18, AGENTS.md règle n°4) : la page n'est plus une chaîne HTML comparée au DOM toutes les 4 s mais un arbre de composants (h(), sans JSX) rendu par modules/vdom-pont-v1.js dans un
   * conteneur persistant ; les nœuds du DOM (fruits, images, boutons) restent les mêmes d'un rendu à l'autre, seul ce qui change est touché. Les composants sont PURS : tout ce qui a un effet de bord (sons, portes, mémoire des tailles) se
   * décide dans preparer_(), une fois par rendu, comme avant ; les composants ne font que dessiner le modèle de vue obtenu.
   */
  var P_=window.preact||null;
  var h=P_&&P_.h;
  /* Texte d'un enfant : les chaînes voisines sont FUSIONNÉES en un seul nœud de texte, comme dans l'ancien HTML (les traducteurs travaillent nœud de texte par nœud de texte). */
  function fus_(a){
    var o=[];
    a.forEach(function(x){
      if(x==null||x===false||x==='')return;
      if(typeof x==='string'&&typeof o[o.length-1]==='string')o[o.length-1]+=x;else o.push(x);
    });
    return o;
  }
  /* Image R2 d'un fruit (ou « seed », « poop ») avec dessin de secours ; une image absente n'est plus redemandée pendant la visite. */
  /* La poop a la même image que dans la boutique AP (« Fertilizer », /shop/fertilizer.png). */
  /* La graine a l'image de l'objet « A Giant Seed » (R2 idle/items/Item_0092_A_Giant_Seed.png, via la route des objets). */
  function srcImage_(nom){return nom==='poop'?'/shop/fertilizer.png':nom==='seed'?'/api/idle/media/item?wikiItemId=92':'/api/idle/media/ygg?name='+encodeURIComponent(nom);}
  function Image_(p){
    var nom=p.nom,manque=Boolean(etat.manquantes[nom]);
    /* Image déjà chargée pendant la visite : plus de dessin de secours (pas de clignotement au rafraîchissement des chiffres). */
    return [
      manque||!etat.chargees[nom]?h('span',{class:'ygg-secours'},p.secours):null,
      manque?null:h('img',{class:'ygg-img'+(p.classe?' '+p.classe:''),src:srcImage_(nom),alt:'',loading:'lazy',draggable:false,
        onLoad:function(e){API.imageChargee(nom,e.currentTarget);},onError:function(e){API.imageManquante(nom,e.currentTarget);}})
    ];
  }

  /* ---------- Style ---------- */
  function style_(){
    if(document.getElementById('ygg-style-v1'))return;
    var s=document.createElement('style');s.id='ygg-style-v1';
    s.textContent=[
      '.ygg-page{--or:#f0cc62;--or2:#b8862a;--vert:#2f7a4a;--vert2:#17432a;--nuit:#0f2418;--parch:#f4edc9;container-type:inline-size;max-width:760px;margin:6px auto 18px;font-family:Georgia,"Palatino Linotype",serif;--ygg-titres:\'Cinzel\',Georgia,"Palatino Linotype",serif;color:var(--parch);}',
      /* Cadre général : pierre-forêt à la manière de l'ITOPOD (gros contour noir, ombre décalée) avec quatre anneaux (noir, or, noir, vert), lierre sur les côtés et médaillons en haut et en bas : un cadre fini, sans pièce qui dépasse. */
      '.ygg-cadre{position:relative;padding:calc(3cqw + 12px) calc(3cqw + 12px) calc(3.4cqw + 12px);border:3px solid #000;border-radius:10px;background:radial-gradient(ellipse 5px 3px at 7px 8px,rgba(130,215,130,.85) 96%,transparent) left 5px top 24px/14px 28px repeat-y,radial-gradient(ellipse 5px 3px at 7px 22px,rgba(240,204,98,.75) 96%,transparent) left 5px top 24px/14px 28px repeat-y,linear-gradient(90deg,transparent 6px,rgba(70,150,80,.9) 6px 8px,transparent 8px) left 5px top 0/14px 100% no-repeat,radial-gradient(ellipse 5px 3px at 7px 8px,rgba(130,215,130,.85) 96%,transparent) right 5px top 24px/14px 28px repeat-y,radial-gradient(ellipse 5px 3px at 7px 22px,rgba(240,204,98,.75) 96%,transparent) right 5px top 24px/14px 28px repeat-y,linear-gradient(90deg,transparent 6px,rgba(70,150,80,.9) 6px 8px,transparent 8px) right 5px top 0/14px 100% no-repeat,radial-gradient(ellipse at 20% 0%,rgba(120,200,120,.16),transparent 55%),radial-gradient(ellipse at 90% 100%,rgba(240,204,98,.10),transparent 50%),linear-gradient(160deg,#2c5a38,#183a25 50%,#0f2418);box-shadow:inset 0 0 0 3px #2f7a4a,inset 0 0 0 5px #000,inset 0 0 0 7px #e0b640,inset 0 0 0 9px #000,6px 6px 0 #000,0 0 28px rgba(80,200,120,.28);}',
      '.ygg-cadre::before,.ygg-cadre::after{position:absolute;left:50%;transform:translateX(-50%);padding:.05em .7em;border:3px solid #000;border-radius:999px;font-size:clamp(14px,3.4cqw,22px);line-height:1.2;color:#2b1d00;background:linear-gradient(180deg,#ffe38a,#d9a62f);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),2px 2px 0 #000;}',
      '.ygg-cadre::before{content:"❦ ✦ ❦";top:-.7em}.ygg-cadre::after{content:"❧ ✦ ❧";bottom:-.7em}',
      /* Titre. */
      '.ygg-entete{display:flex;align-items:center;gap:2.4cqw;margin-bottom:2.4cqw;}',
      /* Titre en BRANCHE VIVANTE (Norman, 2026-10-16 : « pas une planche, on dirait le fond du coffre : un truc boisé, arbre, feuilles, plantes ») : un tronçon de branche à bouts arrondis (bordure et ombre suivent le
         contour), écorce striée avec des nœuds, mousse sur le dessus, une touffe de feuilles à chaque bout et une vigne qui pend dessous. Dégradés et dessins SVG statiques seulement. */
      '.ygg-titre{flex:1;min-width:0;position:relative;text-align:center;padding:1.3cqw 9cqw;margin-bottom:12px;border:3px solid #24150a;border-radius:999px;background:linear-gradient(180deg,rgba(132,196,84,.95) 0,rgba(96,160,64,.8) 9%,rgba(70,120,48,0) 30%),radial-gradient(ellipse 9% 28% at 18% 62%,#2b1a0c 0 45%,transparent 50%),radial-gradient(ellipse 6% 22% at 71% 40%,#2b1a0c 0 45%,transparent 50%),repeating-linear-gradient(180deg,rgba(30,16,6,.0) 0 5px,rgba(30,16,6,.28) 5px 6px,rgba(255,220,160,.07) 6px 8px),repeating-linear-gradient(90deg,rgba(30,16,6,.2) 0 2px,transparent 2px 23px,rgba(30,16,6,.14) 23px 24px,transparent 24px 41px),linear-gradient(180deg,#7a5430,#5b3d22 55%,#3e2915);box-shadow:inset 0 2px 0 rgba(255,225,170,.28),inset 0 -4px 0 rgba(20,10,3,.45),3px 4px 0 rgba(0,0,0,.8);}',
      '.ygg-feu{position:absolute;top:50%;width:19%;max-width:92px;min-width:54px;transform:translateY(-50%);pointer-events:none;}',
      '.ygg-feu svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(1px 2px 0 rgba(0,0,0,.65));}',
      '.ygg-feu.g{left:-3%;}.ygg-feu.d{right:-3%;transform:translateY(-50%) scaleX(-1);}',
      '.ygg-vigne{position:absolute;left:14%;right:14%;bottom:-13px;height:17px;pointer-events:none;}',
      '.ygg-vigne svg{display:block;width:100%;height:100%;overflow:visible;}',
      '.ygg-titre b{display:block;font-family:\'Cinzel Decorative\',var(--ygg-titres);font-size:clamp(13px,4cqw,26px);font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#ffd976;text-shadow:0 2px 0 #3a1f0a,0 -1px 0 rgba(255,238,180,.45),0 0 10px rgba(255,200,90,.35);}',
      '.ygg-titre small{display:block;font-size:clamp(9px,1.9cqw,13px);font-style:italic;color:#f5e6bd;text-shadow:0 1px 0 #3a1f0a;margin-top:2px;}',
      /* Le thème global des titres impose sa couleur et son ombre : la couleur or doit le battre. */
      '.ygg-page .ygg-titre b{color:#ffd976!important}',
      '.ygg-page .ygg-titre small{color:#f5e6bd!important;text-shadow:0 1px 0 #3a1f0a!important}',
      '.ygg-aide-bouton{flex:0 0 auto;max-width:21cqw;padding:.8em .9em;font:700 clamp(9px,1.8cqw,12px) var(--ygg-titres);line-height:1.15;color:#1c2a14;border:3px solid #000;border-radius:4px;background:linear-gradient(180deg,#f4edc9,#d3c68d);box-shadow:3px 3px 0 #000;cursor:pointer;min-height:44px;}',
      '.ygg-aide{display:none;margin:0 0 2.4cqw;padding:2cqw 2.6cqw;border:3px solid #000;border-radius:4px;background:rgba(7,22,13,.78);font-size:clamp(11px,2.2cqw,15px);line-height:1.45;box-shadow:4px 4px 0 #000;}',
      '.ygg-aide.ouvert{display:block;}',
      /* Onglets. */
      '.ygg-onglets{display:flex;gap:1.6cqw;margin:0 0 2.4cqw;padding:0 1.4cqw;border-bottom:3px solid #000;}',
      '.ygg-onglet{min-height:44px;padding:.4em 1.4em;font:700 clamp(10px,2.1cqw,14px) var(--ygg-titres);letter-spacing:.05em;color:#f4edc9;border:3px solid #000;border-bottom:0;border-radius:8px 8px 0 0;background:linear-gradient(180deg,#2a5a38,#143523);cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.2),3px 0 0 #000;}',
      '.ygg-onglet[aria-selected="true"]{color:#2b1d00;background:linear-gradient(180deg,#ffe38a,#d9a62f);text-shadow:0 1px 0 rgba(255,255,255,.5);}',
      /* Grille 3 x 3. */
      '.ygg-grille{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2cqw;}',
      '.ygg-carte{--ygg-ecart:1.1cqw;position:relative;display:flex;flex-direction:column;gap:var(--ygg-ecart);padding:1.6cqw;border:3px solid #000;border-radius:6px;background:linear-gradient(180deg,rgba(56,110,70,.95),rgba(20,52,34,.97));box-shadow:inset 0 0 0 2px rgba(240,204,98,.38),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -3px 0 rgba(0,0,0,.4),4px 4px 0 #000;min-width:0;}',
      '.ygg-carte::before{content:"❦";position:absolute;top:-.55em;left:.35em;font-size:clamp(12px,3cqw,20px);color:var(--or);text-shadow:0 1px 0 #000,0 0 6px rgba(240,204,98,.7);}',
      '.ygg-nom{position:relative;z-index:8;padding:.25em .5em;border:2px solid #000;border-radius:3px;text-align:center;font-family:var(--ygg-titres);font-weight:700;font-size:clamp(8px,1.8cqw,12px);line-height:1.2;color:#fff3c4;text-shadow:0 1px 0 #000;background:linear-gradient(180deg,#355f40,#1a3a26);min-height:2.4em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.3em;}',
      '.ygg-nom span{color:var(--or);font-weight:700;}',
      '.ygg-vitre{position:relative;overflow:hidden;aspect-ratio:5/4;border:3px solid #000;border-radius:12px;background:radial-gradient(ellipse at 50% 35%,#4a8a58,#0d2a18);box-shadow:inset 0 0 18px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;}',
      '.ygg-secours{font-size:clamp(26px,9cqw,60px);filter:drop-shadow(0 2px 0 rgba(0,0,0,.6));}',
      /* Fruit d'or (20 images de croissance, 561 x 701 environ) : le cadre prend le FORMAT de l'image (4/5, portrait), pas sa résolution. */
      '.ygg-vitre.ygg-portrait{aspect-ratio:4/5;width:84%;margin:0 auto;}',
      /* Décors d'arbres (Norman, 2026-10-29 : « adapte les cadres maintenant que les images ont changé ») : images CARRÉES (1024 x 1024), montrées en entier dans un cadre carré, sur toute la largeur de la carte (le cadre 4/5 en coupait 20 % sur les côtés, feuillage compris). */
      '.ygg-vitre.ygg-portrait.ygg-decor{aspect-ratio:1/1;width:100%;margin:0;}',
      /* Porte en image, qui se RELÈVE PAR LE HAUT comme la herse d'un château fort (Norman, 2026-11-02 : « les portes de Ygg qui s'ouvrent par le haut comme un château fort ; un son lourd, comme si les portes étaient vraiment lourdes ») : la boîte de la porte déborde de 6,25 % autour du cadre et COUPE ce qui dépasse (la herse disparaît par le haut, derrière le bord) ; la porte reste une image entière (deux moitiés collées, même mouvement). Elle tressaute d'abord (verrou, poids), puis monte lentement ; à la fermeture le même mouvement à l'envers : elle tombe de plus en plus vite et claque. Une lueur dorée passe sous elle. */
      '.ygg-vitre.ygg-decor{overflow:visible;border:0;}',
      /* La herse passe DERRIÈRE la plaque du titre (Norman, 2026-11-03 : « ce qui les fait disparaître, c'est le bas du cadre avec le titre ») : la plaque (.ygg-nom, z-index 8) est au-dessus de la porte (7) ; la porte est découpée par clip-path au BORD INFÉRIEUR de la plaque, qui est toujours à --ygg-ecart au-dessus du cadre (écart de la carte, pas une hauteur codée en dur, quel que soit le nombre de lignes du titre). La boîte de la porte déborde de 6,25 % du cadre en haut = 5,5556 % de sa propre hauteur (1,125 x le cadre). Aucun overflow:hidden au-dessus de la plaque. */
      /* La barre de croissance (.ygg-barre, z-index 10) passe AU-DESSUS des ornements du bas : ils ne la recouvrent jamais (Norman, 2026-11-12). */
      /* Norman (2026-11-12, nouvelles portes transparentes) : les ORNEMENTS du haut (coins, cimier) DÉPASSENT du cadre et restent VISIBLES, et c'est la barre qui joint les ornements qui tombe sur le bord du cadre. Chaque image fait 1168 x 1168 : le corps de la porte (les barres qui joignent les ornements) = les 1024 du centre (= le cadre), les 72 px autour = la place des ornements, qui dépassent sur les QUATRE côtés (7,03125 % du cadre). Norman, 2026-11-12 : « ils doivent aussi dépasser sur les bords ». Porte FERMÉE : au-dessus de la plaque du titre (z-index 9), aucune coupe. Dès qu'elle s'ouvre ou se referme : retour sous la plaque (7) et coupe au bord inférieur de la plaque (6,1644 % = 7,03125 / 114,0625 de sa hauteur, moins l'écart). */
      '.ygg-porte{position:absolute;inset:-7.03125%;z-index:9;display:flex;pointer-events:none;background:transparent;}',
      '.ygg-porte.ouvre,.ygg-porte.referme{z-index:7;clip-path:inset(calc(6.1644% - var(--ygg-ecart,1.1cqw)) 0 0 0);}',
      '.ygg-porte-g,.ygg-porte-d{position:relative;z-index:1;flex:1 1 50%;overflow:hidden;}',
      '.ygg-porte img{position:absolute;top:0;display:block;height:100%;width:200%;max-width:none;object-fit:cover;}',
      '.ygg-porte-g img{left:0;}.ygg-porte-d img{right:0;}',
      '.ygg-porte-lueur{position:absolute;inset:0;z-index:0;opacity:0;background:linear-gradient(0deg,rgba(255,226,140,.9),transparent 55%);}',
      '.ygg-porte.ouvre .ygg-porte-g,.ygg-porte.ouvre .ygg-porte-d,.ygg-porte.referme .ygg-porte-g,.ygg-porte.referme .ygg-porte-d{will-change:transform;}',
      '@keyframes yggHerse{0%{transform:translateY(0)}8%{transform:translateY(1.2%)}14%{transform:translateY(-.8%)}22%{transform:translateY(-2.5%)}100%{transform:translateY(-102%)}}',
      '@keyframes yggPorteLueur{0%,25%{opacity:0}60%{opacity:1}100%{opacity:0}}',
      '.ygg-porte.ouvre .ygg-porte-g,.ygg-porte.ouvre .ygg-porte-d{animation:yggHerse calc(2.6s*var(--vit,1)) cubic-bezier(.45,.02,.2,1) both;}',
      '.ygg-porte.ouvre .ygg-porte-lueur{animation:yggPorteLueur calc(2.6s*var(--vit,1)) ease-out both;}',
      /* Fermeture : exactement les mêmes images que l'ouverture, jouées à l'envers (elle retombe en accélérant, puis claque). */
      '.ygg-porte.referme .ygg-porte-g,.ygg-porte.referme .ygg-porte-d{animation:yggHerse calc(2.2s*var(--vit,1)) cubic-bezier(.45,.02,.2,1) both reverse;}',
      '.ygg-porte.referme .ygg-porte-lueur{animation:yggPorteLueur calc(2.2s*var(--vit,1)) ease-out both reverse;}',
      /* Porte en vidéo : l'image reste affichée jusqu'à la première image de la vidéo, puis la vidéo (fond transparent) prend sa place, exactement sur le cadre. */
      '.ygg-porte.video .ygg-porte-g,.ygg-porte.video .ygg-porte-d,.ygg-porte.video .ygg-porte-lueur{animation:none!important;}',
      '.ygg-porte.video.joue .ygg-porte-g,.ygg-porte.video.joue .ygg-porte-d,.ygg-porte.video.referme .ygg-porte-g,.ygg-porte.video.referme .ygg-porte-d{visibility:hidden;}',
      '.ygg-porte.video{clip-path:inset(6.1644%);}',
      '.ygg-porte-video{position:absolute;left:6.1644%;top:6.1644%;width:87.6712%;height:87.6712%;z-index:2;object-fit:fill;}',
      '@media (prefers-reduced-motion:reduce){.ygg-porte.ouvre,.ygg-porte.referme{display:none;}}',
      '.ygg-portrait .ygg-img{inset:3%;width:94%;height:94%;}',
      /* Fruits aux 24 images : même cadre portrait 4/5 que l'or et les fruits de Puissance (les cartes d'une rangée restent alignées) ; le décor carré est recadré au centre (le fruit et sa terre y tiennent) et l'image du fruit, fond transparent, est recadrée de la même façon pour se superposer exactement, sans marge ni ombre portée. */
      /* L'arbre tient TOUJOURS dans son cadre (Norman, 2026-11-02 : « Puissance β n'est pas bien cadré ») : le fond des fruits de MAGIE (.ygg-carte.magie .ygg-vitre, raccourci background) remettait la taille et la position de l'image à zéro : l'arbre apparaissait à sa taille réelle, coupé. Spécificité au moins égale. */
      '.ygg-vitre.ygg-decor,.ygg-carte .ygg-vitre.ygg-decor,.ygg-carte.magie .ygg-vitre.ygg-decor{background-size:cover;background-position:center;background-repeat:no-repeat;}',
      '.ygg-vitre.ygg-decor .ygg-img{inset:0;width:100%;height:100%;object-fit:cover;object-position:center;filter:none;transition:left 4s linear,top 4s linear,width 4s linear,height 4s linear,filter 4s linear,opacity 4s linear;}',
      '.ygg-vitre[data-ygg-snap] .ygg-img{transition:none;}',
      /* Manger ou récolter (Norman, 2026-10-29) : une couche de copies des fruits, épargnée par le redessin (data-morph-garder), joue l'animation pendant que l'arbre réel est déjà vide. */
      '.ygg-toile{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}',
      '.ygg-vitre.ygg-avec-toile img.ygg-fruit{visibility:hidden}',
      '.ygg-anim-v1{position:absolute;inset:0;z-index:3;pointer-events:none;overflow:hidden}',
      '.ygg-vitre.ygg-decor .ygg-fruit.ygg-anim-fruit{transition:none;filter:saturate(.9) contrast(.97) brightness(.96) blur(.45px) drop-shadow(0 1.5px 2px rgba(15,8,0,.55))}',
      '.ygg-part{position:absolute;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;pointer-events:none;will-change:transform,opacity}',
      /* Arbre (Norman, 2026-10-29 : « les images du R2 sont des arbres, on oublie la terre ; les fruits sont posés sur l'arbre, de taille normale ») : le décor est l'arbre ; chaque heure de pousse ajoute un fruit sur l'un des 24 emplacements (voir EMPLACEMENTS_). Un fruit mûr a sa taille pleine ; celui de l'heure en cours grossit. Aucune image de terre. */
      '.ygg-vitre.ygg-decor .ygg-fruit{inset:auto;z-index:1;left:var(--ygg-x);top:var(--ygg-y);width:11.7%;height:auto;aspect-ratio:1;object-fit:contain;transform:translate(-50%,-50%) rotate(var(--ygg-r,0deg)) scale(calc(var(--ygg-k,1)*var(--ygg-s,1)));transition:transform 4s linear,filter 4s linear;filter:saturate(.9) contrast(.97) brightness(.96) blur(.45px) drop-shadow(0 1.5px 2px rgba(15,8,0,.55));}',
      /* Aura (Norman, 2026-10-29) : de la couleur du fruit, elle brille de plus en plus avec les heures de pousse, jusqu'à la 24e. */
      /* Aura des fruits mûrs, prêts à être récoltés (Norman, 2026-10-29) : de la couleur du fruit, douce ; le fruit qui pousse encore n'en a pas. */
      '.ygg-vitre.ygg-decor .ygg-fruit.ygg-mur{filter:saturate(.9) contrast(.97) brightness(.96) blur(.45px) drop-shadow(0 1.5px 2px rgba(15,8,0,.5)) drop-shadow(0 0 3px var(--ygg-aura)) drop-shadow(0 0 8px color-mix(in srgb,var(--ygg-aura) 65%,transparent))}',
      /* Zoom avant-arrière des fruits MÛRS (Norman, 2026-12-20 : « j'aime bien », mais plus d'éclat ni de lueur qui débordent) : seulement les fruits à taille pleine (.ygg-mur) ; le fruit qui grossit encore (8/9 à 8 h 10 : le 9e est plus petit) ne bouge pas. Boucle parfaite : scale/opacity (compositeur), départ = arrivée ; mouvement réduit = rien. */
      '.ygg-carte.ygg-alerte .ygg-vitre.ygg-decor .ygg-fruit.ygg-mur{animation:yggFruitAlerte 1.6s ease-in-out infinite;will-change:scale,opacity}',
      '@keyframes yggFruitAlerte{0%,100%{scale:1;opacity:.8}50%{scale:1.1;opacity:1}}',
      '@media (prefers-reduced-motion:reduce){.ygg-carte.ygg-alerte .ygg-vitre.ygg-decor .ygg-fruit.ygg-mur{animation:none}}',
      '.ygg-img{position:absolute;inset:6%;width:88%;height:88%;object-fit:contain;filter:drop-shadow(0 3px 2px rgba(0,0,0,.6));image-rendering:auto;}',
      '.ygg-barre{position:relative;z-index:10;height:clamp(9px,2cqw,14px);border:2px solid #000;border-radius:3px;background:#0a1d12;overflow:hidden;}',
      '.ygg-barre i{display:block;height:100%;background:linear-gradient(180deg,#d6ff9a,#55b062);box-shadow:0 0 8px rgba(160,255,150,.6);}',
      '.ygg-barre.vide i{background:#7a2d2d;}',
      '.ygg-temps{font-size:clamp(8px,1.7cqw,12px);text-align:center;color:#cfe8bf;line-height:1.2;}',
      '.ygg-btn{appearance:none;-webkit-appearance:none;cursor:pointer;min-height:42px;padding:.3em .4em;border:3px solid #000;border-radius:4px;font:700 clamp(8px,1.8cqw,12px) var(--ygg-titres);letter-spacing:.02em;color:#2b1d00;background:linear-gradient(180deg,#ffe38a,#d9a62f);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),3px 3px 0 #000;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.1;}',
      '.ygg-btn small{display:block;font-weight:700;font-size:.78em;opacity:.8;}',
      '.ygg-btn:active:not(:disabled){transform:translate(2px,2px);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),1px 1px 0 #000;}',
      '.ygg-btn:disabled{cursor:default;color:#7d8a70;background:linear-gradient(180deg,#46543f,#2c3a2a);box-shadow:inset 0 2px 0 rgba(255,255,255,.1),3px 3px 0 #000;}',
      '.ygg-btn.vert{color:#f4edc9;background:linear-gradient(180deg,#4ea866,#256b3c);}',
      '.ygg-btn.vert:disabled{color:#7d8a70;background:linear-gradient(180deg,#46543f,#2c3a2a)}',
      /* Activer d'un fruit de Magic (Norman, 2026-10-29) : teinte bleutée, comme le fond de la carte */
      '.ygg-btn.vert.ygg-act-magie{color:#032530;background:linear-gradient(180deg,#8ff2ff,#25a8c8);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),3px 3px 0 #000}',
      '.ygg-btn.vert.ygg-act-magie:disabled{color:#6f98a4;background:linear-gradient(180deg,#3d6672,#223f49);box-shadow:inset 0 2px 0 rgba(255,255,255,.1),3px 3px 0 #000}',
      '.ygg-actions{display:grid;grid-template-columns:1fr;gap:1.1cqw;}',
      '.ygg-mode{display:grid;grid-template-columns:1fr 1fr;border:2px solid #000;border-radius:4px;overflow:hidden;}',
      '.ygg-mode button{min-height:36px;padding:.2em .1em;border:0;cursor:pointer;font:700 clamp(7px,1.6cqw,10.5px) var(--ygg-titres);color:#cfe8bf;background:#17381f;}',
      '.ygg-mode button+button{border-left:2px solid #000;}',
      '.ygg-apercu{display:grid;gap:3px;margin-top:5px;padding:5px 7px;border:2px solid #d6b24a;border-radius:6px;background:rgba(6,20,10,.88);box-shadow:0 0 8px rgba(214,178,74,.35);color:#fff;font:700 clamp(12px,2.7cqw,15px) Georgia,serif;line-height:1.3}',
      '.ygg-apercu b{color:#ffe38a}',
      /* Aucun saut (Norman, 2026-11-09 : « la page Yggdrasil fait des sauts sur téléphone ») : l'aperçu d'un fruit mûr n'est JAMAIS dans le flux de la carte (il agrandissait la ligne de ~90 px quand le fruit mûrissait ou que la Poop changeait le texte, et tout le dessous sautait) ; il est posé SUR le bas du portrait, hors flux. */
      /* Norman, 2026-11-20 : « un i pour les arbres : le cadre superposé cache une grosse partie de l'image sur téléphone — uniquement pour téléphone, sur PC il reste tel quel ». Sur PC (> 700 px) : le cadre reste posé sur le bas de l'image ; sur téléphone : il est masqué et un petit « i » (coin haut droit) ouvre un popup avec les mêmes informations. */
      '.ygg-vitre .ygg-apercu{position:absolute;left:0;right:0;bottom:0;margin:0;z-index:6;max-height:62%;overflow:hidden;border-width:2px 0 0;border-radius:0;padding:3px 5px;gap:1px;font-size:clamp(10px,2.3cqw,13px);box-sizing:border-box}',
      '.ygg-apercu .ygg-ligne-manger{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
      '.ygg-apercu .ygg-poop-note{white-space:nowrap;font-weight:400;opacity:.9}',
      '.ygg-info-btn{position:absolute;top:4px;right:4px;z-index:7;width:26px;height:26px;padding:0;border-radius:50%;border:2px solid #d6b24a;background:rgba(6,20,10,.82);color:#ffe38a;font:700 15px/1 Georgia,serif;font-style:italic;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.6)}',
      '.ygg-info-btn:active{transform:scale(.92)}',
      '.ygg-info-fond{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55)}',
      '.ygg-info-fond .ygg-apercu{margin:0;max-width:min(92vw,360px);width:100%;padding:10px 12px;font-size:16px;position:relative}',
      '.ygg-info-fond .ygg-info-titre{font-size:1.1em;color:#ffe38a}',
      '.ygg-info-fond .ygg-info-fermer{justify-self:end;margin-top:4px;min-height:34px;padding:2px 14px;border:2px solid #000;border-radius:8px;background:#17381f;color:#cfe8bf;font:700 14px Georgia,serif;cursor:pointer}',
      '@media (min-width:701px){.ygg-info-btn{display:none}}',
      '@media (max-width:700px){.ygg-vitre .ygg-apercu{display:none}}',
      '.ygg-apercu .ygg-n{font-size:1.12em}',
      '.ygg-mode button[aria-pressed="true"]{color:#2b1d00;background:linear-gradient(180deg,#ffe38a,#d9a62f);}',
      '.ygg-poop{display:flex;align-items:center;justify-content:center;gap:.4em;min-height:36px;border:2px solid #000;border-radius:4px;cursor:pointer;font:700 clamp(7px,1.6cqw,10.5px) var(--ygg-titres);color:#e9d9b6;background:#3a2a18;}',
      '.ygg-poop[aria-pressed="true"]{color:#fff;background:linear-gradient(180deg,#8a5a2a,#5b3a18);box-shadow:0 0 10px rgba(240,170,80,.7);}',
      '.ygg-poop:disabled{opacity:.78;cursor:default;}',
      '.ygg-poop .ygg-mini{position:relative;width:1.5em;height:1.5em;display:inline-flex;align-items:center;justify-content:center;}',
      '.ygg-mini .ygg-img{inset:0;width:100%;height:100%;}',
      '.ygg-mini .ygg-secours{font-size:1.2em;}',
      '.ygg-auto{font-size:clamp(8px,1.6cqw,11px);text-align:center;color:#a8e0a8;min-height:1.2em;}',
      '.ygg-auto button{width:100%;min-height:34px;font-family:var(--ygg-titres);font-weight:700;font-size:clamp(7px,1.5cqw,10px);}',
      /* La police du thème (Bangers, soreal-idle-itopod.css) est posée en `font-family:var(--f-titre)/var(--f-texte) !important` sur tout le jeu : ces règles-ci, sans !important, ne gagnaient jamais (Norman, 2026-11-03 : « l'écriture est toujours la même »). Plutôt qu'une guerre de !important, on change les VARIABLES que ces règles lisent, sur les seuls éléments en Cinzel. */
      '.ygg-titre b,.ygg-aide-bouton,.ygg-onglet,.ygg-nom,.ygg-btn,.ygg-mode button,.ygg-poop,.ygg-auto button{--f-titre:var(--ygg-titres);--f-texte:var(--ygg-titres)}',
      '.ygg-titre b{--f-titre:\'Cinzel Decorative\',var(--ygg-titres);--f-texte:\'Cinzel Decorative\',var(--ygg-titres)}',
      /* Bandeau du bas. */
      '.ygg-bas{margin:0 0 2.6cqw;padding:1.6cqw 2.2cqw;border:3px solid #000;border-radius:6px;background:linear-gradient(180deg,rgba(18,48,30,.96),rgba(8,26,16,.98));box-shadow:inset 0 2px 0 rgba(255,255,255,.12),5px 5px 0 #000;display:grid;grid-template-columns:minmax(0,1fr);gap:1.4cqw;align-items:center;}',
      '.ygg-monnaies{display:flex;flex-wrap:wrap;gap:2.4cqw;align-items:center;}',
      '.ygg-monnaies-haut{margin:0 0 2.6cqw;padding:1.6cqw 2.2cqw;border:3px solid #000;border-radius:6px;background:linear-gradient(180deg,rgba(18,48,30,.96),rgba(8,26,16,.98));box-shadow:inset 0 2px 0 rgba(255,255,255,.12),5px 5px 0 #000;}',
      '.ygg-monnaie{display:flex;align-items:center;gap:1.2cqw;font-size:clamp(15px,4.2cqw,28px);font-weight:900;color:var(--or);text-shadow:0 2px 0 #000;}',
      '.ygg-monnaie .ygg-vignette{position:relative;width:clamp(34px,10cqw,64px);height:clamp(34px,10cqw,64px);display:flex;align-items:center;justify-content:center;border:3px solid #000;border-radius:10px;background:radial-gradient(circle at 50% 35%,#4a8a58,#0d2a18);}',
      '.ygg-vignette .ygg-img{inset:8%;width:84%;height:84%;}',
      '.ygg-vignette .ygg-secours{font-size:clamp(20px,6cqw,38px);}',
      '.ygg-bonus{grid-column:auto;font-size:clamp(9px,2cqw,14px);line-height:1.5;}',
      '.ygg-bonus b{color:var(--or);}',
      '.ygg-actions-bas{display:flex;flex-wrap:nowrap;gap:1.4cqw;align-items:stretch;}',
      '.ygg-actions-bas .ygg-btn{flex:1 1 0;min-width:0;white-space:nowrap;font-size:clamp(7.5px,1.5cqw,13px)!important;padding:.3em .3em}',
      '.ygg-actions-bas .ygg-solo{flex:0 1 auto;white-space:nowrap;font-size:clamp(7.5px,1.45cqw,13px)}',
      '.ygg-solo{display:flex;align-items:center;gap:.6em;min-height:44px;font-size:clamp(9px,1.9cqw,13px);cursor:pointer;}',
      '.ygg-solo input{width:22px;height:22px;accent-color:#e0b640;flex:0 0 auto;}',
      '.ygg-note{margin-top:1.6cqw;font-size:clamp(8px,1.7cqw,12px);color:#b9d8a8;line-height:1.4;text-align:center;}',
      '@container (max-width:520px){.ygg-actions-bas{flex-wrap:wrap}.ygg-actions-bas .ygg-btn{flex:1 1 100%;white-space:normal;font-size:clamp(10.5px,2.1cqw,13px)!important}.ygg-actions-bas .ygg-solo{white-space:normal}.ygg-bas{grid-template-columns:1fr}.ygg-bonus{grid-column:auto}.ygg-grille{gap:1.6cqw}.ygg-carte{--ygg-ecart:.9cqw;padding:1.2cqw}}',
      /* Page sans bords (Norman, 2026-10-15) : plus de cadre ni de médaillons, la page prend toute la largeur ; textes plus grands et plus clairs. */
      '.ygg-page{max-width:none!important;margin:0!important}',
      '.ygg-cadre{padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}',
      '.ygg-cadre::before,.ygg-cadre::after{display:none!important}',
      '.ygg-titre small{font-size:clamp(12px,2.4cqw,15px)!important}',
      '.ygg-aide{font-size:clamp(14px,2.6cqw,17px)!important;color:#f4f8ea}',
      '.ygg-aide-bouton{font-size:clamp(10.5px,2.1cqw,13px)!important}',
      '.ygg-onglet{font-size:clamp(11.5px,2.4cqw,15px)!important}',
      '.ygg-nom{font-size:clamp(11px,2.2cqw,14px)!important;color:#fff8d8}',
      '.ygg-temps{font-size:clamp(12px,2.2cqw,14px)!important;color:#eaf6df}',
      '.ygg-btn{font-size:clamp(10.5px,2.1cqw,13px)!important}',
      '.ygg-mode button,.ygg-poop{font-size:clamp(10px,1.9cqw,12px)!important;color:#f0f8e6}',
      '.ygg-auto{font-size:clamp(12px,2cqw,13px)!important;color:#c4eec4}',
      '.ygg-auto button{font-size:clamp(10px,1.8cqw,11.5px)!important}',
      /* Boutons grisés lisibles (Norman, 2026-11-03 : « sur les boutons grisés ça n'est pas lisible ») : `body.soreal-idle-active-v47 button:disabled{color:#758198!important}` (soreal-idle-ui.css) écrasait la couleur, gris sur gris, et le poids tombait à 400. Une règle plus spécifique (.ygg-page, 3 classes) la bat sans surenchère de sélecteurs ; la couleur claire + liseré sombre se lit sur le fond grisé, la mention « grisé » vient du fond. */
      '.ygg-page :is(.ygg-btn,.ygg-poop,.ygg-mode button,.ygg-auto button):disabled{color:#f4f7ea!important;text-shadow:0 1px 0 #000,0 0 3px #000!important;opacity:1}',
      '.ygg-page .ygg-mode button:not([aria-pressed="true"]){color:#f4f7ea!important;text-shadow:0 1px 0 #000}',
      '.ygg-page :is(.ygg-btn,.ygg-poop,.ygg-mode button,.ygg-auto button){font-weight:900!important}',
      '.ygg-page :is(.ygg-poop,.ygg-mode button){font-size:var(--ygg-bt-fs,clamp(15px,3cqw,17px))!important;letter-spacing:var(--ygg-bt-ls,.06em)!important;min-height:44px;text-shadow:none!important}',
      /* Téléphone : « RÉCOLTER » ne tenait pas dans une demi-carte (coupé en « RÉCOLT ») : lettres un peu plus petites et plus serrées à cette largeur seulement. */
      '@container (max-width:520px){.ygg-page .ygg-mode{--ygg-bt-fs:clamp(11px,3.1cqw,13px);--ygg-bt-ls:.01em}}',
      '.ygg-btn{font-size:clamp(14px,3cqw,16px)!important;line-height:1.2;letter-spacing:.03em}',
      '.ygg-btn small{opacity:1;font-size:.92em}',
      '.ygg-auto button{font-size:clamp(13px,2.7cqw,15px)!important}',
      /* Taille (Norman : « Récolter les E ne sont pas bien lisibles ») : les barres fines de Cinzel disparaissent sous ~14 px sur un fond sombre, d'où 15-17 px et le poids 900 sur les boutons ; Cinzel n'a pas de minuscules : « Récolter » s'écrivait en petites capitales, trop petites sur un fond sombre (Norman : « Récolter n'est pas lisible ») ; en capitales, toutes les lettres ont la même hauteur. */
      '.ygg-page :is(.ygg-btn,.ygg-poop,.ygg-mode button,.ygg-auto button){text-transform:uppercase;letter-spacing:.05em}',
      '.ygg-page .ygg-btn small{text-transform:none;letter-spacing:.02em}',
      /* Contour (Norman, 2026-11-03 : « le E est peu lisible, je pense que ça vient du blanc et/ou du contour… il faut peut-être lui mettre un contour » puis « c'est beaucoup mieux ») : un FLOU noir autour de lettres fines (les barres du E) les empâtait ; un trait noir net EXTÉRIEUR (paint-order: stroke fill) les détache du fond sans les grossir. Texte crème, jamais blanc pur. */
      '.ygg-page :is(.ygg-btn:disabled,.ygg-poop,.ygg-mode button:not([aria-pressed="true"]),.ygg-auto button:disabled){color:#fff4cf!important;-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:none!important}',
      '.ygg-page .ygg-btn{text-shadow:none!important}',
      '.ygg-bonus{font-size:clamp(13px,2.4cqw,16px)!important;color:#f4f8ea}',
      '.ygg-solo{font-size:clamp(13px,2.3cqw,15px)!important}',
      '.ygg-note{font-size:clamp(12px,2.1cqw,14px)!important;color:#d6ecc6}',
      '@container (max-width:560px){.ygg-grille{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:2.4cqw}}',
      'html body.soreal-idle-active-v47.soreal-idle-active-v47 .soreal-idle-page-root-v28[data-menu="yggdrasil"]:not(#_):not(#_){border:0!important;border-radius:0!important;padding:6px 4px 10px!important;box-shadow:none!important}',
      /* Fruits de Magic : teinte bleu-vert (la lumière du fruit est gardée, seule la couleur change) ; fruit qui pousse : une lueur s'échappe du cadre ; fruit au maximum de sa croissance : elle brille bien plus (Norman, 2026-10-22). Boucles sans à-coup : mêmes valeurs à 0 % et 100 %. */
      '.ygg-carte{--lueur:150,255,140}',
      '.ygg-carte.magie{--lueur:50,228,208;background:linear-gradient(180deg,rgba(36,112,108,.95),rgba(12,54,60,.97));box-shadow:inset 0 0 0 2px rgba(110,240,225,.4),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -3px 0 rgba(0,0,0,.4),4px 4px 0 #000}',
      '.ygg-carte.magie .ygg-vitre{background:radial-gradient(ellipse at 50% 35%,#3fb3a4,#082a32)}',
      /* Teinte AU-DESSUS de la couche d'animation (z-index 3) : quand on mange, tous les fruits sont remplacés par des copies posées dans cette couche ; avec la teinte en dessous (z-index 2), seul le fruit zoomé gardait son filtre bleuté, les copies perdaient la couleur (Norman, 2026-12-18). */
      '.ygg-carte.magie .ygg-vitre::after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:linear-gradient(160deg,#22e8c4,#1b9ad8);mix-blend-mode:hue;opacity:.9}',
      '.ygg-carte.magie .ygg-barre i{background:linear-gradient(180deg,#b6fff0,#27b9b0);box-shadow:0 0 8px rgba(80,240,220,.7)}',
      '.ygg-carte.pousse,.ygg-carte.pret{z-index:1}',
      '.ygg-carte[data-fruit],.ygg-carte.magie[data-fruit]{background:linear-gradient(100deg,transparent 35%,hsl(var(--yg-h2,var(--yg-h,130)) var(--yg-s2,var(--yg-s,50%)) 30%/var(--yg-k,0))),linear-gradient(180deg,hsl(var(--yg-h,130) var(--yg-s,50%) 30%/.97),hsl(var(--yg-h,130) var(--yg-s,50%) 13%/.98));box-shadow:inset 0 0 0 2px hsl(var(--yg-h,130) 75% 68%/.5),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -3px 0 rgba(0,0,0,.4),4px 4px 0 #000}',
      /* Ombrage DANS le cadre de chaque image (Norman, 2026-11-02) : un voile d'ombre sur les bords, par-dessus la porte et l'arbre, qui donne du relief ; fixe, jamais animé. */
      /* Unification des fruits et de l'arbre (Norman, 2026-11-02 : « on voit fort que les fruits sont rajoutés sur l'image ; on ne pourrait pas mettre un filtre pour unifier tout ça ? ») : les fruits reçoivent le même étalonnage que le décor (un peu moins saturés et contrastés, plus sombres), un très léger flou qui les ramène à la finesse de l'image, une ombre de contact brun chaud (plus de noir pur) ; et un voile de lumière chaude commun, en lumière douce, passe sur l'ensemble (arbre + fruits) dans l'ombrage intérieur. */
      '.ygg-vitre.ygg-decor::before{content:"";position:absolute;inset:0;z-index:6;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 14px 3px rgba(0,0,0,.6),inset 0 3px 10px rgba(0,0,0,.35),inset 0 -4px 12px rgba(0,0,0,.45);background:radial-gradient(ellipse at 50% 38%,rgba(255,240,200,.10),transparent 70%);mix-blend-mode:soft-light}',
      '.ygg-carte[data-fruit] .ygg-nom{background:linear-gradient(90deg,hsl(var(--yg-h,130) var(--yg-s,50%) 25%),hsl(var(--yg-h2,var(--yg-h,130)) var(--yg-s2,var(--yg-s,50%)) 22%))}',
      /* Boutons de chaque carte : de la couleur de la porte, mais CLAIRS (le fond est foncé) pour ne jamais se confondre avec lui (Norman, 2026-11-02 : « les boutons doivent s'accorder avec la couleur, sans être la même que celle de fond »). Porte à deux couleurs : dégradé de l'une à l'autre. */
      '.ygg-carte[data-fruit] .ygg-btn.vert{color:hsl(var(--yg-h,130) 70% 9%);background:linear-gradient(180deg,hsl(var(--yg-h,130) var(--yg-s,50%) 66%),hsl(var(--yg-h2,var(--yg-h,130)) var(--yg-s2,var(--yg-s,50%)) 46%));box-shadow:inset 0 2px 0 rgba(255,255,255,.45),3px 3px 0 #000}',
      '.ygg-carte[data-fruit] .ygg-btn.vert:disabled{color:hsl(var(--yg-h,130) 12% 62%);background:linear-gradient(180deg,hsl(var(--yg-h,130) 14% 34%),hsl(var(--yg-h,130) 14% 22%));box-shadow:inset 0 2px 0 rgba(255,255,255,.1),3px 3px 0 #000}',
      '.ygg-carte[data-fruit] .ygg-mode button{color:hsl(var(--yg-h,130) 55% 84%);background:hsl(var(--yg-h,130) var(--yg-s,50%) 22%)}',
      '.ygg-carte[data-fruit] .ygg-mode button[aria-pressed="true"]{color:hsl(var(--yg-h,130) 70% 9%);background:linear-gradient(180deg,hsl(var(--yg-h,130) var(--yg-s,50%) 68%),hsl(var(--yg-h2,var(--yg-h,130)) var(--yg-s2,var(--yg-s,50%)) 50%))}',
      '.ygg-carte[data-fruit] .ygg-poop{color:hsl(var(--yg-h,130) 40% 86%);background:hsl(var(--yg-h,130) 22% 24%)}',
      '.ygg-carte[data-fruit] .ygg-poop[aria-pressed="true"]{color:#fff;background:linear-gradient(180deg,hsl(var(--yg-h,130) 45% 42%),hsl(var(--yg-h,130) 45% 28%));box-shadow:0 0 10px hsl(var(--yg-h,130) 80% 60%/.7)}',
      '.ygg-carte[data-fruit] .ygg-auto{color:hsl(var(--yg-h,130) 80% 82%)}',
      '.ygg-carte[data-fruit] .ygg-barre{background:hsl(var(--yg-h,130) var(--yg-s,50%) 6%)}',
      '.ygg-carte[data-fruit] .ygg-barre i,.ygg-carte.magie[data-fruit] .ygg-barre i{background:linear-gradient(90deg,hsl(var(--yg-h,130) 90% 68%),hsl(var(--yg-h2,var(--yg-h,130)) 80% 62%));box-shadow:0 0 8px hsl(var(--yg-h,130) 90% 65%/.6)}',
      '.ygg-carte[data-fruit] .ygg-barre.vide i{background:#7a2d2d}',
      /* Lueur du cadre (Norman, 2026-10-29 : « trop fortes ; seulement quand un fruit a atteint son maximum, 10/10, 11/11… ; de la couleur du fruit ») : palier maximum seulement, douce. Boucle sans à-coup : mêmes valeurs à 0 % et 100 %. */
      '.ygg-carte.ygg-max{z-index:1}',
      /* Fluidité téléphone (2026-11-17) : plus de box-shadow animé sur la vitre. La vitre garde l'ombre de repos STATIQUE (rayon 6 px) ; la vitre coupe (overflow:hidden), donc le pic du halo (12 px, 3 px d'étalement) vit sur un calque ::after du cadre .ygg-halo-max (enveloppe de la vitre posée seulement au palier maximum), à l'ombre statique, dont seule l'opacité pulse (compositeur). Boucle parfaite : opacité 0 à 0 % et 100 %. */
      '.ygg-carte.ygg-max .ygg-vitre{box-shadow:inset 0 0 14px rgba(0,0,0,.55),0 0 6px 1px rgba(var(--lueur),.34)}',
      '.ygg-halo-max{position:relative}',
      '.ygg-halo-max::after{content:"";position:absolute;inset:0;border-radius:12px;pointer-events:none;box-shadow:0 0 12px 3px rgba(var(--lueur),.52);opacity:0;animation:yggBrilleMax 2.8s ease-in-out infinite;will-change:opacity}',
      '@keyframes yggBrilleMax{0%,100%{opacity:0}50%{opacity:1}}',
      '@media (prefers-reduced-motion:reduce){.ygg-btn{transition:none}.ygg-halo-max::after{animation:none;opacity:.5}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- Données ---------- */
  function lire_(j){
    var meta=window.__SOREAL_IDLE_META_V130__;
    var s=meta&&meta.systemeMetaParIdIdleV130_?meta.systemeMetaParIdIdleV130_(j,'yggdrasil'):null;
    if(!s||!s.state||!s.state.unlocked)return null;
    var m=(j&&j.systemes)||{};
    var data=s.state.data||{};
    var x=m.yggExtra||{};
    var macOk=Boolean(meta.systemeMetaParIdIdleV130_(j,'macguffins')&&meta.systemeMetaParIdIdleV130_(j,'macguffins').state&&meta.systemeMetaParIdIdleV130_(j,'macguffins').state.unlocked);
    var fruits=data.fruits||{};
    var xf=x.fruits||{};
    var visibles=(Array.isArray(m.yggFruits)?m.yggFruits:[]).filter(function(def){
      if(/MacGuffin/i.test(String(def.name||def.id||''))&&!macOk)return false;
      var e=xf[def.id]||{};var f=fruits[def.id]||{};
      return !(e.unlocked===false&&!(nb_(f.tier)>0));
    }).map(function(def){
      var f=fruits[def.id]||{};var e=xf[def.id]||{};
      var tier=ent_(f.tier);
      var growth=Math.max(0,nb_(f.growthHours));
      return {def:def,f:f,e:e,tier:tier,growth:growth,active:Boolean(f.active),pret:Boolean(f.active)&&growth>=1,max:e.nextTierCost===null};
    });
    var brille={};(Array.isArray(x.harvestLightFruits)?x.harvestLightFruits:[]).forEach(function(i){brille[i]=true;});
    return {s:s,m:m,x:x,data:data,fruits:visibles,brille:brille,seeds:ent_(m.currencies&&m.currencies.seeds),exp:nb_(m.currencies&&m.currencies.experience),poop:ent_(x.poop),
      maxTier:ent_(x.maxTier)||10,tierSec:nb_(x.tierSeconds)>0?nb_(x.tierSeconds):3600};
  }

  /*
   * Image de croissance du fruit d'or (Norman, 2026-10-15 : 20 images dans idle/yggdrasil/). L'image avance avec la croissance rapportee au tier MAXIMUM du fruit (10, ou 24 apres trois victoires au Troll), pas au tier
   * acheté : un fruit monte à 4 h seulement n'avance que dans les premières images ; la dernière (19) n'apparait que fruit au tier maximum ET entièrement poussé.
   */
  /* Fruits qui ont des images de croissance : l'or, et les trois Fruits de Puissance (dossier idle/yggdrasil/puissance/, voir idle-media-v1.js). */
  /*
   * Tous les fruits (Norman, 2026-10-25 : l'or et les trois fruits de Puissance sont passés au nouveau style, anciennes images de l'or sauvegardées dans idle/ygg-anciens/) : 24 images de pousse, une par heure du tier maximum de 24 h, posées sur un décor peint en rapport avec leur bonus (route ygg ?decor=1).
   * Mêmes règles que ci-dessus avec 24 images au lieu de 20 : la dernière n'apparait que fruit au tier maximum ET entièrement poussé.
   */
  var FRUITS_24_={gold:true,powerAlpha:true,powerBeta:true,powerDelta:true,adventure:true,knowledge:true,pomegranate:true,luck:true,arbitrariness:true,numbers:true,rage:true,macguffinAlpha:true,watermelon:true,macguffinBeta:true,quirks:true,angryMayo:true,sadMayo:true,moldyMayo:true,ayyMayo:true,cincoMayo:true,prettyMayo:true};
  /*
   * L'ARBRE ET SES FRUITS (Norman, 2026-10-29) : le décor (R2 idle/ygg-decors/<fruit>.webp) est un arbre ; plus de terre. Chaque heure RÉELLE de pousse (échelle de 24 h, jamais le temps maximum débloqué) fait pousser un fruit sur l'un des 24 emplacements :
   * à 10 h, dix fruits mûrs ; à 9 h 50, neuf fruits mûrs et un dixième qui pousse encore (aux 5/6 de sa taille). Taille normale (celle de l'image du fruit, idle/ygg-fruits/<fruit>.webp) ; le fruit de l'heure en cours grossit de zéro à la taille pleine.
   * Les emplacements couvrent le feuillage (x et y en % du cadre carré qui montre l'image entière de l'arbre) ; l'ordre d'apparition est calculé une fois : chaque nouveau fruit se place le plus loin possible des précédents, pour que l'arbre se remplisse partout.
   */
  function heuresPousse_(v){return Math.max(0,Math.min(Number(v.growth)||0,24));}
  /*
   * Emplacements des 24 fruits, PROPRES À CHAQUE ARBRE (Norman, 2026-12-26 : « c'est la tige qui doit absolument être dans le feuillage », jamais sur le tronc). Chaque couple est la position de la TIGE, en % de l'image, relevée sur le feuillage de l'arbre peint
   * (yggdrasil/decors/<fruit>-v1.webp) ; l'ordre est celui de l'apparition (les premiers fruits sont déjà répartis dans tout l'arbre). La tige est à 44 px x 0,63 au-dessus du centre du fruit sur la toile de 600 px (ygg-scenes-v1.js), d'où le décalage vertical.
   */
  var TIGES_={"adventure":[[60,21],[20,26],[38,42],[82,32],[38,13],[62,42],[79,15],[44,27],[66,10],[68,31],[26,37],[52,12],[25,16],[55,33],[32,25],[71,22],[84,23],[36,33],[71,39],[47,19],[46,35],[53,25],[39,21],[61,28]],"angryMayo":[[57,21],[16,32],[84,34],[32,13],[38,39],[63,39],[77,18],[41,25],[47,11],[69,28],[27,25],[64,12],[25,39],[74,38],[57,31],[34,31],[79,27],[67,20],[48,19],[24,17],[40,16],[49,28],[55,13],[34,21]],"arbitrariness":[[59,31],[17,44],[31,15],[66,59],[84,41],[38,59],[55,10],[37,35],[78,23],[20,28],[67,44],[32,47],[65,19],[77,52],[42,21],[72,33],[58,51],[43,11],[31,25],[25,37],[44,51],[23,52],[83,31],[41,43]],"ayyMayo":[[57,29],[27,57],[74,57],[24,18],[83,32],[72,13],[30,37],[42,20],[70,42],[18,31],[44,32],[70,28],[60,18],[24,46],[34,27],[34,15],[63,36],[77,48],[32,50],[74,35],[69,20],[69,51],[26,29],[22,38]],"cincoMayo":[[57,24],[15,38],[84,40],[30,15],[38,43],[62,43],[79,21],[40,28],[47,12],[20,25],[70,32],[66,14],[28,35],[56,34],[24,44],[73,42],[68,23],[40,19],[31,24],[80,31],[56,15],[48,23],[48,31],[37,35]],"gold":[[57,25],[16,38],[84,40],[30,16],[38,46],[62,46],[76,24],[48,11],[39,30],[64,13],[69,35],[25,28],[54,36],[30,38],[74,46],[42,20],[23,45],[43,38],[80,32],[66,22],[55,17],[48,27],[33,24],[39,12]],"knowledge":[[57,26],[12,39],[87,41],[29,17],[38,44],[64,45],[48,11],[76,27],[40,29],[66,14],[24,30],[24,47],[66,34],[76,47],[41,19],[77,37],[31,37],[56,17],[86,32],[67,23],[22,39],[32,25],[15,31],[48,25]],"luck":[[56,27],[17,48],[79,49],[23,19],[81,25],[41,43],[43,12],[67,14],[62,43],[38,27],[23,34],[31,53],[74,36],[55,16],[68,25],[47,34],[29,43],[34,18],[68,51],[46,21],[63,34],[35,36],[83,41],[28,26]],"macguffinAlpha":[[57,23],[14,37],[86,37],[29,16],[38,41],[64,42],[76,23],[46,11],[41,27],[26,29],[65,13],[67,31],[25,42],[76,42],[39,18],[50,31],[77,33],[55,14],[48,20],[67,21],[34,33],[33,24],[58,33],[18,31]],"macguffinBeta":[[57,26],[18,42],[83,42],[29,19],[40,38],[62,45],[47,12],[74,24],[63,14],[42,25],[27,32],[31,47],[71,36],[57,36],[73,46],[48,32],[37,14],[50,20],[66,29],[81,34],[27,40],[33,26],[66,21],[19,35]],"moldyMayo":[[57,24],[16,41],[85,41],[28,15],[38,35],[77,20],[65,40],[46,11],[22,28],[64,12],[42,23],[30,45],[76,32],[75,45],[68,25],[50,31],[27,36],[32,25],[54,16],[62,32],[37,13],[86,33],[15,33],[23,21]],"numbers":[[57,25],[13,41],[87,41],[27,16],[38,43],[79,22],[65,43],[46,11],[39,27],[66,13],[24,31],[51,37],[75,34],[25,47],[76,47],[64,33],[68,23],[38,17],[48,20],[33,35],[56,12],[21,23],[22,39],[48,29]],"pomegranate":[[57,25],[12,39],[86,42],[28,16],[38,43],[62,43],[77,22],[47,11],[40,28],[64,12],[24,30],[74,35],[24,45],[50,37],[86,30],[75,45],[39,18],[63,33],[33,35],[66,21],[14,30],[49,20],[31,24],[49,29]],"powerAlpha":[[57,24],[14,40],[84,43],[28,16],[38,37],[63,41],[47,9],[76,28],[68,12],[23,29],[41,23],[27,46],[51,35],[73,46],[65,31],[57,14],[85,33],[36,10],[68,22],[74,37],[27,37],[33,29],[48,17],[49,27]],"powerBeta":[[57,27],[19,46],[82,44],[28,20],[39,38],[46,12],[62,44],[75,26],[63,14],[42,25],[25,35],[33,49],[72,37],[50,35],[72,48],[62,35],[33,29],[37,16],[54,18],[66,22],[81,35],[29,42],[25,27],[68,30]],"powerDelta":[[60,29],[15,44],[29,18],[81,50],[38,38],[84,29],[50,12],[63,45],[30,52],[72,18],[17,29],[41,25],[72,35],[87,40],[25,37],[60,18],[30,28],[39,14],[71,52],[50,21],[74,44],[69,26],[31,44],[61,37]],"prettyMayo":[[57,28],[11,43],[87,47],[27,17],[38,48],[63,48],[78,22],[47,12],[38,31],[73,36],[64,14],[22,33],[23,51],[86,36],[75,51],[39,20],[61,38],[29,41],[68,27],[50,21],[29,26],[48,31],[78,43],[40,39]],"quirks":[[57,26],[14,41],[86,43],[28,18],[38,46],[63,46],[47,10],[75,30],[39,30],[68,14],[24,31],[50,38],[25,48],[46,21],[64,35],[75,48],[56,16],[30,39],[37,13],[67,23],[74,39],[85,34],[40,38],[36,22]],"rage":[[58,26],[13,38],[86,42],[35,15],[38,42],[65,43],[78,26],[54,9],[28,29],[43,27],[24,46],[65,16],[68,32],[47,17],[87,32],[76,46],[17,29],[77,37],[29,38],[44,9],[67,24],[37,34],[56,18],[35,24]],"sadMayo":[[57,31],[14,59],[85,60],[19,26],[90,32],[43,9],[38,48],[62,52],[69,14],[13,42],[38,28],[73,39],[76,26],[28,38],[54,18],[86,44],[45,38],[25,53],[34,17],[76,52],[57,42],[64,23],[11,32],[44,20]],"watermelon":[[57,28],[24,60],[78,60],[20,29],[87,34],[38,9],[38,42],[63,9],[66,45],[16,45],[38,25],[74,22],[26,17],[81,46],[38,55],[50,17],[64,58],[72,34],[50,37],[26,39],[28,50],[63,19],[12,36],[73,52]]};
  var MEMO_EMPL_={};
  function emplacements_(id){
    id=String(id||'gold');
    if(MEMO_EMPL_[id])return MEMO_EMPL_[id];
    return MEMO_EMPL_[id]=(TIGES_[id]||TIGES_.gold).map(function(q,k){
      var taille=0.9+((k*37+11)%23)/100;
      return [q[0],Math.round((q[1]+44*0.63*taille/6)*10)/10,((k*53+7)%29)-14,Math.round(taille*100)/100];
    });
  }
  /* Les fruits visibles à g heures de pousse : [x, y, taille, rotation en degrés, échelle propre] ; taille 1 = mûr, entre 0 et 1 = en train de pousser. */
  function fruitsArbre_(v,id){
    var g=heuresPousse_(v),n=Math.floor(g),p=g-n,o=[],k,E=emplacements_(id);
    for(k=0;k<n&&k<24;k++)o.push([E[k][0],E[k][1],1,E[k][2],E[k][3]]);
    if(n<24&&p>0)o.push([E[n][0],E[n][1],Math.max(0.08,p),E[n][2],E[n][3]]);
    return o;
  }
  /*
   * Aura du fruit (Norman, 2026-10-29) : de la couleur du fruit (teintes relevées sur la dernière image de chacun), elle brille de plus en plus avec les heures réelles de pousse, jusqu'à la 24e ; la 24e heure est beaucoup plus prononcée que toutes les autres.
   */
  var AURAS_={gold:'#ffb21f',powerAlpha:'#ff4a2a',powerBeta:'#e8426f',powerDelta:'#ff7a1f',adventure:'#c9d63a',knowledge:'#e87848',pomegranate:'#ff3b2c',luck:'#b9d11a',arbitrariness:'#e6b834',numbers:'#79bfee',rage:'#ff4426',macguffinAlpha:'#ff9430',watermelon:'#9ccc24',macguffinBeta:'#4a7cff',quirks:'#ff8c22',angryMayo:'#ff6126',sadMayo:'#4fb0d6',moldyMayo:'#d6b13a',ayyMayo:'#c4d824',cincoMayo:'#ff9a38',prettyMayo:'#ff9c40'};
  /* « r,g,b » d'une couleur #rrggbb (pour rgba(var(--lueur),α)) */
  function rvb_(hex){var h=String(hex||'').replace('#','');if(h.length!==6)return '255,211,74';return parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16);}
  /* Les fruits posés sur l'arbre (voir fruitsArbre_) : une image par fruit, position et taille en variables CSS (objet de style : un rendu ne réécrit que la variable qui change, jamais le visibility posé par l'animation d'usage). */
  function Fruits_(p){
    var src='/api/idle/media/ygg?name='+encodeURIComponent(p.id)+'&fruit=1',aura=AURAS_[p.id]||'#ffd34a';
    return p.fruits.map(function(f){
      return h('img',{class:'ygg-img ygg-fruit'+(f[2]===1?' ygg-mur':''),alt:'',draggable:false,src:src,
        style:{'--ygg-x':f[0]+'%','--ygg-y':f[1]+'%','--ygg-k':f[2].toFixed(3),'--ygg-r':f[3]+'deg','--ygg-s':String(f[4]),'--ygg-aura':aura}});
    });
  }
  /* Plus d'images de croissance : la pousse est une taille (voir fruitsArbre_) ; la fonction reste pour les appels existants. */
  function etapeCroissance_(d,v){return null;}

  /*
   * Les PORTES (Norman, 2026-10-16) : tant que l'énergie n'a pas été placée pour activer un fruit, une porte close en bois et en fer cache son image. Fermée, elle est un dessin FIXE (deux vantaux en SVG
   * intégré, aucune image à télécharger, aucune animation, aucun filtre) ; la seule animation est l'OUVERTURE (les deux vantaux pivotent, une lueur passe), jouée une fois quand le fruit s'active, avec son
   * son (yggdrasil-sons-v1.js, « porte »). Un fruit déjà actif à l'ouverture de la page n'a pas de porte ; le fruit mangé ou récolté (inactif) retrouve sa porte close sans animation.
   * La teinte de la porte varie d'un fruit à l'autre (même dessin, seule la variable --h change).
   */
  /* Décor du titre : une touffe de feuilles (dessin SVG fixe, utilisé aux deux bouts) et une vigne. */
  var FEUILLAGE_='<svg viewBox="0 0 64 56" focusable="false" aria-hidden="true"><g fill="#3f8a3a" stroke="#1b3512" stroke-width="1.5" stroke-linejoin="round"><path d="M30 28C26 6 48 0 60 8 58 24 44 32 30 28z"/><path d="M30 28C22 40 30 54 50 52 54 38 44 28 30 28z" fill="#357a32"/><path d="M30 28C10 30 2 16 6 6 22 4 32 14 30 28z" fill="#55a449"/><path d="M30 28C12 32 4 46 12 54 26 54 34 42 30 28z" fill="#2f6e2e"/></g><g stroke="#b6e79a" stroke-width="1" fill="none" opacity=".75"><path d="M31 27 49 11M31 29 47 45M29 27 11 13M29 30 13 47"/></g><circle cx="30" cy="28" r="3.4" fill="#f0c94c" stroke="#6a4a10" stroke-width="1.2"/></svg>';
  var VIGNE_='<svg viewBox="0 0 200 17" preserveAspectRatio="none" focusable="false" aria-hidden="true"><path d="M0 3C22 14 38 1 62 8S104 15 128 6 176 2 200 9" fill="none" stroke="#4d9b3b" stroke-width="2.4" stroke-linecap="round"/><g fill="#5db04a" stroke="#1b3512" stroke-width="1"><ellipse cx="22" cy="12" rx="6" ry="3" transform="rotate(35 22 12)"/><ellipse cx="62" cy="13" rx="6" ry="3" transform="rotate(-30 62 13)"/><ellipse cx="104" cy="14" rx="6" ry="3" transform="rotate(40 104 14)"/><ellipse cx="148" cy="9" rx="6" ry="3" transform="rotate(-35 148 9)"/><ellipse cx="184" cy="12" rx="6" ry="3" transform="rotate(30 184 12)"/></g><g fill="#f4e27a" stroke="#7a5a10" stroke-width=".8"><circle cx="42" cy="6" r="2.2"/><circle cx="126" cy="7" r="2.2"/></g></svg>';
  var DUREE_OUVERTURE_=2600;
  /*
   * LES PORTES (Norman, 2026-11-02 : « les portes des fruits : une image par fruit, qui s'ouvre par le haut ») : une porte = une image carrée au thème du fruit (yggdrasil/portes/<fruit>-v1.webp, Norman 2026-12-26), posée sur tout le cadre. Elle s'ouvre EN DEUX VOLETS, comme les anciennes
   * portes (Norman, 2026-11-02) : chaque moitié de l'image pivote sur son bord extérieur, une lueur passe, le tout se fond ; à la fermeture c'est l'inverse, avec un bruit de porte de château fort. Un fruit sans porte dans la liste ci-dessous n'a PAS de porte (ni son) : ajouter son nom ici dès que son image est sur R2.
   */
  /* Couleurs des cadres (Norman, 2026-11-02 : « pour chacun des cadres d'Yggdrasil, adapte les couleurs par rapport à la porte qu'il a ») : [teinte en degrés, saturation en %, et pour une porte à DEUX couleurs : teinte et saturation de la seconde] de la couleur du CHAMP de chaque porte (pas de son liseré doré). Le cadre de la carte, la plaque du nom et la barre de croissance en dérivent. */
  var PALETTES_PORTES_={gold:[42,70],powerAlpha:[8,65],powerBeta:[206,80],powerDelta:[276,55],adventure:[26,55],knowledge:[268,50],pomegranate:[356,60],luck:[118,50],arbitrariness:[346,62,42,85],numbers:[174,55],rage:[22,75],macguffinAlpha:[36,65],watermelon:[108,58],macguffinBeta:[212,65],quirks:[18,60],angryMayo:[2,75],sadMayo:[212,28],moldyMayo:[28,48],ayyMayo:[172,50],cincoMayo:[176,58,24,85],prettyMayo:[340,62]};
  var PORTES_IMAGES_={gold:true,powerAlpha:true,powerBeta:true,powerDelta:true,adventure:true,knowledge:true,pomegranate:true,luck:true,arbitrariness:true,numbers:true,rage:true,macguffinAlpha:true,watermelon:true,macguffinBeta:true,quirks:true,angryMayo:true,sadMayo:true,moldyMayo:true,ayyMayo:true,cincoMayo:true,prettyMayo:true};
  /* Ouvertures en vidéo à fond transparent (Norman, 2026-12-29 : « pour chacune des portes, une vidéo d'ouverture ; toutes différentes ») : yggdrasil/portes/<fruit>-ouvre-v1.webm, et -ferme-v1.webm (la même à l'envers). Safari et iPhone ne savent pas lire la transparence : ils gardent la herse. */
  function videoPorteOk_(){
    try{
      var n=navigator.userAgent;
      if(/iPad|iPhone|iPod/.test(n)||(/Safari/.test(n)&&!/Chrome|Chromium|Android|Edg/.test(n)))return false;
      return Boolean(document.createElement('video').canPlayType('video/webm; codecs="vp9"'));
    }catch(_e){return false;}
  }
  /* Durée de l'ouverture : celle de la vidéo (Quirks, plus élaborée, dure plus longtemps). */
  function dureeOuverture_(id){return id==='quirks'&&videoPorteOk_()?4500:DUREE_OUVERTURE_;}
  function Porte_(p){
    var img=function(){return h('img',{src:'/yggdrasil/portes/'+encodeURIComponent(p.id)+(p.id==='rage'?'-v2':'-v1')+'.webp',alt:'',draggable:false});};
    var genre=p.ouvre?'ouvre':(p.referme?'ferme':''),video=Boolean(genre)&&videoPorteOk_();
    /* Porte close : la vidéo d'ouverture est mise en cache d'avance, pour qu'elle démarre sans attendre. */
    if(!genre&&videoPorteOk_()){var P=Porte_.charges||(Porte_.charges={});if(!P[p.id]){P[p.id]=1;try{var l=document.createElement('link');l.rel='prefetch';l.href='/yggdrasil/portes/'+encodeURIComponent(p.id)+'-ouvre-v1.webm';document.head.appendChild(l);}catch(_e){}}}
    return h('div',{class:'ygg-porte'+(p.ouvre?' ouvre':'')+(p.referme?' referme':'')+(video?' video':''),'data-porte-img':'1',style:{'--vit':String(reglages_().porte)},'aria-hidden':'true'},
      h('i',{class:'ygg-porte-lueur'}),h('div',{class:'ygg-porte-g'},img()),h('div',{class:'ygg-porte-d'},img()),
      video?h('video',{key:genre,class:'ygg-porte-video',src:'/yggdrasil/portes/'+encodeURIComponent(p.id)+'-'+genre+'-v1.webm',muted:true,autoplay:true,playsinline:true,preload:'auto',
        onPlaying:function(e){e.target.parentNode.classList.add('joue');},
        onError:function(e){e.target.parentNode.classList.remove('video');e.target.style.display='none';}}):null);
  }
  /* Porte à afficher pour ce fruit : close tant qu'il n'est pas actif ; ouverture (une seule fois) quand on le voit passer à actif. */
  /* Bruit de la porte : « porte » (pierre, lourde) ou « porteBois ». */
  /* UN seul son de porte à la fois (Norman, 2026-10-26 : « peu importe le nombre de portes qui s'ouvrent, un seul son de porte et de coq »). Plusieurs portes qui s'ouvrent (ou se ferment) au même instant ne jouent qu'UN son ; un nouveau son n'est possible qu'une fois le précédent presque fini. */
  var dernierSonPorte_={};
  function sonPorteUnique_(genre,nom,option,duree){
    var t=Date.now();
    if(dernierSonPorte_[genre]&&t-dernierSonPorte_[genre]<duree)return false;
    dernierSonPorte_[genre]=t;
    son_(nom,option);
    return true;
  }
  function nomSonPorte_(){return 'herse';}
  /* Bruit de la porte qui se referme : un son à part (le son d'ouverture à l'envers sonnait mal). */
  function nomSonFerme_(){return 'herseFerme';}
  /*
   * Portes revues après une renaissance (Norman, 2026-10-16) : « après un rebirth, les portes doivent être fermées ; avec l'auto actif, on doit quand même les voir s'ouvrir à la première visite du
   * menu, même si le fruit est déjà bien avancé, voire prêt ». On retient, par renaissance (records.totalRebirths), les fruits dont on a déjà vu la porte s'ouvrir ; un fruit actif absent de cette liste
   * montre sa porte close puis l'ouvre (avec le son). Liste gardée dans le stockage (donc liée au compte, voir prefs-compte-v1.js) ; une nouvelle renaissance la vide.
   */
  var CLE_PORTES_VUES_='soreal_idle_ygg_portes_vues_v1';
  function renaissances_(){try{return Number(window.__SOREAL_IDLE_META_HOST_V130__.getIdleEtat().systemes.records.totalRebirths)||0;}catch(_e){return 0;}}
  function portesVues_(){
    var r=renaissances_(),o=null;
    try{o=JSON.parse(localStorage.getItem(CLE_PORTES_VUES_)||'null');}catch(_e){}
    if(!o||typeof o!=='object'||Number(o.r)!==r||!Array.isArray(o.v))return {r:r,v:[]};
    return o;
  }
  function porteVue_(id){return portesVues_().v.indexOf(id)>=0;}
  /* Le coq : UNE fois par renaissance, à la toute première animation d'ouverture de porte (Norman, 2026-10-22 : pas une question d'heure, la première ouverture de la porte après une renaissance), juste après le son de la porte. Mémorisé par renaissance (stockage lié au compte, règle n°6). */
  var CLE_COQ_='soreal_idle_ygg_coq_v1';
  function coqPremiereOuverture_(vit){
    var r=renaissances_(),o=null;
    try{o=JSON.parse(localStorage.getItem(CLE_COQ_)||'null');}catch(_e){}
    if(o&&typeof o==='object'&&Number(o.r)===r)return false;
    try{localStorage.setItem(CLE_COQ_,JSON.stringify({r:r}));}catch(_e){}
    var S=window.__SOREAL_IDLE_YGG_SONS_V1__;
    if(!S||typeof S.coq!=='function')return false;
    return Boolean(S.coq(2600*(Number(vit)>0?Number(vit):1)));
  }
  function noterPorteVue_(id,vue){
    var o=portesVues_(),i=o.v.indexOf(id);
    if(vue&&i<0)o.v.push(id);else if(!vue&&i>=0)o.v.splice(i,1);else if(Number(o.r)===renaissances_()&&(vue===(i>=0)))return;
    try{localStorage.setItem(CLE_PORTES_VUES_,JSON.stringify({r:o.r,v:o.v}));}catch(_e){}
  }
  /* Les portes restent en place tant que Norman n'a pas fourni les siennes (une par arbre et fruit) : mettre PORTES_ACTIVES_ à false seulement à ce moment-là (2026-11-02 : retirées trop tôt, puis remises). */
  /* Les portes s'ouvrent À TOUR DE RÔLE (Norman, 2026-12-29 : « ça lag » : toutes les vidéos se décodaient en même temps) : chacune réserve son créneau après la précédente et reste close en attendant. Un seul son pour toute la série. */
  function enfiler_(id){
    var m=Date.now(),debut=Math.max(m,etat.finFile||0);
    etat.ouvre[id]=debut;(etat.attente||(etat.attente={}))[id]={premiere:debut===m};etat.finFile=debut+dureeOuverture_(id)*reglages_().porte;
    if(debut>m&&typeof rafraichir_==='function')setTimeout(rafraichir_,debut-m+20);
  }
  function porteDe_(id,actif){
    if(PORTES_IMAGES_[id]!==true)return null;
    var A=etat.actif||(etat.actif={}),F=etat.referme||(etat.referme={}),Q=etat.attente||(etat.attente={});
    var close={id:id,ouvre:false,referme:false};
    if(etat.attenteAnim&&etat.attenteAnim[id])return null;   /* la porte ne se referme qu'après la scène de cet arbre */
    if(!actif){
      if(Q[id]&&Date.now()<etat.ouvre[id])return close;
      /* l'animation de manger / récolter joue sur les fruits : la porte ne se referme qu'après (animer_ redessine la page à la fin) */
      if(etat.anim&&etat.anim[id]&&Date.now()<etat.anim[id])return null;
      /* Norman (2026-10-27) : « les portes font un rollback à l'ouverture » : une réponse en retard qui annonce encore le fruit inactif juste après l'activation refermait la porte en pleine ouverture (puis elle se rouvrait). Pendant l'animation d'ouverture, on ne referme jamais : si le fruit est vraiment inactif, la fermeture se joue juste après. */
      if(etat.ouvre&&etat.ouvre[id]&&Date.now()-etat.ouvre[id]<dureeOuverture_(id)*reglages_().porte)return {id:id,ouvre:true,referme:false};
      /* Le fruit vient d'être mangé ou récolté (il était actif, il ne l'est plus : l'auto ne l'a pas relancé) : la porte se referme, avec l'animation d'ouverture à l'envers et un son de fermeture à part. */
      if(A[id]){delete A[id];F[id]=Date.now();sonPorteUnique_('ferme',nomSonFerme_(),reglages_().porte,1200);}
      etat.fermees[id]=true;delete etat.ouvre[id];delete Q[id];noterPorteVue_(id,false);
      if(F[id]&&Date.now()-F[id]<DUREE_OUVERTURE_*reglages_().porte)return {id:id,ouvre:false,referme:true};
      delete F[id];
      return {id:id,ouvre:false,referme:false};
    }
    A[id]=true;delete F[id];
    if(!etat.fermees[id]&&!etat.ouvre[id]&&!porteVue_(id))etat.fermees[id]=true;   /* premiere visite depuis la renaissance : la porte s'ouvre meme si le fruit est deja actif */
    var vit=reglages_().porte;
    if(etat.fermees[id]){delete etat.fermees[id];enfiler_(id);}
    var t=etat.ouvre[id];
    if(t&&Q[id]){
      if(Date.now()<t)return close;
      /* Créneau passé sans avoir été affiché (menu quitté entre-temps) : la porte reprend sa place dans la file. */
      if(Date.now()-t>=dureeOuverture_(id)*vit){enfiler_(id);t=etat.ouvre[id];if(Date.now()<t)return close;}
      var premiere=Q[id].premiere;delete Q[id];noterPorteVue_(id,true);
      if(premiere&&sonPorteUnique_('ouvre',nomSonPorte_(),vit,1200))coqPremiereOuverture_(vit);
    }
    if(t&&Date.now()-t<dureeOuverture_(id)*vit)return {id:id,ouvre:true,referme:false};
    delete etat.ouvre[id];
    return null;
  }

  /* Réglages de la porte (Norman, 2026-10-26 : l'ancien module d'essai des animations et des sons est supprimé) : valeurs fixes, celles d'origine. */
  var REGLAGES_DEFAUT_={cadence:110,sens:-1,porte:1,son:'pierre'};
  function reglages_(){return {cadence:REGLAGES_DEFAUT_.cadence,sens:REGLAGES_DEFAUT_.sens,porte:REGLAGES_DEFAUT_.porte,son:REGLAGES_DEFAUT_.son};}

  /*
   * « Tier max » du jeu (lu dans le jeu, build 1260, 2026-12-08 : FruitController::fruitMaxxed et AllYggdrasil::consumeAll) : le fruit a poussé jusqu'au tier ACHETÉ (harvestTier >= maxTier, au moins 1), et non « tier acheté au plafond ».
   * FruitController::usePoop applique la case « Poop seulement au tier max » à TOUT usage : hors de ce cas aucune Poop n'est consommée (la case Poop du fruit reste cochée).
   */
  function pleinementPousse_(v){return v.tier>=1&&Math.floor((Number(v.growth)||0)+1e-9)>=v.tier;}
  function poopPermise_(v){return !etat.soloMax||pleinementPousse_(v);}

  /* Ce que donnerait le fruit prêt (lecture seule du moteur, idle-ygg-apercu-v1) : graines si on RÉCOLTE, graines et bonus si on MANGE (Norman, 2026-10-22). Avec la Poop choisie si elle est cochée et en stock. */
  function decimal_(x,max){return nb_(x).toLocaleString('fr-FR',{maximumFractionDigits:max});}
  function texteEffet_(code,x){
    switch(code){
      case 'gold':return '+'+grand_(x)+' Or';
      case 'powerAlpha':return '+'+grand_(x)+' Fruit de Puissance α';
      case 'powerBeta':return '+'+grand_(x)+' Fruit de Puissance β';
      case 'powerDelta':return '+'+grand_(x)+' Fruit de Puissance δ';
      case 'numbers':return '+'+grand_(x)+' Fruit de Nombres';
      case 'adventure':return '+'+grand_(x)+' Puissance et Défense d’Aventure';
      case 'experience':return '+'+grand_(x)+' EXP';
      case 'luck':return '+'+decimal_(x,2)+' % de chance de drop';
      case 'ap':return '+'+grand_(x)+' AP';
      case 'pp':return '+'+decimal_(x,3)+' PP';
      case 'macguffin':return '+'+grand_(x)+' niveaux de MacGuffin';
      case 'quirks':return '+'+grand_(x)+' QP';
      case 'mayo':return '+'+decimal_(x,3)+' de mayo';
    }
    return '';
  }
  /*
   * Le nombre de chaque gain dans son propre élément (Norman, 2026-10-30 : « Manger : +4 graines +252Qa Or doit être plus visible, avec le code couleur du Qa comme pour le reste ») : le module des nombres en couleur (nombres-couleur-v1.js) ne traite que les textes
   * courts ; une ligne entière « Manger : +4 graines · +252Qa Or » était trop longue, le « Qa » restait de la couleur du texte.
   */
  /* Un gain « +252Qa Or » : le nombre dans son propre élément (« + », <span class="ygg-n">252Qa</span>, « Or ») ; texte voisin fusionné. */
  function nombreEnf_(t){
    var m=/^\+(\d[\d.,]*(?:[eE][+\-]?\d+|[A-Za-z]{0,4}))/.exec(t);
    return m?['+',h('span',{class:'ygg-n'},m[1]),t.slice(m[0].length)]:[t];
  }
  function apercuVm_(d,v,c){
    var a=v.e&&v.e.apercu;
    if(!v.pret||!a||!a.sans)return null;
    var avecPoop=Boolean(c.poop&&d.poop>0&&a.avec);
    var p=avecPoop?a.avec:a.sans;
    var manger=['+'+grand_(p.eat.seeds)+' graines'].concat((p.eat.effets||[]).map(function(e){return texteEffet_(e[0],e[1]);}).filter(Boolean));
    return {manger:manger,recolte:'+'+grand_(p.harvest.seeds)+' graines',avecPoop:avecPoop};
  }
  /* Popup d'informations d'un arbre (hors de la page : jamais touché par le redessin). Contenu reconstruit à chaque rendu de la carte tant qu'il est ouvert. */
  var apercusOuverts_={},infoOuvert_=null;
  function remplirInfo_(boite,id){
    var a=apercusOuverts_[id];
    boite.textContent='';
    function ligne(libelle,texte,note){var d=document.createElement('div');var b=document.createElement('b');b.textContent=libelle;var g=document.createElement('span');g.appendChild(b);g.appendChild(document.createTextNode(' : '+texte));d.appendChild(g);if(note){d.className='ygg-ligne-manger';var n=document.createElement('span');n.className='ygg-poop-note';n.textContent=note;d.appendChild(n);}boite.appendChild(d);}
    var t=document.createElement('div');t.className='ygg-info-titre';t.textContent=a&&a.nom||'';boite.appendChild(t);
    if(!a){var v=document.createElement('div');v.textContent='Rien de prêt pour le moment.';boite.appendChild(v);}
    else{ligne('Manger',a.manger.join(' · '),a.avecPoop?'(avec la Poop)':'');ligne('Récolter',a.recolte);}
    var f=document.createElement('button');f.type='button';f.className='ygg-info-fermer';f.textContent='Fermer';f.onclick=fermerInfo_;boite.appendChild(f);
  }
  function fermerInfo_(){var f=document.querySelector('.ygg-info-fond');if(f&&f.parentNode)f.parentNode.removeChild(f);infoOuvert_=null;document.removeEventListener('keydown',toucheInfo_);}
  function toucheInfo_(e){if(e.key==='Escape')fermerInfo_();}
  function ouvrirInfo_(id){
    fermerInfo_();
    var fond=document.createElement('div');fond.className='ygg-info-fond';
    var boite=document.createElement('div');boite.className='ygg-apercu';boite.setAttribute('role','dialog');
    fond.appendChild(boite);fond.addEventListener('click',function(e){if(e.target===fond)fermerInfo_();});
    infoOuvert_=id;remplirInfo_(boite,id);document.body.appendChild(fond);document.addEventListener('keydown',toucheInfo_);
  }
  function majInfo_(id){if(infoOuvert_!==id)return;var b=document.querySelector('.ygg-info-fond .ygg-apercu');if(b)remplirInfo_(b,id);}
  function Apercu_(a){
    var m=[];
    a.manger.forEach(function(t,i){if(i)m.push(' · ');m=m.concat(nombreEnf_(t));});
    return h('div',{class:'ygg-apercu','data-ygg-apercu':''},
      h('div',{class:'ygg-ligne-manger'},h('span',null,fus_([h('b',null,'Manger'),' : '].concat(m))),a.avecPoop?h('span',{class:'ygg-poop-note'},'(avec la Poop)'):null),
      h('div',null,fus_([h('b',null,'Récolter'),' : '].concat(nombreEnf_(a.recolte)))));
  }
  /*
   * Jamais d'animation de rétrécissement (Norman, 2026-10-27 : « on voit des fruits max rétrécir jusqu'à redevenir un tas de terre : c'est du spoil »). Les images grossissent en 4 s ; mais quand une carte reçoit une pousse PLUS PETITE que celle qu'elle montrait,
   * ou le fruit d'une autre carte (changement de page, état en retard corrigé par la synchro), elle prend sa nouvelle taille d'un coup : data-ygg-snap coupe la transition pour ce rendu.
   */
  etat.echelles={};
  function snap_(pos,id,s,f){
    var o=etat.echelles[pos];etat.echelles[pos]={id:id,s:s,f:f};
    return Boolean(o)&&(o.id!==id||s<o.s-0.0005||f<o.f-0.0005);
  }
  /* Compteur au-dessus de l'arbre (Norman, 2026-11-04) : « 2/8 » = 2 fruits prêts sur les 8 que porte l'arbre à son niveau actuel ; 0/8 si aucun n'est mûr, 8/8 s'ils le sont tous. Plus « niveau / niveau maximum » : le maximum n'apprend rien au joueur (et révélait la suite). Un fruit est prêt quand son heure de pousse est écoulée (nombre d'heures de pousse pleines, au plus le nombre de fruits). */
  function fruitsPrets_(v){var t=Math.max(0,Math.floor(Number(v.tier)||0));return Math.max(0,Math.min(t,Math.floor((Number(v.growth)||0)+1e-9)));}
  /* Variables de couleur de la porte, en objet de style (--yg-h / --yg-s : teinte et saturation ; --yg-h2 / --yg-s2 : seconde couleur d'une porte à deux couleurs ; --yg-k : poids du dégradé). */
  function styleCarte_(id,lueur){
    var p=PALETTES_PORTES_[id],o={};
    if(p){o['--yg-h']=String(p[0]);o['--yg-s']=p[1]+'%';o['--yg-h2']=String(p.length>2?p[2]:p[0]);o['--yg-s2']=(p.length>3?p[3]:p[1])+'%';o['--yg-k']=p.length>2?'.75':'0';}
    if(lueur)o['--lueur']=rvb_(AURAS_[id]);
    return o;
  }
  /* Modèle de vue d'une carte : tout ce que le composant dessine, calculé ici (avec les effets de bord d'avant : portes, sons, mémoire des tailles). */
  function carteVm_(d,v,pos){
    var def=v.def,id=def.id,c=choix_(id);
    var alerte=Boolean(d.brille&&d.brille[id]&&v.active&&v.tier>0);/* Yggdrasil Harvest Light : le serveur ne liste que les fruits actifs ayant au moins le niveau 1 (achat fait). */
    var frac=v.tier>0?Math.max(0,Math.min(1,v.growth/v.tier)):0;
    var heures=v.growth*d.tierSec/3600;
    var temps=v.tier>0?(window.__SOREAL_IDLE_META_HOST_V130__.formatterHeuresIdleV47_?window.__SOREAL_IDLE_META_HOST_V130__.formatterHeuresIdleV47_(heures)+' / '+window.__SOREAL_IDLE_META_HOST_V130__.formatterHeuresIdleV47_(v.tier*d.tierSec/3600):''):'';
    var coutAct=v.e.activationCost!=null?v.e.activationCost:(def.activationCost||0);
    var ress=def.resource==='magic'?'Magic':'Energy';
    var principal;
    if(v.tier<=0)principal={t:'verrou'};
    else if(!v.active){
      /* Norman (2026-10-29) : le bouton Activer reste grisé tant que l'Énergie ou la Magie nécessaire n'est pas générée ET disponible dans la barre du haut ; bleuté quand il coûte de la Magie (comme le fond de la carte). */
      var manque=manqueActiver_(def.resource,coutAct);
      principal={t:'activer',magie:def.resource==='magic',res:def.resource==='magic'?'magic':'energy',cout:String(nb_(coutAct)),coutTxt:grand_(coutAct),ress:ress,manque:manque,
        titre:manque?titreManque_(def.resource):'Coût : '+grand_(coutAct)+' '+ress};
    }
    else if(!v.pret)principal={t:'pousse'};
    else principal={t:'utiliser',libelle:c.mode==='harvest'?'Récolter':'Manger'};
    var coutUp=v.e.nextTierCost;
    var amelio=v.max?{t:'max'}:{t:'ameliorer',actif:d.seeds>=nb_(coutUp),libelle:v.tier<=0?'Débloquer':'Améliorer',cout:coutUp!=null?grand_(coutUp):null};
    var auto=null;
    if(v.e.autoActivate)auto={t:'acquis'};
    else if(v.e.autoShopId)auto={t:'achat',actif:d.exp>=nb_(v.e.autoCost),titre:'Cap '+ress+' total requis : '+grand_(v.e.autoRequiredCap||0),shopId:String(v.e.autoShopId),cap:Number(v.e.autoRequiredCap)||0,res:def.resource==='magic'?'magic':'energy',cout:grand_(v.e.autoCost||0)};
    /* Aucun fruit n'est jamais visible derrière une porte close (Norman, 2026-11-02) : même si l'image de la porte tarde ou manque, les fruits ne sont pas dessinés tant que le fruit n'est pas actif. */
    var porte=porteDe_(id,Boolean(v.active));
    var decor=FRUITS_24_[id]===true;
    var max=v.tier>0&&v.tier>=d.maxTier;
    return {id:id,nom:def.name||id,tier:v.tier,prets:fruitsPrets_(v),pret:v.pret,magie:def.resource==='magic',pousse:v.active&&!v.pret&&v.tier>0,max:max,alerte:alerte,active:Boolean(v.active),
      styleCarte:styleCarte_(id,max||alerte),decor:decor,snap:decor&&snap_(pos,id,0,v.tier>0?heuresPousse_(v):0),porte:porte,
      arbre:decor&&v.tier>0?fruitsArbre_(v,id):null,emoji:emoji_(id,def.name),apercu:apercuVm_(d,v,{poop:c.poop&&poopPermise_(v)}),
      frac:frac,temps:temps,principal:principal,amelio:amelio,auto:auto,
      poopPresse:Boolean(c.poop&&d.poop>0),poopVide:!(d.poop>0),modeRecolte:c.mode==='harvest'};
  }
  function Principal_(c){
    var p=c.principal;
    if(p.t==='verrou')return h('button',{type:'button',class:'ygg-btn vert',disabled:true},'Activer');
    if(p.t==='activer')return h('button',{type:'button',class:'ygg-btn vert'+(p.magie?' ygg-act-magie':''),'data-ygg-act':p.res,'data-ygg-cout':p.cout,disabled:p.manque,title:p.titre,onClick:function(){API.activer(c.id);}},'Activer',h('small',null,p.coutTxt+' '+p.ress));
    if(p.t==='pousse')return h('button',{type:'button',class:'ygg-btn vert',disabled:true},'Pousse…');
    return h('button',{type:'button',class:'ygg-btn',onClick:function(){API.utiliser(c.id);}},p.libelle);
  }
  function Amelio_(c){
    var a=c.amelio;
    if(a.t==='max')return h('button',{type:'button',class:'ygg-btn vert',disabled:true},'Tier max');
    return h('button',{type:'button',class:'ygg-btn vert',disabled:!a.actif,onClick:function(){API.ameliorer(c.id);}},a.libelle,a.cout!=null?h('small',null,a.cout+' graines'):null);
  }
  function Auto_(c){
    var a=c.auto;
    if(!a)return null;
    if(a.t==='acquis')return h('div',{class:'ygg-auto'},'⚡ Auto-Activate');
    return h('div',{class:'ygg-auto'},h('button',{type:'button',class:'ygg-btn',disabled:!a.actif,title:a.titre,onClick:function(){window.__acheterAutoYggIdleV1__(a.shopId,a.cap,a.res);}},'Auto-Activate',h('small',null,a.cout+' EXP')));
  }
  function scenes_(){return window.__SOREAL_IDLE_YGG_SCENES_V1__||null;}
  function Vitre_(c){
    var id=c.id,attente=Boolean(etat.attenteAnim&&etat.attenteAnim[id]),toile=Boolean(scenes_()&&(attente||(c.arbre&&!(c.porte&&!c.active))));
    if(toile)scenes_().reveiller();
    if(c.apercu){apercusOuverts_[id]=Object.assign({nom:c.nom},c.apercu);majInfo_(id);}else{delete apercusOuverts_[id];if(infoOuvert_===id)majInfo_(id);}
    return h('div',{class:'ygg-vitre ygg-portrait'+(c.decor?' ygg-decor':'')+(toile?' ygg-avec-toile':''),'data-ygg-snap':c.snap?'1':undefined,style:c.decor?{backgroundImage:'url('+(window.__SOREAL_IDLE_YGG_DECOR_V1__||function(f){return '/yggdrasil/decors/'+f+'-v1.webp';})(id)+')'}:undefined},
      c.porte&&!c.active?null:(c.arbre?h(Fruits_,{id:id,fruits:c.arbre}):h(Image_,{nom:id,secours:c.emoji})),
      c.porte?h(Porte_,c.porte):null,
      toile?h('canvas',{key:'toile',class:'ygg-toile','data-ygg-toile':id,'data-morph-vivant':true,'aria-hidden':'true'}):null,
      c.apercu?h(Apercu_,c.apercu):null,
      c.apercu?h('button',{type:'button',class:'ygg-info-btn','aria-label':'Informations','data-ygg-info':id,onClick:function(e){if(e&&e.stopPropagation)e.stopPropagation();ouvrirInfo_(id);}},'i'):null);
  }
  function Carte_(c){
    var id=c.id,vitre=h(Vitre_,c);
    return h('div',{class:'ygg-carte'+(c.pret?' pret':'')+(c.magie?' magie':'')+(c.pousse?' pousse':'')+(c.max?' ygg-max':'')+(c.alerte?' ygg-alerte':''),'data-fruit':id,style:c.styleCarte},
      h('div',{class:'ygg-nom'},fus_([c.nom+(c.tier>0?' ':''),c.tier>0?h('span',null,'('+c.prets+'/'+c.tier+')'):null])),
      c.max?h('div',{class:'ygg-halo-max',key:'h'},vitre):vitre,
      h('div',{class:'ygg-barre'+(c.tier>0?'':' vide'),title:'Croissance'},h('i',{style:{width:(c.frac*100).toFixed(1)+'%'}})),
      h('div',{class:'ygg-temps'},c.temps||' '),
      h('div',{class:'ygg-actions'},h(Principal_,c),h(Amelio_,c)),
      h('button',{type:'button',class:'ygg-poop','aria-pressed':String(c.poopPresse),disabled:c.poopVide,onClick:function(){API.poop(id);}},h('span',{class:'ygg-mini'},h(Image_,{nom:'poop',secours:'💩'})),'Poop'),
      h('div',{class:'ygg-mode',role:'group','aria-label':'Manger ou récolter'},
        h('button',{type:'button','aria-pressed':String(!c.modeRecolte),onClick:function(){API.mode(id,'eat');}},'Manger'),
        h('button',{type:'button','aria-pressed':String(c.modeRecolte),onClick:function(){API.mode(id,'harvest');}},'Récolter')),
      Auto_(c));
  }

  function bonus_(d){
    var perm=d.data.permanent||{};
    var lignes=[];
    var ids={};d.fruits.forEach(function(v){ids[v.def.id]=true;});
    if(ids.luck)lignes.push(['Bonus de chance de drop',nb_(perm.luckDropPct),' %']);
    if(ids.powerAlpha)lignes.push(['Bonus Fruit de Puissance α',nb_(d.data.runPowerAlphaValue),'']);
    if(ids.powerBeta)lignes.push(['Bonus Fruit de Puissance β',nb_(perm.powerBetaValue),'']);
    if(ids.powerDelta)lignes.push(['Bonus Fruit de Puissance δ',nb_(perm.powerDeltaValue),'']);
    if(ids.numbers)lignes.push(['Bonus Fruit de Nombres',nb_(perm.numbersValue),'']);
    return lignes.filter(function(l){return l[1]>0;}).map(function(l){return [l[0],grand_(l[1])+l[2]];});
  }

  /* Modèle de vue de la page entière (null : système verrouillé, aucune page). */
  function preparer_(j){
    style_();
    var d=lire_(j);
    if(!d)return null;
    chargerModes_(j&&j.nom);
    var pretsIds=d.fruits.filter(function(v){return v.pret;}).map(function(v){return v.def.id;});
    if(etat.pretsVus!==null&&pretsIds.some(function(id){return etat.pretsVus.indexOf(id)===-1;}))son_('pret');
    etat.pretsVus=pretsIds;
    var pages=Math.max(1,Math.ceil(d.fruits.length/PAR_PAGE));
    if(etat.page>pages)etat.page=pages;
    var debut=(etat.page-1)*PAR_PAGE;
    var cartes=d.fruits.slice(debut,debut+PAR_PAGE).map(function(v,i){return carteVm_(d,v,i);});
    var brown=d.x.brownHeart?' · Brown Heart : '+(d.x.nextFreePoopIn===1?'la prochaine est gratuite':'gratuite dans '+ent_(d.x.nextFreePoopIn)):'';
    var poopFacteur=String(Math.round((nb_(d.x.poopFactor)||1.5)*100)/100).replace('.',',');
    return {pages:pages,page:etat.page,aide:etat.aide,soloMax:etat.soloMax,seeds:grand_(d.seeds),poop:grand_(d.poop),cartes:cartes,
      pretsMax:d.fruits.some(function(v){return v.pret&&pleinementPousse_(v);}),prets:d.fruits.some(function(v){return v.pret&&v.tier>=1;}),bonus:bonus_(d),
      note:'Poop ×'+poopFacteur+' · tier max '+d.maxTier+brown+' · poop achetable à la boutique AP, rayon Boosts.'};
  }
  function Page_(p){
    var onglets=null;
    if(p.pages>1){
      onglets=[];
      for(var n=1;n<=p.pages;n++)onglets.push((function(q){return h('button',{type:'button',role:'tab',class:'ygg-onglet','aria-selected':String(q===p.page),key:q,onClick:function(){API.aller(q);}},'Page '+q);})(n));
      onglets=h('div',{class:'ygg-onglets',role:'tablist'},onglets);
    }
    var bonus=[];
    p.bonus.forEach(function(l,i){if(i)bonus.push(h('br',null));bonus.push(fus_([l[0]+' : ',h('b',null,l[1])]));});
    return h('div',{class:'ygg-page'},h('div',{class:'ygg-cadre'},
      h('div',{class:'ygg-entete'},h('button',{type:'button',class:'ygg-aide-bouton',onClick:function(){API.aide();}},'Que faire ici ?'),
        h('div',{class:'ygg-titre'},h('i',{class:'ygg-feu g',dangerouslySetInnerHTML:{__html:FEUILLAGE_}}),h('i',{class:'ygg-feu d',dangerouslySetInnerHTML:{__html:FEUILLAGE_}}),h('i',{class:'ygg-vigne',dangerouslySetInnerHTML:{__html:VIGNE_}}),
          h('b',null,'Yggdrasil, l’Arbre-Monde'),h('small',null,'(et pourtant tu le fertilises avec du caca)'))),
      h('div',{class:'ygg-aide'+(p.aide?' ouvert':'')},fus_(['Chaque tier donne une heure de croissance de plus. ',h('b',null,'Active'),' un fruit, laisse-le pousser, puis ',h('b',null,'mange-le'),' pour son effet ou ',h('b',null,'récolte-le'),' pour doubler les graines. Les graines servent à ',h('b',null,'améliorer'),' les fruits. Une poop (+50 % avant arrondi) s’utilise sur le prochain fruit mangé ou récolté.'])),
      /* Compteurs de graines et de Poop EN HAUT de la page (Norman, 2026-10-25) */
      h('div',{class:'ygg-monnaies-haut'},h('div',{class:'ygg-monnaies'},
        h('div',{class:'ygg-monnaie'},h('span',{class:'ygg-vignette'},h(Image_,{nom:'seed',secours:'🌱'})),p.seeds),
        h('div',{class:'ygg-monnaie'},h('span',{class:'ygg-vignette'},h(Image_,{nom:'poop',secours:'💩'})),p.poop))),
      /* Cadre « Manger / récolter tous les fruits » EN HAUT, sous les compteurs de graines (Norman, 2026-11-09), sur UNE seule ligne */
      h('div',{class:'ygg-bas'},
        h('div',{class:'ygg-actions-bas'},
          h('button',{type:'button',class:'ygg-btn',disabled:!p.pretsMax,onClick:function(){API.tout('max');}},'Manger / récolter tous les fruits au tier max'),
          h('button',{type:'button',class:'ygg-btn',disabled:!p.prets,onClick:function(){API.tout('tous');}},'Manger / récolter tous les fruits ≥ tier 1'),
          h('label',{class:'ygg-solo'},h('input',{type:'checkbox',checked:p.soloMax,onChange:function(e){API.soloMax(e.currentTarget.checked);}}),' Poop seulement sur les fruits au tier max')),
        bonus.length?h('div',{class:'ygg-bonus'},bonus):null),
      onglets,
      h('div',{class:'ygg-grille'},p.cartes.map(function(c){return h(Carte_,Object.assign({key:c.id},c));})),
      h('div',{class:'ygg-note'},p.note)));
  }
  /* Entrée de la page : le modèle est confié au pont, qui rend le composant dans un conteneur persistant et rend ici la chaîne stable à mettre dans la page. Sans Preact ou sans pont : '' (le repli historique de meta-progression prend la main). */
  function page(j){
    var V=window.__SOREAL_IDLE_VDOM_V1__;
    var vm=preparer_(j);
    if(!vm||!h||!V)return '';
    return V.monter('ygg',Page_,vm);
  }
  /* Rendu synchrone vers une chaîne HTML (tests, débogage) : jamais utilisé par la page. */
  function html(j){
    var V=window.__SOREAL_IDLE_VDOM_V1__;
    var vm=preparer_(j);
    return vm&&h&&V?V.rendreHtml(Page_,vm):'';
  }
  /* Nouveau rendu local, sans redessiner tout le menu (aide ouverte ou fermée). */
  function rerendre_(){
    var V=window.__SOREAL_IDLE_VDOM_V1__,Hh=H_(),j=Hh&&Hh.getIdleEtat&&Hh.getIdleEtat();
    if(!V||!j)return;
    var vm=preparer_(j);
    if(vm)V.monter('ygg',Page_,vm);
  }

  /* ---------- Actions ---------- */
  function trouver_(id){
    var d=lire_(H_().getIdleEtat());
    if(!d)return null;
    for(var i=0;i<d.fruits.length;i++)if(d.fruits[i].def.id===id)return {d:d,v:d.fruits[i]};
    return null;
  }
  /*
   * Animation d'usage (Norman, 2026-10-29) : MANGER = les fruits rétrécissent un par un, à tour de rôle, chacun sur un coup de mâchoire (bruit de mâche) ; RÉCOLTER (en graines) = chaque fruit se défait en mini particules qui tombent au sol.
   * Les copies des fruits vivent dans une couche à part (data-morph-garder) : la réponse du moteur vide l'arbre réel tout de suite, la couche continue seule. Sans fruit visible ou avec « réduire les animations » : seulement le son.
   */
  function animer_(id,mode){
    var recolte=mode==='harvest';
    var vit=null,imgs=[];
    try{vit=document.querySelector('.ygg-carte[data-fruit="'+id+'"] .ygg-vitre.ygg-decor');imgs=vit?[].slice.call(vit.querySelectorAll('img.ygg-fruit')):[];}catch(_e){imgs=[];}
    /* Seuls les fruits COMPLETS (mûrs) croquent et tombent en graines ; le fruit qui pousse encore (Norman, 2026-10-29) rétrécit seulement jusqu'à disparaître, en silence. */
    var n=imgs.length,nm=imgs.filter(function(im){return im.classList.contains('ygg-mur');}).length,im_=0;
    var pas=nm?Math.max(0.11,Math.min(0.3,2.6/nm)):0.28;
    var scene=scenes_(),duree=0,etiquette='';
    if(recolte&&apercusOuverts_[id])etiquette=(/^\+\S+/.exec(apercusOuverts_[id].recolte||'')||[''])[0];
    if(scene&&vit&&n)duree=scene.jouer(id,recolte,imgs,etiquette);
    var bruit=function(){if(recolte)son_('recolter');else if(nm)son_('manger',{n:nm,pas:pas});};
    if(duree)setTimeout(bruit,recolte?1100:1500);else bruit();
    var reduit=false;try{reduit=Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){reduit=false;}
    if(!vit||!n||reduit||typeof imgs[0].animate!=='function')return;
    if(duree){
      var bout=Date.now()+duree*1000+60;
      (etat.anim||(etat.anim={}))[id]=bout;
      setTimeout(function(){if(etat.anim&&etat.anim[id]===bout)delete etat.anim[id];rafraichir_();},duree*1000+100);
      return;
    }
    var ov=document.createElement('div');ov.className='ygg-anim-v1';ov.setAttribute('data-morph-garder','');ov.setAttribute('aria-hidden','true');
    var H=vit.clientHeight||200,couleur=AURAS_[id]||'#ffd34a',teintes=[couleur,couleur,'#ffffff','#ffe9a0'];
    var fin=0;
    imgs.forEach(function(img,i){
      var copie=img.cloneNode(false);copie.classList.add('ygg-anim-fruit');
      ov.appendChild(copie);img.style.visibility='hidden';
      var k=(parseFloat(img.style.getPropertyValue('--ygg-k'))||1)*(parseFloat(img.style.getPropertyValue('--ygg-s'))||1);
      var base='translate(-50%,-50%) rotate('+(parseFloat(img.style.getPropertyValue('--ygg-r'))||0)+'deg) scale(';
      var mur=img.classList.contains('ygg-mur'),rang=mur?im_++:nm;
      if(!recolte||!mur){
        var d=recolte?rang*0.05:rang*pas,dur=0.3;
        copie.animate([{transform:base+k+')',opacity:1},{transform:base+(k*1.08)+')',opacity:1,offset:0.25},{transform:base+'0)',opacity:0}],{duration:dur*1000,delay:d*1000,fill:'both',easing:'ease-in'});
        fin=Math.max(fin,d+dur);
      }else{
        var d0=rang*0.05,dur0=0.22;
        copie.animate([{transform:base+k+')',opacity:1},{transform:base+(k*1.15)+')',opacity:0.9,offset:0.3},{transform:base+(k*0.2)+')',opacity:0}],{duration:dur0*1000,delay:d0*1000,fill:'both',easing:'ease-out'});
        var x=parseFloat(img.style.getPropertyValue('--ygg-x'))||50,y=parseFloat(img.style.getPropertyValue('--ygg-y'))||40;
        var sol=H*0.88,haut=y/100*H;
        for(var j=0;j<11;j++){
          var p=document.createElement('i');p.className='ygg-part';p.style.left=x+'%';p.style.top=y+'%';p.style.background=teintes[j%teintes.length];
          var dx=(Math.random()-0.5)*H*0.16,dy=Math.max(10,sol-haut+(Math.random()-0.5)*H*0.07),tomb=0.55+Math.random()*0.5,pose=0.5,delai=d0+0.08+Math.random()*0.14;
          p.animate([
            {transform:'translate(0,0)',opacity:0,offset:0},
            {transform:'translate('+(dx*0.15)+'px,'+(-H*0.02)+'px)',opacity:1,offset:0.08,easing:'cubic-bezier(.5,0,.9,.6)'},
            {transform:'translate('+dx+'px,'+dy+'px)',opacity:1,offset:tomb/(tomb+pose)*0.92},
            {transform:'translate('+dx+'px,'+dy+'px)',opacity:1,offset:0.94},
            {transform:'translate('+dx+'px,'+dy+'px)',opacity:0,offset:1}
          ],{duration:(tomb+pose)*1000,delay:delai*1000,fill:'both'});
          ov.appendChild(p);
          fin=Math.max(fin,delai+tomb+pose);
        }
        fin=Math.max(fin,d0+dur0);
      }
    });
    vit.appendChild(ov);
    var jusqua=Date.now()+fin*1000+120;
    (etat.anim||(etat.anim={}))[id]=jusqua;
    setTimeout(function(){
      if(ov.parentNode)ov.parentNode.removeChild(ov);
      if(etat.anim&&etat.anim[id]===jusqua)delete etat.anim[id];
      rafraichir_();
    },fin*1000+160);
  }
  /* Énergie / Magie libres de la barre du haut (celle que le joueur voit) ; vrai quand il n'y en a pas assez pour le coût. */
  function disponible_(){try{var f=window.__SOREAL_IDLE_DISPONIBLE_V2__;return typeof f==='function'?f():null;}catch(_e){return null;}}
  function manqueActiver_(ressource,cout){
    var d=disponible_();
    if(!d)return false;
    var libre=ressource==='magic'?nb_(d.magie):nb_(d.energie);
    return libre<nb_(cout);
  }
  function titreManque_(ressource){return ressource==='magic'?'Pas assez de Magie disponible : il faut qu’elle soit générée et libre dans la barre de magie du haut.':'Pas assez d’Énergie disponible : il faut qu’elle soit générée et libre dans la barre d’énergie du haut.';}
  /* Remet les boutons Activer d'aplomb sans attendre le prochain redessin de la page (l'énergie et la magie se génèrent en continu) ; rappelée aussi juste après chaque redessin. */
  function majActiver_(){
    var bs=document.querySelectorAll('.ygg-btn[data-ygg-act]');
    for(var i=0;i<bs.length;i+=1){
      var b=bs[i],manque=manqueActiver_(b.getAttribute('data-ygg-act'),b.getAttribute('data-ygg-cout'));
      if(manque!==b.disabled){
        b.disabled=manque;
        if(manque)b.setAttribute('title',titreManque_(b.getAttribute('data-ygg-act')));
        else b.removeAttribute('title');
      }
    }
  }
  try{
    (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(majActiver_);
    setInterval(function(){if(!document.hidden&&document.querySelector('.ygg-btn[data-ygg-act]'))majActiver_();},500);
  }catch(_e){/* sans minuterie : le redessin de la page suffit */}
  /*
   * Les scènes À LA SUITE (Norman, 2026-12-30 : « les fruits doivent se manger tous en même temps, mais les animations peuvent se faire à la suite… que l'écran focus sur la ligne de l'arbre où c'est en train d'arriver… pouvoir changer de menu
   * et mettre fin au focus automatique »). Les actions partent tout de suite ; chaque arbre garde ses fruits dessinés jusqu'à son tour. L'écran se centre sur l'arbre en cours. Toucher, molette ou clavier : l'écran ne
   * suit plus (les arbres hors de vue sont alors libérés sans scène). Menu quitté : tout est abandonné, les gains sont déjà acquis.
   */
  var suite_={file:[],enCours:null,suivre:false,aEnvoyer:[],envoi:false};
  function lacher_(){suite_.suivre=false;}
  function ecouter_(oui){['wheel','touchmove','pointerdown','keydown'].forEach(function(e){window[oui?'addEventListener':'removeEventListener'](e,lacher_,{capture:true,passive:true});});}
  function enSuite_(){
    var S=scenes_(),reduit=false;try{reduit=Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){}
    return Boolean(!reduit&&S&&S.attendre&&document.querySelector('.ygg-page'));
  }
  /* La file des actions est bornée (12) : on envoie tout de suite tant qu'elle a de la place, sinon on attend. */
  function place_(){var f=window.__attenteActionsMetaIdleV1__;return !(typeof f==='function'&&f()>=8);}
  function pomper_(){
    while(suite_.aEnvoyer.length&&place_())action_(suite_.aEnvoyer.shift());
    suite_.envoi=suite_.aEnvoyer.length>0;
    if(suite_.envoi)setTimeout(pomper_,30);
  }
  function envoyer_(payload){suite_.aEnvoyer.push(payload);if(!suite_.envoi)pomper_();}
  /* L'arbre tel qu'il est AVANT que le moteur le vide. */
  function retenir_(id,avecPoop){
    var t=trouver_(id);
    if(!t||!(t.v.tier>0))return false;
    var recolte=choix_(id).mode==='harvest';
    var fruits=fruitsArbre_(t.v,id).map(function(f){return {x:f[0]*6,y:f[1]*6,k:f[2],r:f[3]*Math.PI/180,s:f[4],mur:f[2]===1};});
    var a=recolte?apercuVm_(t.d,t.v,{poop:avecPoop}):null;
    var el={id:id,recolte:recolte,fruits:fruits,etiquette:a?(/^\+\S+/.exec(a.recolte||'')||[''])[0]:'',rang:t.d.fruits.indexOf(t.v)};
    (etat.attenteAnim||(etat.attenteAnim={}))[id]=el;
    suite_.file=suite_.file.filter(function(x){return x.id!==id;});suite_.file.push(el);
    scenes_().attendre(id,fruits);
    return true;
  }
  function relacher_(el){
    if(etat.attenteAnim&&etat.attenteAnim[el.id]===el){delete etat.attenteAnim[el.id];scenes_().liberer(el.id);}
  }
  function finSuite_(){
    var tous=suite_.file;suite_.file=[];if(suite_.enCours)tous.push(suite_.enCours);suite_.enCours=null;
    tous.forEach(relacher_);ecouter_(false);rafraichir_();
  }
  function bas_(){var h=document.querySelector('.soreal-idle-hud-v2'),r=h&&h.getBoundingClientRect();return r&&r.top<window.innerHeight/3?Math.max(0,r.bottom):0;}
  function carte_(id){var c=document.querySelector('.ygg-carte[data-fruit="'+id+'"]');return c&&c.offsetParent?c:null;}
  /* Écart entre le milieu de l'arbre et le milieu de la place libre sous la barre du haut (Norman, 2026-12-30 : « l'arbre n'est pas centré »). */
  function ecart_(c){var v=c.querySelector('.ygg-vitre')||c,r=v.getBoundingClientRect();return r.top+r.height/2-(bas_()+window.innerHeight)/2;}
  function visible_(c){var r=c.getBoundingClientRect();return r.bottom>bas_()+r.height/3&&r.top<window.innerHeight-r.height/3;}
  function suivante_(){
    if(suite_.enCours)return;
    var page=document.querySelector('.ygg-page');
    if(!page||!page.offsetParent){finSuite_();return;}
    var el=suite_.file.shift();
    if(!el){ecouter_(false);return;}
    suite_.enCours=el;
    var passer=function(){relacher_(el);suite_.enCours=null;rafraichir_();setTimeout(suivante_,60);};
    var placer=function(essai){
      if(suite_.enCours!==el)return;
      var c=carte_(el.id);
      if(!c){
        if(essai||!suite_.suivre||el.rang<0){passer();return;}
        etat.page=Math.floor(el.rang/PAR_PAGE)+1;rafraichir_();setTimeout(function(){placer(1);},250);return;
      }
      if(suite_.suivre&&essai<2&&Math.abs(ecart_(c))>24){window.scrollBy({top:ecart_(c),behavior:'smooth'});setTimeout(function(){placer(2);},550);return;}
      if(!suite_.suivre&&!visible_(c)){passer();return;}
      jouerArbre_(el,c);
    };
    placer(0);
  }
  function jouerArbre_(el,carte){
    var S=scenes_(),vit=carte.querySelector('.ygg-vitre.ygg-decor');
    var duree=vit?S.jouer(el.id,el.recolte,el.fruits,el.etiquette):0;
    var nm=el.fruits.filter(function(f){return f.mur;}).length;
    setTimeout(function(){if(el.recolte)son_('recolter');else if(nm)son_('manger',{n:nm,pas:Math.max(0.11,Math.min(0.3,2.6/nm))});},duree?(el.recolte?1100:1500):0);
    setTimeout(function(){
      if(suite_.enCours!==el)return;
      relacher_(el);suite_.enCours=null;rafraichir_();setTimeout(suivante_,120);
    },duree*1000+100);
  }
  function lancerUsage_(id,avecPoop){
    var c=choix_(id);
    var differe=enSuite_()&&retenir_(id,avecPoop);
    if(!differe)animer_(id,c.mode==='harvest'?'harvest':'eat');
    var payload={action:'useYggFruit',fruit:String(id),mode:c.mode==='harvest'?'harvest':'eat'};
    if(avecPoop)payload.poop=true;
    envoyer_(payload);
    if(differe){suite_.suivre=true;ecouter_(false);setTimeout(function(){if(suite_.suivre)ecouter_(true);},0);setTimeout(suivante_,60);}
  }
  var API={
    page:page,
    html:html,
    imageChargee:function(nom,img){etat.chargees[nom]=true;var f=img&&img.previousElementSibling;if(f&&f.classList&&f.classList.contains('ygg-secours'))f.style.display='none';},
    imageManquante:function(nom,img){etat.manquantes[nom]=true;if(img)img.style.display='none';},
    activer:function(id){var b=document.querySelector('.ygg-carte[data-fruit="'+id+'"] .ygg-btn[data-ygg-act]');if(b&&b.disabled)return;son_('activer');action_({action:'activateYggFruit',fruit:String(id)});},
    ameliorer:function(id){son_('ameliorer');action_({action:'upgradeYggFruit',fruit:String(id)});},
    utiliser:function(id){
      var c=choix_(id);var t=trouver_(id);
      var avec=Boolean(c.poop&&t&&t.d.poop>0&&poopPermise_(t.v));
      lancerUsage_(id,avec);
      /* Poop retenue par la case « seulement au tier max » : elle reste cochée. */
      if(avec||!(t&&t.d.poop>0))c.poop=false;
    },
    mode:function(id,mode){var m=mode==='harvest'?'harvest':'eat';if(choix_(id).mode!==m)son_('interrupteur',m==='harvest');choix_(id).mode=m;sauverModes_();rafraichir_();},
    poop:function(id){var c=choix_(id);c.poop=!c.poop;if(c.poop)son_('poop');else son_('interrupteur',false);rafraichir_();},
    aller:function(p){if(ent_(p)!==etat.page)son_('onglet');etat.page=Math.max(1,ent_(p));rafraichir_();},
    fermerAide:function(){etat.aide=false;},
    aide:function(){son_('aide');etat.aide=!etat.aide;rerendre_();},
    soloMax:function(v){etat.soloMax=Boolean(v);try{localStorage.setItem(CLE_SOLO_,v?'1':'0');}catch(_e){}son_('interrupteur',Boolean(v));rafraichir_();},
    /* « Manger / récolter tous… » : chaque fruit prêt reçoit son mode choisi, la poop (si cochée et en stock) selon la case « seulement au tier max ». */
    tout:function(critere){
      var d=lire_(H_().getIdleEtat());
      if(!d)return 0;
      var poopRestante=d.poop;
      var cibles=d.fruits.filter(function(v){return v.pret&&(critere==='max'?pleinementPousse_(v):v.tier>=1);});
      if(cibles.length)son_('tout');
      cibles.forEach(function(v,i){
        var c=choix_(v.def.id);
        var avec=Boolean(c.poop&&poopRestante>0&&poopPermise_(v));
        if(avec){poopRestante-=1;c.poop=false;}
        lancerUsage_(v.def.id,avec);
      });
      return cibles.length;
    },
    etat:etat,
    PAR_PAGE:PAR_PAGE
  };
  window.__SOREAL_IDLE_YGG_ETAPE_V1__=etapeCroissance_;
  window.__SOREAL_IDLE_YGG_V1__=API;
})();
