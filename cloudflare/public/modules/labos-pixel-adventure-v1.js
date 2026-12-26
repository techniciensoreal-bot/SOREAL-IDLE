/* SOREAL IDLE — labos en pixel art, réglages du Labo d'Aventure : un vieil explorateur rondouillard (casque colonial, monocle, grosse moustache) dans sa cabane d'expédition.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function adventure_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#7c3c2c','#c47a58','#e6a27a','#f8c49c'),CHEV=T('#4a4650','#8c8894','#b8b4c0','#e4e2ea'),NEZ=T('#8a342c','#cc6456','#e6806a','#f8a890'),POIL=T('#3c241c','#6e4a34','#94684a','#bc906a');
    var KAKI=T('#4a3418','#94743c','#c2a05c','#e2c684'),BOIS=T('#241008','#48281a','#6a3e24','#8c582e'),BOISC=T('#3a2010','#6e4626','#94643a','#bc8650'),
        TOILE=T('#4a4228','#8a7e50','#aca068','#ccc088'),ROUGE=T('#4a0c10','#94201c','#c83828','#ec6c4c'),VERT=T('#0c2c14','#1c5428','#2c783a','#50a454'),OR=T('#6a3c10','#a87216','#dea82c','#fcd860'),
        FER=T('#14101a','#302a38','#48424e','#6c6674'),VERRE_=T('#5a4a48','#a89488','#ccbcae','#fcf4e8'),CUIR=T('#2a1208','#56280e','#7c3e18','#a85e2a'),PARCH=T('#5a3c20','#b89860','#dcc08a','#f2dcac');
    var BLANC=rgb('#f4f0f6'),K=rgb('#22100c'),POT=emi('#ffa020'),POTC=emi('#ffe0a0'),POTF=emi('#d06408'),REFLET=emi('#fff8ea'),ORC=emi('#ffd84a'),FLAM=emi('#ff8820'),FLAMC=emi('#ffe060');

    var style={peau:PEAU,cheveux:CHEV,blouse:KAKI,chemise:VERT,noeud:ROUGE,pantalon:T('#241408','#48301c','#64462a','#846240'),souliers:CUIR,gants:PEAU,monture:OR,stylo:ROUGE,nez:NEZ,
      carrure:{largeur:1.2,hauteur:0.93,tete:13,jambes:14,blouse:3.5},verre:[3.4,3.2],frange:0.9,
      touffes:[[1.75,0.2,5],[-1.75,0.2,5],[2.4,0.1,6],[-2.4,0.1,6],[3.14,0.15,6]]};

    var PP=null,nCh=0,vol0=G.volume;
    function tete(P){var s=P.s,ct=cos(P.th),st=sin(P.th),C=style.carrure,h=C.jambes-P.bas*1+P.saut+23*P.etir+12.8+P.ty,a=P.penche*1.4+P.ta,c=P.tx,
        x=P.x+(c*C.largeur*ct+a*st)*s,y=P.y-(h*C.hauteur-(a*ct-c*st)*0.22)*s,rx=C.tete*s*1.02,ry=C.tete*s*0.94;
      return {x:x,y:y,rx:rx,ry:ry,ct:ct,st:st,s:s,sur:function(az,e,k){var z=az+P.th;return {x:x+sin(z)*cos(e)*rx*k-P.roulis*sin(e)*ry*0.6,y:y-sin(e)*ry*k+P.roulis*sin(z)*cos(e)*2,z:cos(z)*cos(e)};}};}
    /* la moustache en guidon, qui frémit */
    function moustache(P){var h=tete(P),b=h.sur(0,-0.4,1.05);if(b.z<0.25)return;
      var k=min(1,b.z*1.1),f=sin(P.seg.t*11)*(P.bouche==='rire'?1:0.25),s=P.s;
      vol0(POIL,function(){[-1,1].forEach(function(g){mCapsule(b.x+g*0.8,b.y,b.x+g*6*k*s,b.y+1.6*s,2.3*s,2*s);mCapsule(b.x+g*6*k*s,b.y+1.6*s,b.x+g*10.4*k*s,b.y-1.6*s+f,1.9*s,0.7);});mEllipse(b.x,b.y-0.4,2*s,1.6*s);});}
    /* le casque colonial */
    function casque(P,main){
      var h=tete(P),y=h.y-h.ry*0.56,x=h.x-P.roulis*h.ry*0.5,r=h.rx,s=P.s,inc=0;
      /* quand il salue, le casque part avec la main */
      if(main){y=mix(y,main[1]-3,haut);x=mix(x,main[0]-4,haut);inc=haut*2;}
      var BORD=T('#5a4220','#a88c54','#d0b478','#ecd8a0');
      vol0(BORD,function(){mEllipse(x+h.st*2,y+1+inc,r*1.34,3.6*s);});
      vol0(BORD,function(){var i;for(i=-8;i<=8;i++){var u=i/8;mCapsule(x+u*r*0.92,y,x+u*r*0.8,y-sqrt(max(0,1-u*u*0.86))*h.ry*0.82,2.2,2.2);}mEllipse(x,y-h.ry*0.3,r*0.86,h.ry*0.44);});
      ligne(x-r*0.92,y-2,x+r*0.92,y-2,CUIR.b,2.4*s);ligne(x-r*0.92,y-0.4,x+r*0.92,y-0.4,CUIR.o);
      var ct=h.ct;if(ct>0.2){var bx=x+h.st*r*0.7;disque(bx,y-2.2,2.2,2,OR.o);disque(bx,y-2.2,1.4,1.3,OR.l);}
      rect(x-1,y-h.ry*0.92,2.6,2,BORD.d);
    }
    /* le monocle sur l'œil gauche (à droite de face), avec sa chaînette */
    function monocle(P){var h=tete(P),o=h.sur(0.44,0.04,1);if(o.z<0.3)return;var rx=5.2*min(1,o.z*1.15);
      anneau(o.x,o.y,rx,5,1.6,function(ax,ay){return ax+ay<0?OR.l:OR.b;});
      var bas=h.sur(0.9,-1.0,1.1),i,px=o.x+rx*0.6,py=o.y+4;for(i=1;i<=10;i++){var u=i/10;var nx=mix(o.x+rx*0.6,bas.x+3,u),ny=mix(o.y+4,bas.y+8,u)+sin(u*PI)*5;if(i%2)point(nx,ny,OR.b);else ligne(px,py,nx,ny,OR.d);px=nx;py=ny;}}
    G.volume=function(t,fn,sans){vol0(t,fn,sans);if(!PP)return;if(t===NEZ){moustache(PP);}else if(t===CHEV&&++nCh===2){var P=PP;PP=null;monocle(P);if(haut<=0.02)casque(P);}};

    var lum=G.lumiere([0.50,0.40,0.50],[
      {x:118,y:58,rx:104,ry:80,c:[0.46,0.34,0.18]},
      {x:116,y:160,rx:112,ry:52,c:[0.56,0.40,0.20]},
      {x:202,y:46,rx:52,ry:58,c:[0.54,0.26,0.10]},
      {x:34,y:110,rx:50,ry:46,c:[0.48,0.28,0.08]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.82+0.2,0.88,1.07),clamp(l[1]*0.82+0.2,0.82,1.0),clamp(l[2]*0.8+0.22,0.8,0.98)];}
    var SOL=116,GLOBE={x:52,y:96},TEL={x:194,y:86},COFFRE={x:116,y:122};

    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function bloc(t,x,y,w,h){poly(t,[[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function ombreMur(x,y,w,h){var i,j,n=rgb('#180c04');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+(x>120?-4:4),y+j+5,n,.34);}

    /* ---------- la cabane ---------- */
    function murs(){
      var PL=[rgb('#8a5c34'),rgb('#96683c'),rgb('#7e522e'),rgb('#906038')],J=rgb('#4a2a18'),C=rgb('#aa7a48');
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=12-cote*0.55;if(y<haut)return rgb('#1e1008');
        var yy=cote?y-(x<120?(22-x):(x-218))*0.55:y,r=floor((yy+3)/11),dv=yy+3-r*11,u=x+alea(r)*60,i=floor(u/52),du=u-i*52;
        if(dv<1.1||du<1.1)return J;if(dv<2.2)return C;if((abs(du-3.5)<0.8||abs(du-49)<0.8)&&abs(dv-6)<0.8)return J;
        if(alea(floor(x*0.4)+floor(yy*1.9)*131)>.94)return rgb('#74482a');
        return PL[floor(alea(i*29+r*13)*4)];});
      ligne(21,12,21,SOL,J,1.5);ligne(218,12,218,SOL,J,1.5);
      /* la toile de tente tendue au plafond */
      var x;for(x=0;x<240;x+=30){poly(TOILE,[[x,0],[x+30,0],[x+30,12],[x+15,19],[x,12]]);ligne(x+15,2,x+15,16,TOILE.d);}
      bloc(BOIS,0,3,240,5);
      bloc(BOIS,18,12,7,104);bloc(BOIS,215,12,7,104);
    }
    function sol(){
      var LAMES=[rgb('#744a2a'),rgb('#805430'),rgb('#6a4224'),rgb('#7a4e2c')],J=rgb('#3c2010');
      remplir(0,SOL,240,205,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var u=(x-120)/(y-40)*9+40,i=floor(u),du=u-i,d=y-40,r=floor(d/(18+alea(i)*9)+alea(i+5)*3),r2=floor((d-1.2)/(18+alea(i)*9)+alea(i+5)*3);
        if(du*d/9<0.9||r!==r2)return J;if(alea(floor(x*0.55)+floor(y*2.6)*97)>.93)return rgb('#5c381e');return LAMES[floor(alea(i*19+r*3)*4)];});
      /* le grand tapis à la rose des vents (Norman, 2026-12-26 : « les peluches au bout du tapis ne sont pas bien alignées… les motifs ne sont pas beaux. Refais les »). Dessiné dans SES coordonnées (u en travers, w en profondeur)
       * puis mis en perspective : bordure, frise et médaillon suivent exactement les bords ; les franges partent de ces mêmes bords. */
      var TY=145,TH=42,demi=function(y){return 62+10*(y-TY)/TH;};
      var NOIR=rgb('#3a1410'),ROUGE=rgb('#a04028'),CHAMP=rgb('#7c2c20'),CHAMP2=rgb('#6e261c'),OR=rgb('#d8a850'),CREME=rgb('#efd9a0'),VERT=rgb('#1c5048'),VERT2=rgb('#2c7466');
      remplir(46,TY+TH,190,TY+TH+2,function(x,y){return y>TY+TH&&y<=TY+TH+1.6&&abs(x-118)<=demi(TY+TH)?rgb('#2a1008'):0;});
      remplir(46,TY,190,TY+TH,function(x,y){
        if(y<TY||y>TY+TH)return 0;
        var u=(x-118)*72/demi(y),w=(y-TY-TH/2)*2,au=abs(u),aw=abs(w),e=Math.min(72-au,42-aw);
        if(e<0)return 0;
        if(e<1.8)return NOIR;if(e<4.6)return ROUGE;if(e<6.2)return OR;
        if(e<14){var t=(72-au<42-aw)?w:u,m=abs(((t+5)%10+10)%10-5)+abs(e-10.1);return m<1.4?ROUGE:m<3.6?CREME:VERT;}
        if(e<15.6)return OR;if(e<17)return NOIR;
        /* écoinçons */
        var c=(55-au)+(25-aw);if(c<11)return c<6?CREME:VERT2;if(c<13)return OR;
        /* deux petits losanges sur les côtés */
        var p=abs(au-40)/8+aw/11;if(p<1.25)return p<.35?ROUGE:p<.7?CREME:p<1?VERT:OR;
        /* le médaillon et sa rose des vents */
        var d=au/28+aw/23,r=Math.sqrt(u*u+w*w);
        if(r<3)return ROUGE;if(r<5.2)return OR;
        if(Math.sqrt(au/22)+Math.sqrt(aw/20)<1)return (u*w>0)?CREME:OR;
        var g=abs(u+w)*.7071,h=abs(u-w)*.7071;if(Math.sqrt(g/13)+Math.sqrt(h/13)<1)return ROUGE;
        if(d<.82)return VERT;if(d<.93)return OR;if(d<1.06)return NOIR;
        return (floor(u/4)+floor(w/4))&1?CHAMP:CHAMP2;});
      /* les franges des deux bouts : chaque brin naît sur le bord du tapis */
      var k;for(k=0;k<=14;k++){var fy=TY+1.5+k*(TH-3)/14,dx=demi(fy)-.3;[-1,1].forEach(function(g){ligne(118+g*dx,fy,118+g*(dx+5.5),fy+(k%2?.9:.3),k%2?rgb('#c8a468'):CREME);point(118+g*dx,fy,OR);});}
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#1c0a04'),.45*(1-(y-SOL)/9));
    }
    /* le panneau du club (Norman, 2026-12-26 : « écrit quelque part dans la pièce "Club Super Aventure" ») : une planche pendue à la poutre, lettres de 3 x 5 peintes */
    var LETTRES={C:'111100100100111',L:'100100100100111',U:'101101101101111',B:'110101110101110',S:'111100111001111',P:'111101111100100',E:'111100110100111',R:'110101110101101',A:'010101111101101',V:'101101101101010',N:'110101101101101',T:'111010010010010'};
    function panneau(){
      var texte='CLUB SUPER AVENTURE',large=0,i,k;for(i=0;i<texte.length;i++)large+=texte[i]===' '?3:4;large-=1;
      /* lettres posées en PIXELS entiers (une case = e x e pixels) : à la résolution d'une petite carte, des colonnes comptées en unités de scène se superposaient et une lettre perdait une colonne */
      var z=G.z,e=Math.max(1,Math.floor(z+0.25)),px=Math.round(120*z-large*e/2),py=Math.round(17*z),x=px/z,y=py/z,larg=large*e/z,haut=5*e/z;
      [-1,1].forEach(function(g){ligne(120+g*(larg/2-4),8,120+g*(larg/2-4),15,rgb('#c8a86a'));});
      bloc(BOIS,x-5,y-4,larg+10,haut+8);rect(x-3,y-2,larg+6,haut+4,rgb('#3a2012'));
      [[x-3,y-2],[x+larg+2,y-2],[x-3,y+haut+1],[x+larg+2,y+haut+1]].forEach(function(q){point(q[0],q[1],rgb('#d8a238'));});
      for(i=0;i<texte.length;i++){var l=LETTRES[texte[i]];if(!l){px+=3*e;continue;}for(k=0;k<15;k++)if(l[k]==='1')rect((px+(k%3)*e)/z,(py+floor(k/3)*e)/z,e/z,e/z,rgb('#ffe08a'));px+=4*e;}
    }
    function meubles(){
      panneau();
      ombreMur(76,26,82,56);ombreMur(26,38,38,30);ombreMur(172,28,40,48);ombreMur(92,108,48,14);
      /* la grande carte au trésor */
      poly(PARCH,[[76,27],[157,25],[158,80],[78,82]]);
      var MER=rgb('#c8b078'),TE=rgb('#8a9a50');
      [[92,42,11,7],[101,50,9,9],[136,38,13,6],[142,48,7,8],[112,70,12,6],[150,68,5,5]].forEach(function(q){disque(q[0],q[1],q[2]+1.2,q[3]+1.2,rgb('#7a5a2c'));disque(q[0],q[1],q[2],q[3],TE);disque(q[0]-2,q[1]-1,q[2]*0.5,q[3]*0.5,rgb('#a8b060'));});
      for(var k=0;k<9;k++){var x=82+alea(k)*70,y=32+alea(k+9)*44;ligne(x,y,x+2,y-1,MER);ligne(x+2,y-1,x+4,y,MER);}
      /* rose des vents et montagne */
      var rx=87,ry=70;ligne(rx-6,ry,rx+6,ry,K);ligne(rx,ry-6,rx,ry+6,K);disque(rx,ry,2,2,ROUGE.b);point(rx,ry-8,ROUGE.b);
      poly({o:rgb('#5a3c20'),d:rgb('#8a6a3c'),b:rgb('#a8844c'),l:rgb('#c8a868')},[[126,58],[132,47],[138,58]]);ligne(130,51,132,47,BLANC);ligne(132,47,134,51,BLANC);
      [[78,28],[155,27],[79,80],[156,79]].forEach(function(q){disque(q[0],q[1],1.8,1.8,ROUGE.o);point(q[0],q[1],ROUGE.l);});
      /* la fenêtre ronde sur la jungle (le ciel est peint après) */
      rond(BOIS,192,48,22,22);rond(BOISC,192,48,19,19);
      /* l'étagère : masque, cruche, crâne en plâtre */
      bloc(BOISC,26,64,38,4);
      poly(ROUGE,[[30,42],[42,42],[41,58],[36,63],[31,58]]);rect(32,47,3,2,K);rect(38,47,3,2,K);ligne(33,55,39,55,PARCH.l);rect(32,44,9,1,OR.l);
      rond(CUIR,50,58,5,6);bloc(CUIR,48,49,5,4);ligne(46,56,54,56,OR.d);
      rond(PARCH,59,59,4,3.6);bloc(PARCH,57,61,5,3);rect(57,58,1.6,1.6,K);rect(61,58,1.6,1.6,K);
      /* la corde enroulée et la lanterne accrochée */
      anneau(36,82,9,9,2,function(){return PARCH.d;});anneau(36,83,6,6,2,function(){return PARCH.b;});anneau(36,82,3,3,1.6,function(){return PARCH.d;});ligne(36,70,36,74,FER.b,2);
      ligne(66,8,66,28,FER.b);poly(FER,[[60,28],[72,28],[70,31],[62,31]]);poly(FER,[[61,43],[71,43],[73,46],[59,46]]);
      /* la table du globe */
      bloc(BOIS,40,112,4,18);bloc(BOIS,62,112,4,18);bloc(BOISC,36,108,34,5);
      ligne(52,108,52,104,OR.d,2);poly(OR,[[46,108],[58,108],[55,105],[49,105]]);
      /* le trépied de la longue-vue */
      [[186,126],[198,130],[208,124]].forEach(function(q){volume(BOIS,function(){mCapsule(195,90,q[0],q[1],2,1.6);});});
      /* la malle sous la carte : derrière le coffre */
      bloc(TOILE,148,104,26,18);ligne(148,110,173,110,TOILE.d);bloc(CUIR,153,104,4,18);bloc(CUIR,165,104,4,18);rond(TOILE,161,100,13,5);
    }
    function lueurs(){
      var CIEL=[emi('#5a3468'),emi('#a84c60'),emi('#e8784c'),emi('#fcc060')];
      remplir(175,31,209,65,function(x,y,X,Y){var a=x-192,b=y-48;if(a*a+b*b>16.6*16.6)return 0;var v=(y-31)/34*3.4,i=floor(v);return CIEL[min(3,i+(v-i>bayer(X,Y)?1:0))];});
      disque(197,52,6,6,emi('#fff0b0'));
      var N=emi('#1c2c28'),NC=emi('#2c463a');
      remplir(175,52,209,65,function(x,y){var a=x-192,b=y-48;if(a*a+b*b>16.6*16.6)return 0;return y>56+sin(x*0.5)*2.5?N:y>54+sin(x*0.5+2)*3?NC:0;});
      /* un palmier en ombre chinoise */
      ligne(181,63,184,44,N,2);[[-8,2],[-6,-4],[0,-6],[6,-3],[8,3]].forEach(function(d){ligne(184,44,184+d[0]*0.6,44+d[1]-1,N,1.6);ligne(184+d[0]*0.6,44+d[1]-1,184+d[0],44+d[1]+2,N);});
      rect(191,31,2,34,BOIS.d);rect(175,47,34,2,BOIS.d);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#1e1008'));murs();sol();meubles();G.eclairer(f,lum);lueurs();
      remplir(130,118,206,150,function(x,y,X,Y){var j=y-118,i=x-168+j*1.1;if(i<0||i>30||(i>13&&i<16))return 0;var b=min(1,min(i,30-i)/4,min(j,32-j)/4);melange(X,Y,rgb('#ffa050'),0.13*b);return 0;});}

    /* ---------- premier plan : le paquetage ---------- */
    function peindrePremier(f){
      G.viser(f);
      var NUIT=T('#0e0604','#24140a','#362012','#5e3c22'),CUIRP=T('#140804','#32180a','#482410','#7c4820'),TOILEP=T('#12140a','#2c3018','#404624','#6a7040'),
          PARCHP=T('#2a1c10','#7a6040','#a0825a','#ccaa7a'),ORP=T('#2a1408','#6a4014','#966022','#d29a3c'),FEUIL=T('#04120a','#0e2e18','#184424','#38703c'),FEUIL2=T('#030c08','#0a2012','#12321c','#285430');
      var CHAUD=rgb('#e0a060'),i;
      function feuille(x,y,a,l,t){var c=cos(a),n=sin(a),P=function(u,v){var courbe=u*u/l*0.25;return [x+u*c-v*n,y+u*n+v*c+courbe];};
        poly(t,[P(0,-1),P(l*0.35,-l*0.17),P(l*0.75,-l*0.12),P(l,0),P(l*0.7,l*0.13),P(l*0.3,l*0.15),P(0,1)]);var a0=P(0,0),a1=P(l*0.5,0),a2=P(l*0.9,0);ligne(a0[0],a0[1],a1[0],a1[1],t.l);ligne(a1[0],a1[1],a2[0],a2[1],t.l);}
      /* gauche : fougères, sac à dos, gourde, boussole */
      feuille(2,184,-1.9,26,FEUIL2);feuille(4,184,-0.9,30,FEUIL2);
      poly(TOILEP,[[-4,178],[8,166],[24,168],[31,180],[32,212],[-4,212]]);poly(CUIRP,[[-4,178],[8,170],[23,172],[28,184],[14,189],[-4,186]]);ligne(0,177,9,170,CHAUD);
      bloc(CUIRP,9,184,5,18);bloc(ORP,9,190,5,4);bloc(TOILEP,16,193,13,12);
      rond(ORP,40,195,10,11);rond(TOILEP,40,195,7,8);bloc(ORP,37,181,7,5);ligne(34,191,38,188,CHAUD);ligne(32,186,48,206,CUIRP.d,2);
      rond(ORP,57,202,9,5.6);disque(57,201,6.4,3.8,PARCHP.l);ligne(57,201,61,199.4,rgb('#c02828'),1.6);ligne(57,201,53,202.6,rgb('#303050'),1.6);point(57,201,K);
      /* droite : cartes roulées, bottes, fougère en pot */
      feuille(232,180,-2.6,30,FEUIL2);feuille(232,178,-1.75,34,FEUIL2);feuille(232,180,-0.6,24,FEUIL2);
      feuille(230,184,-2.95,28,FEUIL);feuille(232,182,-2.1,32,FEUIL);feuille(233,182,-1.15,28,FEUIL);
      poly(NUIT,[[222,182],[242,182],[240,212],[224,212]]);poly(CUIRP,[[220,180],[244,180],[244,185],[220,185]]);ligne(221,180,242,180,CHAUD);
      poly(NUIT,[[178,200],[246,196],[246,212],[180,212]]);ligne(180,200,220,197.6,CHAUD);
      [[188,201,212,190,4.4],[190,205,218,197,4]].forEach(function(q){volume(PARCHP,function(){mCapsule(q[0],q[1],q[2],q[3],q[4],q[4]);});disque(q[2],q[3],q[4]*0.6,q[4]*0.8,PARCHP.d);point(q[2],q[3],PARCHP.o);ligne((q[0]+q[2])/2-1,(q[1]+q[3])/2-4,(q[0]+q[2])/2+1,(q[1]+q[3])/2+4,rgb('#8a2420'),2);});
      [[212,0],[198,3]].forEach(function(q){var x=q[0],y=q[1];poly(CUIRP,[[x+6,183+y],[x+17,183+y],[x+17,205+y],[x+2,206+y],[x-4,205+y],[x-4,199+y],[x+6,197+y]]);ligne(x+7,184+y,x+16,184+y,CHAUD);ligne(x-3,205+y,x+16,204+y,NUIT.o,2);ligne(x+8,189+y,x+14,191+y,PARCHP.b);ligne(x+14,189+y,x+8,191+y,PARCHP.b);ligne(x+8,193+y,x+14,195+y,PARCHP.b);});
    }

    /* ---------- les objets vivants ---------- */
    var TERRES=[[0,-4,5,3],[3,3,3,4],[9,-1,4,4],[15,4,3,2.6],[19,-5,3,2]];
    function globe(t,D,q){
      var x=GLOBE.x,y=GLOBE.y-1,r=11,nom=q.nom,u=q.u,tours=nom==='globe'&&u>1.1?(1-M.pow(1-clamp((u-1.1)/3.2,0,1),3))*6:0,dec=tours*24;
      disque(x,y,r+1.6,r+1.6,rgb('#14304c'));disque(x,y,r,r,rgb('#3478b0'));
      TERRES.forEach(function(q2){var ox=((q2[0]+dec)%24+24)%24-12;remplir(x-r,y-r,x+r,y+r,function(a,b){var dx=a-x,dy=b-y;if(dx*dx+dy*dy>r*r-4)return 0;var ex=(dx-ox)/q2[2],ey=(dy-q2[1])/q2[3];return ex*ex+ey*ey<1?(dx+dy>5?rgb('#3c7030'):rgb('#64a444')):0;});});
      remplir(x-r,y-r,x+r,y+r,function(a,b){var dx=a-x,dy=b-y;return dx*dx+dy*dy<r*r&&dx+dy>8?rgb('#245480'):0;});
      anneau(x,y,r+2.8,r+2.8,1.4,function(a,b){return a>-b*0.3?(a+b>0?OR.d:OR.b):0;});
      point(x-5,y-6,BLANC);point(x-4,y-7,BLANC);point(x-6,y-5,BLANC);
    }
    function longuevue(t,D,q){
      var vise=q.nom==='longuevue'&&q.u>0.8&&q.u<4.4,x=TEL.x+1,y=TEL.y,a=vise?-0.33+sin(q.u*1.6)*0.04:-0.33+sin(t*PI2*round(D/6)/D)*0.01;
      var c=cos(a),n=sin(a);
      volume(OR,function(){mCapsule(x-c*17,y-n*17,x,y,2.4,3.2);});volume(CUIR,function(){mCapsule(x-c*3,y-n*3,x+c*9,y+n*9,4,4.4);});volume(OR,function(){mCapsule(x+c*9,y+n*9,x+c*16,y+n*16,5,5.2);});
      disque(x+c*17,y+n*17,2.2,4.4,emi('#bce8ff'));point(x+c*17,y+n*17-2,REFLET);rond(FER,x,y+3,2.6,2.6);
    }
    /* le coffre : fermé, puis grand ouvert sur une gemme */
    function coffre(t,D,q){
      var x=COFFRE.x,y=COFFRE.y,o=q.nom==='coffre'?doux(clamp((q.u-1.3)/0.5,0,1))-doux(clamp((q.u-5)/0.5,0,1)):0,i;
      if(o>0.02){var hh=4+o*13;volume(BOIS,function(){mPoly([[x-17,y-4],[x+17,y-4],[x+15,y-4-hh],[x+10,y-8-hh],[x-10,y-8-hh],[x-15,y-4-hh]]);});
        poly(ROUGE,[[x-13,y-5],[x+13,y-5],[x+11,y-3-hh],[x-11,y-3-hh]]);
        for(i=0;i<14;i++){var px=x-13+i*2;rond(OR,px,y-3-alea(i)*3*o,3,2);}}
      bloc(BOIS,x-17,y-3,35,17);bloc(BOISC,x-15,y,31,12);
      ligne(x-15,y+5,x+15,y+5,BOIS.d);[-13,11].forEach(function(d){bloc(OR,x+d,y-3,3,17);});bloc(OR,x-17,y-4,35,3);
      if(o<=0.02){volume(BOIS,function(){mPoly([[x-17,y-3],[x+17,y-3],[x+15,y-10],[x+9,y-13],[x-9,y-13],[x-15,y-10]]);});[-13,11].forEach(function(d){bloc(OR,x+d,y-11,3,9);});ligne(x-14,y-8,x+14,y-8,BOIS.l);}
      bloc(OR,x-3,y-5,7,8);point(x,y-2,K);point(x,y-1,K);
    }
    function lanterne(t,D){var f=sin(t*PI2*round(D*3.1)/D);rect(62,31,9,12,emi('#ffc050'));disque(66,38,2.2+f*0.4,3.6+f,FLAM);disque(66,39,1.2,2,FLAMC);ligne(62,31,62,42,FER.d);ligne(70,31,70,42,FER.d);ligne(66,31,66,33,FER.d);}
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x,y,i;
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?POTF:POT):py>s-0.5?POTC:0;});
      for(i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,POTC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,CUIR.b,1.6);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'saluer',d:4.4,x:118,y:172,face:0},
      {aller:[[94,158],[82,142]]},
      {geste:'globe',d:5.6,x:84,y:141,face:-1.1},
      {aller:[[92,138],[112,134]]},
      {geste:'carte',d:5.4,x:116,y:134,face:PI},
      {aller:[[146,146],[164,140]]},
      {geste:'longuevue',d:5.6,x:165,y:139,face:1.25},
      {aller:[[160,168],[142,180]]},
      {geste:'boire',d:4.6,x:142,y:180,face:0},
      {aller:[[96,170],[92,146]]},
      {geste:'coffre',d:6.4,x:88,y:141,face:1.15},
      {aller:[[92,164],[118,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      saluer:[[0.3,{}],[0.8,{mg:[-10,38,8],fg:'poing',roulis:-0.06,yeux:'joie'}],[1.2,{mg:[-18,46,6],fg:'poing',chapeau:1,bas:3,penche:2.6,yeux:'joie',bouche:'rire',etir:0.95},'r'],[2.0,{mg:[-19,44,7],chapeau:1,bas:3.4,penche:2.8,yeux:'joie',bouche:'rire'}],
        [2.5,{mg:[-10,38,8],chapeau:0,penche:0,bas:0,yeux:'ouvert',bouche:'dents'},'v'],[3.0,{mg:[-12,24,9],fg:'index',sourcil:1.4,regard:[-0.4,-0.3],bouche:'o'}],[3.4,{mg:[-14,32,9],fg:'index',saut:4,etir:1.08,bouche:'rire',yeux:'joie'},'v'],[3.7,{saut:0,bas:2,mg:[-14,28,9],fg:'index',yeux:'joie',bouche:'rire'},'v'],[4.4,REPOS]],
      globe:[[0.3,{}],[0.8,{mg:[-13,24,8],wG:1,regard:[-0.8,0.6],bouche:'dents',sourcil:0.8}],[1.1,{mg:[-13,28,8],wG:1,bas:1,froncer:0.6}],[1.3,{mg:[-18,16,12],wG:0,penche:1.6,bouche:'o'},'v'],
        [2.0,{mg:[-16,20,6],penche:0.8,regard:[-1,0.6],yeux:'grand',bouche:'o',sourcil:1.4}],[3.6,{mg:[-10,24,6],fg:'index',regard:[-1,0.5],yeux:'grand',bouche:'o',sourcil:1.4,roulis:0.12}],
        [4.1,{mg:[-15,26,10],fg:'index',penche:2,yeux:'clos',bouche:'langue'}],[4.5,{mg:[-10,23,14],fg:'index',wG:1,penche:2.6,yeux:'clos',bouche:'dents'},'v'],[4.9,{wG:0,penche:0,mg:[-14,38,6],fg:'index',yeux:'joie',bouche:'rire',saut:5,etir:1.1,dface:0.8},'r'],[5.3,{saut:0,bas:2,dface:0.8,yeux:'joie',bouche:'rire',mg:[-14,34,6],fg:'index'},'v'],[5.6,REPOS]],
      carte:[[0.4,{}],[0.9,{mg:[-15,40,9],fg:'index',etir:1.06,ty:1,froncer:0.5,bouche:'plat'},'r'],[1.5,{mg:[-8,36,12],fg:'index',roulis:-0.1}],[2.1,{mg:[-16,32,12],fg:'index',roulis:0.1}],[2.6,{mg:[-6,31,12],fg:'index',penche:1.4,roulis:-0.08}],
        [3.1,{mg:[-10,38,13],fg:'index',penche:2.4,saut:2},'v'],[3.5,{fiole:false,fd:'poing',md:[18,44,3],mg:[-18,44,3],fg:'poing',penche:0,saut:8,etir:1.12,bouche:'rire',yeux:'joie'},'v'],[3.9,{dface:1.4,saut:0,bas:3,md:[18,36,6],mg:[-18,36,6],yeux:'joie',bouche:'rire'},'v'],
        [4.4,{dface:PI,fiole:true,fd:'tient',saut:4,bas:0,mg:[-19,42,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[4.8,{dface:PI,saut:0,bas:1,mg:[-17,30,4],yeux:'joie',bouche:'rire'},'v'],[5.4,REPOS]],
      longuevue:[[0.3,{}],[0.8,{mg:[-8,27,10],md:[8,26,11],fiole:false,fd:'poing',fg:'poing',wG:1,wD:1,penche:1.8,bas:2,yeux:'mi',bouche:'dents',froncer:0.6},'r'],
        [1.8,{wG:1,wD:1,penche:2,bas:2.4,yeux:'clos',bouche:'dents',fiole:false,froncer:0.8}],[2.6,{wG:1,wD:1,penche:2,bas:2,fiole:false,bouche:'o',yeux:'grand',sourcil:1.6,froncer:-0.4}],
        [3.0,{wG:0,wD:0,penche:-2,ta:-1.5,saut:6,etir:1.12,mg:[-19,36,3],md:[19,36,3],fiole:false,fg:'ouverte',fd:'ouverte',yeux:'grand',bouche:'o',sourcil:2},'v'],[3.5,{saut:0,bas:2,mg:[-6,34,13],fg:'index',md:[14,16,2],penche:1,yeux:'grand',bouche:'rire',dface:0},'v'],
        [4.3,{mg:[-18,30,5],fg:'index',fiole:true,fd:'tient',yeux:'joie',bouche:'rire',dface:-1.25,penche:0,bas:0},'r'],[4.8,{mg:[-18,42,4],fg:'poing',dface:-1.25,saut:4,yeux:'joie',bouche:'rire'},'v'],[5.1,{mg:[-18,28,4],fg:'poing',dface:-1.25,bas:2,yeux:'joie'},'v'],[5.6,REPOS]],
      boire:[[0.3,{}],[0.8,{md:[12,28,10],regard:[0.7,0.4],sourcil:1,bouche:'dents'},'r'],[1.4,{md:[8,31,12],pf:-1.2,ta:-1.4,yeux:'clos',bouche:'o'}],[2.2,{md:[8,32,12],pf:-1.6,ta:-2,yeux:'clos',bouche:'o',penche:-1.2}],
        [2.6,{md:[16,22,7],pf:0.12,ta:0,penche:0,yeux:'grand',bouche:'o',sourcil:1.8,bas:3,etir:0.92},'v'],[3.0,{mg:[-18,36,4],fg:'poing',saut:9,bas:0,etir:1.15,yeux:'joie',bouche:'rire'},'v'],[3.4,{saut:0,bas:3,mg:[-16,26,5],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[3.8,{saut:4,bas:0,mg:[-18,40,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[4.6,REPOS]],
      coffre:[[0.3,{}],[0.9,{mg:[-8,16,14],wG:1,penche:3.2,bas:5,fg:'ouverte',regard:[1,0.8],bouche:'langue',yeux:'mi'},'r'],[1.3,{mg:[-8,18,14],wG:1,penche:3.2,bas:5,froncer:0.8,bouche:'langue'}],
        [1.8,{wG:0,penche:-1.6,bas:0,saut:6,mg:[-19,40,3],yeux:'grand',bouche:'o',sourcil:2,etir:1.12},'v'],[2.3,{saut:0,bas:2,mg:[-16,32,6],yeux:'grand',bouche:'o',sourcil:1.8,regard:[1,0.2]},'v'],[3.0,{mg:[-6,26,13],md:[14,26,9],penche:1.4,bas:1,yeux:'grand',bouche:'rire',regard:[1,0]}],
        [3.6,{dface:-1.15,penche:0,mg:[-18,44,3],fg:'poing',md:[18,42,3],saut:7,etir:1.1,yeux:'joie',bouche:'rire'},'v'],[4.0,{dface:-1.15,saut:0,bas:3,mg:[-16,30,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[4.4,{dface:-1.15,saut:6,bas:0,mg:[-18,44,3],fg:'poing',md:[18,42,3],yeux:'joie',bouche:'rire'},'v'],
        [4.8,{dface:-1.15,saut:0,bas:2,yeux:'joie',bouche:'rire'},'v'],[5.4,{mg:[-9,22,13],wG:1,penche:2.4,bas:3,fg:'ouverte',bouche:'dents'}],[6.4,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    function animer(t,D){
      var f1=sin(t*PI2*round(D*1.3)/D),f2=sin(t*PI2*round(D*3.1)/D);
      tache(66,37,21+f1+f2*0.6,22+f1,rgb('#ffa838'),0.30,5);
      /* des oiseaux passent devant le soleil */
      var u=(t*round(D/9)/D)%1;[[0,0],[-5,3]].forEach(function(d,n){var x=174+u*40+d[0],y=40+d[1]+sin(u*PI2*2+n)*1.5,a=floor(t*round(D*5)/D+n)%2?1.4:-0.4;if(x>178&&x<206){ligne(x-2,y-a,x,y,K);ligne(x,y,x+2,y-a,K);}});
      /* lucioles et poussières dorées */
      for(var i=0;i<9;i++){var v=(t*round(D/10)/D+alea(i))%1,px=40+alea(i+20)*165+sin(v*PI2*2+i)*5,py=34+alea(i+40)*66+cos(v*PI2+i)*6-v*8;if(sin(v*PI)>0.5)melange(round((px+.5)*G.z),round((py+.5)*G.z),rgb('#ffe8a0'),0.7*sin(v*PI));}
    }
    var haut=0;
    /* la piste en pointillés qui avance sur la carte, jusqu'à la croix */
    function piste(t,D,q){
      var pts=[[92,44],[104,56],[118,52],[124,64],[140,64],[143,49]],n=0,i,k;
      var av=q.nom==='carte'?doux(clamp((q.u-1)/2.2,0,1)):(floor(t*round(D/2)/D*4)%4)/40;
      var tot=pts.length-1;for(i=0;i<tot;i++){var a=pts[i],b=pts[i+1];for(k=0;k<5;k++){if((i+k/5)/tot>(q.nom==='carte'&&q.u>1?av:0.55+av))return;if(k%2===0)rect(mix(a[0],b[0],k/5),mix(a[1],b[1],k/5),2,2,emi('#c02820'));}}
    }
    function croix(q){var g=q.nom==='carte'&&q.u>3.2&&q.u<5,x=143,y=47,c=emi(g?'#ffd040':'#d02820');ligne(x-3,y-3,x+3,y+3,c,2);ligne(x+3,y-3,x-3,y+3,c,2);}
    function objets(t,D,q){return [
      {y:117,x:118,peindre:function(){piste(t,D,q);croix(q);}},
      {y:118,x:66,peindre:function(){lanterne(t,D);}},
      {y:130,x:GLOBE.x,peindre:function(){globe(t,D,q);}},
      {y:130,x:TEL.x,peindre:function(){longuevue(t,D,q);}},
      {y:128,x:COFFRE.x,peindre:function(){coffre(t,D,q);}}
    ];}
    function cibles(P,q){
      var nom=q.nom,u=q.u;PP=P;nCh=0;
      P.devantD=nom==='longuevue'&&u>0.8&&u<2.8;
      if(nom==='globe')P.cibleG=[GLOBE.x+12,GLOBE.y-2+sin(u*11)*(u<1.1?3:0)];
      if(nom==='longuevue'){P.cibleG=[TEL.x-13,TEL.y+7];P.cibleD=[TEL.x-4,TEL.y+4];}
      if(nom==='coffre')P.cibleG=[COFFRE.x-15,COFFRE.y-6-(u>1.3&&u<2?(u-1.3)*16:0)];
      /* le casque se soulève pour saluer : il suit la main */
      haut=nom==='saluer'?doux(clamp((u-0.8)/0.4,0,1))-doux(clamp((u-2.1)/0.4,0,1)):0;
    }
    function parDessus(P){
      PP=null;
      if(haut>0.02&&P.mains&&P.mains[0]){var m=P.mains[0];casque(P,m);volume(PEAU,function(){mEllipse(m[0],m[1],3,3);});}
    }
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(haut>0.7&&u<1.9){var h=tete(P);point(h.x-3,h.y-h.ry*0.7,BLANC);point(h.x-2,h.y-h.ry*0.75,BLANC);etoile(h.x+5,h.y-h.ry*0.8,(floor(u*8)%2)+1,REFLET);}
      if(nom==='saluer'&&u>3.2&&u<4){etoile(tx-24,ty-6,2,ORC);etoile(tx+22,ty+2,(floor(u*9)%2)+1,ORC);}
      if(nom==='globe'&&u>4.4&&u<5.4){etoile(GLOBE.x+4,GLOBE.y-5,(floor(u*9)%2)+2,ORC);ligne(GLOBE.x+4,GLOBE.y-5,GLOBE.x+4,GLOBE.y-14,rgb('#e8e0d0'));rect(GLOBE.x+5,GLOBE.y-14,5,3,emi('#e03028'));}
      if(nom==='carte'&&u>3.3&&u<4.6){for(i=0;i<8;i++){var an=i*PI2/8,r=4+(u-3.3)*14;ligne(143+cos(an)*r,47+sin(an)*r,143+cos(an)*(r+3),47+sin(an)*(r+3),ORC);}}
      if(nom==='longuevue'&&u>2.2&&u<3.6){var x=tx+2,y=ty-26;rect(x-1.5,y-7,3,8,emi('#ffd84a'));rect(x-1.5,y+3,3,3,emi('#ffd84a'));}
      if(nom==='boire'&&u>2.6&&u<4.2){var a=(u-2.6)/1.6;tache(tx,ty+22,34+a*16,44,rgb('#ffb040'),0.36*(1-a),5);for(i=0;i<12;i++){var v=(a*1.6+alea(i))%1;if(a<0.9)etoile(tx+(alea(i+3)-0.5)*56,q.y-6-v*72,v<0.5?1:2,i%2?ORC:POTC);}}
      if(nom==='coffre'&&u>1.4&&u<5.2){
        var o=min(1,(u-1.4)/0.5)*min(1,(5.2-u)/0.4),x0=COFFRE.x,y0=COFFRE.y-6;
        for(i=-3;i<=3;i++){var an2=-PI/2+i*0.34+sin(u*2)*0.05,k;for(k=10;k<44*o;k+=2)if((k/2+i+9)%2===0)teinte(x0+cos(an2)*k*1.2,y0+sin(an2)*k,rgb('#ffe070'),0.5*(1-k/48));}
        tache(x0,y0-6,26,18,rgb('#ffd860'),0.4*o,4);
        /* la gemme qui sort en tournant */
        var gy=y0-5-doux(clamp((u-1.7)/1,0,1))*26+sin(u*4)*1.5,lg=(abs(cos(u*3))*5+1.4)*o,C1=emi('#40e8c0'),C2=emi('#c0fff0'),C3=emi('#1c9c8c');
        if(o>0.3){volume({o:emi('#0c5048'),d:C3,b:C1,l:C2},function(){mPoly([[x0-lg,gy-3],[x0-lg*0.5,gy-7],[x0+lg*0.5,gy-7],[x0+lg,gy-3],[x0,gy+6]]);});ligne(x0-lg*0.7,gy-3,x0+lg*0.7,gy-3,C2);point(x0-lg*0.3,gy-5,REFLET);}
        for(i=0;i<5;i++){var v2=(u*0.9+i/5)%1;etoile(x0+(alea(i)-0.5)*44,y0-4-v2*34,v2<0.2||v2>0.8?1:2,ORC);}
      }
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.16],fond:[134,182],vitesse:40,foulee:10,lumPerso:lumPerso,lumObjet:lum,lampeX:66,lisere:[34,20,4],ombre:rgb('#1c0a04'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:1.7};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.adventure=adventure_;
})();
