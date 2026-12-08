/*
 * SOREAL IDLE — Réglages de confort du jeu d'origine (Norman, 2026-12-08 : « Corrige tout comme le vrai jeu » ; interrupteurs lus dans la scène du jeu, build 1260).
 * Bloc ajouté à la catégorie « Mon jeu » des Réglages. Anti-spoil (règle n°2) : une ligne n'apparaît que si le joueur possède déjà ce qu'elle règle.
 * Préférences de COMPTE (règle n°6) : clés soreal_idle_…_v1, écrites par les modules concernés.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_REGLAGES_CONFORT_V1__)return;

  function reg(){return window.__SOREAL_IDLE_REG__||{};}
  function possede(menu,j){
    var f=reg().menuDisponibleIdleV28_;
    return typeof f==='function'&&Boolean(f(menu,j));
  }
  function redessiner(){
    var f=reg().rafraichirMenuRacineIdleV28_;
    if(typeof f==='function'){try{f();}catch(_e){}}
  }
  function section(titre,contenu){
    return '<div class="soreal-idle-section-v8"><div class="soreal-idle-window-title-v31">'+titre+'</div>'+contenu+'</div>';
  }
  function caseACocher(cle,coche,texte){
    return '<label style="display:flex;align-items:center;gap:10px;font-size:14px;color:#dce5f3;margin-bottom:8px">'+
      '<input type="checkbox" '+(coche?'checked ':'')+'onchange="window.__SOREAL_IDLE_REGLAGES_CONFORT_V1__.basculer(\''+cle+'\',this.checked)">'+
      '<span>'+texte+'</span></label>';
  }

  function confirmations(){return window.__SOREAL_IDLE_CONFIRMATIONS_V1__;}

  /* Chaque réglage : visible(j), lire(), ecrire(v), titre, texte (chaîne, ou fonction de j). */
  var REGLAGES={
    bulles:{
      visible:function(){return Boolean(window.__SOREAL_IDLE_SANS_BULLES_V1__&&window.__SOREAL_IDLE_SANS_BULLES_V1__.aideActive);},
      lire:function(){return window.__SOREAL_IDLE_SANS_BULLES_V1__.aideActive();},
      ecrire:function(v){window.__SOREAL_IDLE_SANS_BULLES_V1__.definirAide(v);},
      titre:'💬 Bulles d’aide',
      texte:'Afficher les bulles d’aide au survol. Les fiches d’objets s’affichent toujours.'
    },
    achatsExp:{
      visible:function(j){return possede('spendExp',j)&&Boolean(confirmations());},
      lire:function(){return confirmations().active('exp');},
      ecrire:function(v){confirmations().definir('exp',v);},
      titre:'🛒 Confirmer les achats EXP',
      texte:'Demander une confirmation avant de dépenser de l’EXP.'
    },
    atouts:{
      visible:function(j){return (possede('tower',j)||possede('quirks',j))&&Boolean(confirmations());},
      lire:function(){return confirmations().active('atouts');},
      ecrire:function(v){confirmations().definir('atouts',v);},
      titre:'⭐ Confirmer les atouts',
      /* anti-spoil : les quirks ne sont nommés que si le joueur les a déjà */
      texte:function(j){return possede('quirks',j)?'Demander une confirmation avant de monter un atout ou un quirk.':'Demander une confirmation avant de monter un atout.';}
    },
    inventaire:{
      visible:function(j){return possede('aventure',j)&&Boolean(window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__);},
      lire:function(){return window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__.simples();},
      ecrire:function(v){window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__.definirSimples(v);},
      titre:'⌨️ Raccourcis d’inventaire',
      texte:'Survoler un objet et taper la touche suffit pour tout booster (à la place du A d’un clavier américain) ou tout fusionner (D), sans cliquer.'
    }
  };

  /* Format des grands nombres (NumberDisplaySettings) : trois boutons radio ; rien à débloquer. */
  var FORMATS=[['lettres','Lettres (1.5M)'],['ingenieur','Ingénieur (1.500E+6)'],['scientifique','Scientifique (1.500E+006)']];
  function choisirFormat(v){
    var f=window.__SOREAL_IDLE_NUMBER_FORMAT_V1__;
    if(!f||!f.definirMode)return;
    f.definirMode(v);
    redessiner();
  }
  function htmlFormat(){
    var f=window.__SOREAL_IDLE_NUMBER_FORMAT_V1__;
    if(!f||!f.mode)return '';
    var choisi=f.mode();
    return section('🔢 Format des nombres',FORMATS.map(function(o){
      return '<label style="display:flex;align-items:center;gap:10px;font-size:14px;color:#dce5f3;margin-bottom:8px">'+
        '<input type="radio" name="soreal-idle-format-nombres" '+(o[0]===choisi?'checked ':'')+'onchange="window.__SOREAL_IDLE_REGLAGES_CONFORT_V1__.choisirFormat(\''+o[0]+'\')">'+
        '<span>'+o[1]+'</span></label>';
    }).join(''));
  }

  function basculer(cle,v){
    if(!REGLAGES[cle])return;
    REGLAGES[cle].ecrire(Boolean(v));
    redessiner();
  }

  function html(j){
    return htmlFormat()+Object.keys(REGLAGES).map(function(cle){
      var r=REGLAGES[cle];
      return r.visible(j)?section(r.titre,caseACocher(cle,r.lire(),typeof r.texte==='function'?r.texte(j):r.texte)):'';
    }).join('');
  }

  window.__SOREAL_IDLE_REGLAGES_CONFORT_V1__={html:html,basculer:basculer,choisirFormat:choisirFormat,reglages:REGLAGES,section:section,caseACocher:caseACocher,possede:possede,redessiner:redessiner};
})();
