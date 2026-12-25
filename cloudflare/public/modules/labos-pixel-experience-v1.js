/* SOREAL IDLE — labos en pixel art, réglages du Labo de l'EXP : un vieux professeur solide (peau foncée, barbe blanche, toque à gland doré, toge bleu nuit), la bibliothèque-étude, le tableau noir,
 * l'horloge, le globe, la chouette, la ronde et ses gestes. Fonction autonome, recopiée telle quelle dans le Worker : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function experience_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#3a1a14','#683a2a','#8a5238','#ac704e'),POIL=T('#767084','#b4aec0','#dcd8e4','#faf8ff'),TOGE=T('#141838','#242c5a','#34427c','#4c62a4'),
        BOIS=T('#24121a','#46241e','#643424','#8a4c30'),BOISC=T('#3a1c18','#6e3c26','#945432','#b87444'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),
        ROUGE=T('#4a101c','#84202c','#b03438','#d85c50'),VERT=T('#0e2e24','#1a5038','#28704c','#409464'),BLEU=T('#14284a','#24487a','#346ca4','#5c98c8'),
        PAPIER=T('#6a5448','#b8a082','#dcc8a4','#f6e8c8'),NOIRM=T('#08060e','#16121e','#282232','#443c54'),PRUNE=T('#2a1230','#4a2450','#6a3870','#8c5494'),
        PLUME=T('#2e1a14','#5c3824','#825432','#ac7c4c'),FER=T('#1c1826','#383248','#504a64','#706a88');
    var BLANC=rgb('#f8f4f0'),NOIR=rgb('#160a10'),CRAIE=rgb('#eef4e8'),CRAIEJ=rgb('#f8e488'),CRAIEB=rgb('#9cd8f4'),CRAIER=rgb('#f4a0a0'),EXPB=emi('#8ee0ff'),EXPF=emi('#2f8ad8'),ORC=emi('#ffd84a'),REFLET=emi('#f0fcff');
    var D=30;
    function per(p){return round(D/p)/D;}
    function pow2(v){return v*v;}

    var style={peau:PEAU,cheveux:POIL,blouse:TOGE,chemise:T('#76708a','#c4c0d0','#ebe8f0','#ffffff'),noeud:ROUGE,pantalon:T('#181420','#2a2434','#3c344a','#584e68'),
      souliers:T('#2a0c0a','#4a1a12','#6c2a1a','#944428'),gants:T('#4a2c10','#8a5a20','#b47e30','#d8a650'),monture:T('#102a6a','#2456c0','#3c80f0','#84b4ff'),stylo:OR,nez:T('#40201a','#724030','#965a40','#b8785a'),
      carrure:{largeur:1.14,hauteur:1.02,tete:12,jambes:17,blouse:11},verre:[4,3.6],frange:0.82,
      touffes:[[1.65,0.2,4],[-1.65,0.2,4],[2.0,-0.15,5],[-2.0,-0.15,5],[2.6,-0.28,6],[-2.6,-0.28,6],[3.14,-0.3,6]]};

    var SOL=116,TAB={x:64,y:40,w:70,h:50},HORL={x:155,y:30},GLOBE={x:200,y:116},PUPITRE={x:88,y:126},CHOUETTE={x:36,y:28};
    var lum=G.lumiere([0.62,0.58,0.70],[
      {x:120,y:24,rx:110,ry:84,c:[0.48,0.34,0.12]},
      {x:120,y:160,rx:116,ry:50,c:[0.46,0.32,0.14]},
      {x:100,y:56,rx:56,ry:44,c:[0.20,0.18,0.08]},
      {x:200,y:110,rx:44,ry:40,c:[0.24,0.20,0.10]},
      {x:40,y:100,rx:44,ry:60,c:[0.24,0.16,0.06]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.6+0.44,0.92,1.1),clamp(l[1]*0.6+0.46,0.9,1.04),clamp(l[2]*0.6+0.48,0.9,1.02)];}

    /* ---------- la salle ---------- */
    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function murs(){
      var A=rgb('#2e6a72'),B=rgb('#357680'),MOTIF=rgb('#4a9094');
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=10-cote*0.55;if(y<haut)return rgb('#1c1420');
        var u=cote?x*2.4:x,lambris=y>bas-28-cote*0.5;
        if(lambris){var py=y-(bas-28-cote*0.5),m=((u%26)+26)%26;
          if(py<3.4)return py<1.4?rgb('#c08050'):rgb('#5a2c20');
          if(py>25+cote*0.3)return rgb('#3a1c18');
          if(m<1.2)return rgb('#4a2420');if(m<3.6||py<7)return rgb('#6a3626');if(m>23||py>22)return rgb('#a05c38');return rgb('#82482e');}
        var c=(floor(u/13)%2)?A:B,dx=(((u%26)+26)%26)-13,dy=(((y+(floor(u/26)%2)*9)%18)+18)%18-9;
        if(abs(dx)/3+abs(dy)/4<1&&abs(dx)/3+abs(dy)/4>0.45)return MOTIF;
        return c;});
      ligne(21,10,21,SOL,rgb('#1e4a54'),1.5);ligne(218,10,218,SOL,rgb('#1e4a54'),1.5);
      bloc(BOIS,0,6,240,8);for(var x=4;x<240;x+=13)rect(x,10,6,2,BOIS.l);
    }
    function sol(){
      var L_=[rgb('#8a5434'),rgb('#96603c'),rgb('#7c4a30'),rgb('#8e5838')],JOINT=rgb('#4e2a20');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        /* parquet en damier de lames, qui fuit vers le fond */
        var d=y-50,u=(x-120)/d*6.4+40,v=sqrt(d-60)*2.6,i=floor(u),j=floor(v),du=u-i,dv=v-j;
        if(du*d/6.4<0.9||dv<0.12)return JOINT;
        var sens=(i+j)&1,m=sens?floor(du*4):floor(dv*4),f=sens?du*4-m:dv*4-m;
        if(f<(sens?5.6/d*4:0.12))return rgb('#5e3424');
        return L_[floor(alea(i*19+j*7+m*3)*4)];});
      /* le tapis bleu à bordure d'or */
      poly(OR,[[54,144],[186,144],[208,190],[32,190]]);
      poly(BLEU,[[57,146],[183,146],[203,187],[37,187]]);
      poly(T('#0e1c3a','#182e58','#22406e','#386094'),[[66,151],[174,151],[190,182],[50,182]]);
      poly(OR,[[120,154],[152,166],[120,180],[88,166]]);poly(BLEU,[[120,157],[145,166],[120,176],[95,166]]);
      var P=[];for(var k=0;k<10;k++){var a=-PI/2+k*PI/5,r=k%2?0.42:1;P.push([120+cos(a)*13*r,167+sin(a)*7*r]);}poly(OR,P);
      for(var x=38;x<204;x+=4)ligne(x,191,x-0.6,194,rgb('#d8a238'));
      for(var y=SOL;y<SOL+9;y++)for(var x2=22;x2<219;x2++)teinte(x2,y,rgb('#140810'),.42*(1-(y-SOL)/9));
    }
    function ombreMur(x,y,w,h){var i,j,n=rgb('#081820');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+((x+w/2<120)?-4:4),y+j+4,n,.3);}
    function livres(x0,x1,y,graine){var C=[ROUGE,VERT,BLEU,PRUNE,OR,PAPIER],x=x0,i=graine;while(x<x1-2){var w=3+floor(alea(i)*2.6),h=9+floor(alea(i+40)*7),c=C[floor(alea(i+80)*5.9)];
        if(alea(i+7)>.9&&x+10<x1){poly(c,[[x,y-3],[x+5,y-h],[x+9,y-h+2],[x+4,y]]);x+=10;}else{bloc(c,x,y-h,w+1,h);rect(x+1,y-h+3,w-1,1,OR.l);x+=w;}i++;}}
    function bibliotheque(x,y,w){ombreMur(x,y,w,SOL-y);bloc(BOIS,x,y,w,SOL-y+4);
      [0,1,2,3].forEach(function(k){var by=y+22+k*21;rect(x+3,by-18,w-6,17,rgb('#2a141a'));livres(x+3,x+w-3,by-1,x+k*23);bloc(BOISC,x+1,by-1,w-2,4);});
      poly(BOISC,[[x-2,y],[x+w+2,y],[x+w-2,y-5],[x+2,y-5]]);}
    function meubles(){
      bibliotheque(24,36,34);bibliotheque(182,34,34);
      /* le cadre du tableau noir (l'ardoise et la craie sont vivantes) */
      var x=TAB.x,y=TAB.y,w=TAB.w,h=TAB.h;ombreMur(x,y,w,h);
      bloc(BOISC,x-4,y-4,w+8,h+8);bloc(BOISC,x-6,y+h+3,w+12,4);rect(x+8,y+h+1,7,2,BLANC);rect(x+18,y+h+1,5,2,CRAIEJ);bloc(FER,x+w-18,y+h,11,4);


      /* l'horloge comtoise (le cadran et le balancier sont vivants) */
      ombreMur(145,24,22,92);bloc(BOIS,146,46,19,66);bloc(BOIS,143,108,25,10);rond(BOIS,HORL.x,36,14,14);poly(BOISC,[[141,28],[155,16],[170,28],[166,28],[155,21],[145,28]]);rond(OR,HORL.x,19,2.6,2.6);
      rect(149,54,13,48,rgb('#1c0c10'));
      /* le lustre à bougies */
      ligne(108,8,108,14,FER.b,1.6);bloc(OR,88,18,41,3);ligne(108,13,89,18,OR.d);ligne(108,13,127,18,OR.d);[90,101,116,126].forEach(function(a){bloc(PAPIER,a-1,11,3,8);});
      /* le perchoir de la chouette, au-dessus de la bibliothèque */
      bloc(BOISC,CHOUETTE.x-12,CHOUETTE.y+9,25,3);
    }
    function lueurs(){
      /* le clair des bougies sur le haut du mur */
      tache(108,20,34,14,rgb('#ffcc70'),0.12,4);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#1c1420'));murs();sol();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : livres, pomme, encrier et plume à gauche ; lampe verte, parchemins et sablier à droite ---------- */
    function peindrePremier(f){
      G.viser(f);
      var R_=T('#1c040a','#46101c','#681c26','#98383a'),V_=T('#031009','#0c2a1c','#123c28','#2a6440'),B_=T('#050c1c','#101e3c','#1a2e56','#34568a'),PA=T('#4a3830','#988468','#bca886','#e0ceaa'),OP=T('#2a1408','#6a4014','#966022','#d29a3c'),
          BO=T('#0e0608','#281410','#3e2016','#60341e'),VERREP=T('#101c30','#2c405c','#46647c','#86a8bc'),ABAT=T('#062018','#10503a','#187052','#3aa878'),POMME=T('#300408','#7c101c','#b01c24','#e85048'),PL=T('#4a3c58','#a898b4','#cfc4d8','#f4eefa');
      var CHAUD=rgb('#e0a060'),ENCRE=rgb('#16080c');
      function livre(x,y,w,h,t){bloc(t,x,y,w,h);rect(x+w-4,y+2,3,h-4,PA.b);ligne(x+w-4,y+4,x+w-2,y+4,PA.d);ligne(x+4,y+2,x+4,y+h-3,OP.b);ligne(x+7,y+2,x+7,y+h-3,OP.d);}
      /* la pile de livres et la pomme */
      livre(-4,192,58,13,B_);livre(0,180,48,12,R_);livre(4,170,38,10,V_);
      rond(POMME,20,161,9.6,9);ligne(20,153,21,148,BO.b,1.4);poly(V_,[[22,151],[29,147],[28,153]]);disque(16,157,2.2,1.8,rgb('#f88078'));
      /* l'encrier et sa plume */
      rond(VERREP,50,190,7,6);bloc(VERREP,46,181,9,5);disque(50,181,3.6,1.4,ENCRE);disque(50,191,3,2.4,rgb('#182858'));point(46,188,rgb('#c8e0f0'));
      poly(PL,[[51,181],[50,168],[55,156],[62,149],[61,160],[57,170],[53,181]]);ligne(52,181,60,153,PL.o);[[55,170,4],[57,163,4],[59,157,3]].forEach(function(q){ligne(q[0],q[1],q[0]-q[2],q[1]-3,PL.d);ligne(q[0],q[1],q[0]+q[2],q[1]-2,PL.d);});
      /* la loupe posée */
      ligne(56,199,66,205,OP.b,3);anneau(52,197,6,3.4,2,function(){return OP.l;});disque(52,197,4.6,2.4,VERREP.b);point(50,196,rgb('#e0f0ff'));
      /* à droite : la table, les parchemins, le sablier et la lampe de banquier */
      poly(BO,[[184,196],[246,192],[246,212],[188,212]]);ligne(186,196,240,192.4,CHAUD);
      livre(208,186,36,9,R_);
      rond(OP,222,185,10,2.6);ligne(222,184,222,162,OP.b,2.6);ligne(221,184,221,163,OP.l);
      poly(ABAT,[[204,162],[207,153],[214,149],[232,149],[239,153],[242,162]]);bloc(OP,204,161,39,3);ligne(211,153,218,151,ABAT.l);rect(210,164,27,1,emi('#fff0b0'));
      [[190,197,0],[194,202,1]].forEach(function(q){var x=q[0],y=q[1];bloc(PA,x,y-3,24,7);rond(PA,x,y,3,3.6);disque(x,y,1.2,1.6,PA.o);rect(x+10,y-3,3,7,R_.b);});
      /* le sablier */
      bloc(OP,189,172,14,3);bloc(OP,189,190,14,3);poly(VERREP,[[191,175],[201,175],[197,182],[201,190],[191,190],[195,182]]);poly(OP,[[192,190],[196,185],[200,190]]);poly(OP,[[193,176],[199,176],[196,180]]);ligne(196,180,196,185,OP.l);
    }

    /* ---------- les objets vivants ---------- */
    /* les traits de craie : des polylignes dessinées dans l'ordre */
    var CRAIES=(function(){
      var L_=[],x=TAB.x,y=TAB.y;
      function t(c,pts){L_.push({c:c,p:pts.map(function(p){return [x+p[0],y+p[1]];})});}
      /* un atome */
      [0,1,2].forEach(function(k){var a=k*PI/3,pts=[];for(var i=0;i<=14;i++){var b=i/14*PI2,u=cos(b)*11,v=sin(b)*3.6;pts.push([15+u*cos(a)-v*sin(a),14+u*sin(a)+v*cos(a)]);}t(CRAIEB,pts);});
      /* E = mc² */
      t(CRAIE,[[36,8],[31,8],[31,18],[36,18]]);t(CRAIE,[[31,13],[35,13]]);t(CRAIE,[[39,11],[43,11]]);t(CRAIE,[[39,15],[43,15]]);
      t(CRAIE,[[46,18],[46,12],[49,15],[52,12],[52,18]]);t(CRAIE,[[60,13],[57,12],[55,14],[55,16],[57,18],[60,17]]);t(CRAIE,[[62,6],[65,6],[65,8],[62,11],[66,11]]);
      /* la courbe d'expérience qui monte */
      t(CRAIE,[[8,27],[8,44],[36,44]]);t(CRAIEJ,[[9,43],[14,42],[19,40],[24,37],[28,32],[33,26]]);t(CRAIEJ,[[29,27],[33,26],[33,30]]);
      /* un triangle rectangle et sa racine */
      t(CRAIE,[[44,42],[64,42],[64,27],[44,42]]);t(CRAIE,[[61,42],[61,39],[64,39]]);
      t(CRAIER,[[40,26],[42,30],[44,23],[55,23]]);t(CRAIER,[[47,25],[51,29]]);t(CRAIER,[[51,25],[47,29]]);
      var n=0;L_.forEach(function(l){l.d=n;for(var i=1;i<l.p.length;i++)n+=sqrt(pow2(l.p[i][0]-l.p[i-1][0])+pow2(l.p[i][1]-l.p[i-1][1]));l.f=n;});
      L_.total=n;return L_;
    })();
    var bout=[TAB.x+40,TAB.y+20];
    /* efface : 0..1 (part balayée), ecrit : 0..1 (part écrite) */
    function tableau(efface,ecrit){
      var x=TAB.x,y=TAB.y,w=TAB.w,h=TAB.h,i,k;
      remplir(x,y,x+w-1,y+h-1,function(px,py,X,Y){var v=alea(floor(px/9)*3+floor(py/7)*17);return v>0.72&&bayer(X,Y)<0.34?rgb('#2e5a48'):bayer(X,Y)<(py-y)/h*0.5?rgb('#214436'):rgb('#27503e');});
      var limite=CRAIES.total*ecrit,vieux=efface<1;
      for(k=0;k<CRAIES.length;k++){var l=CRAIES[k],pos=l.d;
        for(i=1;i<l.p.length;i++){var a=l.p[i-1],b=l.p[i],lg=sqrt(pow2(b[0]-a[0])+pow2(b[1]-a[1]));
          if(vieux){var seuil=x+w*(1-efface);if(a[0]<=seuil&&b[0]<=seuil)ligne(a[0],a[1],b[0],b[1],l.c);}
          else if(pos<limite){var f=min(1,(limite-pos)/(lg||1)),qx=mix(a[0],b[0],f),qy=mix(a[1],b[1],f);ligne(a[0],a[1],qx,qy,l.c);if(f<1){bout=[qx,qy];}}
          pos+=lg;}}
      if(efface>0&&efface<1){var sx=x+w*(1-efface);for(i=0;i<60;i++)teinte(sx+alea(i)*7,y+alea(i+5)*(h-1),CRAIE,0.3*(1-alea(i)));}
      ligne(x,y,x+w-1,y,rgb('#152c24'),2);
    }
    function horloge(t,quart){
      var x=HORL.x,y=36,a=sin(t*PI2*per(2))*0.34,i;
      rond(OR,x,y,11,11);disque(x,y,8.6,8.6,rgb('#f4ecd4'));
      for(i=0;i<12;i++){var an=i*PI/6;point(x+cos(an)*7,y+sin(an)*7,i%3?rgb('#a08468'):NOIR);}
      var grande=t*per(D)*PI2-PI/2,petite=-2.2+quart;
      ligne(x,y,x+cos(grande)*6.4,y+sin(grande)*6.4,NOIR);ligne(x,y,x+cos(petite)*4,y+sin(petite)*4,NOIR,1.6);point(x,y,ROUGE.l);
      ligne(x,55,x+sin(a)*30,55+cos(a)*36,OR.d,1.4);rond(OR,x+sin(a)*32,55+cos(a)*38,4.4,4.4);
      teinte(x-4,58,REFLET,0.4);ligne(151,58,151,86,rgb('#6a8a98'));
    }
    function chouette(t,etonnee,tourne){
      var x=CHOUETTE.x,y=CHOUETTE.y,v=(t*per(3.7))%1,cligne=v>0.94&&!etonnee;
      rond(PLUME,x,y+2,7.4,8);rond(PAPIER,x+tourne,y+4,4.4,5);[[-2,3],[1,5],[2,2],[-1,7]].forEach(function(p){point(x+tourne+p[0],y+p[1],PLUME.b);});
      rond(PLUME,x+tourne,y-6,7,5.6);poly(PLUME,[[x+tourne-7,y-7],[x+tourne-7,y-14],[x+tourne-2,y-10]]);poly(PLUME,[[x+tourne+7,y-7],[x+tourne+7,y-14],[x+tourne+2,y-10]]);
      [-3,3].forEach(function(d){var ex=x+tourne*1.5+d,ey=y-6;if(cligne){ligne(ex-2,ey,ex+2,ey,NOIR);}else{disque(ex,ey,2.8,etonnee?3.2:2.6,emi('#ffd040'));rect(ex-1,ey-1,etonnee?1.6:2.2,2.2,NOIR);}});
      poly(OR,[[x+tourne*1.5-1.4,y-4],[x+tourne*1.5+1.4,y-4],[x+tourne*1.5,y-1]]);
      [-3,3].forEach(function(d){rect(x+d-1,y+9,3,2,OR.d);});
    }
    function globe(angle){
      var x=GLOBE.x,y=GLOBE.y,r=14;
      poly(BOIS,[[x-3,y+16],[x+3,y+16],[x+4,y+28],[x-4,y+28]]);rond(BOIS,x,y+29,11,3.4);
      for(var k=0;k<=18;k++){var a=-PI*0.42+k/18*PI*1.02;rond(OR,x+cos(a)*(r+3),y+sin(a)*(r+3),1.6,1.6);}
      disque(x,y,r+0.8,r+0.8,rgb('#14284a'));
      remplir(x-r,y-r,x+r,y+r,function(px,py){var a=(px-x)/r,b=(py-y)/r,d=a*a+b*b;if(d>1)return 0;
        var lon=M.asin(clamp(a/sqrt(1-b*b+1e-4),-1,1))+angle,lat=M.asin(b),terre=sin(lon*2+lat*3)+sin(lon*3-lat*5+1.3)+sin(lon+lat*7)*0.6>0.75,o=a+b>0.6,cl=a+b<-0.6;
        return terre?rgb(o?'#2c6c34':cl?'#7cc868':'#48a050'):rgb(o?'#1c4c84':cl?'#6cb8ec':'#3484c4');});
      point(x-6,y-8,REFLET);point(x-7,y-7,REFLET);disque(x,y-r-3,2,2,OR.b);disque(x,y+r+2,2,2,OR.b);
    }
    function pupitre(page){
      var x=PUPITRE.x,y=PUPITRE.y;
      volume(BOIS,function(){mCapsule(x,y+6,x,y+22,2.6,2.6);});rond(BOIS,x,y+23,10,3);
      poly(BOISC,[[x-17,y+4],[x+17,y+4],[x+15,y+9],[x-15,y+9]]);
      poly(ROUGE,[[x-18,y+4],[x-14,y-9],[x,y-6],[x+14,y-9],[x+18,y+4],[x,y+6]]);
      poly(PAPIER,[[x-15,y+2],[x-12,y-9],[x,y-6],[x,y+4]]);poly(PAPIER,[[x,y-6],[x+12,y-9],[x+15,y+2],[x,y+4]]);
      for(var i=0;i<3;i++){ligne(x-11+i*0.6,y-5+i*3,x-3,y-3+i*3,PAPIER.d);ligne(x+3,y-3+i*3,x+11-i*0.6,y-5+i*3,PAPIER.d);}
      if(page>0){var a=page*PI,ex=x+cos(a)*14,ey=y-9-sin(a)*9;poly(PAPIER,[[x,y-6],[ex,ey],[x+cos(a)*16,ey+11],[x,y+4]]);}
      ligne(x,y-6,x,y+4,BOISC.o);ligne(x+4,y+4,x+5,y+11,ROUGE.b,1.6);
    }
    /* la flasque qu'il tient : un ballon de savoir bleu */
    var fioleVue=null;
    function gant(m,s){volume(style.gants,function(){mEllipse(m[0],m[1],3.4*s,3.2*s);mCapsule(m[0],m[1],m[0]+2.4,m[1]-3,1.4,1.2);});}
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      fioleVue=[cx,cy,r,angle,clapot,niveau,t];
      var ux=sin(angle),uy=-cos(angle),i;
      volume(T('#2a4468','#6c94bc','#9cc0dc','#e4f4ff'),function(){mEllipse(cx,cy,r+0.2,r+0.2);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(x,y){var a=x-cx,b=y-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return y>s+0.6?(a+b>r*0.5?EXPF:emi('#4cb8f0')):y>s-0.5?EXPB:0;});
      for(i=0;i<3;i++){var u=(t*per(1.2)+i/3)%1,y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)etoile(cx-2+i*2+sin(u*9+i),y,u>0.5?1:0,EXPB);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'eureka',d:5.4,x:120,y:178,face:0},
      {aller:[[146,160],[140,136]]},
      {geste:'craie',d:7,x:140,y:136,face:-1.0},
      {aller:[[156,156],[176,147]]},
      {geste:'globe',d:5.4,x:176,y:147,face:0.8},
      {aller:[[166,170],[134,174]]},
      {geste:'toque',d:5.6,x:134,y:175,face:0},
      {aller:[[118,156]]},
      {geste:'livre',d:6,x:116,y:152,face:-0.85},
      {aller:[[92,176],[120,178]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      /* il caresse sa barbe, réfléchit… et trouve */
      eureka:[[0.3,{}],[1.0,{mg:[-4,31,13],fg:'poing',yeux:'mi',bouche:'plat',froncer:0.8,regard:[0.6,-0.9],roulis:0.16}],[1.4,{mg:[-4,28,13],fg:'poing',yeux:'mi',froncer:0.8,bouche:'plat',regard:[0.6,-0.9],roulis:0.16}],
        [1.8,{mg:[-4,31,13],fg:'poing',yeux:'clos',froncer:1,bouche:'plat',roulis:0.2,bas:1.6}],[2.2,{mg:[-4,28,13],fg:'poing',yeux:'clos',froncer:1,bouche:'plat',roulis:-0.1,bas:2.4}],
        [2.45,{mg:[-18,48,6],fg:'index',yeux:'grand',bouche:'o',froncer:-0.4,sourcil:2,bas:0,saut:9,etir:1.14,ty:1.5},'v'],[2.95,{mg:[-18,48,6],fg:'index',yeux:'grand',bouche:'rire',sourcil:2,saut:0,bas:2.6,etir:0.93},'v'],
        [3.5,{mg:[-19,47,6],fg:'index',md:[18,40,8],yeux:'joie',bouche:'rire',bas:0,etir:1,saut:4,sourcil:1},'r'],[4.1,{mg:[-19,44,6],fg:'index',md:[18,40,8],yeux:'joie',bouche:'rire',saut:0,bas:1.4}],[4.5,{mg:[-18,46,6],fg:'index',md:[18,40,8],yeux:'joie',bouche:'rire',saut:2,bas:0},'v'],[5.4,REPOS]],
      /* il efface le tableau puis le récrit */
      craie:[[0.4,{}],[0.8,{mg:[-18,34,8],fg:'poing',wG:1,regard:[-1,-0.2],bouche:'sourire'},'r'],[1.9,{fg:'poing',wG:1,bas:1.4,regard:[-1,0],froncer:0.4,bouche:'plat'}],[2.2,{fg:'poing',wG:1,bas:0,regard:[-1,-0.2],bouche:'langue',froncer:0.7,yeux:'ouvert'}],
        [3.6,{fg:'poing',wG:1,bouche:'langue',froncer:0.7,regard:[-1,0],etir:1.03}],[5.0,{fg:'poing',wG:1,bouche:'langue',froncer:0.7,regard:[-1,0.2]}],[5.5,{wG:0,mg:[-16,26,6],fg:'ouverte',yeux:'ouvert',bouche:'dents',froncer:0,dface:0.9,sourcil:1},'r'],
        [6.2,{dface:1,md:[15,34,9],mg:[-16,30,6],yeux:'joie',bouche:'rire',roulis:0.14}],[7,REPOS]],
      /* un tour du monde du bout du doigt */
      globe:[[0.3,{}],[0.9,{mg:[-12,24,12],fg:'index',wG:1,regard:[1,0.6],bouche:'sourire',penche:1.6,bas:1,sourcil:0.6}],[1.3,{fg:'ouverte',wG:1,penche:2.2,froncer:0.6,bouche:'plat'}],[1.55,{wG:0,mg:[-22,30,8],fg:'ouverte',penche:0,bas:0,yeux:'joie',bouche:'rire'},'v'],
        [2.4,{mg:[-20,28,8],regard:[1,0.6],yeux:'grand',bouche:'o',sourcil:1.4,roulis:0.14}],[3.0,{mg:[-12,24,12],fg:'index',regard:[1,0.5],yeux:'mi',bouche:'langue',penche:1.6}],[3.4,{wG:1,fg:'index',penche:2.4,bas:1.2,yeux:'clos',bouche:'dents'},'v'],
        [4.3,{wG:1,fg:'index',penche:2,yeux:'joie',bouche:'rire',sourcil:1,md:[16,32,8]},'r'],[5.4,REPOS]],
      /* la toque lancée en l'air, rattrapée sur la tête */
      toque:[[0.3,{}],[0.8,{mg:[-10,50,4],fg:'poing',yeux:'ouvert',bouche:'dents',bas:2.6,etir:0.95,regard:[0,-1],sourcil:1}],[1.15,{mg:[-12,22,6],fg:'poing',bas:4,etir:0.9,bouche:'dents'},'v'],
        [1.45,{mg:[-19,48,2],md:[18,44,4],fg:'ouverte',saut:8,etir:1.12,bas:0,yeux:'grand',bouche:'rire',regard:[0,-1],ty:2},'v'],[2.1,{mg:[-20,30,6],md:[19,30,6],saut:0,bas:1.6,etir:0.97,yeux:'grand',bouche:'o',regard:[0,-1],ty:2.4,sourcil:1.8}],
        [2.8,{mg:[-18,32,8],md:[17,30,8],bas:0,etir:1,tx:3,roulis:0.14,yeux:'grand',bouche:'o',regard:[1,-1],ty:2,sourcil:1.6}],[3.4,{mg:[-18,32,8],md:[17,30,8],tx:-2,roulis:-0.12,yeux:'grand',bouche:'o',regard:[-0.8,-1],ty:2,sourcil:1.6}],
        [3.75,{tx:0,roulis:0,bas:3.4,etir:0.9,yeux:'clos',bouche:'dents',ty:-1},'v'],[4.2,{bas:0,etir:1.05,yeux:'joie',bouche:'rire',mg:[-20,38,6],fg:'poing',md:[18,38,6],saut:3},'r'],[4.7,{yeux:'joie',bouche:'rire',mg:[-18,34,6],fg:'poing',saut:0}],[5.6,REPOS]],
      /* il feuillette le grand livre, le savoir s'envole */
      livre:[[0.3,{}],[0.9,{mg:[-10,20,13],fg:'index',wG:1,penche:2,bas:1,regard:[-1,1],bouche:'sourire',roulis:-0.08}],[1.5,{wG:1,fg:'index',penche:2.4,regard:[-0.4,1],yeux:'mi',bouche:'plat',froncer:0.6}],
        [2.6,{wG:1,fg:'index',penche:2.4,regard:[-1,1],yeux:'mi',bouche:'o',froncer:0.6,roulis:0.08}],[3.2,{wG:0,mg:[-14,28,10],fg:'ouverte',penche:0,bas:0,yeux:'grand',bouche:'o',sourcil:2,regard:[-0.6,-0.6],ty:1},'v'],
        [4.0,{mg:[-18,40,8],md:[16,36,8],yeux:'grand',bouche:'rire',sourcil:1.6,regard:[0,-1],ty:1.8,etir:1.05},'r'],[4.8,{mg:[-18,40,8],md:[16,36,8],yeux:'joie',bouche:'rire',roulis:0.14,etir:1.03}],[6,REPOS]]
    };

    function animer(t,Dur,q){
      D=Dur;var i,f=sin(t*PI2*per(1.1)),f2=sin(t*PI2*per(0.47));
      tache(108,14,34+f+f2*0.6,13+f*0.6,rgb('#ffc060'),0.24,5);
      [90,101,116,126].forEach(function(x,n){var v=floor(t*per(0.5)*4+n*1.7)%4,dx=[0,0.7,0,-0.7][v],h=[5,4,6,4][v];poly({o:emi('#ffa828'),d:emi('#ffa828'),b:emi('#ffb838'),l:emi('#ffb838')},[[x-2,10],[x+dx,10-h],[x+2,10],[x,11]]);point(x,9,emi('#fff4b0'));});
      /* poussières dorées et étincelles de savoir */
      for(i=0;i<12;i++){var u=(t*per(10)+alea(i))%1,x2=30+alea(i+20)*180+sin(u*PI2*2+i)*4,y2=30+u*130;if(sin(u*PI)>0.4)melange(round((x2+.5)*G.z),round((y2+.5)*G.z),rgb(i%4?'#ffe8b0':'#a0e8ff'),0.7*sin(u*PI));}
    }
    function phaseCraie(u){
      if(u<0.8)return [0,1];
      if(u<1.9)return [clamp((u-0.8)/1.05,0,1),0];
      return [1,clamp((u-2.1)/3,0,1)];
    }
    function objets(t,Dur,q){
      D=Dur;var nom=q.nom,u=q.u;
      var pc=nom==='craie'?phaseCraie(u):[0,1];
      var tour=0;if(nom==='globe'){if(u>1.4&&u<3.0){var w=clamp((u-1.4)/1.6,0,1);tour=(1-pow2(1-w))*PI2*2;}else if(u>3.4&&u<5.4){var w2=clamp((u-3.4)/2,0,1);tour=(1-pow2(1-w2))*PI2;}}
      var page=0;if(nom==='livre'&&u>1.1&&u<3.2){page=((u-1.1)*1.45)%1;if(u>3.0)page=0;}
      return [
        /* le tableau est au fond : toujours derrière lui */
        {y:SOL,x:TAB.x+35,peindre:function(){tableau(pc[0],pc[1]);}},
        {y:SOL,x:HORL.x,peindre:function(){horloge(t,nom==='toque'&&u>1?0.5:0);}},
        {y:SOL,x:CHOUETTE.x,peindre:function(){chouette(t,(nom==='eureka'&&u>2.45&&u<4)||(nom==='toque'&&u>1.4&&u<2.8),nom==='globe'||nom==='toque'?2:nom==='craie'&&u>2?1:0);}},
        {y:144,x:GLOBE.x,peindre:function(){globe(tour);}},
        {y:139,x:PUPITRE.x,peindre:function(){pupitre(page);}}
      ];
    }
    function cibles(P,q){
      var nom=q.nom,u=q.u,x=TAB.x,y=TAB.y,w=TAB.w;
      if(nom==='craie'){
        if(u<1.9){var e=clamp((u-0.8)/1.05,0,1);P.cibleG=[x+w-4-e*14,y+32+sin(u*13)*11];}
        else{var v=clamp((u-2.1)/3,0,1);P.cibleG=[x+w-14+sin(v*31)*4,y+30+v*14+sin(u*17)*3];}
      }
      if(nom==='globe'){P.cibleG=[GLOBE.x-13,GLOBE.y-4+(u>1.2&&u<1.5?(u-1.2)*20:0)];}
      if(nom==='livre'){var p=((u-1.1)*1.45)%1;P.cibleG=[PUPITRE.x+9-(u>1.1&&u<3?p*14:0),PUPITRE.y-8-(u>1.1&&u<3?sin(p*PI)*7:0)];}
    }
    /* la toque : le bonnet, le plateau carré et le gland qui se balance */
    function toque(x,y,s,th,bal,vrille){
      var k=max(0.25,abs(cos(vrille))),w=15.5*s,h=5.4*s*(vrille?k*1.6:1);
      if(!vrille)volume(NOIRM,function(){mPoly([[x-9*s,y+1],[x+9*s,y+1],[x+8.4*s,y+6*s],[x-8.4*s,y+6*s]]);});
      var dx=sin(th)*3,c=cos(vrille),sn=sin(vrille);
      function P(a,b){return [x+a*c-b*sn,y+a*sn+b*c];}
      var pts=[P(-w,0),P(dx,-h),P(w,0),P(-dx,h)];
      poly(NOIRM,pts);ligne(pts[0][0]+1,pts[0][1]-.5,pts[1][0],pts[1][1]+1,NOIRM.l);
      disque(x,y-1,1.8,1.2,OR.l);
      var e=P(w*0.72,h*0.2),bx=e[0]+bal,by=e[1]+8*s;ligne(x,y-1,e[0],e[1],OR.b);ligne(e[0],e[1],bx,by,OR.b);
      poly(OR,[[bx-1,by-1],[bx+2,by-1],[bx+3,by+4*s],[bx-2,by+4*s]]);
    }
    var tete=[120,110,1];
    function parDessus(P,q){
      if(!P.tete)return;
      var s=P.s,th=P.th,ct=cos(th),st=sin(th),R=style.carrure.tete*s,hx=P.tete[0],hy=P.tete[1],rx=R*1.02,ry=R*0.94,mains=P.mains||[],incline=P.roulis;
      tete=[hx,hy,s];
      function sphere(a,e,g){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*g-incline*sin(e)*ry*0.6,y:hy-sin(e)*ry*g+incline*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}
      /* la barbe blanche et la moustache, sous la bouche qui reste visible */
      if(ct>-0.35){
        var b=sphere(0,-0.62,0.97),lk=clamp(b.z*1.1,0.3,1),ouverte=P.bouche==='rire'||P.bouche==='dents'||P.bouche==='o'||P.bouche==='langue';
        var cx=hx+(b.x-hx)*0.7,cy=hy+ry*0.66,bx=rx*(0.6+0.26*max(0,ct)),by=ry*0.78;
        var creux=ouverte?4.6:2.6;
        volume(POIL,function(){
          mPoly([[cx-bx,hy+ry*0.18],[b.x-6.6*lk,b.y],[b.x-4.6*lk,b.y+creux],[b.x+4.6*lk,b.y+creux],[b.x+6.6*lk,b.y],[cx+bx,hy+ry*0.18],[cx+bx*0.98,cy+by*0.3],[cx+bx*0.62,cy+by*0.86],[cx+bx*0.24,cy+by+3],[cx-bx*0.24,cy+by+3],[cx-bx*0.62,cy+by*0.86],[cx-bx*0.98,cy+by*0.3]]);
        });
        [[-0.45,0.5],[0.1,0.75],[0.5,0.35],[-0.15,0.95]].forEach(function(q){var x=cx+q[0]*bx,y=cy+q[1]*by;ligne(x,y,x+1,y+2.6,POIL.d);});
        var mo=sphere(0,-0.4,1.04);if(mo.z>0.25)volume(POIL,function(){[-1,1].forEach(function(g){mCapsule(mo.x,mo.y,mo.x+g*6.4*mo.z*s,mo.y+2.4,1.7*s,0.8);});});
        /* les mains (et la fiole) repassent devant la barbe */
        for(var k=0;k<2;k++){var m=mains[k];if(!m||m[1]<hy+ry*0.1||m[1]>cy+by+12*s||abs(m[0]-cx)>bx+9*s)continue;if(k===1&&P.fiole&&fioleVue)fiole.apply(null,fioleVue);gant(m,s);}
        (P.sourcils||[]).forEach(function(c){ligne(c[0],c[1],c[2],c[3],POIL.l);ligne(c[0],c[1]-1,c[2],c[3]-1,POIL.b);});
      }
      /* la toque sur la tête, sauf quand elle vole */
      var vole=q.nom==='toque'&&q.u>1.25&&q.u<3.75;
      if(!vole)toque(hx-incline*6,hy-ry-1.6*s,s,th,sin((q.u||0)*5)*1.4*(q.nom?1:0)+(P.marche?sin(P.saut*1.6)*2:0),incline*0.5);
    }
    function lettre(x,y,n,c){
      var G_=[['111','101','111','101','101'],['110','101','110','101','110'],['111','100','100','100','111'],['010','111','010','000','000'],['111','010','010','010','010'],['101','101','010','101','101']][n%6];
      G_.forEach(function(l,j){for(var i=0;i<3;i++)if(l[i]==='1')point(x+i,y+j,c);});
    }
    function effets(P,q,t,bouche,O){
      var nom=q.nom,u=q.u,i,v;
      if(nom==='eureka'&&u>2.45&&u<4.6){
        var x=P.tete[0],y=P.tete[1]-30+(u<2.7?(2.7-u)*30:0);
        tache(x,y,22,20,rgb('#ffe070'),0.55,4);disque(x,y,5.6,5.6,emi('#ffe870'));disque(x-1.6,y-1.6,2,2,emi('#fffce0'));rect(x-2,y+5,5,4,FER.l);rect(x-2,y+7,5,1,FER.d);
        for(i=0;i<8;i++){var an=i*PI/4+PI/8,r=9+(floor(u*8)%2)*2;ligne(x+cos(an)*r,y+sin(an)*r,x+cos(an)*(r+4),y+sin(an)*(r+4),ORC);}
      }
      if(nom==='eureka'&&u>2.7&&u<5.2)for(i=0;i<7;i++){v=((u-2.7)*0.6+i*0.137)%1;var x2=q.x+(i-3)*13+sin(v*7+i)*3,y2=q.y-10-v*84;if(v<0.85&&u-2.7>v*0.8){var c=i%2?EXPB:ORC;rect(x2-2,y2,5,1,c);rect(x2,y2-2,1,5,c);}}
      if(nom==='craie'&&u>0.85&&u<1.9)for(i=0;i<9;i++){v=(u*2.3+i/9)%1;point(P.mains[0][0]+(alea(i)-0.5)*12,P.mains[0][1]+v*16,CRAIE);}
      if(nom==='craie'&&u>2.1&&u<5.1&&P.mains){var m=P.mains[0];ligne(m[0]-2,m[1],bout[0]<m[0]?m[0]-6:m[0]+6,m[1]-2,emi('#ffffff'),1.6);point(m[0]-6+sin(u*23),m[1]+1+(u*40%5),CRAIE);}
      if(nom==='craie'&&u>5.3&&u<6.6){v=(u-5.3)/1.3;[[TAB.x+6,TAB.y+4],[TAB.x+62,TAB.y+12],[TAB.x+30,TAB.y+46]].forEach(function(p,k){var w=(v*2+k*0.3)%1;etoile(p[0],p[1],w<0.3||w>0.8?1:3,ORC);});}
      if(nom==='globe'&&u>1.5&&u<3){for(i=0;i<3;i++){var a0=u*9+i*2.1;point(GLOBE.x+cos(a0)*19,GLOBE.y+sin(a0)*6,REFLET);point(GLOBE.x+cos(a0-0.2)*19,GLOBE.y+sin(a0-0.2)*6,EXPB);}}
      if(nom==='globe'&&u>4.2&&u<5.3){v=(u-4.2)/1.1;etoile(GLOBE.x-4,GLOBE.y-6,1+floor(sin(v*PI)*3),emi('#ff6a7a'));}
      if(nom==='livre'&&u>1.6&&u<5.4){
        tache(PUPITRE.x,PUPITRE.y-10,30,22,rgb('#80d8ff'),0.34*clamp((u-1.6)/0.6,0,1)*clamp((5.4-u)/0.8,0,1),4);
        for(i=0;i<14;i++){v=(u-1.6)*0.62-i*0.13;if(v<0||v>1)continue;var lx=PUPITRE.x+sin(v*5+i*1.9)*(6+v*22),ly=PUPITRE.y-8-v*78;lettre(lx,ly,i,i%3===0?ORC:i%3===1?EXPB:emi('#ffffff'));}
      }
      if(nom==='toque'&&u>1.25&&u<3.75){
        v=(u-1.25)/2.5;var s=tete[2],hx=q.x+sin(v*PI2)*7,dep=q.y-72*s,hy=dep-sin(v*PI)*56;
        hy=mix(hy,P.tete[1]-style.carrure.tete*s*0.94-1.6*s,clamp((v-0.8)/0.2,0,1));hx=mix(hx,P.tete[0],clamp((v-0.8)/0.2,0,1));
        toque(hx,max(10,hy),s,0,sin(u*14)*5,v*PI2*3);
        if(v>0.3&&v<0.65){etoile(hx-22,hy+6,2,ORC);etoile(hx+21,hy-3,1,EXPB);}
      }
      if(nom==='toque'&&u>3.75&&u<4.8){v=(u-3.75)/1.05;var C=['#ffd84a','#8ee0ff','#ff7a8a','#90e890'];for(i=0;i<30;i++){var cx=P.tete[0]+(alea(i)-0.5)*80*v,cy=P.tete[1]-14-sin(min(1,v*1.6)*PI/2)*(6+alea(i+3)*24)+v*v*66*(0.4+alea(i+7)*0.6);rect(cx,cy,1+(floor(t*9+i)%2),1,emi(C[i%4]));}}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.14],fond:[138,182],vitesse:40,foulee:12,lumPerso:lumPerso,lumObjet:lum,lampeX:110,lisere:[34,24,10],ombre:rgb('#140808'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:3.0};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.experience=experience_;
})();
