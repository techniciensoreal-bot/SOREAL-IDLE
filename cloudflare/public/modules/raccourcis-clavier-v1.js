/*
 * SOREAL IDLE — raccourcis clavier du jeu d'origine (Norman, 2026-12-08 : « Corrige tout comme le vrai jeu » ; Character::Update, build 1260).
 *
 * Page Aventure (menu 3 du jeu) : Q Idle Mode, W Attaque, E Forte, R Parade, T Perçante, Y Ultime, A Blocage, S Défense, D Soin, F Puissance, G Charge, H Bonus ultime, Z Paralyze, X Hyper Regen,
 * C Beast Mode, V Mega Buff, B Oh Shit, flèches gauche / droite = zone précédente / suivante (sans boucler). Sur cette page R, T et F ne reprennent donc aucune ressource (comme le jeu, ui-aventure-2-v1.js).
 * Flèches de zone à l'écran, clic droit : droite = zone la plus haute ouverte (ZoneForwardClick::goToMaxZone), gauche = Zone sûre (ZoneBackwardsClick::OnPointerClick).
 *
 * Les lettres désignent la POSITION de la touche sur un clavier américain (ev.code), comme les raccourcis d'inventaire (Norman, 2026-12-04) : sur un clavier AZERTY, les trois rangées commencent
 * par A Z E, Q S D et W X C. Une compétence verrouillée, en recharge ou indisponible ne fait rien (mêmes contrôles que les boutons ; règle n°2 : rien n'est dit).
 *
 * Jamais pendant une saisie de texte, une fenêtre ouverte, une répétition de touche, ni avec Ctrl / Alt / Cmd (raccourcis du navigateur).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_RACCOURCIS_V1__)return;

  var COMBAT={KeyW:'regular',KeyE:'strong',KeyR:'parry',KeyT:'piercing',KeyY:'ultimate',KeyA:'block',KeyS:'defensiveBuff',KeyD:'heal',KeyF:'offensiveBuff',KeyG:'charge',KeyH:'ultimateBuff',KeyZ:'paralyze',KeyX:'hyperRegen',KeyC:'beastMode',KeyV:'megaBuff',KeyB:'ohShit'};
  var IDLE_MODE='KeyQ';
  /* Les cinq touches de l'inventaire (inventory-auto-v1.js). Chez SOREAL l'inventaire est SUR la page Aventure (deux menus dans le jeu) : quand la souris est sur l'inventaire, ces touches lui reviennent. */
  var TOUCHES_INVENTAIRE={KeyA:1,KeyD:1,KeyQ:1,KeyW:1,KeyE:1};

  var souris={x:-1,y:-1};

  function reg(){return window.__SOREAL_IDLE_REG__||{};}
  function appeler(nom){
    var R=reg(),f=R[nom];
    return typeof f==='function'?f.apply(null,Array.prototype.slice.call(arguments,1)):undefined;
  }
  function champSaisie(el){return Boolean(el&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable));}
  function fenetreOuverte(){
    if(!document.querySelectorAll)return false;
    var l=document.querySelectorAll('[aria-modal="true"]');
    for(var i=0;i<l.length;i+=1){if(l[i].getClientRects&&l[i].getClientRects().length>0)return true;}
    return false;
  }
  /* Le jeu est affiché, un état est reçu et la touche n'appartient ni à une saisie, ni au navigateur, ni à une fenêtre ouverte. */
  function clavierLibre(ev){
    if(ev.defaultPrevented||ev.ctrlKey||ev.metaKey||ev.altKey||ev.repeat||ev.isComposing)return false;
    if(champSaisie(ev.target))return false;
    if(typeof PAGE_ACTIVE!=='undefined'&&PAGE_ACTIVE!=='idle')return false;
    if(!reg().idleEtat)return false;
    return !fenetreOuverte();
  }
  function menu(){return String(reg().idleMenuActifV28||'');}
  function surInventaire(){
    if(souris.x<0||!document.elementFromPoint)return false;
    var el=document.elementFromPoint(souris.x,souris.y);
    return Boolean(el&&el.closest&&el.closest('.soreal-idle-v151-inventory-columns'));
  }

  function zonesOuvertes(){
    var a=appeler('aventureMetaIdleV47_',reg().idleEtat);
    var zones=a&&Array.isArray(a.zones)?a.zones.filter(function(z){return z&&z.unlocked;}):[];
    return {zones:zones,choisie:String(a&&a.selectedZone||'safe')};
  }
  /* sens : -1 précédente, 1 suivante, 'debut' Zone sûre, 'fin' la plus haute. Renvoie vrai si une zone a été demandée. */
  function allerZone(sens){
    var z=zonesOuvertes(),n=z.zones.length;
    if(!n)return false;
    var i=0;
    for(var k=0;k<n;k+=1){if(String(z.zones[k].id)===z.choisie){i=k;break;}}
    var cible=sens==='debut'?0:sens==='fin'?n-1:Math.max(0,Math.min(n-1,i+sens));
    if(String(z.zones[cible].id)===z.choisie)return false;
    appeler('selectionnerZoneAdventureIdleV47_',z.zones[cible].id);
    return true;
  }

  function toucheAventure(ev){
    var code=String(ev.code||'');
    var titans=reg().idleVueAventureV1==='titans';
    if(code==='ArrowLeft'||code==='ArrowRight'){
      if(titans)return false;
      allerZone(code==='ArrowLeft'?-1:1);
      return true;
    }
    if(TOUCHES_INVENTAIRE[code]&&surInventaire())return false;
    if(code===IDLE_MODE){appeler('basculerIdleModeAdventureIdleV3_');return true;}
    if(!Object.prototype.hasOwnProperty.call(COMBAT,code))return false;
    appeler('utiliserCompetenceAdventureIdleV3_',COMBAT[code]);
    return true;
  }

  function surTouche(ev){
    if(!clavierLibre(ev))return;
    if(menu()==='aventure'&&toucheAventure(ev))ev.preventDefault();
  }

  /* Clic droit sur une flèche de zone : la première flèche du sélecteur recule (Zone sûre), la seconde avance (zone la plus haute). L'étiquette est traduite : on se repère au rang. */
  function surClicDroit(ev){
    var bouton=ev.target&&ev.target.closest?ev.target.closest('.soreal-idle-zone-arrow-v1'):null;
    if(!bouton||!reg().idleEtat)return;
    var picker=bouton.closest('.soreal-idle-zone-picker-v1');
    var fleches=picker?picker.querySelectorAll('.soreal-idle-zone-arrow-v1'):null;
    if(!fleches||fleches.length<2)return;
    ev.preventDefault();ev.stopPropagation();
    allerZone(fleches[0]===bouton?'debut':'fin');
  }

  if(typeof document!=='undefined'&&document.addEventListener){
    document.addEventListener('keydown',surTouche);
    document.addEventListener('contextmenu',surClicDroit,true);
    document.addEventListener('pointermove',function(ev){
      if(ev.pointerType&&ev.pointerType!=='mouse')return;
      souris.x=Number(ev.clientX);souris.y=Number(ev.clientY);
    },{capture:true,passive:true});
  }

  window.__SOREAL_IDLE_RACCOURCIS_V1__={combat:COMBAT,clavierLibre:clavierLibre,allerZone:allerZone,souris:souris};
})();
