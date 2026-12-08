/*
 * SOREAL IDLE — raccourcis d'inventaire, de barbes et de cartes du jeu d'origine (Norman, 2026-12-08 : « Corrige tout comme le vrai jeu » ; build 1260).
 *
 * Sac (ItemController::OnPointerClick) : Maj + clic protège ou déprotège l'objet ; Ctrl + clic (Cmd sur Mac) fait ce que fait consumeItem, dans son ordre : transformer un objet monté au maximum, sinon l'utiliser,
 * sinon verser un boost dans le Cube, sinon le jeter à la corbeille. Un objet protégé n'est jamais consommé. Chaque action est celle du bouton de la fiche de l'objet.
 * Survol + A / D sans cliquer (ItemController::Update, LoadoutController::Update) : « tout booster » / « tout fusionner », seulement si le réglage est activé (simpleInvShortcuts, désactivé par défaut).
 * Touches 1 à 0 (Character::Update, menu 4) : pages du sac, seulement celles qui existent.
 * Barbes (menu 39 : flèches = barbe précédente / suivante) : SOREAL montre toutes les barbes d'une ressource à la fois, les flèches passent donc d'un salon à l'autre.
 * Cartes (DeckPodUI::OnPointerClick) : Maj + clic sur une carte du deck la protège ou la déprotège ; Ctrl + clic (Cmd sur Mac) la jette. Une carte protégée n'est jamais jetée.
 * Les pages du deck (menu 55 : flèches et touches 1 à 0) n'ont pas de raccourci : le deck de SOREAL tient sur une seule page.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__)return;

  var CLE_SIMPLES='soreal_idle_raccourcis_inventaire_simples_v1';
  var avalerJusqua=0;

  function reg(){return window.__SOREAL_IDLE_REG__||{};}
  function communs(){return window.__SOREAL_IDLE_RACCOURCIS_V1__||null;}
  function appeler(nom){
    var f=reg()[nom];
    return typeof f==='function'?f.apply(null,Array.prototype.slice.call(arguments,1)):undefined;
  }
  function pont(nom){
    var f=window[nom];
    if(typeof f==='function')f.apply(null,Array.prototype.slice.call(arguments,1));
  }
  function aventure(){return appeler('aventureMetaIdleV47_',reg().idleEtat)||null;}
  function objetParId(a,id){
    var l=a&&Array.isArray(a.inventory)?a.inventory:[];
    for(var i=0;i<l.length;i+=1){if(l[i]&&String(l[i].id)===String(id))return l[i];}
    return null;
  }
  function simples(){try{return window.localStorage.getItem(CLE_SIMPLES)==='1';}catch(_e){return false;}}
  function definirSimples(v){try{window.localStorage.setItem(CLE_SIMPLES,v?'1':'0');}catch(_e){}}

  function transformable(a,item){
    var niveau=Math.floor(Number(item.level)||0);
    if(niveau<100)return false;
    if(item.definitionId==='smallGerbil'){
      var s=reg().idleEtat&&reg().idleEtat.systemes;
      return String(s&&s.difficulty||'')==='extreme';
    }
    var fiche=a.itemCatalog&&a.itemCatalog[item.definitionId];
    return Boolean(fiche&&fiche.evolutionTo);
  }

  /* Ctrl + clic : ItemController::consumeItem. Renvoie le nom de l'action demandée (vide si rien). */
  function consommer(id){
    var a=aventure(),item=a&&objetParId(a,id);
    if(!item||item.locked)return '';
    var def=String(item.definitionId||'');
    if(transformable(a,item)){appeler('transformerObjetAdventureIdleV4_',item.id);return 'transformer';}
    var deblocage=appeler('deblocageParObjetIdleV1_',a,item);
    if(deblocage){appeler('utiliserObjetDeblocageIdleV1_',item.id);return 'utiliser';}
    if(item.consumable){appeler('consommerObjetSkillAdventureIdleV4_',item.id);return 'utiliser';}
    if(def==='wandoos98'||def==='wandoosXl'){pont('__actionMetaIdleV130__',{action:'consumeWandoosCopy',itemId:String(item.id)});return 'utiliser';}
    if(def==='giantSeed'){pont('__actionMetaIdleV130__',{action:'consumeGiantSeed',itemId:String(item.id)});return 'utiliser';}
    var exil=window.__SOREAL_IDLE_EXILE_GLOP_V1__;
    if(exil&&exil.PIECES_EXILE.indexOf(def)>=0){pont('__utiliserPieceExileIdleV1__',item.id);return 'utiliser';}
    if(exil&&exil.INGREDIENTS_GLOP.indexOf(def)>=0){pont('__fabriquerGlopIdleV1__',item.id);return 'utiliser';}
    if(item.kind==='quest'){
      var qs=reg().idleEtat&&reg().idleEtat.systemes&&reg().idleEtat.systemes.questing;
      var q=qs&&qs.unlocked?qs.quest:null;
      if(q&&q.zone===item.zone&&Math.floor(Number(q.progress)||0)<Math.floor(Number(q.required)||0)){pont('__actionMetaIdleV130__',{action:'questHandIn',itemId:String(item.id)});return 'quete';}
    }
    if(item.kind==='boost'&&a.cube&&a.cube.unlocked){appeler('boosterCubeAdventureIdleV47_',item.id);return 'cube';}
    appeler('supprimerObjetAdventureIdleV165_',item.id);
    return 'jeter';
  }

  function proteger(id){
    var item=objetParId(aventure(),id);
    if(!item)return false;
    appeler('basculerVerrouObjetAdventureIdleV165_',item.id,!item.locked);
    return true;
  }

  function carteDuSac(ev){
    var el=ev.target&&ev.target.closest?ev.target.closest('.soreal-idle-v138-bag-card[data-item-id]'):null;
    return el&&el.closest('#soreal-idle-v138-bag-section')?el:null;
  }

  /* Carte du deck sous le pointeur (jamais ses boutons, qui gardent leur propre action). */
  function carteDuDeck(ev){
    var t=ev.target;
    if(!t||!t.closest||t.closest('button'))return null;
    return t.closest('.cv1-case[data-card-id]');
  }
  /* Maj : protège ou déprotège ; Ctrl : jette. */
  function agirSurCarte(carte,maj){
    if(!maj&&carte.getAttribute('data-card-protegee')==='1')return;
    pont('__actionMetaV47__',{action:'cards',mode:maj?'protect':'yeet',cardId:carte.getAttribute('data-card-id')});
  }

  function surPointeur(ev){
    if(ev.button>0||!(ev.shiftKey||ev.ctrlKey||ev.metaKey)||ev.altKey||!reg().idleEtat)return;
    var deck=carteDuDeck(ev);
    if(deck){
      ev.preventDefault();ev.stopImmediatePropagation();
      avalerJusqua=Date.now()+600;
      agirSurCarte(deck,Boolean(ev.shiftKey));
      return;
    }
    var carte=carteDuSac(ev);
    if(!carte)return;
    var id=carte.getAttribute('data-item-id');
    ev.preventDefault();ev.stopImmediatePropagation();
    avalerJusqua=Date.now()+600;
    if(ev.shiftKey)proteger(id);
    else consommer(id);
  }
  function surClic(ev){
    if(Date.now()<avalerJusqua&&(carteDuSac(ev)||carteDuDeck(ev))){ev.preventDefault();ev.stopImmediatePropagation();}
  }

  /* Objet du sac ou équipé sous la souris au moment de la frappe. */
  function objetSurvole(){
    var r=communs();
    if(!r||r.souris.x<0||!document.elementFromPoint)return null;
    var el=document.elementFromPoint(r.souris.x,r.souris.y);
    var cible=el&&el.closest?el.closest('.soreal-idle-v138-bag-card[data-item-id],.soreal-idle-v138-slot[data-occupant-id]'):null;
    if(!cible||!cible.closest('.soreal-idle-v151-inventory-columns'))return null;
    return objetParId(aventure(),cible.getAttribute('data-item-id')||cible.getAttribute('data-occupant-id'));
  }
  function surSurvolTouche(code){
    if(!simples()||(code!=='KeyA'&&code!=='KeyD'))return false;
    var item=objetSurvole();
    if(!item)return false;
    if(code==='KeyA'){
      if(item.kind==='boost'||item.kind==='quest'||item.consumable)return false;
      pont('__actionMetaV47__',{action:'inventoryAuto',mode:'boostAll',targetId:item.id});
    }else pont('__actionMetaV47__',{action:'inventoryAuto',mode:'mergeAll',itemId:item.id});
    return true;
  }

  /* Nombre de pages affiché par le sélecteur du sac (« Page 1 / 3 » ; absent quand il n'y a qu'une page). */
  function pagesDuSac(){
    var el=document.querySelector('.soreal-idle-bag-pager-v1 span');
    var m=el?/(\d+)\s*$/.exec(String(el.textContent||'')):null;
    return m?Number(m[1]):1;
  }

  function pageDuSac(code){
    var m=/^Digit([0-9])$/.exec(code);
    if(!m||!document.getElementById('soreal-idle-v138-bag-section'))return false;
    var n=m[1]==='0'?10:Number(m[1]);
    if(n>pagesDuSac())return false;
    appeler('changerPageSacV1_',n);
    return true;
  }

  function salonBarbes(){
    var onglets=document.querySelectorAll('.barbes-onglet-v1');
    if(onglets.length<2||!window.__SOREAL_IDLE_BARBES_PAGE_V1__)return false;
    var autre=null;
    for(var i=0;i<onglets.length;i+=1){if(onglets[i].getAttribute('aria-selected')!=='true')autre=onglets[i];}
    if(!autre)return false;
    window.__SOREAL_IDLE_BARBES_PAGE_V1__.choisir(autre.getAttribute('data-ressource'));
    return true;
  }

  function surTouche(ev){
    var r=communs();
    if(!r||!r.clavierLibre(ev))return;
    var code=String(ev.code||''),menu=String(reg().idleMenuActifV28||''),fait=false;
    if(menu==='aventure')fait=surSurvolTouche(code)||pageDuSac(code);
    else if(menu==='beards'&&(code==='ArrowLeft'||code==='ArrowRight'))fait=salonBarbes();
    if(fait)ev.preventDefault();
  }

  if(typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('pointerdown',surPointeur,true);
    document.addEventListener('click',surClic,true);
    document.addEventListener('keydown',surTouche);
  }

  window.__SOREAL_IDLE_RACCOURCIS_INVENTAIRE_V1__={consommer:consommer,proteger:proteger,simples:simples,definirSimples:definirSimples};
})();
