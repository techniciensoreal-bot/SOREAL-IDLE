/*
 * SOREAL IDLE — page « Piratages » (Hacks) (Norman, 2026-12-18 : « retravaille le menu Hack pour qu'il ait l'air d'être en rapport avec le hacking ») : une console de pirate.
 * Écran de terminal noir et vert (lignes de balayage, pluie de chiffres binaires), silhouette à capuche devant son écran, chaque piratage est une FENÊTRE DE TERMINAL
 * (barre de titre à trois points, icône dessinée, niveau en chiffres de console, jauge segmentée, lignes « clé : valeur »). Le piratage actif est allumé.
 * Aucune formule ici : tout vient du moteur (p.info, p.state). Les textes des lignes sont ceux de la page générique (mêmes phrases, donc mêmes traductions).
 * Anti-spoil (AGENTS.md règle n°2) : seuls les piratages débloqués sont donnés par l'appelant (meta-progression-v130.js) ; aucun total, aucune case cachée.
 * Boucles d'animation : pluie = une tuile qui glisse d'UNE période, curseur = clignotement symétrique (voir soreal-idle-hacks-v1.css).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_HACKS_PAGE_V1__)return;

  function H(){return window.__SOREAL_IDLE_META_HOST_V130__;}
  function nomAvecEmoji_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.emojiNomIdleV1_.apply(null,arguments);}

  /* Icônes (dessins originaux, trait fin au vert console) : une par piratage. */
  function svg_(corps){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+corps+'</svg>';}
  var ICONES={
    attackDefense:svg_('<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 8v8M9 11h6"/>'),
    adventureStats:svg_('<circle cx="12" cy="12" r="8"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
    timeMachineSpeed:svg_('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3.5 2"/>'),
    dropChance:svg_('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/>'),
    augmentSpeed:svg_('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'),
    energyNguSpeed:svg_('<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'),
    magicNguSpeed:svg_('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18 16l.7 1.8L20.5 18.5l-1.8.7L18 21l-.7-1.8-1.8-.7 1.8-.7z"/>'),
    bloodGain:svg_('<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'),
    qpGain:svg_('<path d="M5 5h11l3 3v11H5z"/><path d="M9.5 10.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>'),
    daycare:svg_('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    exp:svg_('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'),
    number:svg_('<path d="M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16"/>'),
    pp:svg_('<path d="M6 19V9M12 19V5M18 19v-7"/><path d="M4 21h16"/>'),
    hackHack:svg_('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2-3 2M12 15h5"/>'),
    wish:svg_('<path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>')
  };
  var ICONE_DEFAUT=ICONES.hackHack;

  function duree_(sec){
    var t=Math.max(0,Math.round(Number(sec)||0));
    var j=Math.floor(t/86400);t-=j*86400;
    var hh=Math.floor(t/3600);t-=hh*3600;
    var mm=Math.floor(t/60);t-=mm*60;
    return (j?j+' j ':'')+((j||hh)?hh+' h ':'')+((j||hh||mm)?mm+' min ':'')+t+' s';
  }

  /* Jauge segmentée « chargement » : 20 cases, la progression vers le niveau suivant (state.progress, fraction). */
  function jauge_(p){
    var st=p.state||{};
    var v=Math.max(0,Math.min(1,Number(st.progress)||0));
    var pct=Math.round(v*100);
    return '<span class="hk-jauge" role="img" aria-label="'+pct+' %"><i style="width:'+(v*100).toFixed(1)+'%"></i></span>';
  }

  function niveauDe_(p){
    var h=H();var st=p.state||{};
    return h.idleNombre_(st.level)+h.idleNombre_(st.tempLevel)+h.idleNombre_(st.permanentLevel);
  }
  function nomDe_(s,p){return String(nomAvecEmoji_(s.id,p.id,p.name||p.id)).replace(/^[^\p{L}\p{N}]+/u,'');}

  /* Petite carte « programme » : un piratage, d'un coup d'œil (clic = le choisir). */
  function carte_(s,p){
    var h=H();
    var st=p.state||{};
    var i=p.info||{};
    var f=function(v){return h.formatGrandNombreIdleV70_(Number(v)||0,2);};
    var place=Number(st.r3)>0?'<span class="hk-place"><span>Placé : </span><strong>'+h.formatGrandNombreIdleV70_(Number(st.r3))+'</strong></span>':'';
    return '<button type="button" class="hk-carte'+(p.active?' hk-actif':'')+'" onclick="window.__selectionnerPisteMetaIdleV131__(\''+h.idleHtml_(s.id)+'\',\''+h.idleHtml_(p.id)+'\')">'+
      '<span class="hk-titre"><i class="hk-pt hk-r"></i><i class="hk-pt hk-j"></i><i class="hk-pt hk-v"></i>'+
        '<span class="hk-fichier">'+h.idleHtml_(p.effect||'')+'</span>'+
        (p.active?'<span class="hk-etat">Actif</span>':'')+
      '</span>'+
      '<span class="hk-corps">'+
        '<span class="hk-tete"><span class="hk-icone">'+(ICONES[p.id]||ICONE_DEFAUT)+'</span>'+
          '<span class="hk-nom">'+h.idleHtml_(nomDe_(s,p))+'</span>'+
          '<span class="hk-niveau">'+h.formatGrandNombreIdleV70_(niveauDe_(p))+'</span></span>'+
        jauge_(p)+
        '<span class="hk-mini">Effet : <b>'+f(i.effetActuel)+' %</b>'+(i.effetSuivant!=null?' → '+f(i.effetSuivant)+' %':'')+'</span>'+
        place+
      '</span>'+
    '</button>';
  }

  /* Console du piratage actif : ce qu'il fait, où il en est, et les commandes (cible, ressource à placer). */
  function console_(s,p,parts){
    var h=H();
    var st=p.state||{};
    var i=p.info||{};
    var f=function(v){return h.formatGrandNombreIdleV70_(Number(v)||0,2);};
    var placeV=Number(st.r3)||0;
    var pctNiv=Math.max(0,Math.min(1,Number(st.progress)||0));
    return '<div class="hk-section hk-console">'+
      '<div class="hk-section-titre">Piratage actif</div>'+
      '<div class="hk-actif-tete">'+
        '<span class="hk-icone hk-icone-grand">'+(ICONES[p.id]||ICONE_DEFAUT)+'</span>'+
        '<span class="hk-actif-nom"><b>'+h.idleHtml_(nomDe_(s,p))+'</b><small>'+h.idleHtml_(p.effect||'')+'</small></span>'+
        '<span class="hk-actif-niveau"><small>Niveau</small><b>'+h.formatGrandNombreIdleV70_(niveauDe_(p))+'</b></span>'+
      '</div>'+
      '<div class="hk-barre-niveau"><span class="hk-barre-lib">Vers le niveau suivant</span>'+jauge_(p)+
        '<span class="hk-barre-pct">'+Math.round(pctNiv*100)+' %'+(i.secondsPerLevel!=null?' · '+duree_(i.secondsPerLevel)+' par niveau':(placeV>0?'':' · place de la ressource pour avancer'))+'</span></div>'+
      '<div class="hk-faits">'+
        '<div class="hk-fait"><small>Effet actuel</small><b>'+f(i.effetActuel)+' %</b></div>'+
        (i.effetSuivant!=null?'<div class="hk-fait"><small>Niveau suivant</small><b>'+f(i.effetSuivant)+' %</b></div>':'')+
        '<div class="hk-fait"><small>Prochain jalon</small><b>'+h.idleEntier_(i.niveauxAvantJalon)+' niv.</b></div>'+
        '<div class="hk-fait"><small>Bonus de jalon</small><b>×'+f(Number(i.bonusJalon)/100)+'</b></div>'+
        '<div class="hk-fait"><small>Jalons atteints</small><b>'+h.idleEntier_(i.jalons)+'</b></div>'+
        '<div class="hk-fait"><small>Ressource placée</small><b>'+h.formatGrandNombreIdleV70_(placeV)+'</b></div>'+
      '</div>'+
      (i.cibleAtteinte?'<div class="hk-cible-ok">✔ Cible atteinte</div>':'')+
      '<div class="hk-sous-titre">Pilote automatique</div>'+
      '<div class="hk-reglages">'+((parts&&parts.reglages)||'')+'</div>'+
      '<div class="hk-sous-titre">Ressource à placer sur ce piratage</div>'+
      '<div class="hk-alloc">'+((parts&&parts.alloc)||'')+'</div>'+
    '</div>';
  }

  /*
   * Corps de la page. `parts` (donné par meta-progression-v130.js) : pistes (déjà filtrées sur le débloqué), alloc (barre d'outils + lignes de placement, rendu commun), reglages (cible, prochain jalon, avance auto).
   */
  function corps(s,parts){
    var h=H();
    var st=s.state||{};
    var pistes=(parts&&parts.pistes)||[];
    var actif=pistes.find(function(p){return p.active;})||pistes[0];
    return '<div class="hk-page">'+
      '<div class="hk-banniere">'+
        '<div class="hk-pluie" aria-hidden="true"></div>'+
        '<div class="hk-invite"><span class="hk-prompt">root@piratage:~#</span> <span class="hk-cmd">Piratages</span><i class="hk-curseur" aria-hidden="true"></i></div>'+
        '<div class="hk-resume">Niveau <strong>'+h.formatGrandNombreIdleV70_(st.level||0)+'</strong> · temporaire <strong>'+h.formatGrandNombreIdleV70_(st.tempLevel||0)+'</strong> · permanent <strong>'+h.formatGrandNombreIdleV70_(st.permanentLevel||0)+'</strong></div>'+
      '</div>'+
      '<div class="hk-etapes">'+
        '<div class="hk-etape"><i>1</i><span><b>Choisis</b> un piratage en cliquant sur sa fenêtre : il devient le piratage actif.</span></div>'+
        '<div class="hk-etape"><i>2</i><span><b>Place</b> de la 3e ressource dessus (+, − ou Max) : il monte de niveau tout seul.</span></div>'+
        '<div class="hk-etape"><i>3</i><span><b>Profite</b> de l’effet : il grandit à chaque niveau, et un jalon donne un gros bonus.</span></div>'+
      '</div>'+
      (actif?console_(s,actif,parts):'<div class="hk-alloc">'+((parts&&parts.alloc)||'')+'</div>')+
      (pistes.length?
        '<div class="hk-section"><div class="hk-section-titre">Mes piratages</div>'+
          '<div class="hk-grille">'+pistes.map(function(p){return carte_(s,p);}).join('')+'</div>'+
          '<div class="hk-note">Tous les piratages qui ont de la ressource placée avancent en même temps. Le + et le − de la barre d’outils agissent sur le piratage actif.</div>'+
        '</div>':'')+
    '</div>';
  }

  window.__SOREAL_IDLE_HACKS_PAGE_V1__={corps:corps};
})();
