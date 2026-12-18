/*
 * SOREAL IDLE — page « Fragments MacGuffin » (2026-09-23).
 *
 * Module client isolé : lit uniquement j.systemes.macguffins (snapshot
 * serveur, idle-macguffins-v1.js::macguffinSnapshotV1) et envoie les
 * actions {action:'macguffin', op:...} via window.__actionMetaV47__.
 * Aucune formule de jeu n'est recalculée ici : les gains, compteurs et
 * aperçus viennent tous du serveur. Appelé par meta-progression-v130.js
 * (pageSystemeMetaIdleV130_, id 'macguffins').
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_MACGUFFINS_V1__)return;

  function H(){return window.__SOREAL_IDLE_META_HOST_V130__;}
  function html(v){return H().idleHtml_(v);}
  function entier(v){return H().idleEntier_(v);}
  function nombre(v){return H().idleNombre_(v);}
  function grand(v,d){return H().formatGrandNombreIdleV70_(v,d);}

  /* Pourcentages souvent minuscules (0,001 %) : décimales adaptées à la grandeur. */
  function pct(v){
    const n=nombre(v);
    if(n>=1000)return grand(n,2)+' %';
    const d=n>=100?1:n>=1?2:n>=0.01?3:5;
    return n.toFixed(d).replace(/\.?0+$/,'').replace('.',',')+' %';
  }

  function duree(secondes){
    const s=Math.max(0,Math.floor(nombre(secondes)));
    const h=Math.floor(s/3600),m=Math.floor((s%3600)/60);
    return h>0?h+' h '+String(m).padStart(2,'0')+' min':m+' min';
  }

  /* Noms d'affichage des zones (Aventure) portant un fragment. */
  const ZONES={sewers:'Égouts',forest:'Forêt',cave:'Grotte aux multiples choses',sky:'Le Ciel',hsb:'Base haute sécurité',clock:'Dimension de l’horloge','2d':'Univers 2D',ancient:'Champ de bataille antique',avsp:'Un endroit très étrange',mega:'Mégaterres',beardverse:'The Beardverse',badly:'Badly Drawn World',boring:'Boring-Ass Earth',chocolate:'Chocolate World',evilverse:'The Evilverse',pinkprincess:'Pretty Pink Princess Land',metaland:'Meta Land',interdimensional:'Interdimensional Party'};
  const TITANS={nerd:'Greasy Nerd',godmother:'The Godmother'};

  function action(op,extra){
    const fn=window.__actionMetaV47__;
    if(typeof fn==='function')fn(Object.assign({action:'macguffin',op:op},extra||{}));
  }
  window.__macguffinEquiperV1__=function(uid){
    try{if(window.__SOREAL_IDLE_AUDIO_V199__)window.__SOREAL_IDLE_AUDIO_V199__.play('equip');}catch(_){}
    action('equip',{uid:String(uid)});
  };
  window.__macguffinRetirerV1__=function(uid){action('unequip',{uid:String(uid)});};
  window.__macguffinFusionnerTypeV1__=function(type){action('mergeAll',{type:String(type)});};
  window.__macguffinJeterV1__=function(uid){
    window.__SOREAL_IDLE_DIALOGUE_V1__.confirmer('Jeter définitivement ce fragment ?',{titre:'Jeter le fragment',ok:'Jeter',danger:true}).then(function(ok){if(ok)action('discard',{uid:String(uid)});});
  };
  window.__macguffinSortV1__=function(sort){action(sort==='beta'?'bloodBeta':'bloodAlpha');};

  function bouton(libelle,onclick,actif){
    return '<button type="button" class="soreal-idle-expand-button-v25" '+(actif===false?'disabled':'onclick="'+onclick+'"')+'>'+libelle+'</button>';
  }

  /* Illustrations des types de fragments (img/macguffins/<type>.webp, générées le 2026-12-18) ; repli : l'emoji puzzle. */
  const IDS_ICONES={energyPower:1,magicPower:1,energyCap:1,magicCap:1,energyNgu:1,magicNgu:1,energyBar:1,magicBar:1,sexy:1,smart:1,dropChance:1,golden:1,augment:1,stat:1,energyWandoos:1,magicWandoos:1,adventure:1,number:1,blood:1,r3Power:1,r3Cap:1,r3Bar:1};
  function icone(type,classe){
    return IDS_ICONES[type]?'<img class="'+(classe||'mg-ico')+'" src="/img/macguffins/'+html(type)+'.webp" width="80" height="80" alt="" loading="lazy" decoding="async">':'<span class="'+(classe||'mg-ico')+' mg-ico-vide" aria-hidden="true">🧩</span>';
  }

  function page(j){
    const snap=j&&j.systemes&&j.systemes.macguffins||null;
    const titre='🧩 Fragments MacGuffin';
    if(!snap||!snap.unlocked){
      /* ANTI-SPOIL (AGENTS.md règle n°2) : ni titre, ni condition de déblocage tant que le système n'est pas ouvert. */
      return '<div class="soreal-idle-section-v8" style="text-align:center;padding:26px">Rien à afficher pour le moment.</div>';
    }
    const types={};
    (snap.types||[]).forEach(function(t){types[t.id]=t;});
    const nomType=function(id){return types[id]?types[id].nom:id;};
    const effetType=function(id){return types[id]?types[id].effet:'';};
    const equipes=Array.isArray(snap.equipped)?snap.equipped:[];
    const inventaire=Array.isArray(snap.inventory)?snap.inventory:[];
    const typesEquipes={};
    equipes.forEach(function(f){typesEquipes[f.type]=true;});
    const slotsLibres=Math.max(0,entier(snap.slots)-equipes.length);

    /* Bandeau : les quatre chiffres clés du système. */
    const bandeau='<div class="mg-hero">'+
      '<div class="mg-hero-titre">Ma collection</div>'+
      '<div class="mg-chiffres">'+
        '<div class="mg-chiffre">Emplacements<b>'+equipes.length+' équipé(s) · '+slotsLibres+' libre(s)</b></div>'+
        '<div class="mg-chiffre">Niveau des drops<b>'+entier(snap.dropLevel)+'</b></div>'+
        '<div class="mg-chiffre">Ratio de temps (run '+duree(snap.runSeconds)+')<b>x'+grand(snap.timeRatio,2)+'</b></div>'+
        '<div class="mg-chiffre">MacGuffin Muffin<b>'+(snap.muffinActive?'actif (x2)':'—')+'</b></div>'+
      '</div>'+
    '</div>';

    const etapes='<div class="mg-etapes">'+
      '<div class="mg-etape"><i>1</i><span><b>Trouve</b> des fragments en tuant des ennemis : un compteur plus bas te dit où tu en es.</span></div>'+
      '<div class="mg-etape"><i>2</i><span><b>Équipe</b> un fragment par emplacement : seuls les fragments équipés comptent.</span></div>'+
      '<div class="mg-etape"><i>3</i><span><b>Renais</b> : chaque fragment équipé ajoute un bonus permanent. Fusionne les copies pour le faire monter de niveau.</span></div>'+
    '</div>';

    /* Vitrine : un fragment par emplacement, les emplacements libres restent visibles. */
    const cartesEquipes=equipes.map(function(f,i){
      const copies=inventaire.filter(function(x){return x.type===f.type;}).length;
      return '<div class="mg-vitrine mg-vitrine-pleine">'+
        icone(f.type)+
        '<div class="mg-vitrine-nom"><span>'+(i+1)+'.</span> '+html(nomType(f.type))+'</div>'+
        '<div class="mg-niveau">Niveau '+grand(f.level)+'</div>'+
        '<div class="mg-effet">'+html(effetType(f.type))+'</div>'+
        '<div class="mg-gain">Au prochain Rebirth <b>+'+pct(f.nextGainPct)+'</b></div>'+
        '<div class="mg-total">Total permanent : <b>+'+pct(snap.permanent&&snap.permanent[f.type])+'</b></div>'+
        '<div class="mg-boutons">'+
          bouton('Retirer','window.__macguffinRetirerV1__(\''+html(f.uid)+'\')')+
          (copies?bouton('Fusionner '+copies+' copie(s)','window.__macguffinFusionnerTypeV1__(\''+html(f.type)+'\')'):'')+
        '</div></div>';
    }).join('');
    const cartesLibres=Array.from({length:slotsLibres}).map(function(){return '<div class="mg-vitrine mg-vitrine-vide" aria-hidden="true"><span>Emplacement libre</span></div>';}).join('');
    const blocEquipes='<div class="mg-section"><div class="mg-section-titre">Équipés</div>'+
      (equipes.length?'':'<div class="mg-note">Aucun fragment équipé : seuls les fragments équipés augmentent leur bonus au Rebirth.</div>')+
      '<div class="mg-vitrines">'+cartesEquipes+cartesLibres+'</div></div>';

    /* Réserve : les fragments trouvés, groupés par type. */
    const groupes={};
    inventaire.forEach(function(f){(groupes[f.type]=groupes[f.type]||[]).push(f);});
    const blocInventaire='<div class="mg-section"><div class="mg-section-titre">Inventaire</div>'+(inventaire.length?'<div class="mg-reserve">'+Object.keys(groupes).map(function(type){
      const liste=groupes[type].slice().sort(function(a,b){return nombre(b.level)-nombre(a.level);});
      return '<div class="mg-lot">'+
        '<div class="mg-lot-tete">'+icone(type,'mg-ico mg-ico-petit')+'<div class="mg-lot-nom"><b>'+html(nomType(type))+'</b><small>'+html(effetType(type))+'</small></div><span class="mg-lot-nb">'+liste.length+' fragment(s)</span></div>'+
        (liste.length>1||typesEquipes[type]?'<div class="mg-boutons">'+bouton(typesEquipes[type]?'Tout fusionner dans l’équipé':'Tout fusionner','window.__macguffinFusionnerTypeV1__(\''+html(type)+'\')')+'</div>':'')+
        '<div class="mg-lignes">'+liste.map(function(f){
          return '<div class="mg-ligne"><span>Niveau '+grand(f.level)+'</span><span class="mg-boutons">'+
            bouton('Équiper','window.__macguffinEquiperV1__(\''+html(f.uid)+'\')',!typesEquipes[type]&&slotsLibres>0)+
            bouton('Jeter','window.__macguffinJeterV1__(\''+html(f.uid)+'\')')+
          '</span></div>';
        }).join('')+'</div></div>';
    }).join('')+'</div>':'<div class="mg-note">Aucun fragment en réserve.</div>')+'</div>';

    /* Où trouver des fragments : compteurs avec barre de progression. */
    const zc=snap.zoneCounter||{};
    const it=snap.itopod||{};
    const barre=function(v,max){const p=nombre(max)>0?Math.max(0,Math.min(100,nombre(v)/nombre(max)*100)):0;return '<span class="mg-barre"><i style="width:'+p.toFixed(1)+'%"></i></span>';};
    const blocCompteurs='<div class="mg-section"><div class="mg-section-titre">Compteurs de drop</div>'+
      '<div class="mg-compteur">🗺️ Zone : '+(zc.type?html(ZONES[zc.zone]||zc.zone)+' → '+html(nomType(zc.type))+' : <b>'+grand(zc.kills)+' / '+grand(zc.required)+'</b> kills'+barre(zc.kills,zc.required):'aucune zone à fragment en cours ('+grand(zc.required)+' kills par fragment)')+'</div>'+
      (it.enabled?'<div class="mg-compteur">🏢 ITOPOD : <b>'+grand(it.kills)+' / '+grand(it.required)+'</b> kills (fragment aléatoire)'+barre(it.kills,it.required)+'</div>':'')+
      '<div class="mg-note">Le compteur de zone repart de zéro quand tu quittes la zone ; celui de l’ITOPOD est conservé.</div>'+
    '</div>';

    const perm=snap.permanent||{};
    const blocBonus='<div class="mg-section"><div class="mg-section-titre">Bonus permanents</div><div class="mg-bonus">'+
      (snap.types||[]).filter(function(t){
        /* ANTI-SPOIL : seuls les types déjà découverts (bonus acquis, équipé ou en réserve) sont listés. */
        return nombre(perm[t.id])>0||typesEquipes[t.id]||inventaire.some(function(x){return x.type===t.id;});
      }).map(function(t){
        const source=t.zone?(ZONES[t.zone]||t.zone):(TITANS[t.titan]||t.titan||'');
        return '<div class="mg-bonus-ligne">'+icone(t.id,'mg-ico mg-ico-mini')+'<span class="mg-bonus-nom">'+html(t.nom)+' <small>('+html(source)+')</small></span><b>+'+pct(perm[t.id])+'</b></div>';
      }).join('')+
    '</div><div class="mg-note">Chaque Rebirth ajoute au bonus permanent de chaque fragment équipé : gain de base selon son niveau x ratio de temps du run (x2 avec un MacGuffin Muffin).</div></div>';

    const bs=snap.bloodSpells||{};
    const maintenant=Date.now();
    const sort=function(cle,nom,texte){
      const s=bs[cle]||{};
      if(!s.unlocked)return '';/* ANTI-SPOIL : un sort encore indisponible n'apparaît pas (ni nom, ni condition). */
      const attente=Math.max(0,nombre(s.readyAt)-maintenant);
      const pret=attente<=0&&entier(s.levelsPreview)>0&&equipes.length>0;
      return '<div class="mg-lot"><div class="mg-lot-tete"><div class="mg-lot-nom"><b>'+nom+'</b><small>'+texte+' Minimum '+grand(s.minimum)+' Blood ; consomme tout le Blood.'+(attente>0?' Recharge : '+duree(attente/1000)+'.':'')+'</small></div><span class="mg-lot-nb">+'+entier(s.levelsPreview)+' niveau(x)</span></div>'+
        '<div class="mg-boutons">'+bouton('Lancer','window.__macguffinSortV1__(\''+cle+'\')',pret)+'</div></div>';
    };
    const sortsHtml=sort('alpha','Blood MacGuffin α',(bs.alpha&&bs.alpha.firstSlot?'Monte le premier fragment équipé.':'Monte un fragment équipé au hasard.'))+
      sort('beta','Blood MacGuffin β','Monte tous les fragments équipés.');
    const blocSorts=sortsHtml?'<div class="mg-section"><div class="mg-section-titre">Sorts de Blood</div><div class="mg-reserve">'+sortsHtml+'</div></div>':'';

    const sb=snap.slotBreakdown||{};
    const blocSlots='<div class="mg-section"><div class="mg-section-titre">Emplacements ('+entier(snap.slots)+')</div><div class="mg-bonus">'+
      [['Déblocage',sb.base,1],['Boutique EXP',sb.expShop,2],['Perks ITOPOD',sb.perks,3],['Quirks',sb.quirks,2],['Edgy Set',sb.edgySet,1],['Troll Challenge Evil (2e)',sb.trollEvil,1],['No Equipment Challenge Evil (5e)',sb.noEquipmentEvil,1],['4G’s Sellout Shop',sb.sellout,11]].filter(function(l){return entier(l[1])>0;}).map(function(l){
        /* ANTI-SPOIL : seules les sources déjà obtenues sont listées, sans maximum. */
        return '<div class="mg-bonus-ligne"><span class="mg-bonus-nom">'+l[0]+'</span><b>'+entier(l[1])+'</b></div>';
      }).join('')+'</div></div>';

    return H().entetePageIdleV28_(titre,'Équipe des fragments puis fais un Rebirth : chaque fragment équipé augmente définitivement son bonus. Fusionne les copies d’un même type pour monter son niveau (sans plafond).')+
      '<div class="mg-page">'+bandeau+etapes+blocEquipes+blocInventaire+blocCompteurs+blocSorts+blocBonus+blocSlots+'</div>';
  }

  window.__SOREAL_IDLE_MACGUFFINS_V1__={page:page};
})();
