/*
 * Équipement modulable (Norman, 2026-12-15 : « qu'il y ait suffisamment de place pour toutes les cases nécessaires une fois qu'on a tout débloqué, mais qu'on puisse choisir où placer chacune des pièces »).
 *
 *  - Bouton « Disposer » sous le titre Équipement : la grille passe en 6 colonnes × 6 rangées (36 places pour 5 pièces + seconde arme + Cube + 16 accessoires au plus) ; on GLISSE chaque case où l'on veut
 *    (une case posée sur une autre échange les deux places). « Remettre par défaut » rend la disposition d'origine ; « Terminé » ferme l'édition.
 *  - La disposition est une PRÉFÉRENCE DU COMPTE (règle n°6) : clé localStorage `soreal_idle_equip_dispo_v1` (JSON { v:1, pos:{ cle:[colonne,rangée] } }), recopiée sur le serveur par prefs-compte-v1.js.
 *    Sans cette clé, rien ne change : la mise en page d'origine (CSS) reste en vigueur.
 *  - Règle n°2 (aucun spoil) : on ne place QUE les cases qui existent déjà dans la page (le rendu n'en crée pas d'autres) ; la grille d'édition a toujours la même taille, quel que soit ce qui est débloqué.
 *  - Règle n°4 (aucun redessin visible) : la mise en page est posée par `appliquer(paperdoll)`, appelée sur le HTML neuf avant la comparaison du patch (ui-inventaire-v1.js) et après chaque redessin de la page
 *    (window.__SOREAL_IDLE_APRES_REDESSIN_V1__), dans la même tâche, sans minuterie.
 *
 * Clés des cases : head, chest, legs, boots, weapon, weapon2, cube, acc1…accN (ordre du rendu).
 */
(function(){
'use strict';
if(window.__SOREAL_IDLE_EQUIP_MODULABLE_V1__)return;

var CLE='soreal_idle_equip_dispo_v1';
var COLS=6,RANGEES=10;
var edition=false;
var glisse=null;

function lire(){
  try{
    var t=localStorage.getItem(CLE);
    if(!t)return null;
    var o=JSON.parse(t);
    return o&&o.v===1&&o.pos&&typeof o.pos==='object'?o:null;
  }catch(_e){return null;}
}
function ecrire(o){
  try{
    if(o)localStorage.setItem(CLE,JSON.stringify(o));
    else localStorage.removeItem(CLE);
  }catch(_e){}
}

function cleDe(n,indexAcc){
  var c=n.classList;
  if(c.contains('soreal-idle-v138-slot-cube'))return 'cube';
  var s=n.getAttribute('data-equip-slot-v180')||'';
  if(s==='accessory')return 'acc'+indexAcc;
  return s;
}

/* Les accessoires peuvent être groupés dans un bloc : on les remet à plat, case par case, pour pouvoir les placer un à un. */
function aplatir(pd){
  var blocs=pd.querySelectorAll(':scope>.soreal-idle-v138-acc-bloc');
  Array.prototype.forEach.call(blocs,function(b){
    while(b.firstChild)pd.insertBefore(b.firstChild,b);
    pd.removeChild(b);
  });
}

function cases(pd){
  var liste=[],ia=0;
  Array.prototype.forEach.call(pd.children,function(n){
    if(!n.classList||!n.classList.contains('soreal-idle-v138-slot'))return;
    var acc=n.getAttribute('data-equip-slot-v180')==='accessory';
    if(acc)ia+=1;
    var k=cleDe(n,ia);
    if(k)liste.push({n:n,k:k});
  });
  return liste;
}

/*
 * Disposition (Norman, 2026-12-15) : le corps est IMPOSÉ et garde de grandes cases ; seuls les ACCESSOIRES se déplacent, sur les places libres tout AUTOUR du corps, y compris de part et d'autre de la tête.
 * Grille commune de 6 colonnes × 10 rangées d'unités : une case du corps occupe 2 × 2 unités, un accessoire 1. Le corps (colonnes 3-4) : Casque, Torse, Pantalon, Bottes. L'Arme est à hauteur du Torse (main droite),
 * la Seconde arme à hauteur du Torse de l'autre côté (main gauche) et le Cube en dessous de l'Arme.
 * Règle n°2 : seules les cases PRÉSENTES prennent de la place. Sans Seconde arme ni Cube, leurs emplacements sont libres pour les accessoires (rien ne laisse deviner qu'ils existeront) ; quand ils apparaissent,
 * les accessoires qui s'y trouvaient se décalent vers la première place libre. Aucune place n'indique un nombre maximal d'accessoires.
 */
var CORPS={weapon2:[1,4],head:[3,2],weapon:[5,4],chest:[3,4],cube:[5,6],legs:[3,6],boots:[3,8]};
var presentes={};
function occupe(c,r){
  for(var k in CORPS){if(!presentes[k])continue;var p=CORPS[k];if(c>=p[0]&&c<p[0]+2&&r>=p[1]&&r<p[1]+2)return true;}
  return false;
}
/* Ordre de remplissage par défaut : côtés de la tête, haut, puis les côtés plus bas, puis le bas. (Les places prises par une case présente sont sautées.) */
var ORDRE=(function(){
  var l=[],c,r;
  for(r=2;r<=3;r+=1){l.push([2,r]);l.push([1,r]);}
  for(r=2;r<=3;r+=1){l.push([5,r]);l.push([6,r]);}
  for(c=1;c<=COLS;c+=1)l.push([c,1]);
  for(r=4;r<=9;r+=1)for(c=1;c<=2;c+=1)l.push([c,r]);
  for(r=4;r<=9;r+=1)for(c=5;c<=6;c+=1)l.push([c,r]);
  for(c=1;c<=COLS;c+=1)l.push([c,RANGEES]);
  return l;
})();
function estAcc(k){return /^acc\d+$/.test(k);}
function cle2(p){return p[0]+','+p[1];}
function libre(p){return p&&p.length===2&&p[0]>=1&&p[0]<=COLS&&p[1]>=1&&p[1]<=RANGEES&&!occupe(p[0],p[1]);}

/* Position de chaque accessoire : celle enregistrée si elle est valide et libre, sinon la première place libre. */
function resoudre(liste,dispo){
  var prises={},res={};
  var saved=(dispo&&dispo.pos)||{};
  var accs=liste.filter(function(e){return estAcc(e.k);});
  accs.forEach(function(e){
    var p=saved[e.k];
    if(libre(p)&&!prises[cle2(p)]){res[e.k]=[p[0]|0,p[1]|0];prises[cle2(p)]=1;}
  });
  accs.forEach(function(e){
    if(res[e.k])return;
    for(var i=0;i<ORDRE.length;i+=1)if(!occupe(ORDRE[i][0],ORDRE[i][1])&&!prises[cle2(ORDRE[i])]){res[e.k]=ORDRE[i].slice();prises[cle2(ORDRE[i])]=1;return;}
  });
  return res;
}

function styleBase(s){
  s.width='100%';s.height='100%';s.minWidth='0';s.minHeight='0';s.maxWidth='none';s.margin='0';s.aspectRatio='auto';s.justifySelf='stretch';s.alignSelf='stretch';s.boxSizing='border-box';
}

function appliquer(pd){
  if(!pd||!pd.classList||!pd.classList.contains('soreal-idle-v138-paperdoll'))return;
  var dispo=lire();
  aplatir(pd);
  var liste=cases(pd);
  presentes={};liste.forEach(function(e){presentes[e.k]=true;});
  var pos=resoudre(liste,dispo);
  liste.forEach(function(e){
    e.n.setAttribute('data-eq-cle',e.k);
    var s=e.n.style;
    if(estAcc(e.k)){
      var p=pos[e.k];if(!p)return;
      styleBase(s);
      s.gridColumn=String(p[0]);s.gridRow=String(p[1]);
    }else if(CORPS[e.k]){
      styleBase(s);
      s.gridColumn=CORPS[e.k][0]+' / span 2';s.gridRow=CORPS[e.k][1]+' / span 2';
    }
  });
  pd.setAttribute('data-eq-perso','1');
  var colonnes='repeat('+COLS+',minmax(0,1fr))';
  pd.style.display='grid';pd.style.gridTemplateColumns=colonnes;pd.style.gridTemplateRows='none';pd.style.gridTemplateAreas='none';pd.style.gridAutoRows='auto';
  pd.style.gap='5px';pd.style.maxWidth='300px';pd.style.margin='0 auto';pd.style.width='100%';pd.style.alignItems='stretch';pd.style.justifyContent='stretch';
  pd.style.setProperty('--eq-modele',colonnes);
  /* Une unité par place (invisible hors édition) : chaque rangée garde la hauteur d'une unité ; les places libres sont pointillées pendant l'édition. */
  Array.prototype.forEach.call(pd.querySelectorAll(':scope>.eq-cellule-v1'),function(c){pd.removeChild(c);});
  for(var r=RANGEES;r>=1;r-=1)for(var c=COLS;c>=1;c-=1){
    var d=document.createElement('div');
    d.className='eq-cellule-v1'+(occupe(c,r)?' eq-corps-v1':'');d.setAttribute('aria-hidden','true');d.setAttribute('data-eq-cle','place-'+c+'-'+r);
    d.style.gridColumn=String(c);d.style.gridRow=String(r);
    pd.insertBefore(d,pd.firstChild);
  }
  if(edition)pd.setAttribute('data-eq-edition','1');else pd.removeAttribute('data-eq-edition');
}

function paperdolls(){return document.querySelectorAll('.soreal-idle-v138-equipment-sticky .soreal-idle-v138-paperdoll');}
function appliquerTout(){Array.prototype.forEach.call(paperdolls(),appliquer);majBarre();}

/* ---------- Barre d'édition (bouton « Disposer », puis « Remettre par défaut » et « Terminé ») ---------- */
function majBarre(){
  var sec=document.querySelector('.soreal-idle-v138-equipment-sticky');
  if(!sec)return;
  var b=sec.querySelector(':scope>.eq-barre-v1');
  if(!b){
    b=document.createElement('div');
    b.className='eq-barre-v1';b.setAttribute('data-morph-garder','');
    b.innerHTML='<button type="button" class="eq-bouton-v1" data-eq-act="editer">Disposer</button>'+
      '<span class="eq-aide-v1">Glisse chaque accessoire où tu veux.</span>'+
      '<button type="button" class="eq-bouton-v1" data-eq-act="defaut">Remettre par défaut</button>'+
      '<button type="button" class="eq-bouton-v1 eq-fin-v1" data-eq-act="fin">Terminé</button>';
    var titre=sec.querySelector(':scope>.soreal-idle-window-title-v31');
    if(titre&&titre.nextSibling)sec.insertBefore(b,titre.nextSibling);else sec.appendChild(b);
  }
  b.setAttribute('data-edition',edition?'1':'0');
}

function basculerEdition(on){
  edition=Boolean(on);
  appliquerTout();
}

function remettreDefaut(){
  ecrire(null);
  appliquerTout();
}

/* ---------- Glisser-déposer des cases (uniquement pendant l'édition) ---------- */
function dansEdition(t){return t&&t.closest?t.closest('.soreal-idle-v138-paperdoll[data-eq-edition]'):null;}

function cellule(x,y,pd){
  var cs=pd.querySelectorAll(':scope>.eq-cellule-v1:not(.eq-corps-v1)');
  for(var i=0;i<cs.length;i+=1){
    var r=cs[i].getBoundingClientRect();
    if(x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom){
      return [parseInt(cs[i].style.gridColumn,10),parseInt(cs[i].style.gridRow,10)];
    }
  }
  return null;
}

function surBas(ev){
  var barre=ev.target&&ev.target.closest?ev.target.closest('.eq-barre-v1'):null;
  if(barre)return;
  var pd=dansEdition(ev.target);
  if(!pd)return;
  ev.stopImmediatePropagation();
  if(ev.type!=='pointerdown'||(ev.button&&ev.button!==0))return;
  var n=ev.target.closest('.soreal-idle-v138-slot[data-equip-slot-v180="accessory"]');
  if(!n)return;
  ev.preventDefault();
  var r=n.getBoundingClientRect();
  glisse={n:n,pd:pd,id:ev.pointerId,dx:ev.clientX,dy:ev.clientY,ox:ev.clientX-r.left,oy:ev.clientY-r.top};
  n.classList.add('eq-glisse-v1');
  try{n.setPointerCapture(ev.pointerId);}catch(_e){}
}
function surMouvement(ev){
  if(!glisse||ev.pointerId!==glisse.id)return;
  ev.stopImmediatePropagation();
  glisse.n.style.transform='translate('+(ev.clientX-glisse.dx)+'px,'+(ev.clientY-glisse.dy)+'px)';
  var pd=glisse.pd;
  Array.prototype.forEach.call(pd.querySelectorAll(':scope>.eq-cellule-v1.eq-visee-v1'),function(c){c.classList.remove('eq-visee-v1');});
  var p=cellule(ev.clientX,ev.clientY,pd);
  if(p){
    var cs=pd.querySelectorAll(':scope>.eq-cellule-v1');
    for(var i=0;i<cs.length;i+=1)if(parseInt(cs[i].style.gridColumn,10)===p[0]&&parseInt(cs[i].style.gridRow,10)===p[1])cs[i].classList.add('eq-visee-v1');
  }
}
function surFin(ev){
  if(!glisse||ev.pointerId!==glisse.id)return;
  ev.stopImmediatePropagation();
  var g=glisse;glisse=null;
  g.n.classList.remove('eq-glisse-v1');g.n.style.transform='';
  try{g.n.releasePointerCapture(ev.pointerId);}catch(_e){}
  Array.prototype.forEach.call(g.pd.querySelectorAll(':scope>.eq-cellule-v1.eq-visee-v1'),function(c){c.classList.remove('eq-visee-v1');});
  if(ev.type==='pointercancel')return;
  var p=cellule(ev.clientX,ev.clientY,g.pd);
  if(!p)return;
  var dispo=lire()||{v:1,pos:{}};
  var liste=cases(g.pd);presentes={};liste.forEach(function(e){presentes[e.k]=true;});
  var pos=resoudre(liste,dispo);
  var k=g.n.getAttribute('data-eq-cle'),ancienne=pos[k];
  if(!k||!ancienne)return;
  if(p[0]===ancienne[0]&&p[1]===ancienne[1])return;
  /* Une case déjà là va à l'ancienne place de celle qu'on déplace (échange). */
  liste.forEach(function(e){if(e.k!==k&&pos[e.k]&&pos[e.k][0]===p[0]&&pos[e.k][1]===p[1])pos[e.k]=ancienne;});
  pos[k]=p;
  ecrire({v:1,pos:pos});
  appliquerTout();
}
function bloquer(ev){
  var pd=dansEdition(ev.target);
  if(!pd)return;
  if(ev.target.closest&&ev.target.closest('.eq-barre-v1'))return;
  ev.stopImmediatePropagation();
  ev.preventDefault();
}
function surClicBarre(ev){
  var b=ev.target&&ev.target.closest?ev.target.closest('[data-eq-act]'):null;
  if(!b)return;
  ev.stopImmediatePropagation();ev.preventDefault();
  var a=b.getAttribute('data-eq-act');
  if(a==='editer')basculerEdition(true);
  else if(a==='fin')basculerEdition(false);
  else if(a==='defaut')remettreDefaut();
}

window.addEventListener('pointerdown',surBas,true);
window.addEventListener('pointermove',surMouvement,true);
window.addEventListener('pointerup',surFin,true);
window.addEventListener('pointercancel',surFin,true);
['click','dblclick','mousedown','mouseup','touchstart','dragstart','contextmenu'].forEach(function(t){window.addEventListener(t,bloquer,true);});
window.addEventListener('click',surClicBarre,true);

(window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(function(){try{appliquerTout();}catch(_e){}});

window.__SOREAL_IDLE_EQUIP_MODULABLE_V1__={appliquer:appliquer,enEdition:function(){return edition;},actif:function(){return Boolean(lire());},majBarre:majBarre,lire:lire};
})();
