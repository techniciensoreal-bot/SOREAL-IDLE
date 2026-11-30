/*
 * SOREAL IDLE — Rebirth : le Rebirth Time Factor, le NUMBER au Rebirth et la Variation suivent l'horloge du run en direct (Norman, 2026-09-26, comparaison
 * côte à côte avec NGU : le panneau montrait le facteur du dernier rafraîchissement serveur — 0,376 alors que le chrono affichait déjà 45:21 ; NGU : 0,378).
 * Le serveur calcule toujours le vrai NUMBER au moment du Rebirth ; ceci ne change que l'affichage. Formule identique à idleNguRebirthTimeFactor
 * (idle-ngu-progression.js, wiki Rebirths : « Rebirth Time Factor Jumps »), verrouillée par un test.
 */
(function(){
'use strict';
if(window.__SOREAL_IDLE_REBIRTH_LIVE_V1__)return;

function nb(v){var n=Number(v);return Number.isFinite(n)?n:0;}

function facteurTemps(secondes){
  var m=Math.max(0,nb(secondes))/60;
  var t=m*60;
  if(t<60)return Math.max(1e-300,t/34359738368/3600);   /* lu dans le jeu (Rebirth::calculateTimeMulti), comme le moteur */
  if(t<120)return t/33554432/3600;
  if(m<3)return m/31088640;
  if(m<4)return m/971520;
  if(m<5)return m/122880;
  if(m<7)return m/30720;
  if(m<10)return m/7680;
  if(m<12)return m/1920;
  if(m<15)return m/480;
  if(m<30)return m/240;
  if(m<60)return m/120;
  return 1+m/(60*24*2);
}

function grand(v,d){
  var api=window.__SOREAL_IDLE_NUMBER_FORMAT_V1__;
  return api&&typeof api.grandNombre==='function'?api.grandNombre(v,d):String(Math.round(nb(v)));
}

function valeurDe(bloc,libelle){
  /* audit 2026-10-13 : la page affiche « Nombre à la Renaissance » et « Facteur de temps de Renaissance » ; les anciens libellés anglais restent reconnus */
  var noms=Array.isArray(libelle)?libelle:[libelle];
  var labels=bloc.querySelectorAll('.soreal-idle-rebirth-stat-label-v14');
  for(var i=0;i<labels.length;i++){
    if(noms.indexOf(labels[i].textContent.trim())>=0){
      var v=labels[i].parentElement&&labels[i].parentElement.querySelector('.soreal-idle-rebirth-stat-value-v14');
      if(v)return v;
    }
  }
  return null;
}

/* Audit de Renaissance (Norman, 2026-10-05) : un texte n'est réécrit que s'il change (chaque réécriture remplace le nœud de texte et relance les observateurs de la page). */
function ecrire(el,texte){
  if(el&&el.textContent!==texte)el.textContent=texte;
}

/*
 * NUMBER au Rebirth à un autre instant que celui de la synchro (audit de la page Renaissance, 2026-11-29). Le NUMBER vaut 1 + produit des facteurs ; le facteur temps y entre DEUX fois (seul, et dans chaque palier du NGU NUMBER : 1 + coefficient x temps).
 * Le produit hors temps est tiré du produit du serveur, puis le temps est réappliqué exactement (l'ancienne règle de trois sur le nombre entier, +1 compris, se trompait).
 */
function prochainNombre(meta,nouveau,actuel,etat){
  var ancien=nb(meta.preview&&meta.preview.currentTimeFactor);
  var coefs=meta.preview&&Array.isArray(meta.preview.nguNumberCoefs)?meta.preview.nguNumberCoefs:[];
  function partTemps(tm){var p=tm;for(var i=0;i<coefs.length;i++)p*=1+nb(coefs[i])*tm;return p;}
  var base=Math.max(1,nb(meta.nextNumber||(etat&&etat.renaissance&&etat.renaissance.nextNumber)||actuel));
  var avant=partTemps(ancien);
  return avant>0?Math.max(1,1+(base-1)*partTemps(nouveau)/avant):base;
}

function maj(){
  var bloc=document.getElementById('sorealIdleBlocRenaissanceV27');
  if(!bloc)return;
  var etat=typeof window.__SOREAL_IDLE_LIRE_ETAT_V1__==='function'?window.__SOREAL_IDLE_LIRE_ETAT_V1__():null;
  var temps=window.__SOREAL_IDLE_TIME_FORMAT_V1__;
  var meta=etat&&etat.systemes&&etat.systemes.rebirth;
  if(!meta||!meta.preview||!temps||typeof temps.runSecondes!=='function')return;
  var ancien=nb(meta.preview.currentTimeFactor);
  var secondes=temps.runSecondes(etat);
  if(!(ancien>0)||!(secondes>0))return;
  var nouveau=facteurTemps(secondes);
  var actuel=Math.max(1,nb(meta.number||(etat.renaissance&&etat.renaissance.number)||1));
  /* Audit 2026-11-29 : le NUMBER vaut 1 + produit des facteurs. Le facteur temps y entre deux fois (seul, et dans chaque palier du NGU NUMBER : 1 + coefficient x temps) ; l'ancienne règle de trois sur le nombre entier (avec son +1) se trompait. Ici le produit hors temps est tiré du produit du serveur, puis le temps est réappliqué exactement. */
  var prochain=prochainNombre(meta,nouveau,actuel,etat);
  var calc=window.__SOREAL_IDLE_RENAISSANCE_CALCULS_V1__;
  var a=valeurDe(bloc,['Facteur de temps de Renaissance','Rebirth Time Factor']);ecrire(a,'×'+(calc&&calc.facteurTempsAffiche?calc.facteurTempsAffiche(nouveau):grand(nouveau,4)));
  var b=valeurDe(bloc,['Nombre si tu renais maintenant','Nombre à la Renaissance','NUMBER au Rebirth','Number if you Rebirth now','Number at Rebirth']);
  if(b){
    ecrire(b,grand(prochain));
    /* Norman (2026-10-01) : vert quand le NUMBER au Rebirth dépasse le NUMBER actuel, rouge quand il est plus petit. */
    b.classList.toggle('hausse',prochain>actuel*1.0000001);
    b.classList.toggle('baisse',prochain<actuel/1.0000001);
  }
  /* La phrase « Ton Nombre sera … fois plus grand » suit aussi l'horloge (elle restait figée sur la dernière synchro et se contredisait avec la Variation). */
  var ph=typeof bloc.querySelector==='function'?bloc.querySelector('.rb2-phrase-nombre'):null;
  if(ph&&calc&&calc.phraseNombre){var t=calc.phraseNombre(actuel,prochain,Math.floor(nb(etat.bossVaincus)));/* règle n°4 : comparer avec la DERNIÈRE VALEUR ÉCRITE par ce module (en anglais, le texte affiché est traduit et ne se compare jamais au français) */if(t&&ph.__rbPhrase!==t){ph.__rbPhrase=t;ecrire(ph,t);}}
  var c=valeurDe(bloc,['Variation','Change']);ecrire(c,'×'+((prochain/actuel)>=1000?grand(prochain/actuel,3):(prochain/actuel).toFixed(3)));
}

setInterval(function(){if(!document.hidden)maj();},1000);
window.__SOREAL_IDLE_REBIRTH_LIVE_V1__={facteurTemps:facteurTemps,prochainNombre:prochainNombre,maj:maj,ecrire:ecrire};
})();
