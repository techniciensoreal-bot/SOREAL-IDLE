/*
 * SOREAL IDLE — confirmations avant dépense du jeu d'origine (Norman, 2026-12-08 : « Corrige tout comme le vrai jeu » ; build 1260, ConfirmationBox::displayBox).
 *   toujours : achats et usages AP (ArbitraryController::start…AP / startUse…), puits sans fond (PitController::tossGold), abandon d'une quête (BeastQuestController::trySkipQuest) ;
 *   achats en EXP, activation automatique d'un fruit comprise : si « confirmer les achats EXP » (PlayerSettings.expPopups, activé par défaut) ;
 *   atouts et quirks, un niveau ou « Tout » : si « confirmer les atouts » (PlayerSettings.itopodConfirmation, activé par défaut).
 * Un seul point de passage : actionMetaIdleV130_ appelle retenir(). La fenêtre est celle du site (dialogue-site-v1.js).
 * Anti-spoil (règle n°2) : le texte ne reprend que le nom et le prix de ce que le joueur vient de cliquer. Préférences de COMPTE (règle n°6).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_CONFIRMATIONS_V1__)return;

  var CLE_EXP='soreal_idle_confirmation_exp_v1';
  var CLE_ATOUTS='soreal_idle_confirmation_atouts_v1';
  var accordees=new WeakSet();
  var RESSOURCES={energy:'Énergie',magic:'Magie',r3:'Ressource 3'};
  var STATS={speed:'Vitesse',power:'Puissance',cap:'Plafond',bars:'Barres'};

  function active(quoi){try{return window.localStorage.getItem(quoi==='exp'?CLE_EXP:CLE_ATOUTS)!=='0';}catch(_e){return true;}}
  function definir(quoi,v){
    try{
      if(quoi==='exp')window.localStorage.setItem(CLE_EXP,v?'1':'0');
      else window.localStorage.setItem(CLE_ATOUTS,v?'1':'0');
    }catch(_e){}
  }

  function reg(){return window.__SOREAL_IDLE_REG__||{};}
  function systemes(){var e=reg().idleEtat;return (e&&e.systemes)||{};}
  function nombre(v){
    var h=window.__SOREAL_IDLE_META_HOST_V130__;
    return h&&typeof h.formatGrandNombreIdleV70_==='function'?h.formatGrandNombreIdleV70_(Number(v)||0,2):String(Number(v)||0);
  }
  function parId(liste,id){
    var l=Array.isArray(liste)?liste:[];
    for(var i=0;i<l.length;i+=1){if(l[i]&&String(l[i].id)===String(id))return l[i];}
    return null;
  }
  function quantite(v){return Math.max(1,Math.floor(Number(v))||1);}

  function articleAp(id){
    var a=parId(systemes().selloutShop&&systemes().selloutShop.catalog,id);
    if(!a)return null;
    var f=reg().traductionSelloutIdleV210_;
    var t=typeof f==='function'?f(a):{name:String(a.name||''),effect:String(a.effect||'')};
    return {article:a,nom:t.name,effet:t.effect};
  }

  function achat(texte){return {texte:texte,titre:'Confirmer l’achat',ok:'Acheter'};}

  function questionAp(p){
    var f=articleAp(p.itemId);
    if(!f)return achat('Faire cet achat avec tes AP ?');
    var lot=Number(p.quantity)===10&&f.article.lot&&f.article.lot.nombre>1?f.article.lot:null;
    if(lot)return achat('Acheter '+lot.nombre+' × « '+f.nom+' » pour '+nombre(lot.cost)+' AP ?');
    return achat('Acheter « '+f.nom+' » pour '+nombre(f.article.nextCost)+' AP ?'+(f.effet?'\n'+f.effet:''));
  }

  function questionPotion(p){
    var f=articleAp(p.itemId);
    return {titre:'Utiliser',ok:'Utiliser',texte:f?'Utiliser « '+f.nom+' » ?'+(f.effet?'\n'+f.effet:''):'Utiliser ce consommable ?'};
  }

  function questionBoutiqueExp(p){
    var it=parId(systemes().expShop,p.item),q=quantite(p.quantity);
    if(!it)return achat('Faire cet achat avec ton EXP ?');
    if(it.yggFruit)return achat('Acheter l’activation automatique « '+it.name+' » pour '+nombre(it.nextCost)+' EXP ?');
    if(q>1)return achat('Acheter '+q+' × « '+it.name+' » avec ton EXP ?');
    return achat('Acheter « '+it.name+' » pour '+nombre(it.nextCost)+' EXP ?');
  }

  function prixRessource(res,stat){return ((systemes().resourcePurchases||{})[res]||{})[stat]||null;}

  function questionRessource(p){
    var a=prixRessource(p.resource,p.stat),q=quantite(p.quantity);
    if(!a)return achat('Faire cet achat avec ton EXP ?');
    return achat('Acheter +'+nombre((Number(a.gain)||0)*q)+' · '+(STATS[p.stat]||p.stat)+' ('+(RESSOURCES[p.resource]||p.resource)+') pour '+nombre(Math.floor((Number(a.cost)||0)*q))+' EXP ?');
  }

  function questionLot(p){
    var total=0,noms=[];
    Object.keys(p.quantities||{}).forEach(function(stat){
      var a=prixRessource(p.resource,stat);
      if(!a)return;
      total+=(Number(a.cost)||0)*quantite(p.quantities[stat]);
      noms.push(STATS[stat]||stat);
    });
    return achat('Acheter '+noms.join(', ')+' ('+(RESSOURCES[p.resource]||p.resource)+') pour '+nombre(Math.floor(total))+' EXP ?');
  }

  function questionAtout(p,quirk,tout){
    var s=systemes(),d=parId(quirk?s.quirkDefinitions:s.perkDefinitions,quirk?p.quirkId:p.perkId);
    var genre=quirk?'le quirk':'l’atout',monnaie=quirk?'QP':'PP';
    var nom=d&&d.name?'« '+d.name+' »':'';
    var texte=tout
      ?'Dépenser tous les '+monnaie+' possibles pour monter '+genre+' '+nom+' ?'
      :'Monter '+genre+' '+nom+(d&&d.cost?' pour '+nombre(d.cost)+' '+monnaie:'')+' ?';
    return {titre:'Confirmer',ok:'Monter',texte:texte};
  }

  /* Question à poser pour cette action, ou null si elle part sans confirmation. */
  function question(p){
    switch(String(p&&p.action||'')){
      case 'sellShopBuy':return questionAp(p);
      case 'usePotion':return questionPotion(p);
      case 'moneyPit':return {titre:'Trou sans fond',ok:'Jeter l’or',texte:'Jeter tout ton or durement gagné dans le trou ?'};
      case 'questSkip':return {titre:'Abandonner la quête',ok:'Abandonner',danger:true,texte:'Abandonner cette quête ? Tu ne recevras aucune récompense en QP.'};
      case 'buyExpShop':return active('exp')?questionBoutiqueExp(p):null;
      case 'buyResource':return active('exp')?questionRessource(p):null;
      case 'buyResourceCustomAll':return active('exp')?questionLot(p):null;
      case 'buyNewbieOffer':return active('exp')?achat('Acheter cette offre débutant avec ton EXP ?'):null;
      case 'richJerks':return active('exp')?achat('Acheter '+quantite(p.levels)+' niveau(x) pour riches avec ton EXP ?'):null;
      case 'buyPerk':return active('atouts')?questionAtout(p,false,false):null;
      case 'buyPerkMax':return active('atouts')?questionAtout(p,false,true):null;
      case 'buyQuirk':return active('atouts')?questionAtout(p,true,false):null;
      case 'buyQuirkMax':return active('atouts')?questionAtout(p,true,true):null;
      default:return null;
    }
  }

  /*
   * Vrai si l'action est retenue : la fenêtre s'ouvre et suite(payload) n'est appelée qu'après un « oui ».
   * Faux si elle peut partir tout de suite (pas de confirmation, ou déjà accordée).
   */
  function retenir(payload,suite){
    var d=window.__SOREAL_IDLE_DIALOGUE_V1__;
    if(!d||!payload||typeof payload!=='object'||accordees.has(payload))return false;
    var q=question(payload);
    if(!q)return false;
    d.confirmer(q.texte,{titre:q.titre,ok:q.ok,danger:q.danger}).then(function(oui){
      if(!oui)return;
      accordees.add(payload);
      suite(payload);
    });
    return true;
  }

  window.__SOREAL_IDLE_CONFIRMATIONS_V1__={retenir:retenir,question:question,active:active,definir:definir};
})();
