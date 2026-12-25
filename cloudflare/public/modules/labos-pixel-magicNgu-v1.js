/* SOREAL IDLE — labos en pixel art, réglages du Labo des NGU de magie : une grande savante mince au chapeau tordu, dans sa tour aux grimoires.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). Ce qui manque au pantin (chapeau, joues, sourcils) est dessiné ici. */
(function(){
  'use strict';
  function magicNgu_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    function pow2(v){return v*v;}
    var PEAU=T('#3c1a18','#74402e','#965a3e','#b47652'),LAV=T('#5a4a8a','#9c8ccc','#c4b6ee','#ece4ff'),ROBE=T('#24104a','#46248a','#6236ae','#8456d0'),
        BOIS=T('#1c0e1c','#36202e','#503040','#6e4450'),BOISC=T('#2a1420','#502c36','#6e4044','#8e5a52'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),
        PIERRE=T('#181430','#343060','#48447c','#62609a'),VERRE_=T('#3a4a68','#7c94b4','#a6c0d6','#e0eef8'),FER=T('#100e1c','#242038','#383454','#565278'),
        CUIRR=T('#2e0a1e','#5a1436','#7e2450','#a84470'),CUIRB=T('#0a1a30','#143458','#1e4e7a','#34709e'),CUIRV=T('#06201c','#0e3c34','#185a4c','#2c7e68'),PAGE=T('#4a3848','#b0a090','#d6c8b0','#f4ead2');
    var BLANC=rgb('#f4f0f6'),K=rgb('#1c0c1c'),ORC=emi('#ffd84a'),MAUVE=emi('#b070ff'),MAUVEC=emi('#e8ccff'),MAUVEF=emi('#7030c8'),CYAN=emi('#70e8ff'),REFLET=emi('#f4f0ff');

    var style={peau:PEAU,cheveux:LAV,blouse:ROBE,chemise:T('#062a30','#0e4a52','#16666c','#2a8a8a'),noeud:OR,pantalon:T('#120a26','#22164a','#30206a','#483494'),
      souliers:T('#3a0c2c','#66164a','#8c2464','#b44486'),gants:T('#3c0a30','#741858','#9a2674','#c24a96'),monture:OR,stylo:CUIRR,nez:T('#44201c','#885038','#a4664a','#c4845e'),
      carrure:{largeur:0.84,hauteur:1.08,tete:11.8,jambes:19,blouse:12},verre:[3.8,3.7],frange:0.72,
      touffes:[[1.6,0.5,7],[-1.6,0.5,7],[2.0,0.15,8],[-2.0,0.15,8],[2.5,-0.2,8],[-2.5,-0.2,8],[3.14,-0.35,8],[2.6,0.45,7],[-2.6,0.45,7],[1.75,-0.3,7],[-1.75,-0.3,7],[2.2,-0.6,7],[-2.2,-0.6,7],[2.85,-0.7,7],[-2.85,-0.7,7]]};

    var BOULE={x:42,y:106},LUTRIN={x:98,y:112},CHAUDRON={x:204,y:128},SOL=116;
    var lum=G.lumiere([0.42,0.40,0.66],[
      {x:120,y:44,rx:92,ry:80,c:[0.30,0.34,0.60]},
      {x:114,y:164,rx:104,ry:46,c:[0.46,0.32,0.52]},
      {x:28,y:56,rx:46,ry:52,c:[0.66,0.40,0.14]},
      {x:214,y:58,rx:44,ry:52,c:[0.58,0.34,0.14]},
      {x:42,y:112,rx:46,ry:40,c:[0.22,0.10,0.42]},
      {x:204,y:132,rx:50,ry:42,c:[0.28,0.08,0.40]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.85+0.22,0.88,1.1),clamp(l[1]*0.85+0.2,0.8,1.02),clamp(l[2]*0.8+0.2,0.9,1.12)];}

    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function ombreMur(x,y,w,h){var dx=clamp((x+w/2-120)/24,-4,4),i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+dx,y+j+4,rgb('#0c0820'),.36);}

    /* ---------- la tour : moellons arrondis, sol en dalles et cercle de runes ---------- */
    function salle(){
      var TONS=[rgb('#4c4878'),rgb('#565286'),rgb('#44406c')],JOINT=rgb('#2c2850'),ECLAT=rgb('#6c68a0');
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y>SOL+cote*1.35)return 0;
        var courbe=cote?0:pow2((x-120)/98)*5,v=y+courbe-cote*(y-60)*0.012,r=floor(v/11),dv=v-r*11,u=(cote?x*2.6:x)+(r%2)*13,i=floor(u/26),du=u-i*26;
        if(dv<1.3||du<1.2)return JOINT;
        if(dv<2.6&&du>3&&du<22&&alea(i*13+r*7)>.4)return ECLAT;
        if(alea(floor(x*1.2)+floor(y*1.3)*197)>.985)return JOINT;
        return TONS[floor(alea(i*31+r*17)*3)];});
      ligne(21,0,21,SOL,JOINT,1.5);ligne(218,0,218,SOL,JOINT,1.5);
      var DALLES=[rgb('#4a3c5c'),rgb('#544466'),rgb('#423452')],FENTE=rgb('#241a36');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var d=y-SOL,r=floor(sqrt(d*9)/3.4),haut=pow2((r+1)*3.4)/9,u=(x-120)/(d+60)*5.6+(r%2)*0.5+20,i=floor(u),du=(u-i)*(d+60)/5.6;
        if(haut-d<1.2||du<1.2)return FENTE;
        if(du<2.4)return rgb('#66567a');
        if(alea(floor(x*0.7)+floor(y*2)*89)>.95)return FENTE;
        return DALLES[floor(alea(i*19+r*5)*3)];});
      /* le grand cercle gravé */
      function ell(rx,ry,c){anneau(116,164,rx,ry,1.2,function(){return c;});}
      ell(72,24,rgb('#8a5ec0'));ell(66,21.5,rgb('#8a5ec0'));ell(36,11.6,rgb('#7a52aa'));
      for(var k=0;k<6;k++){var a=k*PI/3+0.26,b=a+PI2/3;ligne(116+cos(a)*66,164+sin(a)*21.5,116+cos(b)*66,164+sin(b)*21.5,rgb('#6c4898'));}
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#0c0618'),.45*(1-(y-SOL)/9));
    }
    function etagereLivres(x,y,w,graine){
      var T_=[CUIRR,CUIRB,CUIRV,OR,CUIRR,CUIRB],i=0,a=x+1;
      while(a<x+w-4){var h=8+floor(alea(graine+i)*6),l=2+floor(alea(graine+i*3)*3),t=T_[floor(alea(graine+i*7)*6)];
        if(alea(graine+i*11)>.86&&a<x+w-10){poly(t,[[a,y-1],[a+4,y-h],[a+6,y-h+1],[a+3,y-1]]);a+=7;}
        else{bloc(t,a,y-h,l+1,h);rect(a,y-h+2,l,1,OR.d);a+=l+1;}i++;}
      bloc(BOISC,x,y,w,4);
    }
    function bibliotheque(){
      ombreMur(52,26,38,86);
      bloc(BOIS,52,26,38,92);poly(BOIS,[[50,27],[71,15],[92,27]]);rond(OR,71,21,2.4,2.4);
      rect(55,30,32,84,rgb('#1a1028'));
      [46,66,86,106].forEach(function(y,n){etagereLivres(55,y,32,n*23+5);});
      bloc(BOISC,50,114,42,5);
    }
    function vitrail(){
      volume(PIERRE,function(){mEllipse(128,34,23,21);mPoly([[105,34],[151,34],[151,74],[105,74]]);});
      bloc(BOISC,102,73,53,5);
    }
    function meubles(){
      bibliotheque();vitrail();
      /* étagère aux cristaux et bougies */
      ombreMur(160,54,40,6);etagereLivres(160,58,26,91);bloc(BOISC,158,58,46,4);
      [[190,7],[195,11],[200,6]].forEach(function(q,n){poly(n%2?T('#1c2a5a','#3a60b0','#60a0e8','#c0e8ff'):T('#3c1466','#7030b8','#a060e8','#e0c0ff'),[[q[0]-2,58],[q[0]-3,58-q[1]],[q[0],55-q[1]],[q[0]+2,58-q[1]],[q[0]+2,58]]);});
      /* fioles et crâne de dragon en bas de l'étagère */
      ombreMur(160,84,44,5);bloc(BOISC,158,86,46,4);
      [[164,MAUVEF],[174,emi('#1e9a80')],[198,emi('#a83070')]].forEach(function(q){disque(q[0],81,5,5,VERRE_.o);disque(q[0],81,4,4,VERRE_.b);disque(q[0],82,3.6,2.8,q[1]);rect(q[0]-1.5,73,3,5,VERRE_.o);rect(q[0]-.5,74,1,4,VERRE_.l);rect(q[0]-2,72,5,2,BOISC.l);point(q[0]-2,79,REFLET);});
      volume(PAGE,function(){mEllipse(186,80,6,5);mPoly([[186,79],[193,83],[192,86],[183,86]]);});rect(183,79,2,2,K);rect(188,80,1.6,1.6,K);poly(PAGE,[[182,77],[179,70],[185,75]]);poly(PAGE,[[189,76],[194,71],[191,79]]);
      /* cartes du ciel */
      function parchemin(x,y,w,h){ombreMur(x,y,w,h);bloc(PAGE,x,y+2,w,h-4);bloc(BOISC,x-2,y,w+4,3);bloc(BOISC,x-2,y+h-3,w+4,3);}
      parchemin(27,26,19,30);anneau(36,41,6,6,1,function(){return ROBE.d;});anneau(36,41,3,8,1,function(){return ROBE.l;});[[36,35],[41,44],[32,45],[36,41]].forEach(function(p){rect(p[0],p[1],2,2,CUIRR.b);});
      /* chaînes de la suspension aux bougies (dessinées, leurs flammes après la lumière) */
      /* tabouret et pile de livres sous le vitrail */
      ombreMur(132,96,20,26);
      [[134,116,20,6,CUIRB],[136,110,17,6,CUIRR],[133,105,19,5,CUIRV],[138,100,13,5,OR]].forEach(function(q){bloc(q[4],q[0],q[1],q[2],q[3]);rect(q[0]+2,q[1]+1,q[2]-4,q[3]-3,PAGE.d);bloc(q[4],q[0],q[1],4,q[3]);});
      /* balai dans l'angle */
      ligne(224,58,230,128,BOISC.b,2.2);poly(T('#3a2008','#8a5a18','#b88428','#e0b050'),[[226,122],[233,122],[238,143],[222,145]]);[226,229,232,235].forEach(function(x,n){ligne(229,126,x-2+n,143,OR.o);});ligne(226,126,234,126,CUIRR.b,2);
      /* les appliques */
      [[24,62],[213,44]].forEach(function(q){bloc(OR,q[0]-7,q[1]+4,15,3);poly(FER,[[q[0]-2,q[1]+7],[q[0]+2,q[1]+7],[q[0],q[1]+15]]);[-5,0,5].forEach(function(d){bloc(PAGE,q[0]+d-1,q[1]-5+abs(d)*.4,3,10-abs(d)*.4);});});
    }
    function lueurs(){
      /* vitrail : lune et ciel en losanges de verre */
      var VITRE=[emi('#1a2260'),emi('#28327c'),emi('#3a2c80'),emi('#1e4474')];
      remplir(110,18,146,72,function(x,y,X,Y){var a=(x-128)/18,b=(y-34)/16;if(y<34&&a*a+b*b>1)return 0;if(y>70)return 0;
        var u=floor((x+y)/8),v=floor((x-y+200)/8),mu=((x+y)%8+8)%8,mv=((x-y+200)%8+8)%8;if(mu<1||mv<1)return emi('#120c24');return VITRE[floor(alea(u*7+v*13)*4)];});
      disque(132,34,10,10,emi('#f0e8c0'));disque(127,31,8.6,8.6,emi('#28327c'));point(136,37,emi('#c8bc90'));point(133,41,emi('#c8bc90'));
      etoile(117,50,2,emi('#a8b8ff'));etoile(139,58,1,emi('#a8b8ff'));point(120,26,REFLET);point(118,63,REFLET);
      rect(127,18,2,55,BOIS.d);rect(110,54,36,2,BOIS.d);
      /* clair de lune sur les dalles */
      remplir(128,122,182,146,function(x,y,X,Y){var j=y-122,i=x-148+j*0.8;if(i<0||i>30||(i>13&&i<16)||(j>10&&j<12))return 0;melange(X,Y,rgb('#9ac0ff'),0.13*min(1,min(i,30-i)/3,min(j,24-j)/3));return 0;});
      [[24,62],[213,44]].forEach(function(q){[-5,0,5].forEach(function(d){point(q[0]+d,q[1]-6+abs(d)*.4,ORC);});});
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#181030'));salle();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : grimoires, bougies coulantes, amas de cristaux, encrier ---------- */
    function livreCouche(t,x,y,w,h){bloc(t,x,y,w,h);bloc(PAGE,x+3,y+2,w-4,h-4);ligne(x+4,y+h-4,x+w-3,y+h-4,PAGE.d);bloc(t,x,y,5,h);ligne(x+1,y+1,x+w-2,y+1,t.l);rect(x+1,y+h/2-1,3,2,OR.l);rect(x+w-3,y,3,h,t.d);}
    function cristal(t,x,y,l,h,pen){poly(t,[[x-l,y],[x-l+pen*.8,y-h+l],[x+pen,y-h],[x+l+pen*.8,y-h+l],[x+l,y]]);ligne(x,y-2,x+pen*.8,y-h+l+1,t.l);ligne(x+pen*.8,y-h+l+1,x+pen,y-h+1,t.l);}
    function bougie(x,y,h){bloc(PAGE,x-3,y-h,7,h);volume(PAGE,function(){mEllipse(x-3,y-h+3,1.6,3);mEllipse(x+3,y-h+5,1.6,4.6);mEllipse(x,y-h,3.6,1.8);});rect(x,y-h-3,1,3,K);}
    function peindrePremier(f){
      G.viser(f);
      /* à gauche : pile de grimoires, bougies et fiole couchée */
      livreCouche(CUIRB,-4,190,52,12);livreCouche(CUIRR,0,179,44,11);livreCouche(CUIRV,-3,170,37,9);
      bougie(11,171,17);bougie(22,171,10);
      rond(VERRE_,40,174,6,5);disque(40,175,4.6,3.6,emi('#8a38d0'));rect(38,164,4,6,VERRE_.d);rect(37,162,6,3,BOISC.b);point(37,172,REFLET);point(37,173,REFLET);
      /* plume dans l'encrier */
      poly(FER,[[47,194],[49,188],[56,188],[58,194],[59,202],[46,202]]);bloc(OR,49,186,8,3);
      poly(T('#1a3050','#2c5c8c','#4a8cc0','#a0d4f0'),[[52,186],[56,172],[63,161],[68,158],[65,168],[58,178],[54,186]]);ligne(52,187,66,160,BLANC);
      rond(OR,30,201,4,2.6);rond(OR,62,203,4,2.4);
      /* à droite : amas de cristaux, parchemins roulés, sablier */
      var C1=T('#2a0c50','#5a22a0','#8a48d8','#dcb4ff'),C2=T('#0c2250','#1e4c98','#3a80d0','#b0e4ff'),C3=T('#400c46','#8a1e86','#c244b4','#ffc0f0');
      poly(PIERRE,[[196,196],[204,186],[226,182],[244,188],[244,205],[198,205]]);
      cristal(C1,222,190,6,38,-3);cristal(C2,212,192,5,24,-7);cristal(C3,233,192,5,27,4);cristal(C2,238,200,4,19,6);cristal(C1,206,197,4,13,-5);cristal(C3,220,199,3,12,1);
      poly(PIERRE,[[198,198],[210,193],[224,197],[240,194],[244,205],[196,205]]);ligne(199,197,209,194,PIERRE.l);
      volume(PAGE,function(){mCapsule(172,198,196,194,4,4);});disque(172,198,3,3.6,PAGE.d);disque(172,198,1.2,1.6,PAGE.o);ligne(183,192,185,200,CUIRR.b,2.4);
      /* sablier */
      bloc(BOISC,184,176,14,3);bloc(BOISC,184,192,14,3);rect(185,179,1,13,BOIS.l);rect(196,179,1,13,BOIS.l);
      poly(VERRE_,[[187,179],[195,179],[192,185],[195,192],[187,192],[190,185]]);poly(OR,[[188,191],[194,191],[191,188]]);rect(190,180,3,3,OR.b);point(191,186,OR.l);
    }

    /* ---------- les objets vivants ---------- */
    function boule(t,D,feu){
      var x=BOULE.x,y=BOULE.y,i;
      volume(BOIS,function(){mCapsule(x,y+14,x,y+28,3,3);mEllipse(x,y+29,11,3);});
      volume(BOISC,function(){mEllipse(x,y+13,13,3.6);});
      poly(OR,[[x-8,y+11],[x+8,y+11],[x+5,y+5],[x-5,y+5]]);
      disque(x,y-3,11.6,11.6,emi('#3c2478'));disque(x,y-3,10.6,10.6,emi('#5630a8'));
      remplir(x-10,y-13,x+10,y+7,function(px,py,X,Y){var a=px-x,b=py-y+3,d=sqrt(a*a+b*b);if(d>9.6)return 0;var v=sin(d*0.8-M.atan2(b,a)*2+t*PI2*round(D/(feu>0.1?0.9:3))/D);return v+bayer(X,Y)*0.8>1.05-feu*0.4?(d<5?MAUVEC:MAUVE):0;});
      if(feu>0.55){disque(x,y-3,5,5,emi('#e8ecc8'));disque(x-2,y-4.4,4,4,MAUVEF);}
      for(i=0;i<3;i++){var u=(t*round(D/4)/D+i/3)%1;point(x+cos(u*PI2)*7,y-3+sin(u*PI2)*4,u<.5?REFLET:MAUVEC);}
      rect(x-7,y-9,2,3,REFLET);point(x-4,y-11,REFLET);
    }
    function lutrin(t,D,page){
      var x=LUTRIN.x,y=LUTRIN.y;
      volume(BOIS,function(){mCapsule(x,y+5,x,y+24,2.4,2.4);mCapsule(x,y+22,x-8,y+27,2,1.4);mCapsule(x,y+22,x+8,y+27,2,1.4);});
      poly(BOISC,[[x-15,y+3],[x+15,y+3],[x+12,y+8],[x-12,y+8]]);
      poly(CUIRR,[[x-16,y+3],[x-14,y-10],[x,y-8],[x+14,y-10],[x+16,y+3],[x,y+5]]);
      poly(PAGE,[[x-13,y+1],[x-12,y-10],[x-6,y-11],[x,y-7],[x,y+3]]);poly(PAGE,[[x,y-7],[x+6,y-11],[x+12,y-10],[x+13,y+1],[x,y+3]]);
      for(var i=0;i<3;i++){ligne(x-10,y-7+i*3,x-3,y-5.5+i*3,i===1?MAUVEF:PAGE.o);ligne(x+3,y-5.5+i*3,x+10,y-7+i*3,PAGE.o);}
      if(page>0&&page<1){var a=page*PI,bx=cos(a)*13,h=sin(a)*9;poly(PAGE,[[x,y-7],[x+bx*0.6,y-11-h],[x+bx,y-8-h],[x+bx,y+1-h*.6],[x,y+3]]);}
    }
    function chaudron(t,D,fort){
      var x=CHAUDRON.x,y=CHAUDRON.y,i,f=round(D*7)/D;
      for(i=0;i<5;i++){var h=4+sin(t*PI2*f+i*2.1)*2+fort*4,a=x-12+i*6;
        volume({o:emi('#a83010'),d:emi('#e86018'),b:emi('#ff9a20'),l:emi('#ffe070')},function(){mPoly([[a-3,y+15],[a+sin(t*PI2*f+i)*1.5,y+15-h*1.5],[a+3,y+15]]);},true);}
      volume(BOIS,function(){mCapsule(x-15,y+17,x+12,y+14,2.4,2.4);mCapsule(x-12,y+14,x+15,y+17,2.4,2.4);});
      volume(FER,function(){mEllipse(x,y,17,13);});[-11,11].forEach(function(d){volume(FER,function(){mCapsule(x+d,y+9,x+d*1.25,y+15,2.2,1.6);});});
      volume(FER,function(){mEllipse(x,y-11,16,4.6);});disque(x,y-11,13.4,3,fort>0.05?emi('#f08aff'):MAUVE);disque(x-3,y-11.6,7,1.4,MAUVEC);
      for(i=0;i<5;i++){var u=(t*round(D*(0.7+i*0.11))/D+alea(i))%1,bx=x-10+i*5;if(u<0.7){var r=1+u*(2+fort*2);disque(bx,y-12-u*3,r,r*.8,MAUVE);point(bx-r*.4,y-12-u*3-r*.4,MAUVEC);}}
      for(i=0;i<4;i++){var v=(t*round(D/2.4)/D+i/4)%1;if(sin(v*PI)>0.3)point(x-8+i*5+sin(v*9+i)*3,y-16-v*22,v<.5?MAUVEC:MAUVE);}
      ligne(x-10,y-5,x+10,y-5,FER.l);[-12,0,12].forEach(function(d){point(x+d,y+1,OR.d);});point(x-10,y-6,REFLET);point(x-11,y-4,REFLET);
    }
    var fioleVue=null;
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x;fioleVue=[cx,cy,r,angle,clapot,niveau,t];
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?MAUVEF:MAUVE):py>s-0.5?MAUVEC:0;});
      for(var i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);var y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,MAUVEC);}
      etoile(cx+1,cy+2,1,MAUVEC);point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }
    /* un livre qui vole, ailes ouvertes */
    function livreVolant(x,y,bat,t){
      var h=2+bat*3;poly(t,[[x,y],[x-8,y-h],[x-9,y-h+4],[x,y+5]]);poly(t,[[x,y],[x+8,y-h],[x+9,y-h+4],[x,y+5]]);
      poly(PAGE,[[x,y],[x-7,y-h],[x-7,y-h+2],[x,y+3]]);poly(PAGE,[[x,y],[x+7,y-h],[x+7,y-h+2],[x,y+3]]);ligne(x,y,x,y+5,OR.b);
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'presenter',d:4.2,x:120,y:172,face:0},
      {aller:[[82,152],[70,142]]},
      {geste:'boule',d:6.2,x:70,y:142,face:-0.95},
      {aller:[[124,141]]},
      {geste:'lire',d:5.4,x:124,y:141,face:-0.9},
      {aller:[[150,147],[172,142]]},
      {geste:'brouet',d:5.6,x:172,y:142,face:1.0},
      {aller:[[150,166],[118,166]]},
      {geste:'leviter',d:7,x:118,y:166,face:0},
      {aller:[[120,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      presenter:[[0.3,{}],[0.8,{md:[15,36,9],regard:[0.7,-0.7],roulis:0.12,sourcil:0.8,bouche:'sourire'},'r'],[1.5,{md:[15,37,9],yeux:'mi',regard:[0.8,-0.6],roulis:0.16}],[2.0,{mg:[-17,40,6],fg:'index',yeux:'ouvert',bouche:'o',sourcil:1.3,roulis:-0.12,regard:[-0.6,-0.8]},'r'],
        [2.9,{mg:[-19,43,6],fg:'index',bouche:'dents',yeux:'joie',roulis:-0.16,saut:2},'v'],[3.3,{saut:0,bas:1.5,yeux:'joie',bouche:'rire'},'v'],[4.2,REPOS]],
      boule:[[0.4,{}],[1.0,{fiole:false,fd:'ouverte',fg:'ouverte',wG:1,wD:1,penche:1.6,bas:1.2,regard:[-0.9,0.5],sourcil:0.8},'r'],[2.2,{froncer:0.7,yeux:'mi',bouche:'plat',regard:[-1,0.6]}],[3.4,{yeux:'mi',froncer:0.8,bouche:'langue',penche:2}],
        [3.7,{yeux:'grand',bouche:'o',froncer:-0.4,sourcil:1.7,etir:1.08,penche:-0.6,bas:0,ta:-1},'v'],[4.6,{yeux:'grand',bouche:'o',sourcil:1.7,wG:1,wD:1}],[5.1,{wG:0,wD:0,yeux:'joie',bouche:'rire',mg:[-16,32,6],md:[16,32,6],fg:'poing',fd:'poing',saut:3},'v'],[5.5,{saut:0,bas:1.6,mg:[-12,24,6],md:[14,24,6]},'v'],[6.2,REPOS]],
      lire:[[0.35,{}],[0.9,{fg:'index',wG:1,penche:1.4,regard:[-1,0.7],roulis:-0.08,bouche:'sourire'}],[1.8,{wG:1,yeux:'mi',froncer:0.6,bouche:'plat',regard:[-0.7,0.8]}],[2.4,{wG:1,yeux:'mi',froncer:0.6,regard:[-1,0.6],bouche:'langue'}],
        [2.9,{wG:1,yeux:'grand',sourcil:1.6,froncer:-0.3,bouche:'o',etir:1.05,penche:0},'v'],[3.6,{wG:0,mg:[-19,40,4],fg:'ouverte',yeux:'grand',bouche:'rire',regard:[-0.4,-1],ty:1.2},'r'],[4.6,{mg:[-18,42,4],yeux:'joie',bouche:'rire',roulis:0.14}],[5.4,REPOS]],
      brouet:[[0.3,{}],[0.8,{bas:2,md:[11,22,4],regard:[0.6,0.6],froncer:0.4}],[1.45,{bas:0,penche:2.4,md:[17,37,10],wD:1,pf:0.5,regard:[1,0.8],yeux:'mi',bouche:'langue',froncer:0.8,mg:[-14,26,2]},'r'],
        [2.0,{md:[17,37,10],wD:1,pf:1.95,yeux:'mi',bouche:'langue',penche:2.6}],[3.0,{wD:1,pf:2.15,penche:2.6,yeux:'mi',bouche:'langue'}],
        [3.2,{wD:1,pf:0.5,yeux:'grand',bouche:'o',froncer:-0.6,sourcil:1.6,saut:4,penche:-2.2,ta:-1.5,mg:[-20,36,2],etir:1.1},'v'],[3.7,{saut:0,bas:3,etir:0.92,penche:-2.2,yeux:'grand',bouche:'o',mg:[-20,32,2],wD:0.4},'v'],
        [4.2,{bas:0,etir:1,penche:0,wD:0,yeux:'joie',bouche:'rire',mg:[-10,28,8],fg:'poing',pf:0.12,sourcil:1},'r'],[4.6,{mg:[-10,32,8],fg:'poing',yeux:'joie',bouche:'rire',saut:2.4},'v'],[4.9,{saut:0,bas:1.4,mg:[-10,24,8],yeux:'joie',bouche:'rire'},'v'],[5.6,REPOS]],
      leviter:[[0.4,{}],[1.0,{fiole:false,fd:'ouverte',bas:3.4,etir:0.92,mg:[-9,24,9],md:[9,24,9],yeux:'clos',froncer:0.6,bouche:'plat'}],[1.6,{bas:3.6,mg:[-8,26,9],md:[8,26,9],yeux:'clos'}],
        [2.2,{bas:0,etir:1.08,saut:8,mg:[-21,46,2],md:[21,46,2],yeux:'clos',froncer:0,bouche:'sourire',roulis:0.08},'r'],[3.2,{saut:12,mg:[-19,52,2],md:[19,52,2],yeux:'grand',bouche:'o',sourcil:1.4,roulis:-0.08}],
        [4.2,{saut:10,mg:[-22,46,2],md:[22,46,2],yeux:'joie',bouche:'rire',roulis:0.1}],[5.1,{saut:12,mg:[-19,53,2],md:[19,53,2],yeux:'joie',bouche:'rire',roulis:-0.1}],[5.7,{saut:0,bas:3.6,etir:0.9,mg:[-16,22,6],md:[16,22,6],yeux:'grand',bouche:'o'},'v'],[6.2,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[7,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    var temps=0,duree=1;
    function flamme(x,y,t,n,r){var f=sin(t*PI2*round(duree*3.1)/duree+n*2.3),g=sin(t*PI2*round(duree*5.3)/duree+n);
      volume({o:emi('#d8600c'),d:emi('#ff9a1c'),b:emi('#ffc438'),l:emi('#fff2a8')},function(){mEllipse(x,y,r,r*1.2);mPoly([[x-r,y],[x+g*.8,y-r*2.8-f*.7],[x+r,y]]);},true);point(x,y,emi('#fffce0'));}
    function animer(t,D,q){
      temps=t;duree=D;var i,f=sin(t*PI2*round(D*1.4)/D);
      [[24,62],[213,44]].forEach(function(p,n){[-5,0,5].forEach(function(d,k){flamme(p[0]+d,p[1]-7+abs(d)*.4,t,n*3+k,1.2);});tache(p[0],p[1]-7,19+f,19+f,rgb('#ffb050'),0.24,5);});
      /* runes du sol qui s'allument l'une après l'autre */
      var fort=q.nom==='leviter'?clamp((q.u-0.8)/0.8,0,1)*clamp((6.4-q.u)/0.8,0,1):0;
      for(i=0;i<12;i++){var a=i*PI/6,x=116+cos(a)*69,y=164+sin(a)*22.7,v=((t*round(D/5)/D)-i/12+2)%1,on=fort>0.3||v<0.2,c=on?(v<0.06||fort>0.3?MAUVEC:MAUVE):emi('#6a48a0');
        if(i%3===0){ligne(x-2,y+1,x,y-2,c);ligne(x,y-2,x+2,y+1,c);point(x,y,c);}else if(i%3===1){ligne(x-2,y-1,x+2,y-1,c);ligne(x,y-1,x,y+2,c);}else{point(x-2,y,c);point(x,y-1,c);point(x+2,y,c);point(x,y+1,c);}
        if(on)tache(x,y,6,3,rgb('#b070ff'),0.35,3);}
      var feu=q.nom==='boule'?clamp((q.u-1.2)/2.4,0,1)*clamp((5.6-q.u)/0.8,0,1):0;
      tache(BOULE.x,BOULE.y-3,20+feu*10,20+feu*10,rgb('#a060ff'),0.2+feu*0.3,5);tache(CHAUDRON.x,CHAUDRON.y+14,24,9,rgb('#ff8020'),0.24+f*0.03,4);tache(CHAUDRON.x,CHAUDRON.y-14,19,12,rgb('#c060ff'),0.22+f*0.03,4);
      if(fort>0){anneau(116,164,66,21.5,1.6,function(){return (floor(t*8)%2)?MAUVE:MAUVEC;});tache(116,162,70,30,rgb('#a050ff'),0.3*fort,5);}
      for(i=0;i<8;i++){var u=(t*round(D/11)/D+alea(i))%1,x2=40+alea(i+4)*160+sin(u*PI2*2+i)*4,y2=150-u*110;if(sin(u*PI)>0.5)point(x2,y2,i%3?MAUVE:CYAN);}
      [[120,26],[118,63],[141,46]].forEach(function(p,n){var v=((t*round(D/3)/D)+n*0.33)%1;if(v<0.12)etoile(p[0],p[1],v<0.04?1:2,CYAN);});
    }
    function objets(t,D,q){
      var nom=q.nom,u=q.u;
      var feu=nom==='boule'?clamp((u-1.2)/2.4,0,1)*clamp((5.6-u)/0.8,0,1):0;
      var page=nom==='lire'?clamp((u-2.1)/0.55,0,1):0;
      var fort=nom==='brouet'&&u>3.05?max(0,1-(u-3.05)/1.8):0;
      var liste=[
        {y:135,x:BOULE.x,peindre:function(){boule(t,D,feu);}},
        {y:139,x:LUTRIN.x,peindre:function(){lutrin(t,D,page);}},
        {y:141,x:CHAUDRON.x,peindre:function(){chaudron(t,D,fort);}}
      ];
      /* un grimoire qui volette près de la bibliothèque ; pendant la lévitation, trois tournent autour d'elle */
      if(nom!=='leviter'||u<1.6||u>5.8){var w=t*PI2*round(D/9)/D;liste.push({y:110,x:100,peindre:function(){livreVolant(100+sin(w)*7,44+sin(w*3)*4,sin(t*PI2*round(D*2.4)/D),CUIRB);}});}
      else{var e=clamp((u-1.6)/1,0,1)*clamp((5.8-u)/0.6,0,1);
        [CUIRB,CUIRR,CUIRV].forEach(function(cu,i){var a=(u-1.6)*1.7+i*PI2/3,x=q.x+cos(a)*38*e,y=q.y-46+sin(a)*13*e-e*6+(1-e)*30;
          liste.push({y:q.y+(sin(a)>0?1:-1),x:x,peindre:function(){livreVolant(x,y,sin(u*11+i*2),cu);}});});}
      return liste;
    }
    function cibles(P,q){
      var nom=q.nom,u=q.u;
      if(nom==='boule'){var a=u*4.2;P.cibleG=[BOULE.x+3+cos(a)*8,BOULE.y-17+sin(a)*3];P.cibleD=[BOULE.x+13+cos(a+PI)*4,BOULE.y+sin(a+PI)*5];P.devantD=true;}
      if(nom==='lire'){P.cibleG=[LUTRIN.x+9+(u<2.2?((u*1.7)%1)*5:0),LUTRIN.y-7+(u<2.2?floor((u*1.7)%3):0)];}
      if(nom==='brouet'){P.cibleD=[CHAUDRON.x-15,CHAUDRON.y-28];P.devantD=true;}
    }

    /* ---------- le chapeau, les joues, les sourcils clairs ---------- */
    function tete_(P){
      var R=style.carrure.tete*P.s,rx=R*1.02,ry=R*0.94,hx=P.tete[0],hy=P.tete[1],inc=P.roulis,th=P.th;
      return {hx:hx,hy:hy,rx:rx,ry:ry,sur:function(a,e,k){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*k-inc*sin(e)*ry*0.6,y:hy-sin(e)*ry*k+inc*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}};
    }
    function parDessus(P,q){
      var H=tete_(P),ct=cos(P.th),st=sin(P.th),s=P.s,hx=H.hx+P.roulis*7,hy=H.hy,ry=H.ry,inc=P.roulis,i;
      if(ct>-0.35){
        [-1,1].forEach(function(g){var j=H.sur(g*0.82,-0.34,0.96);if(j.z>0.2)disque(j.x,j.y,2.2*j.z+0.7,1.5,rgb('#a04c48'));
          var o=H.sur(g*0.44,0.04,0.98);if(o.z>0.3){point(o.x+g*3,o.y-2,K);point(o.x+g*4,o.y-3,K);}
          var e=H.sur(g*1.62,-0.42,1.05);if(e.z>-0.2){anneau(e.x,e.y+2,2,2.4,1,function(){return OR.b;});}});
        (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],LAV.d);ligne(b[0]+1,b[1]-1,b[2]-1,b[3]-1,LAV.d);});
      }
      /* deux longues mèches ondulées qui tombent devant les épaules */
      [-1,1].forEach(function(g){var o=H.sur(g*1.35,0.25,1.02);if(o.z<-0.25)return;var pts=[[o.x,o.y]],k;
        for(k=1;k<=6;k++)pts.push([o.x+g*(1.5+sin(k*1.6)*1.8)*s+sin(temps*PI2*round(duree/2.2)/duree+k*0.7+g)*k*0.22-st*k*0.7,o.y+k*3.7*s]);
        volume(LAV,function(){for(var k=0;k<6;k++)mCapsule(pts[k][0],pts[k][1],pts[k+1][0],pts[k+1][1],(2.9-k*0.3)*s,(2.6-k*0.3)*s);});
        for(k=1;k<5;k+=2)point(pts[k][0]-1,pts[k][1],LAV.l);rect(pts[4][0]-1.5,pts[4][1],3.4,1.6,OR.b);});
      /* le chapeau : large bord au-dessus des sourcils, cône qui retombe et se balance */
      var by=hy-ry*0.82,bal=sin(temps*PI2*round(duree/1.7)/duree)*1.6-st*4,plie=(P.saut>3?-min(4,(P.saut-3)*0.5):0);
      volume(ROBE,function(){mEllipse(hx,by,H.rx*1.5,3.6*s);});
      var x1=hx-st*2+inc*4,y1=by-13*s,x2=x1+6+bal,y2=y1-7*s+plie,x3=x2+9+bal*1.4,y3=y2+4-plie;
      volume(ROBE,function(){mPoly([[hx-H.rx*0.9,by-1],[x1-5,y1+1],[x1+3,y1-3],[hx+H.rx*0.9,by-1]]);mCapsule(x1-1,y1,x2,y2,4.2*s,2.6*s);mCapsule(x2,y2,x3,y3,2.6*s,0.8);});
      ligne(hx-H.rx*0.82,by-4,hx+H.rx*0.82,by-4,OR.b,2);ligne(hx-H.rx*0.8,by-5,hx+H.rx*0.8,by-5,OR.l);
      if(ct>0){rect(hx+st*9-2,by-6,5,5,OR.b);point(hx+st*9,by-4,MAUVEF);}
      etoile(hx-5+st*3,by-10*s,1,ORC);point(x1+2,y1+2,ORC);point(hx+7,by-9*s,ORC);
      etoile(x3+1,y3+2,floor(temps*3)%2+1,ORC);
      /* les mains levées repassent devant le bord et les mèches */
      if(ct>0&&P.mains)for(i=0;i<2;i++){var m=P.mains[i];if(!m||m[1]>hy+30*s||abs(m[0]-hx)>H.rx*1.7)continue;if(i===1&&P.fiole&&fioleVue){fiole.apply(null,fioleVue);}volume(style.gants,function(){mEllipse(m[0],m[1],3.2*s,3.1*s);});}
      return false;
    }
    function coeurEtoiles(x,y,r,n,c){for(var i=0;i<n;i++){var a=i*PI2/n+r*0.05;etoile(x+cos(a)*r,y+sin(a)*r*0.6,1,c);}}
    function rune(x,y,k,c){var F=[[[-2,2],[0,-3],[2,2]],[[-2,-2],[2,-2],[-2,2],[2,2]],[[0,-3],[-2,0],[2,0],[0,3]],[[-2,-3],[-2,3],[2,0],[-2,0]]][k%4],i;for(i=0;i+1<F.length;i++)ligne(x+F[i][0],y+F[i][1],x+F[i+1][0],y+F[i+1][1],c);}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i;
      if(nom==='presenter'&&bouche&&u>0.9&&u<2.2){for(i=0;i<3;i++){var v=((u-0.9)*1.6+i/3)%1;if(v<0.7)etoile(bouche[0]-6+i*6,bouche[1]-v*9,v<0.15||v>0.5?1:2,MAUVEC);}}
      if(nom==='presenter'&&u>2.4&&u<3.6&&P.mains){var m=P.mains[0];coeurEtoiles(m[0],m[1]-8,4+(u-2.4)*9,6,ORC);}
      if(nom==='boule'&&u>1.3&&u<5.3){
        var f=clamp((u-1.3)/1,0,1)*clamp((5.3-u)/0.6,0,1);
        for(i=0;i<14*f;i++){var w=(u*0.55+i/14)%1,a=i*2.4+u*2;var x=BOULE.x+cos(a)*(6+w*24),y=BOULE.y-3+sin(a)*(5+w*13)-w*16;point(x,y,w<.3?REFLET:w<.6?MAUVEC:MAUVE);}
        if(u>3.6&&u<5.0){var h=(u-3.6)/1.4;for(i=0;i<3;i++)rune(BOULE.x-12+i*12,BOULE.y-30-h*12-sin(h*9+i*2)*3,i,h>.8?MAUVE:CYAN);tache(BOULE.x,BOULE.y-30-h*12,22,10,rgb('#60e0ff'),0.25*(1-h),3);}
      }
      if(nom==='lire'&&u>2.6&&u<5.1){
        for(i=0;i<9;i++){var p=(u-2.6)*0.62-i*0.11;if(p<0||p>1)continue;var rx=LUTRIN.x+sin(p*7+i*1.7)*(6+p*14),ry=LUTRIN.y-10-p*62;rune(rx,ry,i,p<0.4?CYAN:p<0.75?MAUVEC:MAUVE);if(i%3===0)tache(rx,ry,7,7,rgb('#70c8ff'),0.3*(1-p),3);}
        if(u<3.4)tache(LUTRIN.x,LUTRIN.y-6,30,20,rgb('#90e0ff'),0.45*(1-(u-2.6)/0.8),5);
      }
      if(nom==='brouet'){
        if(u>1.8&&u<3.15&&bouche){var force=min(1,(u-1.8)/0.2),bx=bouche[0],by=bouche[1],ex=CHAUDRON.x-4,ey=CHAUDRON.y-13;
          for(i=0;i<=30*force;i++){var k=i/30,sx=mix(bx,ex,k),sy=mix(by,ey,k*k);point(sx,sy,MAUVE);point(sx+1,sy,((k*7-t*11)%1+1)%1<0.35?MAUVEC:MAUVE);point(sx,sy+1,MAUVE);}}
        if(u>3.05&&u<4.9){var a2=(u-3.05)/1.85,cx=CHAUDRON.x-3,cy=CHAUDRON.y-12;
          tache(cx,cy,70,56,rgb('#c070ff'),0.45*(1-a2),5);
          for(i=0;i<14;i++){var chap=i<9,an=i*2.4,x2=cx+(chap?cos(an)*(8+a2*20):sin(an)*2.5)-a2*8,y2=cy-(chap?16+a2*40+sin(an)*5:4+(i-9)*(3+a2*7)),ra=(chap?7:4.6)*(1-a2*a2)*(0.7+alea(i)*0.5);
            if(ra>0.8){disque(x2,y2,ra,ra,emi(i%3?'#9a54e0':'#c490f8'));disque(x2-ra*.3,y2-ra*.3,ra*.45,ra*.45,MAUVEC);}}
          if(a2<0.22)tache(cx,cy-6,8+a2*70,8+a2*55,REFLET,0.8,4);
          if(a2>0.25&&a2<0.95)[[-26,-42],[-6,-64],[18,-46],[-40,-20]].forEach(function(p,n){etoile(cx+p[0],cy+p[1]+a2*10,n%2?3:2,n%2?ORC:CYAN);});}
      }
      if(nom==='leviter'&&u>1.6&&u<5.9){
        for(i=0;i<16;i++){var v2=((u-1.6)*0.6+alea(i))%1,x3=q.x+(alea(i+2)-0.5)*56,y3=q.y-v2*74;if(sin(v2*PI)>0.3){point(x3,y3,i%2?MAUVEC:CYAN);point(x3,y3+1,i%2?MAUVE:MAUVEC);}}
        if(P.mains)[0,1].forEach(function(n){var h2=P.mains[n];if(h2){tache(h2[0],h2[1],9,9,rgb('#b060ff'),0.55,3);etoile(h2[0]+(n?5:-5),h2[1]-4,floor(u*8)%2+1,CYAN);}});
      }
      if(nom==='leviter'&&u>5.6&&u<6.3){var d=(u-5.6)/0.7;anneau(q.x,q.y+1,10+d*36,3+d*9,1.4,function(){return d<.5?MAUVEC:MAUVE;});}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.14],fond:[134,182],vitesse:40,foulee:13,lumPerso:lumPerso,lumObjet:lum,lampeX:128,lisere:[24,16,38],ombre:rgb('#0c0618'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:1.4};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos['magicNgu']=magicNgu_;
})();
