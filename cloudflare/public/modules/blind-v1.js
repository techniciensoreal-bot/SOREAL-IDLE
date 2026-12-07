/*
 * SOREAL IDLE — affichage du Blind Challenge, comme dans le jeu (build 1260, lu dans l'IL le 2026-12-07 : toutes les méthodes qui testent blindChallenge.inChallenge ; audit des défis).
 * Dès la première tentative des textes disparaissent ; puis, selon les réussites NORMAL (même en Evil et Sadistic), des barres et d'autres informations :
 *   1 : barre de PV du joueur, barres d'entraînement d'attaque ; 2 : barres de défense ; 3 : augmentations ; 4 : NGU, panneau de Renaissance, EXP du boss ;
 *   5 : Machine temporelle, Wandoos ; 6 : Blood Magic ; 8 : indicateur de hausse ou de baisse à la Renaissance.
 * La barre de PV du boss, les barres d'énergie, de magie et des NGU, et les autres pages restent visibles.
 * Rien n'est réécrit : des classes sur <html> cachent les éléments (aucun saut de mise en page, rien à restaurer à la fin, compatible avec les redessins).
 *
 *   window.__SOREAL_IDLE_BLIND_V1__ = { appliquer(j), borne(S), actif(), niveau() }
 */
(function(){
'use strict';
if(window.__SOREAL_IDLE_BLIND_V1__)return;

/* Les éléments cachés à chaque seuil sont listés dans /soreal-idle-defis-v1.css. */
var SEUILS=[0,1,2,3,4,5,6,8];
var etatActif=false,etatNiveau=0;

function appliquer(j){
  var c=j&&j.systemes&&j.systemes.challenge;
  if(!c)return;
  var actif=String(c.active||'')==='blind';
  var niveau=actif?Math.max(0,Math.min(10,Math.floor(Number(c.completions&&c.completions.blind)||0))):0;
  var racine=typeof document!=='undefined'&&document.documentElement;
  if(!racine||!racine.classList)return;
  if(actif===etatActif&&niveau===etatNiveau)return;
  etatActif=actif;etatNiveau=niveau;
  racine.classList.toggle('sib',actif);
  SEUILS.forEach(function(s){racine.classList.toggle('sib'+s,actif&&niveau>=s);});
}

/* La borne d'arcade est dessinée en points : elle applique le masque à ses données (ni noms ni chiffres ; à partir d'une réussite, plus de barre de vie du joueur). */
function borne(S){
  if(!etatActif)return;
  S.nom='';S.nomJ='';
  if(S.pv){S.pv.cur='';S.pv.max='';S.pv.regen='';}
  if(etatNiveau>=1)S.bar={v:1,g:1,gv:0,cache:true};
}

window.__SOREAL_IDLE_BLIND_V1__={
  borne:borne,
  appliquer:appliquer,
  actif:function(){return etatActif;},
  niveau:function(){return etatNiveau;}
};
})();
