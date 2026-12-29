/*
 * SOREAL IDLE — automatisation de l'inventaire (client, 2026-09-23).
 *
 * Module client isolé : lit uniquement j.systemes.inventoryAuto (snapshot serveur,
 * idle-inventory-auto-v1.js::idleInventoryAutoSnapshotV1) et j.systemes.adventure, et envoie les
 * actions {action:'inventoryAuto', mode:...} via window.__actionMetaV47__. Aucune règle de jeu n'est
 * recalculée ici (minuteurs, recyclage, filtres, priorités : tout vient du serveur).
 *
 * S'insère dans la page Inventory déjà rendue par soreal-idle-ui.js (abonnement au runtime) :
 *  - contour bleu des slots d'automerge (violet s'il est aussi protégé, page Inventory) ;
 *  - panneau « Automatisation de l'inventaire » sous l'équipement et le sac ;
 *  - raccourcis de la page Inventory : Q + clic (booster), D + clic (fusionner), A/Z/E + clic
 *    (transformer un boost en Power/Toughness/Special) sur un clavier AZERTY, soit les positions de A, D
 *    et Q/W/E du jeu d'origine en QWERTY, et un sélecteur « Action au clic » pour les écrans tactiles.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_INVENTORY_AUTO_V1__)return;

  /* Raccourcis liés à la POSITION des touches (ev.code), pas à la lettre (Norman, 2026-12-04) : un AZERTY (tous les joueurs actuels) a Q, D et A/Z/E ; un QWERTY garde A, D et Q/W/E. */
  var TOUCHES={KeyA:'boost',KeyD:'merge',KeyQ:'power',KeyW:'toughness',KeyE:'special'};
  var LETTRES_AZERTY={KeyA:'Q',KeyD:'D',KeyQ:'A',KeyW:'Z',KeyE:'E'};
  var LETTRES_QWERTY={KeyA:'A',KeyD:'D',KeyQ:'Q',KeyW:'W',KeyE:'E'};
  var qwerty=false;
  function lettre(code){return (qwerty?LETTRES_QWERTY:LETTRES_AZERTY)[code];}
  /* Ce que la touche située à la place du Q américain écrit : « q » en QWERTY, « a » en AZERTY. Inconnu : AZERTY. */
  function noterClavier(ecrit){var c=String(ecrit||'').toLowerCase();if(c!=='q'&&c!=='a')return;var v=c==='q';if(v!==qwerty){qwerty=v;if(dernierEtat){try{rendre();}catch(_e){}}}}
  try{if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(function(c){noterClavier(c.get('KeyQ'));}).catch(function(){});}catch(_e){}
  window.__SOREAL_IDLE_TOUCHE_V1__=lettre;
  var toucheTenue='';
  var modeClic='';
  var dernierEtat=null;
  var avalerClicJusqua=0;

  function html(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function entier(v){var n=Math.floor(Number(v));return Number.isFinite(n)?n:0;}
  function duree(sec){
    var s=Math.max(0,entier(sec));var h=Math.floor(s/3600),m=Math.floor((s%3600)/60);
    return h>0?h+' h '+String(m).padStart(2,'0')+' min':(m>0?m+' min':s+' s');
  }
  /* Minuteurs au-dessus de l'inventaire (Norman, 2026-10-07) : en minutes uniquement, sauf la dernière minute, en secondes. */
  function dureeMin(sec){
    var s=Math.max(0,entier(sec));
    return s>=60?Math.ceil(s/60)+' min':s+' s';
  }
  function snap(j){return j&&j.systemes&&j.systemes.inventoryAuto||null;}

  /*
   * « prochain dans X » (Norman, 2026-10-03 : tous les compteurs précis) : écrit une fois au dessin, il restait figé. Le texte porte maintenant son repère (instant où le serveur a produit la valeur,
   * réception moins un demi aller-retour) et un minuteur le met à jour ; le cycle recommence tout seul à chaque intervalle.
   */
  var minuteurAutoV1=null;
  function minuteurAuto(){
    if(minuteurAutoV1||typeof setInterval!=='function')return;
    minuteurAutoV1=setInterval(function(){
      var els=document.querySelectorAll('[data-idle-auto-v1]');
      if(!els.length)return;
      var now=performance.now();
      els.forEach(function(el){
        var cycle=Math.max(1,Number(el.getAttribute('data-cycle'))||1);
        var reste=Number(el.getAttribute('data-rest'))-(now-Number(el.getAttribute('data-at')))/1000;
        if(reste<=0)reste=cycle-((-reste)%cycle);
        /* Norman (2026-10-31) : « 17, 16, 17, 16 ». Le décompte d'un minuteur ne remonte JAMAIS sauf après le déclenchement de l'action (la valeur précédente était sous 8 s, ou le nouveau reste est au moins la moitié d'une période de plus) : une réponse un peu en retard ne fait plus reculer l'affichage. */
        var prec=el.__restePrecV1;
        /* Norman (2026-12-20) : « 7 s, 8 s, 7 s » dans la dernière minute : sous 8 s la garde était coupée. Une remontée de moins de 3 s est toujours le retard d'une réponse, jamais un déclenchement (qui repart de la période entière). */
        if(typeof prec==='number'&&reste>prec&&(reste-prec<3||(prec>8&&reste-prec<cycle*0.5)))reste=prec;
        el.__restePrecV1=reste;
        var t=(el.getAttribute('data-fmt')==='min'?dureeMin:duree)(Math.ceil(reste));
        if(el.textContent!==t)el.textContent=t;
      });
    },500);
  }
  function aventure(j){return j&&j.systemes&&j.systemes.adventure||null;}
  /*
   * Barre « Auto Merge / Auto Boost » au-dessus du cadre du sac (Norman, 2026-11-12 : « auto merge et auto boost au-dessus du cadre du sac, cochables » ; puis « à cocher séparément »).
   * Deux cases SÉPARÉES, chacune seulement si elle est débloquée (anti-spoil : rien sinon), chacune avec son minuteur. Les explications d'Auto Merge sont dans la Boutique EXP (bouton « i » de l'article).
   */
  function barreAuto(j,compact,bascule){
    var s=snap(j);
    if(!s)return '';
    var u=s.unlocked||{},r=s.settings||{};
    if(!u.autoMerge&&!u.autoBoost)return '';
    var rtt=typeof window.__SOREAL_IDLE_RTT_V1__==='function'?window.__SOREAL_IDLE_RTT_V1__():0;
    var recu=j&&Number(j.__recuPerfV1);
    var ancre=(recu>0?recu:performance.now())-rtt/2;
    var cycle=Math.max(1,Number(s.intervalSeconds)||1);
    var minuterie=false;
    function ligne(cle,nom,debloque,reste){
      if(!debloque)return '';
      var coche=Boolean(voulu_('r:'+cle,r[cle]));
      var chrono='';
      /* Norman (2026-11-14) : « quand le menu est replié, on doit quand même voir les compteurs de temps pour la prochaine exécution » : la ligne fine garde le compteur (⏱ + durée), le bloc ouvert le détaille (« prochain dans »). */
      if(coche&&reste!=null){chrono='<span class="ic-chrono">'+(compact?'⏱ ':'prochain dans ')+'<b data-idle-auto-v1="1" data-fmt="min" data-rest="'+Number(reste)+'" data-at="'+ancre+'" data-cycle="'+cycle+'">'+dureeMin(reste)+'</b></span>';minuterie=true;}
      return '<span class="ic-ligne"><label class="ic-coche"><input type="checkbox" '+(coche?'checked ':'')+'onchange="window.__inventaireAutoReglageV1__(\''+cle+'\',this.checked)"><span class="ic-boite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.500 5 5L20 6" fill="none" stroke="#0b2a15" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>'+(compact?nom.replace('Auto ','<span class="ic-pref">Auto </span>'):nom)+'</span></label>'+chrono+'</span>';
    }
    var contenu=ligne('autoMerge','Auto Merge',u.autoMerge,s.mergeRemainingSeconds)+ligne('autoBoost','Auto Boost',u.autoBoost,s.boostRemainingSeconds);
    if(minuterie)minuteurAuto();
    if(compact)return contenu;
    var aide=u.autoBoost?'<span class="ic-aide">Auto Boost : les boosts vont d’abord aux objets équipés, puis aux accessoires et aux cases d’automerge ; le reste ne va dans le Cube que lorsque tout est au maximum. Les objets protégés ne sont jamais utilisés.</span>':'';
    return '<div class="ic-barre">'+contenu+(bascule||'')+aide+'</div>';
  }
  /*
   * Bloc replié / déplié (Norman, 2026-11-12 : « le panneau doit pouvoir être fermé et ne tenir que sur une ligne fine avec les cases à cocher et les icônes en plus petit ; quand on ouvre, on a le détail »).
   * Fermé : une ligne (cases + petites icônes + flèche). Ouvert : les minuteurs, l'aide et les configurations en grand. Préférence de COMPTE (règle n°6 : clé soreal_idle_…), fermé par défaut.
   */
  var CLE_ZONE='soreal_idle_inv_zone_ouverte_v1';
  function zoneOuverte_(){try{return localStorage.getItem(CLE_ZONE)==='1';}catch(_e){return false;}}
  window.__inventaireAutoZoneV1__=function(){
    try{localStorage.setItem(CLE_ZONE,zoneOuverte_()?'0':'1');}catch(_e){}
    rendre();
  };
  function basculeHtml_(ouv){
    return '<button type="button" class="ic-bascule" aria-expanded="'+(ouv?'true':'false')+'" aria-label="'+(ouv?'Fermer le détail':'Ouvrir le détail')+'" onclick="window.__inventaireAutoZoneV1__()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ouv?'m6 15 6-6 6 6':'m6 9 6 6 6-6')+'" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }

  /*
   * Absorption réactive (Norman, 2026-10-01) : « ça met un long temps avant que les boosts ne soient aspirés et disparaissent de l'inventaire ».
   * Le serveur décide de ce qui est absorbé (tirages, recyclage) et confirme après un aller-retour ; en attendant, les boosts du sac s'effacent
   * tout de suite à l'écran (aspirés vers la cible). Si le serveur en laisse certains, ils réapparaissent à la confirmation (ou au bout de 3 s).
   */
  /*
   * Prévision de l'absorption (Norman, 2026-10-02 : « mes items ne sont pas aspirés alors qu'il y a de la place sur mon marteau »). Même règles que le
   * serveur (idle-inventory-auto-v1.js::usableBoostIdsV1 / roomV1) : un boost verrouillé ou rangé dans une case d'automerge n'est jamais utilisé, et
   * un boost n'entre que si la stat visée a de la marge (plafond = base × (1 + niveau/100)). Sert (1) à n'effacer à l'écran QUE les boosts qui seront
   * vraiment absorbés, (2) à dire pourquoi rien n'a été absorbé quand le serveur répond « 0 ».
   */
  function prevoirBoosts_(cibleId){
    var a=aventure(dernierEtat);
    var inv=a&&Array.isArray(a.inventory)?a.inventory:[];
    var cible=inv.find(function(o){return String(o.id)===String(cibleId);});
    var r={ok:[],incertains:0,verrouilles:0,pleins:{},total:0,cible:cible||null};
    if(!cible||cible.kind==='boost')return r;
    var q=1+Math.max(0,Math.min(100,Number(cible.level)||0))/100;
    inv.forEach(function(o){
      if(!o||o.kind!=='boost')return;
      r.total+=1;
      if(o.locked){r.verrouilles+=1;return;}
      var type=String(o.boostType||'');
      if(type==='power'||type==='toughness'){
        var base=Number(type==='power'?cible.basePower:cible.baseToughness)||0;
        if(!(base>0)){r.incertains+=1;return;}
        var marge=window.__SOREAL_IDLE_PLAFOND_NIVEAU_V1__(base,cible.level)-(Number(cible[type])||0);
        if(marge>1e-9)r.ok.push(String(o.id));else r.pleins[type]=(r.pleins[type]||0)+1;
        return;
      }
      var tous=Array.isArray(cible.specialsAll)?cible.specialsAll:null;
      if(!tous||!tous.length){
        /* Special chiffré d'un objet de la fiche (baseSpecial) : même plafond que Power/Toughness (base × (1 + niveau/100)). Sinon on ne sait pas : jamais effacé à tort. */
        var baseS=Number(cible.baseSpecial)||0;
        if(baseS>0){
          if(baseS*q-(Number(cible.special)||0)>1e-9)r.ok.push(String(o.id));else r.pleins.special=(r.pleins.special||0)+1;
        }else r.incertains+=1;
        return;
      }
      if(tous.some(function(sv){return Number(sv.value)+1e-9<Number(sv.max);}))r.ok.push(String(o.id));else r.pleins.special=(r.pleins.special||0)+1;
    });
    return r;
  }

  /* Phrase affichée quand le serveur n'a rien absorbé : la vraie raison, d'après l'état affiché. */
  function expliquerAucunBoost_(cibleId){
    var p=prevoirBoosts_(cibleId);
    if(!p.cible)return 'Aucun boost absorbé.';
    var nom=p.cible.name||'Cet objet';
    if(!p.total)return 'Aucun boost dans le sac.';
    var raisons=[];
    var noms={power:'Power',toughness:'Toughness',special:'Special'};
    Object.keys(p.pleins).forEach(function(t){raisons.push(p.pleins[t]+' boost '+noms[t]+' : '+noms[t]+' déjà au maximum');});
    if(p.verrouilles)raisons.push(p.verrouilles+' protégé'+(p.verrouilles>1?'s':''));
    if(p.ok.length)raisons.push('l’état affiché était peut-être en retard, réessaie');
    return '🪄 '+nom+' : aucun boost absorbé'+(raisons.length?' ('+raisons.join(' · ')+')':'')+'.';
  }

  function aspirerBoostsAvecEffet_(cibleId){
    try{
      var p=prevoirBoosts_(cibleId);
      var vus=[];
      p.ok.forEach(function(id){
        var n=document.querySelector('#soreal-idle-v138-bag-section [data-item-id="'+String(id).replace(/"/g,'')+'"]');
        if(n){n.classList.add('soreal-idle-absorbe-v1');vus.push(n);}
      });
      if(vus.length){
        setTimeout(function(){vus.forEach(function(n){if(n&&n.classList)n.classList.remove('soreal-idle-absorbe-v1');});},3000);
      }
    }catch(e){}
  }

  function action(mode,extra){
    if(mode==='boostAll'&&extra&&extra.targetId&&extra.targetId!=='cube')aspirerBoostsAvecEffet_(extra.targetId);
    var fn=window.__actionMetaV47__;
    if(typeof fn==='function')fn(Object.assign({action:'inventoryAuto',mode:mode},extra||{}));
  }

  /*
   * 2026-09-24 (Norman : « Dans les filtres, casque est toujours coché. Je n'arrive pas à le décocher. ») : actionMetaIdleV130_ ABANDONNE
   * en silence toute action envoyée pendant qu'une autre action méta est en cours ; la case décochée à l'écran était alors remise à son
   * ancienne valeur au rendu suivant, sans jamais avoir été enregistrée. Les réglages de ce panneau sont donc envoyés de façon FIABLE :
   * la valeur voulue est mémorisée, renvoyée (jusqu’à 8 envois, toutes les ~1,5 s) tant que l'état du serveur ne la reflète pas, et le
   * panneau affiche la valeur voulue en attendant.
   */
  var enAttente={};
  function valeurServeur_(e){
    var s=snap(dernierEtat);
    if(!s)return undefined;
    /* Zone changée entre-temps : la valeur voulue ne concerne plus le filtre affiché, on abandonne l'envoi. */
    /* Seul le filtre par TYPE dépend de la zone : le filtre d'objets est commun à toutes les zones (Norman, 2026-11-05). */
    if(e.mode==='lootFilterType'&&e.extra.zone&&s.lootFilterZone&&e.extra.zone!==s.lootFilterZone)return valeurVoulue_(e);
    if(e.mode==='lootFilterType')return Boolean(s.lootFilter&&s.lootFilter.types&&s.lootFilter.types[e.extra.slot]);
    if(e.mode==='lootFilterItem')return Boolean(s.lootFilter&&Array.isArray(s.lootFilter.items)&&s.lootFilter.items.indexOf(e.extra.definitionId)!==-1);
    if(e.mode==='settings'){var cle=Object.keys(e.extra)[0];if(cle==='filterTitan'||cle==='unassignWhenSwapping')return Boolean(s.settings&&s.settings[cle]);/* absent = éteint */return s.settings?s.settings[cle]:undefined;}
    return undefined;
  }
  function valeurVoulue_(e){
    if(e.mode==='lootFilterType'||e.mode==='lootFilterItem')return Boolean(e.extra.filtered);
    var cle=Object.keys(e.extra)[0];return e.extra[cle];
  }
  function tenter_(cle){
    var e=enAttente[cle];
    if(!e)return;
    if(valeurServeur_(e)===valeurVoulue_(e)){delete enAttente[cle];rendre();return;}
    if(e.essais>=8){delete enAttente[cle];rendre();return;}
    e.essais+=1;
    action(e.mode,e.extra);
    setTimeout(function(){rafraichir();setTimeout(function(){tenter_(cle);},300);},1200);
  }
  function envoyerFiable_(cle,mode,extra){
    enAttente[cle]={mode:mode,extra:extra,essais:0};
    tenter_(cle);
  }
  function voulu_(cle,valeurServeur){
    var e=enAttente[cle];
    return e?valeurVoulue_(e):valeurServeur;
  }

  /*
   * Filtre d'objets lié au COMPTE (Norman, 2026-11-07 : « mon filtre à objets avancé s'est reset de nouveau, il m'a retiré tout ce que j'avais coché »). Le choix du joueur est AUSSI gardé en préférence de compte
   * (règle n°6 d'AGENTS.md : localStorage « soreal_idle_… », recopié sur le serveur et sur tous les appareils par modules/prefs-compte-v1.js), en morceaux de 6 000 caractères au plus (clé _n = nombre de morceaux).
   * Cette liste fait foi : à chaque état reçu, si le moteur ne la reflète pas (objets décochés par une réinitialisation, un état plus ancien, un autre appareil), les différences lui sont renvoyées une à une (40 au plus par passage,
   * 6 essais au plus par objet) ; seul le joueur la change (case cochée ou décochée ici ou sur un autre appareil). Première utilisation : la préférence prend le filtre du moteur tel qu'il est.
   */
  var CLE_FILTRE='soreal_idle_filtre_objets_v1';
  var TAILLE_MORCEAU=6000;
  function lireFiltre_(){
    try{
      var n=parseInt(localStorage.getItem(CLE_FILTRE+'_n'),10);
      if(!(n>=0))return null;
      var out=[];
      for(var i=0;i<n;i++){String(localStorage.getItem(CLE_FILTRE+'_'+i)||'').split('|').forEach(function(x){if(x)out.push(x);});}
      return out;
    }catch(_e){return null;}
  }
  function ecrireFiltre_(liste){
    try{
      var ids=Array.from(new Set(liste.map(String))).sort();
      var morceaux=[],cur='';
      ids.forEach(function(id){if(cur&&cur.length+id.length+1>TAILLE_MORCEAU){morceaux.push(cur);cur='';}cur+=(cur?'|':'')+id;});
      if(cur)morceaux.push(cur);
      var ancien=parseInt(localStorage.getItem(CLE_FILTRE+'_n'),10)||0;
      morceaux.forEach(function(m,i){localStorage.setItem(CLE_FILTRE+'_'+i,m);});
      for(var j=morceaux.length;j<ancien;j++)localStorage.removeItem(CLE_FILTRE+'_'+j);
      localStorage.setItem(CLE_FILTRE+'_n',String(morceaux.length));
    }catch(_e){}
  }
  var essaisFiltre={},restaurationFiltre=false;
  function reconcilierFiltre_(){
    var s=snap(dernierEtat);
    if(!s||!s.unlocked||!s.unlocked.lootFilterImproved||!s.lootFilter||!Array.isArray(s.lootFilter.items))return;
    for(var k in enAttente){if(k.charAt(0)==='i')return;}   /* un choix du joueur est encore en cours d'envoi */
    var serveur=s.lootFilter.items.map(String);
    var voulu=lireFiltre_();
    if(voulu===null){ecrireFiltre_(serveur);return;}
    var sv={},vo={},decouverts={};
    serveur.forEach(function(d){sv[d]=1;});
    voulu.forEach(function(d){vo[d]=1;});
    (Array.isArray(s.filterable)?s.filterable:[]).forEach(function(o){if(o&&o.definitionId!=null)decouverts[String(o.definitionId)]=1;});
    var aFaire=[];
    voulu.forEach(function(d){if(!sv[d]&&decouverts[d]&&(essaisFiltre[d]||0)<6)aFaire.push([d,true]);});
    serveur.forEach(function(d){if(!vo[d]&&(essaisFiltre['-'+d]||0)<6)aFaire.push([d,false]);});
    if(!aFaire.length){essaisFiltre={};return;}
    if(restaurationFiltre)return;
    restaurationFiltre=true;
    var i=0;
    (function suite(){
      if(i>=aFaire.length||i>=40){restaurationFiltre=false;return;}
      var x=aFaire[i++],cle=(x[1]?'':'-')+x[0];
      essaisFiltre[cle]=(essaisFiltre[cle]||0)+1;
      action('lootFilterItem',{definitionId:x[0],filtered:x[1]});
      setTimeout(suite,200);
    })();
  }

  /* ---------- actions exposées au panneau ---------- */
  window.__inventaireAutoReglageV1__=function(cle,valeur){var p={};p[cle]=valeur;envoyerFiable_('r:'+cle,'settings',p);};
  /* Cases à cocher des trois boutons de transformation (Norman, 2026-12-16) : couleurs cochées, séparées par des virgules ; la valeur voulue s'affiche tout de suite. */
  function transfoCochees_(j){
    var sn=snap(j||dernierEtat);var v=voulu_('r:autoTransform',sn&&sn.settings?sn.settings.autoTransform:'');
    return String(v||'').split(',').filter(Boolean);
  }
  window.__inventaireAutoTransfoV1__=function(type,coche){
    var l=transfoCochees_().filter(function(t){return t!==type;});
    if(coche)l.push(type);
    var ordre=['power','toughness','special'];
    window.__inventaireAutoReglageV1__('autoTransform',ordre.filter(function(t){return l.indexOf(t)!==-1;}).join(','));
  };
  window.__inventaireAutoModeClicV1__=function(v){modeClic=TOUCHES[v]?v:'';rendre();};
  function zoneFiltre_(){var s=snap(dernierEtat);return s&&s.lootFilterZone?String(s.lootFilterZone):'';}
  window.__inventaireAutoFiltreTypeV1__=function(slot,v){var z=zoneFiltre_();var extra={slot:String(slot),filtered:Boolean(v)};if(z)extra.zone=z;envoyerFiable_('t:'+z+':'+slot,'lootFilterType',extra);};
  window.__inventaireAutoFiltreObjetV1__=function(def,v){var z=zoneFiltre_();(function(){var P=lireFiltre_();if(P===null){var sn=snap(dernierEtat);P=sn&&sn.lootFilter&&Array.isArray(sn.lootFilter.items)?sn.lootFilter.items.map(String):[];}var d=String(def),i=P.indexOf(d);if(v){if(i<0)P.push(d);}else if(i>=0)P.splice(i,1);ecrireFiltre_(P);})();var extra={definitionId:String(def),filtered:Boolean(v)};if(z)extra.zone=z;envoyerFiable_('i:'+z+':'+def,'lootFilterItem',extra);};
  /* Vider d'un coup tous les objets filtrés (AllItemListController::startClearFilter : le jeu demande toujours confirmation). La liste du compte est vidée aussi, sinon elle les recocherait. */
  window.__inventaireAutoFiltreViderV1__=function(){
    var d=window.__SOREAL_IDLE_DIALOGUE_V1__;
    if(!d)return;
    d.confirmer('Vider tous tes filtres d’objets ?',{titre:'Filtre de butin',ok:'Vider',danger:true}).then(function(oui){
      if(!oui)return;
      ecrireFiltre_([]);
      action('lootFilterClear',{});
      apresAction_();
    });
  };
  function nomConfig_(i){var s=snap(dernierEtat),lo=s&&Array.isArray(s.loadouts)?s.loadouts[i]:null;return lo&&lo.name?String(lo.name):'';}
  function configVide_(i){var s=snap(dernierEtat),lo=s&&Array.isArray(s.loadouts)?s.loadouts[i]:null;return !lo||lo.vide||!(lo.items&&lo.items.length);}
  function apresAction_(){setTimeout(rafraichir,250);}
  /* Configurations d'équipement (bande et éditeur : modules/inventory-configs-v1.js). */
  window.__inventaireAutoConfigV1__=function(op,index,extra){
    var i=entier(index),C=window.__SOREAL_IDLE_INV_CONFIGS_V1__;
    if(op==='equiper'){action('loadoutApply',{index:i});apresAction_();return;}
    if(op==='editer'){if(C)C.ouvrir(i,dernierEtat);return;}
    if(op==='sauver'){
      if(configVide_(i)){action('loadoutSave',{index:i});apresAction_();return;}
      var nom=nomConfig_(i);
      window.__SOREAL_IDLE_DIALOGUE_V1__.confirmer('Enregistrer l’équipement que tu portes dans '+(nom?'« '+nom+' »':'la configuration '+(i+1))+' ? Son contenu actuel sera remplacé.',{titre:'Enregistrer l’équipement',ok:'Enregistrer'}).then(function(ok){if(ok){action('loadoutSave',{index:i});apresAction_();}});
      return;
    }
    if(op==='case'){action('loadoutSlot',{index:i,slot:extra.slot,case:extra.k,itemId:extra.itemId});apresAction_();return;}
    if(op==='vider'){action('loadoutSlot',{index:i,slot:'tout'});apresAction_();return;}
    if(op==='nom'){action('loadoutRename',{index:i,name:String(extra==null?'':extra)});apresAction_();return;}
    if(op==='dessin'){action('loadoutIcon',{index:i,icon:String(extra||'')});apresAction_();return;}
    if(op==='gauche'||op==='droite'){var d=op==='gauche'?-1:1;action('loadoutMove',{index:i,direction:d});if(C)C.ouvrir(i+d,dernierEtat);apresAction_();}
  };

  /* ---------- panneau ---------- */
  var NOMS_TYPES={head:'Casque',chest:'Torse',legs:'Jambes',boots:'Bottes',weapon:'Arme',accessory:'Accessoire',boostPower:'Boost de puissance',boostToughness:'Boost d’endurance',boostSpecial:'Boost spécial',misc:'Divers'};

  /*
   * Interrupteur à bascule (Norman, 2026-10-07 : « des boutons qu'on bascule vers le haut pour activer, vers le bas pour désactiver, avec une petite lumière verte quand c'est activé »).
   * Une vraie case à cocher (invisible) porte l'état et l'action : le clavier, le lecteur d'écran et tous les appels existants (this.checked) fonctionnent comme avant.
   */
  function caseACocher(libelle,coche,onchange,actif){
    return '<label class="sw-v1'+(actif===false?' sw-inactif':'')+'">'+
      '<input type="checkbox" class="sw-in" '+(coche?'checked ':'')+(actif===false?'disabled ':'')+'onchange="'+onchange+'">'+
      '<span class="sw-boitier" aria-hidden="true"><span class="sw-levier"></span></span>'+
      '<span class="sw-led" aria-hidden="true"></span>'+
      '<span class="sw-texte">'+libelle+'</span></label>';
  }
  /*
   * Norman (2026-09-27) : « les améliorations qu'on peut acheter via un menu soit achetable également
   * directement à l'endroit où on doit l'utiliser. Exemple le filtre. » Achat en place, réservé aux
   * améliorations vendues à un SEUL endroit sans ambiguïté (Boutique EXP ou Boutique AP) : les mêmes appels
   * globaux que les vraies pages Boutique (__acheterExpShopIdleV1__, __actionMetaIdleV130__) sont réutilisés
   * tels quels, jamais une nouvelle route d'achat. Les améliorations à sources multiples (Perks/Quirks/Boutique
   * EXP/Boutique AP selon le cas) ou obtenues par une complétion de Challenge (jamais un achat) restent
   * seulement indiquées en texte : acheter au hasard la mauvaise source, ou "acheter" un Challenge, serait faux.
   */
  function acheterEnPlace(achat){
    if(!achat)return '';
    if(achat.type==='exp'){
      return '<button type="button" class="soreal-idle-expand-button-v25" onclick="window.__acheterExpShopIdleV1__(\''+html(achat.item)+'\',1)">🪙 Acheter ('+entier(achat.cout)+' EXP)</button>';
    }
    if(achat.type==='ap'){
      return '<button type="button" class="soreal-idle-expand-button-v25" onclick="window.__actionMetaIdleV130__({action:\'sellShopBuy\',itemId:\''+html(achat.item)+'\'})">💎 Acheter ('+formatGrandNombre(achat.cout)+' AP)</button>';
    }
    return '';
  }
  function formatGrandNombre(n){
    n=Number(n)||0;
    return n>=1000?Math.round(n/1000)+'k':String(entier(n));
  }
  /*
   * ANTI-SPOIL (AGENTS.md règle n°2, 2026-10-01) : une amélioration pas encore obtenue n'apparaît pas du tout (ni cadenas, ni
   * condition d'obtention, ni prix, ni bouton d'achat en place). `acheterEnPlace` ci-dessus reste disponible pour un rendu futur
   * conditionné à la découverte de l'achat, mais n'est plus appelée pour une amélioration verrouillée.
   */
  function verrou(){return '';}

  /*
   * 2026-09-24 (Norman : « les options de l'inventaire, dans le bas, doivent pouvoir se fermer/ouvrir comme le Coffre et Info ») : titre
   * cliquable avec chevron ; fermé tant que rien n'est stocké (même mécanique et même style que le Coffre).
   */
  var CLE_OUVERT='soreal_idle_inv_auto_ouvert_v1';
  function ouvert(){
    try{return localStorage.getItem(CLE_OUVERT)==='1';}catch(e){return false;}
  }
  window.__inventaireAutoBasculerV1__=function(){
    try{localStorage.setItem(CLE_OUVERT,ouvert()?'0':'1');}catch(e){}
    rendre();
  };

  /*
   * Sections (2026-09-27, Norman : « Tout est trop compacté. Crée des petites catégories. Tout doit
   * être clair. ») : chaque réglage vit désormais dans une carte à part, titrée, plutôt qu'empilé
   * dans une seule liste verticale plate. Aucune règle de jeu ne change ici, uniquement le rendu.
   */
  function section(titre,contenu){
    if(!contenu)return '';/* section vide (tout est encore verrouillé) : elle n'apparaît pas */
    return '<section class="soreal-idle-inv-auto-section-v1"><div class="soreal-idle-inv-auto-section-titre-v1">'+titre+'</div>'+contenu+'</section>';
  }

  function panneau(j){
    var s=snap(j);var a=aventure(j);
    if(!s||!a)return '';
    var u=s.unlocked||{},r=s.settings||{};
    var lignes=[];

    /* Auto Merge et Auto Boost : une case au-dessus du sac (barreAuto) ; les explications sont dans la Boutique EXP (Norman, 2026-11-12). Bouton de versement groupé dans le Cube supprimé (Norman, 2026-10-09) : le clic droit (ou le double tap) sur le Cube suffit. */
    lignes.push(section('🤖 Automatisation',
      '<div>'+caseACocher('♻️ '+lettre('KeyA')+(u.autoBoost?' + clic / Auto Boost réutilisent aussitôt les boosts recyclés':' + clic réutilise aussitôt les boosts recyclés'),r.consumeRecycled!==false,'window.__inventaireAutoReglageV1__(\'consumeRecycled\',this.checked)')+'</div>'+
      /* Réglage du jeu « Unassign when swapping » : seulement quand une configuration existe (anti-spoil). */
      (entier(s.loadoutSlots)>0?'<div>'+caseACocher('Retirer les ressources allouées en changeant de configuration',voulu_('r:unassignWhenSwapping',r.unassignWhenSwapping===true),'window.__inventaireAutoReglageV1__(\'unassignWhenSwapping\',this.checked)')+'</div>':'')
    ));

    /* Anti-spoil : on n'affiche que le nombre déjà obtenu, sans maximum ; rien tant qu'aucun slot n'est obtenu. Les explications sont dans la Boutique EXP (bouton « i », Norman, 2026-11-12). */
    lignes.push(section('🟦 Slots d’automerge · '+entier(s.mergeSlots),
      entier(s.mergeSlots)>0?('<div style="display:flex;gap:14px;flex-wrap:wrap">'+
        caseACocher('Fusion automatique',voulu_('r:mergeSlotsMerge',r.mergeSlotsMerge),'window.__inventaireAutoReglageV1__(\'mergeSlotsMerge\',this.checked)')+
        (u.autoBoost?caseACocher('Boost automatique',voulu_('r:mergeSlotsBoost',r.mergeSlotsBoost),'window.__inventaireAutoReglageV1__(\'mergeSlotsBoost\',this.checked)'):'')+
      '</div>'):
      ''
    ));

    /* Le réglage « Boosts reçus » est remplacé par une case à cocher sous chacun des trois boutons de transformation de la page Inventaire (Norman, 2026-12-16). */
    lignes.push(section('🔀 Transformation des boosts',
      (u.boostTransform?'<div class="soreal-idle-note-v4">'+lettre('KeyQ')+'/'+lettre('KeyW')+'/'+lettre('KeyE')+' + clic sur un boost : Puissance / Endurance / Spécial'+(u.boostTransformFree?' (sans perte de palier).':', au prix d’un palier (le niveau repart à 0).')+'</div>':'')
    ));

    /* Action au clic pour les écrans tactiles (Norman, 2026-11-04 : « pour le tel il faut le mettre dans le menu ») : sans clavier, impossible de tenir une touche. Les trois transformations ne sont proposées que si la transformation est débloquée. */
    var optionsClic=[['','Normale'],['KeyA',lettre('KeyA')+' · Booster tout'],['KeyD',lettre('KeyD')+' · Fusionner tout']].concat(u.boostTransform?[['KeyQ',lettre('KeyQ')+' · Transformer en Puissance'],['KeyW',lettre('KeyW')+' · Transformer en Endurance'],['KeyE',lettre('KeyE')+' · Transformer en Spécial']]:[]).map(function(o){
      return '<option value="'+o[0]+'"'+(modeClic===o[0]?' selected':'')+'>'+o[1]+'</option>';
    }).join('');
    lignes.push(section('👆 Action au clic',
      '<label style="display:flex;gap:8px;align-items:center"><select onchange="window.__inventaireAutoModeClicV1__(this.value)">'+optionsClic+'</select></label>'+
      '<div class="soreal-idle-note-v4" style="margin-top:8px">Au clavier : maintiens '+lettre('KeyA')+', '+lettre('KeyD')+(u.boostTransform?', '+lettre('KeyQ')+', '+lettre('KeyW')+' ou '+lettre('KeyE'):'')+' puis clique sur un objet. Sur téléphone : choisis l’action ici, puis touche l’objet.</div>'
    ));

    var types=s.lootFilterTypes||[];
    var zonesAv=aventure(dernierEtat)&&Array.isArray(aventure(dernierEtat).zones)?aventure(dernierEtat).zones:[];
    var zoneNom=(zonesAv.find(function(z){return z&&z.id===s.lootFilterZone;})||{}).name||s.lootFilterZone||'';
    var contenuFiltre=(u.lootFilterBasic?'<div style="display:flex;gap:12px;flex-wrap:wrap">'+types.map(function(t){
        return caseACocher(NOMS_TYPES[t]||t,voulu_('t:'+zoneFiltre_()+':'+t,s.lootFilter&&s.lootFilter.types&&s.lootFilter.types[t]),'window.__inventaireAutoFiltreTypeV1__(\''+html(t)+'\',this.checked)');
      }).join('')+'</div>':'')+
      /* « Filtrer les titans » : seulement quand un titan est déjà connu (anti-spoil). */
      (u.lootFilterBasic&&Array.isArray(a.titans)&&a.titans.some(function(t){return t&&t.progressionUnlocked!==false;})?'<div style="margin-top:8px">'+caseACocher('Filtrer aussi le butin des titans',voulu_('r:filterTitan',r.filterTitan===true),'window.__inventaireAutoReglageV1__(\'filterTitan\',this.checked)')+'</div>':'')+
      (u.lootFilterImproved?'<div class="soreal-idle-note-v4" style="margin-top:8px">Filtre amélioré : dans le Coffre, chaque objet découvert a son bouton pour ne plus le ramasser, dans toutes les zones.</div>':'')+
      (u.lootFilterImproved&&s.lootFilter&&s.lootFilter.items&&s.lootFilter.items.length?'<button type="button" class="soreal-idle-expand-button-v25" style="margin-top:8px" onclick="window.__inventaireAutoFiltreViderV1__()">🧹 Vider tous les filtres d’objets</button>':'')+
      (u.filterBoostsIntoCube?'<div class="soreal-idle-note-v4" style="margin-top:8px">Les boosts filtrés partent dans le Cube de l’infini (sans recyclage).</div>':'');
    lignes.push(section('🧹 Filtre de butin'+(zoneNom?' <span style="font-size:14px;font-weight:600;color:#aeb5c8">· zone : '+html(zoneNom)+' (chaque zone a son filtre)</span>':''),
      contenuFiltre
    ));

    var estOuvert=ouvert();
    return '<div class="soreal-idle-window-title-v31 soreal-idle-inv-auto-titre-v1" onclick="window.__inventaireAutoBasculerV1__()" role="button" tabindex="0" aria-expanded="'+(estOuvert?'true':'false')+'">'+
      '<span><i class="dsn-v1 dsn-engrenage" aria-hidden="true"></i> Automatisation de l’inventaire</span><span class="soreal-idle-coffre-chevron-v1">'+(estOuvert?'▲':'▼')+'</span></div>'+
      (estOuvert?'<div class="soreal-idle-inv-auto-sections-v1">'+lignes.join('')+'</div>':'');
  }

  function style(){
    if(document.getElementById('soreal-idle-inventory-auto-style-v1'))return;
    var st=document.createElement('style');
    st.id='soreal-idle-inventory-auto-style-v1';
    st.textContent='.idle-merge-slot-v1{outline:3px solid #3b82f6;outline-offset:-3px}'+
      '.idle-merge-slot-v1.idle-item-locked-v165{outline-color:#8b5cf6}'+
      '#soreal-idle-inventory-auto-v1 select{padding:4px 6px;border-radius:8px}'+
      '.sw-v1{display:flex;align-items:center;gap:10px;cursor:pointer;position:relative;padding:3px 0;-webkit-tap-highlight-color:transparent}'+
      '.sw-v1.sw-inactif{opacity:.55;cursor:default}'+
      '.sw-v1 .sw-in{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}'+
      '.sw-v1 .sw-boitier{position:relative;flex:0 0 auto;width:30px;height:48px;border-radius:9px;border:2px solid #000;background:linear-gradient(90deg,#0c0f1a,#2a3048 50%,#0c0f1a);box-shadow:0 0 0 2px #7d86a8,inset 0 3px 6px rgba(0,0,0,.8),0 3px 0 2px #000}'+
      '.sw-v1 .sw-levier{position:absolute;left:3px;right:3px;height:20px;bottom:3px;border-radius:6px;border:1px solid #000;background:linear-gradient(90deg,#8c93b0,#f1f4ff 45%,#9aa1bd);box-shadow:0 3px 3px rgba(0,0,0,.7),inset 0 -3px 3px rgba(0,0,0,.25);transition:bottom .14s ease,transform .14s ease}'+
      '.sw-v1 .sw-in:checked~.sw-boitier .sw-levier{bottom:21px}'+
      '.sw-v1 .sw-in:focus-visible~.sw-boitier{box-shadow:0 0 0 2px #ffd24a,inset 0 3px 6px rgba(0,0,0,.8),0 3px 0 2px #000}'+
      '.sw-v1 .sw-led{flex:0 0 auto;width:11px;height:11px;border-radius:50%;border:2px solid #000;background:radial-gradient(circle at 35% 30%,#2c5a38,#0f2415);box-shadow:inset 0 1px 2px rgba(0,0,0,.6);transition:background .15s,box-shadow .15s}'+
      '.sw-v1 .sw-in:checked~.sw-led{background:radial-gradient(circle at 35% 30%,#d8ffe3,#38f06c 45%,#0d9a3a);box-shadow:0 0 8px 2px rgba(60,255,120,.75),0 0 18px rgba(60,255,120,.4)}'+
      '.sw-v1 .sw-texte{font-weight:800;line-height:1.25}'+
      /*
       * Petites catégories (2026-09-27, Norman : « Tout est trop compacté. Crée des petites
       * catégories. Tout doit être clair. ») : chaque réglage dans sa propre carte, un peu de
       * respiration entre elles, un titre qui se détache clairement du contenu.
       */
      '.soreal-idle-inv-auto-sections-v1{display:grid;gap:10px;margin-top:10px}'+
      '.soreal-idle-inv-auto-section-v1{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(166,188,229,.14)}'+
      '.soreal-idle-inv-auto-section-titre-v1{font:800 13px/1.25 "Segoe UI Variable Text","Segoe UI",system-ui;color:#dce5f3;margin-bottom:9px;display:flex;align-items:center;flex-wrap:wrap;gap:6px}'+
      '.soreal-idle-inv-auto-section-v1 .soreal-idle-note-v4{color:#aeb5c8;line-height:1.5}'+
      '.soreal-idle-inv-auto-section-v1 .soreal-idle-note-v4{color:#aeb5c8;line-height:1.5}';
    document.head.appendChild(st);
  }

  function rendre(){
    var sac=document.getElementById('soreal-idle-v138-bag-section');
    if(!sac||!dernierEtat)return;
    var s=snap(dernierEtat);
    if(!s)return;
    style();
    var k=entier(s.mergeSlots);
    var cases=sac.querySelectorAll('.soreal-idle-v138-bag > .soreal-idle-v138-bag-card');
    for(var i=0;i<cases.length;i++){
      var idx=entier(cases[i].getAttribute('data-slot-index'));
      cases[i].classList.toggle('idle-merge-slot-v1',idx<k);
    }
    var colonnes=sac.closest('.soreal-idle-v151-inventory-columns')||sac;
    var C=window.__SOREAL_IDLE_INV_CONFIGS_V1__;
    if(C){C.etat(dernierEtat);C.rafraichir(dernierEtat);}
    var bande=document.getElementById('soreal-idle-inv-timers-v1');
    var ouv=zoneOuverte_();
    var htmlBarre,htmlConfigs;
    if(ouv){
      htmlBarre=barreAuto(dernierEtat,false,basculeHtml_(true));
      htmlConfigs=C?C.bande(dernierEtat,htmlBarre?'':basculeHtml_(true)):'';
    }else{
      var fin=barreAuto(dernierEtat,true)+(C?C.mini(dernierEtat):'');
      htmlBarre=fin?'<div class="ic-fin">'+fin+basculeHtml_(false)+'</div>':'';
      htmlConfigs='';
    }
    if(!htmlBarre&&!htmlConfigs){
      if(bande&&bande.parentNode)bande.parentNode.removeChild(bande);
    }else{
      if(!bande){
        bande=document.createElement('div');
        bande.id='soreal-idle-inv-timers-v1';
        bande.className='soreal-idle-section-v8';
        bande.setAttribute('data-morph-garder','1');
      }
      if(bande.classList.contains('ic-ferme')===ouv)bande.classList.toggle('ic-ferme',!ouv);
      if(bande.parentNode!==sac.parentNode||bande.nextSibling!==sac)sac.parentNode.insertBefore(bande,sac);
      [['ic-zone-barre',htmlBarre],['ic-zone-configs',htmlConfigs]].forEach(function(z){
        var el=bande.querySelector('.'+z[0]);
        if(!z[1]){if(el)el.parentNode.removeChild(el);return;}
        if(!el){el=document.createElement('div');el.className=z[0];bande.appendChild(el);}
        if(el.getAttribute('data-sig')!==z[1]){el.innerHTML=z[1];el.setAttribute('data-sig',z[1]);}
      });
      /* ordre fixe : la barre, puis les configurations */
      var zb=bande.querySelector('.ic-zone-barre'),zc=bande.querySelector('.ic-zone-configs');
      if(zb&&zc&&zb.nextSibling!==zc)bande.insertBefore(zb,zc);
    }
    var bloc=document.getElementById('soreal-idle-inventory-auto-v1');
    /* 2026-09-24 (Norman) : le Coffre passe avant toutes les options (filtre de butin, etc.) ; sans Coffre, sous le sac. */
    var titreCoffre=document.querySelector('.soreal-idle-coffre-titre-v1');
    var coffre=titreCoffre&&titreCoffre.closest?titreCoffre.closest('.soreal-idle-section-v8'):null;
    var repere=coffre&&coffre.parentNode===colonnes.parentNode?coffre:colonnes;
    if(!bloc){
      bloc=document.createElement('div');
      bloc.id='soreal-idle-inventory-auto-v1';
      bloc.className='soreal-idle-section-v8';
      bloc.setAttribute('data-morph-garder','1');
    }
    if(bloc.parentNode!==repere.parentNode||bloc.previousSibling!==repere){
      repere.parentNode.insertBefore(bloc,repere.nextSibling);
    }
    if(bloc.contains(document.activeElement)&&document.activeElement.tagName==='SELECT')return;
    var contenu=panneau(dernierEtat);
    if(bloc.getAttribute('data-sig')!==contenu){
      bloc.innerHTML=contenu;
      bloc.setAttribute('data-sig',contenu);
    }
  }

  /*
   * Aucun saut à l'arrivée sur la page ni à l'ouverture du Coffre (Norman, 2026-10-26 : « quand on arrive sur la page Aventure et qu'on ouvre le Coffre, il y a un souci avec le cadre, seulement quand on vient d'un autre menu » ; « un mini saut
   * quand on va dessus »). La bande des minuteurs (au-dessus du sac) et le bloc des options (sous le Coffre) sont AJOUTÉS à la page : un redessin les retirait, et ils ne revenaient qu'une fraction de seconde plus tard, quand l'état arrivait
   * (getState est asynchrone) : le contenu dessous montait de ~32 px puis redescendait (Chrome : défilement -32 px, puis +32 px). Règle n°4 d'AGENTS.md : on les remet DANS LA MÊME TÂCHE que le redessin, avec le dernier état connu ; l'état frais suit.
   */
  function rendreSansAttendre(){
    if(!dernierEtat)return;
    try{rendre();}catch(_e){}
  }
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(rendreSansAttendre);

  function rafraichir(){
    rendreSansAttendre();
    var rt=window.__SOREAL_IDLE_RUNTIME_V1__;
    if(!rt||typeof rt.getState!=='function')return;
    rt.getState().then(function(j){if(j){dernierEtat=j;try{reconcilierFiltre_();}catch(_e){}rendre();}}).catch(function(){});
  }

  /* ---------- raccourcis clavier + clic (AZERTY : Q / D / A / Z / E) ---------- */
  function cibleClic(ev){
    if(!document.getElementById('soreal-idle-v138-bag-section'))return null;
    var el=ev.target&&ev.target.closest?ev.target.closest('[data-item-id],[data-occupant-id],[data-idle-cube-drop-v180]'):null;
    if(!el||!el.closest('.soreal-idle-v151-inventory-columns'))return null;
    if(el.hasAttribute('data-idle-cube-drop-v180'))return {cube:true};
    return {id:el.getAttribute('data-item-id')||el.getAttribute('data-occupant-id')};
  }

  function executer(cle,cible){
    var op=TOUCHES[cle];
    if(!op||!cible)return false;
    if(cible.cube){
      if(op!=='boost')return false;
      action('boostAll',{targetId:'cube'});
      return true;
    }
    var a=aventure(dernierEtat);
    var objet=a&&Array.isArray(a.inventory)?a.inventory.find(function(o){return String(o.id)===String(cible.id);}):null;
    if(!objet)return false;
    if(op==='merge'){action('mergeAll',{itemId:objet.id});return true;}
    if(op==='boost'){if(objet.kind==='boost')return false;action('boostAll',{targetId:objet.id});return true;}
    if(objet.kind!=='boost')return false;
    action('transformBoost',{itemId:objet.id,type:op});
    return true;
  }

  function surPointeur(ev){
    var cle=toucheTenue||modeClic;
    if(!cle)return;
    var cible=cibleClic(ev);
    if(!cible)return;
    if(executer(cle,cible)){
      ev.preventDefault();ev.stopImmediatePropagation();
      avalerClicJusqua=Date.now()+600;
    }
  }
  function surClic(ev){
    if(Date.now()<avalerClicJusqua&&cibleClic(ev)){ev.preventDefault();ev.stopImmediatePropagation();}
  }
  function champSaisie(el){return el&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'||el.isContentEditable);}

  document.addEventListener('keydown',function(ev){
    var k=String(ev.code||'');
    if(k==='KeyQ'&&!ev.ctrlKey&&!ev.altKey)noterClavier(ev.key);
    if(TOUCHES[k]&&!champSaisie(ev.target)&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey)toucheTenue=k;
  },true);
  document.addEventListener('keyup',function(ev){if(String(ev.code||'')===toucheTenue)toucheTenue='';},true);
  window.addEventListener('blur',function(){toucheTenue='';});
  document.addEventListener('pointerdown',surPointeur,true);
  document.addEventListener('click',surClic,true);

  function brancher(){
    var rt=window.__SOREAL_IDLE_RUNTIME_V1__;
    if(!rt||typeof rt.onRender!=='function'){setTimeout(brancher,200);return;}
    rt.onRender(rafraichir);
  }
  brancher();

  window.__SOREAL_IDLE_INVENTORY_AUTO_V1__={transfoCochees:transfoCochees_,barre:barreAuto,reconcilierFiltre:reconcilierFiltre_,etat:function(j){dernierEtat=j;},filtreCompte:lireFiltre_,panneau:panneau,rendre:rendre,prevoirBoosts:prevoirBoosts_,expliquerAucunBoost:expliquerAucunBoost_};
})();
