/* SOREAL IDLE — labos en pixel art, réglages du Labo de la barbe d'énergie : un barbier électricien petit, rond et chauve, à la grande barbe dorée.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). La barbe, les lunettes de soudeur et le peigne sont dessinés ici. */
(function(){
  'use strict';
  function energyBeard_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#8a3c34','#c8745c','#e89c7c','#f8bc9a'),BARBE=T('#7a4a08','#c48a10','#ecb822','#ffe462'),BLOUSE=T('#4a5a50','#90a492','#c4d4c0','#e8f2e0'),
        BOIS=T('#1c140c','#382818','#523a22','#6e5030'),BOISC=T('#2c1c0e','#5a3c1c','#7e5628','#a07438'),CUIR=T('#2e0c10','#6a1c20','#94282a','#c04c40'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),
        FER=T('#14181c','#323c44','#4c5862','#74848e'),ACIER=T('#3a444e','#6c7c88','#98aab4','#d0e0e8'),CUIVRE=T('#4a1c0c','#8c3c18','#c0602a','#f09a54'),VERRE_=T('#34504a','#6c9488','#9ac0b0','#e0f8ec'),
        VERT=T('#0c2c18','#185030','#247448','#40a064'),BLANCT=T('#6a6470','#b4b0b8','#dcdade','#faf8fa');
    var BLANC=rgb('#f4f0f6'),K=rgb('#1c100c'),JAUNE=emi('#f4f43c'),JAUNEC=emi('#fcffc0'),VOLT=emi('#b8ff40'),ARC=emi('#c0f0ff'),ARCF=emi('#50a8ff'),ORC=emi('#ffd84a'),REFLET=emi('#f8fff0');

    var style={peau:PEAU,cheveux:BARBE,blouse:BLOUSE,chemise:T('#2c3a06','#52680e','#789414','#a8c828'),noeud:CUIR,pantalon:T('#22140c','#422a18','#5e3c22','#7c5432'),
      souliers:T('#0c0a0c','#201c20','#342e34','#5a525a'),gants:T('#7a4c04','#c48408','#eeac10','#ffd848'),monture:ACIER,stylo:CUIR,nez:T('#9a342c','#d86454','#ee8a74','#fcb29a'),
      carrure:{largeur:1.3,hauteur:0.94,tete:12.8,jambes:15,blouse:3},verre:[3.8,3.6],frange:2,
      touffes:[[1.75,0.12,6],[-1.75,0.12,6],[2.1,-0.1,7],[-2.1,-0.1,7],[2.55,0.05,6],[-2.55,0.05,6],[3.14,-0.1,6],[1.85,0.42,5],[-1.85,0.42,5]]};

    var SOL=116,ROUE={x:40,y:104},BOBINE={x:207,y:0},MIROIR={x:112,y:52},COMPT={x:161,y:40};
    var lum=G.lumiere([0.46,0.50,0.46],[
      {x:112,y:34,rx:104,ry:86,c:[0.58,0.56,0.24]},
      {x:118,y:162,rx:106,ry:48,c:[0.54,0.52,0.22]},
      {x:40,y:100,rx:54,ry:54,c:[0.20,0.22,0.04]},
      {x:207,y:58,rx:50,ry:54,c:[0.10,0.28,0.52]},
      {x:206,y:142,rx:42,ry:30,c:[0.02,0.14,0.30]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.86+0.18,0.88,1.08),clamp(l[1]*0.86+0.17,0.86,1.06),clamp(l[2]*0.86+0.2,0.82,1.02)];}

    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function capsule(t,x1,y1,x2,y2,r1,r2){volume(t,function(){mCapsule(x1,y1,x2,y2,r1,r2);});}
    function ombreMur(x,y,w,h){var dx=clamp((x+w/2-112)/24,-4,4),i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+dx,y+j+4,rgb('#0a100c'),.36);}
    function flacon(x,y,c,cc,forme){
      if(forme===1){poly(VERRE_,[[x-2,y-12],[x+2,y-12],[x+2,y-8],[x+5,y-4],[x+5,y],[x-5,y],[x-5,y-4],[x-2,y-8]]);rect(x-4,y-5,9,4,c);rect(x-4,y-5,9,1,cc);}
      else{bloc(VERRE_,x-3,y-10,7,11);rect(x-2,y-6,5,5,c);rect(x-2,y-6,5,1,cc);rect(x-2,y-3,5,2,BLANC);bloc(VERRE_,x-1,y-13,3,4);}
      rect(x-2,y-15,5,2,CUIR.b);point(x-2,y-8,BLANC);
    }

    /* ---------- l'atelier : planches vertes, carrelage en damier ---------- */
    function salle(){
      var LAMB=[rgb('#35634e'),rgb('#3b6c55'),rgb('#2f5a47')],JOINT=rgb('#1e3c30'),CLAIR=rgb('#508468');
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y>SOL+cote*1.35)return 0;
        var haut=SOL-34-cote*0.5;
        if(y>haut){var p=y-haut;if(p<3)return p<1.4?rgb('#b0884c'):rgb('#5a3c1c');var u=cote?x*2.4:x,m=((u%18)+18)%18;if(m<1.2)return rgb('#2e1c10');if(m<3)return rgb('#7a5430');return alea(floor(u/18)*3+floor(p/3))>.8?rgb('#5a3a20'):rgb('#664228');}
        var v=cote?x*2.4:x,i=floor(v/14),dv=v-i*14;if(dv<1.1)return JOINT;if(dv<2.4)return CLAIR;
        if(alea(floor(x*0.7)*31+floor(y/6))>.96)return JOINT;
        return LAMB[floor(alea(i*17+3)*3)];});
      ligne(21,0,21,SOL,JOINT,1.5);ligne(218,0,218,SOL,JOINT,1.5);bloc(BOISC,0,9,240,6);for(var x=10;x<240;x+=30)point(x,11,OR.l);
      var C=[rgb('#c8c4a8'),rgb('#3a4440')],C2=[rgb('#b4b094'),rgb('#2e3834')];
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var w=420/(y-40),u=(x-120)*w/90+20,v=w*4.2,i=floor(u),j=floor(v),k=(i+j)&1;
        if(u-i<0.06||v-j<0.07)return rgb('#565c50');return alea(floor(x*1.1)+floor(y*1.7)*83)>.93?C2[k]:C[k];});
      for(var y=SOL;y<SOL+9;y++)for(var x2=22;x2<219;x2++)teinte(x2,y,rgb('#08140e'),.5*(1-(y-SOL)/9));
    }
    function meubles(){
      var i;
      /* le miroir de barbier, rond et ses ampoules, au-dessus de la console */
      var x=MIROIR.x,y=MIROIR.y;ombreMur(x-20,y-20,42,46);
      rond(BOISC,x,y,22,25);rond(OR,x,y,19,22);rond(T('#1c3c48','#3c6c80','#5c94a8','#c0e8f4'),x,y,17,20);
      ligne(x-9,y+4,x+2,y-12,rgb('#b8e4f0'),2);ligne(x-4,y+9,x+8,y-6,rgb('#8cc4d8'));
      ombreMur(x-24,y+32,48,8);bloc(BOISC,x-24,y+30,48,5);[x-20,x+17].forEach(function(a){poly(BOIS,[[a,y+35],[a+3,y+35],[a+1,y+44]]);});
      flacon(x-16,y+29,emi('#c8e838'),JAUNEC,0);flacon(x+15,y+29,emi('#40c890'),REFLET,1);rond(BLANCT,x-4,y+27,6,3);capsule(BOISC,x+4,y+28,x+8,y+19,1.6,1.4);rond(BLANCT,x+8,y+18,3,3.4);
      /* panneau à compteurs */
      ombreMur(146,26,32,40);bloc(BOIS,146,26,32,42);bloc(FER,149,29,26,36);[[153,33],[171,33],[153,61],[171,61]].forEach(function(p){point(p[0],p[1],ACIER.l);});
      disque(COMPT.x,COMPT.y,9,9,OR.b);disque(COMPT.x,COMPT.y,7.4,7.4,rgb('#f0ead0'));for(i=0;i<7;i++){var a=PI*(1+i/6);point(COMPT.x+cos(a)*5.8,COMPT.y+sin(a)*5.8,i>4?CUIR.b:K);}
      bloc(ACIER,153,54,4,8);bloc(ACIER,160,54,4,8);capsule(CUIR,155,57,157,52,1.2,1.2);
      /* étagère des toniques */
      ombreMur(160,86,46,6);bloc(BOISC,156,88,40,4);[[161,'#c8e838'],[170,'#f0a020'],[179,'#40c890'],[188,'#e85878']].forEach(function(q,n){flacon(q[0],87,emi(q[1]),REFLET,n%2);});
      /* fauteuil de barbier */
      ombreMur(130,88,30,36);
      capsule(FER,148,112,148,124,3,3);poly(FER,[[137,123],[160,123],[163,128],[134,128]]);
      poly(CUIR,[[136,82],[156,82],[158,104],[134,104]]);rond(CUIR,146,81,10,6);bloc(CUIR,131,103,32,9);[131,159].forEach(function(a){bloc(ACIER,a,96,5,4);capsule(ACIER,a+2,99,a+2,105,1.4,1.4);});
      [[141,88],[151,88],[146,96]].forEach(function(p){point(p[0],p[1],CUIR.o);point(p[0]+1,p[1]+1,CUIR.l);});capsule(ACIER,152,119,166,125,1.6,1.6);
      /* grand câble qui court sous le plafond, isolateurs */
      var px=22,py=18;for(i=1;i<=12;i++){var nx=22+i*16.3,ny=18+sin(i*PI/2)*(i%2?5:0);ligne(px,py,nx,ny,CUIR.o,2);ligne(px,py-1,nx,ny-1,CUIR.b);px=nx;py=ny;}
      [54,87,152,185].forEach(function(a){rond(BLANCT,a,18,2.4,3);});
      /* ciseaux et peignes accrochés au mur de gauche */
      ombreMur(58,30,24,34);bloc(BOISC,58,30,24,34);
      anneau(64,54,3,3,1.6,function(){return ACIER.b;});anneau(72,54,3,3,1.6,function(){return ACIER.l;});ligne(65,52,73,35,ACIER.l,1.6);ligne(71,52,63,35,ACIER.d,1.6);point(68,45,K);
      bloc(CUIR,76,34,3,22);for(i=0;i<8;i++)rect(73,36+i*2.6,3,1,CUIR.l);
      /* socle du poteau de barbier (le poteau tourne : objet vivant) et de la dynamo */
      bloc(BOIS,18,123,42,6);capsule(BOIS,30,124,ROUE.x,ROUE.y+4,3,2.4);capsule(BOIS,52,124,ROUE.x,ROUE.y+4,3,2.4);
    }
    function lueurs(){
      var x=MIROIR.x,y=MIROIR.y,i;for(i=0;i<9;i++){var a=PI*(0.95+i*1.1/8);disque(x+cos(a)*20.5,y+sin(a)*23.5,1.8,1.8,emi('#fff4b0'));}
      /* lampe de plafond */
      ligne(MIROIR.x,9,MIROIR.x,17,FER.d,1.6);poly(VERT,[[105,16],[119,16],[126,23],[98,23]]);disque(112,24.5,7,2.4,emi('#fffcd0'));
      for(var yy=26;yy<30;yy++)for(var xx=98;xx<127;xx++)if(bayer(xx,yy)>0.6)teinte(xx,yy,rgb('#fff0a0'),.2);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#10201a'));salle();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : grosse pile, câbles, blaireau ; toniques, boîte à outils, ciseaux ---------- */
    function peindrePremier(f){
      G.viser(f);var i;
      /* à gauche : la grosse pile et ses bornes */
      bloc(T('#14200c','#2c4414','#42601c','#649028'),-4,172,34,34);bloc(OR,-4,180,34,12);poly(T('#141008','#141008','#201808','#201808'),[[14,181],[8,188],[12,188],[9,192],[18,185],[13,185],[16,181]]);
      bloc(FER,-4,168,34,5);bloc(CUIVRE,1,162,7,7);bloc(ACIER,18,162,7,7);ligne(2,163,6,163,CUIVRE.l);ligne(19,163,23,163,ACIER.l);
      /* câbles enroulés */
      function boucle(cx,cy,rx,ry,t){volume(t,function(){for(var k=0;k<30;k++){var a=k*PI2/30;mEllipse(cx+cos(a)*rx,cy+sin(a)*ry,1.8,1.6);}});}
      boucle(38,198,15,5,CUIR);boucle(40,194,13,4.4,FER);boucle(37,191,12,3.8,CUIR);capsule(CUIR,5,165,24,188,1.8,1.8);capsule(CUIR,24,188,30,192,1.8,1.8);bloc(CUIVRE,48,196,8,4);
      /* bol à raser et blaireau */
      poly(BLANCT,[[47,184],[66,184],[62,195],[51,195]]);[[50,183],[55,181],[61,183],[57,184],[53,185]].forEach(function(p){rond(BLANCT,p[0],p[1],4,3);});ligne(50,190,63,190,CUIR.b);
      capsule(BOISC,61,181,66,170,2.4,2);rond(T('#5a4020','#a88450','#d0ac74','#f0d8a8'),59,183,3,4);
      /* à droite : toniques géants, boîte à outils, ciseaux ouverts */
      function gros(x,y,h,c,cc){bloc(VERRE_,x-7,y-h,15,h);rect(x-6,y-h*0.62,13,h*0.62-1,c);rect(x-6,y-h*0.62,13,2,cc);bloc(BLANCT,x-6,y-h*0.45,13,7);poly(T('#3c3000','#8c7000','#c8a000','#ffe040'),[[x+1,y-h*0.45+1],[x-2,y-h*0.45+4],[x+1,y-h*0.45+4],[x-1,y-h*0.45+6],[x+3,y-h*0.45+3],[x+1,y-h*0.45+3]]);bloc(VERRE_,x-3,y-h-6,7,7);bloc(CUIR,x-4,y-h-9,9,4);ligne(x-5,y-h+3,x-5,y-5,VERRE_.l);}
      gros(228,196,30,rgb('#a8d020'),rgb('#e8ff70'));gros(212,200,21,rgb('#20a878'),rgb('#70f0c0'));
      poly(CUIR,[[182,190],[206,188],[209,206],[180,206]]);bloc(CUIR,182,185,24,6);anneau(194,185,7,5,1.6,function(x,y){return y<0?ACIER.l:0;});bloc(ACIER,190,191,8,4);
      poly(ACIER,[[176,189],[179,187],[196,201],[194,203]]);poly(ACIER,[[196,189],[193,187],[175,201],[177,203]]);anneau(175,203,4,3,2,function(){return CUIR.b;});anneau(198,203,4,3,2,function(){return CUIR.l;});point(186,196,K);
      /* un aimant en fer à cheval et quelques vis */
      volume(CUIR,function(){for(var k=0;k<=14;k++){var a=PI*(1+k/14);mEllipse(159+cos(a)*8,200+sin(a)*8,3,3);}});[151,167].forEach(function(a){bloc(CUIR,a-3,200,7,3);bloc(ACIER,a-3,203,7,4);});
      [[72,200],[78,203],[172,203]].forEach(function(p){rond(ACIER,p[0],p[1],2.6,1.8);ligne(p[0]-1,p[1],p[0]+1,p[1],FER.o);});
      /* pot à peignes */
      poly(BOISC,[[232,190],[246,190],[244,206],[233,206]]);[[234,0],[238,-4],[242,1]].forEach(function(p){bloc(p[1]<0?CUIR:FER,p[0],176+p[1],3,15-p[1]);for(i=0;i<5;i++)point(p[0]+3,178+p[1]+i*2.4,ACIER.b);});
    }

    /* ---------- les objets vivants ---------- */
    function eclair(x1,y1,x2,y2,graine,c){var i,px=x1,py=y1,n=7;for(i=1;i<=n;i++){var u=i/n,a=i<n?(alea(graine+i*3)-0.5)*9:0,b=i<n?(alea(graine+i*7)-0.5)*9:0,nx=mix(x1,x2,u)+a,ny=mix(y1,y2,u)+b;ligne(px,py,nx,ny,c||ARC);px=nx;py=ny;}}
    function poteau(t,D){
      var x=13,y=54,d=(t*round(D*0.6)/D)%1;
      bloc(ACIER,x-5,y-20,11,4);rond(ACIER,x,y-23,4,3.4);bloc(ACIER,x-5,y+20,11,4);
      remplir(x-4,y-16,x+4,y+19,function(px,py){var v=((py*0.14+(px-x)*0.09-d*3)%1+1)%1,c=v<0.25?'#d83038':v<0.5?'#f4f0f0':v<0.75?'#2868c0':'#f4f0f0';return abs(px-x)>2.6?(c==='#f4f0f0'?rgb('#b0b4c0'):c==='#d83038'?rgb('#982028'):rgb('#1c4a8c')):rgb(c);});
      ligne(x-2,y-15,x-2,y+18,rgb('#ffffff'));
    }
    function dynamo(angle){
      var x=ROUE.x,y=ROUE.y,r=17,i;
      anneau(x,y,r,r,3.6,function(px,py){return px+py<-6?ACIER.l:px+py>8?FER.o:ACIER.d;});
      for(i=0;i<6;i++){var a=angle+i*PI/3;ligne(x,y,x+cos(a)*(r-1),y+sin(a)*(r-1),ACIER.b,1.6);}
      rond(CUIVRE,x,y,6,6);rond(OR,x,y,2.6,2.6);
      var hx=x+cos(angle)*(r-4),hy=y+sin(angle)*(r-4);disque(hx,hy,2.8,2.8,CUIR.o);disque(hx,hy,1.8,1.8,CUIR.l);
      bloc(CUIVRE,54,113,12,10);for(i=0;i<4;i++)ligne(55,114+i*2.4,64,114+i*2.4,CUIVRE.l);
    }
    function bobine(t,D,fort){
      var x=207,i;
      poly(BOIS,[[x-13,133],[x+13,133],[x+16,146],[x-16,146]]);bloc(BOISC,x-14,131,29,4);bloc(FER,x-11,118,23,14);ligne(x-9,121,x+9,121,ACIER.l);[-9,9].forEach(function(d){disque(x+d,140,1.4,1.4,OR.l);});disque(x-5,129,2,2,emi('#60ff70'));disque(x+4,129,2,2,fort>0.1&&floor(t*9)%2?emi('#ff5040'):emi('#701810'));
      bloc(CUIVRE,x-5,66,11,53);for(i=0;i<17;i++)ligne(x-5,68+i*3,x+5,69+i*3,i%2?CUIVRE.l:CUIVRE.o);
      rond(ACIER,x,59,13,8);ligne(x-9,56,x-2,53,REFLET);disque(x+5,62,2,1.4,ACIER.d);
    }
    var fioleVue=null;
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x;fioleVue=[cx,cy,r,angle,clapot,niveau,t];
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?emi('#8aac10'):emi('#c8e82a')):py>s-0.5?JAUNEC:0;});
      for(var i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);var y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,JAUNEC);}
      ligne(cx+1,cy,cx-1,cy+2,REFLET);ligne(cx-1,cy+2,cx+2,cy+2,REFLET);ligne(cx+2,cy+2,cx,cy+4,REFLET);
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'gonfler',d:4.6,x:116,y:172,face:0},
      {aller:[[90,152],[68,141]]},
      {geste:'dynamo',d:6.4,x:68,y:141,face:-1.0},
      {aller:[[134,142]]},
      {geste:'peigner',d:5.8,x:134,y:142,face:-0.75},
      {aller:[[176,139]]},
      {geste:'bobine',d:5.6,x:176,y:139,face:1.0},
      {aller:[[154,164],[116,162]]},
      {geste:'tonique',d:6.4,x:116,y:162,face:0},
      {aller:[[116,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      gonfler:[[0.3,{}],[0.8,{bas:2,md:[13,18,6],yeux:'joie',bouche:'sourire'}],[1.3,{bas:0,etir:1.1,md:[18,37,6],mg:[-19,36,4],fg:'poing',sourcil:1.2,bouche:'dents',yeux:'ouvert'},'r'],
        [2.0,{mg:[-18,42,4],md:[18,40,6],bouche:'rire',yeux:'joie',roulis:0.14},'r'],[2.6,{mg:[-18,38,4],roulis:-0.14,bouche:'rire',yeux:'joie',saut:2.4},'v'],[2.95,{saut:0,bas:2.2,etir:0.93,roulis:0.14,bouche:'rire',yeux:'joie'},'v'],
        [3.4,{bas:0,etir:1,roulis:0,mg:[-7,25,12],fg:'ouverte',yeux:'mi',bouche:'sourire',regard:[0,0.8]},'r'],[3.9,{mg:[-6,18,12],fg:'ouverte',yeux:'joie'}],[4.6,REPOS]],
      dynamo:[[0.35,{}],[0.9,{fg:'poing',wG:1,penche:2.2,bas:1.6,froncer:0.7,bouche:'langue',regard:[-1,0.3]},'r'],[1.6,{wG:1,froncer:0.8,bouche:'dents',yeux:'mi'}],[2.6,{wG:1,froncer:0.8,bouche:'dents',yeux:'mi',penche:2.6}],
        [3.0,{wG:1,yeux:'grand',bouche:'o',sourcil:1.6,froncer:0}],[4.2,{wG:1,yeux:'joie',bouche:'rire',sourcil:1,penche:2.4}],[4.7,{wG:0,penche:0,bas:0,mg:[-18,38,4],md:[18,38,6],fg:'poing',yeux:'joie',bouche:'rire',saut:4,etir:1.08},'v'],[5.1,{saut:0,bas:2.4,etir:0.92,yeux:'joie',bouche:'rire'},'v'],[5.6,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[6.4,REPOS]],
      peigner:[[0.35,{}],[0.8,{mg:[-8,27,13],fg:'poing',regard:[-0.8,0],roulis:-0.12,bouche:'sourire',tx:-1}],[1.3,{mg:[-7,16,13],fg:'poing',yeux:'joie',roulis:0.1}],[1.6,{mg:[-10,29,13],fg:'poing'},'v'],[2.1,{mg:[-8,16,13],fg:'poing',yeux:'joie',roulis:-0.1}],[2.4,{mg:[-10,29,13],fg:'poing'},'v'],[2.9,{mg:[-7,15,13],fg:'poing',yeux:'joie',bouche:'rire'}],
        [3.5,{mg:[-18,30,6],fg:'poing',yeux:'ouvert',bouche:'dents',sourcil:1.3,roulis:-0.2,regard:[-1,-0.2],ty:1},'r'],[4.1,{mg:[-18,30,6],fg:'poing',yeux:'mi',bouche:'dents',sourcil:1.5,roulis:0.14,regard:[0,0],dface:0.55},'r'],[4.9,{mg:[-18,30,6],fg:'poing',yeux:'joie',bouche:'rire',dface:0.55}],[5.8,REPOS]],
      bobine:[[0.35,{}],[0.8,{regard:[1,-0.6],sourcil:0.8,bouche:'o',penche:1}],[1.4,{fiole:false,fd:'index',md:[19,36,9],penche:2.2,regard:[1,-0.3],bouche:'langue',froncer:0.8,yeux:'mi',mg:[-15,24,2]},'r'],[1.9,{md:[20,37,10],fd:'index',penche:2.6,bouche:'langue',yeux:'mi'}],
        [2.0,{md:[22,42,8],mg:[-20,40,4],fd:'ouverte',fg:'ouverte',penche:-2.2,ta:-1.5,yeux:'grand',bouche:'o',sourcil:2,froncer:-0.5,saut:8,etir:1.14},'v'],[2.5,{saut:2,yeux:'grand',bouche:'o',md:[20,34,8],mg:[-18,44,4]},'v'],[3.0,{saut:7,md:[22,44,8],mg:[-20,30,4],yeux:'grand',bouche:'o'},'v'],
        [3.5,{saut:0,bas:4,etir:0.88,penche:0,ta:0,md:[16,16,6],mg:[-16,16,4],yeux:'clos',bouche:'plat',sourcil:0,froncer:0,roulis:0.16},'v'],[4.1,{yeux:'mi',bouche:'plat',roulis:-0.1,bas:3,etir:0.95}],[4.6,{bas:0,etir:1,roulis:0,yeux:'joie',bouche:'rire',mg:[-13,32,6],fg:'poing'},'r'],[5.6,REPOS]],
      tonique:[[0.3,{}],[0.8,{md:[14,32,9],regard:[0.8,-0.2],sourcil:0.8,bouche:'dents'},'r'],[1.5,{md:[11,31,14],wD:0,pf:-1.9,yeux:'mi',regard:[0.3,1],bouche:'langue',froncer:0.6,ty:-0.6}],[2.4,{md:[11,31,14],pf:-2.05,yeux:'mi',regard:[0.3,1],bouche:'langue'}],
        [2.8,{md:[18,31,8],pf:0.12,yeux:'ouvert',regard:[0,1],bouche:'sourire'}],[3.3,{yeux:'grand',bouche:'o',sourcil:1.8,froncer:-0.4,regard:[0,1],mg:[-20,33,5],ty:-1},'r'],[4.3,{yeux:'grand',bouche:'o',sourcil:1.8,mg:[-20,37,5],md:[20,34,8],regard:[0,1],roulis:0.14,bas:1}],
        [4.7,{yeux:'joie',bouche:'rire',mg:[-19,44,4],md:[19,40,6],saut:6,etir:1.12,roulis:-0.1,bas:0},'v'],[5.1,{saut:0,bas:3,etir:0.9,yeux:'joie',bouche:'rire'},'v'],[5.6,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[6.4,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    var temps=0,duree=1,info={nom:'',u:0};
    function courant(q){return q.nom==='dynamo'?clamp((q.u-1.4)/1.4,0,1)*clamp((5.6-q.u)/1,0,1):0;}
    function animer(t,D,q){
      temps=t;duree=D;info=q;var f=sin(t*PI2*round(D*1.6)/D),i,e=courant(q);
      tache(112,24,18+f*0.6,12,rgb('#fff0a0'),0.3,4);
      tache(207,60,22+f,22+f,rgb('#60b8ff'),0.2+(q.nom==='bobine'&&q.u>1.9&&q.u<3.4?0.3:0),5);
      if(e>0)tache(52,100,34,30,rgb('#e0ff50'),0.3*e,5);
      /* les ampoules du miroir clignotent en ronde */
      var k=floor((t*round(D*3)/D)%9);for(i=0;i<9;i+=3){var a=PI*(0.95+((k+i)%9)*1.1/8);etoile(MIROIR.x+cos(a)*20.5,MIROIR.y+sin(a)*23.5,1,JAUNEC);}
      /* l'aiguille du compteur */
      var an=PI*(1.22+sin(t*PI2*round(D/3.3)/D)*0.07+sin(t*PI2*round(D*4)/D)*0.015+e*0.66+(q.nom==='bobine'&&q.u>1.9&&q.u<3.4?0.6:0));
      ligne(COMPT.x,COMPT.y,COMPT.x+cos(an)*6.4,COMPT.y+sin(an)*6.4,emi('#c81c1c'));disque(COMPT.x,COMPT.y,1.4,1.4,K);
      disque(156,48.5,1.8,1.8,(t*round(D*1.1)/D)%1<0.5?emi('#60ff70'):emi('#146020'));disque(167,48.5,1.8,1.8,e>0.3?emi('#ffd030'):emi('#604a10'));
      /* un arc bref sur les isolateurs */
      var v=(t*round(D/4.5)/D)%1;if(v<0.05)eclair(54,18,87,18,floor(t*20),ARCF);else if(v>0.5&&v<0.54)eclair(152,18,185,18,floor(t*20),ARCF);
    }
    function objets(t,D,q){
      var nom=q.nom,u=q.u,tours=nom==='dynamo'?angleRoue(u):0,fort=nom==='bobine'&&u>1.9&&u<3.4?1:0;
      return [{y:117,x:13,peindre:function(){poteau(t,D);}},{y:129,x:ROUE.x,peindre:function(){dynamo(0.6+tours);}},{y:138,x:207,peindre:function(){bobine(t,D,fort);}}];
    }
    /* la manivelle accélère, tourne à fond puis ralentit ; toujours un nombre entier de tours */
    function angleRoue(u){var v=clamp((u-0.9)/3.7,0,1);return v*v*(3-2*v)*PI2*7;}
    function cibles(P,q){
      var nom=q.nom,u=q.u;
      if(nom==='dynamo'){var a=0.6+angleRoue(u);P.cibleG=[ROUE.x+cos(a)*12,ROUE.y+sin(a)*12];}
    }

    /* ---------- la barbe ---------- */
    function tete_(P){
      var R=style.carrure.tete*P.s,rx=R*1.02,ry=R*0.94,hx=P.tete[0],hy=P.tete[1],inc=P.roulis,th=P.th;
      return {hx:hx,hy:hy,rx:rx,ry:ry,sur:function(a,e,k){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*k-inc*sin(e)*ry*0.6,y:hy-sin(e)*ry*k+inc*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}};
    }
    function croissance(){var u=info.u;if(info.nom!=='tonique')return 0;if(u<2.7)return 0;if(u<4.3){var v=clamp((u-2.7)/1.1,0,1),a=v-1;return a*a*(3*a+2)+1;}var w=clamp((u-4.3)/0.45,0,1);return (1-w)*(1-w*0.3)-sin(w*PI)*0.12;}
    function herisse(){var u=info.u;if(info.nom==='bobine')return u>1.95&&u<4.4?clamp((4.4-u)/1.2,0,1):0;return courant(info)*0.7;}
    /* de profil : la barbe pend du menton vers l'avant, elle ne déborde pas derrière la tête */
    function barbeProfil(P,H){
      var s=P.s,f=sin(P.th)>0?1:-1,m=H.sur(0,-0.62,0.97),o=H.sur(f*(PI/2-0.25)-P.th,-0.05,1),long=(21+croissance()*26)*s,bas=min(P.y+1,m.y+long),h=herisse(),i;
      long=bas-m.y;
      volume(BARBE,function(){
        mPoly([[o.x-f*2*s,o.y],[o.x+f*2*s,o.y+4*s],[m.x-f*2*s,m.y+2.6*s],[m.x+f*2*s,m.y+2*s],[m.x+f*(6+h*3)*s,m.y+7*s],[m.x+f*(5+h*3)*s,m.y+long*0.55],[m.x-f*s,bas],[m.x-f*7*s,m.y+long*0.72],[m.x-f*10*s,m.y+long*0.3],[o.x-f*3*s,o.y+8*s]]);
        for(i=0;i<4;i++){var k=i/3;mEllipse(m.x+f*(4-k*9)*s,m.y+long*(0.5+0.36*sin(k*PI*0.7)),4*s,4.6*s);}
      });
      for(i=0;i<4;i++){var x0=m.x-f*(i*2.6-1)*s,y0=m.y+6*s+i,x1=x0-f*(1+i*0.4),y1=m.y+long*(0.86-i*0.08);ligne(x0,y0,x0+f*2,(y0+y1)/2,BARBE.d);ligne(x0+f*2,(y0+y1)/2,x1,y1,BARBE.d);ligne(x0+1,y0,x0+f*2+1,(y0+y1)/2-1,BARBE.l);}
      return {bas:bas,cx:m.x-f*2*s,l:9*s,y:m.y};
    }
    function barbe(P,H){
      var s=P.s,st=sin(P.th),ct=cos(P.th),m=H.sur(0,-0.62,0.97),pousse=croissance(),h=herisse(),i;
      var balance=sin(temps*PI2*round(duree/2.6)/duree)*1.3+(P.marche||0)*sin(temps*PI2*round(duree*1.7)/duree)*1.8-P.roulis*8;
      var bas=min(P.y+1,m.y+(21+pousse*26)*s),cx=m.x-st*3+balance,l=(14.5+h*3)*s*(0.72+0.28*abs(ct));
      var eg=H.sur(-1.42,0.0,1.02),ed=H.sur(1.42,0.0,1.02),jg=H.sur(-0.95,-0.5,1.04),jd=H.sur(0.95,-0.5,1.04);
      var long=bas-m.y;
      var forme=function(){
        mPoly([[eg.x-1,eg.y],[jg.x,jg.y],[m.x-7.6*s,m.y+1],[m.x-6*s,m.y+4.4*s],[m.x,m.y+6*s],[m.x+6*s,m.y+4.4*s],[m.x+7.6*s,m.y+1],[jd.x,jd.y],[ed.x+1,ed.y],[cx+l,m.y+long*0.42],[cx+l*0.55,m.y+long*0.8],[cx,bas],[cx-l*0.55,m.y+long*0.8],[cx-l,m.y+long*0.42]]);
        for(i=0;i<5;i++){var k=i/4,y=m.y+long*(0.3+0.5*sin(k*PI)*0.8+(i===2?0.14:0));mEllipse(cx-l*0.75+k*l*1.5,y,4.6*s,5*s);}
        mEllipse(eg.x+1,eg.y+3,3*s,4.4*s);mEllipse(ed.x-1,ed.y+3,3*s,4.4*s);
        if(h>0.05)for(i=0;i<11;i++){var a=PI*(-0.12+i*1.24/10),r=(l+(4+alea(i+floor(temps*14))*6)*h),ox=cx+cos(a)*l*0.6,oy=m.y+long*0.45+sin(a)*long*0.3;mCapsule(ox,oy,cx+cos(a)*r,m.y+long*0.45+sin(a)*(long*0.5+7*h),3*s,0.5);}
      };
      volume(BARBE,forme);
      /* les mèches */
      for(i=-3;i<=3;i++){var x0=m.x+i*3*s,y0=m.y+6.5*s+abs(i),x1=cx+i*3.7*s+sin(i*2)*1.5,y1=m.y+long*(0.82-abs(i)*0.07);
        var mx=(x0+x1)/2+(i<0?-2:2)+sin(temps*PI2*round(duree/1.9)/duree+i)*0.8,my=(y0+y1)/2;
        ligne(x0,y0,mx,my,BARBE.d);ligne(mx,my,x1,y1,BARBE.d);ligne(x1,y1,x1+(i<0?2:-2),y1+1,BARBE.d);ligne(x0+1,y0,mx+1,my-1,BARBE.l);}
      return {bas:bas,cx:cx,l:l,y:m.y};
    }
    function moustache(P,H){
      var s=P.s,m=H.sur(0,-0.55,1.02),ct=cos(P.th),lift=P.bouche==='rire'||P.bouche==='o'?-0.8:0;if(m.z<0.25)return;
      volume(BARBE,function(){[-1,1].forEach(function(g){var k=max(0.3,min(1,H.sur(g*0.55,-0.55,1).z*1.2)),y=m.y-1.4+lift;
        mCapsule(m.x+g*0.5,y-0.6,m.x+g*6*s*k,y,2.2*s,2*s);mCapsule(m.x+g*6*s*k,y,m.x+g*11*s*k,y-0.4,2*s,1.3*s);mCapsule(m.x+g*11*s*k,y-0.4,m.x+g*13.4*s*k,y-4,1.2*s,0.5);});});
      ligne(m.x-5*s,m.y-3+lift,m.x-1,m.y-3.6+lift,BARBE.l);ligne(m.x+2,m.y-3.6+lift,m.x+5*s,m.y-3+lift,BARBE.d);
    }
    function moustacheProfil(P,H){
      var s=P.s,f=sin(P.th)>0?1:-1,m=H.sur(0,-0.55,1.02),y=m.y-1.6;
      volume(BARBE,function(){mCapsule(m.x+f*1.5,y,m.x-f*5*s,y+0.6,2.1*s,1.7*s);mCapsule(m.x-f*5*s,y+0.6,m.x-f*8.4*s,y-3,1.5*s,0.5);});
    }
    function lunettes(P,H){
      var a=H.sur(-0.42,0.66,1.02),b=H.sur(0.42,0.66,1.02),p=H.sur(-1.5,0.5,1.04),q=H.sur(1.5,0.5,1.04);
      [[p,a],[a,b],[b,q]].forEach(function(c){if(c[0].z>-0.1&&c[1].z>-0.1){ligne(c[0].x,c[0].y,c[1].x,c[1].y,CUIR.o,2.4);}});
      [a,b].forEach(function(o){if(o.z<0.15)return;var r=3.6*P.s*max(0.5,o.z);volume(OR,function(){mEllipse(o.x,o.y,r,3.2*P.s);});disque(o.x,o.y,r-1.6,1.9,emi('#2c6a78'));point(o.x-1,o.y-1,ARC);});
    }
    function gant(m,s,peigne){
      volume(style.gants,function(){mEllipse(m[0],m[1],3.4*s,3.2*s);mCapsule(m[0],m[1],m[0]+2.4,m[1]-3,1.4,1.2);});
      if(peigne){var x=m[0]+2,y=m[1]-2,i;volume(CUIR,function(){mPoly([[x,y-2],[x+13,y-4],[x+13,y-1],[x,y+1]]);});for(i=1;i<13;i+=2)ligne(x+i,y-i*0.15,x+i,y+4-i*0.15,CUIR.l);}
    }
    function parDessus(P,q){
      info=q;var H=tete_(P),ct=cos(P.th),i,s=P.s,zone=null;
      if(ct>-0.25){if(abs(ct)<0.62){zone=barbeProfil(P,H);moustacheProfil(P,H);}else{zone=barbe(P,H);moustache(P,H);}}
      else{var n=H.sur(PI,-0.5,1);disque(n.x,n.y,2,2,PEAU.d);}
      lunettes(P,H);
      /* un reflet sur le crâne et deux cheveux dressés par l'électricité */
      var c=H.sur(-0.5,0.95,0.98);if(c.z>0){rect(c.x-2,c.y,4,1.6,PEAU.l);point(c.x+3,c.y+1,BLANC);}
      var som=H.sur(0,1.5,1),w=sin(temps*PI2*round(duree*2)/duree)*1.2,h=herisse();
      ligne(som.x-1,som.y,som.x-4+w,som.y-6-h*5,BARBE.d,1.4);ligne(som.x+2,som.y,som.x+5-w,som.y-5-h*6,BARBE.b,1.4);
      /* les mains (et la fiole) repassent devant la barbe */
      if(zone&&ct>-0.25&&P.mains)for(i=0;i<2;i++){var m=P.mains[i];if(!m||m[1]<H.hy-2||m[1]>zone.bas+4||abs(m[0]-zone.cx)>zone.l+6)continue;if(i===1&&P.fiole&&fioleVue)fiole.apply(null,fioleVue);gant(m,s,false);}
      if(q.nom==='peigner'&&q.u>0.45&&q.u<5.3&&P.mains)gant(P.mains[0],s,true);
      /* le visage dépasse toujours : les sourcils blonds */
      (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],BARBE.d);ligne(b[0]+1,b[1]-1,b[2]-1,b[3]-1,BARBE.b);});
      return false;
    }
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,n=floor(t*16),tx=P.tete[0],ty=P.tete[1];
      /* la barbe d'énergie grésille toujours un peu */
      var v=(t*round(duree/1.7)/duree)%1;if(v<0.09&&cos(P.th)>0){var x=tx+(alea(floor(t/1.7))-0.5)*22,y=ty+18+alea(floor(t/1.7)+3)*10;eclair(x,y,x+7,y+6,n,JAUNEC);point(x,y,REFLET);}
      if(nom==='gonfler'&&u>1.25&&u<3.1){for(i=0;i<4;i++){var a=((u-1.25)*1.8+i/4)%1,an=i*1.7+0.4;etoile(tx+cos(an*2)*(16+a*16),ty+4+sin(an*3)*(10+a*10),a<0.2||a>0.7?1:2,i%2?JAUNE:VOLT);}}
      if(nom==='dynamo'){var e=courant(q);
        if(e>0){for(i=0;i<3;i++)if(alea(n+i*7)<e)eclair(58,113,i===0?ROUE.x+17:i===1?70+alea(n)*14:ROUE.x+alea(n+4)*26-13,i===0?ROUE.y:i===1?100+alea(n+9)*20:ROUE.y-24,n*3+i,i?ARC:JAUNEC);
          for(i=0;i<14;i++){var w=(u*1.9+alea(i))%1,a2=alea(i+3)*PI2;point(ROUE.x+cos(a2)*(16+w*18),ROUE.y+sin(a2)*(16+w*14)+w*w*12,i%2?JAUNE:ORC);}
          if(P.mains&&e>0.5)eclair(P.mains[0][0],P.mains[0][1],tx-6,ty+24,n+31,ARC);}
      }
      if(nom==='peigner'){
        if(u>1&&u<3.2)for(i=0;i<6;i++){var w2=(u*1.7+alea(i))%1,x2=tx-10+alea(i+1)*14+w2*(i%2?-12:8),y2=ty+18+alea(i+2)*14-w2*10;if(sin(w2*PI)>0.4)etoile(x2,y2,i%3?1:2,JAUNE);}
        if(u>3.5&&u<5.2){var b=(u-3.5)/1.7;etoile(tx+17,ty-8,b<0.1||b>0.8?2:4,REFLET);if(b>0.3&&bouche)etoile(bouche[0]+7,bouche[1]+13,floor(u*7)%2+1,JAUNEC);}
      }
      if(nom==='bobine'){
        var sx=BOBINE.x,sy=59;
        if(u>1.2&&u<1.95&&P.mains){var m=P.mains[1];if(u>1.5)eclair(sx-12,sy+2,m[0]+2,m[1]-1,n,ARCF);}
        if(u>1.9&&u<3.4&&P.mains){var m1=P.mains[1],m0=P.mains[0];eclair(sx-12,sy,m1[0],m1[1],n,ARC);eclair(sx-10,sy+4,m1[0],m1[1],n+11,ARCF);eclair(m1[0],m1[1],tx,ty+22,n+5,JAUNEC);eclair(m0[0],m0[1],tx-4,ty+26,n+17,ARC);
          for(i=0;i<5;i++){var an3=i*1.26+n*0.7;eclair(sx,sy,sx+cos(an3)*24,sy+sin(an3)*20,n+i*13,i%2?ARCF:ARC);}
          if(u<2.15)tache(tx,ty+14,40,44,REFLET,0.75,4);else if(n%3===0)tache(tx,ty+12,34,40,rgb('#a0e8ff'),0.3,4);}
        if(u>3.4&&u<4.9){var f=(u-3.4)/1.5;for(i=0;i<5;i++){var w3=(f*1.6+i/5)%1,r=(2+w3*3.4)*(1-f*0.6);var x3=tx-10+i*5+sin(w3*7+i)*2,y3=ty-12-w3*24;disque(x3,y3,r,r,emi('#8a9296'));disque(x3-r*0.3,y3-r*0.3,r*0.5,r*0.5,emi('#c0c8cc'));}}
      }
      if(nom==='tonique'){
        if(u>1.5&&u<2.6&&bouche)for(i=0;i<4;i++){var k=((u-1.5)*2.4+i/4)%1,dx=mix(bouche[0],tx+3,k),dy=bouche[1]+k*k*14;rect(dx,dy,1.6,2.4,emi('#c8e82a'));point(dx,dy,JAUNEC);}
        if(u>2.6&&u<3.6){var a4=(u-2.6);tache(tx,ty+22,14+a4*34,12+a4*26,rgb('#d8ff40'),0.5*(1-a4),5);}
        if(u>2.8&&u<4.4)for(i=0;i<9;i++){var w4=((u-2.8)*0.9+alea(i))%1;etoile(tx+(alea(i+2)-0.5)*56,q.y-4-w4*40,i%3?1:2,i%2?JAUNE:VOLT);}
        if(u>4.3&&u<5.1){var f2=(u-4.3)/0.8;anneau(tx,ty+18,8+f2*34,6+f2*24,1.6,function(){return f2<0.5?JAUNEC:JAUNE;});}
      }
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.13],fond:[134,182],vitesse:34,foulee:10,lumPerso:lumPerso,lumObjet:lum,lampeX:112,lisere:[30,30,8],ombre:rgb('#08140e'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:2.3};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos['energyBeard']=energyBeard_;
})();
