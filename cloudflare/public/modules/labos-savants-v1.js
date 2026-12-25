/*
 * SOREAL IDLE — le nom et la potion de chaque labo (lus par la page Labos et par le fil « En direct »).
 * Les savants eux-mêmes sont dessinés en pixel art (modules/labos-pixel-*.js, chargés à la première ouverture du menu) ; l'ancien dessin SVG a été retiré (Norman, 2026-12-25).
 * Expose window.__SOREAL_IDLE_LABOS_SAVANTS_V1__ = { labos }.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_LABOS_SAVANTS_V1__)return;
  window.__SOREAL_IDLE_LABOS_SAVANTS_V1__={labos:{
    drop:{nom:'Labo de la chance',potion:'Élixir de fortune'},
    wandoos:{nom:'Labo de Wandoos',potion:'Sérum rétro-pixel'},
    stats:{nom:'Labo des statistiques',potion:'Philtre de vigueur'},
    adventure:{nom:'Labo d’Aventure',potion:'Potion d’audace'},
    energyNgu:{nom:'Labo des NGU d’énergie',potion:'Fiole d’éclair'},
    magicNgu:{nom:'Labo des NGU de magie',potion:'Brouet arcanique'},
    energyBeard:{nom:'Labo de la barbe d’énergie',potion:'Tonique de barbe dorée'},
    magicBeard:{nom:'Labo de la barbe de magie',potion:'Lotion de barbe mystique'},
    pp:{nom:'Labo des étoiles',potion:'Essence d’étoile'},
    daycare:{nom:'Labo de la garderie',potion:'Lait de croissance'},
    blood:{nom:'Labo du sang',potion:'Sang d’alambic'},
    experience:{nom:'Labo de l’EXP',potion:'Concentré de savoir'}
  }};
})();
