/*
 * Animations orphelines de la Magie du sang (2026-12-24). Une animation créée par script (element.animate) en boucle ou « forwards » reste dans la chronologie du document quand son élément est retiré de la page :
 * elle retient alors tout l'ancien affichage (mesuré : ~1 200 éléments de plus à chaque visite du menu). Celles des barres et des scènes de rituel sont notées à leur création puis annulées une fois leur élément
 * sorti de la page : au redessin suivant ou à la prochaine animation créée (aucune minuterie de plus).
 */
(function(){
  'use strict';
  if(typeof Element==='undefined'||typeof Element.prototype.animate!=='function')return;
  var SUIVIS='.bm-scene,[data-idle-blood-bar-v1]',suivies=new Set(),animer=Element.prototype.animate;
  function ranger(){
    suivies.forEach(function(s){
      if(s.el.isConnected){if(s.anim.playState==='idle')suivies.delete(s);return;}
      try{s.anim.cancel();}catch(_e){}
      if(s.el.__idleAugAnimationV217===s.anim){s.el.__idleAugAnimationV217=null;delete s.el.dataset.idleAugDurationV217;}
      suivies.delete(s);
    });
  }
  Element.prototype.animate=function(){
    var anim=animer.apply(this,arguments);
    if(this.closest&&this.closest(SUIVIS)){ranger();suivies.add({anim:anim,el:this});}
    return anim;
  };
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(ranger);
})();
