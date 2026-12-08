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

  /* Chaque réglage : visible(j), lire(), ecrire(v), texte. */
  var REGLAGES={
    inventaire:{
      visible:function(j){return possede('aventure',j)&&Boolean(window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__);},
      lire:function(){return window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__.simples();},
      ecrire:function(v){window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__.definirSimples(v);},
      titre:'⌨️ Raccourcis d’inventaire',
      texte:'Survoler un objet et taper la touche suffit pour tout booster (à la place du A d’un clavier américain) ou tout fusionner (D), sans cliquer.'
    }
  };

  function basculer(cle,v){
    if(!REGLAGES[cle])return;
    REGLAGES[cle].ecrire(Boolean(v));
    redessiner();
  }

  function html(j){
    return Object.keys(REGLAGES).map(function(cle){
      var r=REGLAGES[cle];
      return r.visible(j)?section(r.titre,caseACocher(cle,r.lire(),r.texte)):'';
    }).join('');
  }

  window.__SOREAL_IDLE_REGLAGES_CONFORT_V1__={html:html,basculer:basculer,reglages:REGLAGES,section:section,caseACocher:caseACocher,possede:possede,redessiner:redessiner};
})();
