/*
 * SOREAL IDLE — cinq nouvelles morts de boss (Norman, 2026-10-28 : « maintenant il en faut des nouvelles dans ce style, mais pour les boss »). Même principe que les cinq morts du joueur (morts-joueur-nouvelles-v1.js) : des mises à mort
 * dessinées sur l'image du boss, chacune avec son propre son synthétisé, toutes différentes de l'éclatement en gros pixels déjà dans le jeu (victoire-boss-arcade-v1.js, apparition-boss-v1.js). Ici le boss ne revient PAS : l'image se vide,
 * le boss suivant arrive ensuite avec son apparition habituelle.
 *   eboulement : le boss se change en pierre, se fissure et s'écroule en blocs qui rebondissent ;     son : grondement de roche, craquements, chutes de blocs
 *   poussiere  : il se désagrège en poussière emportée par le vent, de gauche à droite ;               son : vent, grain qui frotte
 *   fonte      : il fond vers le sol en une flaque verdâtre qui bouillonne puis s'évapore ;            son : bulles, grésillement d'acide, « plop »
 *   foudre     : un éclair le traverse (négatif, os, étincelles), il noircit et tombe en étincelles ;   son : coup de tonnerre, crépitement électrique
 *   enfoncement: la terre tremble, il s'enfonce dans le sol qui se referme sur lui ;                    son : séisme, éboulis, gros choc sourd
 * Validées par Norman le 2026-10-28 puis branchées sur la mort des boss (ui-combat-1-v1.js, transitionMortBossIdleV61_) : à chaque victoire d'un combat d'au moins 5 s, tirage parmi ces cinq morts et l'éclatement en pixels d'avant, jamais deux fois la même d'affilée ;
 * la mort finie, la main passe à l'apparition du boss suivant. Page d'aperçu : cloudflare/tools/apercu-morts/.
 *   window.__SOREAL_IDLE_MORTS_BOSS_NOUVELLES_V1__ = { variantes, preparer(id,img,LW,LH), dessiner(id,c,t,cache,LW,LH), son(id), jouer(id,canvas,img,opts) }
 */
(function(){
'use strict';
if(window.__SOREAL_IDLE_MORTS_BOSS_NOUVELLES_V1__)return;

function rnd(s){var x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function cl(x,a,b){return x<a?a:x>b?b:x;}
function lisse(x){x=cl(x,0,1);return x*x*(3-2*x);}

var VARIANTES=[
  {id:'eboulement',nom:'Éboulement',duree:3.8,aide:'Le boss se change en pierre, se fissure et s’écroule en blocs.'},
  {id:'poussiere',nom:'Poussière',duree:3.4,aide:'Le boss se désagrège en poussière emportée par le vent.'},
  {id:'fonte',nom:'Fonte',duree:3.8,aide:'Le boss fond en une flaque verdâtre qui bouillonne puis s’évapore.'},
  {id:'foudre',nom:'Foudre',duree:3.6,aide:'Un éclair le traverse ; il noircit et retombe en étincelles.'},
  {id:'enfoncement',nom:'Enfoncement',duree:3.8,aide:'La terre tremble, le boss s’enfonce dans le sol qui se referme.'}
];

/* Mort SPÉCIALE d'un boss précis (jamais dans la file ci-dessus) : jouée à chaque mort de ce boss. Boss 106 : la perruque (Norman, 2026-11-12). */
var SPECIALES=[
  {id:'perruque',boss:106,nom:'Perruque',duree:4.6,aide:'Toute l’image du boss 106 s’écoule comme des mèches de cheveux ; le boss 107 apparaît derrière, dans le tas.'},
  {id:'dechirure',boss:114,nom:'Déchirure',duree:3.0,aide:'Le boss 114 se déchire de haut en bas comme une feuille de papier ; les deux moitiés s’écartent puis tombent.'},
  {id:'pancarte',boss:109,nom:'Pancarte',duree:3.1,aide:'Le boss 109 est une pancarte dont le pied reste fixe en bas : tout le reste bascule vers l’arrière et disparaît ; quand l’image n’est plus là, un petit pet de flamme sort du bas.'},
  {id:'evier',boss:108,nom:'Évier',duree:4.3,aide:'Le boss 108 se vide comme de l’eau dans un évier : l’image tourne en tourbillon et disparaît dans la bonde, avec le bruit de la vidange.'},
  /* Boss 129 et 130 (Norman, 2026-12-03 : « la même animation de mort (une nouvelle), comme si ils se dégonflaient avec un bruit de pet ») : même image, et pour le 130 une variante du bruit (id degonfle2). */
  {id:'degonfle',boss:129,nom:'Dégonflage',duree:2.4,aide:'Le boss 129 gonfle puis se dégonfle en pétant, et finit en peau toute plate.'},
  {id:'degonfle2',boss:130,nom:'Dégonflage',duree:2.4,aide:'Le boss 130 gonfle puis se dégonfle en pétant, et finit en peau toute plate.'}
];
function varianteDe(id){return VARIANTES.concat(SPECIALES).filter(function(x){return x.id===id;})[0];}
function specialeDuBoss(idBoss){return SPECIALES.filter(function(x){return x.boss===idBoss;})[0]||null;}

/* ---------- préparation ---------- */
function coupe(img,LW,LH,filtre){
  var cv=document.createElement('canvas');cv.width=LW;cv.height=LH;
  var c=cv.getContext('2d');
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  var ra=LW/LH,sx=0,sy=0,sw=iw,sh=ih;
  if(iw/ih>ra){sw=ih*ra;sx=(iw-sw)/2;}else{sh=iw/ra;sy=(ih-sh)/2;}
  c.drawImage(img,sx,sy,sw,sh,0,0,LW,LH);
  if(filtre){
    var d=c.getImageData(0,0,LW,LH),p=d.data;
    for(var i=0;i<p.length;i+=4){
      var g=p[i]*.3+p[i+1]*.59+p[i+2]*.11;
      if(filtre==='pierre'){var b=(rnd(i*.013)-.5)*34;var v=g*.82+b;p[i]=cl(v+8,0,255);p[i+1]=cl(v+4,0,255);p[i+2]=cl(v,0,255);}
      else if(filtre==='negatif'){p[i]=cl(255-p[i]*.6-40,0,255);p[i+1]=cl(255-p[i+1]*.45-20,0,255);p[i+2]=cl(255-p[i+2]*.2,0,255);}
      else if(filtre==='brule'){var v2=g*.18;p[i]=v2*1.2;p[i+1]=v2*.8;p[i+2]=v2*.7;}
    }
    c.putImageData(d,0,0);
  }
  return cv;
}
function cellules(cv,LW,LH,cell){
  var d=cv.getContext('2d').getImageData(0,0,LW,LH).data,out=[];
  for(var y=0;y<LH;y+=cell)for(var x=0;x<LW;x+=cell){
    var i=((y+(cell>>1))*LW+x+(cell>>1))*4;
    out.push({x:x,y:y,c:'rgb('+d[i]+','+d[i+1]+','+d[i+2]+')'});
  }
  return out;
}

function preparer(id,img,LW,LH){
  var k={img:coupe(img,LW,LH),LW:LW,LH:LH,sol:LH*.86};
  if(id==='eboulement'){
    k.pierre=coupe(img,LW,LH,'pierre');
    var n=6,pts=[];
    for(var j=0;j<=n;j++){pts.push([]);for(var i=0;i<=n;i++){
      var jx=(i===0||i===n)?0:(rnd(i*11+j*5)-.5)*.5,jy=(j===0||j===n)?0:(rnd(i*7+j*13+2)-.5)*.5;
      pts[j].push([(i+jx)/n*LW,(j+jy)/n*LH]);
    }}
    k.blocs=[];
    for(var jj=0;jj<n;jj++)for(var ii=0;ii<n;ii++){
      var poly=[pts[jj][ii],pts[jj][ii+1],pts[jj+1][ii+1],pts[jj+1][ii]];
      var cx=(poly[0][0]+poly[2][0])/2,cy=(poly[0][1]+poly[2][1])/2,s=jj*40+ii;
      k.blocs.push({poly:poly,cx:cx,cy:cy,haut:(poly[3][1]+poly[2][1])/2-(poly[0][1]+poly[1][1])/2,delai:(1-cy/LH)*.0+rnd(s)*.45+(LH-cy)/LH*.55,vx:(rnd(s+1)-.5)*70,rot:(rnd(s+2)-.5)*1.4});
    }
    /* Fissures = les VRAIES cassures (Norman, 2026-10-29 : « quand il casse, les morceaux ne correspondent pas aux fissures ») : chaque fissure suit une ligne de coupe de la grille des blocs (les mêmes points que les bords des blocs) ;
       elles courent sur la pierre l'une après l'autre, et à la fin tous les blocs sont dessinés par ces fissures : ce qui s'écroule est exactement ce qui était fendu. */
    k.fissures=[];
    for(var fj=1;fj<n;fj++)k.fissures.push({seg:pts[fj].slice(),debut:rnd(fj*3+1)*.45,sens:rnd(fj+9)>.5});
    for(var fi=1;fi<n;fi++){var col=[];for(var fk=0;fk<=n;fk++)col.push(pts[fk][fi]);k.fissures.push({seg:col,debut:rnd(fi*5+40)*.45,sens:rnd(fi+31)>.5});}
  }else if(id==='poussiere'){
    k.cells=cellules(k.img,LW,LH,3);
    k.cells.forEach(function(c,i){c.t=(c.x/LW)*1.55+(rnd(i*.7)-.5)*.5;c.vx=70+rnd(i*1.3)*150;c.vy=-30-rnd(i*1.9)*70+(rnd(i*2.3)-.5)*40;c.o=rnd(i*3.1)*6.28;});
  }else if(id==='fonte'){
    k.col=[];for(var x=0;x<LW;x+=2)k.col.push({d:rnd(x*.31)*.9+(Math.abs(x-LW/2)/LW)*.35,v:.55+rnd(x*.17+4)*.55,goutte:rnd(x*.43+2)>.82});
    var cv=document.createElement('canvas');cv.width=1;cv.height=1;var cx2=cv.getContext('2d');cx2.drawImage(k.img,0,LH-8,LW,8,0,0,1,1);var m=cx2.getImageData(0,0,1,1).data;k.moy='rgb('+m[0]+','+m[1]+','+m[2]+')';
  }else if(id==='foudre'){
    k.neg=coupe(img,LW,LH,'negatif');k.brule=coupe(img,LW,LH,'brule');
    k.cells=cellules(k.brule,LW,LH,3);
    k.cells.forEach(function(c,i){c.t=(c.y/LH)*.9+rnd(i*.7)*.5;c.vx=(rnd(i*1.3)-.5)*80;c.vy=-10+rnd(i*1.9)*40;});
  }else if(id==='perruque'){
    preparerPerruque(img,LW,LH,k);
  }else if(id==='dechirure'){
    preparerDechirure(LW,LH,k);
  }else if(id==='pancarte'||id==='degonfle'||id==='degonfle2'){
    /* rien à préparer : l'image entière est dessinée telle quelle */
  }else if(id==='evier'){
    preparerEvier(LW,LH,k);
  }else if(id==='enfoncement'){
    k.terre=[];for(var tx=0;tx<LW;tx+=4)k.terre.push(rnd(tx*.21)*6);
    k.poussieres=[];for(var p=0;p<70;p++)k.poussieres.push({x:(rnd(p*3)-.5)*LW*1.1+LW/2,v:20+rnd(p+1)*60,r:3+rnd(p+2)*9,t:rnd(p+5)*.9,d:(rnd(p+7)-.5)*50});
  }
  return k;
}

/* ---------- dessins ---------- */
var FOND='#0b0e17';
function vide(c,LW,LH,col){if(!col&&window.__SOREAL_IDLE_MORT_DERRIERE_ACTIF__){c.clearRect(0,0,LW,LH);return;}c.fillStyle=col||FOND;c.fillRect(0,0,LW,LH);}

function dessinerEboulement(c,t,k,LW,LH){
  var T_PIERRE=.7,T_FISSURE=1.3,T_CHUTE=3.1,sol=k.sol;
  vide(c,LW,LH);
  var tremble=(t>T_PIERRE&&t<T_CHUTE)?(rnd(Math.floor(t*40))-.5)*(t<T_FISSURE?2:4):0;
  if(t<T_FISSURE+.05){
    c.save();c.translate(tremble,0);
    c.drawImage(k.img,0,0);
    c.globalAlpha=lisse(t/T_PIERRE);c.drawImage(k.pierre,0,0);c.globalAlpha=1;
    if(t>T_PIERRE){
      var u=lisse((t-T_PIERRE)/(T_FISSURE-T_PIERRE));
      c.strokeStyle='rgba(20,18,16,.9)';c.lineWidth=1.8;
      k.fissures.forEach(function(f){
        var seg=f.sens?f.seg:f.seg.slice().reverse();   /* chaque fissure part d'un bout ou de l'autre */
        var vis=1+cl((u-f.debut)/(1-f.debut),0,1)*(seg.length-1);c.beginPath();c.moveTo(seg[0][0],seg[0][1]);
        for(var i=1;i<seg.length;i++){if(i<=vis)c.lineTo(seg[i][0],seg[i][1]);else if(i-1<vis){var r=vis-(i-1);c.lineTo(seg[i-1][0]+(seg[i][0]-seg[i-1][0])*r,seg[i-1][1]+(seg[i][1]-seg[i-1][1])*r);break;}}
        c.stroke();
      });
    }
    c.restore();
    return;
  }
  var tt=t-T_FISSURE;
  for(var q=0;q<k.blocs.length;q++){
    var b=k.blocs[q],a=tt-b.delai*.9;
    var dx=0,dy=0,rot=0,alpha=1;
    if(a>0){
      /* chute avec rebond sur le sol, puis le bloc reste en tas jusqu'à ce que le tas s'efface */
      var g=520,y=g*a*a/2,max=Math.max(0,sol-(b.cy+b.haut/2)-(rnd(q)*14));
      if(y<max){dy=y;rot=b.rot*a*.5;}
      else{var tc=Math.sqrt(2*max/g),ar=a-tc,v=g*tc*.32;var yr=Math.max(0,v*ar-g*ar*ar/2);dy=max-yr;if(yr<=0&&ar>.5)dy=max;rot=b.rot*tc*.5;}
      dx=b.vx*Math.min(a,.9);
    }
    if(t>T_CHUTE)alpha=cl(1-(t-T_CHUTE)/.7,0,1);
    if(alpha<=0)continue;
    c.save();c.globalAlpha=alpha;c.translate(b.cx+dx,b.cy+dy);c.rotate(rot);c.translate(-b.cx,-b.cy);
    c.beginPath();c.moveTo(b.poly[0][0],b.poly[0][1]);for(var i=1;i<4;i++)c.lineTo(b.poly[i][0],b.poly[i][1]);c.closePath();
    c.save();c.clip();c.drawImage(k.pierre,0,0);c.restore();
    c.strokeStyle='rgba(15,13,12,.85)';c.lineWidth=1.4;c.stroke();c.restore();
  }
  c.globalAlpha=1;
  /* nuages de poussière à chaque chute */
  for(var n=0;n<14;n++){
    var tn=.2+n*.17,age=tt-tn;if(age<0||age>1.1)continue;
    c.fillStyle='rgba(170,160,145,'+((1-age/1.1)*.28).toFixed(2)+')';c.beginPath();c.arc(LW*(.12+rnd(n*3)*.76),sol-6-age*16,10+age*22,0,Math.PI*2);c.fill();
  }
}

function dessinerPoussiere(c,t,k,LW,LH){
  vide(c,LW,LH);
  var DUREE=3.4;
  for(var i=0;i<k.cells.length;i++){
    var p=k.cells[i],a=t-p.t;
    if(a<0){c.fillStyle=p.c;c.fillRect(p.x,p.y,3,3);continue;}
    var vie=1.5;if(a>vie)continue;
    var u=a/vie,x=p.x+p.vx*a*(0.4+u)+Math.sin(a*5+p.o)*6,y=p.y+p.vy*a+u*u*30;
    c.globalAlpha=1-u*u;c.fillStyle=p.c;c.fillRect(Math.round(x),Math.round(y),3,3);
  }
  c.globalAlpha=1;
  /* un voile de poussière claire, emporté lui aussi */
  var f=Math.max(0,Math.sin(Math.PI*cl((t-.4)/2.4,0,1)));
  c.fillStyle='rgba(190,175,150,'+(f*.1).toFixed(2)+')';c.fillRect(0,0,LW,LH);
  void DUREE;
}

function dessinerFonte(c,t,k,LW,LH){
  vide(c,LW,LH);
  var sol=LH,T_FIN=3.0;
  for(var x=0,i=0;x<LW;x+=2,i++){
    var col=k.col[i],m=cl((t-.2-col.d)/(1.7/col.v),0,1),lis=m*m*(3-2*m);
    var h=Math.max(1,LH*(1-lis*.97));
    c.drawImage(k.img,x,0,2,LH,x,sol-h,2,h);
    if(lis>0){c.fillStyle='rgba(110,230,70,'+(lis*.42).toFixed(2)+')';c.fillRect(x,sol-h,2,h);}
    if(col.goutte&&lis>.15&&lis<.98){
      /* une coulée qui s'étire sous le boss */
      var l=lis*LH*.25;c.fillStyle='rgba(120,235,80,.8)';c.fillRect(x,sol-h-l*0+h*0,2,0);
      c.fillStyle='rgba(120,235,80,'+(.55*(1-lis*.6)).toFixed(2)+')';c.fillRect(x,sol-h,2,l*.8);
    }
  }
  /* la flaque : grossit puis s'évapore, avec des bulles qui éclatent */
  var fl=lisse(cl((t-.7)/1.6,0,1))*(1-lisse(cl((t-2.4)/(T_FIN-2.4+.5),0,1)));
  if(fl>0.01){
    var g=c.createRadialGradient(LW/2,sol,2,LW/2,sol,LW*.55);g.addColorStop(0,'rgba(140,255,90,'+(.85*fl).toFixed(2)+')');g.addColorStop(.7,'rgba(60,170,50,'+(.7*fl).toFixed(2)+')');g.addColorStop(1,'rgba(30,90,30,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(LW/2,sol-2,LW*.55*Math.min(1,fl*1.4),LH*.07+fl*LH*.05,0,0,Math.PI*2);c.fill();
    for(var b=0;b<18;b++){
      var age=((t*1.4+rnd(b*3))%1),bx=LW*(.18+rnd(b*5)*.64),by=sol-6-age*14;
      c.strokeStyle='rgba(210,255,170,'+(fl*(1-age)*.9).toFixed(2)+')';c.lineWidth=1;c.beginPath();c.arc(bx,by,2+rnd(b)*4*age,0,Math.PI*2);c.stroke();
    }
  }
  /* vapeur au-dessus de la flaque en fin de mort */
  if(t>2.3){
    for(var v=0;v<10;v++){var av=(t-2.3+rnd(v)*.6),yv=sol-av*34,al=Math.max(0,(1-(t-2.3)/1.2)*.18);c.fillStyle='rgba(200,255,190,'+al.toFixed(2)+')';c.beginPath();c.arc(LW*(.2+rnd(v*7)*.6)+Math.sin(av*4+v)*6,yv,8+av*10,0,Math.PI*2);c.fill();}
  }
}

function eclair(c,x0,y0,x1,y1,larg,graine){
  var pts=[[x0,y0]],n=9;
  for(var i=1;i<n;i++){var u=i/n;pts.push([x0+(x1-x0)*u+(rnd(graine+i)-.5)*34,y0+(y1-y0)*u+(rnd(graine+i*3)-.5)*8]);}
  pts.push([x1,y1]);
  c.lineJoin='round';c.lineCap='round';
  c.strokeStyle='rgba(120,160,255,.55)';c.lineWidth=larg*4;c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);});c.stroke();
  c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=larg;c.beginPath();pts.forEach(function(p,i){if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);});c.stroke();
}
function dessinerFoudre(c,t,k,LW,LH){
  var T_ELEC=1.1,T_NOIR=1.5,T_FIN=3.4;
  vide(c,LW,LH);
  if(t<T_ELEC){
    var f=Math.floor(t*22),neg=f%2===1&&t>.1;
    c.save();c.translate((rnd(f)-.5)*6,(rnd(f+5)-.5)*4);
    c.drawImage(neg?k.neg:k.img,0,0);
    c.restore();
    if(t<.12){c.fillStyle='rgba(255,255,255,'+(1-t/.12).toFixed(2)+')';c.fillRect(0,0,LW,LH);}
    /* l'éclair principal puis des arcs qui sautent sur le corps */
    eclair(c,LW*(.45+rnd(f)*.1),0,LW*.5,LH*.55,3,f*7);
    for(var a=0;a<4;a++){var gi=f*13+a*31;eclair(c,LW*rnd(gi),LH*rnd(gi+1),LW*rnd(gi+2),LH*rnd(gi+3),1.4,gi);}
  }else if(t<T_NOIR){
    var u=(t-T_ELEC)/(T_NOIR-T_ELEC);
    c.drawImage(k.img,0,0);c.globalAlpha=lisse(u);c.drawImage(k.brule,0,0);c.globalAlpha=1;
    c.fillStyle='rgba(255,120,40,'+((1-u)*.25).toFixed(2)+')';c.fillRect(0,0,LW,LH);
    if(rnd(Math.floor(t*30))>.5)eclair(c,rnd(Math.floor(t*30)+1)*LW,0,LW*.5,LH*.5,1.4,Math.floor(t*30)*3);
  }else if(t<T_FIN){
    /* le boss noirci retombe en cendres et en étincelles, de haut en bas */
    var tt=t-T_NOIR;
    for(var i=0;i<k.cells.length;i++){
      var p=k.cells[i],ag=tt-p.t*.8;
      if(ag<0){c.fillStyle=p.c;c.fillRect(p.x,p.y,3,3);continue;}
      if(ag>1.2)continue;
      var x=p.x+p.vx*ag,y=p.y+p.vy*ag+260*ag*ag;
      c.globalAlpha=1-ag/1.2;
      c.fillStyle=ag<.35&&rnd(i)>.4?'#ffcf5a':p.c;c.fillRect(Math.round(x),Math.round(y),3,3);
    }
    c.globalAlpha=1;
  }
}

function dessinerEnfoncement(c,t,k,LW,LH){
  var T_TREMBLE=.8,T_SENFONCE=2.4,T_FIN=3.8,sol=k.sol;
  vide(c,LW,LH,'#0b0e17');
  var sec=0;if(t<T_SENFONCE+.3)sec=(rnd(Math.floor(t*45))-.5)*(t<T_TREMBLE?5:8)*(1-cl((t-T_SENFONCE)/.3,0,1));
  var sink=t<T_TREMBLE?0:Math.pow(cl((t-T_TREMBLE)/(T_SENFONCE-T_TREMBLE),0,1),1.6);
  c.save();c.translate(sec,0);
  /* le boss : seule la partie au-dessus du sol est visible */
  c.save();c.beginPath();c.rect(0,0,LW,sol);c.clip();
  c.drawImage(k.img,0,sink*(sol+4));   /* il descend assez pour disparaître entièrement sous la ligne du sol */
  c.restore();
  /* le sol : bande de terre au bord irrégulier, qui se fissure puis se referme */
  var ouvert=t<T_SENFONCE?1:1-lisse((t-T_SENFONCE)/.6);
  c.fillStyle='#3a2a1a';c.fillRect(0,sol,LW,LH-sol);
  c.fillStyle='#5a4128';for(var i=0;i<k.terre.length;i++)c.fillRect(i*4,sol-k.terre[i]*(.4+.6*ouvert),4,k.terre[i]*(.4+.6*ouvert)+3);
  c.restore();
  /* fissure sombre autour du boss qui s'enfonce, qui se referme à la fin */
  if(t>T_TREMBLE&&t<T_SENFONCE+.8){c.fillStyle='rgba(8,5,3,'+(ouvert*.8).toFixed(2)+')';c.fillRect(LW*.1,sol-2,LW*.8,5);}
  /* poussière qui jaillit, puis retombe */
  for(var p=0;p<k.poussieres.length;p++){
    var q=k.poussieres[p],age=t-(q.t+.1);if(age<0||age>1.8)continue;
    c.fillStyle='rgba(165,145,115,'+((1-age/1.8)*.35).toFixed(2)+')';c.beginPath();c.arc(q.x+q.d*age,sol-4-q.v*age,q.r*(.6+age*.9),0,Math.PI*2);c.fill();
  }
  /* un petit tertre à l'endroit où il a disparu */
  if(t>T_SENFONCE){var m=lisse((t-T_SENFONCE)/.6)*(1-lisse((t-3.2)/.6));c.fillStyle='rgba(90,66,40,'+m.toFixed(2)+')';c.beginPath();c.ellipse(LW/2,sol,LW*.12,LH*.03*m,0,Math.PI,0);c.fill();}
}

/*
 * Mort SPÉCIALE du boss 106, la perruque (Norman, 2026-11-12 : « une perruque qui tombe en cheveux sur le sol, ce qui laisse place au boss 107 » ; puis « toute l'image tombe comme des cheveux, pas juste les cheveux »).
 * TOUTE l'image du 106 devient des cheveux : elle est coupée en fines colonnes (2 px) regroupées en MÈCHES qui se détachent l'une après l'autre (au hasard, avec une légère vague de gauche à droite), puis tombent en s'accélérant en ondulant le long de leur
 * longueur, comme des mèches qui glissent ; en bas, un tas de cheveux dorés grossit. Derrière, la photo du 107 (calque transparent, voir jouerSurHote) : à mesure que les mèches tombent, il apparaît, le tas se fond dans le sien. Aucun texte : que des pixels de l'image.
 */
function preparerPerruque(img,LW,LH,k){
  var cols=[],n=0,x=0,mecheId=0;
  /* mèches FINES de 1 à 3 colonnes (2 à 6 px) : même retard, même vitesse, même ondulation, à peine décalées entre elles */
  while(x<LW){
    var nb=1+Math.floor(rnd(mecheId*7.7+1)*3),lock={d:.3+rnd(mecheId*1.9+5)*1.9,v:.65+rnd(mecheId*3.3+2)*.95,ph:rnd(mecheId*5.1+9)*6.28,sw:.55+rnd(mecheId*2.7+4)*.9};
    lock.d+=(x/LW)*.3;
    for(var j=0;j<nb&&x<LW;j++,x+=2){
      cols.push({x:x,d:lock.d+rnd(n*.37+x)*.05,v:lock.v*(.97+rnd(n*.71)*.06),ph:lock.ph+j*.04,sw:lock.sw,dr:(rnd(n*1.3+6)-.35)*.5});
      n++;
    }
    mecheId++;
  }
  k.cols=cols;k.pileX=LW*.62;
  /* quelques poils isolés, de la couleur du pixel d'où ils partent */
  var d=k.img.getContext('2d').getImageData(0,0,LW,LH).data;
  k.poils=[];
  for(var s=0;s<70;s++){
    var px=Math.floor(rnd(s*5.3+7)*LW),py=Math.floor(rnd(s*3.7+3)*LH*.8),i=(py*LW+px)*4;
    k.poils.push({x:px,y:py,d:.4+rnd(s*1.9)*1.9,l:LH*(.03+rnd(s+17)*.04),v:LH*(.5+rnd(s+19)*.5),sw:(rnd(s+23)-.5)*LW*.06,ph:rnd(s)*6.28,c:'rgb('+d[i]+','+d[i+1]+','+d[i+2]+')'});
  }
  /* mèches du tas (courbes dorées) */
  k.tas=[];
  for(var q=0;q<60;q++)k.tas.push({a:rnd(q*2.1+1),b:rnd(q*3.7+2),c:rnd(q*5.3+3),l:.5+rnd(q+8)*.8});
}
function dessinerPerruque(c,t,k,LW,LH){
  vide(c,LW,LH);
  var G=LH*2.6,i,SEG=8;
  /* avant la chute : toute l'image frémit */
  var amp=t<.5?lisse(t/.15)*1.6:lisse((.9-t)/.4)*1.2;
  var jx=Math.sin(t*61)*Math.max(0,amp),jy=Math.cos(t*43)*Math.max(0,amp)*.5;
  var fondu=1-lisse((t-3.6)/.9);
  /* le tas de cheveux, derrière les mèches qui tombent */
  var haut=lisse((t-1.3)/2.0)*LH*.075;
  if(haut>.5&&fondu>0){
    c.save();c.globalAlpha=fondu;
    var cx=k.pileX,sol=k.sol,larg=LW*.27;
    c.beginPath();c.moveTo(cx-larg,sol+LH*.04);
    c.quadraticCurveTo(cx-larg*.5,sol-haut*.9,cx,sol-haut);c.quadraticCurveTo(cx+larg*.55,sol-haut*.9,cx+larg,sol+LH*.04);c.closePath();
    c.globalAlpha=fondu*.8;c.fillStyle='#b3832a';c.fill();c.globalAlpha=fondu;
    c.lineCap='round';
    for(i=0;i<k.tas.length;i++){
      var m=k.tas[i],sx=cx-larg*.85+m.a*larg*1.7,sy=sol+LH*.02-m.b*haut*(1-Math.abs(m.a-.5)*1.4),ln=larg*.38*m.l;
      c.strokeStyle=m.c>.5?'#f2c744':'#9a6a1a';c.lineWidth=1;
      c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(sx+ln*.5,sy-haut*.25*m.c,sx+ln,sy+haut*.05);c.stroke();
    }
    c.restore();
  }
  /* les mèches : colonnes par segments de 8 px (l'ondulation varie le long de la mèche) */
  c.save();
  for(i=0;i<k.cols.length;i++){
    var co=k.cols[i],tt=t-co.d,dy=0,off=0;
    if(tt>0){dy=.5*G*co.v*tt*tt;}
    if(dy>LH*1.05)continue;
    for(var ys=0;ys<LH;ys+=SEG){
      var yd=ys+dy;if(yd>LH)break;
      /* ondulation le long de la mèche, qui s'amplifie avec la chute, + dérive de côté + léger gauchissement : une mèche, pas une lamelle */
      var ond=tt>0?(Math.sin(tt*5.5+ys/LH*9+co.ph)*LW*.032*co.sw+co.dr*LW*.05*tt*(ys/LH+.3))*Math.min(1,tt*1.6):0;
      /* la tête de la mèche est effilée et fondue : étroite et transparente en haut, pleine plus bas */
      var tete=tt>0?Math.min(1,ys/46):1,larg2=tt>0?.7+.8*tete:2;
      c.globalAlpha=tt>0?Math.min(1,.15+tete*.95):1;
      c.drawImage(k.img,co.x,ys,2,SEG,co.x+ond+(tt>0?(2-larg2)/2:jx),yd+(tt>0?0:jy),larg2,SEG);
    }
  }
  c.restore();
  /* poils isolés */
  c.save();c.lineCap='round';
  for(i=0;i<k.poils.length;i++){
    var po=k.poils[i],pt=t-po.d;if(pt<=0)continue;
    var py2=po.y+po.v*pt*(1+pt*.9),px2=po.x+Math.sin(pt*5+po.ph)*po.sw;
    if(py2>LH)continue;
    c.globalAlpha=.9;c.strokeStyle=po.c;c.lineWidth=.9;
    c.beginPath();c.moveTo(px2,py2);c.quadraticCurveTo(px2+Math.sin(pt*5+po.ph)*po.l*.5,py2+po.l*.5,px2,py2+po.l);c.stroke();
  }
  c.restore();
}

/*
 * Mort SPÉCIALE du boss 114, la déchirure (Norman, 2026-11-14 : « je veux qu'il se déchire comme une feuille de papier » ; refaite de zéro le même jour : « une simple déchirure »).
 * Rien d'autre qu'une déchirure : l'image est une feuille, une fente en zigzag la parcourt de haut en bas (bords blancs et fibreux), les deux moitiés s'écartent un peu comme un V, puis tombent et s'effacent. Le bruit est calé sur la fente
 * (voir « dechirure » dans construireSon) : il dure exactement le temps de la déchirure. Aucun texte : que des pixels de l'image.
 */
var DECH_T0=.3,DECH_TFENTE=1.3,DECH_TCHUTE=1.45,DECH_FIN=3.0;
function preparerDechirure(LW,LH,k){
  var pas=3,n=Math.ceil(LH/pas)+1,chemin=[],x=LW*.5,v=0;
  for(var i=0;i<n;i++){
    v=cl(v*.55+(rnd(i*3.7+1)-.5)*pas*2.4,-pas*2.2,pas*2.2);x=cl(x+v+(LW*.5-x)*.03,LW*.38,LW*.62);   /* marche au hasard, rappelée vers le milieu */
    chemin.push(x);
  }
  k.pas=pas;k.chemin=chemin;
  k.dentG=[];k.dentD=[];   /* chaque bord est légèrement différent : le papier se déchire en fibres */
  for(var j=0;j<n;j++){k.dentG.push(rnd(j*5.3+2)*2.4);k.dentD.push(rnd(j*7.1+9)*2.4);}
}
/* contour d'une moitié (cote -1 gauche, +1 droite) jusqu'à la hauteur « haut » : le long de la déchirure puis le long des bords de l'image */
function contourDechirure(c,k,cote,haut,LW){
  var n=Math.min(k.chemin.length-1,Math.ceil(haut/k.pas)),dent=cote<0?k.dentG:k.dentD;
  c.beginPath();
  c.moveTo(cote<0?0:LW,0);
  c.lineTo(k.chemin[0]+cote*dent[0],0);
  for(var i=1;i<=n;i++)c.lineTo(k.chemin[i]+cote*dent[i],Math.min(haut,i*k.pas));
  c.lineTo(cote<0?0:LW,Math.min(haut,n*k.pas));
  c.closePath();
}
function bordDechirure(c,k,cote,haut){
  var n=Math.min(k.chemin.length-1,Math.ceil(haut/k.pas)),dent=cote<0?k.dentG:k.dentD;
  c.save();c.lineJoin='round';c.strokeStyle='#f2ecdf';c.lineWidth=1.7;
  c.beginPath();c.moveTo(k.chemin[0]+cote*dent[0],0);
  for(var i=1;i<=n;i++)c.lineTo(k.chemin[i]+cote*dent[i],Math.min(haut,i*k.pas));
  c.stroke();c.restore();
}
function dessinerDechirure(c,t,k,LW,LH){
  vide(c,LW,LH);
  if(t<DECH_T0){c.drawImage(k.img,0,0);return;}
  var p=lisse((t-DECH_T0)/(DECH_TFENTE-DECH_T0)),haut=p*LH,tipY=Math.min(haut,LH),tipX=k.chemin[Math.min(k.chemin.length-1,Math.round(tipY/k.pas))];
  var ouv=lisse((t-DECH_T0)/(DECH_TFENTE+.2-DECH_T0))*.26;            /* ouverture du V (radians) */
  var chute=Math.max(0,t-DECH_TCHUTE),fondu=1-lisse((t-2.35)/(DECH_FIN-2.35));
  /* la partie encore intacte sous la pointe de la déchirure */
  if(haut<LH-1){c.save();c.beginPath();c.rect(0,haut,LW,LH-haut);c.clip();c.drawImage(k.img,0,0);c.restore();}
  for(var cote=-1;cote<=1;cote+=2){
    c.save();c.globalAlpha=fondu;
    var px=tipX+cote*LW*.16*chute,py=tipY+LH*.55*chute*chute;
    c.translate(px,py);c.rotate(cote*(ouv+chute*.35));c.translate(-tipX,-tipY);
    contourDechirure(c,k,cote,tipY,LW);c.save();c.clip();c.drawImage(k.img,0,0);c.restore();
    bordDechirure(c,k,cote,tipY);
    c.restore();
  }
}

/*
 * Mort SPÉCIALE du boss 108, l'évier (Norman, 2026-11-21 : « je veux qu'il se vide comme de l'eau dans un évier avec le son qui colle bien »).
 * Toute l'image est de l'eau : une bonde apparaît en bas, le niveau se retire vers elle (rayon de l'eau W qui rétrécit lentement puis de plus en plus vite, comme une vraie vidange) et l'eau tourne de plus en plus fort, plus vite près de la bonde.
 * Chaque pixel est lu dans l'image d'origine à l'endroit où l'eau l'a emporté (rotation + contraction autour de la bonde) : l'image se tord en spirale et se fait aspirer. Le son est calé sur ces mêmes temps (voir « evier » dans construireSon) :
 * grondement et glou-glou de plus en plus rapides, aspiration à la fin, dernier « glouk » quand W atteint 0 (à EVIER_TFIN), puis quelques gouttes. Aucun texte : que des pixels de l'image.
 */
var EVIER_T0=.5,EVIER_TFIN=3.5;
function preparerEvier(LW,LH,k){
  var d=k.img.getContext('2d').getImageData(0,0,LW,LH);
  k.src=new Uint32Array(d.data.buffer.slice(0));
  k.bx=LW*.5;k.by=LH*.64;
  var dx=Math.max(k.bx,LW-k.bx),dy=Math.max(k.by,LH-k.by);
  k.R=Math.sqrt(dx*dx+dy*dy)+2;
}
function dessinerEvier(c,t,k,LW,LH){
  vide(c,LW,LH);
  var bx=k.bx,by=k.by,R=k.R;
  var u=cl((t-EVIER_T0)/(EVIER_TFIN-EVIER_T0),0,1),W=R*(1-Math.pow(u,1.7)),ap=lisse(t/.6)*(1-lisse((t-3.85)/.45));
  var r0=Math.max(5,LW*.045);
  if(!k.sortie||k.sortie.width!==LW){k.sortie=c.createImageData(LW,LH);}
  var out=new Uint32Array(k.sortie.data.buffer),src=k.src,i=0,x,y;
  /* l'eau se met à tourner : l'angle total grandit avec le temps, de plus en plus vite au fond */
  var A=u*u*10.5+(t<EVIER_T0?lisse(t/EVIER_T0)*.25:.25),s=W>1?R/W:1e6;
  var frissonX=t<EVIER_T0?Math.sin(t*70)*lisse(t/.15)*(1-lisse((t-.3)/.2))*1.2:0;
  for(y=0;y<LH;y++){
    for(x=0;x<LW;x++,i++){
      var px=x-bx,py=y-by,r=Math.sqrt(px*px+py*py);
      if(W<=1||r>=W){out[i]=0;continue;}
      var f=1-r/W,ph=A*f*f*(1.4+1.1*f),cs=Math.cos(ph),sn=Math.sin(ph);
      var sx=Math.round(bx+(px*cs-py*sn)*s+frissonX),sy=Math.round(by+(px*sn+py*cs)*s);
      if(sx<0||sy<0||sx>=LW||sy>=LH){out[i]=0;continue;}
      var p=src[sy*LW+sx];
      /* l'eau qui tourne se teinte de bleu vers la bonde, avec une écume claire sur le bord du niveau */
      var rr=p&255,gg=(p>>8)&255,bb=(p>>16)&255,aa=p>>>24,te=u*.28*f;
      rr=rr*(1-te);gg=gg*(1-te*.4)+10*te;bb=bb+(255-bb)*te*.5;
      var bord=W-r;if(bord<2.6&&u>0){var e=(1-bord/2.6)*.75;rr+=(235-rr)*e;gg+=(245-gg)*e;bb+=(255-bb)*e;}
      out[i]=((aa<<24)|(bb<<16)|(gg<<8)|rr)>>>0;
    }
  }
  c.putImageData(k.sortie,0,0);
  /* sillage clair en spirale sur l'eau qui tourne (quelques traits qui suivent le tourbillon) */
  if(W>8){
    c.save();c.lineCap='round';
    for(var b=0;b<5;b++){
      var off=b*1.2566+t*(1.2+u*7.5);c.strokeStyle='rgba(225,240,255,'+(.22*Math.min(1,W/R*2)).toFixed(2)+')';c.lineWidth=1.1;c.beginPath();
      for(var q=0;q<=22;q++){var fr=q/22,rad=W*(.12+.86*fr),an=off+(1-fr)*(1.5+u*7);var xx=bx+Math.cos(an)*rad,yy=by+Math.sin(an)*rad;if(q)c.lineTo(xx,yy);else c.moveTo(xx,yy);}
      c.stroke();
    }
    c.restore();
  }
  /* la bonde : un trou sombre cerclé de métal, au centre du tourbillon */
  if(ap>.01){
    c.save();c.globalAlpha=ap;
    c.fillStyle='#9fb0c4';c.beginPath();c.ellipse(bx,by,r0*1.55,r0*1.55*.62,0,0,Math.PI*2);c.fill();
    c.fillStyle='#10151f';c.beginPath();c.ellipse(bx,by,r0*1.2,r0*1.2*.62,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#c8d6e6';c.lineWidth=1;c.beginPath();c.ellipse(bx,by,r0*1.55,r0*1.55*.62,0,0,Math.PI*2);c.stroke();
    c.restore();
  }
  /* dernières bulles et gouttes qui dansent autour de la bonde après la vidange */
  if(t>EVIER_TFIN-.1){
    for(var g=0;g<6;g++){
      var ag=t-EVIER_TFIN-.05-g*.09;if(ag<0||ag>.55)continue;
      c.strokeStyle='rgba(210,235,255,'+((1-ag/.55)*.8).toFixed(2)+')';c.lineWidth=1;c.beginPath();c.arc(bx+(rnd(g*3+1)-.5)*r0*3,by-ag*18*(.6+rnd(g)),1.5+rnd(g+4)*2.5,0,Math.PI*2);c.stroke();
    }
  }
}

/*
 * Mort SPÉCIALE du boss 109, la pancarte (Norman, 2026-11-21 : « l'image tombe comme une pancarte, un petit pet de flamme vient du bas quand l'image n'est plus à l'écran » ; puis « le bas reste fixe et c'est tout le reste qui tombe en arrière »).
 * L'image est une pancarte POSÉE : son bord bas ne bouge jamais. Elle se balance un peu d'avant en arrière en craquant, le pied cède (PANC_T_CRAC), puis tout le reste bascule vers l'ARRIÈRE autour du bord bas, de plus en plus vite : chaque rangée de
 * l'image est projetée en perspective (plus elle est haute, plus elle s'éloigne et rétrécit), le haut descend vers le bas, l'image s'assombrit et finit à plat derrière, de profil : elle n'est plus à l'écran (PANC_T_SORTIE, un coup sourd en tombant).
 * C'est seulement APRÈS (PANC_T_FLAMME) qu'un petit pet de flamme jaillit du bas, brille un instant et s'éteint dans un filet de fumée. Le son est calé sur ces mêmes temps (voir « pancarte » dans construireSon). Aucun texte : que des pixels de l'image.
 */
var PANC_T_CRAC=.45,PANC_T_CHUTE=.9,PANC_GP=4.4,PANC_T_SORTIE=PANC_T_CHUTE+Math.sqrt(2*(Math.PI/2-.1)/PANC_GP),PANC_T_FLAMME=2.05,PANC_VIE_FLAMME=.95;
function dessinerPancarte(c,t,k,LW,LH){
  vide(c,LW,LH);
  var phi=0,sortie=t>=PANC_T_SORTIE;
  if(!sortie){
    if(t<PANC_T_CRAC)phi=Math.max(0,Math.sin(t*17)*.07*lisse(t/.3));                        /* se balance un peu vers l'arrière en craquant */
    else if(t<PANC_T_CHUTE){var u=(t-PANC_T_CRAC)/(PANC_T_CHUTE-PANC_T_CRAC);phi=.05*u*u+.05*lisse(u);}   /* le pied cède : elle penche */
    else{var ag=t-PANC_T_CHUTE;phi=Math.min(Math.PI/2,.1+.5*PANC_GP*ag*ag);}                /* chute vers l'arrière */
  }
  if(!sortie&&phi<=0.0001)c.drawImage(k.img,0,0);           /* pancarte droite : l'image telle quelle */
  else if(!sortie){
    /* projection d'une rangée à la hauteur h au-dessus du bord bas : recul z = h·sin(phi), hauteur h·cos(phi), perspective s = f/(f+z), l'œil étant au niveau du bord bas */
    var f=LH*2.4,sp=Math.sin(phi),cp=Math.cos(phi),cx=LW/2,pas=2,ys,yh=LH,sh=1,xh=0;
    var yBas=LH;
    var haut=0;
    c.save();
    for(ys=LH-pas;ys>=-pas;ys-=pas){
      var h=Math.max(0,LH-ys),z=h*sp,s=f/(f+z),yy=LH-h*cp*s;
      var h0=Math.max(0,LH-(ys+pas)),z0=h0*sp,s0=f/(f+z0),y0=LH-h0*cp*s0;
      var haut2=Math.max(0.6,y0-yy);
      c.drawImage(k.img,0,Math.max(0,ys),LW,pas,cx-LW*s/2,yy,LW*s,haut2+.5);
      haut=yy;sh=s;
    }
    c.restore();
    /* l'ombre gagne l'image à mesure qu'elle se couche */
    var noir=Math.min(.7,(phi/(Math.PI/2))*.7),sB=1,sH=sh;
    c.fillStyle='rgba(8,10,20,'+noir.toFixed(2)+')';
    c.beginPath();c.moveTo(0,LH);c.lineTo(LW,LH);c.lineTo(cx+LW*sH/2,haut);c.lineTo(cx-LW*sH/2,haut);c.closePath();c.fill();
    void yh;void xh;void yBas;void sB;
  }
  /* un nuage de poussière au pied quand elle touche le sol, derrière */
  var ap=t-PANC_T_SORTIE;
  if(ap>0&&ap<.7){
    for(var d=0;d<7;d++){var da=ap/.7,dx=LW*(.5+(rnd(d*3+1)-.5)*.7*(.4+da)),dy2=LH-4-da*LH*.07*(1+rnd(d)),dr=LW*(.025+rnd(d+4)*.03)*(1+da*1.6);
      c.fillStyle='rgba(170,165,155,'+(Math.max(0,.26*(1-da))).toFixed(2)+')';c.beginPath();c.arc(dx,dy2,dr,0,Math.PI*2);c.fill();}
  }
  /* le pet de flamme, une fois l'image sortie */
  var age=t-PANC_T_FLAMME;
  if(age>0&&age<PANC_VIE_FLAMME+.7){
    var x=LW*.5,y=LH,e=age<PANC_VIE_FLAMME?Math.pow(Math.sin(Math.PI*age/PANC_VIE_FLAMME),.7):0;
    if(e>0.01){
      var hf=LH*.2*e,w=LW*.075*(.6+.4*e),sw=Math.sin(t*38)*w*.35,fl=.9+Math.sin(t*61)*.1;
      var lueur=c.createRadialGradient(x,y,2,x,y,LW*.28*e+8);lueur.addColorStop(0,'rgba(255,170,60,'+(.5*e).toFixed(2)+')');lueur.addColorStop(1,'rgba(255,120,20,0)');
      c.fillStyle=lueur;c.fillRect(0,y-LW*.3,LW,LW*.3+1);
      var couches=[[1,'rgba(255,92,18,'+(.92*fl).toFixed(2)+')'],[.68,'rgba(255,178,40,.95)'],[.36,'rgba(255,248,200,.98)']];
      couches.forEach(function(cl){
        var hh=hf*cl[0],ww=w*cl[0];
        c.fillStyle=cl[1];c.beginPath();c.moveTo(x-ww,y);
        c.quadraticCurveTo(x-ww*.9,y-hh*.55,x+sw*cl[0],y-hh);
        c.quadraticCurveTo(x+ww*.9,y-hh*.55,x+ww,y);c.closePath();c.fill();
      });
      for(var q=0;q<5;q++){var qa=age*1.6+q*.18,qy=y-qa*LH*.38-rnd(q*3+1)*6,qx=x+(rnd(q*5+2)-.5)*w*2.4+Math.sin(qa*9+q)*3;
        if(qa<.5){c.fillStyle='rgba(255,'+(160+Math.floor(rnd(q)*80))+',60,'+(1-qa*2).toFixed(2)+')';c.fillRect(Math.round(qx),Math.round(qy),2,2);}}
    }
    /* un filet de fumée quand la flamme s'éteint */
    if(age>PANC_VIE_FLAMME*.55){
      var sa=(age-PANC_VIE_FLAMME*.55)/(PANC_VIE_FLAMME+.7-PANC_VIE_FLAMME*.55);
      for(var z=0;z<4;z++){var zy=y-LH*.06-sa*LH*.2-z*LH*.03,zx=x+Math.sin(sa*7+z*1.7)*LW*.025;
        c.fillStyle='rgba(185,190,200,'+(Math.max(0,.22*(1-sa))*(1-z*.18)).toFixed(2)+')';c.beginPath();c.arc(zx,zy,LW*(.018+z*.006)*(1+sa),0,Math.PI*2);c.fill();}
    }
  }
}

/*
 * Dégonflage (boss 129 et 130) : il gonfle un instant, puis se vide par à-coups en pétant : la hauteur s'effondre, la peau se plisse et ondule, des bouffées verdâtres s'échappent à la base ; il reste une peau plate qui sursaute au dernier « pt » puis disparaît.
 * Les temps du son (voir tamponPet) sont ceux de l'image : DEG_T0 début du pet, DEG_T1 fin du long pet (rien après : Norman, 2026-12-03, « moins long, les derniers sons ne sont pas nécessaires »).
 */
var DEG_T0=.3,DEG_T1=1.85;
function dessinerDegonfle(c,t,k,LW,LH){
  vide(c,LW,LH);
  var p=cl((t-DEG_T0)/(DEG_T1-DEG_T0),0,1);
  var vidage=cl(lisse(p)+Math.sin(p*Math.PI*9)*.025*Math.sin(p*Math.PI),0,1);        /* par à-coups */
  var gonfle=t<DEG_T0?Math.sin(t/DEG_T0*Math.PI*.5):Math.max(0,1-(t-DEG_T0)*5);
  var i;
  var Hf=(1-.92*vidage)*(1+.04*gonfle);
  var Wf=(1+.09*gonfle)*(1-.2*Math.sin(Math.PI*vidage))*(1+.04*vidage);
  var plis=Math.sin(Math.PI*cl(vidage*.9+.05,0,1))*(t>DEG_T0?1:0);
  var tremble=(t>DEG_T0&&t<DEG_T1)?(rnd(Math.floor(t*38))-.5)*LW*.025*(1-p*.5):0;
  var alpha=1-lisse((t-1.95)/.35);
  if(alpha>0){
    c.save();c.globalAlpha=alpha;
    var pas=2,ys,cx=LW/2+tremble;
    for(ys=0;ys<LH;ys+=pas){
      var h=(LH-ys)/LH;                                                                   /* 0 en bas, 1 en haut */
      var larg=LW*Wf*(1+.12*vidage*(1-h))*(1-plis*.13*(.5+.5*Math.sin(h*23+1)))*(1+.05*gonfle*Math.sin(Math.PI*h));
      var dx=Math.sin(h*7.5+t*11)*LW*.055*plis*h+Math.sin(vidage*7)*LW*.07*plis*h*h;
      var y=LH-(LH-ys)*Hf;
      c.drawImage(k.img,0,ys,LW,pas,cx-larg/2+dx,y,larg,pas*Hf+.7);
      var ombre=plis*.3*Math.max(0,-Math.sin(h*23+1));
      if(ombre>.02){c.fillStyle='rgba(10,6,4,'+ombre.toFixed(2)+')';c.fillRect(cx-larg/2+dx,y,larg,pas*Hf+.7);}
    }
    c.restore();
  }
  /* les bouffées de gaz, tour à tour à gauche et à droite */
  var departs=[.32,.54,.76,.98,1.2,1.42];
  for(i=0;i<departs.length;i++){
    var age=t-departs[i];
    if(age<=0||age>.8)continue;
    var u=age/.8,sens=i%2?1:-1,gx=LW/2+sens*LW*(.3+.22*u),gy=LH-LH*(.07+.16*u*u),gr=LW*(.035+.07*u);
    for(var q=0;q<3;q++){
      c.fillStyle='rgba(150,180,70,'+(.42*(1-u)).toFixed(2)+')';
      c.beginPath();c.arc(gx+(rnd(i*7+q)-.5)*gr*2,gy+(rnd(i*11+q+3)-.5)*gr,gr*(.6+rnd(i+q*5)*.6),0,Math.PI*2);c.fill();
    }
  }
}
/*
 * Le pet, calculé échantillon par échantillon : un train d'impulsions graves à période irrégulière (les lèvres qui claquent), chaque impulsion faisant sonner une petite cavité et soufflant un peu d'air. La hauteur descend, se traîne, puis couine en remontant
 * quand il n'y a presque plus d'air.
 */
function tamponPet(a,variante){
  var sr=a.sampleRate,N=Math.floor(sr*(DEG_T1+.1)),buf=a.createBuffer(1,N,sr),d=buf.getChannelData(0),graine=variante?54321:12345;
  function h(){graine=(graine*1664525+1013904223)%4294967296;return graine/4294967296;}
  function rafale(t0,dur,hauteur,volume,res,haches){
    var t=t0,fin=t0+dur;
    while(t<fin){
      var u=(t-t0)/dur,freq=hauteur(u)*(1+(h()-.5)*.17);
      var env=Math.min(1,u/.04)*(u>.9?(1-u)/.1:1);
      if(haches&&u>haches&&Math.sin(u*95)<-.45)env*=.08;                                  /* « prrt-prt » : l'air passe par à-coups */
      var amp=volume*env*(.7+h()*.45),fr=res(u)*(1+(h()-.5)*.12),per=1/freq,n=Math.floor(Math.min(per*1.25,.03)*sr),i0=Math.floor(t*sr),bb=0;
      for(var m=0;m<n&&i0+m<N;m++){
        var tm=m/sr,montee=Math.min(1,tm/.0007);
        bb+=((h()*2-1)-bb)*.35;
        d[i0+m]+=amp*montee*(Math.sin(2*Math.PI*fr*tm)*Math.exp(-tm/(per*.34))+.55*Math.sin(2*Math.PI*fr*2.35*tm)*Math.exp(-tm/(per*.17))+bb*.9*Math.exp(-tm/(per*.2))+.5*Math.exp(-tm/.0016));
      }
      t+=per;
    }
  }
  if(variante){
    /* variante du 130 : trois « prrt » qui montent, puis un long pet plus mouillé qui s'enfonce dans les graves */
    rafale(DEG_T0,.17,function(u){return 92+u*30;},.6,function(){return 250;},0);
    rafale(DEG_T0+.23,.17,function(u){return 104+u*36;},.6,function(){return 285;},0);
    rafale(DEG_T0+.46,.2,function(u){return 118+u*44;},.62,function(){return 320;},0);
    rafale(DEG_T0+.73,DEG_T1-DEG_T0-.73,function(u){return 96-u*52+Math.sin(u*47)*(6+u*9);},.64,function(u){return 205-u*95+Math.sin(u*33)*45;},.45);
  }else{
  rafale(DEG_T0,DEG_T1-DEG_T0,function(u){return u<.12?70+u*300:u<.7?106-(u-.12)*78+Math.sin(u*31)*7:61+(u-.7)*(u-.7)*900;},.62,function(u){return u<.7?230-u*80+Math.sin(u*19)*35:175+(u-.7)*620;},.66);
  }
  /* corps : léger écrêtage doux puis normalisation */
  var max=0,j;
  for(j=0;j<N;j++){d[j]=Math.tanh(d[j]*1.7);if(Math.abs(d[j])>max)max=Math.abs(d[j]);}
  if(max>0)for(j=0;j<N;j++)d[j]*=.95/max;
  return buf;
}

function dessiner(id,c,t,k,LW,LH){
  if(id==='degonfle'||id==='degonfle2')dessinerDegonfle(c,t,k,LW,LH);
  else if(id==='pancarte')dessinerPancarte(c,t,k,LW,LH);
  else if(id==='evier')dessinerEvier(c,t,k,LW,LH);
  else if(id==='perruque')dessinerPerruque(c,t,k,LW,LH);
  else if(id==='dechirure')dessinerDechirure(c,t,k,LW,LH);
  else if(id==='eboulement')dessinerEboulement(c,t,k,LW,LH);
  else if(id==='poussiere')dessinerPoussiere(c,t,k,LW,LH);
  else if(id==='fonte')dessinerFonte(c,t,k,LW,LH);
  else if(id==='foudre')dessinerFoudre(c,t,k,LW,LH);
  else if(id==='enfoncement')dessinerEnfoncement(c,t,k,LW,LH);
}

/* ---------- les sons : synthétisés ---------- */
var ctxAudio=null,bruitBuf=null,sortieCourante=null,maitreNoeud=null;
function audio(){
  if(ctxAudio)return ctxAudio;
  try{var L=window.__SOREAL_IDLE_LIMITEUR_V1__;ctxAudio=L&&typeof L.contexte==='function'?L.contexte():new (window.AudioContext||window.webkitAudioContext)();}catch(_e){ctxAudio=null;}
  return ctxAudio;
}
function bruit(a){if(bruitBuf&&bruitBuf.sampleRate===a.sampleRate)return bruitBuf;var n=a.sampleRate*3,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;bruitBuf=b;return b;}
function maitre(a){if(maitreNoeud&&maitreNoeud.context===a)return maitreNoeud;maitreNoeud=a.createGain();maitreNoeud.gain.value=.75;maitreNoeud.connect(a.destination);return maitreNoeud;}
function env(g,t0,att,dec,pic){g.gain.value=0.0001;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(pic,t0+att);g.gain.exponentialRampToValueAtTime(0.0001,t0+att+dec);}
function souffle(a,t0,dur,fil,f0,f1,q,pic,att){
  var s=a.createBufferSource();s.buffer=bruit(a);s.loop=true;
  var f=a.createBiquadFilter();f.type=fil;f.Q.value=q||1;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  var g=a.createGain();env(g,t0,att||dur*.15,dur*.85,pic);
  s.connect(f);f.connect(g);g.connect(sortieCourante||maitre(a));s.start(t0);s.stop(t0+dur+.1);
}
function ton(a,t0,type,f0,f1,dur,pic,att){
  var o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  var g=a.createGain();env(g,t0,att||.01,dur,pic);o.connect(g);g.connect(sortieCourante||maitre(a));o.start(t0);o.stop(t0+dur+.1);
  return o;
}
/*
 * Grincement de porte (Norman, 2026-11-21 : « un bruit de porte qui grince quand il tombe ») : le bruit d'un gond ACCROCHE-GLISSE : une dent de scie dont la hauteur glisse (f0, puis fMid, puis f1), hachée par un battement carré rapide (la fréquence du hachage
 * passe de gate0 à gate1 : le gond qui accroche puis glisse), filtrée dans les médiums pour le timbre du bois et du métal ; un second grain très légèrement désaccordé l'épaissit.
 */
function grincer(a,t0,dur,f0,fMid,f1,gate0,gate1,pic){
  [0,1].forEach(function(n){
    var o=a.createOscillator();o.type='sawtooth';
    var d=n?1.012:1;
    o.frequency.setValueAtTime(f0*d,t0);o.frequency.linearRampToValueAtTime(fMid*d,t0+dur*.5);o.frequency.linearRampToValueAtTime(f1*d,t0+dur);
    var am=a.createGain();am.gain.value=.55;
    var lf=a.createOscillator();lf.type='square';lf.frequency.setValueAtTime(gate0,t0);lf.frequency.linearRampToValueAtTime(gate1,t0+dur);
    var lg=a.createGain();lg.gain.value=.45;lf.connect(lg);lg.connect(am.gain);
    var bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1150;bp.Q.value=4.5;
    var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.Q.value=.7;
    var g=a.createGain();env(g,t0,dur*.3,dur*.7,pic*(n?.6:1));
    o.connect(am);am.connect(bp);bp.connect(lp);lp.connect(g);g.connect(sortieCourante||maitre(a));
    o.start(t0);lf.start(t0);o.stop(t0+dur+.1);lf.stop(t0+dur+.1);
  });
}
/* Vibration grave irrégulière (le bruit de pet de la flamme, Norman 2026-11-21) : une onde grave dont la hauteur descend en tremblant (modulation de fréquence rapide), filtrée dans les graves, avec son souffle humide. */
function vibrer(a,t0,dur,type,f0,f1,fm,prof,pic,att,fcut){
  var o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
  var lf=a.createOscillator();lf.type='sine';lf.frequency.setValueAtTime(fm,t0);lf.frequency.linearRampToValueAtTime(fm*1.6,t0+dur);
  var lg=a.createGain();lg.gain.value=prof;lf.connect(lg);lg.connect(o.frequency);
  var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=fcut||520;lp.Q.value=2.2;
  var g=a.createGain();env(g,t0,att,Math.max(.02,dur-att),pic);
  o.connect(lp);lp.connect(g);g.connect(sortieCourante||maitre(a));
  o.start(t0);lf.start(t0);o.stop(t0+dur+.1);lf.stop(t0+dur+.1);
}
var DUREES_SON={eboulement:4000,poussiere:3600,fonte:4000,foudre:3800,enfoncement:4000,perruque:4800,dechirure:3200,evier:4600,pancarte:3300,degonfle:2500,degonfle2:2500};
function construireSon(a,id){
  var t=a.currentTime+.03,i;
  if(id==='eboulement'){
    souffle(a,t+.5,2.6,'lowpass',300,70,.8,.3,.8);ton(a,t+.6,'sawtooth',62,40,2.2,.1,.5);       /* grondement de roche */
    for(i=0;i<7;i++)souffle(a,t+.75+i*.08,.04,'bandpass',900+Math.random()*1800,500,5,.3,.003);   /* craquements */
    for(i=0;i<16;i++){var d=1.35+Math.pow(Math.random(),1.3)*1.6,f=70+Math.random()*60;ton(a,t+d,'sine',f*1.8,f,.14+Math.random()*.1,.35+Math.random()*.35,.003);souffle(a,t+d,.08,'lowpass',700,200,.8,.2,.004);}
    souffle(a,t+1.4,1.8,'bandpass',1200,500,.7,.07,.6);
  }else if(id==='poussiere'){
    souffle(a,t,3.2,'bandpass',500,1500,1.4,.34,1.0);souffle(a,t+.2,2.8,'bandpass',900,300,1,.2,1.0);          /* vent */
    souffle(a,t+.3,2.6,'highpass',3500,6500,.7,.06,.9);                                                          /* grains qui frottent */
    ton(a,t,'sine',90,60,3.2,.06,1.2);
  }else if(id==='fonte'){
    souffle(a,t+.2,1.9,'lowpass',900,150,1.1,.3,.5);ton(a,t+.2,'sine',210,70,1.6,.1,.3);                          /* affaissement visqueux */
    for(i=0;i<24;i++){var d2=.4+Math.random()*2.9,fr=140+Math.random()*180;ton(a,t+d2,'sine',fr,fr*2.2,.09+Math.random()*.07,.22+Math.random()*.2,.004);}   /* bulles */
    souffle(a,t+.6,2.4,'highpass',3000,6000,.6,.07,.8);for(i=0;i<20;i++)souffle(a,t+.7+Math.random()*2.2,.025,'bandpass',4000+Math.random()*3000,3000,6,.12,.002);   /* grésillement d'acide */
    ton(a,t+3.1,'sine',520,170,.2,.5,.004);                                                                       /* plop final */
  }else if(id==='foudre'){
    souffle(a,t,.12,'highpass',2500,7000,.6,.95,.002);ton(a,t,'sine',900,120,.3,.4,.003);                         /* coup sec de l'éclair */
    souffle(a,t+.1,1.4,'lowpass',400,60,.8,.5,.05);ton(a,t+.12,'sine',70,32,1.4,.55,.02);                         /* tonnerre */
    for(i=0;i<34;i++){var d3=.05+Math.random()*1.0;souffle(a,t+d3,.03,'bandpass',2500+Math.random()*4000,2000,7,.2+Math.random()*.2,.002);}   /* crépitement */
    ton(a,t+.15,'square',120,120,1.0,.04,.05);                                                                    /* ronflement électrique */
    for(i=0;i<14;i++)ton(a,t+1.6+Math.random()*1.3,'sine',2000+Math.random()*3500,1500,.06,.08,.002);              /* étincelles qui retombent */
  }else if(id==='perruque'){
    for(i=0;i<9;i++)souffle(a,t+Math.random()*.5,.05,'bandpass',900+Math.random()*900,1800,4,.12,.003);                          /* la perruque frémit */
    souffle(a,t+.5,2.4,'bandpass',2600,1400,.9,.1,.5);souffle(a,t+.9,2.1,'highpass',3200,5200,.6,.05,.6);                       /* froissement des mèches qui glissent */
    for(i=0;i<22;i++){var d5=.9+Math.pow(Math.random(),.8)*1.9;souffle(a,t+d5,.09,'lowpass',500+Math.random()*350,180,.9,.16+Math.random()*.12,.006);}   /* mèches qui touchent le sol */
    for(i=0;i<5;i++)ton(a,t+1.5+i*.28+Math.random()*.1,'sine',95-i*8,58,.2,.16,.004);                                          /* petits chocs sourds du tas */
    souffle(a,t+2.9,1.3,'lowpass',420,110,.7,.2,.15);ton(a,t+3.0,'sine',130,60,.7,.1,.02);                                       /* le tas s'affaisse */
  }else if(id==='dechirure'){
    /* Un vrai bruit de papier : une SUITE de minuscules claquements de fibres (3 à 9 ms) qui s'accélèrent et s'espacent au hasard, filtrés dans les aigus ; la déchirure dure exactement le temps de la fente à l'écran (de 0,3 s à 1,3 s). */
    var sr=a.sampleRate,dur=1.0,n=Math.floor(sr*dur),buf=a.createBuffer(1,n,sr),d=buf.getChannelData(0),ti=0,pr=0,pos;
    while(ti<n){
      var u=ti/n,debit=70+u*180,gap=-Math.log(1-Math.random())/debit*sr*(.5+Math.random());   /* débit de claquements : 70 puis 250 par seconde */
      ti+=Math.max(2,Math.floor(gap));
      var lg=Math.floor(sr*(.003+Math.random()*.006)),amp=(.35+Math.random()*.65)*(u<.06?u/.06:1)*(u>.9?(1-u)/.1:1)*(Math.random()<.12?1.6:1);
      for(var m=0;m<lg&&ti+m<n;m++){var x=Math.random()*2-1;pos=x*.6+pr*.4;pr=x;d[ti+m]+=pos*amp*Math.exp(-m/(lg*.35));}
    }
    var bs=a.createBufferSource();bs.buffer=buf;
    var hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=700;hp.Q.value=.7;var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6000;lp.Q.value=.7;
    var pk=a.createBiquadFilter();pk.type='peaking';pk.frequency.value=2800;pk.gain.value=4;pk.Q.value=.8;
    var g=a.createGain();g.gain.value=.55;
    bs.connect(hp);hp.connect(lp);lp.connect(pk);pk.connect(g);g.connect(sortieCourante||maitre(a));bs.start(t+.3);
    souffle(a,t+.3,1.0,'bandpass',2400,4200,.6,.06,.1);                                   /* le souffle de la feuille qui se tend */
    souffle(a,t+1.45,.9,'bandpass',600,300,.7,.05,.25);                                    /* les deux moitiés qui tombent */
  }else if(id==='pancarte'){
    /* Calé sur l'image : balancement 0 – 0,45 s, le pied cède à PANC_T_CRAC (0,45 s), bascule dès 0,9 s, à plat derrière à ~1,72 s (coup sourd), le pet part à PANC_T_FLAMME (2,05 s). */
    grincer(a,t+.02,.42,260,330,290,16,22,.16);                                                                              /* la porte grince déjà en se balançant */
    souffle(a,t+.45,.08,'highpass',2000,5500,.6,.7,.002);ton(a,t+.45,'sine',220,80,.16,.45,.003);                           /* craquement : le pied cède */
    grincer(a,t+.5,1.25,230,520,330,14,34,.3);                                                                               /* LE grincement de porte : toute la bascule, de plus en plus aigu et saccadé */
    souffle(a,t+.9,.8,'bandpass',300,1100,1.1,.07,.5);                                                                       /* l'air, en dessous */
    ton(a,t+1.72,'sine',100,38,.35,.95,.006);souffle(a,t+1.72,.3,'lowpass',700,120,.9,.5,.004);                              /* elle touche le sol, derrière : coup sourd */
    souffle(a,t+1.77,.6,'lowpass',900,200,.7,.12,.05);                                                                       /* la poussière retombe */
    /* le pet de la flamme : « pfrrrrt-prt-pt » */
    souffle(a,t+2.05,.14,'bandpass',900,380,.9,.3,.01);                                                                      /* le souffle qui précède */
    vibrer(a,t+2.05,.56,'sawtooth',118,56,23,16,.5,.03,540);                                                                 /* le long « prrrrrt » grave qui descend en tremblant */
    vibrer(a,t+2.68,.2,'square',86,60,30,9,.3,.02,420);                                                                       /* un deuxième, plus court */
    vibrer(a,t+2.94,.09,'sawtooth',100,70,26,6,.2,.01,380);                                                                   /* et un dernier « pt » */
    souffle(a,t+2.1,.5,'bandpass',420,260,.7,.16,.05);                                                                       /* le souffle humide qui l'accompagne */
  }else if(id==='evier'){
    /* Calé sur l'image : la bonde apparaît dès 0,15 s, l'eau se retire de 0,5 s à 3,5 s (de plus en plus vite), le dernier « glouk » tombe à 3,5 s. */
    ton(a,t+.1,'sine',200,150,.35,.4,.01);souffle(a,t+.1,.3,'lowpass',500,200,1,.15,.02);                                 /* la bonde s'ouvre : « bloup » */
    souffle(a,t+.35,3.0,'lowpass',260,150,.9,.3,1.6);ton(a,t+.4,'sine',58,44,3.1,.16,1.2);                               /* grondement de la canalisation */
    /* le glou-glou : bruit filtré dont la hauteur monte (la colonne d'eau se rétrécit) et dont le volume est haché par un rythme de plus en plus rapide */
    try{
      var sn=a.createBufferSource();sn.buffer=bruit(a);sn.loop=true;
      var bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=7;bp.frequency.setValueAtTime(330,t+.45);bp.frequency.exponentialRampToValueAtTime(1500,t+3.4);
      var vg=a.createGain();vg.gain.value=.0001;vg.gain.setValueAtTime(.0001,t+.45);vg.gain.linearRampToValueAtTime(.55,t+1.3);vg.gain.linearRampToValueAtTime(.8,t+3.2);vg.gain.linearRampToValueAtTime(.0001,t+3.55);
      var hach=a.createGain();hach.gain.value=.5;
      var lfo=a.createOscillator();lfo.type='sine';lfo.frequency.setValueAtTime(3,t+.45);lfo.frequency.exponentialRampToValueAtTime(15,t+3.4);
      var lfg=a.createGain();lfg.gain.value=.5;lfo.connect(lfg);lfg.connect(hach.gain);
      sn.connect(bp);bp.connect(hach);hach.connect(vg);vg.connect(sortieCourante||maitre(a));
      sn.start(t+.45);sn.stop(t+3.6);lfo.start(t+.45);lfo.stop(t+3.6);
    }catch(_e){}
    /* des « glou » isolés : gouttes d'air qui remontent dans la canalisation, de plus en plus rapprochées */
    var tg=.6,pas=.42;while(tg<3.35){var fg=150+Math.random()*90;ton(a,t+tg,'sine',fg*1.7,fg*.7,.11+Math.random()*.05,.3+Math.random()*.2,.004);tg+=pas*(.7+Math.random()*.6);pas=Math.max(.1,pas*.88);}
    souffle(a,t+2.7,.85,'bandpass',500,3200,2.2,.5,.65);                                                                    /* l'aspiration finale : « sluurp » */
    ton(a,t+3.5,'sine',330,70,.28,.9,.004);souffle(a,t+3.5,.18,'lowpass',900,150,1,.4,.004);                                /* le dernier « glouk » quand tout est parti */
    for(i=0;i<6;i++)ton(a,t+3.62+i*.11+Math.random()*.04,'sine',1500+Math.random()*900,900,.05,.1,.002);                    /* gouttes qui retombent dans la bonde */
    souffle(a,t+3.65,.7,'lowpass',380,120,.8,.07,.1);                                                                       /* dernier filet d'eau */
  }else if(id==='degonfle'||id==='degonfle2'){
    var ps=a.createBufferSource();ps.buffer=tamponPet(a,id==='degonfle2');
    var ph=a.createBiquadFilter();ph.type='highpass';ph.frequency.value=48;ph.Q.value=.7;
    var pl=a.createBiquadFilter();pl.type='lowpass';pl.frequency.value=2600;pl.Q.value=.6;
    var pg=a.createGain();pg.gain.value=2.1;
    ps.connect(ph);ph.connect(pl);pl.connect(pg);pg.connect(sortieCourante||maitre(a));ps.start(t);
    souffle(a,t+.02,.36,'bandpass',500,1400,1.4,.09,.3);                                    /* il gonfle : l'air qui tend la peau */
    souffle(a,t+DEG_T0,DEG_T1-DEG_T0,'bandpass',950,420,.8,.07,.2);                          /* l'air qui s'échappe */
  }else if(id==='enfoncement'){
    souffle(a,t,2.6,'lowpass',200,60,.9,.5,.4);ton(a,t,'sine',48,34,2.6,.5,.3);                                    /* séisme */
    try{var lfo=a.createOscillator(),lg=a.createGain(),osc=ton(a,t+.1,'sine',55,38,2.4,.3,.3);lfo.frequency.value=9;lg.gain.value=4;lfo.connect(lg);lg.connect(osc.frequency);lfo.start(t);lfo.stop(t+3);}catch(_e){}
    for(i=0;i<22;i++){var d4=.3+Math.random()*2.1;souffle(a,t+d4,.06,'lowpass',800+Math.random()*500,250,1,.25,.004);}   /* éboulis */
    souffle(a,t+2.35,.9,'lowpass',500,50,.7,.75,.01);ton(a,t+2.4,'sine',88,26,.9,.9,.01);                           /* choc sourd quand la terre se referme */
    souffle(a,t+2.5,1.2,'bandpass',1500,500,.8,.07,.4);
  }
}
function son(id){
  var A=window.__SOREAL_IDLE_AUDIO_V199__;
  if(A&&typeof A.synth==='function'){
    A.synth(DUREES_SON[id]||4000,function(a,dest){
      var bus=a.createGain();bus.gain.value=.3;bus.connect(dest);sortieCourante=bus;
      try{construireSon(a,id);}finally{sortieCourante=null;}
    });
    return true;
  }
  var a=audio();if(!a)return false;
  try{if(a.state==='suspended')a.resume();}catch(_e){}
  construireSon(a,id);return true;
}

/* ---------- lecture sur un <canvas> ---------- */
function jouer(id,canvas,img,opts){
  opts=opts||{};
  var v=varianteDe(id);
  if(!v||!canvas||!img)return Promise.resolve(false);
  var LW=canvas.width,LH=canvas.height,k=preparer(id,img,LW,LH),c=canvas.getContext('2d');c.imageSmoothingEnabled=true;
  if(opts.avecSon!==false)son(id);
  var t0=performance.now();
  return new Promise(function(fin){
    (function image(now){
      var t=(now-t0)/1000;
      if(t>=v.duree){if(window.__SOREAL_IDLE_MORT_DERRIERE_ACTIF__)c.clearRect(0,0,LW,LH);else{c.fillStyle=FOND;c.fillRect(0,0,LW,LH);}fin(true);return;}
      dessiner(id,c,t,k,LW,LH);
      requestAnimationFrame(image);
    })(t0);
  });
}

/*
 * Dans le jeu : la mort du boss tué, sur l'image de la borne. Un calque opaque (data-morph-garder, règle n°4) est posé sur l'image, la mort s'y dessine ; elle finie, la main passe à l'apparition du boss suivant (idMort : le boss tué, jamais celui qui arrive).
 * Rend faux (rien n'est fait, l'appelant garde le comportement d'avant) pour « réduire les animations », sans image lisible, ou quand le tirage retombe sur l'éclatement en pixels d'avant.
 */
var enCours=false;
/*
 * File d'attente des morts (Norman, 2026-10-29 : « les animations de mort ne se jouent pas au hasard, mais en suivant ; quand elles sont toutes lues, on recommence à la première ; quand on en ajoute, elles se mettent en bout de file ») : l'ordre est celui de la liste ci-dessous ;
 * on garde le NOM de la dernière jouée (préférence liée au compte, règle n°6) et la suivante est celle qui vient juste après dans la liste ; après la dernière, retour à la première. Une mort ajoutée à la fin de la liste passe donc après toutes les autres,
 * et une mort inconnue (liste modifiée) fait repartir de la première.
 */
var dernierMemoire_='';
function suivante_(liste){
  var cle='soreal_idle_file_mort_boss_v1',dernier=dernierMemoire_;
  try{dernier=localStorage.getItem(cle)||dernierMemoire_;}catch(_e){}
  var choix=liste[(liste.indexOf(dernier)+1)%liste.length];   /* dernier inconnu : indexOf = -1, donc la première */
  dernierMemoire_=choix;
  try{localStorage.setItem(cle,choix);}catch(_e){}
  return choix;
}
function styleHote(){
  if(document.getElementById('soreal-idle-mort-boss-style'))return;
  var s=document.createElement('style');s.id='soreal-idle-mort-boss-style';
  s.textContent='.soreal-idle-boss-transition-v61.mort-boss-n{position:absolute;inset:0;z-index:9;display:block;pointer-events:none;overflow:hidden;background:'+FOND+';font-size:0}'+
    '.soreal-idle-boss-transition-v61.mort-boss-n canvas{position:absolute;inset:0;width:100%;height:100%}';
  (document.head||document.documentElement).appendChild(s);
}
function jouerSurHote(hote,image,idMort){
  try{
    if(!hote||!image||enCours)return false;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
    /* « classique » = l'éclatement en gros pixels d'origine (victoire-boss-arcade-v1.js) : il ouvre la file, les nouvelles morts viennent à la suite, dans l'ordre de VARIANTES (les ajouts se mettent à la fin) */
    /* mort SPÉCIALE du boss (la perruque du 106) : toujours celle-là, hors file : la file n'avance pas */
    var spe=specialeDuBoss(idMort);
    var choix=spe?spe.id:suivante_(['classique'].concat(VARIANTES.map(function(v){return v.id;})));
    if(choix==='classique')return false;
    if(!(image.naturalWidth>0))return false;
    var r=hote.getBoundingClientRect();
    if(!(r.width>20&&r.height>20))return false;
    var LW=Math.round(Math.min(220,Math.max(100,r.width))),LH=Math.round(LW*r.height/r.width);
    var v=varianteDe(choix);
    var k=preparer(choix,image,LW,LH);
    styleHote();
    var calque=document.createElement('div');
    calque.className='soreal-idle-boss-transition-v61 mort-boss-n';
    calque.setAttribute('data-morph-garder','');calque.setAttribute('aria-hidden','true');
    var cv=document.createElement('canvas');cv.width=LW;cv.height=LH;calque.appendChild(cv);
    /* Boss 106 (Norman, 2026-11-07) : derrière sa mort, la photo du boss suivant (le même boss transformé) ; l'animation se dessine alors sur fond transparent */
    var derriere=window.__SOREAL_IDLE_MORT_DERRIERE_V1__||'';window.__SOREAL_IDLE_MORT_DERRIERE_V1__='';
    if(derriere){var bi=document.createElement('img');bi.alt='';bi.draggable=false;bi.src=derriere;bi.className='mort-derriere-v1';bi.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';calque.insertBefore(bi,cv);calque.style.background='transparent';window.__SOREAL_IDLE_MORT_DERRIERE_ACTIF__=true;}
    hote.appendChild(calque);
    var c=cv.getContext('2d');c.imageSmoothingEnabled=true;
    enCours=true;
    /*
     * Norman (2026-10-29) : « le son de la mort et celui de l'apparition du boss suivant sont identiques, bien souvent ». Cause : l'écran de victoire classique prévenait l'apparition (VICTOIRE_EN_COURS + annuler) mais PAS ces cinq morts : le moteur remplace l'image du boss tué par le suivant dès la mort, l'apparition du boss
     * suivant (son compris) partait alors tout de suite, PENDANT la mort, puis une seconde fois à la fin (jouerApres) : le même son joué deux fois. Comme la victoire classique, la mort a maintenant la main jusqu'à sa fin, et c'est elle qui lance l'apparition, une seule fois.
     */
    try{var A0=window.__SOREAL_IDLE_APPARITION_BOSS_V1__;if(A0&&A0.annuler)A0.annuler();}catch(_e){}
    window.__SOREAL_IDLE_VICTOIRE_EN_COURS__=true;
    var fini=false,t0=performance.now();
    function terminer(){
      if(fini)return;fini=true;enCours=false;window.__SOREAL_IDLE_VICTOIRE_EN_COURS__=false;window.__SOREAL_IDLE_MORT_DERRIERE_ACTIF__=false;
      /* la main passe à l'apparition du boss suivant dans la même tâche : aucune image du boss suivant n'apparaît entre les deux */
      try{var app=window.__SOREAL_IDLE_APPARITION_BOSS_V1__;if(app&&app.jouerApres)app.jouerApres(hote,idMort,true);else if(app&&app.jouer)app.jouer(hote);}catch(_e){}
      if(calque.parentNode)calque.parentNode.removeChild(calque);
    }
    try{son(choix);}catch(_e){}
    (function image2(now){
      if(fini)return;
      if(!calque.isConnected){fini=true;enCours=false;window.__SOREAL_IDLE_VICTOIRE_EN_COURS__=false;window.__SOREAL_IDLE_MORT_DERRIERE_ACTIF__=false;return;}
      var t=(now-t0)/1000;
      if(t>=v.duree){terminer();return;}
      dessiner(choix,c,t,k,LW,LH);
      requestAnimationFrame(image2);
    })(t0);
    return true;
  }catch(_e){enCours=false;return false;}
}

window.__SOREAL_IDLE_MORTS_BOSS_NOUVELLES_V1__={variantes:VARIANTES,speciales:SPECIALES,preparer:preparer,dessiner:dessiner,son:son,jouer:jouer,jouerSurHote:jouerSurHote,duree:function(){return 3.8;}};
})();
