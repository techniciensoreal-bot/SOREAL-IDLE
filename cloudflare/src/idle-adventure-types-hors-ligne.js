/*
 * Types d'ennemis dans le farm d'Aventure HORS LIGNE (Norman, 2026-12-02 : « passe au suivant : les types d'ennemis hors ligne »).
 *
 * Aucune valeur nouvelle : ce sont EXACTEMENT les cycles et les constantes de `public/modules/mobs-types-v1.js` (lus dans le jeu, build 1260), rejoués ici tour par tour avec la MOYENNE
 * de l'aléa de ±20 % (facteur 1, comme le reste du farm hors ligne). À garder alignés : le test `idle-types-ennemis-hors-ligne-v1` compare ce rejeu au module client.
 *   - poison (cycle de 7 tours) : tour 1 coup ordinaire qui empoisonne ; tours 2 à 4 : coup + tick de floor(20 % de la Puissance) ; tour 5 : coup ordinaire (le poison se dissipe) ; tours 6-7 : coups ordinaires ;
 *   - chargeur (5) : 2 coups ordinaires, 2 tours sans attaque, puis un coup x4 ;
 *   - paralysie (12) : 1er tour sans attaque, 2e coup ordinaire (avertissement), 3e coup ordinaire + joueur paralysé 2 s (il ne frappe pas pendant ce temps : le combat dure 2 s de plus), puis 9 coups ordinaires ;
 *   - rapide (14) : 4 coups ordinaires, 3 tours sans attaque, au 8e il fonce (intervalle à 30 % pendant 6 coups) ;
 *   - grandisseur : coup x (1 + floor(n / 2) / 5), n = coups depuis le début du combat ;
 *   - explosif : à chaque « Attack Rate » (compte à rebours de 5 à 14 s) un coup ordinaire x1000 ; il ne disparaît pas.
 * Un ennemi « poison/paralyze » suit le poison. Même ordre de priorité que `tourEnnemi` : poison, chargeur, paralysie, rapide, grandisseur.
 */
const POISON_FRACTION_V1=.2, PARALYSIE_SEC_V1=2, EXPLOSION_MULT_V1=1000, CHARGEUR_MULT_V1=4, RAPIDE_INTERVALLE_V1=.3, CROISSANCE_PAS_V1=.2;
/* Garde-fou : au-delà, le combat est rendu au calcul de masse du farm (un combat aussi long n'a plus de cycle utile). */
const TOURS_MAX_V1=4000;

function typesV1(typeTexte){
  const o={poison:false,paralyze:false,exploder:false,rapid:false,charger:false,grower:false};
  String(typeTexte||"").toLowerCase().split("/").forEach(t=>{t=t.trim();if(t in o)o[t]=true;});
  if(o.poison)o.paralyze=false;
  return o;
}

/* Vrai si le type demande un rejeu tour par tour (tout sauf « normal » et les types inconnus). */
export function typeEnnemiAvecEffetHorsLigneV1(typeTexte){
  const t=typesV1(typeTexte);
  return t.poison||t.paralyze||t.exploder||t.rapid||t.charger||t.grower;
}

/*
 * Rejoue les tours de l'ennemi pendant que le joueur le combat.
 *   p : { type, puissance, degatsCoup (coup ordinaire moyen, déjà réduit par la Robustesse), intervalle (s), tempsTuer (s, joueur seul), pv, pvMax, regenSec }
 * Renvoie { mort, tMort, tempsKill, pv, tDernier } ou { repli:true } (combat trop long : le calcul de masse reprend).
 * tempsKill = durée réelle du combat (rallongée de 2 s par paralysie subie avant la mort de l'ennemi) ; pv = vie du joueur au dernier tour de l'ennemi (tDernier).
 */
export function jouerCombatAvecTypeHorsLigneV1(p){
  const t=typesV1(p.type), I=Math.max(.1,Number(p.intervalle)||1), degats=Math.max(0,Number(p.degatsCoup)||0), puissance=Math.max(0,Number(p.puissance)||0);
  const regen=Math.max(0,Number(p.regenSec)||0), pvMax=Math.max(0,Number(p.pvMax)||0);
  let pv=Math.min(pvMax,Number(p.pv)||0), tuer=Number(p.tempsTuer);
  if(!(tuer>=0)||!Number.isFinite(tuer))return{repli:true};
  let temps=1.5*I, dernier=0;
  let poisonE=0, chargeE=0, paralysieE=0, rapideE=0, rapide=false, croiss=0;
  for(let tour=0;tour<TOURS_MAX_V1;tour++){
    if(temps>=tuer)return{mort:false,tMort:0,tempsKill:tuer,pv,tDernier:dernier};
    pv=Math.min(pvMax,pv+regen*(temps-dernier));dernier=temps;
    let mult=1,saute=false,tick=0,paralyse=false,intervalle=I;
    if(t.exploder){mult=EXPLOSION_MULT_V1;}
    else if(t.poison){
      if(poisonE<0){/* repos : coup ordinaire */}
      else if(poisonE===0){/* empoisonne, coup ordinaire */}
      else if(poisonE<=5){tick=Math.floor(puissance*POISON_FRACTION_V1);poisonE+=1;}
      else{poisonE=-3;}
      poisonE+=1;
    }else if(t.charger){
      chargeE+=1;
      if(chargeE<3){/* ordinaire */}
      else if(chargeE<5){saute=true;}
      else{mult=CHARGEUR_MULT_V1;chargeE=0;}
    }else if(t.paralyze){
      if(paralysieE<0){/* ordinaire */}
      else if(paralysieE===0){saute=true;}
      else if(paralysieE===2){paralyse=true;paralysieE=-10;}
      paralysieE+=1;
    }else if(t.rapid){
      rapideE+=1;
      if(rapideE<5){/* ordinaire */}
      else if(rapideE<8){saute=true;}
      else if(rapideE===8){rapide=true;}
      else if(rapideE<14){/* ordinaire, intervalle réduit */}
      else{rapide=false;rapideE=0;}
    }else if(t.grower){
      croiss+=1;
      mult=1+Math.floor(croiss/2)*CROISSANCE_PAS_V1;
    }
    if(!saute)pv-=Math.min(pv,degats*mult);
    if(pv>0&&tick>0)pv-=Math.min(pv,tick);
    if(pv<=0)return{mort:true,tMort:temps,tempsKill:0,pv:0,tDernier:temps};
    if(paralyse)tuer+=PARALYSIE_SEC_V1;
    if(t.rapid&&rapide)intervalle=Math.max(.1,I*RAPIDE_INTERVALLE_V1);
    temps+=intervalle;
  }
  return{repli:true};
}
