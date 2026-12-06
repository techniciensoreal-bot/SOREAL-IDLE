/*
 * Menu Titans (Norman, 2026-10-02) : « Où apparaît le titan quand on l'affronte ? Il n'y a pas de timer. On doit voir son image, sa barre de vie…
 * Là c'est un bête menu avec activer et affronter. C'est pas du tout comme ça dans le jeu de base. »
 *
 * Le menu liste les titans déjà débloqués (anti-spoil : jamais un titan encore verrouillé) avec leur image, leur état (prêt ou compte à rebours de
 * réapparition), leurs statistiques de combat du wiki (PV, Power, Toughness, régénération, cadence) et leurs capacités. « Affronter » fait apparaître
 * le titan comme ennemi (voir startTitanFight, idle-adventure-v47.js) ; depuis le 2026-10-13 le combat se livre dans un ÉCRAN DÉDIÉ (titans-combat-ecran-v1.js) sans quitter la page Titans,
 * avec sa barre de vie, ses attaques manuelles et le mode Idle.
 *
 *   window.__SOREAL_IDLE_TITANS_V1__ = { page(j), traduire(code) }
 */
(function(){
'use strict';

var MESSAGES_ERREUR={
  TITAN_VERROUILLE:'Ce titan n’est pas encore accessible.',
  TITAN_EN_REAPPARITION:'Ce titan n’est pas encore réapparu : attends la fin du compte à rebours.',
  TITAN_CACHE:'Ce titan se cache : trouve-le d’abord.',
  DIFFICULTE_EVIL_REQUISE:'Ce titan n’apparaît qu’en difficulté Evil ou supérieure.',
  DIFFICULTE_SADISTIC_REQUISE:'Ce titan n’apparaît qu’en difficulté Sadistic.',
  PROTECTION_TITAN_REQUISE:'Il te manque une protection pour affronter ce titan.',
  PROGRESSION_TITAN_REQUISE:'Il te manque une étape de progression pour affronter ce titan.',
  COMBAT_TITAN_TROP_COURT:'Le combat ne peut pas déjà être terminé.',
  TITAN_SANS_STATS:'Les statistiques de ce titan ne sont pas disponibles.',
  PUISSANCE_INSUFFISANTE:'Montez vos stats avant de penser pouvoir affronter ce Titan.',
  AUCUN_COMBAT_ACTIF:'Aucun combat n’est en cours.'
};
var LIBELLES_PALIERS={easy:'Easy',normal:'Normal',hard:'Hard',brutal:'Brutal'};
var registre={};

function hote(){return window.__SOREAL_IDLE_META_HOST_V130__||{};}
function h(x){var f=hote().idleHtml_;return typeof f==='function'?f(x):String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ent(x){var f=hote().idleEntier_;return typeof f==='function'?f(x):Math.floor(Number(x)||0);}
function gn(x,d){var f=hote().formatGrandNombreIdleV70_;return typeof f==='function'?f(x,d):String(x);}
function traduire(message){var m=String(message==null?'':message);return MESSAGES_ERREUR[m]||m;}

function duree(ms){
  var s=Math.max(0,Math.ceil(ms/1000));
  var hh=Math.floor(s/3600),mm=Math.floor((s%3600)/60),ss=s%60;
  var p=function(n){return (n<10?'0':'')+n;};
  return hh>0?hh+':'+p(mm)+':'+p(ss):mm+':'+p(ss);
}

/* Clé de la variante de stats affichée : forme courante (Walderp), palier choisi (titans à difficultés) ou unique. */
function cleVariante(t,palier){
  var kills=ent(t.state&&t.state.kills);
  if(Array.isArray(t.forms)&&t.forms.length)return String(Math.min(kills,t.forms.length-1));
  if(t.difficulties&&typeof t.difficulties==='object')return palier&&t.difficulties[palier]?palier:Object.keys(t.difficulties)[0];
  return '';
}
function variante(t,palier){
  var c=t.combat||{};
  return c[cleVariante(t,palier)]||c['']||null;
}
function formeIndex(t){
  return Array.isArray(t.forms)&&t.forms.length?Math.min(ent(t.state&&t.state.kills),t.forms.length-1):-1;
}
function urlImage(t,palier){
  var p='id='+encodeURIComponent(String(t.id));
  var f=formeIndex(t);
  if(f>=0)p+='&form='+f;
  else if(palier)p+='&tier='+encodeURIComponent(palier);
  return '/api/idle/media/titan?'+p;
}

function prochainRetour(t){
  var n=t.state&&t.state.nextAt;
  var v=Number(n);
  return Number.isFinite(v)&&v>0?v:0;
}
function cache(t){return Boolean(t.state&&t.state.hiddenPanel);}

function ligneStat(icone,libelle,cle,valeur){
  return '<div class="ttn-stat"><span class="ttn-stat-i">'+icone+'</span><b data-ttn-stat="'+cle+'">'+valeur+'</b><span class="ttn-stat-l">'+libelle+'</span></div>';
}
function htmlStats(v){
  if(!v)return '<div class="ttn-note">Statistiques indisponibles.</div>';
  return ligneStat('❤️','PV','hp',gn(v.hp,2))+
    ligneStat('⚔️','Puissance','power',gn(v.power,2))+
    ligneStat('🛡️','Endurance','toughness',gn(v.toughness,2))+
    ligneStat('💚','Régénération par seconde','regen',gn(v.regen,2))+
    ligneStat('⏱️','Une attaque toutes les','attackRate',String(v.attackRate).replace('.',',')+' s');
}
/* Stats d'aventure du joueur (celles que le serveur compare au titan : Power et Toughness), ou null si l'état n'est pas encore chargé. */
function statsJoueur(){
  try{
    var etat=typeof window.__SOREAL_IDLE_LIRE_ETAT_V1__==='function'?window.__SOREAL_IDLE_LIRE_ETAT_V1__():null;
    var st=etat&&etat.systemes&&etat.systemes.adventure&&etat.systemes.adventure.stats;
    if(!st)return null;
    var p=Number(st.power),to=Number(st.toughness),rg=Number(st.regen);
    /* Régénération et drapeaux du compte : l'Auto-kill du moteur les exige aussi (audit 2026-11-30, TIT-01). */
    return {power:Number.isFinite(p)?p:0,toughness:Number.isFinite(to)?to:0,regen:Number.isFinite(rg)?rg:0,flags:etat.systemes.adventure.unlockFlags||{}};
  }catch(e){return null;}
}
/* Un chiffre actuel : vert s'il atteint la stat conseillée, rouge sinon. */
function chiffreActuel(actuel,requis){
  return '<span class="ttn-ok-'+(actuel>=requis?'oui':'non')+'">'+gn(actuel,2)+'</span>';
}
/* Une ligne (Puissance ou Endurance) : ce que le titan demande, ce que tu as, et une jauge qui se remplit jusqu'à la stat conseillée. */
function ligneComparaison(icone,nom,requis,actuel){
  var ok=actuel!=null&&actuel>=requis;
  var pct=actuel==null?0:(requis>0?Math.max(0,Math.min(100,actuel/requis*100)):100);
  return '<div class="ttn-ligne"><span class="ttn-cat">'+icone+' '+nom+'</span>'+
    '<span class="ttn-reco-g">'+gn(requis,2)+'</span>'+
    '<span class="ttn-reco-d">'+(actuel==null?'—':chiffreActuel(actuel,requis))+'</span>'+
    '<div class="ttn-jauge '+(actuel==null?'':ok?'oui':'non')+'"><i style="width:'+pct.toFixed(1)+'%"></i></div></div>';
}
function seuilsRecommandes(t,palier){
  var s=null;
  if(Array.isArray(t.forms)&&t.forms.length)s=t.forms[formeIndex(t)];
  else if(t.difficulties&&typeof t.difficulties==='object')s=t.difficulties[palier]||t.difficulties[Object.keys(t.difficulties)[0]];
  else s=t;
  if(!s)return '';
  /*
   * Comparaison très visible (Norman, 2026-10-04 puis 2026-10-07 : « les stats conseillées et actuelles doivent être plus visibles ») : pour chacun des trois modes (Manuel, Idle, Auto-kill),
   * la Puissance et l'Endurance conseillées à gauche, les tiennes à droite (vert si tu atteins la stat, rouge sinon), une jauge de progression et un verdict clair.
   */
  var moi=statsJoueur();
  var blocs=[];
  function ajouter(nom,p,tt){
    if(p==null||tt==null)return;
    if(!(Number(p)>0||Number(tt)>0))return;   /* aucun seuil dans le jeu pour ce mode (ex. SKELETON GUARDIAN) : jamais « 0 Puissance / 0 Endurance » */
    var okP=moi&&moi.power>=p,okT=moi&&moi.toughness>=tt;
    var verdict='';
    /* Norman (2026-12-06) : « le jeu me dit que j'ai assez de stats pour battre UUG en Idle mais il me tue en quelques secondes ». Les stats Idle et Auto-kill d'UUG supposent l'Anneau d'Apathie au niveau 100 (drapeau du titan) : sans lui, UUG devient invincible dès sa première attaque et sa puissance double à chaque coup (titans-comportements-v1.js, lu dans le jeu). La carte ne dit donc plus « Prêt » tant que l'anneau n'est pas au maximum. */
    var anneauManque=Boolean(t.flag&&moi&&!moi.flags[t.flag]&&nom!=='Manuel');
    if(!moi)verdict='<span class="ttn-verdict">Tes stats se chargent…</span>';
    else if(okP&&okT&&anneauManque){okP=false;verdict='<span class="ttn-verdict non">⚠️ Stats atteintes, mais sans l’Anneau d’Apathie au niveau 100, ce Titan devient invincible et sa puissance double à chaque coup</span>';}
    else if(okP&&okT)verdict='<span class="ttn-verdict oui">✅ Prêt</span>';
    else{
      var manque=[];
      if(!okP)manque.push('⚔️ '+gn(p-moi.power,2));
      if(!okT)manque.push('🛡️ '+gn(tt-moi.toughness,2));
      verdict='<span class="ttn-verdict non">❌ Pas encore : il te manque '+manque.join(' et ')+'</span>';
    }
    blocs.push('<div class="ttn-mode '+(!moi?'':okP&&okT?'oui':'non')+'"><div class="ttn-mode-haut"><b class="ttn-mode-nom">'+h(nom)+'</b>'+verdict+'</div>'+
      ligneComparaison('⚔️','Puissance',p,moi?moi.power:null)+
      ligneComparaison('🛡️','Endurance',tt,moi?moi.toughness:null)+'</div>');
  }
  ajouter('Manuel',s.p,s.t);
  ajouter('Idle',s.idleP,s.idleT);
  ajouter('Auto-kill',s.autoKillP,s.autoKillT);
  if(!blocs.length)return '';
  return '<div class="ttn-reco"><div class="ttn-comp-titre">⚖️ Es-tu assez costaud ?</div>'+
    '<div class="ttn-comp-aide">À gauche : ce que ce Titan te demande. À droite : ce que tu as vraiment. Vert : tu passes. Rouge : va t’entraîner, il ne fera pas de cadeau.</div>'+
    '<div class="ttn-tete"><b class="ttn-reco-g">Stats conseillées</b><b class="ttn-reco-d">Stats actuelles</b></div>'+blocs.join('')+'</div>';
}

/*
 * Ce que fait la case « Auto-kill » (Norman, 2026-10-11 : « l'auto kill est coché pour GRB mais il ne meurt pas, le bouton est grisé ») : le Titan n'est vaincu qu'à sa RÉAPPARITION (le délai passe d'abord) et seulement
 * si tes stats atteignent celles de l'Auto-kill ; la carte le dit en clair au lieu de laisser croire à un bug.
 */
/* Walderp : victoires exigées avant l'Auto-kill (formes 1 à 4, puis le nombre de kills voulu sur la forme finale ; même règle que le moteur, titanFormesKillsAutoKillV1). */
function killsFormesAutoKill(t){var f=t.forms[t.forms.length-1];return t.forms.length-1+Math.max(1,ent(f&&f.autoKillKills));}
function seuilAutoKill(t){
  var kills=ent(t.state&&t.state.kills);
  if(Array.isArray(t.forms)&&t.forms.length)return kills>=killsFormesAutoKill(t)?t.forms[t.forms.length-1]:null;
  if(t.difficulties&&typeof t.difficulties==='object'){
    var cles=Object.keys(t.difficulties),meilleur=null;
    cles.forEach(function(k){var e=t.difficulties[k];if(e&&Number(e.autoKillP)>0&&(!meilleur||Number(e.autoKillP)<Number(meilleur.autoKillP)))meilleur=e;});
    return meilleur;
  }
  return Number(t.autoKillP)>0?t:null;
}
function ligneAutoKill(t,enAttente,retour,maintenant){
  if(!(t.state&&t.state.autoKill===true))return '';
  if(seTueTout(t)){
    return '<div class="ttn-auto-etat oui">🤖 Auto-kill actif : '+(enAttente?'il sera vaincu tout seul à sa réapparition, dans <b data-ttn-cd="'+retour+'">'+duree(retour-maintenant)+'</b>':'il sera vaincu tout seul à la prochaine mise à jour')+'</div>';
  }
  var sa=seuilAutoKill(t),moi=statsJoueur();
  if(drapeauManque(t))return '<div class="ttn-auto-etat non">🤖 Auto-kill coché, pas encore applicable à ce Titan.</div>';
  if(!sa||!moi)return '<div class="ttn-auto-etat non">🤖 Auto-kill coché, pas encore applicable à ce Titan.</div>';
  var manque=[];
  if(moi.power<Number(sa.autoKillP))manque.push('⚔️ '+gn(Number(sa.autoKillP)-moi.power,2));
  if(moi.toughness<Number(sa.autoKillT))manque.push('🛡️ '+gn(Number(sa.autoKillT)-moi.toughness,2));
  if(moi.regen<Number(sa.autoKillR||0))manque.push('💚 '+gn(Number(sa.autoKillR)-moi.regen,2));
  return '<div class="ttn-auto-etat non">🤖 Auto-kill coché, mais il te manque '+(manque.join(' et ')||'des stats')+' pour que ça s’applique.</div>';
}

/*
 * Image masquée tant qu'on n'a pas combattu ce titan (Norman, 2026-10-13) : « dans le menu Titans, les images des titans sont remplacées par un ? tant qu'on n'a pas effectué un premier combat contre lui ».
 * Un titan est « vu » dès qu'on l'a vaincu au moins une fois OU qu'un combat a été lancé contre lui (mémorisé dans ce navigateur, par joueur) : la défaite d'un premier combat révèle aussi son image.
 * Tant qu'il est inconnu, aucune image n'est même demandée au serveur (pas de fuite par le réseau).
 */
function cleVu(id){var nom='';try{nom=typeof window.__nomJoueurIdleV1__==='function'?String(window.__nomJoueurIdleV1__()||''):'';}catch(_e){}return 'soreal_idle_titan_vu_v1:'+nom+':'+String(id);}
function titanVu(t){
  if(ent(t.state&&t.state.kills)>0)return true;
  try{return localStorage.getItem(cleVu(t.id))==='1';}catch(_e){return false;}
}
function marquerVu(id){try{localStorage.setItem(cleVu(id),'1');}catch(_e){}}

/* Difficulté choisie par titan (audit 2026-10-13) : un redessin ne remet plus le sélecteur sur la première difficulté (le joueur pouvait lancer une autre difficulté que celle affichée). */
/* Réglage lié au compte (règle n°6, audit 2026-11-30 TIT-06) : la difficulté choisie par titan survit au rechargement et suit le joueur d'un appareil à l'autre. */
var CLE_PALIER='soreal_idle_titan_palier_v1';
function lirePaliers(){try{var o=JSON.parse(localStorage.getItem(CLE_PALIER)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}catch(_e){return {};}}
var choixPalier=lirePaliers();
var signatureRendue={};
/* Ce qui change quand un titan est vaincu : nombre de victoires et heure de retour. */
function infobulles(){return window.__SOREAL_IDLE_INFOBULLES_AVENTURE_V1__||null;}
/* Chances de butin du titan (modules/infobulles-aventure-v1.js) : une valeur qui change (facteur de butin, version ouverte) redessine la carte. */
function signature(t){var e=t&&t.state||{};var ib=infobulles();return ent(e.kills)+"|"+prochainRetour(t)+"|"+(e.hiddenPanel?1:0)+"|"+(ib?ib.titanSignature(String(t&&t.id)):'');}
function carte(t){
  var id=String(t.id);
  var palier=t.difficulties&&typeof t.difficulties==='object'?Object.keys(t.difficulties)[0]:'';
  if(palier&&choixPalier[id]&&Object.prototype.hasOwnProperty.call(t.difficulties,choixPalier[id]))palier=choixPalier[id];
  var v=variante(t,palier);
  registre[id]=t;
  signatureRendue[id]=signature(t);
  var kills=ent(t.state&&t.state.kills);
  var retour=prochainRetour(t);
  var maintenant=(typeof window.__SOREAL_IDLE_HEURE_V1__==='function'?window.__SOREAL_IDLE_HEURE_V1__():Date.now());
  var enAttente=!cache(t)&&retour>maintenant;
  var pret=!cache(t)&&!enAttente;
  var statut=cache(t)
    ?'<span class="ttn-etat cache">👻 Caché quelque part…</span>'
    :enAttente
      ?'<span class="ttn-etat attente">⏳ Réapparition dans <b data-ttn-cd="'+retour+'">'+duree(retour-maintenant)+'</b></span>'
      :'<span class="ttn-etat pret">✅ Prêt à être affronté</span>';
  var selecteur=t.difficulties&&typeof t.difficulties==='object'
    ?'<label class="ttn-palier">Difficulté <select id="ttnPalier_'+h(id)+'" onchange="window.__changerPalierTitanV1__(\''+h(id)+'\',this.value)">'+
        Object.keys(t.difficulties).map(function(k){return '<option value="'+h(k)+'"'+(k===palier?' selected':'')+'>'+h(LIBELLES_PALIERS[k]||k)+'</option>';}).join('')+
      '</select></label>'
    :'';
  var forme=formeIndex(t);
  var nom=String(t.nomComplet||t.name||id);
  var capacites=Array.isArray(t.capacites)&&t.capacites.length
    ?'<details class="ttn-details"><summary>📜 Capacités</summary><ul>'+t.capacites.map(function(c){return '<li>'+h(c)+'</li>';}).join('')+
      '</ul><div class="ttn-note">'+h((window.SorealTitanComportementsV1&&window.SorealTitanComportementsV1.note(id))||'Les capacités spéciales sont décrites ici mais pas encore simulées : le combat utilise les statistiques de base du titan.')+'</div></details>'
    :'';
  return '<article class="ttn-carte '+(pret?'pret':cache(t)?'cache':'attente')+'" data-ttn-id="'+h(id)+'">'+
    '<div class="ttn-haut">'+
      (titanVu(t)
        ?'<div class="ttn-portrait"><img id="ttnImg_'+h(id)+'" src="'+h(urlImage(t,palier))+'" alt="'+h(nom)+'" loading="lazy" '+
          'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><span class="ttn-emoji" style="display:none">👹</span></div>'
        :'<div class="ttn-portrait ttn-inconnu" title="Tu ne l’as encore jamais affronté"><span class="ttn-point">?</span></div>')+
      '<div class="ttn-id">'+
        '<h3 class="ttn-nom">'+h(nom)+(forme>=0?' <small>(forme '+(forme+1)+')</small>':'')+'</h3>'+
        '<div class="ttn-sous">💀 '+kills+' victoire'+(kills>1?'s':'')+'</div>'+
        statut+ligneAutoKill(t,enAttente,retour,maintenant)+
      '</div>'+
    '</div>'+
    '<div class="ttn-actions">'+selecteur+
      '<label class="ttn-auto" title="'+(autoKillCochable(t)?'Le titan est vaincu tout seul, en ligne comme hors ligne, dès que tu as les stats Auto-kill.':'Monte tes stats pour pouvoir activer l’Auto-kill de ce Titan.')+'"><input type="checkbox" id="ttnAuto_'+h(id)+'" '+(t.state&&t.state.autoKill===true?'checked ':'')+(autoKillCochable(t)?'':'disabled ')+'onchange="window.__autoKillTitanV1__(\''+h(id)+'\',this.checked)"> 🤖 Auto-kill</label>'+
      '<button type="button" class="soreal-idle-expand-button-v25 ttn-bouton" id="ttnBtn_'+h(id)+'" '+(pret?'':'disabled ')+'onclick="window.__affronterTitanV1__(\''+h(id)+'\')">⚔️ Affronter</button>'+
    '</div>'+
    '<div class="ttn-sous-titre">Ses statistiques</div><div class="ttn-stats" id="ttnStats_'+h(id)+'">'+htmlStats(v)+'</div>'+
    '<div id="ttnReco_'+h(id)+'">'+seuilsRecommandes(t,palier)+'</div>'+
    (infobulles()?infobulles().titanHtml(id):'')+
    capacites+
  '</article>';
}

/*
 * Cartes à collectionner (Norman, 2026-10-16 : « des espèces de cartes trop stylées, avec l'image ou le ? si on ne l'a pas encore affronté ; au clic, un bouton pour l'affronter, avec les infos déjà
 * présentes, l'auto kill etc »). Chaque titan = une TUILE (portrait, nom, victoires, état, pastille Auto-kill) ; un clic déplie en dessous le détail (la carte complète ci-dessus : statistiques, comparaison
 * des stats, capacités, difficulté, case Auto-kill et bouton Affronter). Un seul titan déplié à la fois ; l'état déplié vit ici (ouvert) pour survivre au redessin périodique de la page.
 * Rien de caché n'est ajouté : l'image n'est même pas demandée au serveur tant que le titan est « ? ».
 */
var ouvert='';
function tuile(t){
  var id=String(t.id);
  var palier=t.difficulties&&typeof t.difficulties==='object'?Object.keys(t.difficulties)[0]:'';
  if(palier&&choixPalier[id]&&Object.prototype.hasOwnProperty.call(t.difficulties,choixPalier[id]))palier=choixPalier[id];
  var nom=String(t.nomComplet||t.name||id);
  var kills=ent(t.state&&t.state.kills);
  var retour=prochainRetour(t);
  var maintenant=(typeof window.__SOREAL_IDLE_HEURE_V1__==='function'?window.__SOREAL_IDLE_HEURE_V1__():Date.now());
  var enAttente=!cache(t)&&retour>maintenant;
  var etat=cache(t)?'cache':enAttente?'attente':'pret';
  var libelle=etat==='cache'?'👻 Caché':etat==='attente'?'⏳ <b data-ttn-cd="'+retour+'">'+duree(retour-maintenant)+'</b>':'✅ Dispo';
  var art=titanVu(t)
    ?'<img src="'+h(urlImage(t,palier))+'" alt="'+h(nom)+'" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><span class="ttn-emoji" style="display:none">👹</span>'
    :'<span class="ttn-point">?</span>';
  var auto=t.state&&t.state.autoKill===true
    ?'<span class="ttn-tuile-auto'+(seTueTout(t)?' actif':'')+'" title="Auto-kill coché">🤖</span>'
    :'';
  return '<button type="button" class="ttn-tuile '+etat+(titanVu(t)?'':' ttn-inconnu')+'" data-ttn-tuile="'+h(id)+'" aria-expanded="'+(ouvert===id?'true':'false')+'" onclick="window.__ouvrirTitanV1__(\''+h(id)+'\')">'+
    '<span class="ttn-tuile-art">'+art+auto+'</span>'+
    '<span class="ttn-tuile-nom">'+h(nom)+'</span>'+
    '<span class="ttn-tuile-pied"><span class="ttn-tuile-kills">💀 '+kills+'</span><span class="ttn-tuile-etat '+etat+'">'+libelle+'</span></span>'+
  '</button>';
}
function bloc(t){
  var id=String(t.id);
  return '<div class="ttn-bloc'+(ouvert===id?' ouvert':'')+'" data-ttn-bloc="'+h(id)+'">'+tuile(t)+
    '<div class="ttn-detail">'+carte(t)+'<button type="button" class="ttn-fermer" onclick="window.__ouvrirTitanV1__(\'\')">▲ Replier</button></div></div>';
}
function grille(titans){
  /* un titan déplié qui n'existe plus (ou verrouillé) ne laisse pas de trou */
  if(ouvert&&!titans.some(function(t){return String(t.id)===ouvert;}))ouvert='';
  return '<div class="ttn-grille">'+titans.map(bloc).join('')+'</div>';
}
window.__ouvrirTitanV1__=function(id){
  id=String(id||'');
  ouvert=(ouvert===id)?'':id;
  document.querySelectorAll('[data-ttn-bloc]').forEach(function(b){
    var on=b.getAttribute('data-ttn-bloc')===ouvert;
    b.classList.toggle('ouvert',on);
    var tu=b.querySelector('.ttn-tuile');
    if(tu)tu.setAttribute('aria-expanded',on?'true':'false');
  });
  if(ouvert){
    var cible=document.querySelector('[data-ttn-bloc="'+ouvert.replace(/"/g,'')+'"] .ttn-detail');
    try{if(cible&&cible.scrollIntoView)cible.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(_e){}
  }
};

function css(){
  /* popup avant le combat (voir demanderPlace_) : ajouté au style existant plus bas */
  if(document.getElementById('sorealIdleTitansStyleV1'))return;
  var st=document.createElement('style');
  st.id='sorealIdleTitansStyleV1';
  st.textContent=
    '.ttn-grille{display:grid;grid-auto-flow:dense;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:16px}'+
    '.ttn-carte{position:relative;border:2px solid var(--th-line,rgba(255,122,26,.5));border-radius:16px;padding:12px;color:var(--th-ink,#ffe7d6);overflow:hidden;'+
      'background:linear-gradient(170deg,var(--th-bg,#2a1814),var(--th-bg2,#130a09));box-shadow:0 0 0 3px rgba(0,0,0,.4),0 14px 26px -16px var(--th-glow,rgba(255,122,26,.5))}'+
    '.ttn-carte.attente{filter:saturate(.8)}'+
    '.ttn-haut{display:flex;gap:12px;align-items:center}'+
    '.ttn-portrait{flex:0 0 112px;height:112px;border-radius:14px;overflow:hidden;border:2px solid var(--th-a,#ff7a1a);background:#0d0605;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px -4px var(--th-glow,rgba(255,122,26,.6))}'+
    '.ttn-portrait img{width:100%;height:100%;object-fit:contain;display:block}'+
    '.ttn-inconnu{background:radial-gradient(circle at 50% 40%,#2b1410,#0d0605 70%)}'+
    '.ttn-point{font-family:Georgia,"Palatino Linotype",serif;font-weight:900;font-size:72px;line-height:1;color:var(--th-c,#ffd166);text-shadow:0 3px 0 #000,0 0 18px var(--th-glow,rgba(255,122,26,.7))}'+
    '.ttn-emoji{font-size:56px;align-items:center;justify-content:center;width:100%;height:100%}'+
    '.ttn-id{min-width:0;flex:1}'+
    '.ttn-nom{margin:0;font-family:Georgia,"Palatino Linotype",serif;font-size:19px;letter-spacing:.03em;color:var(--th-c,#ffd166);text-shadow:0 0 14px var(--th-glow,rgba(255,122,26,.5))}'+
    '.ttn-nom small{font-size:12px;opacity:.8}'+
    '.ttn-sous{font-size:13px;color:var(--th-dim,#c79a85);margin-top:2px}'+
    '.ttn-etat{display:inline-block;margin-top:6px;padding:4px 11px;border-radius:999px;font-size:13px;font-weight:800;border:1px solid currentColor;background:rgba(0,0,0,.35)}'+
    '.ttn-etat.pret{color:#34d399}.ttn-etat.attente{color:#fbbf24}.ttn-etat.cache{color:#a78bfa}'+
    '.ttn-etat b{font-variant-numeric:tabular-nums;color:#fff}'+
    '.ttn-sous-titre{margin-top:14px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;font-size:12px;color:var(--th-dim,#c79a85)}'+
    '.ttn-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin-top:6px}'+
    '.ttn-stat{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:9px 6px;border-radius:12px;background:rgba(0,0,0,.34);border:1px solid var(--th-line,rgba(255,255,255,.14))}'+
    '.ttn-stat-i{font-size:20px}'+
    '.ttn-stat b{font-size:21px;line-height:1.1;color:#fff;font-variant-numeric:tabular-nums}'+
    '.ttn-stat-l{font-size:12px;color:var(--th-dim,#c79a85);line-height:1.2}'+
    '.ttn-reco{margin-top:16px;padding:12px 13px;border-radius:14px;background:rgba(0,0,0,.4);border:2px solid var(--th-line,rgba(255,122,26,.45))}'+
    '.ttn-comp-titre{font-size:19px;font-weight:900;color:var(--th-c,#ffd166)}'+
    '.ttn-comp-aide{margin:3px 0 10px;font-size:13px;line-height:1.4;color:var(--th-dim,#c79a85)}'+
    '.ttn-tete{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;margin-bottom:6px;font-size:12px;letter-spacing:.1em;text-transform:uppercase}'+
    '.ttn-tete b:last-child{text-align:right}'+
    '.ttn-reco b{color:var(--th-ink,#ffe7d6)}'+
    '.ttn-popup-carte{text-align:center;border:3px solid #000!important;background:radial-gradient(ellipse at 50% 0,#5a1410,#1c0608 70%)!important;box-shadow:0 0 0 3px rgba(255,120,40,.5),0 0 40px rgba(255,70,20,.5),6px 6px 0 #000!important;color:#ffe9dd}'+
    '.ttn-popup-sac{font-size:54px;line-height:1;filter:drop-shadow(0 4px 0 #000) drop-shadow(0 0 16px rgba(255,120,40,.7));animation:ttnPopupSac 1.6s ease-in-out infinite alternate}'+
    '.ttn-popup-titre{margin:8px 0 6px;font-family:var(--f-titre,"Bangers",cursive);font-size:32px;letter-spacing:.1em;text-transform:uppercase;color:#ffd9b0;-webkit-text-stroke:1px #000;text-shadow:0 3px 0 #000,0 0 16px rgba(255,80,20,.8)}'+
    '.ttn-popup-texte{padding:0 14px 12px;font-size:16px;line-height:1.4;font-weight:800}'+
    '.ttn-popup-texte b{color:#ffcf6a}'+
    '.ttn-popup-texte small{display:block;margin-top:6px;font-size:13px;opacity:.85}'+
    '.ttn-popup-manque{padding:0 14px 12px;font-size:15px;font-weight:900;color:#ff9a9a}'+
    '.ttn-popup-manque b{color:#ffe08a}'+
    '.ttn-popup-carte .soreal-idle-modal-actions-v63{display:flex;justify-content:center}.ttn-popup-carte .soreal-idle-modal-actions-v63 button:only-child{min-width:60%}'+
    '@keyframes ttnPopupSac{from{transform:rotate(-4deg) scale(1)}to{transform:rotate(4deg) scale(1.06)}}'+
    '@media (prefers-reduced-motion:reduce){.ttn-popup-sac{animation:none}}'+
    '.ttn-mode{margin-top:8px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-left-width:6px}'+
    '.ttn-mode.oui{border-left-color:#34d399}.ttn-mode.non{border-left-color:#f87171}'+
    '.ttn-mode-haut{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 10px;margin-bottom:6px}'+
    '.ttn-mode-nom{font-size:17px;text-transform:uppercase;letter-spacing:.08em}'+
    '.ttn-verdict{font-size:13px;font-weight:800;color:var(--th-dim,#c79a85)}.ttn-verdict.oui{color:#34d399}.ttn-verdict.non{color:#fca5a5}'+
    '.ttn-ligne{display:grid;grid-template-columns:minmax(86px,auto) minmax(0,1fr) minmax(0,1fr);column-gap:10px;align-items:baseline;margin-top:5px}'+
    '.ttn-cat{font-size:13px;color:var(--th-dim,#c79a85)}'+
    '.ttn-reco-g{font-size:19px;font-weight:800;font-variant-numeric:tabular-nums}'+
    '.ttn-reco-d{font-size:19px;font-weight:900;text-align:right;font-variant-numeric:tabular-nums}'+
    '.ttn-tete .ttn-reco-g,.ttn-tete .ttn-reco-d{font-size:12px;font-weight:900}'+
    '.ttn-jauge{grid-column:1/-1;height:8px;margin-top:3px;border-radius:999px;background:rgba(0,0,0,.55);overflow:hidden;border:1px solid rgba(255,255,255,.16)}'+
    '.ttn-jauge i{display:block;height:100%;border-radius:999px;background:#6b7280}'+
    '.ttn-jauge.oui i{background:linear-gradient(90deg,#059669,#34d399)}.ttn-jauge.non i{background:linear-gradient(90deg,#b91c1c,#f87171)}'+
    '.ttn-ok-oui{color:#34d399;font-weight:900}.ttn-ok-non{color:#f87171;font-weight:900}'+
    '.ttn-butin{display:grid;gap:4px;margin-top:6px}.ttn-butin-ligne{display:flex;justify-content:space-between;gap:10px;font-size:13px}.ttn-butin-ligne b{font-variant-numeric:tabular-nums}.ttn-butin-plafond{color:#34d399}'+
    '.ttn-details{margin-top:9px;font-size:13px}'+
    '.ttn-details summary{cursor:pointer;font-weight:800}'+
    '.ttn-details ul{margin:7px 0 0;padding-left:18px;line-height:1.5}'+
    '.ttn-auto-etat{margin-top:7px;font-size:14px;font-weight:800;line-height:1.35;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid currentColor}.ttn-auto-etat.oui{color:#34d399}.ttn-auto-etat.non{color:#fbbf24}.ttn-auto-etat b{color:#fff;font-variant-numeric:tabular-nums}'+
    '.ttn-note{margin-top:7px;font-size:12px;opacity:.7;font-style:italic}'+
    '.ttn-actions{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:12px}'+
    '.ttn-auto{font-size:14px;font-weight:800;display:flex;align-items:center;gap:7px;cursor:pointer}.ttn-auto input{width:20px;height:20px;accent-color:var(--th-a,#ff7a1a)}'+
    '.ttn-palier{font-size:13px;display:flex;align-items:center;gap:7px}'+
    '.ttn-palier select{padding:5px 8px;border-radius:8px}'+
    '.ttn-bouton[disabled]{opacity:.45;cursor:not-allowed}'+
    '.ttn-bloc{display:contents}'+
    '.ttn-detail{display:none;grid-column:1/-1}.ttn-bloc.ouvert .ttn-detail{display:block}'+
    '.ttn-fermer{display:block;margin:8px auto 0;padding:6px 18px;border-radius:999px;border:1px solid var(--th-line,rgba(255,122,26,.5));background:rgba(0,0,0,.4);color:var(--th-dim,#c79a85);font-weight:800;cursor:pointer}'+
    '.ttn-tuile{--c:#34d399;position:relative;display:flex;flex-direction:column;gap:7px;padding:8px;border-radius:16px;cursor:pointer;text-align:center;font:inherit;color:var(--th-ink,#ffe7d6);'+
      'border:3px solid var(--c);background:linear-gradient(165deg,#3a1d16 0%,#1a0b09 55%,#0d0605 100%);box-shadow:0 0 0 2px #000,0 0 22px -6px var(--c),inset 0 0 0 2px rgba(255,255,255,.07);transition:transform .15s,box-shadow .15s}'+
    '.ttn-tuile::before{content:"";position:absolute;inset:4px;border-radius:11px;border:1px solid rgba(255,255,255,.12);pointer-events:none}'+
    '.ttn-tuile:hover,.ttn-tuile:focus-visible{transform:translateY(-4px) rotate(-.6deg);box-shadow:0 0 0 2px #000,0 0 30px -2px var(--c),0 12px 22px -10px #000}'+
    '.ttn-tuile[aria-expanded=true]{box-shadow:0 0 0 2px #000,0 0 34px 0 var(--c);transform:translateY(-2px)}'+
    '.ttn-tuile.attente{--c:#fbbf24}.ttn-tuile.cache{--c:#a78bfa}'+
    '.ttn-tuile-art{position:relative;aspect-ratio:1/1;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#4a2418,#0d0605 75%);border:2px solid #000;box-shadow:inset 0 0 18px rgba(0,0,0,.7)}'+
    '.ttn-tuile-art img{width:100%;height:100%;object-fit:contain;display:block}'+
    '.ttn-tuile-art .ttn-point{font-size:92px}'+
    '.ttn-tuile.ttn-inconnu .ttn-tuile-art{background:radial-gradient(circle at 50% 40%,#2b1410,#0d0605 70%),repeating-linear-gradient(45deg,transparent 0 9px,rgba(255,255,255,.03) 9px 18px)}'+
    '.ttn-tuile-auto{position:absolute;top:5px;right:5px;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;background:rgba(0,0,0,.7);border:2px solid #fbbf24}.ttn-tuile-auto.actif{border-color:#34d399}'+
    '.ttn-tuile-nom{font-family:Georgia,"Palatino Linotype",serif;font-weight:900;font-size:15px;line-height:1.15;letter-spacing:.03em;color:#ffe9b0;text-shadow:0 2px 0 #000,0 0 12px var(--c);min-height:2.3em;display:flex;align-items:center;justify-content:center}'+
    '.ttn-tuile-pied{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 7px;border-radius:999px;background:rgba(0,0,0,.5);font-size:13px;font-weight:800}'+
    '.ttn-tuile-etat.pret{color:#34d399}.ttn-tuile-etat.attente{color:#fbbf24}.ttn-tuile-etat.cache{color:#a78bfa}.ttn-tuile-etat b{color:#fff;font-variant-numeric:tabular-nums}'+
    '@media (prefers-reduced-motion:reduce){.ttn-tuile{transition:none}.ttn-tuile:hover{transform:none}}';
  document.head.appendChild(st);
}

function page(j){
  css();
  var H=hote();
  var a=typeof H.aventureMetaIdleV47_==='function'?H.aventureMetaIdleV47_(j):null;
  var titans=(a&&Array.isArray(a.titans)?a.titans:[]).filter(function(t){return t&&t.progressionUnlocked!==false&&t.id;});
  var entete=typeof H.entetePageIdleV28_==='function'
    ?H.entetePageIdleV28_('👹 Titans','Des ennemis bien plus coriaces, qui réapparaissent après un délai. Le combat se déroule en Aventure, comme dans le jeu d’origine.')
    :'';
  if(!titans.length)return entete+'<div class="soreal-idle-note-v4">Rien à affronter pour le moment.</div>';
  return entete+grille(titans);
}

/* Section intégrée à la page Adventure (le menu Titans n'existe plus) : même grille de cartes, sans en-tête de page ; vide s'il n'y a aucun titan débloqué (anti-spoil). */
function section(j){
  css();
  /* styles de la bascule Aventure / Titans */
  var H=hote();
  var a=typeof H.aventureMetaIdleV47_==='function'?H.aventureMetaIdleV47_(j):null;
  var titans=(a&&Array.isArray(a.titans)?a.titans:[]).filter(function(t){return t&&t.progressionUnlocked!==false&&t.id;});
  if(!titans.length)return '';
  return grille(titans);
}

/* ---------- interactions ---------- */
window.__changerPalierTitanV1__=function(id,palier){
  var t=registre[id];
  if(!t)return;
  choixPalier[id]=String(palier);
  try{localStorage.setItem(CLE_PALIER,JSON.stringify(choixPalier));}catch(_e){}
  var v=variante(t,palier);
  var el=document.getElementById('ttnStats_'+id);
  if(el)el.innerHTML=htmlStats(v);
  var reco=document.getElementById('ttnReco_'+id);
  if(reco)reco.innerHTML=seuilsRecommandes(t,palier);
  var img=document.getElementById('ttnImg_'+id);
  var tuImg=document.querySelector('[data-ttn-tuile="'+String(id).replace(/"/g,'')+'"] img');
  if(tuImg)tuImg.src=urlImage(t,palier);
  if(img){img.style.display='';if(img.nextElementSibling)img.nextElementSibling.style.display='none';img.src=urlImage(t,palier);}
};

window.__autoKillTitanV1__=function(id,actif){
  if(typeof window.__actionMetaV47__==='function')window.__actionMetaV47__({action:'adventure',adventure:{action:'setAutoKillTitan',id:String(id),enabled:Boolean(actif)}});
};

/*
 * Popup avant le combat (Norman, 2026-10-13) : « un beau popup : n'oubliez pas de faire de la place dans l'inventaire pour pouvoir récupérer les loots du titan ». Le combat ne part qu'après « C'est parti ».
 */
function demanderPlace_(t,suite){
  var ancien=document.getElementById('ttnPopupPlaceV1');
  if(ancien&&ancien.parentNode)ancien.parentNode.removeChild(ancien);
  var nom=String(t.nomComplet||t.name||t.id);
  var m=document.createElement('div');
  m.id='ttnPopupPlaceV1';m.className='soreal-idle-modal-backdrop-v63 ttn-popup';
  m.innerHTML='<div class="soreal-idle-modal-card-v63 ttn-popup-carte" role="dialog" aria-modal="true" aria-label="Avant le combat">'+
    '<div class="ttn-popup-sac" aria-hidden="true">🎒</div>'+
    '<div class="ttn-popup-titre">Prépare ton sac !</div>'+
    '<div class="ttn-popup-texte">Libère de la place dans ton inventaire : sans elle, tu ne pourras pas récupérer le butin de <b>'+h(nom)+'</b>.</div>'+
    '<div class="soreal-idle-modal-actions-v63"><button type="button" class="soreal-idle-modal-button-v63 cancel">Pas encore</button><button type="button" class="soreal-idle-modal-button-v63 confirm">⚔️ C’est parti !</button></div>'+
    '</div>';
  function fermer(){if(m.parentNode)m.parentNode.removeChild(m);document.removeEventListener('keydown',clavier,true);}
  function clavier(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermer();}}
  m.addEventListener('click',function(e){if(e.target===m)fermer();});
  m.querySelector('.cancel').addEventListener('click',fermer);
  m.querySelector('.confirm').addEventListener('click',function(){fermer();suite();});
  document.addEventListener('keydown',clavier,true);
  document.body.appendChild(m);
  try{m.querySelector('.confirm').focus();}catch(_e){}
}
/* (2026-11-24) Les « stats Manuel exigées » de la règle du 2026-10-13 sont supprimées : un titan débloqué s'affronte toujours. */
window.__affronterTitanV1__=function(id){
  var t=registre[id];
  if(!t)return;
  var sel=document.getElementById('ttnPalier_'+id);
  /* Norman (2026-11-24) : « on doit pouvoir affronter un titan quand on le débloque, même sans les stats nécessaires » : plus de popup « Trop faible » ni de refus ; les stats conseillées ne sont qu'une information (« Es-tu assez costaud ? »). */
  demanderPlace_(t,function(){lancerCombatTitan_(id);});
};
function lancerCombatTitan_(id){
  var t=registre[id];
  if(!t)return;
  /* Écran « un Titan approche » pendant l'attente avant le combat (Norman, 2026-10-14) ; l'image n'y est montrée que si on a DÉJÀ affronté ce titan (avant marquerVu : le premier combat garde la surprise). */
  try{
    var ecran=window.__SOREAL_IDLE_TITAN_ECRAN_V1__;
    if(ecran&&typeof ecran.annoncer==='function')ecran.annoncer({id:String(id),nom:String(t.nomComplet||t.name||id),imageVisible:titanVu(t)});
  }catch(_e){}
  /* L'image n'est révélée (marquerVu) qu'une fois le combat accepté par le moteur : meta-progression-v130.js, titanAnnonceResoudreV1_ (audit 2026-11-30, TIT-02). */
  var sel=document.getElementById('ttnPalier_'+id);
  var etat=typeof window.__SOREAL_IDLE_LIRE_ETAT_V1__==='function'?window.__SOREAL_IDLE_LIRE_ETAT_V1__():null;
  var charge={action:'startTitanFight',titan:String(id)};
  if(sel&&sel.value)charge.difficulty=String(sel.value);
  if(etat&&etat.adventureRestPv!=null)charge.restHp=etat.adventureRestPv;
  /* Le combat se livre en Zone sûre (le serveur y renvoie le joueur) : la zone affichée et le ×5 de repos suivent tout de suite, au lieu de montrer l'ancienne zone jusqu'à la réponse (Norman, 2026-10-12). */
  try{var H=window.__SOREAL_IDLE_META_HOST_V130__,av=H&&H.aventureMetaIdleV47_&&etat?H.aventureMetaIdleV47_(etat):null;if(av&&!(av.fight&&av.fight.active))av.selectedZone='safe';}catch(_e){}
  /* On reste sur l'écran Titans : l'écran de combat de titan (titans-combat-ecran-v1.js) s'affiche tout seul dès que le combat est actif (plus de passage par l'Aventure). */
  if(typeof window.__actionMetaV47__==='function')window.__actionMetaV47__({action:'adventure',adventure:charge});
}

/* Compte à rebours : une seule horloge pour toutes les cartes affichées ; à zéro, la carte passe en « prêt » sans attendre la synchro. */
setInterval(function(){
  var cds=document.querySelectorAll('[data-ttn-cd]');
  if(!cds.length)return;
  var maintenant=(typeof window.__SOREAL_IDLE_HEURE_V1__==='function'?window.__SOREAL_IDLE_HEURE_V1__():Date.now());
  cds.forEach(function(el){
    var fin=Number(el.getAttribute('data-ttn-cd'));
    var reste=fin-maintenant;
    if(reste>0){el.textContent=duree(reste);return;}
    var blocEl=el.closest('[data-ttn-bloc]');
    if(!blocEl)return;
    var tu=blocEl.querySelector('.ttn-tuile');
    if(tu){tu.classList.remove('attente');tu.classList.add('pret');}
    var te=blocEl.querySelector('.ttn-tuile-etat');
    if(te){te.className='ttn-tuile-etat pret';te.textContent='✅ Dispo';}
    var carteEl=blocEl.querySelector('.ttn-carte');
    if(!carteEl)return;
    carteEl.classList.remove('attente');carteEl.classList.add('pret');
    var etat=carteEl.querySelector('.ttn-etat');
    if(etat){etat.className='ttn-etat pret';etat.textContent='✅ Prêt à être affronté';}
    var btn=carteEl.querySelector('.ttn-bouton');
    if(btn)btn.disabled=false;
  });
},1000);

/*
 * Titan vaincu pendant que sa page est affichée (Norman, 2026-10-14 : « l'écran titan dit qu'il est disponible, il faut changer de menu pour voir le chrono ») : la page ne se redessine qu'au changement de menu.
 * Toutes les secondes, si une carte affichée ne correspond plus à l'état à jour du joueur, la page est redessinée.
 */
setInterval(function(){
  if(document.hidden||!document.querySelector('.ttn-carte'))return;
  var H=hote(),etat=typeof window.__titansEtatJoueurIdleV1__==='function'?window.__titansEtatJoueurIdleV1__():null;
  var a=etat&&typeof H.aventureMetaIdleV47_==='function'?H.aventureMetaIdleV47_(etat):null;
  if(!a||!Array.isArray(a.titans))return;
  var perime=a.titans.some(function(t){return t&&t.id&&t.progressionUnlocked!==false&&signatureRendue[String(t.id)]!==undefined&&signatureRendue[String(t.id)]!==signature(t);});
  if(perime&&typeof window.__titansRafraichirPageIdleV1__==='function')window.__titansRafraichirPageIdleV1__();
},1000);

/* L'Auto-kill de ce titan peut-il être COCHÉ ? Seulement si ses conditions sont déjà remplies (même règle que le serveur, qui refuse sinon) ; décocher reste toujours possible. Stats inconnues : on laisse le serveur trancher. */
function autoKillCochable(t){
  if(t.state&&t.state.autoKill===true)return true;
  var moi=statsJoueur();
  if(!moi)return true;
  if(drapeauManque(t))return false;
  function ok(s){return s&&Number(s.autoKillP)>0&&moi.power>=Number(s.autoKillP)&&moi.toughness>=Number(s.autoKillT)&&moi.regen>=Number(s.autoKillR||0);}
  var kills=ent(t.state&&t.state.kills);
  if(Array.isArray(t.forms)&&t.forms.length)return kills>=killsFormesAutoKill(t)&&ok(t.forms[t.forms.length-1]);
  if(t.difficulties&&typeof t.difficulties==='object'){
    return Object.keys(t.difficulties).some(function(k){
      var e=t.difficulties[k];
      return ok(e)||(e&&e.autoKillKills&&ent((t.state.difficultyKills||{})[k])>=e.autoKillKills);
    });
  }
  return ok(t);
}
/* Drapeau exigé par le titan (UUG : Anneau d'Apathie au maximum) : le moteur ne le laisse pas cocher sans lui. */
function drapeauManque(t){var moi=statsJoueur();return !!(t.flag&&moi&&!moi.flags[t.flag]);}

/* Ce titan sera-t-il vaincu tout seul (case Auto-kill cochée ET stats Auto-kill atteintes) ? Alors il n'y a rien à faire : ni bouton qui brille, ni icône. */
function seTueTout(t){
  if(!(t.state&&t.state.autoKill===true))return false;
  var moi=statsJoueur();
  if(!moi)return false;
  if(drapeauManque(t))return false;
  function ok(s){return s&&Number(s.autoKillP)>0&&moi.power>=Number(s.autoKillP)&&moi.toughness>=Number(s.autoKillT)&&moi.regen>=Number(s.autoKillR||0);}
  var kills=ent(t.state&&t.state.kills);
  if(Array.isArray(t.forms)&&t.forms.length)return kills>=killsFormesAutoKill(t)&&ok(t.forms[t.forms.length-1]);
  if(t.difficulties&&typeof t.difficulties==='object'){
    return Object.keys(t.difficulties).some(function(k){
      var e=t.difficulties[k];
      return ok(e)||(e&&e.autoKillKills&&ent((t.state.difficultyKills||{})[k])>=e.autoKillKills);
    });
  }
  return ok(t);
}

/* Premier titan à affronter (prêt, pas auto-tué) : sert à l'icône animée du bandeau Aventure / Titans. */
function premierDisponible(j){
  var H=hote();
  var a=typeof H.aventureMetaIdleV47_==='function'?H.aventureMetaIdleV47_(j):null;
  var maintenant=(typeof window.__SOREAL_IDLE_HEURE_V1__==='function'?window.__SOREAL_IDLE_HEURE_V1__():Date.now());
  var liste=(a&&Array.isArray(a.titans)?a.titans:[]).filter(function(t){return t&&t.progressionUnlocked!==false&&t.id&&!cache(t)&&!(prochainRetour(t)>maintenant)&&!seTueTout(t);});
  return liste[0]||null;
}
function icone(j){
  var t=premierDisponible(j);
  if(!t)return '';
  var palier=t.difficulties&&typeof t.difficulties==='object'?Object.keys(t.difficulties)[0]:'';
  /* même règle que la page Titans : pas d'image d'un titan jamais affronté */
  if(!titanVu(t))return '<span class="soreal-idle-titan-icone-v1" aria-hidden="true"><b class="ttn-point" style="font-size:30px">?</b></span>';
  return '<span class="soreal-idle-titan-icone-v1" aria-hidden="true"><img src="'+h(urlImage(t,palier))+'" alt="" loading="lazy" onerror="this.style.display=\'none\'"></span>';
}

/* Un titan est-il prêt à être affronté (débloqué, pas caché, délai écoulé) ? Sert au bouton « Titans » de la page Adventure, qui brille alors. */
function disponible(j){
  var H=hote();
  var a=typeof H.aventureMetaIdleV47_==='function'?H.aventureMetaIdleV47_(j):null;
  var maintenant=(typeof window.__SOREAL_IDLE_HEURE_V1__==='function'?window.__SOREAL_IDLE_HEURE_V1__():Date.now());
  return (a&&Array.isArray(a.titans)?a.titans:[]).some(function(t){return t&&t.progressionUnlocked!==false&&t.id&&!cache(t)&&!(prochainRetour(t)>maintenant)&&!seTueTout(t);});
}

/* Pour le message de départ du titan vaincu (titans-combat-ecran-v1.js) : instant de retour confirmé par le serveur, ou délai de base en repli. */
function infoRetour(id){
  var t=registre[id];
  if(!t)return null;
  return {nom:String(t.nomComplet||t.name||id),nextAt:prochainRetour(t),cooldown:Number(t.cooldown)||0};
}
window.__SOREAL_IDLE_TITANS_V1__={infoRetour:infoRetour,page:page,section:section,marquerVu:marquerVu,titanVu:titanVu,disponible:disponible,icone:icone,seTueTout:seTueTout,traduire:traduire,duree:duree,cleVariante:cleVariante,textes:{MESSAGES_ERREUR:MESSAGES_ERREUR}};
})();
