/*
 * SOREAL IDLE — thèmes des rayons des boutiques EXP et AP (Norman, 2026-12-15 : « chaque rayon doit avoir son thème. Si on est dans la magie, on doit tout de suite le voir, pareil pour énergie, aventure etc.
 * Pareil pour les rayons AP. Rends aussi les boutons plus beaux, tout plus beau et clair » ; « crée une disposition spéciale pour PC »).
 * Ce module ne fait QUE de l'affichage : un identifiant de rayon -> son pictogramme, son motif et sa phrase d'accroche, et la bannière géante posée en tête du rayon. Les couleurs sont dans
 * soreal-idle-boutiques-v2.css (une palette par `data-rayon`). Aucun achat, aucun prix, aucune valeur de jeu ici.
 * Anti-spoil (règle n°2) : la bannière n'existe que pour le rayon OUVERT par le joueur, et ses textes ne citent que ce rayon (jamais un autre, jamais un total).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_BOUTIQUE_RAYONS_V2__)return;

  /* id du rayon -> pictogramme, motif de fond (répété en filigrane), accroche. Les ids sont ceux de la Boutique EXP (debuts, toc, energy, magic, r3, aventure, slots) et de la Boutique AP (boosts1 … expPp). */
  const RAYONS={
    debuts:{icone:'🚀',motif:'🚀 ⭐ 🚀 ⭐',accroche:'Le rayon des nouveaux clients.'},
    toc:{icone:'🧰',motif:'🔧 🧰 🔩 🔧',accroche:'Les petits outils de confort.'},
    energy:{icone:'⚡',motif:'⚡ ⚡ ⚡ ⚡',accroche:'Vitesse, puissance, plafond et barres de ton Énergie.'},
    magic:{icone:'✨',motif:'✨ 🔮 ✨ 🔮',accroche:'Vitesse, puissance, plafond et barres de ta Magie.'},
    r3:{icone:'🧪',motif:'🧪 💧 🧪 💧',accroche:'Vitesse, puissance, plafond et barres de ta Ressource 3.'},
    aventure:{icone:'⚔️',motif:'⚔️ 🛡️ ⚔️ 🛡️',accroche:'Rends ton aventurier plus fort et plus résistant.'},
    slots:{icone:'🎒',motif:'🎒 🗝️ 🎒 🗝️',accroche:'Emplacements, options et améliorations durables.'},
    boosts1:{icone:'⚡',motif:'⚡ 🧃 ⚡ 🧃',accroche:'Des coups de pouce pour avancer plus vite.'},
    boosts2:{icone:'🍀',motif:'🍀 🧃 🍀 🧃',accroche:'Les coups de pouce en lots, à meilleur prix.'},
    special1:{icone:'🛠️',motif:'🛠️ ⚙️ 🛠️ ⚙️',accroche:'Améliorations spéciales.'},
    special2:{icone:'🛠️',motif:'🔮 ⚙️ 🔮 ⚙️',accroche:'Améliorations spéciales.'},
    special3:{icone:'🛠️',motif:'🔥 ⚙️ 🔥 ⚙️',accroche:'Améliorations spéciales.'},
    special4:{icone:'🛠️',motif:'🧡 ⚙️ 🧡 ⚙️',accroche:'Améliorations spéciales.'},
    items:{icone:'💝',motif:'💝 💖 💝 💖',accroche:'Des cœurs et de petits trésors.'},
    expPp:{icone:'⭐',motif:'⭐ 💎 ⭐ 💎',accroche:'De l’EXP et des PP à dépenser.'}
  };

  /* Retire le pictogramme au début d'un libellé (« ⚡ Boosts » -> « Boosts »). */
  const DEBUT_EMOJI=/^(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*)+\s*/u;
  function sansEmoji(texte){return String(texte==null?'':texte).replace(DEBUT_EMOJI,'');}

  function echapper(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  function icone(id){const r=RAYONS[id];return r?r.icone:'✦';}

  /* Bannière géante du rayon ouvert : pictogramme, « Rayon », nom, accroche, filigrane de motifs. `nom` = le libellé du rayon (avec ou sans pictogramme). */
  function banniere(id,nom){
    const r=RAYONS[id];
    if(!r)return '';
    return '<div class="rx-banniere" data-rayon="'+echapper(id)+'">'+
      '<span class="rx-ico" aria-hidden="true">'+r.icone+'</span>'+
      '<div class="rx-txt"><small class="rx-kicker">Rayon</small><b class="rx-nom">'+echapper(sansEmoji(nom))+'</b><span class="rx-acc">'+echapper(r.accroche)+'</span></div>'+
      '<span class="rx-deco" aria-hidden="true" data-motif="'+echapper(r.motif)+'"></span>'+
    '</div>';
  }

  /* Contenu d'un onglet de rayon : pastille de couleur avec le pictogramme, puis le nom (texte seul, traduit par le dictionnaire). */
  function contenuOnglet(id,nom){
    return '<span class="rx-chip" aria-hidden="true">'+icone(id)+'</span><span class="rx-nom">'+echapper(sansEmoji(nom))+'</span>';
  }

  window.__SOREAL_IDLE_BOUTIQUE_RAYONS_V2__={RAYONS:RAYONS,icone:icone,sansEmoji:sansEmoji,banniere:banniere,contenuOnglet:contenuOnglet};
})();
