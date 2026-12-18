/*
 * SOREAL IDLE — page Cooking (débloquée par IT HUNGERS).
 * Moteur : cloudflare/src/idle-cooking-v1.js. Le serveur ne publie que la
 * vue publique (niveaux choisis, efficacité, bonus, minuterie) : les cibles
 * et les paires secrètes du repas ne quittent jamais le serveur.
 * Branché par une seule ligne dans pageSystemeMetaIdleV130_
 * (meta-progression-v130.js) ; les actions passent par
 * window.__SOREAL_IDLE_META_V130__.actionMetaIdleV130_.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_COOKING_V1__)return;

  function hote(){return window.__SOREAL_IDLE_META_HOST_V130__;}
  function html(v){const h=hote();return h&&h.idleHtml_?h.idleHtml_(v):String(v==null?'':v);}
  function nombre(v){const n=Number(v);return Number.isFinite(n)?n:0;}
  function pct(v,dec){return nombre(v).toFixed(dec==null?2:dec).replace('.',',')+' %';}
  function duree(ms){
    const s=Math.max(0,Math.ceil(nombre(ms)/1000));
    const deux=function(v){return String(v).padStart(2,'0');};
    return deux(Math.floor(s/3600))+':'+deux(Math.floor((s%3600)/60))+':'+deux(s%60);
  }
  function heures(ms){return (nombre(ms)/3600000).toFixed(1).replace('.',',')+' h';}
  function entete(titre,sous){const h=hote();return h&&h.entetePageIdleV28_?h.entetePageIdleV28_(titre,sous):'<h1>'+titre+'</h1><p>'+sous+'</p>';}

  function action(payload){
    const meta=window.__SOREAL_IDLE_META_V130__;
    if(meta&&typeof meta.actionMetaIdleV130_==='function')meta.actionMetaIdleV130_(payload);
  }
  function reglerIngredient(index,niveau){action({action:'cooking',op:'setIngredient',index:Number(index),level:Number(niveau)});}
  function manger(){action({action:'cooking',op:'eat'});}
  window.__cuisineReglerIngredientIdleV1__=reglerIngredient;
  window.__cuisineMangerIdleV1__=manger;

  /* Illustrations des 20 ingrédients du jeu (img/cuisine/<nom>.webp, générées le 2026-12-18) : nom du jeu -> fichier. */
  const ICONES_INGREDIENTS={'Hot Sauce':'hot-sauce','Lobster':'lobster','Toothpaste':'toothpaste','Rice':'rice','MALK':'malk','Snake Oil':'snake-oil','Mystery Meat':'mystery-meat','A Pretzel':'pretzel','Candy Canes':'candy-canes','Carrot':'carrot','Coconut Milk':'coconut-milk','Dry Spaghetti':'dry-spaghetti','Eggs':'eggs','Flour':'flour','Garlic':'garlic','Lemon Juice':'lemon-juice','Onion':'onion','Tomato':'tomato','Bread':'bread','Coffee Grounds':'coffee-grounds'};
  function iconeIngredient(nom){
    const f=ICONES_INGREDIENTS[nom];
    return f?'<img class="ck-ico" src="/img/cuisine/'+f+'.webp" width="96" height="96" alt="" loading="lazy" decoding="async">':'<span class="ck-ico ck-ico-vide" aria-hidden="true">🍴</span>';
  }

  const LIBELLES_SLOTS={weapon:'Arme',head:'Tête',chest:'Torse',legs:'Jambes',boots:'Bottes',accessory:'Accessoire'};

  /* Couleur de la jauge selon l'efficacité du repas (affichage seulement). */
  function teinte(pctVal){return pctVal>=90?'#58d35a':pctVal>=60?'#f2c230':pctVal>=30?'#f28a30':'#e4572e';}

  /* Une carte d'ingrédient : icône, nom, quantité, curseur de dosage et boutons − + 0. */
  function ligneIngredient(ing,min,max){
    const n=Number(ing.index)+1;
    /* ANTI-SPOIL (AGENTS.md règle n°2) : un emplacement encore verrouillé n'apparaît pas du tout (ni cadenas, ni condition). */
    if(!ing.unlocked)return '';
    const niveau=Math.max(min,Math.min(max,Math.floor(nombre(ing.level))));
    const part=max>min?Math.round((niveau-min)/(max-min)*100):0;
    return '<div class="ck-ing'+(niveau>min?' ck-ing-utilise':'')+'">'+
      iconeIngredient(ing.nom)+
      /* Nom, quantité et unité du jeu (CookingController : nom de l'ingrédient, getIngredientAmount = multiplicateur d'unité x niveau) ; repli « Ingrédient n°N » si le serveur ne les a pas envoyés. */
      '<b class="ck-ing-nom">'+(ing.nom?html(ing.nom):'Ingrédient n°'+n)+'</b>'+
      '<span class="ck-ing-qte">'+(ing.nom&&ing.facteur?'<b>'+Math.round(nombre(ing.facteur)*niveau)+'</b> '+html(ing.unite||'')+' · ':'')+'<b>'+niveau+'</b> / '+max+'</span>'+
      '<input class="ck-curseur" type="range" min="'+min+'" max="'+max+'" step="1" value="'+niveau+'" style="--ck-part:'+part+'%" aria-label="Dosage" onchange="window.__cuisineReglerIngredientIdleV1__('+ing.index+',this.value)">'+
      '<span class="ck-boutons">'+
        '<button type="button" class="soreal-idle-expand-button-v25"'+(niveau<=min?' disabled':'')+' onclick="window.__cuisineReglerIngredientIdleV1__('+ing.index+','+(niveau-1)+')">−</button>'+
        '<button type="button" class="soreal-idle-expand-button-v25"'+(niveau>=max?' disabled':'')+' onclick="window.__cuisineReglerIngredientIdleV1__('+ing.index+','+(niveau+1)+')">+</button>'+
        '<button type="button" class="soreal-idle-expand-button-v25"'+(niveau===min?' disabled':'')+' onclick="window.__cuisineReglerIngredientIdleV1__('+ing.index+','+min+')">0</button>'+
      '</span>'+
    '</div>';
  }

  function page(j){
    const meta=window.__SOREAL_IDLE_META_V130__;
    const s=meta&&meta.systemeMetaParIdIdleV130_?meta.systemeMetaParIdIdleV130_(j,'cooking'):null;
    const titre='🍲 Cuisine';
    const sous='Une fois par jour environ, équilibre les ingrédients du repas puis mange-le pour augmenter définitivement tes gains d’EXP (jusqu’à +300 %).';
    if(!s||!s.state||!s.state.unlocked){
      /* ANTI-SPOIL : système pas encore débloqué -> aucune condition, aucun titre. */
      return '<div class="soreal-idle-section-v8" style="text-align:center;padding:26px">Rien à afficher pour le moment.</div>';
    }
    const d=s.state.data||{};
    const min=nombre(d.levelMin),max=nombre(d.levelMax)||20;
    const ingredients=Array.isArray(d.ingredients)?d.ingredients:[];
    const b=d.bonuses||{};
    const t=d.timer||{};
    const gainConnu=d.mealExpGainPct!=null;
    const pret=Boolean(t.ready);
    const eff=Math.max(0,Math.min(100,nombre(d.efficiencyPct)));
    const numRepas=Math.max(0,Math.floor(nombre(d.mealNumber)));

    const pieces=Array.isArray(b.gearPieces)?b.gearPieces:[];
    const detailBonus=
      '<div class="ck-chip">🧑‍🍳 Équipement Cuisine : '+
        (pieces.length
          ?pieces.map(function(p){return html(p.name)+' ('+html(LIBELLES_SLOTS[p.slot]||p.slot)+(nombre(p.count)>1?', compte ×'+nombre(p.count):'')+')';}).join(', ')
          :'aucun objet Cuisine équipé')+
        ' → ×'+nombre(b.gearMultiplier).toFixed(4).replace('.',',')+
      '</div>'+
      '<div class="ck-chip">🚀 Set Space complété : '+(b.spaceSet?'oui (×1,10)':'non')+
        ' · Emplacement 7 : '+(b.slot7?'oui (×1,20)':'non')+
        ' · Emplacement 8 : '+(b.slot8?'oui (×1,20)':'non')+
      '</div>';

    const boutonManger=!pret
      ?'<button type="button" class="soreal-idle-expand-button-v25 ck-manger" disabled>🍽️ Manger ! · prêt dans '+duree(t.readyInMs)+'</button>'
      :'<button type="button" class="soreal-idle-expand-button-v25 ck-manger ck-pret"'+(gainConnu?' onclick="window.__cuisineMangerIdleV1__()"':' disabled')+'>🍽️ Manger !</button>';
    /* Jeu (CookingController : expBonus = 1 au départ, +100 %, maximum 300 %) : le gain d'EXP total affiché est 100 % + les repas déjà mangés, plafonné à 300 %. */
    const gainTotalAffiche=Math.min(300,100+Math.max(0,nombre(d.totalExpGainPct)));

    return entete(titre,sous)+
      '<div class="ck-page">'+
        /* Bandeau : la cuisine et le mode d'emploi en trois gestes. */
        '<div class="ck-hero">'+
          '<div class="ck-hero-titre">Repas n°'+numRepas+'</div>'+
          '<div class="ck-etapes">'+
            '<div class="ck-etape"><i>1</i><span><b>Dose</b> chaque ingrédient de 0 à '+max+' avec le curseur ou les boutons.</span></div>'+
            '<div class="ck-etape"><i>2</i><span><b>Cherche</b> le bon mélange : la jauge monte quand tu t’approches de la recette secrète.</span></div>'+
            '<div class="ck-etape"><i>3</i><span><b>Mange</b> le plat : plus l’efficacité est haute, plus le gain d’EXP est grand.</span></div>'+
          '</div>'+
        '</div>'+
        '<div class="ck-main">'+
          /* Le plat : jauge d'efficacité, résultats et bouton Manger. */
          '<div class="ck-plat">'+
            '<div class="ck-marmite" aria-hidden="true"><i></i><i></i><i></i><span>🍲</span></div>'+
            '<div class="ck-jauge" style="--ck-p:'+eff.toFixed(2)+';--ck-c:'+teinte(eff)+'" role="img" aria-label="'+pct(eff)+'"><div class="ck-jauge-coeur"><b>'+pct(eff,1)+'</b><small>d’efficacité</small></div></div>'+
            '<div class="ck-stats">'+
              '<div class="ck-stat">Efficacité du repas<b>'+pct(d.efficiencyPct)+'</b></div>'+
              '<div class="ck-stat">Bonus de cuisine totaux<b>'+pct(d.totalCookingBonusesPct)+'</b></div>'+
              '<div class="ck-stat ck-stat-gain">Gain d’EXP du repas<b>'+(gainConnu?'+'+pct(d.mealExpGainPct):'—')+'</b></div>'+
              '<div class="ck-stat">Gain d’EXP total<b>+'+pct(gainTotalAffiche)+'</b></div>'+
            '</div>'+
            '<div class="ck-manger-zone">'+boutonManger+'</div>'+
            '<div class="ck-info">⏱️ Un repas toutes les '+heures(t.mealMs)+(t.breadSet?' (Set Bread : −1 h)':'')+
              ' · temps en réserve : '+duree(t.bankedMs)+' (max '+heures(t.capMs)+') · repas mangés : '+Math.max(0,Math.floor(nombre(d.mealsEaten)))+'</div>'+
          '</div>'+
          /* Le plan de travail : un ingrédient par carte. */
          '<div class="ck-plan">'+
            '<div class="ck-plan-titre">Plan de travail</div>'+
            '<div class="ck-note">Les ingrédients forment 4 paires secrètes. Chaque ingrédient a deux niveaux idéaux et chaque paire une somme idéale : trouve-les en tâtonnant jusqu’à 100 % d’efficacité.</div>'+
            '<div class="ck-grille">'+ingredients.map(function(ing){return ligneIngredient(ing,min,max);}).join('')+'</div>'+
          '</div>'+
        '</div>'+
        '<div class="ck-bonus"><div class="ck-plan-titre">Bonus de cuisine</div>'+detailBonus+'</div>'+
      '</div>';
  }

  window.__SOREAL_IDLE_COOKING_V1__={page:page};
})();
