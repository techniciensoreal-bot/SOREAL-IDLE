/* SOREAL IDLE — labos en pixel art, réglages du Labo du sang : un alchimiste très grand et très mince (capuche prune doublée de rouge, mèche blanche, barbiche), la salle voûtée aux chandelles,
 * l'alambic de cuivre, le chaudron, la chauve-souris, la ronde et ses gestes. Ambiance « sang » chaude et lisible, sans noirceur. Fonction autonome, recopiée telle quelle dans le Worker : G = socle. */
(function(){
  'use strict';
  function blood_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#6a5878','#ac98ac','#d2c2cc','#eee2e4'),NOIRC=T('#0c0814','#1c1428','#30243e','#4c3c5c'),MANTEAU=T('#24102a','#44204a','#5e2c60','#824480'),
        CRAMOISI=T('#4a0818','#88142c','#bc2438','#e45a58'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),CUIVRE=T('#4a1c14','#94482c','#c46c3c','#eca064'),
        PIERRE=T('#341820','#6a3844','#8a4c56','#ae6c70'),BOIS=T('#2a1016','#4e2224','#70342c','#965040'),FER=T('#1c1424','#382c44','#52445e','#746682'),
        VERRE_=T('#4a3458','#9880a8','#c4aec8','#f0e4f0'),OS=T('#6a5460','#b8a498','#dccab8','#f8ecdc'),CIRE=T('#7a5a50','#c8ac90','#ecd8b8','#fff0d4'),
        VERT=T('#12382c','#1e5a40','#2c7a52','#48a470');
    var BLANC=rgb('#f8f0f4'),NOIR=rgb('#1c0810'),SANG=emi('#e42440'),SANGC=emi('#ff7078'),SANGF=emi('#9c0c28'),FLAMME=emi('#ffb030'),FLAMMEC=emi('#fff0a0'),REFLET=emi('#fff0f4');
    var D=30;
    function per(p){return round(D/p)/D;}

    var style={peau:PEAU,cheveux:NOIRC,blouse:MANTEAU,chemise:CRAMOISI,noeud:T('#8a8478','#d0c8b8','#f0e8d8','#ffffff'),pantalon:T('#140c1c','#241a30','#362a46','#54446a'),
      souliers:T('#140810','#2c141c','#442028','#6a3440'),gants:T('#3a0814','#621024','#8a1a30','#b43848'),monture:T('#6a6478','#a8a4b8','#d8d4e4','#f8f6ff'),stylo:CRAMOISI,nez:T('#6e5470','#a890a4','#c8b0bc','#e4d2d6'),
      carrure:{largeur:0.82,hauteur:1.14,tete:11.2,jambes:21,blouse:13},verre:[3.6,3.4],frange:0.62,
      touffes:[[1.7,0.1,8],[-1.7,0.1,8],[2.1,-0.35,10],[-2.1,-0.35,10],[2.6,-0.45,11],[-2.6,-0.45,11],[3.14,-0.45,11]]};

    var SOL=116,CHAU={x:146,y:122},ALAMB={x:50,y:100},PERCHOIR={x:192,y:52};
    var lum=G.lumiere([0.66,0.54,0.58],[
      {x:120,y:34,rx:96,ry:80,c:[0.40,0.20,0.14]},
      {x:40,y:122,rx:62,ry:56,c:[0.55,0.28,0.06]},
      {x:120,y:160,rx:116,ry:50,c:[0.42,0.24,0.14]},
      {x:24,y:50,rx:40,ry:46,c:[0.42,0.26,0.08]},
      {x:216,y:52,rx:40,ry:46,c:[0.42,0.26,0.08]},
      {x:146,y:112,rx:44,ry:34,c:[0.30,0.02,0.06]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.6+0.42,0.9,1.1),clamp(l[1]*0.6+0.46,0.82,1.0),clamp(l[2]*0.6+0.46,0.86,1.02)];}

    /* ---------- la salle ---------- */
    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function murs(){
      var MUR=[rgb('#8c4a52'),rgb('#98525a'),rgb('#80424c')],JOINT=rgb('#62303e'),ECLAT=rgb('#aa6668');
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=10-cote*0.55;if(y<haut)return rgb('#3a1624');
        var v=(y-haut)/(bas-haut),r=floor(v*9),dec=(r%2)*13,u=(cote?x*2.4:x)+dec,i=floor(u/26),du=u-i*26,dv=v*9-r;
        if(dv<0.11||du<1.2)return JOINT;
        if(dv<0.23&&alea(i*13+r*7)>.4)return ECLAT;
        if(alea(floor(x*1.1)+floor(y*1.3)*211)>.99)return JOINT;
        if(y>bas-16&&alea(floor(x/2)+floor(y/2)*97)>(bas-y)/16)return rgb('#6e3a46');
        return MUR[floor(alea(i*31+r*17)*3)];});
      ligne(21,10,21,SOL,JOINT,1.5);ligne(218,10,218,SOL,JOINT,1.5);
      /* les arcs de la voûte */
      [[60,1],[180,-1]].forEach(function(q){for(var k=0;k<=30;k++){var a=PI*k/30,x=120-cos(a)*122,y=34-sin(a)*30;if((x<120)===(q[1]>0))rond(PIERRE,x,y,5,4.4);}});
      bloc(PIERRE,0,0,240,6);
    }
    function sol(){
      var D_=[rgb('#6e3640'),rgb('#784048'),rgb('#64303a'),rgb('#723a42')],JOINT=rgb('#42182a');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var d=y-70,u=(x-120)/d*46/19+20,r=floor(sqrt(d-40)*2.1),r2=floor(sqrt(d-41.2)*2.1),i=floor(u+(r%2)*0.5),du=u+(r%2)*0.5-i;
        if(r!==r2||du*d*19/46<1)return JOINT;
        if(du*d*19/46<2.2)return rgb('#8c5058');
        if(alea(floor(x*0.7)+floor(y*1.9)*83)>.95)return rgb('#582834');
        return D_[floor(alea(i*19+r*5)*4)];});
      /* le tapis cramoisi à franges, avec la goutte */
      poly(OR,[[57,146],[183,146],[204,188],[36,188]]);
      poly(CRAMOISI,[[60,148],[180,148],[199,185],[41,185]]);
      poly(T('#4a0818','#6a1026','#881830','#a42c3c'),[[68,152],[172,152],[186,180],[54,180]]);
      for(var x=42;x<200;x+=4){ligne(x,189,x-0.5,193,rgb('#d8a238'));}
      [[76,156],[164,156],[64,176],[176,176]].forEach(function(p){poly(OR,[[p[0],p[1]-3],[p[0]+5,p[1]],[p[0],p[1]+3],[p[0]-5,p[1]]]);});
      disque(120,169,13,6.4,rgb('#c4922c'));poly(CRAMOISI,[[120,158],[130,169],[127,173],[113,173],[110,169]]);disque(117,169,2.4,1.4,rgb('#ff8a8a'));
      for(var y=SOL;y<SOL+9;y++)for(var x2=22;x2<219;x2++)teinte(x2,y,rgb('#200814'),.42*(1-(y-SOL)/9));
    }
    function ombreMur(x,y,w,h){var i,j,n=rgb('#200812');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+((x+w/2<120)?-4:4),y+j+4,n,.32);}
    function fiolette(x,y,forme){
      var c={o:SANGF,d:SANGF,b:SANG,l:SANGC};
      if(forme===1){poly(VERRE_,[[x-2,y-11],[x+2,y-11],[x+2,y-7],[x+5,y],[x-5,y],[x-2,y-7]]);poly(c,[[x-2,y-5],[x+2,y-5],[x+3,y-1],[x-3,y-1]]);}
      else if(forme===2){bloc(VERRE_,x-3,y-12,7,13);rect(x-2,y-7,5,6,SANG);rect(x-2,y-7,5,1,SANGC);rect(x-2,y-14,5,3,BOIS.b);}
      else{disque(x,y-4,4.6,4.6,VERRE_.o);disque(x,y-4,3.7,3.7,VERRE_.b);disque(x,y-3,3.2,2.5,SANG);rect(x-1,y-11,3,4,VERRE_.o);rect(x,y-10,1,4,VERRE_.l);}
      point(x-2,y-5,BLANC);point(x-2,y-6,BLANC);
    }
    function crane(x,y,r){rond(OS,x,y,r,r*0.86);bloc(OS,x-r*0.55,y+r*0.45,r*1.2,r*0.65);disque(x-r*0.4,y+r*0.05,r*0.28,r*0.3,NOIR);disque(x+r*0.4,y+r*0.05,r*0.28,r*0.3,NOIR);poly({o:NOIR,d:NOIR,b:NOIR,l:NOIR},[[x,y+r*0.28],[x+r*0.14,y+r*0.55],[x-r*0.14,y+r*0.55]]);
      for(var i=-1;i<=1;i++)ligne(x+i*r*0.25,y+r*0.75,x+i*r*0.25,y+r*1.0,OS.o);}
    function meubles(){
      /* la fenêtre en ogive (ciel peint après l'éclairage) */
      ombreMur(96,22,48,52);
      poly(PIERRE,[[95,76],[95,40],[101,27],[111,18],[120,14],[129,18],[139,27],[145,40],[145,76]]);
      poly(BOIS,[[99,73],[99,41],[105,30],[113,22],[120,19],[127,22],[135,30],[141,41],[141,73]]);
      bloc(PIERRE,92,74,57,6);
      /* les bannières */
      [[68,0],[158,1]].forEach(function(q){var x=q[0];bloc(FER,x-3,26,22,3);poly(CRAMOISI,[[x,29],[x+16,29],[x+16,68],[x+8,60],[x,68]]);ligne(x+2,30,x+2,62,OR.d);ligne(x+13,30,x+13,62,OR.d);
        poly(OR,[[x+8,36],[x+13,46],[x+11,50],[x+5,50],[x+3,46]]);point(x+6,45,OR.l);});
      /* la bibliothèque aux grimoires */
      ombreMur(182,76,38,50);
      bloc(BOIS,181,76,39,52);[91,108,125].forEach(function(y){bloc(BOIS,183,y,35,3);});rect(184,79,33,12,rgb('#3a141c'));rect(184,95,33,13,rgb('#3a141c'));rect(184,112,33,13,rgb('#3a141c'));
      [[185,CRAMOISI,11],[189,MANTEAU,10],[193,VERT,11],[197,CUIVRE,9]].forEach(function(q){bloc(q[1],q[0],91-q[2],4,q[2]+1);point(q[0]+1,91-q[2]+3,OR.l);});crane(210,85,5.2);
      fiolette(190,108,0);fiolette(201,108,2);fiolette(211,108,1);
      [[186,CUIVRE,12],[190,CRAMOISI,11],[194,CRAMOISI,12]].forEach(function(q){bloc(q[1],q[0],125-q[2],4,q[2]+1);});bloc(VERT,200,120,13,6);bloc(CRAMOISI,201,115,12,5);
      poly(BOIS,[[178,76],[223,76],[218,70],[183,70]]);
      /* le perchoir de la chauve-souris */
      bloc(FER,PERCHOIR.x-12,PERCHOIR.y-8,26,3);ligne(PERCHOIR.x+13,PERCHOIR.y-7,PERCHOIR.x+22,PERCHOIR.y-16,FER.b,2);
      /* le fourneau de l'alambic et sa hotte */
      ombreMur(28,62,44,62);
      bloc(PIERRE,30,104,40,24);bloc(PIERRE,27,101,46,5);disque(44,122,9,10,rgb('#1c0810'));bloc(FER,35,122,19,6);
      for(var y=109;y<126;y+=6){ligne(56,y,68,y,PIERRE.o);ligne(62,y-5,62,y,PIERRE.o);}
      /* l'alambic de cuivre */
      rond(CUIVRE,46,88,15,13);rond(CUIVRE,46,74,8,7);bloc(CUIVRE,36,98,21,4);disque(46,66,3,3,CUIVRE.o);disque(46,66,2,2,OR.l);
      volume(CUIVRE,function(){mCapsule(50,70,62,66,2.6,2.2);mCapsule(62,66,70,74,2.2,1.8);mCapsule(70,74,70,98,1.8,1.6);});
      for(var k=0;k<4;k++){volume(CUIVRE,function(){mCapsule(64,80+k*5,77,83+k*5,1.4,1.4);});}
      [[40,84],[52,84],[46,94],[37,91],[55,91]].forEach(function(p){point(p[0],p[1],OR.l);});
      disque(36,80,4.4,4.4,OR.o);disque(36,80,3.2,3.2,rgb('#f4ecd8'));ligne(36,80,38,78,CRAMOISI.d);
      /* étagère de flacons et crâne */
      ombreMur(30,38,34,5);bloc(BOIS,30,46,36,4);fiolette(36,45,2);fiolette(46,45,0);crane(58,40,5);
      /* le grand flacon sous le serpentin */
      bloc(BOIS,66,116,14,12);
      /* les chandeliers muraux */
      [[11,62],[229,62]].forEach(function(q){bloc(FER,q[0]-6,q[1],13,3);ligne(q[0],q[1]+2,q[0],q[1]+12,FER.b,2);[-5,0,5].forEach(function(d){bloc(CIRE,q[0]+d-1,q[1]-9+(d?3:0),3,10-(d?3:0));});});
      /* le lustre */
      ligne(166,6,166,14,FER.b,1.4);bloc(FER,152,19,29,3);ligne(166,13,153,19,FER.d);ligne(166,13,179,19,FER.d);[154,162,170,178].forEach(function(x){bloc(CIRE,x-1,13,3,7);});
      tache(50,130,24,6,rgb('#200812'),.55,3);tache(146,135,24,6,rgb('#200812'),.6,3);tache(201,130,24,6,rgb('#200812'),.55,3);
    }
    /* la lune rouge, et ce qui brille par soi-même */
    function lueurs(){
      var CIEL=[emi('#3a1438'),emi('#5c1c44'),emi('#8a2c48'),emi('#c04c4c')];
      remplir(102,22,139,71,function(x,y,X,Y){var w=y<44?18*sqrt(max(0,1-pow2((44-y)/23))):18;if(abs(x-120)>w)return 0;var v=(y-22)/48*3.3,i=floor(v);return CIEL[min(3,i+(v-i>bayer(X,Y)?1:0))];});
      disque(127,37,8,8,emi('#ff8a70'));disque(126,36,6.4,6.4,emi('#ffb094'));disque(124,35,1.8,1.6,emi('#e8705c'));disque(129,39,1.4,1.4,emi('#e8705c'));
      poly({o:emi('#220a20'),d:emi('#220a20'),b:emi('#2e0e28'),l:emi('#2e0e28')},[[102,71],[102,60],[107,56],[108,48],[110,48],[111,56],[116,59],[122,54],[126,61],[132,57],[139,63],[139,71]]);
      point(108,58,FLAMME);point(133,64,FLAMME);
      rect(119,20,2,52,BOIS.d);rect(101,48,39,2,BOIS.d);
      remplir(104,121,150,143,function(x,y,X,Y){var j=y-121,i=x-116+j*0.7;if(i<0||i>24||(i>11&&i<13.5))return 0;melange(X,Y,rgb('#ff8a90'),0.12*min(1,min(i,24-i)/3,min(j,22-j)/3));return 0;});
    }
    function pow2(v){return v*v;}
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#3a1624'));murs();sol();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : grimoires, crâne, éprouvettes à gauche ; coupe, roses et grenades à droite ---------- */
    function peindrePremier(f){
      G.viser(f);
      var LIVRE=T('#18040c','#3c0c1c','#5a1428','#843040'),LIVRE2=T('#0c0814','#221638','#34244e','#564470'),PAGE=T('#4a3438','#94786c','#b8a08c','#dcc8ac'),BOISP=T('#12060c','#2c1018','#421a20','#66303a'),
          ORP=T('#2a1408','#6a4014','#966022','#d29a3c'),OSP=T('#3a2830','#84706c','#aa9688','#d4c0ac'),ROSEP=T('#2a0410','#6a0c22','#981830','#d04050'),FEUILLE=T('#04120c','#0e3020','#18482c','#347044'),VASE=T('#06030c','#140c20','#241834','#4a3a60'),GREN=T('#300608','#701418','#a02424','#d0503c'),VERREP=T('#2a1834','#584468','#7c688c','#b8a4c4');
      var CHAUD=rgb('#e08a60');
      function livre(x,y,w,h,t){bloc(t,x,y,w,h);rect(x+w-3,y+2,2,h-4,PAGE.b);ligne(x+3,y+2,x+3,y+h-3,ORP.b);ligne(x+6,y+2,x+6,y+h-3,ORP.d);}
      /* la pile de grimoires et le crâne */
      livre(-4,192,54,13,LIVRE);livre(0,181,46,11,LIVRE2);livre(3,173,40,8,LIVRE);
      rond(OSP,20,160,13,11.4);bloc(OSP,13,166,16,9);disque(14.6,161,3.8,4,NOIR);disque(26,161,3.8,4,NOIR);poly({o:NOIR,d:NOIR,b:NOIR,l:NOIR},[[20,164],[22.4,169],[17.6,169]]);
      for(var i=15;i<28;i+=3)ligne(i,171,i,175,OSP.o);ligne(19,150,23,153,OSP.o);ligne(23,153,21,156,OSP.o);point(13,154,rgb('#fff4e4'));point(14,153,rgb('#fff4e4'));
      /* le râtelier d'éprouvettes */
      [36,44,52].forEach(function(x,k){bloc(VERREP,x-3,168+k*2,6,28);rect(x-2,178+k*3,4,16,rgb('#8a1028'));rect(x-2,178+k*3,4,1.6,rgb('#e04854'));ligne(x-1.6,171+k*2,x-1.6,190,rgb('#e8d8f0'));bloc(BOISP,x-3,165+k*2,6,4);});
      bloc(BOISP,30,186,29,5);bloc(BOISP,28,198,33,6);ligne(30,186,57,186,CHAUD);
      /* la nappe et la table de droite */
      poly(BOISP,[[186,196],[246,193],[246,212],[190,212]]);ligne(187,196,240,193.4,CHAUD);
      poly(LIVRE,[[204,196],[240,194],[238,206],[231,200],[224,208],[216,200],[208,207]]);
      /* la coupe d'argent sombre */
      poly(ORP,[[188,170],[206,170],[204,181],[199,185],[195,185],[190,181]]);bloc(ORP,195,184,4,10);rond(ORP,197,195,8,2.8);rond(ROSEP,197,170,8.6,2.4);ligne(190,174,192,180,rgb('#f8d888'));disque(197,177,2,2,rgb('#c01830'));
      /* le vase et les roses */
      [[[216,172],[212,152]],[[222,170],[226,146]],[[226,172],[236,158]],[[219,170],[218,160]]].forEach(function(q){volume(FEUILLE,function(){mCapsule(q[0][0],q[0][1],q[1][0],q[1][1],1,.8);});});
      [[210,162,-1],[229,155,1],[232,170,1],[214,170,-1]].forEach(function(q){poly(FEUILLE,[[q[0],q[1]],[q[0]+q[2]*9,q[1]-4],[q[0]+q[2]*11,q[1]+1],[q[0]+q[2]*5,q[1]+4]]);ligne(q[0],q[1],q[0]+q[2]*8,q[1]-1,FEUILLE.l);});
      [[212,150,6.6],[227,145,7.4],[236,158,6],[218,162,5.4]].forEach(function(q){var x=q[0],y=q[1],r=q[2];rond(ROSEP,x,y,r,r*0.9);rond(ROSEP,x-r*0.18,y-r*0.12,r*0.66,r*0.58);rond(ROSEP,x+r*0.1,y-r*0.2,r*0.34,r*0.3);ligne(x-r*0.6,y+r*0.35,x+r*0.4,y+r*0.55,ROSEP.o);point(x-r*0.55,y-r*0.45,rgb('#f87078'));});
      poly(VASE,[[212,172],[232,172],[229,177],[235,188],[231,200],[213,200],[209,188],[215,177]]);ligne(213,184,212,192,rgb('#8a78a8'));ligne(214,181,214,182,rgb('#c8b8e0'));disque(222,188,4,4,ORP.b);disque(222,188,2,2,rgb('#b01830'));
      /* les grenades */
      rond(GREN,190,200,7,6.6);poly(GREN,[[187,194],[188,190],[190,193],[192,190],[193,195]]);point(187,197,rgb('#f09070'));
      rond(GREN,238,199,8,7.4);disque(237,200,4.6,4,rgb('#3a0408'));[[235,199],[238,198],[240,201],[236,202],[238,201]].forEach(function(p){disque(p[0],p[1],1,1,rgb('#e83848'));});
    }

    /* ---------- les objets vivants ---------- */
    function flamme(x,y,t,n){
      var v=floor(t*per(0.5)*4+n*1.7)%4,dx=[0,0.7,0,-0.7][v],h=[5,4,6,4][v];
      poly({o:FLAMME,d:FLAMME,b:FLAMME,l:FLAMME},[[x-2,y],[x+dx,y-h],[x+2,y],[x,y+1]]);point(x,y-1,FLAMMEC);point(x+dx*0.5,y-2,FLAMMEC);
    }
    function liquideRond(cx,cy,r,niveau,pente){
      remplir(cx-r,cy-r,cx+r,cy+r,function(x,y){var a=x-cx,b=y-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*pente;return y>s+0.6?(a+b>r*0.5?SANGF:SANG):y>s-0.5?SANGC:0;});
    }
    /* le flacon qu'il tient : une goutte au long col */
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),i;
      volume(VERRE_,function(){mEllipse(cx,cy+0.4,r*0.95,r);mCapsule(cx,cy,cx+ux*(r+5),cy+uy*(r+5),r*0.6,1.5);});
      liquideRond(cx,cy,r,niveau+0.4,clapot);
      for(i=0;i<3;i++){var u=(t*per(1.1)+i/3)%1,y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1.5)point(cx-2+i*2+sin(u*9+i),y,SANGC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+5),by=cy+uy*(r+5);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,OR.l,1.4);
      return [bx+ux,by+uy];
    }
    function chaudron(t,fort){
      var x=CHAU.x,y=CHAU.y,i;
      [-11,11].forEach(function(d){volume(FER,function(){mCapsule(x+d,y+6,x+d*1.3,y+13,2.6,1.6);});});
      rond(FER,x,y,17,12);bloc(FER,x-17,y-11,35,4);
      disque(x,y-11,15,3.4,SANGF);disque(x,y-11.4,13,2.6,SANG);
      for(i=0;i<5;i++){var u=(t*per(1.3-fort*0.6)+i*0.21)%1,bx=x-10+((i*37)%21),r=u<0.7?1+u*2.6:0;if(r){disque(bx,y-11.4-u*(1+fort*4),r,r*0.75,SANG);point(bx-1,y-12.2-u*(1+fort*4),SANGC);}else{point(bx-3,y-15,SANGC);point(bx+3,y-15,SANGC);}}
      ligne(x-16,y-9,x+16,y-9,FER.l);disque(x-17,y-4,3,4,FER.o);disque(x+17,y-4,3,4,FER.o);
      poly(CUIVRE,[[x-6,y-2],[x,y-5],[x+6,y-2],[x,y+6]]);disque(x,y,2,2.4,SANG);
      /* la braise sous la marmite */
      for(i=0;i<7;i++){var v=floor(t*per(0.7)*3+i*1.3)%3;rect(x-9+i*3,y+11+(i%2),2,2,emi(['#ff7020','#ffb040','#d83018'][v]));}
    }
    function alambic(t,debit){
      var i,x=70,haut=99,bas=108;
      for(i=0;i<3;i++){var u=(t*per(1.2-debit*0.8)+i/3)%1;if(i>0&&!debit)break;var y=haut+u*u*(bas-haut+4);disque(x,y,1.1,1.6,SANG);point(x,y-1,SANGC);}
      /* le ballon qui recueille les gouttes */
      disque(73,110,8.6,8.6,VERRE_.o);disque(73,110,7.6,7.6,VERRE_.d);var niv=1.5-debit*4+sin(t*PI2*per(3))*0.6;liquideRond(73,110,8.6,niv,sin(t*PI2*per(1.4))*0.08);
      rect(71,99,5,4,VERRE_.o);rect(72,99,3,4,VERRE_.l);point(68,107,REFLET);point(68,108,REFLET);point(69,105,REFLET);
      /* le feu du fourneau */
      for(i=0;i<3;i++)flamme(39+i*5,121,t,i+debit);
      rect(36,121,18,2,emi('#ff6020'));
    }
    /* la chauve-souris : suspendue et endormie, ou en vol (x,y donnés) */
    function chauve(x,y,vol,battement,content){
      var c=T('#140618','#4a2458','#744088','#a466b8');
      if(!vol){
        poly(c,[[x-7,y-4],[x+1,y-6],[x+7,y-4],[x+7,y+9],[x+4,y+6],[x+1,y+11],[x-3,y+6],[x-7,y+9]]);ligne(x-3,y-4,x-3,y+5,c.o);ligne(x+4,y-4,x+4,y+5,c.o);
        rond(c,x,y+10,4.6,4);poly(c,[[x-4,y+12],[x-5,y+18],[x-1,y+13]]);poly(c,[[x+4,y+12],[x+5,y+18],[x+1,y+13]]);
        if(content){disque(x-2,y+9,1.1,1.2,emi('#ffd040'));disque(x+2,y+9,1.1,1.2,emi('#ffd040'));}else{ligne(x-3,y+9,x-1,y+9,NOIR);ligne(x+1,y+9,x+3,y+9,NOIR);}
        ligne(x-2,y-5,x-2,y-8,c.o);ligne(x+2,y-5,x+2,y-8,c.o);
        return;
      }
      var a=sin(battement)*7;
      [-1,1].forEach(function(s){poly(c,[[x+s*3,y-2],[x+s*11,y-4-a],[x+s*18,y-a*1.4],[x+s*13,y+1-a*0.4],[x+s*11,y+4-a*0.3],[x+s*7,y+1],[x+s*3,y+3]]);});
      rond(c,x,y,4.8,4.6);poly(c,[[x-4,y-3],[x-5,y-9],[x-1,y-4]]);poly(c,[[x+4,y-3],[x+5,y-9],[x+1,y-4]]);
      disque(x-2,y-1,1.2,1.3,emi('#ffd040'));disque(x+2,y-1,1.2,1.3,emi('#ffd040'));point(x-1,y+3,BLANC);point(x+1,y+3,BLANC);
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'gouter',d:6.6,x:108,y:178,face:0},
      {aller:[[82,162],[88,142]]},
      {geste:'alambic',d:6,x:92,y:141,face:-1.05},
      {aller:[[108,156],[176,146]]},
      {geste:'incanter',d:6.4,x:178,y:146,face:-0.75},
      {aller:[[170,150]]},
      {geste:'chauve',d:6.4,x:170,y:150,face:0.65},
      {aller:[[176,168],[154,178]]},
      {geste:'reverence',d:4.6,x:148,y:178,face:0},
      {aller:[[108,178]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      /* il hume, boit, grimace… puis c'est délicieux */
      gouter:[[0.3,{}],[1.0,{md:[10,38,10],pf:-0.3,regard:[0.8,-0.4],yeux:'mi',sourcil:0.8,bouche:'plat',mg:[-13,26,8],fg:'index'}],[1.6,{md:[6,43,11],yeux:'clos',bouche:'o',ty:1.6,roulis:-0.1}],[2.1,{md:[6,43,11],yeux:'clos',bouche:'o',ty:0.4,roulis:-0.1}],
        [2.8,{md:[5,42,11],pf:-1.5,yeux:'clos',bouche:'o',ty:2,roulis:0.05,mg:[-16,28,6],fg:'ouverte'},'r'],[3.4,{md:[11,27,9],pf:0.12,yeux:'grand',bouche:'plat',sourcil:2,froncer:-0.4,ty:0}],
        [3.8,{md:[11,27,9],yeux:'clos',bouche:'langue',froncer:1.2,tx:-2,roulis:0.3},'v'],[4.1,{yeux:'clos',bouche:'langue',froncer:1.2,tx:2,roulis:-0.3},'v'],[4.4,{yeux:'clos',bouche:'langue',froncer:1,tx:-1,roulis:0.2},'v'],
        [5.0,{md:[13,36,9],mg:[-18,36,4],tx:0,roulis:0,yeux:'joie',bouche:'rire',froncer:0,sourcil:1.4,saut:4,etir:1.06},'r'],[5.6,{md:[13,36,9],mg:[-18,36,4],yeux:'joie',bouche:'rire',saut:0,bas:1.4}],[6.6,REPOS]],
      /* un tour de vanne et les gouttes se précipitent */
      alambic:[[0.35,{}],[0.9,{mg:[-10,28,12],fg:'poing',wG:1,bouche:'dents',regard:[-1,0],sourcil:0.6}],[1.3,{wG:1,fg:'poing',froncer:0.8,bouche:'plat',roulis:0.12}],[1.7,{wG:1,fg:'poing',froncer:0.8,bouche:'langue',roulis:-0.1,bas:1.2}],
        [2.2,{wG:0,mg:[-8,31,12],fg:'index',froncer:0,bouche:'o',yeux:'grand',sourcil:1.6,regard:[-1,0.6],roulis:-0.14},'r'],[3.2,{mg:[-7,33,12],fg:'index',bas:2.8,penche:2,regard:[-1,1],yeux:'ouvert',bouche:'sourire'}],
        [4.0,{mg:[-8,29,12],fg:'ouverte',bas:3,penche:2.4,regard:[-1,1],yeux:'mi',bouche:'dents',sourcil:-0.4}],[4.6,{bas:0,penche:0,md:[15,32,8],mg:[-10,32,10],fg:'poing',yeux:'joie',bouche:'rire',sourcil:1,etir:1.05},'r'],[5.2,{yeux:'joie',bouche:'rire',mg:[-10,28,10],fg:'poing',saut:1.6},'v'],[6,REPOS]],
      /* les mains tournent au-dessus du chaudron, une bulle de sang monte */
      incanter:[[0.35,{}],[1.0,{fiole:false,fd:'ouverte',mg:[-12,22,14],md:[2,28,14],bas:1.6,penche:1.4,regard:[-0.8,0.8],yeux:'mi',bouche:'o',froncer:0.6}],
        [1.6,{fiole:false,fd:'ouverte',mg:[-18,30,12],md:[8,22,14],roulis:0.14,yeux:'mi',bouche:'o',froncer:0.6,regard:[-0.8,0.5]}],[2.2,{fiole:false,fd:'ouverte',mg:[-10,38,12],md:[4,34,14],roulis:-0.14,yeux:'mi',bouche:'o',regard:[-0.8,0]}],
        [3.0,{fiole:false,fd:'ouverte',mg:[-18,42,8],md:[17,42,8],bas:0,penche:-1.4,etir:1.07,yeux:'grand',bouche:'rire',sourcil:1.6,regard:[-0.6,-0.9],ty:1.4},'r'],
        [4.0,{fiole:false,fd:'ouverte',mg:[-19,44,8],md:[18,44,8],penche:-1.8,etir:1.08,yeux:'joie',bouche:'rire',roulis:0.12,ty:1.8}],[4.5,{fiole:false,fd:'ouverte',mg:[-8,20,14],md:[2,20,14],bas:3,penche:2.2,yeux:'clos',bouche:'dents',froncer:1},'v'],
        [5.2,{fiole:false,fd:'ouverte',mg:[-17,27,8],md:[14,27,8],bas:0,penche:-1,yeux:'grand',bouche:'o',sourcil:1.8},'r'],[6.4,REPOS]],
      /* il offre une goutte à la chauve-souris, qui lui fait la ronde autour de la tête */
      chauve:[[0.35,{}],[1.1,{md:[15,42,8],pf:0.7,regard:[1,-0.8],ty:1.4,bouche:'sourire',sourcil:0.6,mg:[-12,20,8],roulis:-0.08},'r'],[2.0,{md:[16,43,8],pf:0.9,regard:[1,-1],ty:1.6,bouche:'o',yeux:'grand',etir:1.04}],
        [2.5,{md:[13,24,9],pf:0.12,regard:[1,-0.8],yeux:'grand',bouche:'o',sourcil:1.8,saut:3},'v'],[3.0,{regard:[-1,-0.8],bas:3.4,etir:0.92,bouche:'o',yeux:'grand',sourcil:1.8,roulis:0.18,mg:[-15,38,4],fg:'ouverte',saut:0}],
        [3.6,{regard:[0.2,-1],bas:2.6,roulis:-0.18,bouche:'rire',mg:[-18,34,4],fg:'ouverte',ty:1.6}],[4.4,{regard:[1,-0.7],bas:0,etir:1,roulis:0.1,bouche:'rire',yeux:'joie',mg:[-14,30,8]}],
        [5.1,{regard:[1,-0.8],mg:[-10,32,10],fg:'index',bouche:'dents',yeux:'mi',ty:1}],[6.4,REPOS]],
      /* grande révérence de théâtre */
      reverence:[[0.3,{}],[0.9,{mg:[-22,38,2],md:[20,32,4],etir:1.08,bouche:'dents',sourcil:1.4,ty:1},'r'],[1.6,{fg:'ouverte',mg:[-6,27,12],md:[19,26,-4],penche:5,bas:5,ty:-5,yeux:'clos',bouche:'sourire',roulis:-0.1}],
        [2.6,{mg:[-5,24,13],md:[20,28,-6],penche:5.6,bas:6,ty:-6,yeux:'clos',bouche:'sourire'}],[2.9,{mg:[-5,24,13],md:[20,28,-6],penche:5.6,bas:6,ty:-5,yeux:'mi',bouche:'dents',regard:[0,-1],sourcil:1.6}],
        [3.6,{mg:[-22,40,4],md:[19,38,4],penche:-1,bas:0,ty:0,etir:1.06,yeux:'joie',bouche:'rire'},'r'],[4.6,REPOS]]
    };

    /* bras longs sur un grand corps : les mains levées des gestes montent d'autant (le repos ne bouge pas) */
    Object.keys(gestes).forEach(function(n){gestes[n]=gestes[n].map(function(c){var k={},i;for(i in c[1])k[i]=c[1][i];['mg','md'].forEach(function(m){if(k[m]&&k[m][1]>=22)k[m]=[k[m][0],k[m][1]+8,k[m][2]];});return [c[0],k,c[2]];});});

    function animer(t,Dur,q){
      D=Dur;var i,f=sin(t*PI2*per(1.1)),f2=sin(t*PI2*per(0.47));
      tache(11,50,16+f+f2*0.6,19+f,rgb('#ffa040'),0.3,5);tache(229,50,16-f+f2*0.6,19-f2,rgb('#ffa040'),0.3,5);tache(166,13,22+f2,11,rgb('#ffa850'),0.3,4);tache(44,118,20+f2+f,14,rgb('#ff6a20'),0.3,4);tache(146,108,25+f,15,rgb('#ff2848'),0.22,4);
      [[11,52,0],[6,55,1],[16,55,2],[229,52,3],[224,55,4],[234,55,5],[154,12,6],[162,12,7],[170,12,8],[178,12,9]].forEach(function(p){flamme(p[0],p[1],t,p[2]);});
      /* les silhouettes de chauves-souris devant la lune */
      for(i=0;i<2;i++){var u=(t*per(11)+i*0.47)%1;if(u<0.4){var x=104+u/0.4*34,y=34+i*9+sin(u*18)*3,b=(floor(t*per(0.4)*2+i)%2)*2-1;if(x>106&&x<136){ligne(x-3,y-b,x,y,emi('#200818'));ligne(x,y,x+3,y-b,emi('#200818'));point(x,y+1,emi('#200818'));}}}
      /* les braises qui montent dans la pièce */
      for(i=0;i<12;i++){var v=(t*per(8)+alea(i))%1,x2=20+alea(i+20)*200+sin(v*PI2*2+i)*4,y2=178-v*140;if(sin(v*PI)>0.35)melange(round((x2+.5)*G.z),round((y2+.5)*G.z),rgb('#ffa060'),0.8*sin(v*PI));}
    }
    /* la position de la chauve-souris pendant son petit tour : autour de la tête du savant */
    function vol(u,cx,cy){
      var v=clamp((u-2.2)/2.9,0,1),a=v*PI2*1.5-0.4,k=sin(min(1,v*3.4)*PI/2)*sin(min(1,(1-v)*3.4)*PI/2);
      return [mix(PERCHOIR.x,cx+cos(a)*28,k),mix(PERCHOIR.y+9,cy-6+sin(a)*12,k)];
    }
    var teteX=167,teteY=78;
    function objets(t,Dur,q){
      D=Dur;var nom=q.nom,u=q.u;
      var fort=nom==='incanter'&&u>1&&u<5.4?1:0,debit=nom==='alambic'&&u>1.4&&u<5.2?1:0;
      var vole=nom==='chauve'&&u>2.2&&u<5.1;
      return [
        {y:134,x:CHAU.x,peindre:function(){chaudron(t,fort);}},
        {y:129,x:ALAMB.x,peindre:function(){alambic(t,debit);}},
        {y:SOL,x:PERCHOIR.x,peindre:function(){if(!vole)chauve(PERCHOIR.x,PERCHOIR.y,false,0,nom==='chauve'&&u>1.2&&u<6);}}
      ];
    }
    function cibles(P,q){
      if(q.nom==='alambic'){var v=(q.u>0.9&&q.u<1.9)?q.u*9:0;P.cibleG=[72+cos(v)*2.4,86+sin(v)*2.4];}
    }
    /* la capuche, la mèche blanche, les sourcils noirs, la barbiche et le grand col */
    function parDessus(P,q){
      if(!P.tete)return;
      var s=P.s,th=P.th,ct=cos(th),st=sin(th),R=style.carrure.tete*s,hx=P.tete[0],hy=P.tete[1],rx=R*1.02,ry=R*0.94,mains=P.mains||[],incline=P.roulis;
      teteX=hx;teteY=hy;
      function libre(x,y){for(var i=0;i<mains.length;i++){var m=mains[i];if(!m)continue;var dx=x-m[0],dy=y-m[1];if(dx*dx+dy*dy<22*s*s)return false;if(i===1&&P.fiole){dy=y-(m[1]-7*s);dx=x-m[0];if(dx*dx+dy*dy<52*s*s)return false;}}return true;}
      function sphere(a,e,g){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*g-incline*sin(e)*ry*0.6,y:hy-sin(e)*ry*g+incline*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}
      var face=ct>-0.3,ox=hx+st*rx*0.5,oy=hy+ry*0.1,orx=rx*(0.52+0.4*max(0,ct)),ory=ry*0.9;
      function capuche(x,y){
        var cx=hx-st*2,a=(x-cx)/(rx+3.4),b=(y-(hy-1.4))/(ry+4);
        var dedans=a*a+b*b<=1&&y<hy+ry*0.75;
        /* la pointe qui retombe en arrière */
        var px=cx-st*6-2,py=hy-ry-4;if(!dedans&&y<hy-ry*0.6&&y>py-5&&abs(x-(px+(y-py)*0.5))<(y-py+5)*0.55)dedans=true;
        if(!dedans)return false;
        if(face){var c=(x-ox)/orx,d=(y-oy)/ory;if(c*c+d*d<1||(y>oy&&abs(x-ox)<orx*0.86))return false;}
        return libre(x,y);
      }
      volume(MANTEAU,function(){var p=1/G.z,x,y;for(y=hy-ry-10;y<=hy+ry;y+=p)for(x=hx-rx-12;x<=hx+rx+12;x+=p)if(capuche(x,y))mEllipse(x,y,p*.5,p*.5);});
      if(face){
        for(var k=0;k<=44;k++){var an=PI*(0.86+k/44*1.28),x=ox+cos(an)*(orx+0.8),y=oy+sin(an)*(ory+0.8);if(libre(x,y)){rect(x-.8,y-.8,2,2,CRAMOISI.b);if(an<PI*1.5)point(x-.5,y-.5,CRAMOISI.l);}}
        /* la mèche blanche */
        var mx=ox-orx*0.35,my=oy-ory*0.98;
        poly(T('#8a8098','#c8c0d4','#ece8f4','#ffffff'),[[mx-1,my],[mx+5,my-1],[mx+2,my+4],[mx-1,my+8],[mx-1.6,my+3]]);
        /* sourcils noirs en accent */
        (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],NOIRC.o);ligne(b[0],b[1]-1,b[2],b[3]-1,NOIRC.o);});
        /* fine moustache et barbiche en pointe */
        var mo=sphere(0,-0.43,1.0);if(mo.z>0.3){var l=mo.z;[-1,1].forEach(function(g){ligne(mo.x+g*l,mo.y,mo.x+g*6*l,mo.y+1,NOIRC.b);point(mo.x+g*7*l,mo.y,NOIRC.b);});}
        var me=sphere(0,-1.0,1.0);if(me.z>0.15){var cy=hy+ry*0.82,cx=hx+(me.x-hx)*0.7,w=3.4*s*max(0.4,me.z);if(libre(cx,cy+3))poly(NOIRC,[[cx-w,cy],[cx+w,cy],[cx+st*3,cy+7.4*s]]);}
      }else{ligne(hx,hy-ry-4,hx-st*3,hy+ry*0.6,MANTEAU.d);}
      /* le col haut, doublé de rouge */
      var cou=hy+ry*0.86;
      [-1,1].forEach(function(g){
        var bx=hx+g*7.4*s*max(0.35,abs(ct))-st*2,pts=[[hx+g*3*s*abs(ct)-st*2,cou+8*s],[bx+g*4*s,cou-4*s],[bx+g*3.4*s,cou+5*s],[hx+g*5*s*abs(ct)-st*2,cou+10*s]];
        if(libre(bx+g*3*s,cou+1)){poly(CRAMOISI,pts);ligne(bx+g*4*s,cou-4*s,bx+g*3.4*s,cou+5*s,MANTEAU.o);}
      });
    }
    function coeur(cx,cy,c){[[-2,-1],[-1,-2],[1,-2],[2,-1],[-2,0],[-1,-1],[0,-1],[1,-1],[2,0],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[0,2]].forEach(function(p){point(cx+p[0],cy+p[1],c);});point(cx-1,cy-1,REFLET);}
    function goutte(x,y,r){disque(x,y,r,r,SANG);poly({o:SANG,d:SANG,b:SANG,l:SANG},[[x-r*0.85,y-r*0.4],[x,y-r*2.2],[x+r*0.85,y-r*0.4]]);disque(x-r*0.35,y-r*0.3,r*0.3,r*0.3,SANGC);}
    function effets(P,q,t,bouche,O){
      var nom=q.nom,u=q.u,i,v;
      if(nom==='chauve'&&u>2.2&&u<5.1){var pos=vol(u,P.tete[0],P.tete[1]);chauve(pos[0],pos[1],true,(u-2.2)*22,true);}
      if(nom==='chauve'&&u>1.4&&u<2.3&&bouche)for(i=0;i<3;i++){v=(u*2.4+i/3)%1;goutte(mix(bouche[0],PERCHOIR.x-3,v),mix(bouche[1],PERCHOIR.y+12,v)-sin(v*PI)*5,1.3);}
      if(nom==='chauve'&&u>5.1&&u<6.2){v=(u-5.1)/1.1;coeur(PERCHOIR.x-10-v*3,PERCHOIR.y+4-v*20,emi('#ff6a84'));}
      if(nom==='incanter'&&u>0.9&&u<5.6){
        var m=clamp((u-1)/2,0,1),chute=clamp((u-4.1)/0.5,0,1),bx=CHAU.x+sin(u*3.2)*8*m*(1-chute),by=mix(mix(CHAU.y-14,62,m),CHAU.y-12,chute*chute),r=(2+m*5.4)*(u<4.6?1:0);
        if(r){
          tache(bx,by,r*3.4,r*3.4,rgb('#ff3050'),0.4,4);
          if(u>2.9&&u<4.0){coeur(bx,by,SANG);var g=1+sin(u*12)*0.14;disque(bx-3.4*g,by-1.6,4.4*g,4.4*g,SANG);disque(bx+3.4*g,by-1.6,4.4*g,4.4*g,SANG);poly({o:SANG,d:SANG,b:SANG,l:SANG},[[bx-7.6*g,by],[bx+7.6*g,by],[bx,by+9*g]]);disque(bx-4,by-3,1.6,1.4,SANGC);}
          else{disque(bx,by,r*(1+sin(u*9)*0.1),r*(1-sin(u*9)*0.1),SANG);disque(bx-r*0.35,by-r*0.35,r*0.3,r*0.3,SANGC);}
          for(i=0;i<5;i++){var an=u*4+i*PI2/5;goutte(bx+cos(an)*(r+7),by+sin(an)*(r*0.5+3),1.2);}
        }
        if(u>4.55){v=(u-4.55)/1.05;for(i=0;i<20;i++){var x=CHAU.x+(alea(i)-0.5)*64*v,y=CHAU.y-13-sin(min(1,v*1.4)*PI/2)*(8+alea(i+3)*26)+v*v*44*(0.4+alea(i+7)*0.6);rect(x,y,2,2,i%3?SANG:SANGC);}}
      }
      if(nom==='alambic'&&u>2.2&&u<5){[[58,64],[86,104],[40,60]].forEach(function(p,k){var w=(u*1.7+k*0.33)%1;if(w<0.4)etoile(p[0],p[1],w<0.1||w>0.3?1:2,emi('#ff6a78'));});}
      if(nom==='gouter'&&u>0.8&&u<2.1&&bouche)for(i=0;i<3;i++){v=((u-0.8)*1.3+i/3)%1;var x3=mix(bouche[0],P.tete[0]+2,v)+sin(v*12+i)*3,y3=mix(bouche[1]-2,P.tete[1]+5,v);point(x3,y3,emi('#ff9aa8'));point(x3+1,y3-1,emi('#ff9aa8'));}
      if(nom==='gouter'&&u>4.7&&u<6.4)for(i=0;i<4;i++){v=(u-4.7)*0.8-i*0.2;if(v>0&&v<1)coeur(P.tete[0]+(i%2?18:-20)+sin(v*7+i)*2,P.tete[1]+4-v*30,emi('#ff5a74'));}
      if(nom==='reverence'&&u>1.6&&u<3.6)for(i=0;i<14;i++){v=((u-1.6)*0.7+alea(i)*0.5)%1;var x4=q.x+(alea(i+9)-0.5)*70+sin(v*8+i)*4,y4=q.y-84+v*92;rect(x4,y4,2,1,emi(i%3?'#e83048':'#ff7888'));point(x4+1,y4+1,emi('#b01830'));}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.1],fond:[138,182],vitesse:44,foulee:14,lumPerso:lumPerso,lumObjet:lum,lampeX:120,lisere:[44,12,12],ombre:rgb('#1c0610'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:2.6};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.blood=blood_;
})();
