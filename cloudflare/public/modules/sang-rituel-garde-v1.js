/*
 * SOREAL IDLE — garde des scènes de rituel contre le redessin de la page (audit des rituels, Norman, 2026-12-06 : « fais pareil pour chacun des autres rituels »).
 * Le redessin (morph) réécrit l'attribut style de la scène : les variables posées par script (durée d'un coup de la sangsue --bm-pas, durée du jet du fil barbelé --bm-jet-t) reprenaient leur valeur par défaut et
 * l'animation en cours changeait de durée (saut) jusqu'au prochain changement de cadence. Elles sont mémorisées sur la scène (sc.__S, sc.__jetT) et remises juste après chaque redessin, dans la même tâche
 * (AGENTS.md, règle n°4 : jamais de minuterie entre le redessin et la remise en état).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_SANG_GARDE_V1__)return;
  function remettre(){
    var l=document.querySelectorAll('.bm-scene'),i,sc;
    for(i=0;i<l.length;i++){
      sc=l[i];
      if(sc.__S>0&&!sc.style.getPropertyValue('--bm-pas'))sc.style.setProperty('--bm-pas',sc.__S.toFixed(3)+'s');
      if(sc.__jetT&&!sc.style.getPropertyValue('--bm-jet-t'))sc.style.setProperty('--bm-jet-t',sc.__jetT);
    }
  }
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(remettre);
  window.__SOREAL_IDLE_SANG_GARDE_V1__={remettre:remettre};
})();
