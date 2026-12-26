/* SOREAL IDLE — labos en pixel art, réglages du Labo de la barbe de magie : un apothicaire très grand et très mince, au turban, à la longue barbe tressée qui n'en fait qu'à sa tête.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). La barbe, le turban et la flûte sont dessinés ici. */
(function(){
  'use strict';
  function magicBeard_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#5e2c20','#a4664a','#c68460','#e0a47e'),VIOLET=T('#2e0c5a','#6424a8','#8c42d8','#bc7cf8'),MANTEAU=T('#5a4878','#b0a0cc','#dcd0ee','#f8f2ff'),
        TURBAN=T('#04303a','#08606a','#0e8a8c','#2cc0b4'),BOIS=T('#220e10','#401c1a','#5c2c24','#7c4232'),BOISC=T('#341a14','#64341e','#88502a','#aa6c3a'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),
        CUIVRE=T('#44180c','#843418','#b85426','#ec8a4c'),VERRE_=T('#3a3a68','#747cb4','#a0a8d6','#dce4f8'),TERRE=T('#3a1210','#742a1c','#9c4028','#c86040'),PIERRE=T('#2a1c34','#54405c','#6e5872','#907890'),
        OSIER=T('#3a2408','#7a5214','#a47422','#d0a044'),TISSU=T('#3c0828','#741448','#9c2262','#c84484');
    var BLANC=rgb('#f4f0f6'),K=rgb('#1c0c18'),ORC=emi('#ffd84a'),MAUVE=emi('#c470ff'),MAUVEC=emi('#f0d0ff'),MAUVEF=emi('#8830cc'),ROSE=emi('#ff80c8'),CYAN=emi('#70f0e0'),REFLET=emi('#fff4ff');

    var style={peau:PEAU,cheveux:VIOLET,blouse:MANTEAU,chemise:T('#2a0848','#4c1680','#6a26ac','#9048d4'),noeud:OR,pantalon:T('#1c0830','#34105a','#48187c','#6428a4'),
      souliers:T('#6a3c10','#a86c18','#d89824','#f8c850'),gants:T('#06343a','#0a5c64','#10828a','#2cb0b0'),monture:OR,stylo:TISSU,nez:T('#70321e','#b06a4a','#cc8662','#e8aa84'),
      carrure:{largeur:0.76,hauteur:1.1,tete:11.2,jambes:21,blouse:14},verre:[3.7,3.5],frange:0.8,
      touffes:[[1.8,0.05,6],[-1.8,0.05,6],[2.3,-0.3,7],[-2.3,-0.3,7],[2.9,-0.45,7],[-2.9,-0.45,7],[3.14,-0.2,6]]};

    var SOL=116,MORTIER={x:45,y:112},PANIER={x:203,y:129},ALAMBIC={x:154,y:100};
    var lum=G.lumiere([0.46,0.38,0.60],[
      {x:66,y:42,rx:80,ry:74,c:[0.62,0.36,0.18]},
      {x:176,y:42,rx:80,ry:74,c:[0.56,0.32,0.22]},
      {x:118,y:164,rx:108,ry:48,c:[0.58,0.36,0.46]},
      {x:202,y:130,rx:44,ry:42,c:[0.18,0.08,0.40]},
      {x:45,y:110,rx:42,ry:36,c:[0.16,0.08,0.30]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.82+0.22,0.88,1.08),clamp(l[1]*0.82+0.22,0.82,1.02),clamp(l[2]*0.8+0.22,0.9,1.1)];}

    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function capsule(t,x1,y1,x2,y2,r1,r2){volume(t,function(){mCapsule(x1,y1,x2,y2,r1,r2);});}
    function ombreMur(x,y,w,h){var i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+3,y+j+4,rgb('#12061c'),.34);}
    function jarre(x,y,w,h,t){poly(t,[[x-w*0.3,y-h],[x+w*0.3,y-h],[x+w/2,y-h*0.66],[x+w*0.38,y],[x-w*0.38,y],[x-w/2,y-h*0.66]]);bloc(BOISC,x-w*0.3,y-h-3,w*0.6+1,3);rect(x-w*0.3,y-h*0.55,w*0.6,3,PIERRE.l);point(x-w*0.3,y-h*0.7,t.l);}

    /* ---------- l'apothicairerie : enduit prune, niches en arcade, tomettes hexagonales et grand tapis ---------- */
    function salle(){
      var ENDUIT=[rgb('#6a3a62'),rgb('#723f68'),rgb('#62345c')];
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y>SOL+cote*1.35)return 0;
        if(y>SOL-12-cote*0.5){var p=y-(SOL-12-cote*0.5),u=cote?x*2.4:x;if(p<2.4)return rgb('#d8a848');var mu=((u%12)+12)%12;return abs(mu-6)+abs(p-7.4)<4.4?(abs(mu-6)+abs(p-7.4)<2?rgb('#e8b84c'):rgb('#2c8890')):rgb('#1c4858');}
        var n=sin(x*0.13+y*0.05)+sin(y*0.17-x*0.04)+alea(floor(x/3)*7+floor(y/3)*131)*0.9;
        return ENDUIT[n>1?1:n<-0.3?2:0];});
      ligne(21,0,21,SOL,rgb('#3c1c3c'),1.5);ligne(218,0,218,SOL,rgb('#3c1c3c'),1.5);
      /* la frise du haut : des arcs suspendus */
      remplir(0,0,240,20,function(x,y){var u=(((x-8)%28)+28)%28,h=9+pow2((u-14)/14)*9;return y<h-2?rgb('#2c1234'):y<h?rgb('#d8a848'):0;});
      var TOM=[rgb('#8a4438'),rgb('#96503e'),rgb('#7c3a34'),rgb('#8e4a3c')];
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var w=300/(y-52),v=w*7,u=(x-120)*w/34+20,r=floor(v),uu=u+(r%2)*0.5,i=floor(uu),dv=v-r,du=uu-i;
        if(du<0.09||dv<0.1+abs(du-0.5)*0.12)return rgb('#4c2030');if(du<0.17||dv>0.88)return rgb('#a8604a');
        return TOM[floor(alea(i*13+r*7)*4)];});
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#14041c'),.48*(1-(y-SOL)/9));
    }
    function tapis(){
      function t(m,c){mPolyT([[62+m,143+m*0.4],[174-m,143+m*0.4],[190-m*1.3,185-m*0.4],[46+m*1.3,185-m*0.4]],c);}
      function mPolyT(p,c){volume({o:c,d:c,b:c,l:c},function(){mPoly(p);},true);}
      t(0,rgb('#e8b84c'));t(2.4,rgb('#5a1448'));t(7,rgb('#d8a848'));t(8.6,rgb('#7c1c58'));
      var i;for(i=0;i<11;i++){point(66+i*10.4,146,rgb('#40c0b0'));point(50+i*13.6,182,rgb('#40c0b0'));}
      poly(T('#2a0c48','#241050','#3c1c74','#5a30a0'),[[118,149],[152,163],[118,178],[84,163]]);
      poly(T('#08404a','#106470','#1c8c92','#38bcb4'),[[118,155],[138,163],[118,172],[98,163]]);rond(OR,118,163,5,2.6);
      for(i=50;i<=186;i+=4){var haut=i>=66&&i<=170;if(haut)ligne(i,143,i,140,rgb('#d8a848'));ligne(i,185,i-1,188,rgb('#d8a848'));}
    }
    function niche(cx,y0,l,h){
      ombreMur(cx-l,y0,l*2,h);
      volume(OR,function(){mEllipse(cx,y0+l,l+3,l+3);mPoly([[cx-l-3,y0+l],[cx+l+3,y0+l],[cx+l+3,y0+h],[cx-l-3,y0+h]]);});
      volume(T('#1c0828','#1c0828','#2a1040','#3a1c54'),function(){mEllipse(cx,y0+l,l,l);mPoly([[cx-l,y0+l],[cx+l,y0+l],[cx+l,y0+h-1],[cx-l,y0+h-1]]);});
      bloc(BOISC,cx-l-5,y0+h,l*2+11,4);
    }
    function meubles(){
      salle();tapis();
      /* trois niches : jarres en haut, pots en bas */
      niche(50,30,17,48);niche(112,24,20,54);niche(176,30,17,48);
      bloc(BOIS,34,54,33,3);jarre(42,54,11,13,TERRE);jarre(57,54,9,10,TURBAN);jarre(40,78,10,12,TISSU);jarre(52,78,12,16,OR);jarre(62,78,8,9,PIERRE);
      bloc(BOIS,93,52,39,3);jarre(100,52,9,11,TURBAN);jarre(112,52,13,17,CUIVRE);jarre(125,52,9,10,TISSU);
      jarre(98,78,11,13,OR);jarre(110,78,8,9,PIERRE);jarre(122,78,14,19,TERRE);
      bloc(BOIS,160,54,33,3);jarre(167,54,9,10,OR);jarre(182,54,11,14,TISSU);jarre(166,78,12,14,TURBAN);jarre(179,78,8,10,TERRE);jarre(188,78,9,12,PIERRE);
      /* herbes séchées pendues */
      [[78,0],[142,1],[210,0]].forEach(function(p){ligne(p[0],10,p[0],26,OSIER.o);var v=p[1]?T('#2a0c48','#4c1c80','#7034b0','#a060e0'):T('#14300c','#28541c','#3c7828','#68a440');
        [-5,0,5].forEach(function(d){capsule(v,p[0],27,p[0]+d,39,1,3);point(p[0]+d,41,v.l);});rect(p[0]-2,25,5,3,TISSU.b);});
      /* la table basse du mortier */
      ombreMur(28,118,36,14);[29,59].forEach(function(a){bloc(BOIS,a,120,4,14);});bloc(BOISC,25,117,42,5);ligne(27,122,64,122,BOIS.o);
      /* le meuble à tiroirs sous l'alambic */
      ombreMur(136,104,38,24);bloc(BOIS,136,103,39,23);for(var j=0;j<2;j++)for(var i=0;i<3;i++){bloc(BOISC,138+i*12,106+j*9,11,8);point(143+i*12,110+j*9,OR.l);}bloc(BOISC,134,100,43,4);
      /* un coussin posé contre le mur */
      rond(TISSU,81,120,12,6);rond(T('#08404a','#106470','#1c8c92','#38bcb4'),81,113,9,4.6);[70,92].forEach(function(a){capsule(OR,a,121,a,126,1.6,0.6);});
    }
    function lueurs(){
      [[50,37],[176,37]].forEach(function(p){for(var i=0;i<3;i++)point(p[0]-6+i*6,p[1]-1+(i%2)*2,emi('#e0c8ff'));});
      /* lune en croissant peinte sur la niche centrale */
      disque(112,30,5,5,emi('#ffe8a0'));disque(114.6,28.4,4.4,4.4,emi('#2a1040'));point(101,31,REFLET);point(124,34,REFLET);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#14061c'));meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : grande amphore et herbes à gauche, coussin, cornues et plateau de cuivre à droite ---------- */
    function peindrePremier(f){
      G.viser(f);var i;
      var AMB=T('#1c0616','#4a1030','#701c46','#a0346a'),VERTP=T('#04180e','#0c3420','#165030','#38844c');
      /* l'amphore et ses tiges */
      [[4,156,-5],[12,150,0],[21,158,4]].forEach(function(p){ligne(12,176,p[0],p[1],VERTP.b,1.4);for(i=0;i<4;i++){var u=i/4,x=mix(p[0],12,u),y=mix(p[1],176,u);rond(VERTP,x-3,y,3,1.8);rond(VERTP,x+3,y+2,3,1.8);}rond(VIOLET,p[0],p[1]-1,3,3.4);point(p[0]-1,p[1]-3,MAUVEC);});
      poly(TERRE,[[6,174],[19,174],[18,180],[29,190],[26,205],[0,205],[-3,190],[8,180]]);bloc(TERRE,3,170,19,5);ligne(-1,190,27,190,OR.d,2);ligne(0,196,26,196,OR.d);
      for(i=2;i<26;i+=5){point(i,193,OR.l);}anneau(3,184,5,7,2,function(x){return x<0?TERRE.d:0;});ligne(6,184,4,200,TERRE.l);
      /* grimoire ouvert et cristaux */
      poly(BOISC,[[30,196],[46,192],[63,196],[63,205],[30,205]]);poly(MANTEAU,[[32,194],[46,191],[46,202],[32,204]]);poly(MANTEAU,[[46,191],[61,194],[61,204],[46,202]]);
      for(i=0;i<3;i++){ligne(35,196+i*2.6,43,195+i*2.6,i?MANTEAU.o:MAUVEF);ligne(49,195+i*2.6,58,196+i*2.6,MANTEAU.o);}
      ligne(46,192,50,204,TISSU.b,2);
      /* à droite : plateau de cuivre, cornues et balance */
      poly(CUIVRE,[[178,197],[246,192],[246,199],[180,203]]);ligne(180,197,244,192.6,CUIVRE.l);poly(BOIS,[[186,203],[246,199],[246,206],[188,206]]);
      function cornue(x,y,r,c,cc){rond(VERRE_,x,y,r,r);disque(x,y+1,r-2,r-3,c);rect(x-r+3,y-1,r*2-6,1.6,cc);capsule(VERRE_,x+1,y-r+2,x-6,y-r-7,2,1.2);point(x-r+3,y-3,BLANC);point(x-r+3,y-2,BLANC);}
      cornue(229,184,11,emi('#8a34cc'),emi('#e0a8ff'));cornue(208,190,7,emi('#1c9a8c'),emi('#90f0e0'));
      /* la petite balance */
      ligne(189,196,189,174,OR.b,2);ligne(179,176,199,174,OR.l,1.4);rond(OR,189,173,2,2);
      [[179,176],[199,174]].forEach(function(p){ligne(p[0],p[1],p[0]-4,p[1]+10,OR.d);ligne(p[0],p[1],p[0]+4,p[1]+10,OR.d);poly(OR,[[p[0]-5,p[1]+10],[p[0]+5,p[1]+10],[p[0]+3,p[1]+13],[p[0]-3,p[1]+13]]);});
      disque(178,185,2,1.6,MAUVE);disque(181,185,1.6,1.4,ROSE);poly(BOISC,[[183,196],[195,196],[197,199],[181,199]]);
      [[216,200],[221,202],[240,198]].forEach(function(p){rond(OR,p[0],p[1],3,1.8);});
    }

    /* ---------- les objets vivants ---------- */
    function lanterne(x,l,t,D,n){
      var a=sin(t*PI2*round(D/(3.6+n))/D+n*2)*0.07,px=x+sin(a)*l,py=cos(a)*l;
      ligne(x,8,px,py,OR.d);
      poly(OR,[[px-3,py],[px+3,py],[px+7,py+5],[px-7,py+5]]);
      volume({o:emi('#8a3408'),d:emi('#e07a20'),b:emi('#ffae3c'),l:emi('#ffe490')},function(){mPoly([[px-6,py+6],[px+6,py+6],[px+4,py+17],[px-4,py+17]]);});
      [-6,0,6].forEach(function(d){ligne(px+d,py+5,px+d*0.66,py+18,OR.o);});disque(px,py+11,2,3,emi('#fff6c0'));
      poly(OR,[[px-5,py+17],[px+5,py+17],[px,py+22]]);point(px,py+23,ORC);
    }
    function mortier(t,angle,pile){
      var x=MORTIER.x,y=MORTIER.y,a=angle;
      poly(PIERRE,[[x-12,y-7],[x+12,y-7],[x+8,y+4],[x-8,y+4]]);bloc(PIERRE,x-6,y+3,13,3);rond(PIERRE,x,y-7,12,3.4);disque(x,y-7,9.6,2.2,MAUVEF);disque(x-2,y-7.4,4,1,MAUVE);
      var px=x+cos(a)*5,hx=x+cos(a)*9+3;capsule(BOISC,px,y-7,hx,y-21+sin(a)*1.6,2.6,1.7);rond(BOISC,hx,y-22+sin(a)*1.6,2.6,2.6);
      ligne(x-9,y-3,x+9,y-3,PIERRE.l);point(x,y-1,OR.l);point(x-4,y-1,OR.b);point(x+4,y-1,OR.b);
    }
    function panier(t,D){
      var x=PANIER.x,y=PANIER.y,i;
      poly(OSIER,[[x-13,y-7],[x+13,y-7],[x+15,y+3],[x+9,y+13],[x-9,y+13],[x-15,y+3]]);
      for(i=0;i<4;i++)ligne(x-13,y-3+i*4.4,x+13,y-3+i*4.4,OSIER.o);for(i=-10;i<=10;i+=5){ligne(x+i,y-6,x+i*0.8,y+12,OSIER.l);}
      rond(OSIER,x,y-7,14,3.6);disque(x,y-7,11,2.2,K);
    }
    function alambic(t,D){
      var x=ALAMBIC.x,y=ALAMBIC.y,i;
      poly(CUIVRE,[[x-11,y],[x-13,y-9],[x-7,y-17],[x+3,y-17],[x+9,y-9],[x+7,y]]);rond(CUIVRE,x-2,y-18,7,4);capsule(CUIVRE,x-2,y-20,x-2,y-27,3,2);
      capsule(CUIVRE,x-2,y-27,x+9,y-27,1.6,1.6);capsule(CUIVRE,x+9,y-27,x+15,y-15,1.6,1.4);ligne(x-10,y-9,x+6,y-9,CUIVRE.l);point(x-8,y-12,REFLET);
      rond(VERRE_,x+16,y-6,5.4,6);disque(x+16,y-4,3.8,3.4,MAUVE);rect(x+14,y-15,4,4,VERRE_.d);point(x+13,y-8,REFLET);
      var u=(t*round(D*1.2)/D)%1;if(u<0.6)rect(x+15.4,y-14+u*u*20,1.4,2,MAUVEC);
      for(i=0;i<3;i++){var v=(t*round(D/2.8)/D+i/3)%1;if(sin(v*PI)>0.4)disque(x-2+sin(v*7+i)*3,y-31-v*14,1+v*1.8,1+v*1.8,emi(v<0.5?'#c8a0e8':'#9870b8'));}
      volume({o:emi('#a83010'),d:emi('#e86018'),b:emi('#ff9a20'),l:emi('#ffe070')},function(){var f=sin(t*PI2*round(D*6)/D);mPoly([[x-5,y],[x-2+f,y-5],[x+1,y]]);},true);
    }
    var fioleVue=null;
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x;fioleVue=[cx,cy,r,angle,clapot,niveau,t];
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+5),cy+uy*(r+5),2,1.8);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?emi('#9030b0'):emi('#e060d8')):py>s-0.5?emi('#ffc0f4'):0;});
      for(var i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);var y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,MAUVEC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+5),by=cy+uy*(r+5);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,OR.l);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'saluer',d:4.4,x:118,y:172,face:0},
      {aller:[[94,150],[72,141]]},
      {geste:'pilon',d:6,x:72,y:141,face:-0.95},
      {aller:[[120,146],[152,142],[172,141]]},
      {geste:'flute',d:6.6,x:172,y:141,face:0.9},
      {aller:[[142,158],[112,160]]},
      {geste:'lotion',d:6.4,x:112,y:160,face:0},
      {aller:[[80,170],[116,168]]},
      {geste:'mediter',d:6.4,x:116,y:168,face:0},
      {aller:[[118,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      saluer:[[0.3,{}],[0.9,{mg:[-4,29,11],roulis:-0.08,yeux:'joie',bouche:'sourire'}],[1.5,{bas:4,etir:0.9,penche:2.6,ty:-3,ta:3,mg:[-4,27,12],yeux:'clos'},'r'],[2.1,{bas:4,etir:0.9,penche:2.6,ty:-3,ta:3,mg:[-4,27,12],yeux:'clos'}],
        [2.6,{bas:0,etir:1.06,penche:0,ty:0,ta:0,yeux:'ouvert',bouche:'dents',sourcil:1.3,mg:[-19,38,6],roulis:0.1},'r'],[3.3,{mg:[-18,41,6],yeux:'joie',bouche:'rire',md:[17,34,8]}],[4.4,REPOS]],
      pilon:[[0.4,{}],[1.0,{fg:'poing',wG:1,penche:2,bas:1.6,regard:[-0.9,0.7],froncer:0.4,bouche:'sourire'},'r'],[2.0,{wG:1,yeux:'mi',froncer:0.7,bouche:'langue'}],[3.3,{wG:1,yeux:'mi',froncer:0.7,bouche:'langue',penche:2.4}],
        [3.6,{wG:1,yeux:'grand',bouche:'o',sourcil:1.5,froncer:0,penche:1}],[4.3,{wG:0,penche:-1,bas:0,mg:[-12,42,10],fg:'index',yeux:'clos',bouche:'o',ty:1.6,etir:1.06},'r'],[4.6,{yeux:'clos',bouche:'o',ty:-1,bas:3,etir:0.92,penche:1.6},'v'],[5.1,{bas:0,etir:1,penche:0,ty:0,yeux:'joie',bouche:'rire'},'r'],[6,REPOS]],
      flute:[[0.4,{}],[1.0,{fiole:false,fd:'poing',fg:'poing',mg:[-3,43,14],md:[5,37,14],bouche:'o',yeux:'mi',ty:-0.6,regard:[0.8,0.3]},'r'],[1.8,{mg:[-3,43,14],md:[5,37,14],yeux:'clos',roulis:0.14,bas:1.4}],[2.6,{roulis:-0.12,bas:0,yeux:'clos'}],[3.4,{roulis:0.14,bas:1.4,yeux:'mi'}],[4.2,{roulis:-0.12,bas:0,yeux:'clos'}],[5.0,{roulis:0.1,yeux:'ouvert',regard:[1,0]}],
        [5.6,{mg:[-18,38,6],fg:'ouverte',md:[17,34,6],fd:'ouverte',bouche:'rire',yeux:'joie',roulis:0,saut:3,sourcil:1},'r'],[6.0,{saut:0,bas:1.6,bouche:'rire',yeux:'joie'},'v'],[6.6,REPOS]],
      lotion:[[0.3,{}],[0.8,{md:[14,40,10],regard:[0.6,-0.3],sourcil:0.8,bouche:'dents'},'r'],[1.5,{md:[9,35,16],pf:-1.9,yeux:'mi',regard:[0.1,1],bouche:'langue',froncer:0.6}],[2.2,{md:[9,35,16],pf:-2.05,yeux:'mi',regard:[0.1,1],bouche:'langue'}],
        [2.6,{md:[18,33,8],pf:0.12,yeux:'ouvert',regard:[0,1],bouche:'sourire'}],[3.1,{yeux:'grand',bouche:'o',sourcil:1.8,regard:[-0.9,0.4],mg:[-18,30,6],roulis:-0.14},'r'],[3.9,{yeux:'grand',bouche:'o',sourcil:1.8,regard:[-1,-0.6],mg:[-20,38,6],roulis:-0.16}],
        [4.6,{yeux:'joie',bouche:'rire',regard:[0,0],mg:[-19,42,4],md:[19,38,6],roulis:0.14,saut:4},'v'],[5.0,{saut:0,bas:2,yeux:'joie',bouche:'rire'},'v'],[5.5,{bas:0,yeux:'joie',bouche:'rire',mg:[-7,26,13],fg:'ouverte'},'r'],[6.4,REPOS]],
      mediter:[[0.4,{}],[1.1,{fiole:false,fd:'ouverte',mg:[-3,30,13],md:[3,30,13],yeux:'clos',bouche:'sourire',bas:2.4}],[1.9,{bas:0,saut:9,etir:1.05,yeux:'clos'},'r'],[2.8,{saut:13,mg:[-19,30,7],md:[19,30,7],yeux:'clos',roulis:0.08}],
        [3.7,{saut:10,roulis:-0.08,yeux:'clos'}],[4.5,{saut:13,mg:[-19,42,5],md:[19,42,5],yeux:'grand',bouche:'o',sourcil:1.6,roulis:0}],[5.1,{saut:0,bas:3.6,etir:0.9,mg:[-16,22,6],md:[16,22,6],yeux:'grand',bouche:'o'},'v'],[5.6,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[6.4,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    var temps=0,duree=1,info={nom:'',u:0};
    function animer(t,D,q){
      temps=t;duree=D;info=q;var f=sin(t*PI2*round(D*1.3)/D),g=sin(t*PI2*round(D*2.7)/D),i;
      lanterne(78,44,t,D,0);lanterne(147,48,t,D,1);
      tache(78,55,24+f+g*0.5,24+f,rgb('#ffa850'),0.24,5);tache(147,59,24-f+g*0.5,24-f,rgb('#ffa850'),0.24,5);
      tache(ALAMBIC.x+16,ALAMBIC.y-4,12+g*0.6,12,rgb('#c060ff'),0.22,4);
      for(i=0;i<12;i++){var u=(t*round(D/12)/D+alea(i))%1,x=30+alea(i+4)*180+sin(u*PI2*2+i)*5,y=160-u*130;if(sin(u*PI)>0.6)point(x,y,i%3?MAUVE:CYAN);}
      [[101,31],[124,34],[62,46],[164,46]].forEach(function(p,n){var v=((t*round(D/3.4)/D)+n*0.27)%1;if(v<0.12)etoile(p[0],p[1],v<0.04?1:2,MAUVE);});
    }
    function objets(t,D,q){
      var nom=q.nom,u=q.u;
      return [{y:134,x:MORTIER.x,peindre:function(){mortier(t,nom==='pilon'?anglePilon(u):0.5,0);}},{y:126,x:ALAMBIC.x,peindre:function(){alambic(t,D);}},{y:140,x:PANIER.x,peindre:function(){panier(t,D);}}];
    }
    function anglePilon(u){var v=clamp((u-0.9)/2.7,0,1);return 0.5+v*v*(3-2*v)*PI2*5;}
    function cibles(P,q){
      if(q.nom==='pilon'){var a=anglePilon(q.u);P.cibleG=[MORTIER.x+cos(a)*9+3,MORTIER.y-22+sin(a)*1.6];}
    }

    /* ---------- la barbe, les moustaches, le turban ---------- */
    function tete_(P){
      var R=style.carrure.tete*P.s,rx=R*1.02,ry=R*0.94,hx=P.tete[0],hy=P.tete[1],inc=P.roulis,th=P.th;
      return {hx:hx,hy:hy,rx:rx,ry:ry,sur:function(a,e,k){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*k-inc*sin(e)*ry*0.6,y:hy-sin(e)*ry*k+inc*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}};
    }
    function anim(u,a,b,c,d){return clamp((u-a)/(b-a),0,1)*clamp((d-u)/(d-c),0,1);}
    /* les points de la tresse : elle tombe jusqu'aux genoux ; la lotion la fait serpenter dans les airs, la méditation la soulève */
    function chemin(P,H){
      var s=P.s,st=sin(P.th),ct=cos(P.th),mb=H.sur(0,-0.62,0.97),m={x:mb.x,y:mb.y+10.5*s},N=12,L=(P.y-m.y-11*s),i,pts=[];
      var vif=info.nom==='lotion'?anim(info.u,2.5,3.5,4.9,5.6):0,leve=info.nom==='mediter'?anim(info.u,1.5,2.8,4.6,5.3):0;
      var bal=sin(temps*PI2*round(duree/2.4)/duree),w=temps*PI2*round(duree*0.9)/duree;
      for(i=0;i<=N;i++){var k=i/N;
        var x=m.x+st*sin(k*PI*0.6)*4+sin(k*3.4-w)*k*2.2+bal*k*k*1.6-P.roulis*10*k,y=m.y+L*k;
        if(k>0.82)x+=(k-0.82)*24*(st>0.3?-1:1);
        if(vif>0){x-=vif*(k*34+sin(k*7-info.u*7)*4*k);y-=vif*(k*k*L*0.92-sin(k*PI)*7+sin(k*6-info.u*6)*3*k);}
        if(leve>0){x+=leve*(k*32+sin(k*6-info.u*4)*3*k);y-=leve*k*k*L*0.7;}
        pts.push([x,y]);}
      return pts;
    }
    function tresse(pts,s,r0,r1){
      var N=pts.length-1,i;
      volume(VIOLET,function(){for(i=0;i<N;i++){var a=r0+(r1-r0)*(i/N),b=r0+(r1-r0)*((i+1)/N);mCapsule(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],a*s,b*s);}});
      for(i=1;i<N;i++){var p=pts[i],q=pts[i-1],dx=p[0]-q[0],dy=p[1]-q[1],l=sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,r=(r0+(r1-r0)*i/N)*s*0.75;dx/=l;dy/=l;
        ligne(q[0]+nx*r,q[1]+ny*r,p[0],p[1],VIOLET.o);ligne(q[0]-nx*r,q[1]-ny*r,p[0],p[1],VIOLET.d);point(p[0]-nx*r*0.5-dx,p[1]-ny*r*0.5-dy,VIOLET.l);}
    }
    function anneauBarbe(p,r){volume(OR,function(){mEllipse(p[0],p[1],r,2);});point(p[0]-1,p[1],OR.l);}
    function barbe(P,H){
      var s=P.s,m=H.sur(0,-0.62,0.97),pts=chemin(P,H),ct=cos(P.th);
      var jg=H.sur(-0.62,-0.72,1.02),jd=H.sur(0.62,-0.72,1.02),c=H.sur(0,-0.86,0.98);
      volume(VIOLET,function(){mPoly([[jg.x,jg.y],[m.x-5*s,m.y+6*s],[m.x,m.y+7*s],[m.x+5*s,m.y+6*s],[jd.x,jd.y],[c.x+5*s,c.y+9*s],[c.x,c.y+12*s],[c.x-5*s,c.y+9*s]]);});
      tresse(pts,s,4.6,1.8);
      anneauBarbe(pts[3],4.6*s);anneauBarbe(pts[8],3.4*s);
      var f=pts[12],g=pts[11],dx=f[0]-g[0],dy=f[1]-g[1];
      volume(VIOLET,function(){[-0.7,0,0.7].forEach(function(a){var x=dx*cos(a)-dy*sin(a),y=dx*sin(a)+dy*cos(a),l=sqrt(x*x+y*y)||1;mCapsule(f[0],f[1],f[0]+x/l*6*s,f[1]+y/l*6*s,1.8*s,0.5);});});
      anneauBarbe(f,2.6*s);
      return pts;
    }
    function moustache(P,H){
      var s=P.s,m=H.sur(0,-0.62,0.98),monte=P.bouche==='rire'||P.bouche==='o'?-0.6:0,w=sin(temps*PI2*round(duree/1.8)/duree);if(m.z<0.25)return;
      volume(VIOLET,function(){[-1,1].forEach(function(g){var k=max(0.3,min(1,H.sur(g*0.55,-0.55,1).z*1.2)),y=m.y-2.4+monte;
        mCapsule(m.x+g*0.8,y-0.6,m.x+g*6*s*k,y,1.1*s,1.4*s);mCapsule(m.x+g*6*s*k,y,m.x+g*9.4*s*k,y+6+w*g*0.5,1.3*s,0.9*s);mCapsule(m.x+g*9.4*s*k,y+6+w*g*0.5,m.x+g*12.6*s*k,y+9+w,0.9*s,0.4);});});
      ligne(m.x-5*s,m.y-2.6+monte,m.x-2,m.y-3+monte,VIOLET.l);
    }
    /* le pan du turban (Norman, 2026-12-26 : « garder le bonnet avec une partie qui pend, mais mieux faite ») : une vraie bande d'étoffe qui sort de sous le turban, passe derrière l'oreille et tombe sur l'épaule, finie par un galon et des franges.
     * Toujours dessinée, et dessinée AVANT le turban qui recouvre son attache. */
    function pan(P,H,y){
      var s=P.s,d=clamp(sin(2.2+P.th)*4,-1,1),x=H.hx+P.roulis*6+sin(2.2+P.th)*H.rx*1.02,v=sin(temps*PI2*round(duree/1.6)/duree)*1.2;
      var A=[x,y-3],B=[x+d*5,y+5*s],C=[x+d*7.5+v*0.5,y+15*s],D=[x+d*6+v*1.4,y+25*s];
      volume(TURBAN,function(){mPoly([[A[0]-3.2,A[1]],[A[0]+3.2,A[1]],[B[0]+3.4,B[1]],[C[0]+2.8,C[1]],[D[0]+3.8,D[1]],[D[0]-3.8,D[1]],[C[0]-2.8,C[1]],[B[0]-3.4,B[1]]]);});
      ligne(A[0],A[1]+1,B[0],B[1],TURBAN.d);ligne(B[0],B[1],C[0]-d,C[1],TURBAN.d);ligne(C[0]-d,C[1],D[0]-d*1.4,D[1]-3,TURBAN.d);ligne(B[0]+d*1.6,B[1],C[0]+d*1.4,C[1],TURBAN.l);
      ligne(D[0]-3.4,D[1]-2,D[0]+3.4,D[1]-2,OR.b,1.6);[-2.6,0,2.6].forEach(function(o){ligne(D[0]+o,D[1]+1,D[0]+o+v*0.4,D[1]+4,OR.d);point(D[0]+o+v*0.4,D[1]+4,OR.l);});
    }
    function turban(P,H){
      var s=P.s,st=sin(P.th),ct=cos(P.th),x=H.hx+P.roulis*6,y=H.hy-H.ry*0.83,rx=H.rx,saute=P.saut>6?-(P.saut-6)*0.18:0;y+=saute;
      pan(P,H,y);
      volume(TURBAN,function(){mEllipse(x,y-2.4*s,rx*1.2,5*s);mEllipse(x-st*2,y-8*s,rx*0.98,6.4*s);mEllipse(x-st*3+P.roulis*4,y-14*s,rx*0.58,4.6*s);});
      ligne(x-rx*1.1,y-2*s,x+rx*0.2+st*6,y-9.6*s,TURBAN.o);ligne(x+rx*1.1,y-2*s,x-rx*0.2+st*6,y-9.6*s,TURBAN.d);ligne(x-rx*0.9,y-7*s,x+st*4,y-13*s,TURBAN.l);ligne(x+rx*0.85,y-8*s,x+rx*0.2,y-13.6*s,TURBAN.d);
      ligne(x-rx*1.12,y+0.4,x+rx*1.12,y+0.4,OR.b,1.6);
      if(ct>-0.1){var gx=x+st*rx*0.9,gy=y-6*s,k=sin(temps*PI2*round(duree/2.2)/duree)*1.5;
        volume(MANTEAU,function(){mCapsule(gx,gy-4,gx-2+k,gy-13*s,1.6,2.4);mCapsule(gx-2+k,gy-13*s,gx+1+k*1.8,gy-18*s,2.2,0.5);});
        volume(OR,function(){mEllipse(gx,gy,3.4*max(0.5,ct),4);});disque(gx,gy,1.8*max(0.5,ct),2.4,emi('#ff4a9a'));point(gx-1,gy-1,REFLET);
        if((temps*round(duree/2.7)/duree)%1<0.12)etoile(gx,gy,3,MAUVEC);}
      return y;
    }
    function gant(m,s){volume(style.gants,function(){mEllipse(m[0],m[1],3.1*s,3*s);mCapsule(m[0],m[1],m[0]+2,m[1]-3.4,1.3,1.1);});}
    function parDessus(P,q){
      info=q;var H=tete_(P),ct=cos(P.th),s=P.s,i,pts=null;
      if(ct>-0.25){pts=barbe(P,H);moustache(P,H);}
      var y=turban(P,H);
      if(pts&&ct>0&&P.mains)for(i=0;i<2;i++){var m=P.mains[i];if(!m)continue;var pres=m[1]<y+2&&abs(m[0]-H.hx)<H.rx*1.5;for(var j=0;!pres&&j<pts.length;j++)if(abs(m[0]-pts[j][0])<8&&abs(m[1]-pts[j][1])<8)pres=true;
        if(!pres)continue;if(i===1&&P.fiole&&fioleVue)fiole.apply(null,fioleVue);gant(m,s);}
      (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],VIOLET.d);ligne(b[0]+1,b[1]-1,b[2]-1,b[3]-1,VIOLET.b);});
      return false;
    }
    function note(x,y,c,double_){rect(x-2,y,3,2,c);ligne(x,y,x,y-6,c);if(double_){rect(x+3,y-1,3,2,c);ligne(x+5,y-1,x+5,y-7,c);ligne(x,y-6,x+5,y-7,c,1.6);}else{ligne(x,y-6,x+3,y-3,c);}}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(nom==='saluer'&&u>2.6&&u<4){for(i=0;i<6;i++){var a=((u-2.6)*1.1+i/6)%1,x=q.x+(i<3?-1:1)*(16+a*14+i%3*4),y=q.y-30-a*40-i%3*8;if(sin(a*PI)>0.3)etoile(x,y,a<0.2||a>0.75?1:2,i%2?MAUVEC:ORC);}}
      if(nom==='pilon'&&u>1.1){
        if(u<3.7)for(i=0;i<9;i++){var w=(u*1.6+alea(i))%1,x2=MORTIER.x+(alea(i+2)-0.5)*24*w,y2=MORTIER.y-9-sin(w*PI)*13;point(x2,y2,i%3?MAUVE:ROSE);if(i%3===0)point(x2+1,y2,MAUVEC);}
        if(u>3.5&&u<5.2){var h=(u-3.5)/1.7;for(i=0;i<8;i++){var an=i*2.4,r=(3+alea(i)*3.6)*(1-h*h),x3=MORTIER.x+cos(an)*h*18+h*14,y3=MORTIER.y-12-h*30*(0.5+alea(i+4))+sin(an)*4;if(r>0.8){disque(x3,y3,r,r*0.85,emi(i%2?'#a458d8':'#d890f0'));disque(x3-r*0.3,y3-r*0.3,r*0.4,r*0.4,MAUVEC);}}
          if(h<0.2)tache(MORTIER.x,MORTIER.y-10,8+h*90,8+h*70,REFLET,0.7,4);}
      }
      if(nom==='flute'){
        if(u>0.8&&u<5.3&&bouche&&P.mains){var m1=P.mains[1],bx=bouche[0],by=bouche[1]+1,dx=m1[0]-bx,dy=m1[1]-by,l=sqrt(dx*dx+dy*dy)||1,ex=bx+dx/l*(l+9),ey=by+dy/l*(l+9);
          volume(BOISC,function(){mCapsule(bx,by,ex,ey,1.5,1.7);});rect(ex-1.6,ey-1.6,3.2,3.2,OR.b);for(i=3;i<l+6;i+=4)point(bx+dx/l*i,by+dy/l*i-1,K);
          [0,1].forEach(function(n){var mm=P.mains[n];volume(style.gants,function(){mEllipse(mm[0],mm[1]+1,3,2.6);});});}
        var monte=anim(u,1.3,2.8,5.1,5.9);
        if(monte>0){var pts=[];for(i=0;i<=10;i++){var k=i/10;pts.push([PANIER.x+sin(k*5-u*3.4)*7*k*monte-k*monte*4,PANIER.y-7-k*52*monte]);}
          tresse(pts,1,3.6,1.6);anneauBarbe(pts[7],3);var f=pts[10];volume(VIOLET,function(){mEllipse(f[0],f[1],3.6,3.2);mCapsule(f[0],f[1],f[0]-5,f[1]-2+sin(u*6)*2,1.6,0.5);});
          if(monte>0.6){rect(f[0]-3,f[1]-1,1.6,1.6,BLANC);rect(f[0]+1,f[1]-1,1.6,1.6,BLANC);point(f[0]-2.4,f[1]-1,K);point(f[0]+1.6,f[1]-1,K);}
          /* le bord du panier repasse devant le pied de la tresse */
          volume(OSIER,function(){mEllipse(PANIER.x,PANIER.y-4.6,11,1.6);});}
        if(u>1&&u<5.5&&bouche)for(i=0;i<5;i++){var v=((u-1)*0.55+i/5)%1,x4=mix(bouche[0]+12,PANIER.x+4,v)+sin(v*9+i)*5,y4=bouche[1]-8-v*40+sin(v*6+i*2)*6;if(sin(v*PI)>0.35)note(x4,y4,[MAUVEC,CYAN,ROSE,ORC,MAUVE][i],i%2);}
      }
      if(nom==='lotion'){
        if(u>1.5&&u<2.4&&bouche)for(i=0;i<4;i++){var k2=((u-1.5)*2.4+i/4)%1,x5=mix(bouche[0],tx,k2),y5=bouche[1]+k2*k2*20;rect(x5,y5,1.6,2.6,emi('#e860d8'));point(x5,y5,MAUVEC);}
        if(u>2.3&&u<3.3){var a5=u-2.3;tache(tx,ty+28,14+a5*34,14+a5*34,rgb('#e080ff'),0.5*(1-a5),5);}
        if(u>2.7&&u<5.6){var p2=chemin(P,tete_(P)),f2=p2[12];tache(f2[0],f2[1],12,12,rgb('#d070ff'),0.4,3);
          for(i=0;i<8;i++){var w2=((u-2.7)*1.3+alea(i))%1,j=(i*3)%12+1;etoile(p2[j][0]+(alea(i+3)-0.5)*14,p2[j][1]+w2*9-4,sin(w2*PI)>0.7?2:1,i%2?MAUVEC:ROSE);}}
      }
      if(nom==='mediter'&&u>1.3&&u<5.2){
        var e=anim(u,1.3,2.3,4.6,5.2),cy=ty+22;
        for(i=0;i<5;i++){var an2=(u-1.3)*2.2+i*PI2/5,x6=tx+cos(an2)*30*e,y6=cy+sin(an2)*11*e;
          if(sin(an2)>-0.35||abs(cos(an2))>0.55){tache(x6,y6,6,6,rgb('#c070ff'),0.5,3);disque(x6,y6,2.6*e+0.6,2.6*e+0.6,[MAUVE,CYAN,ROSE,ORC,MAUVEF][i]);point(x6-1,y6-1,REFLET);}}
        anneau(q.x,q.y+2,24*e+6,7*e+2,1.2,function(){return floor(t*9)%2?MAUVE:MAUVEC;});
        for(i=0;i<8;i++){var v2=((u-1.3)*0.7+alea(i))%1;point(q.x+(alea(i+6)-0.5)*44,q.y-v2*30,i%2?MAUVEC:MAUVE);}
      }
      if(nom==='mediter'&&u>5.05&&u<5.7){var d=(u-5.05)/0.65;anneau(q.x,q.y+1,10+d*34,3+d*9,1.4,function(){return d<0.5?MAUVEC:MAUVE;});}
    }
    function pow2(v){return v*v;}

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.97,1.12],fond:[134,182],vitesse:44,foulee:15,lumPerso:lumPerso,lumObjet:lum,lampeX:118,lisere:[34,16,32],ombre:rgb('#14041c'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:3.2};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos['magicBeard']=magicBeard_;
})();
