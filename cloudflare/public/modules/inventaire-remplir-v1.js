/*
 * SOREAL IDLE — le sac remplit tout son cadre (Norman, 2026-12-19 : « comble les espaces vides dans le cadre d'inventaire, agrandis les cases, mais fais en sorte que tout le cadre soit rempli »).
 * Sur grand écran (≥ 1700 px, colonnes ≥ 1300 px : la même condition que la barre unique de soreal-idle-inventaire-barre-v1.css), la grille du sac s'étire sur toute la place restante du cadre.
 * Ce module choisit seulement le NOMBRE DE COLONNES (4 à 24) qui rend les cases les plus proches possible d'un carré pour la largeur, la hauteur et le nombre de cases de la page affichée ;
 * le CSS (data-sac-n) fait le reste. Aucun texte ni aucune liste changés (règle n°2 intacte), aucune animation.
 * Règle n°4 (redessin) : l'attribut data-sac-n est inscrit dans la liste des attributs gardés du morph et recalculé juste après chaque redessin (même tâche) ; un redimensionnement ou un
 * changement de page (cases remplacées en place) le recalcule à la prochaine image.
 */
(function(){
'use strict';
var ESPACE=6,MIN=4,MAX=24,CASE_MAX=100,suivi=null,obsTaille=null,obsCases=null,attente=0;
function actif(g){
  if(!window.matchMedia||!window.matchMedia('(min-width:1700px)').matches)return false;
  var c=g.closest('.soreal-idle-v151-inventory-columns');
  return !!c&&c.clientWidth>=1300;
}
function ajuster(){
  attente=0;
  try{
    var g=document.querySelector('#soreal-idle-v138-bag-section>.soreal-idle-v138-bag');
    if(!g)return;
    if(suivi!==g){
      suivi=g;
      if(obsTaille)obsTaille.disconnect();
      if(obsCases)obsCases.disconnect();
      if(window.ResizeObserver){obsTaille=new ResizeObserver(planifier);obsTaille.observe(g);}
      if(window.MutationObserver){obsCases=new MutationObserver(planifier);obsCases.observe(g,{childList:true});}
    }
    if(!actif(g)){if(g.hasAttribute('data-sac-n'))g.removeAttribute('data-sac-n');return;}
    var W=g.clientWidth,H=g.clientHeight,n=g.children.length;
    if(!W||!H||!n)return;
    var meilleur=MIN,note=1e9,N,R,cw,ch,s;
    /* Norman (2026-12-19) : « les cases d’inventaire sont trop grandes » : une case ne dépasse jamais CASE_MAX px (100) : on ne descend pas sous le nombre de colonnes qui l’assure */
    for(N=Math.min(MAX,Math.max(MIN,Math.ceil((W+ESPACE)/(CASE_MAX+ESPACE))));N<=MAX;N++){
      R=Math.ceil(n/N);
      cw=(W-(N-1)*ESPACE)/N;ch=(H-(R-1)*ESPACE)/R;
      if(cw<30||ch<30)continue;
      s=Math.abs(Math.log(cw/ch))+0.6*(N*R-n)/N;   /* petite pénalité pour une dernière rangée peu remplie */
      if(s<note-1e-9){note=s;meilleur=N;}
    }
    if(g.getAttribute('data-sac-n')!==String(meilleur))g.setAttribute('data-sac-n',String(meilleur));
  }catch(_e){}
}
function planifier(){
  if(attente)return;
  attente=window.setTimeout(ajuster,16);
}
(window.__SOREAL_IDLE_MORPH_ATTRIBUTS_GARDES_V1__=window.__SOREAL_IDLE_MORPH_ATTRIBUTS_GARDES_V1__||[]).push('data-sac-n');
(window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(function(){ajuster();});
window.addEventListener('resize',planifier);
window.__SOREAL_IDLE_INVENTAIRE_REMPLIR_V1__={ajuster:ajuster};
})();
