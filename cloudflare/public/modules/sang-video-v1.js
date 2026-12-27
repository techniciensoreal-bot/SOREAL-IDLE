/*
 * SOREAL IDLE — les sacrifices de Blood Magic en vidéo (Norman, 2026-12-26 : « gore, bien animé et bien fait »), avec un rideau différent par rituel
 * qui s'ouvre quand on place de la Magic et se ferme quand on la retire. Une vidéo en boucle parfaite par rituel (public/sang-videos/).
 * Le bloc est AJOUTÉ à la scène existante (data-morph-garder, règle « aucun redessin visible ») ; sa mise en page est dans soreal-idle-sang-video.css.
 * Aucune minuterie propre : maj() est appelée par le tour de mise à jour des scènes (sang-rituel-decor-v1.js).
 */
(function(){
  'use strict';
  /* Adresses écrites en toutes lettres : le test des médias (idle-medias-references-v1) repère ainsi les fichiers réellement utilisés. */
  var MEDIAS={
    tack:{video:'/sang-videos/tack.mp4?v=1',affiche:'/sang-videos/tack.webp?v=1',rideau:'/sang-videos/rideau-tack.webp?v=1'},
    papercuts:{video:'/sang-videos/papercuts.mp4?v=1',affiche:'/sang-videos/papercuts.webp?v=1',rideau:'/sang-videos/rideau-papercuts.webp?v=1'},
    hickey:{video:'/sang-videos/hickey.mp4?v=1',affiche:'/sang-videos/hickey.webp?v=1',rideau:'/sang-videos/rideau-hickey.webp?v=1'},
    barbedWire:{video:'/sang-videos/barbedWire.mp4?v=1',affiche:'/sang-videos/barbedWire.webp?v=1',rideau:'/sang-videos/rideau-barbedWire.webp?v=1'},
    bloodBank:{video:'/sang-videos/bloodBank.mp4?v=1',affiche:'/sang-videos/bloodBank.webp?v=1',rideau:'/sang-videos/rideau-bloodBank.webp?v=1'},
    decapitation:{video:'/sang-videos/decapitation.mp4?v=1',affiche:'/sang-videos/decapitation.webp?v=1',rideau:'/sang-videos/rideau-decapitation.webp?v=1'},
    woodchipper:{video:'/sang-videos/woodchipper.mp4?v=1',affiche:'/sang-videos/woodchipper.webp?v=1',rideau:'/sang-videos/rideau-woodchipper.webp?v=1'},
    insideOut:{video:'/sang-videos/insideOut.mp4?v=1',affiche:'/sang-videos/insideOut.webp?v=1',rideau:'/sang-videos/rideau-insideOut.webp?v=1'}
  };
  var IDS=Object.keys(MEDIAS);
  var DOSSIER='/sang-videos/';
  var sources={};
  var fins={};

  /* Chargée entière puis lue depuis la mémoire : la boucle reste fluide partout (site, Windows, Android), sans dépendre des lectures partielles du serveur. */
  function source(id){
    if(!sources[id]){
      sources[id]=fetch(MEDIAS[id].video).then(function(r){
        if(!r.ok)throw new Error('video '+r.status);
        return r.arrayBuffer();
      }).then(function(b){return URL.createObjectURL(new Blob([b],{type:'video/mp4'}));}).catch(function(){delete sources[id];return '';});
    }
    return sources[id];
  }

  function calme(){
    return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function ouvert(sc){
    return !!sc.querySelector('.bm-tuyau.saigne-v1')||sc.classList.contains('bm-attente-or');
  }

  function construire(sc,id,estOuvert){
    var bloc=document.createElement('div');
    bloc.className='bm-video'+(estOuvert?' ouvert':'');
    bloc.setAttribute('data-morph-garder','');
    bloc.setAttribute('data-morph-vivant','');
    bloc.setAttribute('aria-hidden','true');
    var v=document.createElement('video');
    v.muted=true;v.loop=false;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.disableRemotePlayback=true;
    v.poster=MEDIAS[id].affiche;
    /* Une lecture par rituel accompli : à la fin, retour à la première image, immobile. */
    v.addEventListener('ended',function(){v.__joue=false;v.currentTime=0;});
    bloc.appendChild(v);
    ['g','d'].forEach(function(cote){
      var r=document.createElement('i');
      r.className='bm-rideau bm-rideau-'+cote;
      r.style.backgroundImage='url("'+MEDIAS[id].rideau+'")';
      bloc.appendChild(r);
    });
    sc.appendChild(bloc);
    return bloc;
  }

  function lire(v){
    var p=v.play();
    if(p&&p.catch)p.catch(function(){});
  }

  function majScene(sc){
    var id=sc.getAttribute('data-bm-id');
    if(IDS.indexOf(id)<0)return;
    var estOuvert=ouvert(sc);
    var bloc=sc.querySelector('.bm-video')||construire(sc,id,estOuvert);
    bloc.classList.toggle('ouvert',estOuvert);
    var v=bloc.querySelector('video');
    if(!estOuvert)v.__joue=false;
    if(estOuvert&&sc.__vis!==false&&!v.getAttribute('src')&&!v.__charge){
      v.__charge=true;
      source(id).then(function(url){v.__charge=false;if(url){v.src=url;majLecture(sc,v);}});
    }
    majLecture(sc,v);
  }

  /* La vidéo ne tourne que pour un rituel accompli (v.__joue), jamais du seul fait que la Magie est placée. */
  function majLecture(sc,v){
    if(!v.__joue||sc.__vis===false||document.hidden||calme()){
      if(!v.paused)v.pause();
      return;
    }
    if(v.getAttribute('src')&&v.paused)lire(v);
  }

  function maj(){
    if(typeof document==='undefined'||!document.querySelectorAll)return;
    var l=document.querySelectorAll('.bm-scene[data-bm-id]');
    for(var i=0;i<l.length;i++)majScene(l[i]);
  }

  /*
   * Rythme (Norman, 2026-12-27) : l'animation ne se déclenche qu'à un niveau atteint. Une fin reçue pendant la lecture ne la relance pas ;
   * quand les rituels se suivent à moins d'une seconde, la lecture est un peu accélérée.
   */
  function fini(ev){
    var id=ev&&ev.detail&&ev.detail.id;
    if(IDS.indexOf(id)<0||!(Number(ev.detail.faits)>0))return;
    var maintenant=Date.now(),avant=fins[id];
    fins[id]=maintenant;
    var ecart=avant?(maintenant-avant)/1000/Number(ev.detail.faits):0;
    var l=document.querySelectorAll('.bm-scene[data-bm-id="'+id+'"]');
    for(var i=0;i<l.length;i++){
      var v=l[i].querySelector('.bm-video video');
      if(!v)continue;
      v.playbackRate=avant&&ecart<1?1.25:1;
      v.__joue=true;
      majLecture(l[i],v);
    }
  }

  if(typeof window!=='undefined'){
    if(window.addEventListener)window.addEventListener('soreal-rituel-termine',fini);
    window.__SOREAL_IDLE_SANG_VIDEO_V1__={IDS:IDS,DOSSIER:DOSSIER,maj:maj};
  }
})();
