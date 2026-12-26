/* SOREAL IDLE — labos en pixel art, réglages du Labo de la chance : le savant (couleurs, cheveux, carrure), la salle et ses meubles, les lumières, la ronde et ses gestes.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). Un autre labo = un autre fichier de ce genre. */
(function(){
  'use strict';
  function chance_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    function pow2(v){return v*v;}
    /* ---------- palette (un peu désaturée ; les contours sont des teintes foncées) ---------- */
    var PEAU=T('#8a4a40','#cf8a70','#eab092','#f8cbab'),ROUX=T('#8a3418','#b8501e','#dc7228','#f09a44'),BLOUSE=T('#6a6488','#aaa8c6','#dcdaea','#f4f2fa'),
        BOIS=T('#2e1620','#4e2a28','#6e3e30','#8c5440'),BOISC=T('#3c1e22','#6a3c2e','#8c563a','#a8704a'),OR=T('#6a3c14','#a87220','#d8a238','#f4cc68'),
        VERRE_=T('#3a4a68','#7c94b4','#a6c0d6','#e0eef8'),FER=T('#1c1826','#383248','#504a64','#706a88'),CHAT=T('#7a6458','#c4b4a4','#e6dccc','#fbf6ee'),
        ROUGE=T('#501420','#8c2430','#b83840','#d86858'),VERTF=T('#143828','#1f5a40','#2c7652','#46986c'),PIERRE=T('#2e1c2a','#56384a','#6a485a','#825c6a');
    var BLANC=rgb('#f4f0f6'),NOIR=rgb('#1c0c14'),K=rgb('#2c1622'),ORC=emi('#ffd84a'),POTION=emi('#f6b624'),POTIONC=emi('#ffe684'),POTIONF=emi('#d0860e'),VERT=emi('#46d878'),VERTC=emi('#bcffcc'),VERTF_=emi('#1e9450'),REFLET=emi('#eef8ff');

    var style={peau:PEAU,cheveux:ROUX,blouse:BLOUSE,chemise:VERTF,noeud:T('#6a4410','#b8841c','#e2ac30','#f8d468'),pantalon:T('#1c1a34','#2a2e54','#383e6a','#4a5284'),
      souliers:T('#341410','#5e2618','#843a22','#a85434'),gants:T('#0e3426','#175a3c','#207a50','#36a068'),monture:OR,stylo:ROUGE,nez:T('#94463c','#d4786a','#ea9684','#f8b8a2'),
      carrure:{largeur:0.95,hauteur:1.02,tete:12.6,jambes:17,blouse:4.5},verre:[4,3.8],frange:0.7,
      touffes:[[0,1.12,9],[0.75,0.98,10],[-0.75,1.02,10],[1.6,0.82,9],[-1.6,0.86,9],[2.35,0.62,10],[-2.35,0.62,10],[3.14,0.78,11],[2.7,1.1,9],[-2.7,1.12,9],[0.4,1.35,8],[-0.5,1.32,8],[3.14,0.12,7],[2.3,-0.05,6],[-2.3,-0.05,6]]};

    /* ---------- les places (unités de scène, 240 x 204) ---------- */
    var ROUE={x:68,y:90,r:20},ERLEN={x:108,y:121},CHATP={x:209,y:124},SOL=116;

    var lum=G.lumiere([0.45,0.40,0.62],[
      {x:122,y:30,rx:100,ry:88,c:[0.68,0.48,0.18]},
      {x:116,y:158,rx:104,ry:48,c:[0.64,0.47,0.20]},
      {x:56,y:134,rx:58,ry:36,c:[0.24,0.17,0.06]},
      {x:30,y:52,rx:44,ry:52,c:[0.62,0.38,0.08]},
      {x:214,y:52,rx:40,ry:48,c:[0.52,0.32,0.08]},
      {x:176,y:132,rx:52,ry:30,c:[-0.02,0.08,0.22]},
      {x:208,y:132,rx:34,ry:34,c:[0.22,0.16,0.06]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.9+0.14,0.84,1.08),clamp(l[1]*0.9+0.13,0.76,1.02),clamp(l[2]*0.88+0.14,0.8,1.0)];}

    /* ---------- la salle (peinte une fois, puis éclairée) ---------- */
    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function murs(){
      var MUR=[rgb('#70485a'),rgb('#7c5060'),rgb('#684254')],JOINT=rgb('#5a384a'),ECLAT=rgb('#865868');
      /* mur du fond et murs de côté (en perspective : les assises fuient) */
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=12-cote*0.55;if(y<haut)return rgb('#241420');
        var v=(y-haut)/(bas-haut),lambris=y>bas-32-cote*0.5;
        if(lambris){var py=(y-(bas-32-cote*0.5)),u=cote?cote+400+(x>120?50:0):x;var m=((u%24)+24)%24;
          if(py<3)return py<1.4?rgb('#a8704c'):rgb('#543028');
          if(py>30+cote*0.3)return rgb('#3a2028');
          if(m<1.2||m>22.8)return rgb('#44262a');
          if((m<3.5||py<6.5)&&m<20.5&&py<28)return rgb('#53302e');
          if(m>20.5||py>28)return rgb('#8e5a44');
          return alea(floor(u/24)*7+floor(py/2.5))>.7?rgb('#744436'):rgb('#6c3e34');}
        var r=floor(v*11),dec=(r%2)*11,u2=(cote?x*2.4:x)+dec,i=floor(u2/22),du=u2-i*22,dv=v*11-r;
        if(dv<0.13||du<1.1)return JOINT;
        if(dv<0.27&&alea(i*13+r*7)>.45)return ECLAT;
        if(alea(floor(x*1.1)+floor(y*1.3)*211)>.992)return JOINT;
        var t=MUR[floor(alea(i*31+r*17)*3)];return t;});
      /* les angles de la pièce et la poutre du plafond */
      ligne(21,12,21,SOL,JOINT,1.5);ligne(218,12,218,SOL,JOINT,1.5);
      bloc(BOIS,0,7,240,8);for(var x=6;x<240;x+=38){bloc(BOIS,x,0,7,9);point(x+3,11,OR.d);}
      [[22,15,1],[218,15,-1]].forEach(function(q){volume(BOIS,function(){mPoly([[q[0],q[1]],[q[0]+q[2]*16,q[1]],[q[0],q[1]+17]]);});});
    }
    function sol(){
      var LAMES=[rgb('#6e4248'),rgb('#7a4a4c'),rgb('#643a44'),rgb('#724650')],JOINT=rgb('#3e2230');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var u=(x-120)/(y-44)*8.4+40,i=floor(u),du=u-i,d=(y-44),r=floor(d/(19+alea(i)*9)+alea(i+5)*3),r2=floor((d-1.3)/(19+alea(i)*9)+alea(i+5)*3);
        if(du*d/8.4<0.9)return JOINT;if(r!==r2)return JOINT;
        if(alea(floor(x*0.55)+floor(y*2.6)*97)>.92)return rgb('#5a323e');
        if(du*d/8.4<2)return rgb('#8c5a56');
        return LAMES[floor(alea(i*19+r*3)*4)];});
      /* le tapis au trèfle : ovale en perspective */
      function ov(rx,ry,c){disque(118,166,rx,ry,c);}
      ov(79,25,rgb('#3c1e30'));ov(76,23.5,rgb('#2e5446'));ov(70,21,rgb('#c09040'));ov(67,19.6,rgb('#28483e'));
      remplir(48,144,190,188,function(x,y){var a=(x-118)/66,b=(y-166)/19;return a*a+b*b<1&&(floor(x/3)+floor(y/2))%4===0?rgb('#305648'):0;});
      [[-13,0],[13,0],[0,-6],[0,6]].forEach(function(d){disque(118+d[0],166+d[1],10,4.8,rgb('#3c6e50'));disque(118+d[0]*1.05,166+d[1]*1.05,5,2.3,rgb('#468058'));});
      disque(118,166,3.4,1.8,rgb('#c09040'));ligne(122,169,140,178,rgb('#3c6e50'),2);
      for(var i=0;i<30;i++){var an=i*PI2/30;point(118+cos(an)*73,166+sin(an)*22.2,rgb('#e0b860'));}
      /* ombre au pied des murs */
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#140814'),.42*(1-(y-SOL)/9));
    }
    function fiolette(x,y,c,cc,forme){
      if(forme===1){volume(VERRE_,function(){mPoly([[x-2,y-11],[x+2,y-11],[x+2,y-7],[x+5,y],[x-5,y],[x-2,y-7]]);});volume({o:c,d:c,b:c,l:cc},function(){mPoly([[x-2,y-5],[x+2,y-5],[x+3,y-1],[x-3,y-1]]);},true);}
      else if(forme===2){bloc(VERRE_,x-3,y-12,7,13);rect(x-2,y-7,5,6,c);rect(x-2,y-7,5,1,cc);rect(x-2,y-14,5,3,BOIS.b);}
      else{disque(x,y-4,4.6,4.6,VERRE_.o);disque(x,y-4,3.7,3.7,VERRE_.b);disque(x,y-3,3.2,2.5,c);rect(x-1,y-11,3,4,VERRE_.o);rect(x,y-10,1,4,VERRE_.l);}
      point(x-2,y-5,BLANC);point(x-2,y-6,BLANC);
    }
    function trefle(cx,cy,r,t){volume(t,function(){mEllipse(cx-r*.85,cy,r,r*.85);mEllipse(cx+r*.85,cy,r,r*.85);mEllipse(cx,cy-r*.9,r*.85,r);mEllipse(cx,cy+r*.9,r*.85,r);});ligne(cx,cy+r,cx+2,cy+r*2+2,t.o);ligne(cx-r,cy,cx+r,cy,t.d);ligne(cx,cy-r,cx,cy+r,t.d);}
    function de(px,py,t,n,c){volume(t,function(){mPoly([[px,py+2],[px+2,py],[px+10,py],[px+10,py+8],[px+8,py+10],[px,py+10]]);});ligne(px,py+2,px+8,py+2,t.d);ligne(px+8,py+2,px+10,py,t.d);ligne(px+8,py+2,px+8,py+10,t.d);
      var pips={2:[[2,4],[5,7]],5:[[1,3],[5,7],[3,5],[5,3],[1,7]],3:[[1,3],[3,5],[5,7]]}[n];pips.forEach(function(q){rect(px+q[0],py+q[1],1.4,1.4,c);});}
    function etagere(x,y,w){bloc(BOISC,x,y,w,4);[x+4,x+w-5].forEach(function(a){volume(BOIS,function(){mPoly([[a-1,y+4],[a+2,y+4],[a-1,y+10]]);});});}
    /* ombre d'un meuble sur le mur, décalée à l'opposé de la suspension */
    function ombreMur(x,y,w,h){var dx=clamp((x+w/2-132)/20,-5,5),dy=5,noir=rgb('#160a18'),i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+dx,y+j+dy,noir,.34);}
    function meubles(){
      ombreMur(94,44,42,5);ombreMur(94,70,42,5);ombreMur(36,28,22,28);ombreMur(193,66,18,17);ombreMur(72,22,16,32);ombreMur(147,30,43,46);ombreMur(146,99,68,8);ombreMur(217,122,22,18);
      tache(ROUE.x-6,ROUE.y+6,ROUE.r+4,ROUE.r+4,rgb('#160a18'),.7,4);
      /* étagères du fond */
      etagere(94,44,42);fiolette(101,43,rgb('#c85a9a'),rgb('#ee92c4'),0);fiolette(112,43,rgb('#4a9ad8'),rgb('#8cc8f0'),1);fiolette(122,43,rgb('#8a5ac8'),rgb('#b890e8'),2);fiolette(131,43,rgb('#46b868'),rgb('#86e0a0'),0);
      etagere(94,70,42);[[98,2],[124,0]].forEach(function(q){fiolette(q[0],69,rgb('#d89020'),rgb('#f8c858'),q[1]);});de(105,59,CHAT,5,K);de(116,59,ROUGE,3,BLANC);
      /* fer à cheval porte-bonheur et cadres */
      function fer(cx,cy){volume(OR,function(){for(var k=0;k<=16;k++){var an=PI*(0.78+k/16*1.44);mEllipse(cx+cos(an)*7,cy+sin(an)*7.6,2,2);}});[[-6,1],[6,1],[-4,-5],[4,-5],[0,-7.6]].forEach(function(p){point(cx+p[0],cy+p[1],K);});}
      fer(115,26);
      function cadre(x,y,w,h){bloc(OR,x,y,w,h);bloc(BOIS,x+2,y+2,w-4,h-4);rect(x+3,y+3,w-6,h-6,rgb('#c8b8a0'));}
      cadre(36,28,22,28);trefle(47,39,3.4,VERTF);
      cadre(193,66,18,17);de(197,69,CHAT,2,K);
      /* la banderole au trèfle entre la roue et l'étagère */
      volume(VERTF,function(){mPoly([[72,22],[88,22],[88,56],[80,50],[72,56]]);});rect(70,20,20,3,OR.b);trefle(80,33,3.2,T('#6a3c14','#c89030','#e8b848','#f8d878'));
      /* la fenêtre : embrasure et rebord (le ciel est peint après l'éclairage) */
      volume(PIERRE,function(){mEllipse(168,36,21,19);mPoly([[147,36],[189,36],[189,72],[147,72]]);});
      volume(BOIS,function(){mEllipse(168,36,18,16);mPoly([[150,36],[186,36],[186,69],[150,69]]);});
      bloc(BOISC,145,71,47,5);
      /* l'établi contre le mur, ses verreries et ses livres */
      [148,206].forEach(function(x){bloc(BOIS,x,101,5,20);});bloc(BOIS,153,108,53,3);
      bloc(BOISC,144,97,72,6);bloc(BOIS,146,103,68,4);[162,196].forEach(function(x){disque(x,105,1.4,1.4,OR.l);});
      fiolette(153,97,rgb('#46b868'),rgb('#86e0a0'),1);fiolette(164,97,rgb('#c85a9a'),rgb('#ee92c4'),2);
      [[173,ROUGE],[176,VERTF],[179,OR]].forEach(function(q,n){bloc(q[1],q[0],86+n,3,11-n);});
      bloc(FER,186,93,18,4);[[188,rgb('#d86890')],[193,rgb('#4a9ad8')],[198,rgb('#e0a020')]].forEach(function(q){bloc(VERRE_,q[0],83,4,11);rect(q[0]+1,87,2,6,q[1]);});
      fiolette(210,97,rgb('#8a5ac8'),rgb('#b890e8'),0);
      /* un sac et des bouteilles sous l'établi */
      volume(T('#3c2418','#6e4830','#8c6040','#a87c54'),function(){mEllipse(163,115,8,6);mPoly([[159,111],[167,111],[165,106],[161,106]]);});ligne(160,109,166,109,OR.d);
      fiolette(184,121,rgb('#4a9ad8'),rgb('#8cc8f0'),2);fiolette(193,121,rgb('#d89020'),rgb('#f8c858'),0);
      /* le pied de la roue */
      [[-1,54],[1,82]].forEach(function(q){volume(BOIS,function(){mCapsule(ROUE.x+q[0]*4,ROUE.y+8,q[1],125,3,2.6);});});bloc(BOIS,ROUE.x-20,123,40,4);
      /* le tas d'or et le coffre */
      tache(34,126,17,5,rgb('#140814'),.6,3);
      [[26,124],[33,125],[40,124],[29,121],[36,121],[33,117],[23,127],[44,127],[31,127],[38,128]].forEach(function(q){volume(OR,function(){mEllipse(q[0],q[1],4,2.6);});});
      tache(227,143,16,6,rgb('#140814'),.6,3);
      var COFFRE=T('#2a1018','#4c2420','#6c362a','#8a4c36');
      bloc(COFFRE,217,124,22,18);volume(COFFRE,function(){mEllipse(228,124,11,7);});rect(217,125,22,2,OR.d);bloc(OR,220,119,3,22);bloc(OR,233,119,3,22);bloc(OR,226,126,4,6);point(228,129,K);
      /* les appliques */
      [[28,58],[213,58]].forEach(function(q){bloc(FER,q[0]-1,q[1]-14,3,6);volume(FER,function(){mPoly([[q[0]-5,q[1]-9],[q[0]+5,q[1]-9],[q[0]+4,q[1]+8],[q[0]-4,q[1]+8]]);});});
      /* la suspension */
      ligne(132,15,132,20,FER.d,1.6);volume(VERTF,function(){mPoly([[126,20],[138,20],[147,31],[117,31]]);});rect(117,30,31,2,OR.b);
    }
    /* ce qui brille par soi-même : posé après l'éclairage */
    function lueurs(){
      /* le ciel de nuit */
      var CIEL=[emi('#182046'),emi('#222e5c'),emi('#2e4474'),emi('#46608c')];
      remplir(153,23,183,66,function(x,y,X,Y){var a=(x-168)/15,b=(y-36)/13.5;if(y<36&&a*a+b*b>1)return 0;var v=(y-23)/43*3.3,i=floor(v);return CIEL[min(3,i+(v-i>bayer(X,Y)?1:0))];});
      disque(175,33,4.6,4.6,emi('#e8ecd8'));disque(173,31.6,3.8,3.8,emi('#222e5c'));
      [[157,31],[162,45],[179,50],[156,55],[169,27]].forEach(function(p){point(p[0],p[1],emi('#cfd8ff'));});
      volume({o:emi('#10142e'),d:emi('#10142e'),b:emi('#161a38'),l:emi('#161a38')},function(){mPoly([[153,66],[153,56],[160,49],[167,56],[167,66]]);mPoly([[166,66],[166,59],[171,59],[171,52],[173,52],[173,59],[183,57],[183,66]]);},true);
      point(159,57,emi('#ffc860'));point(160,57,emi('#ffc860'));point(176,62,emi('#ffc860'));
      rect(167,23,2,43,BOIS.d);rect(153,44,30,2,BOIS.d);
      [[28,58],[213,58]].forEach(function(q){rect(q[0]-3,q[1]-7,7,13,emi('#ffb848'));rect(q[0]-2,q[1]-5,5,9,emi('#ffe49a'));rect(q[0],q[1]-7,1,13,FER.d);rect(q[0]-3,q[1],7,1,FER.d);});
      disque(132,32,6,2.4,emi('#fff0b8'));
      /* le clair de lune de la fenêtre, posé en biais sur le plancher */
      remplir(150,123,206,145,function(x,y,X,Y){var j=y-123,i=x-174+j*0.9;if(i<0||i>30||(i>13&&i<16)||(j>9&&j<11.5))return 0;var bord=min(1,min(i,30-i)/3,min(j,22-j)/3);melange(X,Y,rgb('#8ab0ff'),0.11*bord);return 0;});
      /* le faisceau de la suspension, à peine visible */
      for(var y=33;y<118;y++){var l=12+(y-33)*0.55;for(var x=round(132-l);x<=132+l;x++){var e=1-abs(x-132)/l;if(e*(1-(y-33)/90)>bayer(x,y)*0.9)teinte(x,y,rgb('#ffd890'),.055);}}
    }
    function peindreDecor(f){
      G.viser(f);rect(0,0,240,205,rgb('#241420'));
      murs();sol();meubles();
      G.eclairer(f,lum);
      lueurs();
    }
    /* premier plan : des porte-bonheur en gros plan dans les deux coins du bas. Tons sombres mais modelés, liseré chaud tourné vers la suspension ; rien ne monte là où le savant passe. */
    function peindrePremier(f){
      G.viser(f);
      var BOISP=T('#0e0610','#24101a','#341a22','#56302c'),VELOURS=T('#06120f','#0c241c','#123428','#22503a'),IVOIRE=T('#241a26','#6e5e68','#94828a','#c4aca0'),
          ORP=T('#2a1408','#6a4014','#966022','#d29a3c'),ROUGEP=T('#1c0610','#4a1220','#681c2a','#9a3638'),FEUILLE=T('#04120c','#0e3020','#18482c','#347044'),
          FEUILLE2=T('#030e09','#0a2418','#123822','#245436'),TERRE=T('#1a0a0c','#4a1e18','#682c20','#96482c'),CARTE=T('#201826','#80727e','#a8989a','#d0bcae'),VERREP=T('#101828','#24384e','#345068','#6a90a4');
      var CHAUD=rgb('#c89058'),ENCRE=rgb('#1c0c14'),SANG=rgb('#7a1c2a');
      function poly(t,pts){volume(t,function(){mPoly(pts);});}
      function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
      function piece(x,y){rond(ORP,x,y,6,2.6);ligne(x-4,y-2,x+1,y-2.4,CHAUD);ligne(x-2,y,x+2,y,ORP.d);}
      function pile(x,y,n){for(var i=0;i<n;i++)piece(x+(i%3===1?1:0),y-i*3);}
      /* un dé vu de trois quarts : trois faces, points en creux */
      function de(x,y,c,face,dessus){var h=c*0.42;
        poly({o:face.o,d:face.b,b:face.l,l:face.l},[[x,y],[x+h,y-h],[x+c+h,y-h],[x+c,y]]);
        poly(face,[[x,y],[x+c,y],[x+c,y+c],[x,y+c]]);
        poly({o:face.o,d:face.o,b:face.d,l:face.d},[[x+c,y],[x+c+h,y-h],[x+c+h,y+c-h],[x+c,y+c]]);
        var p={5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]}[dessus];
        p.forEach(function(q){rect(x+q[0]*c-.8,y+q[1]*c-.8,c>9?1.7:1.3,c>9?1.7:1.3,ENCRE);});
        disque(x+c*0.5+h*0.5,y-h*0.5,1.8,1,ENCRE);ligne(x+1,y,x+c-2,y,CHAUD);}
      /* un trèfle à quatre feuilles : quatre cœurs bien séparés, nervure claire et reflet */
      function quatre(x,y,r){[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(d){
          var ux=d[0]*r,uy=d[1]*r*0.72;
          volume(d[1]<0?FEUILLE:FEUILLE2,function(){mPoly([[x+d[0],y+d[1]*0.7],[x+ux*1.25,y+uy*0.35],[x+ux*0.4,y+uy*1.25]]);mEllipse(x+ux*1.08,y+uy*0.62,r*0.4,r*0.34);mEllipse(x+ux*0.62,y+uy*1.08,r*0.4,r*0.34);});
          ligne(x+d[0],y+d[1],x+ux*0.75,y+uy*0.75,d[1]<0?rgb('#4a8a50'):FEUILLE.b);if(d[1]<0)ligne(x+ux*0.95,y+uy*0.95,x+ux*1.2,y+uy*0.7,rgb('#86b866'));});
        disque(x,y,1,1,rgb('#5a8a4c'));}
      /* une carte à jouer penchée : coins et symbole */
      function carte(x,y,a,signe){var c=cos(a),n=sin(a),P=function(u,v){return [x+u*c-v*n,y+u*n+v*c];};
        poly(CARTE,[P(-6,-17),P(6,-17),P(7,-16),P(7,2),P(-7,2),P(-7,-16)]);
        var m=P(0,-8),k=P(-4,-14);
        if(signe==='c'){disque(m[0]-1.6,m[1]-1,1.9,1.9,SANG);disque(m[0]+1.6,m[1]-1,1.9,1.9,SANG);volume({o:SANG,d:SANG,b:SANG,l:SANG},function(){mPoly([[m[0]-3.4,m[1]],[m[0]+3.4,m[1]],[m[0],m[1]+4]]);},true);}
        else{var v=FEUILLE.b;disque(m[0],m[1]-2,1.9,1.9,v);disque(m[0]-2,m[1]+1,1.9,1.9,v);disque(m[0]+2,m[1]+1,1.9,1.9,v);ligne(m[0],m[1],m[0]+1,m[1]+4,v);}
        rect(k[0],k[1],1.6,2.4,signe==='c'?SANG:ENCRE);}

      /* ---- à gauche : le coin d'une table de jeu ---- */
      /* un bocal plein de pièces, au fond du coin */
      poly(VERREP,[[2,171],[6,167],[18,167],[22,171],[23,190],[1,190]]);
      [[6,184],[13,186],[19,183],[9,180],[16,179],[5,188],[14,181]].forEach(function(q){rond(ORP,q[0],q[1],4,2.4);});
      poly(BOISP,[[5,163],[19,163],[19,168],[5,168]]);ligne(6,163,17,163,CHAUD);ligne(3,172,3,187,rgb('#7aa0b0'));ligne(4,171,5,170,rgb('#b8d8e0'));
      /* les cartes en éventail derrière les pièces */
      carte(32,193,-0.42,'t');carte(38,192,-0.02,'c');carte(44,193,0.4,'t');
      /* le plateau : feutre vert, chant de bois, clous dorés */
      poly(VELOURS,[[-6,188],[55,188],[61,196],[-6,196]]);
      poly(BOISP,[[-6,196],[61,196],[61,201],[-6,201]]);poly(BOISP,[[-6,201],[54,201],[52,212],[-6,212]]);
      ligne(-1,188,54,188,rgb('#3c6a48'));ligne(0,196,60,196,CHAUD);[6,19,32,45].forEach(function(x){disque(x,198.5,1.2,1.2,ORP.b);point(x,198,ORP.l);});
      pile(9,193,3);pile(50,192,4);piece(58,194);
      de(20,188,11,IVOIRE,5);de(35,191,8,ROUGEP,3);
      piece(3,201);

      /* ---- à droite : un pot de trèfles et un fer à cheval cloué à une chaise ---- */
      /* le dossier de la chaise */
      volume(BOISP,function(){mCapsule(228,168,230,212,3.4,3.8);mCapsule(246,166,248,212,3.4,3.8);mCapsule(228,170,248,168,4.6,4.6);mEllipse(228,164,4,4);});
      ligne(226,162,230,161,CHAUD);ligne(231,166,240,165,CHAUD);
      volume(ORP,function(){for(var k=0;k<=18;k++){var an=PI*(-0.2+k/18*1.4);mEllipse(234+cos(an)*7.5,179+sin(an)*8.5,2.3,2.3);}});
      [[226.8,177],[228.6,185],[234,187.4],[239.4,185],[241.2,177]].forEach(function(q){disque(q[0],q[1],.9,.9,ENCRE);});ligne(226,180,229,186,CHAUD);
      /* la table basse et le pot */
      poly(BOISP,[[188,197],[246,194],[246,201],[188,202]]);poly(BOISP,[[193,202],[246,201],[246,212],[195,212]]);ligne(190,197,224,195.4,CHAUD);
      /* les tiges puis les feuilles, de l'arrière vers l'avant */
      [[198,172],[212,162],[224,174],[213,180]].forEach(function(q){volume(FEUILLE,function(){mCapsule(210,188,q[0],q[1],1.1,.8);});});
      quatre(212,163,7.4);quatre(197,173,6.6);quatre(225,175,6.4);
      poly(TERRE,[[199,186],[222,186],[219,199],[202,199]]);poly(TERRE,[[197,183],[224,183],[224,187],[197,187]]);ligne(198,183,222,183,CHAUD);ligne(201,188,203,197,rgb('#a85c38'));
      disque(210.5,192,3.6,3.6,ORP.o);disque(210.5,192,2.6,2.6,ORP.b);point(209.5,190.6,ORP.l);
      quatre(212,180,5.8);
      /* un dé et une carte oubliés sur le bois */
      de(228,196,7,IVOIRE,6);
      poly(CARTE,[[190,199],[198,196],[203,200],[195,203]]);disque(196.5,199.5,1.4,1,SANG);
    }

    /* ---------- les objets vivants ---------- */
    var SECTEURS=['#c8424a','#dc9e2e','#34925a','#3a7ac0','#7a4aaa','#d8ceba','#d46c2a','#24807a'].map(rgb),SOMBRE=['#902c3a','#a87020','#206a40','#285290','#563080','#a89c90','#9c4a1c','#145a5a'].map(rgb);
    function roue(angle,clignote,vite){
      var cx=ROUE.x,cy=ROUE.y,r=ROUE.r;
      disque(cx,cy,r+2.6,r+2.6,BOIS.o);disque(cx,cy,r+1.6,r+1.6,BOIS.l);disque(cx,cy,r,r,OR.d);
      remplir(cx-r,cy-r,cx+r,cy+r,function(x,y){var d=sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy));if(d>r-1.6)return 0;var a=((M.atan2(y-cy,x-cx)-angle)/PI2%1+1)%1*8,s=floor(a);
        if(!vite&&d>4&&(a-s)*d*0.79<0.9)return OR.b;return (x-cx)+(y-cy)>7?SOMBRE[s]:SECTEURS[s];});
      for(var i=0;i<12;i++){var an=i*PI2/12;point(cx+cos(an)*(r+0.4),cy+sin(an)*(r+0.4),(i+clignote)%3===0?emi('#fff6c8'):OR.o);}
      disque(cx,cy,4.2,4.2,OR.o);disque(cx,cy,3,3,OR.b);point(cx-1,cy-1,OR.l);
      volume(ROUGE,function(){mPoly([[cx-4,cy-r-6],[cx+4,cy-r-6],[cx,cy-r+3]]);});
    }
    function liquideFiole(cx,cy,r,niveau,pente){
      remplir(cx-r,cy-r,cx+r,cy+r,function(x,y){var a=x-cx,b=y-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*pente;return y>s+0.6?(a+b>r*0.5?POTIONF:POTION):y>s-0.5?POTIONC:0;});
    }
    /* la fiole qu'il tient : le col tourne, le liquide reste horizontal ; renvoie la bouche */
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x,y;
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      liquideFiole(cx,cy,r,niveau,clapot);
      for(var i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,POTIONC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }
    /* le guéridon et son erlenmeyer */
    function gueridon(t,eclat){
      var x=ERLEN.x,y=ERLEN.y,i,j;
      volume(BOIS,function(){mCapsule(x,y+5,x,y+14,2,2);mCapsule(x,y+14,x-7,y+17,1.8,1.4);mCapsule(x,y+14,x+7,y+17,1.8,1.4);mCapsule(x,y+14,x,y+18,1.8,1.4);});
      volume(BOISC,function(){mEllipse(x,y+3,12,3.6);});ligne(x-9,y+5,x+9,y+5,BOIS.o);
      volume(VERRE_,function(){mPoly([[x-2,y-16],[x+3,y-16],[x+3,y-10],[x+8,y+1],[x-7,y+1],[x-2,y-10]]);});
      var c=eclat>0.05?emi('#80f060'):POTION,cc=eclat>0.05?VERTC:POTIONC,h=5+round(eclat*3);
      for(j=0;j<h;j++){var lg=6-floor(j*0.55);for(i=-lg;i<=lg;i++)point(x+i+(i<0?1:0),y-j,j===h-1?cc:(i>2?POTIONF:c));}
      point(x-4,y-2,REFLET);point(x-3,y-4,REFLET);rect(x-2,y-17,6,1,REFLET);
      for(i=0;i<3;i++){var u=(t*(1.1+eclat)+i*0.37)%1;point(x-2+i*2+sin(u*8+i)*1.2,y-1-u*h,cc);}
    }
    /* le tonneau et le chat */
    function chat(t,patte,content){
      var x=CHATP.x,y=CHATP.y;
      volume(BOIS,function(){mEllipse(x,y+11,12,10);mPoly([[x-10,y+1],[x+10,y+1],[x+10,y+20],[x-10,y+20]]);});
      volume(BOISC,function(){mEllipse(x,y+1,10.5,3);});[y+5,y+16].forEach(function(q){ligne(x-11.5,q,x+11.5,q,FER.b,1.6);});ligne(x-4,y+5,x-4,y+19,BOIS.d);ligne(x+4,y+5,x+4,y+19,BOIS.d);
      volume(CHAT,function(){mEllipse(x,y-4,6,5);mEllipse(x-1,y-11.5,5.4,4.8);mPoly([[x-6,y-13],[x-6,y-19],[x-2,y-15]]);mPoly([[x+4,y-13],[x+4,y-19],[x,y-15]]);});
      point(x-5,y-16,rgb('#e88a9a'));point(x+3,y-16,rgb('#e88a9a'));
      if(content){[[-4,-11],[-3,-12],[-2,-11],[0,-11],[1,-12],[2,-11]].forEach(function(p){point(x+p[0],y+p[1],K);});}else{rect(x-4,y-13,2,2,emi('#e8c030'));rect(x+1,y-13,2,2,emi('#e8c030'));rect(x-3,y-13,1,2,K);rect(x+2,y-13,1,2,K);}
      point(x-1,y-10,rgb('#d86878'));point(x-2,y-9,K);point(x,y-9,K);
      rect(x-5,y-7.5,9,2,ROUGE.b);disque(x-1,y-5.4,1.6,1.6,OR.l);
      /* maneki-neko (Norman, 2026-12-26 : « sa patte doit aller vers l'avant, pas sur le côté ») : la patte reste levée à côté de la joue et se rabat VERS NOUS (elle descend et grossit, les coussinets disparaissent) */
      var m=(patte+1)/2,px=x+7.6-m*0.6,py=y-16.6+m*5.2;
      volume(CHAT,function(){mCapsule(x+4.5,y-4,x+7.8,y-11,2.2,1.9);mCapsule(x+7.8,y-11,px,py,1.9,1.9);});
      volume(CHAT,function(){mEllipse(px,py,2.5+m*1.2,3-m*0.3);});
      if(m<0.5){var rose=rgb('#e88a9a');rect(px-1,py,2,2,rose);point(px-1.6,py-1.6,rose);point(px,py-2,rose);point(px+1.4,py-1.6,rose);}
      else{point(px-1.4,py+1.6,CHAT.o);point(px+0.6,py+1.6,CHAT.o);}
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'admirer',d:4.4,x:146,y:164,face:0},
      {aller:[[134,142]]},
      {geste:'verser',d:5.2,x:134,y:142,face:-1.0},
      {aller:[[160,150],[183,147]]},
      {geste:'chat',d:4.6,x:183,y:147,face:1.05},
      {aller:[[176,166],[160,180]]},
      {geste:'saluer',d:3.6,x:160,y:180,face:0},
      {aller:[[80,178]]},
      {geste:'piece',d:5,x:80,y:178,face:0},
      {aller:[[50,160],[35,137]]},
      {geste:'roue',d:6.6,x:35,y:137,face:1.05},
      {aller:[[80,158],[146,164]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false};
    var gestes={
      admirer:[[0.25,{}],[0.6,{bas:2.6,md:[12,16,8],ty:-1,sourcil:-0.4}],[1.15,{bas:0,etir:1.06,md:[15,39,8],regard:[0.8,-0.9],ty:1.6,roulis:-0.12,sourcil:1.2,bouche:'o',yeux:'grand'},'r'],[1.9,{md:[16,40,8],roulis:0.14,regard:[0.9,-0.8],bouche:'o',yeux:'grand'}],
        [2.3,{bouche:'dents',yeux:'ouvert',mg:[-15,27,6],fg:'index',sourcil:1}],[2.75,{saut:3,mg:[-16,34,6],bouche:'rire',yeux:'joie',etir:1.08},'v'],[3.05,{saut:0,bas:2,etir:0.95,bouche:'rire',yeux:'joie'},'v'],[3.6,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[4.4,REPOS]],
      verser:[[0.3,{}],[0.75,{bas:2.2,md:[10,20,4],regard:[-0.6,0.6],ty:-1,froncer:0.4}],[1.35,{bas:0,penche:2.6,md:[17,37,10],wD:1,pf:-0.5,regard:[-1,0.8],yeux:'mi',bouche:'langue',froncer:0.8,mg:[-14,24,2]},'r'],
        [1.9,{md:[17,37,10],wD:1,pf:-1.95,regard:[-1,1],yeux:'mi',bouche:'langue',froncer:0.8,penche:2.8}],[2.9,{wD:1,pf:-2.1,penche:2.8,yeux:'mi',bouche:'langue',froncer:0.8,regard:[-1,1]}],
        [3.1,{wD:1,pf:-0.5,yeux:'grand',bouche:'o',froncer:-0.6,sourcil:1.6,saut:4,penche:-2.4,ta:-1.5,mg:[-20,36,2],etir:1.1},'v'],[3.45,{saut:0,bas:3,etir:0.92,penche:-2.4,yeux:'grand',bouche:'o',sourcil:1.6,mg:[-20,32,2],wD:0.5},'v'],
        [3.9,{bas:0,etir:1,penche:0,yeux:'joie',bouche:'rire',wD:0,mg:[-10,26,8],fg:'poing',pf:0.12,sourcil:1},'r'],[4.3,{mg:[-10,30,8],fg:'poing',yeux:'joie',bouche:'rire',saut:2},'v'],[4.6,{mg:[-10,22,8],fg:'poing',yeux:'joie',bouche:'rire',bas:1.5},'v'],[5.2,REPOS]],
      piece:[[0.3,{}],[0.7,{mg:[-15,22,9],fg:'poing',piece:true,regard:[-0.6,0.8],ty:-1,bouche:'dents'}],[1.05,{mg:[-15,18,9],fg:'poing',piece:true,bas:2.8,sourcil:-0.3,froncer:0.5,bouche:'plat',regard:[-0.5,0.6]}],
        [1.25,{mg:[-16,34,9],fg:'index',piece:false,bas:0,etir:1.06,regard:[-0.3,-1],sourcil:1.4,bouche:'o',ty:1.5},'v'],[2.0,{mg:[-16,26,9],fg:'ouverte',regard:[-0.2,-1],yeux:'grand',bouche:'o',ty:2,sourcil:1.4}],
        [2.55,{mg:[-17,27,9],fg:'ouverte',regard:[-0.3,-0.7],yeux:'grand',bouche:'o',ty:1}],[2.7,{mg:[-16,20,10],fg:'poing',bas:2.6,etir:0.94,yeux:'clos',bouche:'dents'},'v'],
        [3.2,{mg:[-16,25,10],fg:'poing',bas:0,etir:1,yeux:'ouvert',bouche:'plat',regard:[-0.7,0.4],froncer:0.6,ty:-1}],[3.6,{mg:[-17,30,11],fg:'ouverte',piece:true,yeux:'joie',bouche:'rire',roulis:0.2,sourcil:1.2,etir:1.05},'r'],
        [4.3,{mg:[-17,30,11],fg:'ouverte',piece:true,yeux:'joie',bouche:'rire',roulis:0.2,sourcil:1}],[5,REPOS]],
      saluer:[[0.25,{}],[0.55,{bas:2,mg:[-10,14,5],ty:-1}],[1.0,{bas:0,etir:1.05,mg:[-21,44,4],fg:'ouverte',roulis:-0.2,bouche:'rire',yeux:'joie',tx:-1},'r'],[1.35,{mg:[-15,45,4],roulis:-0.12,bouche:'rire',yeux:'joie'}],[1.7,{mg:[-22,43,4],roulis:-0.2,bouche:'rire',yeux:'joie'}],
        [2.05,{mg:[-15,45,4],roulis:-0.12,bouche:'rire',yeux:'joie'}],[2.4,{mg:[-22,43,4],bouche:'dents',yeux:'ouvert',saut:2.5},'v'],[2.7,{mg:[-18,30,4],bas:1.5,bouche:'dents'},'v'],[3.6,REPOS]],
      roue:[[0.3,{}],[0.8,{mg:[-14,36,10],fg:'ouverte',wG:1,sourcil:0.6,bouche:'dents',etir:1.04,regard:[0.8,-0.4]}],[1.15,{mg:[-14,44,8],fg:'ouverte',wG:1,bas:1.4,froncer:0.8,bouche:'plat',roulis:0.1}],[1.35,{mg:[-18,20,12],fg:'ouverte',wG:0,bas:2.6,penche:2,etir:0.95},'v'],
        [1.8,{mg:[-13,18,3],dface:-0.8,bouche:'o',yeux:'grand',sourcil:1.4,penche:0,regard:[0.8,-0.5]},'r'],[2.3,{mg:[-6,29,10],md:[10,25,9],fg:'poing',dface:-1.05,bas:2,bouche:'plat',yeux:'clos',froncer:1,ty:-1,regard:[0,0]}],[3.6,{mg:[-6,29,10],md:[10,25,9],fg:'poing',dface:-1.05,bas:2.6,bouche:'langue',yeux:'clos',froncer:1,ty:-1.5}],
        [3.9,{dface:-0.35,mg:[-12,26,8],md:[14,24,8],fg:'ouverte',yeux:'grand',bouche:'o',sourcil:1.8,bas:0,regard:[1,-0.6]},'v'],[4.4,{dface:-0.35,yeux:'grand',bouche:'o',sourcil:1.8,regard:[1,-0.6],bas:4,etir:0.9,mg:[-12,20,8],md:[14,22,8]}],
        [4.75,{dface:-1.05,saut:11,etir:1.14,mg:[-20,46,2],md:[19,44,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[5.15,{dface:-1.05,saut:0,bas:3.4,etir:0.9,mg:[-18,30,4],md:[17,30,6],fg:'poing',yeux:'joie',bouche:'rire'},'v'],
        [5.55,{dface:-1.05,saut:5,bas:0,etir:1.06,mg:[-20,43,2],md:[18,42,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[5.95,{dface:-1.05,saut:0,bas:2,mg:[-16,26,3],md:[16,26,6],yeux:'joie',bouche:'rire'},'v'],[6.6,REPOS]],
      chat:[[0.35,{}],[0.9,{penche:3.4,bas:2.4,mg:[-6,24,14],wG:1,fg:'ouverte',md:[16,22,0],regard:[0.9,0.8],roulis:0.16,bouche:'dents',sourcil:0.8},'r'],
        [1.3,{penche:3.6,wG:1,fg:'ouverte',yeux:'joie',bouche:'sourire',roulis:0.2,bas:2.4}],[2.9,{penche:3.6,wG:1,fg:'ouverte',yeux:'joie',bouche:'rire',roulis:0.12,bas:2.4}],
        [3.4,{penche:0,bas:0,wG:0,mg:[-7,31,9],fg:'index',yeux:'ouvert',bouche:'dents',regard:[0,0],roulis:-0.15,sourcil:1},'r'],[3.9,{mg:[-8,33,9],fg:'index',yeux:'mi',bouche:'dents',roulis:-0.15}],[4.6,REPOS]]
    };


    /* ---------- à chaque image ---------- */
    function animer(t,D,q){
      var f1=sin(t*PI2*round(D*1.3)/D),f2=sin(t*PI2*round(D*2.9)/D);
      tache(28,57,19+f1+f2*0.6,23+f1,rgb('#ffb040'),0.3,5);tache(213,57,18-f1*0.8+f2,22-f2,rgb('#ffb040'),0.28,5);tache(132,33,15+f2*0.5,8,rgb('#ffdc90'),0.26,4);
      /* des poussières dorées qui tombent dans le faisceau */
      for(var i=0;i<9;i++){var u=(t*round(D/9)/D+alea(i))%1,x=132+(alea(i+20)-0.5)*(20+u*50)+sin(u*PI2*2+i)*2,y=36+u*78;if(sin(u*PI)>0.45)melange(round((x+.5)*G.z),round((y+.5)*G.z),rgb('#ffe8b0'),0.55*sin(u*PI));}
      /* la lune scintille, les pièces aussi */
      [[157,31],[179,50],[169,27]].forEach(function(p,n){if(((t*round(D/3)/D)+n*0.33)%1<0.12)point(p[0],p[1],REFLET);});
      [[33,116],[228,128],[222,119],[29,121]].forEach(function(p,n){var v=((t*round(D/2.6)/D)+n*0.27)%1;if(v<0.16)etoile(p[0],p[1],v<0.04||v>0.12?1:2,ORC);});
    }
    /* les objets posés dans la salle, avec la profondeur de leur pied : celui qui est plus bas que le savant passe devant lui */
    function objets(t,D,q){
      var nom=q.nom,u=q.u,tours=0,vite=false;
      if(nom==='roue'&&u>1.25){var w=clamp((u-1.25)/2.7,0,1);tours=(1-pow2(1-w)*(1-w))*5;vite=w<0.45;}
      var eclat=nom==='verser'&&u>2.95?max(0,1-(u-2.95)/1.6):0,patte=sin(t*PI2*round(D/(nom==='chat'?0.6:1.8))/D);
      return [
        {y:126,x:ROUE.x,peindre:function(){roue(tours*PI2+PI/8,floor(t*(nom==='roue'&&u>1.25&&u<5.9?12:3)),vite);}},
        {y:139,x:ERLEN.x,peindre:function(){gueridon(t,eclat);}},
        {y:144,x:CHATP.x,peindre:function(){chat(t,patte,nom==='chat'&&u>1&&u<3.3);}}
      ];
    }
    /* les mains posées sur un objet (positions dans la salle) */
    function cibles(P,q){
      var nom=q.nom,u=q.u;
      if(nom==='verser'){P.cibleD=[ERLEN.x+12,ERLEN.y-21];P.devantD=true;}
      if(nom==='roue'){P.cibleG=[ROUE.x-19+sin(u*9)*(u>1.1&&u<1.3?3:0),ROUE.y-3];}
      if(nom==='chat'){var car=sin((u-1.1)*PI2*1.6);P.cibleG=[CHATP.x-4+car*3.2,CHATP.y-19+abs(car)*1.5];}
    }
    /* la main qui caresse repasse par-dessus le chat */
    function parDessus(P,q){
      if(q.nom==='chat'&&q.u>0.8&&q.u<3.2&&P.mains&&P.mains[0]){var m=P.mains[0];volume(style.gants,function(){mEllipse(m[0],m[1],3.8,2.6);mCapsule(m[0],m[1],m[0]+4,m[1]+1.6,1.6,1.4);mCapsule(m[0]-1,m[1]+1,m[0]+1.5,m[1]+2.6,1.5,1.3);});return true;}
      return false;
    }
    /* les effets des gestes, par-dessus tout */
    function effets(P,q,t,bouche,O){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(nom==='admirer'&&bouche&&u>1.3&&u<2.5){for(i=0;i<3;i++){var v=((u-1.3)*1.7+i/3)%1;if(v<0.6)etoile(bouche[0]-8+i*8,bouche[1]+1+i%2*5,v<0.15||v>0.45?1:2,ORC);}}
      if(nom==='verser'){
        if(u>1.75&&u<3.05&&bouche){
          var force=min(1,(u-1.75)/0.2),bx=bouche[0],by=bouche[1],ex=ERLEN.x,ey=ERLEN.y-17,n=30;
          for(i=0;i<=n*force;i++){var w=i/n,sx=mix(bx,ex,w),sy=mix(by,ey,w*w);point(sx,sy,POTION);point(sx+1,sy,((w*7-t*11)%1+1)%1<0.35?POTIONC:POTION);point(sx,sy+1,POTION);}
          if(force>=1)for(i=0;i<5;i++){var v2=(t*3.1+i/5)%1,an=i*1.3+0.4;point(ex+cos(an*2)*v2*7,ey-sin(v2*PI)*5,i%2?POTIONC:POTION);}
        }
        /* la petite explosion porte-bonheur, qui éclaire la salle en vert */
        if(u>2.95&&u<4.6){
          var a=(u-2.95)/1.65;
          tache(ERLEN.x,ERLEN.y-6,62,46,rgb('#70ff80'),0.42*(1-a),5);
          for(i=0;i<10;i++){var an2=i*2.4,r2=3+a*18*(0.5+alea(i)),cx=ERLEN.x+cos(an2)*r2*0.8,cy=ERLEN.y-22-a*26*(0.4+alea(i+5))+sin(an2)*3,ray=(4.8-a*4.3)*(0.6+alea(i+9)*0.6);
            if(ray>0.8){disque(cx,cy,ray,ray,emi(i%3?'#6ad86a':'#c0f89a'));disque(cx-ray*0.3,cy-ray*0.3,ray*0.45,ray*0.45,VERTC);}}
          if(a<0.25)tache(ERLEN.x,ERLEN.y-20,8+a*60,8+a*50,BLANC,0.75,4);
          if(a>0.3&&a<0.95)[[-12,-30],[9,-40],[15,-20]].forEach(function(p,k){etoile(ERLEN.x+p[0],ERLEN.y+p[1]-a*6,k===1?3:2,ORC);});
        }
      }
      if(nom==='piece'&&u>1.15&&u<2.72){
        var v3=(u-1.15)/1.57,cx2=q.x-19,cy2=q.y-36-sin(v3*PI)*50+v3*6,lg=abs(cos(u*19))*3.4+0.4;
        disque(cx2,cy2,lg+0.9,4.2,OR.o);disque(cx2,cy2,lg,3.2,OR.b);if(lg>1.6){point(cx2-1,cy2-1,OR.l);point(cx2,cy2-1,OR.l);point(cx2,cy2+1,OR.d);}
        if(v3>0.4&&v3<0.62)etoile(cx2+6,cy2-4,2,ORC);
      }
      if(nom==='piece'&&u>3.5&&u<4.5&&P.mains){var m0=P.mains[0];volume(OR,function(){mEllipse(m0[0],m0[1]-6,4,4);});point(m0[0],m0[1]-7,OR.l);point(m0[0]-1,m0[1]-6,VERTF.b);point(m0[0]+1,m0[1]-6,VERTF.b);point(m0[0],m0[1]-5,VERTF.b);etoile(m0[0]+6,m0[1]-11,(floor(u*9)%2)+1,ORC);etoile(m0[0]-7,m0[1]-3,2-(floor(u*9)%2),ORC);}
      if(nom==='roue'&&u>4.6&&u<6.3){
        var a3=(u-4.6)/1.7,COUL=[ORC,VERT,emi('#ff6a7a'),emi('#58c0ff'),REFLET];
        for(i=0;i<44;i++){var vx=(alea(i)-0.5)*90,x3=tx+vx*a3,y3=ty-18-sin(min(1,a3*2)*PI/2)*(8+alea(i+3)*30)+a3*a3*85*(0.5+alea(i+7)*0.6),c3=COUL[i%5];point(x3,y3,c3);point(x3+(floor(t*10+i)%2),y3+1,c3);}
      }
      if(nom==='chat'&&u>1.2&&u<3.6){
        for(i=0;i<3;i++){var v4=((u-1.2)*0.8-i*0.33);if(v4<0||v4>1)continue;var cx4=CHATP.x-6+i*7+sin(v4*7+i)*2,cy4=CHATP.y-26-v4*28,co=emi(v4>0.75?'#c85a6a':'#ff6a84');
          [[-2,-1],[-1,-2],[1,-2],[2,-1],[-2,0],[-1,-1],[0,-1],[1,-1],[2,0],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[0,2]].forEach(function(p){point(cx4+p[0],cy4+p[1],co);});point(cx4-1,cy4-1,REFLET);}
      }
      if(nom==='saluer'&&u>0.9&&u<2.4&&P.mains){var m1=P.mains[0];for(i=0;i<3;i++){var an4=-2.2-i*0.45,ph=(floor(u*8)%2);ligne(m1[0]+cos(an4)*(8+ph),m1[1]+sin(an4)*(8+ph),m1[0]+cos(an4)*(11+ph),m1[1]+sin(an4)*(11+ph),REFLET);}}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.16],fond:[134,182],vitesse:46,foulee:12,lumPerso:lumPerso,lumObjet:lum,lampeX:132,lisere:[34,20,6],ombre:rgb('#140814'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:2.6};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.drop=chance_;
})();
