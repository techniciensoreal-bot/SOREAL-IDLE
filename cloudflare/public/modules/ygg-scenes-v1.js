/*
 * Yggdrasil : les fruits dessinés et animés sur l'arbre, et la scène « le personnage mange tout / ramasse les graines » (Norman, 2026-12-26 : « les personnages me vont, intègre-les dans la page Yggdrasil »).
 * Une toile par arbre, posée par la page (yggdrasil-elfes-v1.js) ; elle lit les positions des images de fruits (masquées) : la pousse, le tier et le redessin restent ceux de la page.
 * Un fruit n'est dessiné qu'une fois par image (tampon), puis recopié sur ses emplacements : coût constant quel que soit le nombre de fruits. Toiles hors écran ignorées, 30 images par seconde.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_YGG_SCENES_V1__)return;
  var D=function(){return window.__SOREAL_IDLE_YGG_DESSINS_V1__;},Pz=function(){return window.__SOREAL_IDLE_YGG_PERSOS_V1__;};
  var g,id='gold',SP=2,EA=.63,SOL=548,EG=.56;
  var scenes={},pops={},feuillages={},tampons={},halos={},enCours=false,dernier=0;
  var CL=function(v){return Math.max(0,Math.min(1,v));},L=function(a,b,p){return a+(b-a)*p;},entre=function(s,a,b){return CL((s-a)/(b-a));},ADOU=function(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;};
  var al=function(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
  function toile_(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function reduit_(){try{return Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){return false;}}
  function rond(x,y,rx,ry,a){g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),a||0,0,7);}
  function etoile(x,y,r,rot,coul){if(r<=0)return;g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=coul||'#fff';g.beginPath();for(var n=0;n<8;n++){var R=n%2?r*.22:r;g.lineTo(Math.cos(n*Math.PI/4)*R,Math.sin(n*Math.PI/4)*R);}g.fill();g.restore();}
  /* ---------- fruit : tampon redessiné puis recopié ---------- */
  function tampon_(cle,t,morsures){
    var c=tampons[cle]||(tampons[cle]=toile_(200,270)),x=c.getContext('2d');
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,200,270);x.setTransform(1.7,0,0,1.7,100,42);x.lineCap='round';
    D().queue(x);x.save();D().FRUITS[id](x,t);x.restore();
    if(morsures){
      var trous=[[[34,40],[29,56],[34,26]],[[28,76],[16,88],[34,64]]].slice(0,morsures).reduce(function(a,b){return a.concat(b);},[]);
      x.globalCompositeOperation='destination-out';trous.forEach(function(q){x.beginPath();x.arc(q[0],q[1],15,0,7);x.fill();});
      x.globalCompositeOperation='source-atop';x.strokeStyle='#fff3c4';x.lineWidth=12;trous.forEach(function(q){x.beginPath();x.arc(q[0],q[1],16,0,7);x.stroke();});
      x.globalCompositeOperation='source-over';
    }
    return c;
  }
  /* queue du fruit en (x,y) */
  function poser_(spr,x,y,e,rot,sx,sy){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(e*(sx||1),e*(sy||1));g.drawImage(spr,-100/1.7,-42/1.7,200/1.7,270/1.7);g.restore();}
  /* Le bout libre de la tige (14 au-dessus de la queue du dessin) est FIXE dans le feuillage et le fruit pend dessous (Norman, 2026-12-29 : « que le fruit bouge par rapport à cette extrémité de tige, comme dans la vraie vie »). Rend le point où poser la queue, à la taille e, à l'angle a, étiré de sy. */
  function pendu_(f,e,a,sy){var L=(44+14)*EA*f.s,d=14*e*(sy||1);return {x:f.x+Math.sin(f.r)*L-Math.sin(a)*d,y:f.y-Math.cos(f.r)*L+Math.cos(a)*d};}
  function halo_(){
    if(halos[id])return halos[id];
    var c=toile_(120,120),x=c.getContext('2d'),G=x.createRadialGradient(60,60,6,60,60,60),l=D().LUEURS(id);
    G.addColorStop(0,'rgba('+l+',.55)');G.addColorStop(1,'rgba('+l+',0)');x.fillStyle=G;x.fillRect(0,0,120,120);
    return halos[id]=c;
  }
  /* L'arbre peint, de JOUR ou de NUIT (Norman, 2026-12-26 : « comme le money pit, suivant les heures du lever du soleil ») : même calcul que le Trou sans fond (trou-nuit-v1.js). */
  function decor_(fruit){
    var nuit=false;try{nuit=window.__SOREAL_IDLE_TROU_NUIT_V1__.estNuit();}catch(_e){}
    return '/yggdrasil/decors/'+encodeURIComponent(fruit)+(nuit?'-nuit-v2':'-v1')+'.webp';
  }
  window.__SOREAL_IDLE_YGG_DECOR_V1__=decor_;
  /* couleurs relevées sur l'arbre peint, pour les feuilles posées devant les fruits */
  function fond_(){
    var url=decor_(id),f=feuillages[url];
    if(!f){
      f=feuillages[url]={px:null};var im=new Image();
      im.onload=function(){try{var c=toile_(120,120),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,120,120);f.px=x.getImageData(0,0,120,120).data;}catch(_e){}};
      im.src=url;
    }
    return f.px;
  }
  function feuille_(cx,cy,a,long,clair){
    var px=fond_(),F=D().LUEURS(id).split(',').map(function(v,i){return v*.45+[60,110,40][i]*.55;});
    var i=(Math.max(0,Math.min(119,Math.floor(cy/5)))*120+Math.max(0,Math.min(119,Math.floor(cx/5))))*4;
    var r=px?px[i]*.35+F[0]*.65:F[0],v=px?px[i+1]*.35+F[1]*.65:F[1],b=px?px[i+2]*.35+F[2]*.65:F[2];
    g.save();g.translate(cx,cy);g.rotate(a);var l=long;
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,-l*.5,l*.55,-l*.3,l*.6,-l*.42);g.bezierCurveTo(l*.7,-l*.15,l*.85,-l*.2,l,0);g.bezierCurveTo(l*.75,l*.12,l*.7,l*.42,l*.5,l*.3);g.bezierCurveTo(l*.3,l*.45,l*.15,l*.25,0,0);
    g.fillStyle='rgb('+Math.min(255,r*clair)+','+Math.min(255,v*clair*1.05)+','+Math.min(255,b*clair*.85)+')';g.fill();g.strokeStyle='rgba(30,18,0,.45)';g.lineWidth=1;g.stroke();g.beginPath();g.moveTo(1,0);g.lineTo(l*.8,0);g.stroke();g.restore();
  }
  function pop_(x,y,r){
    if(r<0||r>.75)return;var p=r/.75,o=1-p,n,a,d;
    g.save();g.strokeStyle='rgba(255,240,150,'+o+')';g.lineWidth=5*o+1;g.beginPath();g.arc(x,y,20+48*(1-o*o),0,7);g.stroke();
    g.lineCap='round';g.lineWidth=3.5*o+.5;for(n=0;n<10;n++){a=n*Math.PI/5+.3;d=30+44*(1-o*o);g.beginPath();g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.lineTo(x+Math.cos(a)*(d+12*o),y+Math.sin(a)*(d+12*o));g.stroke();}
    g.restore();for(n=0;n<5;n++){a=n*1.26+1;d=26+40*p;etoile(x+Math.cos(a)*d,y+Math.sin(a)*d+18*p*p,9*o,p*4,'#fff6b0');}
  }
  var rebond_=function(r){return r>=0&&r<.7?1+.42*Math.sin(r*15)*Math.exp(-r*5):1;};
  /* ---------- l'arbre au repos ---------- */
  function lire_(imgs){
    if(imgs.length&&imgs[0].x!==undefined)return imgs;   /* déjà lus (arbre en attente de son tour) */
    return imgs.map(function(im){var s=im.style,n=function(c,d){var v=parseFloat(s.getPropertyValue(c));return isNaN(v)?d:v;};
      return {x:n('--ygg-x',50)*6,y:n('--ygg-y',40)*6,k:n('--ygg-k',1),r:n('--ygg-r',0)*Math.PI/180,s:n('--ygg-s',1),mur:im.classList.contains('ygg-mur')};});
  }
  function arbre_(fruits,t,alerte,anime){
    var mem=pops[id]||(pops[id]={n:null,at:{}}),murs=0;fruits.forEach(function(f){if(f.mur)murs++;});
    if(mem.n!==null&&murs>mem.n&&anime){var rang=0;fruits.forEach(function(f){if(f.mur){if(rang>=mem.n)mem.at[rang]=t;rang++;}});}
    mem.n=murs;
    var spr=[tampon_(id+':0',anime?t:1.3),tampon_(id+':1',anime?t+1.37:1.3)],ha=halo_(),m=0;
    fruits.forEach(function(f,i){
      var depuis=-1;if(f.mur){if(mem.at[m]!=null)depuis=t-mem.at[m];m++;}
      var e=EA*f.k*f.s*rebond_(depuis),bal=anime?Math.sin(t*1.6+i*1.7)*.11:0,resp=anime?Math.sin(t*2.4+i*2.1)*.03:0;
      if(f.mur&&alerte&&anime)e*=1.05+.05*Math.sin(t*3.9);
      var ang=f.r+bal,pos=pendu_(f,e,ang,1+resp),repos=pendu_(f,e,f.r,1),hautX=repos.x,hautY=repos.y,cx=pos.x-Math.sin(ang)*44*e,cy=pos.y+Math.cos(ang)*44*e;
      if(f.mur){var q=anime?.75+.25*Math.sin(t*2.2+i):.85;g.globalAlpha=q;g.drawImage(ha,cx-78*e,cy-72*e,156*e,156*e);g.globalAlpha=1;}
      poser_(spr[i%2],pos.x,pos.y,e,ang,1-resp,1+resp);
      if(f.mur){for(var j=0;j<3;j++)feuille_(hautX+[-4,3,8][j]*e,hautY+(2+al(i*9+j)*6)*e,[2.7,.45,1.0][j]+(anime?Math.sin(t*1.6+i*1.7+.7)*.06:0)+(al(i+j)-.5)*.3,(24+al(i*5+j)*10)*e,j<2?1.1:.85);
        if(anime){var ph=(t*.8+al(i)*3)%3;if(ph<.7)etoile(cx+14*e,cy+12*e,9*e*Math.sin(ph/.7*Math.PI),t,'#fff');}}
      if(depuis>=0)pop_(cx,cy,depuis);
    });
  }
  /* ---------- la scène : tous les fruits mûrs tombent, le personnage passe ---------- */
  function preparer_(fruits,recolte,etiquette){
    var murs=fruits.filter(function(f){return f.mur;}).sort(function(a,b){return b.x-a.x;}),n=murs.length;
    var ecart=n>1?Math.min(52,430/(n-1)):0,rangs=n>12?3:2,pas=Math.max(.17,Math.min(.5,4.5/n)),deb=1.3;
    var sols=murs.map(function(_,i){return {x:(n<6?360:505)-i*ecart,y:SOL-12+(i%rangs)*(rangs>2?17:30)-(rangs>2?8:0)};});
    return {murs:murs,verts:fruits.filter(function(f){return !f.mur;}),sols:sols,n:n,pas:pas,deb:deb,fin:deb+n*pas,duree:deb+n*pas+(!recolte&&n>=10?.9+sortie_(n)+.7:2.1),recolte:recolte,etiquette:etiquette||''};
  }
  /*
   * L'indigestion (Norman, 2026-12-26 : « quand on mange 10 fruits et plus, le personnage chie en marchant, et plus il mange au-dessus de 10, plus il a de la diarrhée qui coule derrière lui pendant qu'il sort de l'écran »). k va de 0 (10 fruits : quelques crottes)
   * à 1 (24 fruits : une coulée continue, éclaboussures, odeurs et mouches). Seulement quand il MANGE ; la sortie dure plus longtemps pour qu'on voie la traînée.
   */
  function gravite_(n){return CL((n-10)/14);}
  function sortie_(n){return 2.8+1.2*gravite_(n);}
  /* Un caca PAR FRUIT (Norman, 2026-12-26 : « un caca différent par fruit mangé ») : [matière, contour, reflet, ornement] de chaque arbre ; l'ornement rappelle le fruit (pièces, haltère, pépins, trèfle…). */
  var CACAS={gold:['#f2bd1c','#6b4300','#ffe58a','piece'],powerAlpha:['#c4461c','#4a1400','#ff8a4a','haltere'],adventure:['#7c7a22','#2b2a00','#c2bc4a','feuille'],knowledge:['#7b4fa8','#2a1145','#c39be8','page'],pomegranate:['#a81830','#3c0010','#ff5a6a','grain'],
    powerBeta:['#3f8fd8','#0d3466','#b8e4ff','cristal'],powerDelta:['#6b3fa0','#21103c','#b48ae8','eclair'],luck:['#3fa53a','#0d4210','#9ae66e','trefle'],arbitrariness:['#e0609a','#5c1238','#ffd34a','de'],numbers:['#2aa9a0','#04403c','#9af0e6','chiffre'],
    rage:['#2b2326','#000000','#ff7a1f','flamme'],macguffinAlpha:['#a8742a','#3c2200','#ffd86a','rune'],watermelon:['#ef4f5f','#1d5a20','#ff9aa4','pepin'],macguffinBeta:['#2f55c8','#0a1c55','#8fb0ff','etoile'],quirks:['#b8d820','#3f4a00','#efff8a','bulle'],
    angryMayo:['#e8581c','#5a1600','#ffc24a','piment'],sadMayo:['#7fa8c0','#22404f','#d6f0ff','larme'],moldyMayo:['#8a8a3a','#2f3010','#b8d070','champignon'],ayyMayo:['#9ae626','#2a5200','#e6ffa0','oeil'],cincoMayo:['#e8862a','#5a2a00','#2ac8c0','confetti'],prettyMayo:['#f49ac0','#7a2450','#ffd8e8','coeur']};
  /* Au sol (Norman, 2026-12-26 : « un mélange de brun caca et de la couleur du fruit ») : brun=1 pour les parties brunes. */
  var brun=0;
  function caca_(){var p=CACAS[id]||CACAS.gold;return brun?['#7a4512','#2e1600','#b9843f',p[3]]:p;}
  function ornement_(x,y,k,i){
    var p=caca_(),o=p[3],a,n;g.save();g.translate(x,y);g.scale(k,k);g.lineWidth=1.8;g.strokeStyle=p[1];g.lineJoin='round';g.lineCap='round';
    function plein(c){g.fillStyle=c;g.stroke();g.fill();}
    function poly(pts,c){g.beginPath();pts.forEach(function(q,j){if(j)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.closePath();plein(c);}
    if(o==='piece'){rond(0,0,6,6);plein('#ffe58a');rond(0,0,2.5,2.5);g.stroke();}
    else if(o==='haltere'){g.lineWidth=3;g.strokeStyle='#222';g.beginPath();g.moveTo(-8,0);g.lineTo(8,0);g.stroke();g.lineWidth=1.5;rond(-8,0,3.5,6);plein('#666');rond(8,0,3.5,6);plein('#666');}
    else if(o==='feuille'){g.rotate(-.6);rond(0,0,8,4);plein('#5fbf3a');g.beginPath();g.moveTo(-7,0);g.lineTo(7,0);g.stroke();}
    else if(o==='page'){g.rotate(al(i)-.5);poly([[-6,-7],[6,-7],[6,7],[-6,7]],'#fff6dc');g.beginPath();for(n=-3;n<=3;n+=3){g.moveTo(-3,n);g.lineTo(3,n);}g.stroke();}
    else if(o==='grain'){for(n=0;n<4;n++){rond((n%2)*7-4,(n>>1)*6-3,3,3.6,n);plein('#ff4a5e');}}
    else if(o==='cristal'){poly([[0,-10],[5,-3],[3,5],[-3,5],[-5,-3]],'#dff4ff');g.beginPath();g.moveTo(0,-10);g.lineTo(0,5);g.stroke();}
    else if(o==='eclair'){poly([[2,-10],[-5,1],[0,1],[-3,10],[6,-3],[1,-3]],'#ffe13a');}
    else if(o==='trefle'){for(n=0;n<4;n++){a=n*Math.PI/2+.8;rond(Math.cos(a)*4,Math.sin(a)*4,4,4);plein('#7ee05a');}}
    else if(o==='de'){g.rotate(al(i)*2);poly([[-6,-6],[6,-6],[6,6],[-6,6]],'#fff');g.fillStyle='#222';[[-2.5,-2.5],[2.5,2.5],[0,0]].forEach(function(q){rond(q[0],q[1],1.3,1.3);g.fill();});}
    else if(o==='chiffre'||o==='rune'){g.font='bold 17px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;var txt=o==='rune'?'?':String(Math.floor(al(i+2)*10));g.strokeText(txt,0,0);g.fillStyle=p[2];g.fillText(txt,0,0);}
    else if(o==='flamme'){g.beginPath();g.moveTo(0,-11);g.bezierCurveTo(8,-3,6,6,0,6);g.bezierCurveTo(-6,6,-8,-1,-3,-5);g.bezierCurveTo(-2,-1,1,-4,0,-11);plein('#ff7a1f');rond(0,2,2,3);g.fillStyle='#ffe13a';g.fill();}
    else if(o==='pepin'){for(n=0;n<4;n++){rond((n%2)*8-4,(n>>1)*6-3,1.8,3,n);plein('#141414');}}
    else if(o==='etoile'){var pts=[];for(n=0;n<10;n++){a=n*Math.PI/5-Math.PI/2;var R=n%2?3:8;pts.push([Math.cos(a)*R,Math.sin(a)*R]);}poly(pts,'#ffe766');}
    else if(o==='bulle'){[[0,0,5],[6,-7,3],[-6,-6,2]].forEach(function(q){rond(q[0],q[1],q[2],q[2]);plein('rgba(230,255,150,.85)');});}
    else if(o==='piment'){g.beginPath();g.moveTo(-8,-3);g.quadraticCurveTo(2,-7,9,6);g.quadraticCurveTo(-2,5,-8,-3);plein('#d81818');g.strokeStyle='#2f7a1c';g.lineWidth=3;g.beginPath();g.moveTo(-8,-3);g.lineTo(-11,-8);g.stroke();}
    else if(o==='larme'){g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(8,3,0,5);g.quadraticCurveTo(-8,3,0,-10);plein('#bfe8ff');}
    else if(o==='champignon'){poly([[-2,0],[2,0],[2,7],[-2,7]],'#f4ead0');g.beginPath();g.moveTo(-8,1);g.quadraticCurveTo(0,-13,8,1);g.closePath();plein('#d83a2a');g.fillStyle='#fff';rond(-2,-3,1.5,1.5);g.fill();rond(3,-2,1.2,1.2);g.fill();}
    else if(o==='oeil'){rond(0,0,6,6);plein('#fff');rond(1,0,2.6,3.6);g.fillStyle='#111';g.fill();}
    else if(o==='confetti'){['#2ac8c0','#e83a8a','#ffe13a','#7ee05a'].forEach(function(coul,j){g.save();g.translate((j%2)*10-5,(j>>1)*8-4);g.rotate(al(i*4+j)*3);poly([[-3,-2],[3,-2],[3,2],[-3,2]],coul);g.restore();});}
    else{g.beginPath();g.moveTo(0,7);g.bezierCurveTo(-11,-1,-6,-10,0,-4);g.bezierCurveTo(6,-10,11,-1,0,7);plein('#ff5a96');}
    g.restore();
  }
  function crotte_(x,y,k,i){g.save();g.translate(x,y);g.scale(k,k);g.lineJoin='round';g.lineWidth=3;g.strokeStyle=caca_()[1];g.fillStyle=caca_()[0];
    [[0,0,15,7],[1,-8,11,6],[0,-15,7,5]].forEach(function(q){rond(q[0],q[1],q[2],q[3]);g.stroke();g.fill();});
    g.beginPath();g.moveTo(-3,-18);g.quadraticCurveTo(2,-28,7,-24);g.quadraticCurveTo(3,-23,3,-18);g.closePath();g.stroke();g.fill();g.globalAlpha*=.75;g.fillStyle=caca_()[2];rond(-6,-9,4,2,-.4);g.fill();g.globalAlpha/=.75;g.restore();ornement_(x+(al((i||0)+4)-.5)*8*k,y-12*k,k*.95,i||0);}
  var crottes_={};
  function crotteImage_(x,y,k,i){
    var cle=id+':'+(i%4)+':'+brun,c=crottes_[cle];
    if(!c){c=crottes_[cle]=toile_(144,144);var avant=g;g=c.getContext('2d');g.setTransform(2,0,0,2,72,100);g.globalAlpha=1;crotte_(0,0,1,i%4);g=avant;}
    g.drawImage(c,x-36*k,y-50*k,72*k,72*k);
  }
  /*
   * À 24 fruits (Norman, 2026-12-26 : « des explosions de diarrhée brune qui giclent à chaque pas du personnage ») : un pas tous les π/11 s (le rythme de la marche). Toutes les gouttes d'une image sont tracées en UN seul chemin (un contour, un remplissage) : des
   * dizaines de gouttes par pas sans ralentir, même avec plusieurs arbres en même temps.
   */
  function explosions_(t,s,depart,bout,x0,x1){
    var PAS=Math.PI/11,VIE=.62,dernier=Math.floor(t/PAS),m,i,age,x,ne,an,v,r,px,py,taches=[],gouttes=[];
    for(m=0;m<Math.ceil(VIE/PAS)+1;m++){
      age=t-(dernier-m)*PAS;ne=s-age;if(age>VIE||ne<depart||ne>bout)continue;
      x=L(x0,x1,entre(ne,depart,bout))-30;var germe=(dernier-m)%97;
      for(i=0;i<22;i++){an=Math.PI*(.62+al(i+germe*7)*.86);v=110+al(i*3+germe)*260;r=(3+al(i*5+germe)*8)*(1-age/VIE*.6);
        px=x+Math.cos(an)*v*age*1.15;py=SOL-30-Math.sin(an)*v*age+520*age*age;if(py>SOL+10){py=SOL+6+al(i)*8;taches.push([px,py,r*1.5,r*.55]);}else gouttes.push([px,py,r,r]);}
      if(age<.16){var e=age/.16;for(i=0;i<9;i++){an=i*.7+germe;gouttes.push([x+Math.cos(an)*26*e,SOL-26+Math.sin(an)*18*e,13*(1-e)+4,13*(1-e)+4]);}}
    }
    var tous=taches.filter(function(q,j){return j%2;}).concat(gouttes);if(!tous.length)return;
    g.beginPath();tous.forEach(function(q){g.moveTo(q[0]+q[2],q[1]);g.ellipse(q[0],q[1],q[2],q[3],0,0,7);});
    g.lineWidth=4;g.strokeStyle='#2e1600';g.stroke();g.fillStyle='#7a4512';g.fill();
    g.beginPath();taches.forEach(function(q,j){if(j%2)return;g.moveTo(q[0]+q[2],q[1]);g.ellipse(q[0],q[1],q[2],q[3],0,0,7);});g.lineWidth=3;g.strokeStyle=caca_()[1];g.stroke();g.fillStyle=caca_()[0];g.fill();
  }
  function coulee_(x0,x,t,k,fondu){
    var fin=x-26,liquide=CL((k-.12)/.5),i,px,h,pas=58-30*k;
    if(fin<=x0)return;
    g.save();g.globalAlpha=fondu;
    if(liquide>0){var ep=6+30*liquide;g.lineCap='round';g.lineJoin='round';
      [['#2e1600',ep+5],['#7a4512',ep],[caca_()[0],ep*.34]].forEach(function(passe,m){g.strokeStyle=passe[0];g.lineWidth=passe[1];g.beginPath();
        for(px=x0;px<=fin;px+=9){h=SOL-2-(m===2?ep*.18:0)+Math.sin(px*.09)*3*liquide+Math.sin(px*.23)*2;if(px===x0)g.moveTo(px,h);else g.lineTo(px,h);}g.stroke();});
      for(px=x0+8,i=0;px<fin;px+=26,i++){g.fillStyle=i%2?caca_()[0]:'#7a4512';g.strokeStyle=i%2?caca_()[1]:'#2e1600';g.lineWidth=2.5;rond(px+al(i)*14,SOL-2+(al(i+3)-.5)*30*liquide,(5+al(i+7)*11)*liquide,(3+al(i+9)*4)*liquide);g.stroke();g.fill();if(i%2===0)ornement_(px,SOL-2+(al(i+13)-.5)*14,.9,i+60);}
    }
    for(px=x0+14,i=0;px<fin;px+=pas+170*liquide,i++)crotteImage_(px+(al(i)-.5)*10,SOL+2+(al(i+5)-.5)*12,(.95+.35*k)*(.8+al(i+11)*.4),(brun=i%2,i));
    brun=0;
    if(k>.45){g.lineWidth=2.5;for(i=0;i<Math.round(3+6*k);i++){px=L(x0,fin,al(i+21));var ph=(t*.7+al(i+31))%1;g.strokeStyle='rgba(140,200,60,'+(.75*(1-ph)*CL(ph*4))+')';g.beginPath();
        for(var j=0;j<=14;j++){var yy=SOL-14-ph*46-j*2.6,xx=px+Math.sin(j*.75+t*5+i)*5;if(j)g.lineTo(xx,yy);else g.moveTo(xx,yy);}g.stroke();}}
    if(k>.65){g.fillStyle='#1a1a1a';for(i=0;i<5;i++){px=L(x0,fin,al(i+41))+Math.sin(t*7+i*2)*16;h=SOL-42+Math.cos(t*9+i*3)*13;rond(px,h,3,2.4);g.fill();g.fillStyle='rgba(255,255,255,.8)';rond(px-3,h-3,3,1.8,-.6);g.fill();rond(px+3,h-3,3,1.8,.6);g.fill();g.fillStyle='#1a1a1a';}}
    g.restore();
  }
  /* le jet qui sort de son derrière (il marche vers la droite : derrière = à gauche) */
  function jet_(x,t,k){
    var y=SOL-38,i,ph,liquide=CL((k-.12)/.5);
    g.save();g.lineCap='round';
    if(liquide>0){var w=4+15*liquide,tremble=Math.sin(t*31)*3;
      [[caca_()[1],w+5],[caca_()[0],w],[caca_()[2],w*.25]].forEach(function(p){g.strokeStyle=p[0];g.lineWidth=p[1];g.beginPath();g.moveTo(x-15,y);g.quadraticCurveTo(x-34-12*k+tremble,y+2,x-30-8*k,SOL-4);g.stroke();});
      g.fillStyle=caca_()[0];g.strokeStyle=caca_()[1];g.lineWidth=2;for(i=0;i<Math.round(6+16*k);i++){ph=(t*2.6+al(i+51))%1;rond(x-30-8*k-(al(i+61)-.35)*70*ph*(.5+k),SOL-4-Math.sin(ph*Math.PI)*(14+36*al(i+71))*(.4+k),(2+al(i+81)*4)*(1-ph*.5),(2+al(i+81)*4)*(1-ph*.5));g.stroke();g.fill();}}
    else{ph=(t*2.2)%1;crotte_(x-20-12*ph,L(y+10,SOL+2,ph*ph),.55+.4*k,7);}
    g.restore();
  }
  function gouttes_(x,t){g.save();g.fillStyle='#bfe8ff';g.strokeStyle='#1c4a70';g.lineWidth=2;for(var i=0;i<3;i++){var ph=(t*1.8+i/3)%1,cx=x+(i-1)*30,cy=SOL-128+ph*26;g.globalAlpha=1-ph;g.beginPath();g.moveTo(cx,cy-8);g.quadraticCurveTo(cx+7,cy+3,cx,cy+4);g.quadraticCurveTo(cx-7,cy+3,cx,cy-8);g.fill();g.stroke();}g.restore();}
  function marche_(G,s,a,b,x0,x1){G.x=L(x0,x1,entre(s,a,b));G.marche=s>a&&s<b;}
  var TAS=[[-17,4,-.7],[3,-4,.2],[19,8,.9]];
  function graine_(x,y,k,a){g.save();g.translate(x,y);g.rotate(a||0);g.scale(k,k);g.beginPath();g.moveTo(0,-11);g.bezierCurveTo(5,-6,9,-1,8,4);g.bezierCurveTo(7,11,-7,11,-8,4);g.bezierCurveTo(-9,-1,-5,-6,0,-11);g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='#3a2400';g.stroke();g.fillStyle='rgb('+D().LUEURS(id)+')';g.fill();g.fillStyle='rgba(255,255,255,.8)';rond(-3,1,2,4,.4);g.fill();g.restore();}
  function eclats_(x,y,d,duree,nb,germe){for(var j=0;j<nb;j++){var an=al(j+germe*11)*6.28,v=60+al(j*3+germe)*100,p=1-d/duree;g.fillStyle=j%2?'rgb('+D().LUEURS(id)+')':'#fff29a';g.strokeStyle='#8a4a00';g.lineWidth=1.5;rond(x+Math.cos(an)*v*d,y+Math.sin(an)*v*d+300*d*d,5*p,5*p);g.fill();g.stroke();}}
  function compteur_(x,texte,saut,graine){var k=1+.5*Math.max(0,1-saut*5);g.save();g.translate(Math.max(60,Math.min(x,530)),SOL-205);g.scale(k,k);if(graine)graine_(-34,-10,1.3,-.2);g.font='bold 32px system-ui';g.textAlign=graine?'left':'center';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#3a1c00';g.fillStyle='#ffe766';g.strokeText(texte,graine?-18:0,0);g.fillText(texte,graine?-18:0,0);g.restore();}
  function etoiles_(x,s,a,b){if(s<a||s>b)return;for(var j=0;j<12;j++){var p=((s-a)*.9+al(j))%1;etoile(x+(al(j+5)-.5)*150,SOL-20-p*170,9*Math.sin(p*Math.PI)*(1-entre(s,b-.5,b)),p*3,'#ffe766');}}
  function scene_(c,s,t){
    var S=c.sols,n=c.n,recolte=c.recolte,dec=recolte?66:56,debut=S[0].x+dec,der=S[n-1].x+dec,fin=c.fin;
    var G={x:690,dir:1},pris=Math.max(0,Math.min(n,Math.floor((s-c.deb)/c.pas+(recolte?.2:.16)))),enMain=null,i,p,q,av,u;
    var spr=tampon_(id+':0',t),spr2=tampon_(id+':1',t+1.37);
    marche_(G,s,.35,c.deb,690,debut);
    if(recolte)G.sac=Math.min(10,pris*.7);else G.ventre=pris/n;
    if(s>=c.deb&&s<fin){
      i=Math.min(n-1,Math.floor((s-c.deb)/c.pas));p=CL((s-c.deb)/c.pas-i);q=S[i];var dep=i?S[i-1].x+dec:debut;av=entre(p,0,.28);
      G.x=L(dep,q.x+dec,ADOU(av));G.marche=i>0&&av<1;
      if(recolte){G.accroupi=Math.sin(entre(p,.08,.9)*Math.PI);var d1=ADOU(entre(p,.12,.44)),d2=ADOU(entre(p,.52,.9));G.main=[L(L(-26,-54,d1),34,d2),L(L(-36,-14,d1),-84,d2)];}
      else{u=ADOU(entre(p,.2,.54));G.accroupi=Math.sin(entre(p,0,.54)*Math.PI);
        if(p<.84){G.main=[L((q.x-G.x)/1.12,-44,u),L(-22,-52,u)];G.main2=[L(20,-16,u),L(-36,-44,u)];
          enMain={x:L(q.x,G.x-49,u),y:L(q.y-84*EG,SOL-104,u)-Math.sin(u*Math.PI)*26,rot:-.15*u,morsures:p>.72?2:p>.58?1:0};}
        G.bouche=p>.4&&p<.84?1:.6*Math.abs(Math.sin(p*14));}
    }
    if(s>=fin){G.x=der;G.content=true;var z=entre(s,fin,fin+.7);
      if(recolte){G.main=[-34,-78];G.saut=z<1?Math.abs(Math.sin(z*Math.PI*2))*22:0;}
      else{G.main=[-20+Math.sin(t*9)*9,-30];G.main2=[22-Math.sin(t*9)*9,-30];var rot=entre(s,fin+.2,fin+.7);G.bouche=rot>0&&rot<1?Math.sin(rot*Math.PI):0;G.saut=z<.5?Math.sin(z*2*Math.PI)*14:0;}}
    var malade=!recolte&&n>=10,grav=gravite_(n),depart=fin+.9,bout=depart+(malade?sortie_(n):1.2),dehors=malade?720+60:720;
    if(malade&&s>fin+.3&&s<=depart){G.accroupi=Math.sin(entre(s,fin+.3,depart)*Math.PI*.5);G.saut=0;G.content=false;G.bouche=1;G.x=der+Math.sin(t*40)*2.5;}
    if(s>depart){marche_(G,s,depart,bout,der,dehors);G.dir=-1;G.main=null;G.main2=null;G.bouche=malade?1:0;G.saut=0;if(malade){G.content=false;G.accroupi=.35;}}
    if(malade&&s>depart)coulee_(der-20,Math.min(G.x,660),t,grav,1-entre(s,bout+.2,bout+.7));
    /* les fruits pas mûrs s'effacent */
    if(s<.35)c.verts.forEach(function(f){var e=EA*f.k*f.s*(1-s/.35);var q=pendu_(f,e,f.r);poser_(spr,q.x,q.y,e,f.r);});
    if(malade&&s>depart&&s<bout)jet_(G.x,t,grav);
    Pz().dessiner(g,id,G.x,SOL,G,t);
    if(malade&&n>=24&&s>depart&&s<bout+.62)explosions_(t,s,depart,bout,der,dehors);
    if(malade&&s>fin+.3&&s<bout)gouttes_(G.x,t);
    var ecart=Math.min(.07,.55/n);
    c.murs.forEach(function(f,k){
      var so=S[k],r=s-k*ecart,a=c.deb+k*c.pas,sp=k%2?spr2:spr,e0=EA*f.k*f.s,yf=so.y-84*EG,T0=.55,d0=pendu_(f,e0,f.r),h0=d0.y;
      if(r<0){poser_(sp,d0.x,h0,e0,f.r);return;}
      if(r<T0){p=r/T0;poser_(sp,L(d0.x,so.x,p),L(h0,yf,p*p),L(e0,EG,p),L(f.r,-.6,p));return;}
      var w=r-T0;
      if(!recolte){if(s>=a+c.pas*.2)return;var h=Math.abs(Math.sin(w*9))*30*Math.exp(-w*4.5),ec=Math.max(0,1-h/5)*Math.exp(-w*4.5);
        g.fillStyle='rgba(20,8,0,.35)';rond(so.x+4,so.y-3,22,6);g.fill();poser_(sp,so.x,yf-h,EG,-.6*Math.exp(-w*5),1+.3*ec,1-.26*ec);return;}
      if(w<.5){pop_(so.x,so.y-26,w);eclats_(so.x,so.y-30,w,.5,6,k);}
      var envol=a+c.pas*.55;if(s>envol+c.pas*.4)return;
      var po=CL(w/.45),vol=ADOU(entre(s,envol,envol+c.pas*.4));
      TAS.slice(0,n>12?2:3).forEach(function(tas,m){var x=so.x+tas[0]*po,y=L(so.y-30,so.y-8+tas[1],po)-Math.sin(po*Math.PI)*(34+m*9);
        if(vol>0)graine_(L(x,G.x+32,vol),L(y,SOL-58,vol)-Math.sin(vol*Math.PI)*34,1-.3*vol,tas[2]);
        else graine_(x,y,1,tas[2]+(1-po)*7);});
    });
    if(enMain)poser_(tampon_(id+':m',t,enMain.morsures),enMain.x,enMain.y,EG,enMain.rot);
    if(!recolte)for(i=0;i<n;i++){var dm=s-(c.deb+(i+.6)*c.pas);if(dm>0&&dm<.55)eclats_(S[i].x+22,SOL-78,dm,.55,8,i);}
    if(pris){var saut=s-(c.deb+(pris-.2)*c.pas);
      if(recolte&&s>=fin&&c.etiquette)compteur_(G.x,c.etiquette,s-fin,true);
      else compteur_(G.x,'x'+pris,saut,false);}
    etoiles_(der,s,fin+.2,fin+1.6);
  }
  /* ---------- boucle ---------- */
  function image_(cv,t,anime){
    var vit=cv.parentNode;if(!vit)return;
    var w=vit.clientWidth;if(!w)return;
    var r=vit.getBoundingClientRect();if(r.bottom<0||r.top>(window.innerHeight||900))return false;
    var dpr=Math.min(2,window.devicePixelRatio||1),px=Math.round(w*dpr);
    if(cv.width!==px){cv.width=cv.height=px;cv.__sig=null;}
    id=cv.getAttribute('data-ygg-toile');
    var sc=scenes[id];if(sc&&!sc.attente&&(Date.now()-sc.depart)/1000>sc.duree){delete scenes[id];sc=null;pops[id]=null;cv.__sig=null;}
    var fruits=sc?null:lire_([].slice.call(vit.querySelectorAll('img.ygg-fruit:not(.ygg-anim-fruit)')));
    if(!anime){var sig=JSON.stringify(fruits);if(cv.__sig===sig)return false;cv.__sig=sig;}
    g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.setTransform(px/600,0,0,px/600,0,0);
    if(sc&&sc.attente)arbre_(sc.attente,t,false,anime);
    else if(sc)scene_(sc,(Date.now()-sc.depart)/1000,t);
    else arbre_(fruits,t,Boolean(vit.closest&&vit.closest('.ygg-carte.ygg-alerte')),anime);
    return true;
  }
  /* une seule boucle, arrêtée dès qu'aucune toile n'est à l'écran */
  var PAR_IMAGE=6,tour=0;
  function suivante_(){window.requestAnimationFrame(boucle_);}
  function boucle_(ms){
    var toiles=document.querySelectorAll('canvas.ygg-toile');
    if(!toiles.length||!D()||!Pz()){enCours=false;return;}
    suivante_();
    /* Beaucoup d'arbres en même temps (Norman, 2026-12-26 : « que tout reste fluide même si toutes les animations vont en même temps ») : au plus PAR_IMAGE toiles dessinées par image d'écran, à tour de rôle, chacune au plus 30 fois par seconde. */
    var anime=!reduit_(),N=toiles.length,faites=0,i,cv;
    for(i=0;i<N&&faites<PAR_IMAGE;i++){cv=toiles[tour%N];tour=(tour+1)%N;if(ms-(cv.__vu||0)<31)continue;cv.__vu=ms;try{if(image_(cv,ms/1000,anime))faites++;}catch(e){if(!boucle_.signale){boucle_.signale=true;console.error(e);}}}
  }
  function reveiller(){if(enCours||typeof window.requestAnimationFrame!=='function')return;enCours=true;suivante_();}
  /* Manger / récolter : renvoie la durée de la scène en secondes (0 : pas de scène, la page garde son animation simple). */
  function jouer(fruit,recolte,imgs,etiquette){
    if(!D()||!Pz()||reduit_())return 0;
    var c=preparer_(lire_(imgs),recolte,etiquette);
    if(!c.n)return 0;
    c.depart=Date.now();scenes[fruit]=c;reveiller();
    return c.duree;
  }
  /* Arbre déjà mangé par le moteur mais dont la scène attend son tour : il reste dessiné avec ses fruits. */
  function attendre(fruit,donnees){scenes[fruit]={attente:donnees,depart:0,duree:0};pops[fruit]=null;reveiller();}
  function liberer(fruit){var sc=scenes[fruit];if(sc&&sc.attente)delete scenes[fruit];}
  window.__SOREAL_IDLE_YGG_SCENES_V1__={jouer:jouer,attendre:attendre,liberer:liberer,reveiller:reveiller};
  reveiller();
})();
