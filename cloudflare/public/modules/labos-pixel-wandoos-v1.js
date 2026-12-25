/* SOREAL IDLE — labos en pixel art, réglages du Labo de Wandoos : une petite informaticienne (boucles bleues, casque) dans sa salle des machines.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function wandoos_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#3e1c18','#7a4230','#9c5a40','#be7a58'),CHEV=T('#101a52','#2440a8','#3a64d4','#66a0f4'),NEZ=T('#4a221c','#8c4c38','#ac664a','#cc8a68');
    var METAL=T('#10141e','#2a3244','#404a60','#60708a'),BEIGE=T('#3e3428','#938468','#bcae8c','#ded2b0'),BOIS=T('#1a1018','#3a2630','#54384a','#705064'),
        VERRE_=T('#2a4858','#6a9aa8','#98c4cc','#e0f8f8'),ROUGE=T('#4a0c18','#96202e','#cc3a42','#f06a60'),VERT=T('#0a3020','#16603c','#229a58','#4cd488'),
        JAUNE=T('#4a3008','#a87210','#dca824','#f8d860'),NOIRP=T('#06060c','#14141e','#222232','#3a3a52');
    var BLANC=rgb('#f4f0f6'),K=rgb('#161020'),LED=emi('#58ffa8'),LEDR=emi('#ff5a5a'),LEDJ=emi('#ffd850'),CY=emi('#7ae8ff'),ECR=emi('#08201c'),TXT=emi('#48e890'),TXTC=emi('#c0ffd8'),POT=emi('#2fd878'),POTC=emi('#a8ffd0'),POTF=emi('#149a58'),REFLET=emi('#f0ffff');

    var style={peau:PEAU,cheveux:CHEV,blouse:T('#3a5a68','#8cb4bc','#c4e4e4','#f0fcfa'),chemise:T('#1a1230','#2c2058','#40307a','#5a4aa0'),noeud:T('#4a0c30','#a02466','#dc408c','#ff78b8'),
      pantalon:T('#161226','#2a2440','#3c3458','#544a76'),souliers:T('#4a4a5a','#a4a4b8','#d8d8e8','#ffffff'),gants:PEAU,monture:T('#06402c','#148a58','#2cd088','#8affc4'),stylo:ROUGE,nez:NEZ,
      carrure:{largeur:0.86,hauteur:0.95,tete:12.2,jambes:16,blouse:5},verre:[4.2,3.6],frange:0.66,
      touffes:[[0,1.25,5],[1.0,1.0,6],[-1.0,1.0,6],[1.9,0.7,6],[-1.9,0.7,6],[3.14,0.8,7]]};

    /* ---------- la tête : accessoires posés par-dessus la chevelure ---------- */
    var PP=null,nCh=0,vol0=G.volume;
    function tete(P){var s=P.s,ct=cos(P.th),st=sin(P.th),C=style.carrure,h=C.jambes-P.bas*1+P.saut+23*P.etir+12.8+P.ty,a=P.penche*1.4+P.ta,c=P.tx,
        x=P.x+(c*C.largeur*ct+a*st)*s,y=P.y-(h*C.hauteur-(a*ct-c*st)*0.22)*s,rx=C.tete*s*1.02,ry=C.tete*s*0.94;
      return {x:x,y:y,rx:rx,ry:ry,ct:ct,st:st,sur:function(az,e,k){var z=az+P.th;return {x:x+sin(z)*cos(e)*rx*k-P.roulis*sin(e)*ry*0.6,y:y-sin(e)*ry*k+P.roulis*sin(z)*cos(e)*2,z:cos(z)*cos(e)};}};}
    /* boucles rondes puis casque */
    function coiffe(P){
      var h=tete(P),bal=sin(P.seg.t*9)*P.marche;
      [[1.55,0.55,5.4],[-1.55,0.55,5.4],[2.4,0.5,6],[-2.4,0.5,6],[3.14,0.45,6],[0.9,0.95,5],[-0.9,0.95,5],[0,1.2,5],[2.6,1.05,5.5],[-2.6,1.05,5.5]].forEach(function(q,i){
        var b=h.sur(q[0],q[1],1.08),r=q[2]*P.s*0.82;if(h.sur(q[0],q[1],1).z>0.55&&q[1]<1)return;if(h.sur(q[0],q[1],1).z<-0.5&&q[1]<0.9)return;
        vol0(CHEV,function(){mEllipse(b.x,b.y+bal*(i%2?0.8:-0.8),r,r*0.92);});point(b.x-r*0.4,b.y-r*0.45,CHEV.l);point(b.x+r*0.2,b.y+r*0.1,CHEV.d);point(b.x+r*0.3,b.y,CHEV.d);});
      /* l'arceau et les deux coques */
      var prec=null,i;for(i=-6;i<=6;i++){var u=i/6*1.45,p=h.sur(u>0?1.57:-1.57,PI/2-abs(u),1.3);if(prec)ligne(prec.x,prec.y,p.x,p.y,ROUGE.d,2.4);prec=p;}
      [-1,1].forEach(function(g){var o=h.sur(g*1.6,-0.05,1.16);if(o.z<-0.45)return;var l=(2.4+abs(o.z)*1.8)*P.s;vol0(ROUGE,function(){mEllipse(o.x,o.y,l,5.2*P.s);});vol0(NOIRP,function(){mEllipse(o.x,o.y,l*0.55,3*P.s);});point(o.x,o.y,P.danse?LED:CY);});
    }
    G.volume=function(t,fn,sans){vol0(t,fn,sans);if(PP&&t===CHEV&&++nCh===2){var P=PP;PP=null;coiffe(P);}};

    var lum=G.lumiere([0.40,0.46,0.66],[
      {x:120,y:56,rx:96,ry:70,c:[0.24,0.56,0.44]},
      {x:118,y:160,rx:110,ry:50,c:[0.46,0.50,0.46]},
      {x:40,y:84,rx:46,ry:62,c:[0.16,0.24,0.44]},
      {x:200,y:96,rx:50,ry:52,c:[0.14,0.42,0.30]},
      {x:56,y:18,rx:58,ry:36,c:[0.34,0.42,0.50]},
      {x:184,y:18,rx:58,ry:36,c:[0.34,0.42,0.50]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.8+0.28,0.86,1.05),clamp(l[1]*0.8+0.26,0.86,1.05),clamp(l[2]*0.8+0.24,0.9,1.08)];}
    var SOL=116;

    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function bloc(t,x,y,w,h){poly(t,[[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function ombreMur(x,y,w,h){var i,j,n=rgb('#040610');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+(x>120?3:-3),y+j+4,n,.36);}

    /* ---------- la salle ---------- */
    function murs(){
      var P=[rgb('#46507a'),rgb('#4a5682'),rgb('#414a72')],JOINT=rgb('#28304e'),ECL=rgb('#6272a0');
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=12-cote*0.55;if(y<haut)return rgb('#141828');
        if(y>bas-7){return y>bas-6?(((x+y*1.2)%10+10)%10<5?rgb('#c8a030'):rgb('#26222c')):JOINT;}
        var u=cote?x*2.2+(x>120?13:0):x+8,i=floor(u/30),du=u-i*30,r=floor((y-haut)/26),dv=y-haut-r*26;
        if(du<1.4||dv<1.4)return JOINT;if(du<2.8||dv<2.8)return ECL;
        if((abs(du-5)<1||abs(du-26)<1)&&(abs(dv-5)<1||abs(dv-22)<1))return JOINT;
        return P[floor(alea(i*13+r*5)*3)];});
      ligne(21,12,21,SOL,JOINT,1.5);ligne(218,12,218,SOL,JOINT,1.5);
      /* chemin de câbles au plafond */
      bloc(METAL,0,7,240,8);for(var x=10;x<240;x+=17){ligne(x,9,x,13,METAL.o);}
      [[rgb('#c03848'),17],[rgb('#2a9ad8'),19],[rgb('#d8a020'),21]].forEach(function(q,n){for(var a=22;a<218;a++)point(a,q[1]+sin(a*0.065+n)*1.4,q[0]);});
    }
    function sol(){
      var A=rgb('#3c4466'),B=rgb('#454e74'),J=rgb('#202640'),C=rgb('#56628c');
      remplir(0,SOL,240,205,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var d=y-60,u=(x-120)/d*5.2+40,v=520/d+alea(1),i=floor(u),j=floor(v),du=u-i,dv=v-j;
        if(du*d/5.2<1||dv*d*d/520<1)return J;if(du*d/5.2<2.2)return C;
        if(alea(i*37+j*11)>.86&&floor(x)%3===0&&floor(y)%3===0)return J;
        return (i+j)%2?A:B;});
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#080a16'),.45*(1-(y-SOL)/9));
      /* le tapis « circuit imprimé » */
      disque(118,166,74,23,rgb('#141028'));disque(118,166,71,21.6,rgb('#2a9a70'));disque(118,166,68,20,rgb('#14382e'));
      remplir(50,146,186,186,function(x,y){var a=(x-118)/64,b=(y-166)/18;return a*a+b*b<1&&(floor(x/2)+floor(y/2))%5===0?rgb('#1c4638'):0;});
      var OR_=rgb('#c8a040'),PISTE=rgb('#48b888');
      [[[70,160],[86,160],[92,154],[106,154]],[[166,172],[150,172],[144,178],[128,178]],[[72,174],[90,174],[98,168],[106,168]],[[164,158],[146,158],[140,164],[130,164]],[[118,150],[118,157]],[[112,182],[112,175]]].forEach(function(l){
        for(var i=1;i<l.length;i++)ligne(l[i-1][0],l[i-1][1],l[i][0],l[i][1],PISTE);disque(l[0][0],l[0][1],2,1.2,OR_);disque(l[l.length-1][0],l[l.length-1][1],2,1.2,OR_);});
      rect(106,159,24,13,rgb('#161a26'));rect(108,160,20,10,rgb('#242a3c'));for(var p=0;p<5;p++){rect(109+p*4.4,157,2,2,OR_);rect(109+p*4.4,172,2,2,OR_);}point(110,162,rgb('#d8e0f0'));
    }
    function meubles(){
      ombreMur(26,36,36,92);ombreMur(82,28,76,58);ombreMur(172,36,38,8);ombreMur(172,58,38,8);
      /* l'armoire à bandes */
      bloc(METAL,24,36,38,96);bloc(NOIRP,28,40,30,32);bloc(BEIGE,28,75,30,16);bloc(NOIRP,28,94,30,30);
      for(var y=97;y<121;y+=4){ligne(31,y,54,y,METAL.d);}
      [[31,79],[31,85]].forEach(function(q){ligne(q[0],q[1],q[0]+12,q[1],K,1.4);});rect(48,79,7,8,METAL.o);
      bloc(NOIRP,26,131,5,4);bloc(NOIRP,55,131,5,4);
      /* le cadre du grand écran et son pupitre */
      bloc(BEIGE,82,26,76,58);bloc(NOIRP,86,30,68,48);rect(150,80,3,2,METAL.o);rect(90,80,14,1,BEIGE.d);
      bloc(METAL,86,96,68,8);poly(METAL,[[88,104],[152,104],[149,118],[91,118]]);
      for(var x=96;x<146;x+=8){ligne(x,108,x,114,METAL.o);}
      /* étagères : disquettes, cactus, tour */
      [[172,44],[172,66]].forEach(function(q){bloc(BOIS,q[0],q[1],40,4);});
      [ROUGE,VERT,JAUNE,METAL,ROUGE].forEach(function(t,i){bloc(t,175+i*5,32+(i%2),5,12-(i%2));rect(176+i*5,34,3,3,BEIGE.l);});
      rond(VERT,205,36,3,6);rond(VERT,209,37,1.8,3);bloc(ROUGE,201,40,8,4);
      bloc(BEIGE,176,52,9,14);ligne(178,55,182,55,BEIGE.o);ligne(178,58,182,58,BEIGE.o);point(180,62,K);
      volume(VERRE_,function(){mPoly([[190,56],[198,56],[198,66],[190,66]]);});rect(191,60,7,5,rgb('#20a060'));bloc(METAL,200,58,11,8);
      /* affiche : un petit robot */
      bloc(JAUNE,187,74,24,17);rect(189,76,20,13,rgb('#2a2050'));bloc(METAL,194,79,10,8);point(197,82,CY);point(200,82,CY);ligne(199,77,199,79,METAL.l);
      /* les câbles qui courent au pied du mur */
      [[rgb('#181c2c'),0],[rgb('#8c2838'),2.5]].forEach(function(q){for(var a=60;a<182;a++){var y2=124+q[1]+sin(a*0.11+q[1])*2.2;point(a,y2,q[0]);point(a,y2+1,q[0]);}});
    }
    function neons(){
      [[34,16],[162,16]].forEach(function(q){rect(q[0],q[1]+4,44,4,METAL.o);rect(q[0]+2,q[1]+5,40,2,emi('#d8fcff'));});
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#141828'));murs();sol();meubles();G.eclairer(f,lum);neons();
      for(var y=24;y<115;y++){var l=22+(y-24)*0.3;[56,184].forEach(function(cx){for(var x=round(cx-l);x<=cx+l;x++)if((1-abs(x-cx)/l)*(1-(y-24)/100)>bayer(x,y))teinte(x,y,rgb('#a0f0ff'),.05);});}}

    /* ---------- premier plan : l'établi de l'informaticienne ---------- */
    function disquette(x,y,a,t){var c=cos(a),n=sin(a),P=function(u,v){return [x+u*c-v*n,y+u*n+v*c];};
      poly(t,[P(-8,-8),P(6,-8),P(8,-6),P(8,8),P(-8,8)]);poly({o:METAL.o,d:METAL.b,b:METAL.l,l:METAL.l},[P(-4,-8),P(4,-8),P(4,-3),P(-4,-3)]);
      poly({o:BEIGE.d,d:BEIGE.d,b:BEIGE.b,l:BEIGE.l},[P(-6,0),P(6,0),P(6,7),P(-6,7)]);var a1=P(-4,2.5),a2=P(4,2.5),b1=P(-4,5),b2=P(1,5);ligne(a1[0],a1[1],a2[0],a2[1],K);ligne(b1[0],b1[1],b2[0],b2[1],ROUGE.b);}
    function peindrePremier(f){
      G.viser(f);
      var SOMB=T('#08060e','#1a1426','#2a2038','#443656'),CREME=T('#201c18','#5a5040','#7c7058','#a89a7c'),CHAUD=rgb('#58b898'),i,j;
      /* gauche : plan de travail, gros clavier, tasse, disquettes */
      poly(SOMB,[[-6,186],[58,186],[66,196],[-6,196]]);poly(SOMB,[[-6,196],[66,196],[66,212],[-6,212]]);ligne(0,196,65,196,CHAUD);ligne(2,186,57,186,rgb('#4a3c68'));
      disquette(12,176,-0.3,ROUGE);disquette(25,179,0.16,METAL);disquette(17,184,0.05,JAUNE);
      poly(CREME,[[4,197],[52,195],[58,207],[0,210]]);
      for(j=0;j<3;j++)for(i=0;i<9;i++){var kx=8+i*5+j*0.8,ky=197.5+j*3.2;rect(kx,ky,3.6,2.2,(i===8&&j===0)?ROUGE.b:CREME.l);rect(kx,ky+2.2,3.6,0.8,CREME.o);}
      /* la tasse */
      poly(ROUGE,[[40,172],[54,172],[52,189],[42,189]]);volume(ROUGE,function(){mCapsule(55,176,58,179,1.4,1.4);mCapsule(58,179,54,184,1.4,1.4);});disque(47,172,7,2,ROUGE.o);disque(47,172,5.4,1.2,rgb('#3a1c10'));
      rect(45,178,5,4,BEIGE.l);point(46,179,K);point(48,179,K);ligne(46,181,49,181,K);
      /* droite : une unité centrale ouverte, la manette, la cassette, les câbles */
      poly(SOMB,[[180,196],[246,192],[246,212],[182,212]]);ligne(182,196,240,192.5,CHAUD);
      poly(CREME,[[206,166],[244,164],[244,193],[206,195]]);poly(SOMB,[[210,170],[240,168.5],[240,188],[210,189.5]]);
      for(i=0;i<5;i++){rect(213+i*5,173,3,9,i%2?VERT.d:VERT.b);point(214+i*5,172,JAUNE.l);rect(213+i*5,182,3,1,JAUNE.b);}
      ligne(212,186,236,184,ROUGE.b);ligne(222,186,228,171,JAUNE.d);
      /* la manette */
      poly(SOMB,[[186,190],[204,188],[206,199],[188,201]]);volume(METAL,function(){mCapsule(195,190,193,178,1.8,1.6);});rond(ROUGE,192.6,176,4,4);point(191,174,ROUGE.l);disque(201,192,1.8,1.2,JAUNE.b);
      /* la cassette et un câble en boucle */
      poly(CREME,[[214,198],[236,196],[237,208],[215,210]]);disque(220,203,2.4,2.4,SOMB.o);disque(230,202,2.4,2.4,SOMB.o);ligne(218,199,233,197.6,ROUGE.b,2);
      for(i=0;i<60;i++){var u=i/59,x=176+u*34,y=203+sin(u*PI*2.2)*4;rect(x,y,1.4,2,rgb('#2a2c48'));}
    }

    /* ---------- les objets vivants ---------- */
    var GLY=[[0,1,3,4],[1,2,3],[0,2,4],[0,1,2,3],[2,4]];
    /* le grand écran : des lignes de code qui montent, puis le bogue et sa réparation */
    function ecran(t,D,q){
      var x0=88,y0=32,w=64,h=44,i,j,nom=q.nom,u=q.u,bogue=nom==='bogue'&&u>0.5&&u<3.4,ok=nom==='bogue'&&u>=3.4&&u<5.4;
      rect(x0,y0,w,h,bogue?emi('#380c14'):ECR);
      if(bogue){var dec=u>2.4?0:round((alea(floor(u*14))-0.5)*5);
        /* un gros insecte pixel sur l'écran */
        var bx=120+dec+sin(u*7)*9,by=52+cos(u*5)*5;disque(bx,by,7,5,LEDR);disque(bx+7,by,3,3,emi('#c02030'));[-1,1].forEach(function(g){for(var k=-1;k<=1;k++)ligne(bx+k*3,by+g*4,bx+k*5,by+g*9+sin(u*30+k),LEDR);point(bx+9,by+g*3,LEDR);});point(bx+8,by-1,REFLET);
        for(i=0;i<5;i++){var yy=y0+2+alea(floor(u*11)+i*9)*40;rect(x0+alea(i+floor(u*9))*40,yy,6+alea(i)*18,1,i%2?LEDR:LEDJ);}
      }else if(ok){var a=min(1,(u-3.4)/0.4);disque(120,52,15*a,15*a,emi('#12603a'));if(a>=1){ligne(112,52,118,58,TXTC,2.4);ligne(118,58,129,45,TXTC,2.4);}
      }else{
        var tour=round(D*5),defil=t*tour/D;
        for(j=0;j<8;j++){var lig=(floor(defil)+j)%tour,yl=y0+1+(j-(defil%1))*5.6;if(yl<y0||yl>y0+h-4)continue;var xx=x0+3+floor(alea((lig%tour%40)*3)*3)*5,n=3+floor(alea(lig%tour%40+9)*9);
          for(i=0;i<n;i++){var g=GLY[floor(alea((lig%tour%40)*31+i)*5)],c=(lig%tour%40)%7===3?LEDJ:(i<3?TXTC:TXT);if(alea(lig%tour%40+i*7)<.18)continue;for(var k=0;k<g.length;k++)point(xx+i*4+g[k]%2,yl+floor(g[k]/2),c);}
          if(xx+n*4>x0+w-2)continue;}
        if(floor(t*2*round(D)/D)%2)rect(x0+3,y0+h-6,3,4,TXTC);
      }
      for(j=y0;j<y0+h;j+=3)for(i=x0;i<x0+w;i++)teinte(i,j,rgb('#000000'),.16);
      ligne(x0+2,y0+2,x0+12,y0+2,REFLET);point(x0+2,y0+3,REFLET);
      /* les voyants du pupitre */
      for(i=0;i<7;i++){var on=(floor(t*round(D*4)/D*1+i*2.3)%3)===0;rect(92+i*8,98,4,3,on?(bogue?LEDR:[LED,LEDJ,CY][i%3]):rgb('#141828'));}
    }
    function armoire(t,D,q){
      var insere=q.nom==='disquette'&&q.u>2.2&&q.u<5,vit=insere?3:0,an=t*round(D*0.35)/D*PI2+(q.nom==='disquette'?PI2*3*G.doux(clamp((q.u-2.2)/2.8,0,1)):0),i,k;
      [[36,56],[50,56]].forEach(function(c,n){disque(c[0],c[1],6.6,6.6,rgb('#c8d0e0'));disque(c[0],c[1],5,5,rgb('#4a3424'));disque(c[0],c[1],2.2,2.2,rgb('#c8d0e0'));
        for(k=0;k<3;k++){var a=(n?-1:1)*an+k*PI2/3;ligne(c[0]+cos(a)*2,c[1]+sin(a)*2,c[0]+cos(a)*6,c[1]+sin(a)*6,rgb('#e8f0f8'));}point(c[0],c[1],K);});
      ligne(36,63,50,63,rgb('#4a3424'));ligne(36,63,43,68,rgb('#4a3424'));ligne(50,63,43,68,rgb('#4a3424'));point(43,68,CY);
      for(i=0;i<12;i++){var v=floor(t*round(D*(insere?9:2))/D+alea(i)*7)%(insere?2:5);point(33+(i%6)*4,44+floor(i/6)*3,v===0?(insere?LED:[LED,CY,LEDJ,LEDR][i%4]):rgb('#1c2030'));}
      rect(31,88,14,1,vit?LED:rgb('#284038'));
    }
    /* la table de travail contre le mur de droite, avec son tube cathodique */
    function poste(t,D,q){
      var tape=q.nom==='taper'&&q.u>0.8&&q.u<4.4,x=190,i,j;
      [187,218].forEach(function(a){bloc(BOIS,a,112,4,24);});bloc(BOIS,184,108,40,6);
      poly(BEIGE,[[194,78],[220,80],[220,104],[194,104]]);poly(BEIGE,[[190,80],[212,80],[214,83],[214,102],[190,102]]);rect(193,84,18,14,ECR);
      var n=tape?min(12,floor((q.u-0.8)*4)):floor(t*round(D*0.8)/D)%4;
      for(j=0;j<(tape?min(4,1+floor(n/3)):2);j++){var lg=tape?(j<floor(n/3)?13:(n%3+1)*4):6+j*4;for(i=0;i<lg;i+=2)point(195+i,86+j*3,j?TXT:TXTC);}
      if(floor(t*3*round(D)/D)%2)rect(196,86+min(4,floor(n/3)+1)*3,2,2,TXTC);
      point(196,100,LED);bloc(BEIGE,198,104,10,4);
      /* le clavier avance au bord de la table, vers elle */
      poly(BEIGE,[[180,106],[198,106],[196,111],[178,111]]);
      for(i=0;i<7;i++){var p=tape&&floor(q.u*13)%7===i;rect(181+i*2.2,107+(p?1:0),1.4,1.4,p?LEDJ:BEIGE.o);rect(180+i*2.2,109,1.4,1,BEIGE.d);}
    }
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x,y,i;
      volume(VERRE_,function(){mPoly([[cx-r,cy-r+1],[cx-r+1,cy-r],[cx+r-1,cy-r],[cx+r,cy-r+1],[cx+r,cy+r-1],[cx+r-1,cy+r],[cx-r+1,cy+r],[cx-r,cy+r-1]]);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r+1,cy-r+1,cx+r-1,cy+r-1,function(px,py){var a=px-cx,s=cy+niveau+a*clapot;return py>s+0.6?(a+py-cy>r*0.6?POTF:POT):py>s-0.5?POTC:0;});
      for(i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-3+i*3;y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1.5)rect(x,y,1.6,1.6,POTC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'siroter',d:4.2,x:118,y:166,face:0},
      {aller:[[150,152],[169,142]]},
      {geste:'taper',d:5.4,x:169,y:142,face:1.15},
      {aller:[[176,162],[164,179]]},
      {geste:'danser',d:5,x:130,y:180,face:0},
      {aller:[[90,162],[66,140]]},
      {geste:'disquette',d:5.6,x:66,y:140,face:-1.15},
      {aller:[[84,140],[104,136]]},
      {geste:'bogue',d:6.4,x:118,y:135,face:PI},
      {aller:[[94,150],[118,166]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    function taper(){var c=[[0.3,{}],[0.8,{fiole:false,fd:'ouverte',mg:[-6,22,12],md:[6,22,12],wG:1,wD:1,penche:1.6,regard:[1,0.2],bouche:'langue',yeux:'mi'},'r']],i;
      for(i=0;i<10;i++)c.push([1.05+i*0.29,{bas:i%2?0.7:0,ty:i%2?-0.5:0,roulis:i%4<2?0.05:-0.05,bouche:i<6?'langue':'dents',yeux:i<6?'mi':'ouvert'}]);
      c.push([4.25,{wG:0,wD:0,mg:[-14,40,4],md:[14,40,4],penche:0,etir:1.1,yeux:'joie',bouche:'rire',saut:3,dface:-0.7},'v'],[4.7,{saut:0,bas:2,etir:0.96,mg:[-12,24,6],md:[12,24,6],dface:-0.7},'v'],[5.4,REPOS]);return c;}
    function danser(){var c=[[0.3,{}],[0.6,{yeux:'joie',bouche:'rire',mg:[-18,28,6],md:[18,24,6],bas:1.5}]],i;
      for(i=0;i<8;i++){var g=i%2?1:-1;c.push([1+i*0.4,{mg:g>0?[-19,42,6]:[-15,20,8],md:g>0?[16,20,8]:[19,42,6],fg:g>0?'index':'poing',saut:i%2?3:0,bas:i%2?0:2,roulis:0.18*g,tx:2*g,dface:0.35*g,etir:i%2?1.05:0.97},'v']);}
      c.push([4.4,{saut:6,etir:1.12,mg:[-20,44,2],md:[20,44,2],fg:'ouverte',dface:0,roulis:0,tx:0,yeux:'joie',bouche:'rire'},'v'],[5,REPOS]);return c;}
    var gestes={
      siroter:[[0.3,{}],[0.8,{md:[10,30,10],regard:[0.6,0.6],bouche:'o',yeux:'grand',sourcil:0.8},'r'],[1.4,{md:[7,34,11],pf:-0.9,ta:-1.4,ty:0.8,yeux:'clos',bouche:'o'}],[2.2,{md:[7,34,11],pf:-1.15,ta:-1.8,yeux:'clos',bouche:'o',roulis:-0.08}],
        [2.6,{md:[15,22,7],pf:0.12,ta:0,yeux:'joie',bouche:'rire',bas:2,sourcil:1},'v'],[3.1,{yeux:'joie',bouche:'rire',saut:4,etir:1.08,mg:[-18,38,4],fg:'poing'},'r'],[3.5,{saut:0,bas:2,mg:[-14,26,6],fg:'poing',yeux:'joie'},'v'],[4.2,REPOS]],
      taper:taper(),
      danser:danser(),
      disquette:[[0.3,{}],[0.8,{mg:[-10,20,6],fg:'poing',disque:true,regard:[-0.3,0.6],bouche:'dents'}],[1.4,{mg:[-15,34,7],fg:'index',disque:true,regard:[-1,-0.6],yeux:'grand',bouche:'o',sourcil:1,roulis:-0.12},'r'],
        [2.0,{mg:[-10,24,14],fg:'poing',wG:1,disque:true,penche:1.6,regard:[-1,0.2],bouche:'langue',yeux:'mi'}],[2.3,{mg:[-10,24,14],wG:1,disque:false,penche:2.4},'v'],[2.8,{wG:0,penche:0,mg:[-12,18,4],fg:'ouverte',yeux:'grand',bouche:'o',sourcil:1.6,regard:[-1,-0.4],dface:0.5,ta:-1},'r'],
        [3.6,{dface:0.9,yeux:'grand',bouche:'o',sourcil:1.6,regard:[-1,-0.5],bas:2.5}],[4.1,{dface:1.15,saut:7,etir:1.1,mg:[-19,42,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[4.5,{dface:1.15,saut:0,bas:3,etir:0.92,mg:[-16,28,6],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[5.6,REPOS]],
      bogue:[[0.4,{}],[0.9,{fiole:false,fd:'ouverte',saut:5,etir:1.1,mg:[-19,38,2],md:[19,38,2],yeux:'grand',bouche:'o',sourcil:2,ta:-1.5},'v'],[1.3,{saut:0,bas:2.5,yeux:'grand',bouche:'o',sourcil:1.8,mg:[-17,32,4],md:[17,32,4]},'v'],
        [1.9,{bas:0,mg:[-7,30,11],fg:'poing',md:[13,18,2],froncer:1,bouche:'plat',yeux:'mi',roulis:0.14}],[2.3,{mg:[-10,42,9],fg:'poing',froncer:1.4,bouche:'dents',etir:1.08},'v'],[2.5,{mg:[-8,22,13],wG:1,fg:'poing',penche:2.6,bas:2,froncer:1.4,bouche:'dents'},'v'],
        [2.8,{mg:[-10,40,9],wG:0,fg:'poing',penche:0,froncer:1,bouche:'dents'},'v'],[3.05,{mg:[-8,22,13],wG:1,fg:'poing',penche:2.6,bas:2,froncer:1.4,bouche:'dents'},'v'],
        [3.6,{wG:0,penche:0,bas:0,mg:[-12,20,5],yeux:'grand',bouche:'o',sourcil:1.4,froncer:0}],[4.1,{dface:PI,fiole:true,fd:'tient',yeux:'joie',bouche:'rire',mg:[-18,40,4],fg:'poing',saut:7,etir:1.1},'v'],[4.5,{dface:PI,saut:0,bas:3,yeux:'joie',bouche:'rire',mg:[-16,28,6],fg:'poing'},'v'],
        [5.0,{dface:PI,saut:5,bas:0,yeux:'joie',bouche:'rire',mg:[-19,42,4],fg:'poing',md:[18,38,4]},'v'],[5.4,{dface:PI,saut:0,bas:1.5,yeux:'joie',bouche:'rire'},'v'],[6.4,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    function animer(t,D,q){
      var f=sin(t*PI2*round(D*1.7)/D),bogue=q.nom==='bogue'&&q.u>0.5&&q.u<3.4;
      tache(120,54,44+f,32,bogue?rgb('#ff4050'):rgb('#40e0a0'),bogue?0.16:0.07,4);tache(202,92,16+f*0.5,13,rgb('#50ffb0'),0.14,4);
      for(var i=0;i<8;i++){var u=(t*round(D/11)/D+alea(i))%1,x=(i%2?56:184)+(alea(i+20)-0.5)*40+sin(u*PI2*2+i)*2,y=30+u*80;if(sin(u*PI)>0.5)melange(round((x+.5)*G.z),round((y+.5)*G.z),rgb('#c0ffff'),0.5*sin(u*PI));}
    }
    function objets(t,D,q){return [
      {y:130,x:43,peindre:function(){armoire(t,D,q);}},
      {y:117,x:120,peindre:function(){ecran(t,D,q);}},
      {y:136,x:200,peindre:function(){poste(t,D,q);}}
    ];}
    function cibles(P,q){
      var nom=q.nom,u=q.u;PP=P;nCh=0;P.danse=nom==='danser'&&u>0.6&&u<4.4;
      if(nom==='taper'){var f=floor(u*12)%2;P.cibleG=[182,106+(f?-2:1)];P.cibleD=[190,106+(f?1:-2)];P.devantD=true;}
      else P.devantD=false;
      if(nom==='disquette')P.cibleG=[52,90];
      if(nom==='bogue')P.cibleG=[108,100];
    }
    function parDessus(){PP=null;}
    function note(x,y,c){rect(x,y+4,3,2.4,c);ligne(x+2,y-2,x+2,y+4,c);ligne(x+2,y-2,x+5,y,c);}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(nom==='disquette'&&u>0.7&&u<2.2&&P.mains){var m=P.mains[0];volume(METAL,function(){mPoly([[m[0]-5,m[1]-10],[m[0]+4,m[1]-10],[m[0]+4,m[1]-1],[m[0]-5,m[1]-1]]);});rect(m[0]-2,m[1]-9,4,3,BEIGE.l);rect(m[0]-3,m[1]-5,5,3,CY);if(u>1.3&&u<1.9)etoile(m[0]+6,m[1]-12,2,CY);}
      if(nom==='disquette'&&u>2.3&&u<4.2){var a=(u-2.3)/1.9;tache(43,78,20+a*30,20+a*30,rgb('#58ffa8'),0.3*(1-a),4);for(i=0;i<10;i++){var v=(a*2.2+i/10)%1;rect(46+v*40+sin(i*3)*6,78-v*34+cos(i*2)*12*v,2,2,i%2?LED:CY);}}
      if(nom==='danser'&&u>0.8&&u<4.6){for(i=0;i<4;i++){var w=(u*0.8+i/4)%1,g=i%2?1:-1;if(w<0.85)note(tx+g*(17+w*14)-2,ty+6-w*34+sin(w*9)*2,[LED,CY,emi('#ff78c8'),LEDJ][i]);}}
      if(nom==='bogue'&&u>0.8&&u<1.6){ligne(tx+17,ty-18,tx+17,ty-10,LEDR,2);rect(tx+17,ty-8,2,2,LEDR);}
      if(nom==='bogue'&&(u>2.5&&u<2.75||u>3.05&&u<3.3)){for(i=0;i<8;i++){var an=i*PI2/8;ligne(108+cos(an)*5,99+sin(an)*4,108+cos(an)*10,99+sin(an)*7,LEDJ);}}
      if(nom==='bogue'&&u>3.9&&u<5.9){var a3=(u-3.9)/2;for(i=0;i<34;i++){var vx=(alea(i)-0.5)*80,x3=tx+vx*a3,y3=ty-16-sin(min(1,a3*2)*PI/2)*(6+alea(i+3)*24)+a3*a3*70*(0.5+alea(i+7)*0.6),c=[LED,CY,LEDJ,emi('#ff78c8'),REFLET][i%5];rect(x3,y3,1.6,(floor(t*9)+i)%2?2.4:1,c);}}
      if(nom==='siroter'&&u>2.6&&u<3.6&&bouche){for(i=0;i<3;i++){var v2=(u-2.6)*1.6+i/3;etoile(tx-20+i*20,ty-10-(v2%1)*8,(v2%1)<0.3?1:2,LED);}}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.16],fond:[134,182],vitesse:48,foulee:11,lumPerso:lumPerso,lumObjet:lum,lampeX:120,lisere:[0,26,20],ombre:rgb('#060814'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:1.6};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.wandoos=wandoos_;
})();
