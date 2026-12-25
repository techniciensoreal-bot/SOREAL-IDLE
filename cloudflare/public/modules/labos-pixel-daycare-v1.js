/* SOREAL IDLE — labos en pixel art, réglages du Labo de la garderie : la nounou-savante (petite et ronde, chignon, bonnet rose, tablier), la nursery claire et ses jouets, la ronde et ses gestes.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function daycare_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#6e3a2a','#a8664a','#c9845c','#e4a678'),CHEVEUX=T('#24100c','#3e1e16','#5a2e20','#80482e'),ROBE=T('#8a3458','#c45c86','#e883a8','#f8aac6'),
        TABLIER=T('#8a7890','#cfc4d4','#f2ecf2','#ffffff'),BOIS=T('#4a2a20','#8a5634','#b87a48','#d8a268'),BOISC=T('#6a4430','#c09060','#e0b47c','#f4d4a0'),
        BLEU=T('#24486a','#3c78a8','#5aa0d0','#8cc8ec'),ROUGE=T('#6a1c28','#b03444','#dc5058','#f4887c'),JAUNE=T('#7a5010','#c89018','#f0bc2c','#fce070'),
        VERT=T('#1e5030','#348050','#4ca868','#7ed090'),BLANCT=T('#76708a','#c4c0d0','#ebe8f0','#ffffff'),ROSE=T('#8a3a5c','#d0709a','#f298ba','#fcc4d8'),
        OURS=T('#4a2a18','#8a5628','#ae7438','#ce9856'),ACIER=T('#2c3448','#8894ac','#bcc6d8','#f0f4ff'),VIOLET=T('#3c2668','#62429c','#8860c4','#b08ce0');
    var BLANC=rgb('#fbf7fc'),NOIR=rgb('#24101c'),SOURCIL=rgb('#2e140e');
    var D=30;
    function per(p){return round(D/p)/D;} /* fréquence qui tombe juste sur la boucle */

    var style={peau:PEAU,cheveux:CHEVEUX,blouse:ROBE,chemise:BLANCT,noeud:T('#7a5010','#c89018','#f0bc2c','#fce070'),pantalon:T('#3a2050','#54307a','#6e449a','#9066bc'),
      souliers:T('#5a1c30','#963450','#c24c6a','#e47890'),gants:T('#8a6010','#c89818','#eec02c','#fadc68'),monture:T('#8a2458','#c8407c','#ec66a0','#fc9cc4'),stylo:ROUGE,nez:T('#7e4030','#b06a4e','#c9805a','#e8a67e'),
      carrure:{largeur:1.3,hauteur:0.9,tete:13,jambes:12.5,blouse:7},verre:[4,3.8],frange:0.6,
      touffes:[[1.5,0.5,6],[-1.5,0.5,6],[1.75,0.12,7],[-1.75,0.12,7],[1.95,-0.3,7],[-1.95,-0.3,7],[2.4,-0.35,8],[-2.4,-0.35,8],[2.9,-0.42,8],[-2.9,-0.42,8],[3.14,0.1,6]]};

    var SOL=116,LIT={x:50,y:106},TOUR={x:112,y:122},COFFRE={x:167,y:106},CHEVAL={x:209,y:120};

    var lum=G.lumiere([0.76,0.72,0.80],[
      {x:166,y:44,rx:96,ry:80,c:[0.34,0.28,0.12]},
      {x:150,y:152,rx:110,ry:48,c:[0.28,0.22,0.08]},
      {x:56,y:96,rx:60,ry:54,c:[0.20,0.10,0.10]},
      {x:110,y:170,rx:90,ry:40,c:[0.10,0.08,0.06]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.55+0.5,0.9,1.05),clamp(l[1]*0.55+0.5,0.88,1.02),clamp(l[2]*0.55+0.5,0.9,1.03)];}

    /* ---------- la salle ---------- */
    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function murs(){
      var M1=rgb('#8cc8c2'),M2=rgb('#98d2ca'),M3=rgb('#a8dcd2'),CLAIR=rgb('#d8f0e4');
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=10-cote*0.5;if(y<haut)return rgb('#5a3a58');
        var u=cote?x*2.6:x,m=((u%18)+18)%18;
        var lambris=y>bas-30-cote*0.5;
        if(lambris){var py=y-(bas-30-cote*0.5),mm=((u%14)+14)%14;
          if(py<3.4)return py<1.4?rgb('#fff4dc'):rgb('#c89c74');
          if(py>27+cote*0.3)return rgb('#c09470');
          if(mm<1.1)return rgb('#c8a47c');if(mm<2.2)return rgb('#fff2d8');return rgb('#f0d8b0');}
        var c=m<9?(cote?M1:M2):(cote?rgb('#80bcb8'):M3);
        /* petites étoiles et pois semés sur le papier peint */
        var i=floor(u/18),j=floor((y+(i%2)*11)/22),dx=m-4.5,dy=((y+(i%2)*11)%22)-11;
        if(abs(dx)+abs(dy)<2.6||(abs(dx)<0.6&&abs(dy)<4)||(abs(dy)<0.6&&abs(dx)<4))return CLAIR;
        if(alea(floor(x)*3+floor(y)*71)>.996)return CLAIR;
        return c;});
      /* coins, cimaise du plafond */
      ligne(21,10,21,SOL,rgb('#6aa4a4'),1.5);ligne(218,10,218,SOL,rgb('#6aa4a4'),1.5);
      bloc(BOISC,0,6,240,6);
      /* la guirlande de fanions */
      var COUL=[ROUGE,JAUNE,BLEU,VERT,ROSE];
      for(var k=0;k<15;k++){var x=2+k*16.4,yy=14+sin((x/240)*PI*3)*sin((x/240)*PI*3)*5;
        poly(COUL[k%5],[[x,yy],[x+11,yy+1],[x+5.5,yy+10]]);}
      for(var x2=0;x2<240;x2++)point(x2,13.5+sin((x2/240)*PI*3)*sin((x2/240)*PI*3)*5,rgb('#6a3c48'));
    }
    function sol(){
      var LAMES=[rgb('#d8a064'),rgb('#e0ac6e'),rgb('#cc945c'),rgb('#d4a268')],JOINT=rgb('#9a6840');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var d=y-44,u=(x-120)/d*8.4+40,i=floor(u),du=u-i,r=floor(d/(21+alea(i)*9)+alea(i+5)*3),r2=floor((d-1.3)/(21+alea(i)*9)+alea(i+5)*3);
        if(du*d/8.4<0.9||r!==r2)return JOINT;
        if(alea(floor(x*0.55)+floor(y*2.6)*97)>.93)return rgb('#c08850');
        if(du*d/8.4<2)return rgb('#ecbc80');
        return LAMES[floor(alea(i*19+r*3)*4)];});
      /* le grand tapis rond, en anneaux arc-en-ciel */
      [[86,28,'#7a4a86'],[84,27,'#e86a70'],[75,23.6,'#f4a24c'],[66,20.4,'#f8d45c'],[57,17.2,'#7cc878'],[48,14,'#5cb0d8'],[39,10.8,'#f4e4c4']].forEach(function(q){disque(120,164,q[0],q[1],rgb(q[2]));});
      for(var i=0;i<34;i++){var an=i*PI2/34;point(120+cos(an)*80,164+sin(an)*25.4,rgb('#fbe8d8'));}
      /* l'étoile au centre du tapis */
      var P=[];for(var k=0;k<10;k++){var a=-PI/2+k*PI/5,r=k%2?0.45:1;P.push([120+cos(a)*24*r,164+sin(a)*8.6*r]);}
      poly(T('#c8902c','#f0b840','#f8cc50','#fce48c'),P);
      for(var y=SOL;y<SOL+8;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#4a2030'),.32*(1-(y-SOL)/8));
    }
    function ombreMur(x,y,w,h){var i,j,n=rgb('#2a4058');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i-4,y+j+4,n,.22);}
    function biberonDeco(x,y,c){bloc(BLANCT,x-3,y-10,7,11);rect(x-2,y-6,5,5,c);bloc(ROSE,x-3,y-13,7,4);rect(x-1,y-16,3,4,rgb('#e8a070'));point(x-1,y-8,BLANC);}
    function etagere(x,y,w){bloc(BOISC,x,y,w,4);[x+3,x+w-4].forEach(function(a){poly(BOIS,[[a-1,y+4],[a+2,y+4],[a-1,y+10]]);});}
    function meubles(){
      /* la fenêtre : cadre blanc (le ciel est peint après l'éclairage) */
      ombreMur(143,26,48,44);ombreMur(28,62,54,6);ombreMur(32,24,26,24);ombreMur(146,92,44,26);ombreMur(88,44,8,70);
      bloc(BLANCT,142,24,50,48);bloc(BOISC,139,70,56,5);
      /* les rideaux */
      bloc(BOIS,134,20,66,4);disque(134,22,2.6,2.6,JAUNE.b);disque(200,22,2.6,2.6,JAUNE.b);
      poly(ROSE,[[136,24],[150,24],[146,44],[140,52],[143,74],[135,74]]);poly(ROSE,[[198,24],[184,24],[188,44],[194,52],[191,74],[199,74]]);
      [138,144,190,196].forEach(function(x){ligne(x,27,x+(x<170?-1:1),48,ROSE.d);});rect(139,51,5,3,JAUNE.b);rect(190,51,5,3,JAUNE.b);
      /* étagère des biberons au-dessus du berceau */
      etagere(28,66,54);biberonDeco(36,65,rgb('#fbf4e4'));biberonDeco(46,65,rgb('#f8c4d4'));
      rond(VERT,58,59,6,6);disque(58,53,2.4,2,VERT.l);
      bloc(ROUGE,67,57,9,9);bloc(JAUNE,69,49,8,8);rect(70,60,3,3,BLANC);rect(72,52,2,2,BLANC);
      /* un dessin d'enfant : maison et soleil */
      bloc(BOISC,30,22,28,26);rect(32,24,24,22,BLANC);
      rect(37,35,11,9,rgb('#e86a70'));[[36,35,42,29],[42,29,49,35]].forEach(function(l){ligne(l[0],l[1],l[2],l[3],rgb('#5a3a68'),1.4);});rect(41,39,3,5,rgb('#5a3a68'));
      disque(51,29,3,3,rgb('#f8c030'));for(var x=33;x<55;x++)point(x,44+(x%3===0?-1:0),rgb('#4ca868'));
      /* la toise : une girafe peinte */
      bloc(JAUNE,88,56,7,58);rond(JAUNE,90,51,7,6);poly(JAUNE,[[84,51],[78,56],[80,60],[88,57]]);ligne(89,45,88,40,JAUNE.o,1.4);ligne(94,46,95,41,JAUNE.o,1.4);disque(88,40,1.6,1.6,rgb('#8a5628'));disque(95,41,1.6,1.6,rgb('#8a5628'));
      poly(JAUNE,[[95,48],[101,45],[97,52]]);disque(88,50,1.1,1.3,NOIR);point(80,57,NOIR);ligne(96,58,96,100,rgb('#a8702c'),1.4);
      [[90,64],[92,75],[90,87],[92,99],[90,108]].forEach(function(p){disque(p[0],p[1],1.8,2.2,rgb('#a8702c'));});
    }
    /* ce qui brille par soi-même */
    function lueurs(){
      var CIEL=[emi('#78bcf0'),emi('#96d0f6'),emi('#bce4fa'),emi('#e4f6fc')];
      remplir(146,28,187,67,function(x,y,X,Y){var v=(y-28)/40*3.3,i=floor(v);return CIEL[min(3,i+(v-i>bayer(X,Y)?1:0))];});
      disque(176,38,6,6,emi('#fff0a0'));disque(175,37,4,4,emi('#fffbe0'));
      remplir(146,56,187,67,function(x,y){var h=59+sin(x*0.13)*3+sin(x*0.31)*1.5;return y>h+3?emi('#5aa858'):y>h?emi('#8cd070'):0;});
      rect(155,52,2,9,emi('#7a4a2c'));disque(156,50,5,5,emi('#4c9c50'));disque(154,48,2.6,2.6,emi('#74c468'));
      /* le clair du jour sur le plancher */
      remplir(130,122,196,146,function(x,y,X,Y){var j=y-122,i=x-150+j*0.8;if(i<0||i>36||(i>17&&i<19.5))return 0;var bord=min(1,min(i,36-i)/3,min(j,23-j)/3);melange(X,Y,rgb('#fff4c0'),0.22*bord);return 0;});
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#5a3a58'));murs();sol();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : les jouets en gros plan dans les deux coins ---------- */
    function peindrePremier(f){
      G.viser(f);
      var ENCRE=rgb('#2a1220');
      function cube(x,y,c,t,lettre){var h=c*0.32;
        poly({o:t.o,d:t.b,b:t.l,l:t.l},[[x,y],[x+h,y-h],[x+c+h,y-h],[x+c,y]]);bloc(t,x,y,c+1,c+1);
        poly({o:t.o,d:t.o,b:t.d,l:t.d},[[x+c,y],[x+c+h,y-h],[x+c+h,y+c-h],[x+c,y+c]]);
        rect(x+2,y+2,c-4,c-4,rgb('#f8ecd4'));
        var cx=x+c/2,cy=y+c/2,e=c*0.24,col=t.d;
        if(lettre==='A'){ligne(cx-e,cy+e,cx,cy-e,col,1.6);ligne(cx,cy-e,cx+e,cy+e,col,1.6);ligne(cx-e*.5,cy+1,cx+e*.5,cy+1,col,1.4);}
        else if(lettre==='B'){ligne(cx-e,cy-e,cx-e,cy+e,col,1.6);[-1,0,1].forEach(function(k){ligne(cx-e,cy+k*e,cx+e*.6,cy+k*e,col,1.4);});ligne(cx+e,cy-e*.7,cx+e,cy-e*.3,col,1.4);ligne(cx+e,cy+e*.3,cx+e,cy+e*.7,col,1.4);}
        else{for(var k=0;k<=12;k++){var an=PI*(0.3+k/12*1.4);rect(cx+cos(an)*e-.5,cy+sin(an)*e-.5,1.6,1.6,col);}}}
      /* à gauche : l'ours en peluche, les cubes, la balle */
      rond(OURS,13,178,13,13);rond(OURS,14,162,11,10);rond(OURS,4,154,4.6,4.6);rond(OURS,24,154,4.6,4.6);disque(4,154,2,2,ROSE.d);disque(24,154,2,2,ROSE.d);
      rond(BOISC,16,166,5.6,4.2);disque(16,164,2.2,1.6,ENCRE);ligne(16,165,16,168,ENCRE);ligne(13,168,16,169,ENCRE);ligne(16,169,19,168,ENCRE);
      disque(10,159,1.5,1.8,ENCRE);disque(21,159,1.5,1.8,ENCRE);point(9.6,158,BLANC);point(20.6,158,BLANC);
      poly(ROUGE,[[8,172],[14,175],[8,179]]);poly(ROUGE,[[21,172],[14,175],[21,179]]);disque(14.5,175.5,2,2,ROUGE.l);
      cube(2,188,15,BLEU,'B');cube(24,186,17,ROUGE,'A');cube(28,171,13,VERT,'C');
      rond(JAUNE,52,196,8.4,8.4);disque(52,196,8,3,ROUGE.b);disque(50,193,2.4,2,BLANC);
      /* à droite : le panier de jouets, le canard, les anneaux, la toupie */
      poly(BOIS,[[206,184],[244,184],[240,206],[210,206]]);
      for(var y=188;y<204;y+=4)for(var x=209+((y/4)%2)*3;x<238;x+=6)rect(x,y,3,2,BOIS.l);
      /* anneaux empilés */
      ligne(228,156,228,184,BOIS.o,2.4);[[182,11,VIOLET],[176.5,9.6,BLEU],[171,8.2,VERT],[166,6.8,JAUNE],[161.4,5.4,ROUGE]].forEach(function(q){rond(q[2],228,q[0],q[1],3.4);});rond(ROSE,228,155,3,3);
      rond(VIOLET,211,180,6,6);disque(209,178,1.6,1.6,VIOLET.l);
      bloc(BOIS,203,182,42,5);
      /* le canard de bain */
      rond(JAUNE,197,194,11,7.4);rond(JAUNE,192,184,6.6,6.2);poly(T('#8a3010','#d0601c','#f08428','#fcae58'),[[186,184],[179,186.4],[186,189]]);
      disque(190,182.6,1.3,1.5,ENCRE);point(189.6,182,BLANC);poly(JAUNE,[[195,192],[206,188],[204,196],[197,197]]);
      /* la toupie et un biberon couché */
      poly(ROSE,[[214,190],[228,190],[221,201]]);rond(BLEU,221,189,7.4,2.6);ligne(221,187,221,182,BOIS.o,1.6);ligne(215,192,227,192,BLANC);
      poly(BLANCT,[[170,199],[184,197],[185,203],[171,205]]);rect(173,200,9,3,rgb('#fbeed0'));bloc(ROSE,183,196,4,7);disque(188,199.5,1.8,1.6,rgb('#e8a070'));
    }

    /* ---------- les objets vivants ---------- */
    /* le mobile et les nuages sont peints avec les fonds vivants */
    function mobile(t){
      var cx=112,a=t*PI2*per(9),k;
      ligne(cx,11,cx,24,rgb('#8a5a48'));
      var bras=[[cos(a)*15,sin(a)*4,ROUGE],[cos(a+PI2/3)*15,sin(a+PI2/3)*4,JAUNE],[cos(a+PI2*2/3)*15,sin(a+PI2*2/3)*4,BLEU]];
      bras.sort(function(p,q){return p[1]-q[1];});
      for(k=0;k<3;k++){var b=bras[k],x=cx+b[0],y=25+b[1],bal=sin(t*PI2*per(2.6)+k*2)*1.4,yb=y+10+(b[2]===JAUNE?5:0);
        ligne(cx,24,x,y,BOIS.b,1.4);ligne(x,y,x+bal,yb,rgb('#8a5a48'));
        var P=[];for(var i=0;i<10;i++){var an=-PI/2+i*PI/5,r=i%2?2.4:5.4;P.push([x+bal+cos(an)*r,yb+4+sin(an)*r]);}
        poly(b[2],P);point(x+bal-1,yb+3,BLANC);}
      rond(BOIS,cx,24,2.4,2.2);
    }
    function nuages(t){
      for(var n=0;n<2;n++){
        var u=(t*per(n?31:19)+n*0.55)%1,x=136+u*62,y=34+n*11;
        [[0,0,5],[5,1,3.6],[-5,1.4,3.2],[2,-2,3.4]].forEach(function(q){remplir(max(146,x+q[0]-q[2]),y+q[1]-q[2],min(186,x+q[0]+q[2]),y+q[1]+q[2]*0.6,function(px,py){var a=px-x-q[0],b=py-y-q[1];return a*a+b*b*1.6<=q[2]*q[2]?emi(b>1?'#dceefc':'#ffffff'):0;});});
      }
      rect(166,28,2,40,BLANCT.d);rect(146,47,41,2,BLANCT.d);
    }
    /* le berceau et son pensionnaire : une petite épée en bonnet de nuit qui dort (et boit son lait) */
    function berceau(t,boit){
      var x=LIT.x,y=LIT.y,bal=sin(t*PI2*per(3.6))*1.2,i,souffle=sin(t*PI2*per(3))*0.7;
      [-22,22].forEach(function(d){bloc(BOIS,x+d-2,y-18,5,34);rond(JAUNE,x+d,y-20,3.4,3.4);});
      volume(BOIS,function(){mCapsule(x-26,y+17+bal,x,y+21,1.6,1.8);mCapsule(x,y+21,x+26,y+17-bal,1.8,1.6);});
      bloc(BLANCT,x-20,y-4,40,10);
      /* oreiller, poignée, garde et lame de l'épée couchée (la tête du côté de la nounou) */
      rond(ROSE,x+12,y-6,9,4.6);
      poly(ACIER,[[x+3,y-10-souffle],[x-15,y-8],[x-19,y-5],[x-15,y-2],[x+3,y-2]]);ligne(x,y-6,x-14,y-5.4,ACIER.o);
      rond(ACIER,x+10,y-9-souffle,7,6.4);
      bloc(JAUNE,x,y-14-souffle,4,14);
      /* le visage sur la garde de l'épée */
      if(boit){disque(x+12,y-10-souffle,1.2,1.5,NOIR);disque(x+7.4,y-10-souffle,1.2,1.5,NOIR);disque(x+9.6,y-6.6-souffle,1.6,1.6,NOIR);}
      else{ligne(x+14,y-10-souffle,x+11.4,y-9-souffle,NOIR);ligne(x+8.6,y-9-souffle,x+6,y-10-souffle,NOIR);ligne(x+11,y-6-souffle,x+9,y-6-souffle,NOIR);}
      disque(x+14.6,y-7-souffle,1.4,1,rgb('#f08a94'));
      /* le bonnet de nuit */
      poly(BLEU,[[x+16,y-13-souffle],[x+8,y-18-souffle],[x+4,y-13-souffle],[x+17,y-12-souffle]]);poly(BLEU,[[x+13,y-15-souffle],[x+22,y-13],[x+18,y-11]]);rond(BLANCT,x+22,y-11,2.6,2.6);
      /* la couverture */
      poly(VIOLET,[[x-2,y-9-souffle*.6],[x-20,y-7],[x-20,y+5],[x-1,y+5]]);ligne(x-3,y-8-souffle*.6,x-19,y-6,BLANC,1.6);
      [[-7,-2],[-13,1],[-17,-3]].forEach(function(p){etoile(x+p[0],y+p[1],1,emi('#ffe070'));});
      /* les barreaux devant */
      bloc(BOISC,x-21,y+3,43,4);for(i=-17;i<=17;i+=7)bloc(BOISC,x+i-1,y+6,3,9);bloc(BOISC,x-21,y+14,43,4);
    }
    /* la table basse et la tour de cubes */
    function tourCubes(pose,vacille,chute){
      var x=TOUR.x,y=TOUR.y;
      [-13,13].forEach(function(d){bloc(BOIS,x+d-2,y+3,4,15);});bloc(BOISC,x-17,y,35,5);
      function c(cx,cy,t){bloc(t,cx-4.5,cy-4.5,10,10);rect(cx-2,cy-2,5,5,rgb('#f8ecd4'));point(cx,cy,t.d);point(cx-1,cy+1,t.d);point(cx+1,cy+1,t.d);}
      c(x-1,y-5,BLEU);c(x+1+vacille*0.5,y-14,ROUGE);
      if(pose){if(chute<=0)c(x-1+vacille,y-23,JAUNE);else{var u=min(1,chute),cx=x-1-u*18,cy=y-23+u*u*42-sin(u*PI)*9-(chute>1?abs(sin((chute-1)*7))*6*max(0,1.6-chute):0);c(cx,cy,JAUNE);}}
      rond(VERT,x+13,y-4,3.6,3.8);
    }
    /* le coffre à jouets et son diable à ressort */
    function coffre(ouvre,saute,t){
      var x=COFFRE.x,y=COFFRE.y;
      if(ouvre>0){
        poly(BLEU,[[x-17,y-4],[x+17,y-4],[x+14,y-4-13*ouvre],[x-14,y-4-13*ouvre]]);
        rect(x-15,y-5,31,4,rgb('#4a2030'));
      }
      if(saute>0){
        var bal=sin(t*26)*saute*2.4*(saute<1.05?1:0),h=saute*24,i;
        for(i=0;i<6;i++){var yy=y-3-h*i/6;ligne(x+(i%2?5:-5),yy,x+(i%2?-5:5)+bal*i/6,yy-h/6,rgb('#3c4460'),2.6);ligne(x+(i%2?5:-5),yy-1,x+(i%2?-5:5)+bal*i/6,yy-h/6-1,rgb('#e8eefc'));}
        var tx=x+bal,ty=y-9-h;
        rond(BLANCT,tx,ty,7,6.6);poly(VERT,[[tx-7,ty-4],[tx-12,ty-12],[tx-1,ty-8]]);poly(ROUGE,[[tx+7,ty-4],[tx+12,ty-12],[tx+1,ty-8]]);poly(JAUNE,[[tx-4,ty-6],[tx,ty-15],[tx+4,ty-6]]);
        [[-12,-12],[12,-12],[0,-15]].forEach(function(p){disque(tx+p[0],ty+p[1],1.6,1.6,rgb('#fce070'));});
        disque(tx-2.6,ty-1,1,1.3,NOIR);disque(tx+2.6,ty-1,1,1.3,NOIR);disque(tx,ty+1.4,1.6,1.4,rgb('#e04050'));ligne(tx-3,ty+3.4,tx,ty+4.6,NOIR);ligne(tx,ty+4.6,tx+3,ty+3.4,NOIR);
        rond(VIOLET,tx,ty+7,6,2.6);
      }
      bloc(ROUGE,x-18,y-3,37,17);bloc(JAUNE,x-18,y-3,37,4);[x-12,x+9].forEach(function(a){bloc(JAUNE,a,y+1,4,13);});
      var P=[];for(var k=0;k<10;k++){var an=-PI/2+k*PI/5,r=k%2?2:4.4;P.push([x+cos(an)*r,y+7+sin(an)*r]);}poly(JAUNE,P);
      if(ouvre<=0){poly(BLEU,[[x-19,y-4],[x-14,y-10],[x+15,y-10],[x+20,y-4]]);ligne(x-13,y-9,x+13,y-9,BLEU.l);}
    }
    /* le cheval à bascule, qui penche autour de ses patins */
    function cheval(a){
      var x=CHEVAL.x,y=CHEVAL.y,c=cos(a),n=sin(a),px=x,py=y+22;
      function p(u,v){var dx=u,dy=v-22;return [px+dx*c-dy*n+a*14,py+dx*n+dy*c];}
      function cap(t,u1,v1,u2,v2,r1,r2){var A=p(u1,v1),B=p(u2,v2);volume(t,function(){mCapsule(A[0],A[1],B[0],B[1],r1,r2);});}
      function po(t,pts){poly(t,pts.map(function(q){return p(q[0],q[1]);}));}
      var i,pts=[];for(i=0;i<=8;i++){var u=-24+i*6;pts.push([u,21-pow2(u/24)*8]);}
      for(i=0;i<8;i++)cap(BLEU,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],1.8,1.8);
      cap(BOIS,-9,6,-15,18,2.4,1.8);cap(BOIS,9,6,15,18,2.4,1.8);
      cap(BLANCT,-9,2,9,2,7.4,7.4);
      cap(BLANCT,-7,0,-13,-13,4.4,3.6);cap(BLANCT,-13,-14,-21,-9,4.6,3);
      po(BLANCT,[[-13,-19],[-10,-24],[-8,-17]]);
      cap(ROSE,-9,-16,-4,-4,2.8,2.2);cap(ROSE,-12,-19,-9,-16,2,2.8);cap(ROSE,12,0,18,10,3,1.6);
      po(ROUGE,[[-4,-6],[6,-6],[8,3],[-6,3]]);po(JAUNE,[[-6,3],[8,3],[8,5],[-6,5]]);
      var oe=p(-15,-13),nz=p(-21,-9);disque(oe[0],oe[1],1.2,1.5,NOIR);point(oe[0]-.4,oe[1]-.8,BLANC);point(nz[0],nz[1],ROSE.o);
      var r1=p(-19,-9),r2=p(-3,-7);ligne(r1[0],r1[1],r2[0],r2[1],ROUGE.d,1.4);
      var t1=p(0,3);[[-4,2],[3,0],[1,6]].forEach(function(q){disque(t1[0]+q[0],t1[1]+q[1]+2,1.1,1.1,BLANCT.d);});
    }
    function pow2(v){return v*v;}
    /* le biberon qu'elle tient ; renvoie la tétine */
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),nx=-uy,ny=ux,i;
      function P(a,b){return [cx+ux*a+nx*b,cy+uy*a+ny*b];}
      var bas=P(-4.4,0),haut=P(3,0);
      volume(BLANCT,function(){mCapsule(bas[0],bas[1],haut[0],haut[1],4.4,4.4);});
      for(i=-4;i<=1.4;i+=0.8){var a=P(i,-3),b=P(i,3);ligne(a[0],a[1],b[0],b[1],i>0.6?rgb('#ffffff'):rgb('#fbe6c4'));}
      [-2.6,-0.6].forEach(function(k){var a=P(k,1),b=P(k,3);ligne(a[0],a[1],b[0],b[1],rgb('#c8a0b0'));});
      var c1=P(6,-3.4),c2=P(6,3.4),n1=P(7,0),n2=P(10.4,0);
      volume(ROSE,function(){mCapsule(c1[0],c1[1],c2[0],c2[1],1.8,1.8);});
      volume(T('#8a4a30','#c87a50','#eca070','#fcc498'),function(){mCapsule(n1[0],n1[1],n2[0],n2[1],2,1.2);});
      var g=P(-1,-2.4);point(g[0],g[1],emi('#ffffff'));
      return P(11,0);
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'chanson',d:5,x:118,y:178,face:0},
      {aller:[[98,162],[93,142]]},
      {geste:'biberon',d:6,x:93,y:142,face:-0.8},
      {aller:[[118,154],[142,146]]},
      {geste:'tour',d:6,x:142,y:146,face:-0.9},
      {aller:[[150,158],[154,150]]},
      {geste:'boite',d:5,x:152,y:150,face:0.35},
      {aller:[[176,146]]},
      {geste:'cheval',d:5.4,x:176,y:146,face:1.0},
      {aller:[[170,170],[118,178]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      /* elle danse en se balançant et chante, le biberon en guise de micro */
      chanson:[[0.3,{}],[0.75,{md:[7,30,11],pf:-0.5,mg:[-18,24,3],yeux:'joie',bouche:'o',roulis:-0.18,tx:-1.6,sourcil:1}],[1.3,{md:[7,30,11],pf:-0.5,mg:[-19,34,3],bouche:'rire',yeux:'joie',roulis:0.18,tx:1.6,saut:3},'v'],
        [1.85,{mg:[-18,22,3],bouche:'o',yeux:'joie',roulis:-0.18,tx:-1.6,saut:0,bas:1.6},'v'],[2.4,{mg:[-19,34,3],bouche:'rire',roulis:0.18,tx:1.6,saut:3,bas:0},'v'],[2.95,{mg:[-18,22,3],bouche:'o',roulis:-0.18,tx:-1.6,saut:0,bas:1.6},'v'],
        [3.5,{mg:[-18,40,3],bouche:'rire',roulis:0.16,tx:1.2,saut:4,bas:0,dface:-0.5},'v'],[4.1,{mg:[-18,40,3],bouche:'rire',yeux:'joie',dface:0.4,saut:0,bas:1},'r'],[5,REPOS]],
      /* le biberon de l'épée endormie */
      biberon:[[0.35,{}],[0.9,{md:[12,22,12],pf:-0.6,bouche:'o',sourcil:1,regard:[-0.6,0.5]}],[1.6,{bas:1,penche:0.6,wD:1,pf:-1.3,md:[14,18,12],yeux:'ouvert',bouche:'sourire',regard:[-1,0.6],roulis:-0.12,mg:[-12,18,6]},'r'],
        [2.4,{wD:1,pf:-1.4,yeux:'joie',bouche:'rire',roulis:-0.16,bas:1.4}],[3.5,{wD:1,pf:-1.45,yeux:'joie',bouche:'sourire',roulis:-0.06,bas:0.8}],
        [4.0,{wD:0,pf:0.2,penche:0,bas:0,md:[13,22,9],mg:[-6,28,11],fg:'index',yeux:'mi',bouche:'o',roulis:0.14,sourcil:0.8}],[4.8,{mg:[-5,31,11],fg:'index',yeux:'clos',bouche:'o',roulis:0.18}],[6,REPOS]],
      /* la tour de cubes : elle pose le dernier, il tombe */
      tour:[[0.3,{}],[0.9,{mg:[-16,24,9],fg:'poing',bouche:'langue',froncer:0.6,regard:[-1,0.3]}],[1.9,{wG:1,fg:'poing',bouche:'langue',yeux:'mi',froncer:0.8,penche:1.6,regard:[-1,0.6]},'r'],[2.5,{wG:1,fg:'poing',yeux:'mi',bouche:'langue',froncer:0.8,penche:1.8,regard:[-1,0.6]}],
        [2.9,{wG:0,mg:[-20,30,4],fg:'ouverte',bouche:'rire',yeux:'joie',froncer:0,penche:0,saut:2},'v'],[3.3,{mg:[-18,28,4],yeux:'grand',bouche:'o',sourcil:1.8,saut:0,penche:-2,regard:[-1,0.4]},'v'],
        [3.9,{yeux:'grand',bouche:'o',sourcil:1.8,penche:-2.4,bas:3,etir:0.93,mg:[-18,36,2],md:[19,30,4],regard:[-1,1]},'v'],[4.6,{yeux:'joie',bouche:'rire',penche:0,bas:0,etir:1,mg:[-6,36,12],fg:'ouverte',roulis:0.2,sourcil:1},'r'],[5.2,{yeux:'joie',bouche:'rire',mg:[-7,34,12],roulis:-0.16}],[6,REPOS]],
      /* le diable à ressort : grand sursaut, puis fou rire */
      boite:[[0.3,{}],[0.8,{md:[12,22,9],regard:[1,0],roulis:0.14,bouche:'o',sourcil:0.8}],[1.35,{regard:[1,-0.2],roulis:0.2,bouche:'sourire',tx:2,penche:1}],
        [1.55,{saut:10,etir:1.16,yeux:'grand',bouche:'o',sourcil:2,mg:[-21,42,0],md:[20,40,2],penche:-2.6,roulis:-0.2,regard:[1,-0.5]},'v'],[2.0,{saut:0,bas:3.4,etir:0.9,yeux:'grand',bouche:'o',sourcil:2,mg:[-19,30,3],penche:-3,regard:[1,-0.5]},'v'],
        [2.6,{bas:1,etir:1,yeux:'clos',bouche:'o',mg:[-4,27,11],fg:'ouverte',md:[13,24,9],penche:-1,roulis:0}],[3.2,{yeux:'joie',bouche:'rire',mg:[-8,24,11],saut:1.6,bas:0,sourcil:1,penche:0},'v'],[3.6,{yeux:'joie',bouche:'rire',saut:0,bas:1.4},'v'],[4.0,{yeux:'joie',bouche:'rire',saut:1.6,bas:0},'v'],[5,REPOS]],
      /* elle lance le cheval à bascule et applaudit */
      cheval:[[0.3,{}],[0.8,{mg:[-10,24,14],wG:1,fg:'ouverte',penche:2.4,bas:1.6,regard:[1,0.5],bouche:'dents'}],[1.15,{wG:1,penche:3.4,bas:2.4,mg:[-8,22,15],froncer:0.6,bouche:'plat'}],[1.4,{wG:0,penche:0,bas:0,mg:[-12,30,8],yeux:'grand',bouche:'o',sourcil:1.4,regard:[1,0]},'v'],
        [2.0,{fiole:false,fd:'ouverte',mg:[-4,29,12],md:[4,29,12],yeux:'joie',bouche:'rire'},'v'],[2.3,{fiole:false,fd:'ouverte',mg:[-11,30,11],md:[11,30,11],yeux:'joie',bouche:'rire',saut:2},'v'],[2.6,{fiole:false,fd:'ouverte',mg:[-3,29,12],md:[3,29,12],yeux:'joie',bouche:'rire',saut:0},'v'],
        [2.9,{fiole:false,fd:'ouverte',mg:[-11,30,11],md:[11,30,11],yeux:'joie',bouche:'rire',saut:2},'v'],[3.2,{fiole:false,fd:'ouverte',mg:[-3,29,12],md:[3,29,12],yeux:'joie',bouche:'rire',saut:0},'v'],
        [3.9,{fiole:false,fd:'ouverte',mg:[-18,44,3],md:[18,44,3],yeux:'joie',bouche:'rire',saut:5,etir:1.08},'v'],[4.4,{fiole:false,fd:'ouverte',mg:[-18,30,4],md:[18,30,4],yeux:'joie',bouche:'rire',saut:0,bas:2},'v'],[5.4,REPOS]]
    };

    function animer(t,Dur,q){
      D=Dur;
      nuages(t);mobile(t);
      /* poussières dans le soleil */
      for(var i=0;i<10;i++){var u=(t*per(9)+alea(i))%1,x=132+alea(i+20)*46+u*14,y=72+u*68;if(sin(u*PI)>0.4)melange(round((x+.5)*G.z),round((y+.5)*G.z),rgb('#fffbe0'),0.75*sin(u*PI));}
    }
    function objets(t,Dur,q){
      D=Dur;
      var nom=q.nom,u=q.u;
      var boit=nom==='biberon'&&u>1.6&&u<3.6;
      var pose=nom==='tour'&&u>2.45&&u<5.4,vac=0,chute=0;
      if(pose){if(u<3.15)vac=sin((u-2.45)*16)*(u-2.45)*4;else chute=(u-3.15)/0.75;}
      var ouvre=0,saute=0;
      if(nom==='boite'){if(u>1.3&&u<4.6){ouvre=clamp((u-1.3)/0.15,0,1)*clamp((4.6-u)/0.3,0,1);saute=u<1.42?0:u<1.65?(u-1.42)/0.23*1.25:u<1.9?1.25-(u-1.65):u<3.9?1:clamp(1-(u-3.9)/0.5,0,1);}}
      var a=sin(t*PI2*per(3))*0.035;
      if(nom==='cheval'&&u>1.15){var env=clamp((u-1.15)/0.3,0,1)*clamp((5.2-u)/2.6,0,1);a+=sin((u-1.15)*4.6)*0.3*env;}
      return [
        {y:128,x:LIT.x,peindre:function(){berceau(t,boit);}},
        {y:139,x:TOUR.x,peindre:function(){tourCubes(pose,vac,chute);}},
        {y:121,x:COFFRE.x,peindre:function(){coffre(ouvre,saute,t);}},
        {y:142,x:CHEVAL.x,peindre:function(){cheval(a);}}
      ];
    }
    function cibles(P,q){
      var nom=q.nom,u=q.u;
      if(nom==='biberon'){P.cibleD=[LIT.x+27+sin(u*7)*(u>2&&u<3.5?1:0),LIT.y+9];P.devantD=true;}
      if(nom==='tour'){P.cibleG=[TOUR.x+2,TOUR.y-25];}
      if(nom==='cheval'){var pouss=clamp((u-1.15)/0.25,0,1);P.cibleG=[CHEVAL.x-18+pouss*5,CHEVAL.y-6];}
    }
    /* le bonnet, le chignon, le tablier et les sourcils, posés sur le pantin */
    function parDessus(P,q){
      if(!P.tete)return;
      var s=P.s,th=P.th,ct=cos(th),st=sin(th),R=style.carrure.tete*s,hx=P.tete[0],hy=P.tete[1],rx=R*1.02,ry=R*0.94,mains=P.mains||[];
      function libre(x,y){for(var i=0;i<mains.length;i++){var m=mains[i];if(!m)continue;var dx=x-m[0],dy=y-m[1];if(dx*dx+dy*dy<26*s*s)return false;if(i===1&&P.fiole){dy=y-(m[1]-6.6*s);if(dx*dx+dy*dy<50*s*s)return false;}}return true;}
      /* le tablier */
      if(ct>-0.1){
        var hh=style.carrure.jambes-P.bas*0.7+P.saut,cx=P.x+st*9*s,top=P.y-(hh+9)*s*0.9,bas=P.y-(hh-5.4)*s*0.9,k=max(0.3,ct),ch=top-7*s;
        var masque=function(x,y){var v=(y-top)/(bas-top);if(v<0||v>1)return false;var l=(8.6+v*4.2)*k*s;return abs(x-cx)<=l&&!(v>0.86&&abs(x-cx)>l-(v-0.86)*18)&&libre(x,y);};
        volume(TABLIER,function(){var p=1/G.z,x,y;for(y=top;y<=bas;y+=p)for(x=cx-13*s;x<=cx+13*s;x+=p)if(masque(x,y))mEllipse(x,y,p*.5,p*.5);
          for(y=ch;y<top;y+=p)for(x=cx-5.8*k*s;x<=cx+5.8*k*s;x+=p)if(libre(x,y)&&y>hy+ry)mEllipse(x,y,p*.5,p*.5);});
        for(var x=cx-8.6*k*s;x<=cx+8.6*k*s;x++)if(libre(x,top+1))point(x,top+1,ROSE.b);
        /* la poche au canard */
        var py=top+(bas-top)*0.42;
        if(libre(cx,py+2)){rect(cx-4*k,py,8*k+1,1,TABLIER.d);disque(cx,py+4,2.8*k,2,JAUNE.b);disque(cx-1.6*k,py+2.2,1.5*k+.3,1.5,JAUNE.b);point(cx-3.4*k,py+2.6,rgb('#e8641c'));point(cx-2*k,py+1.6,NOIR);}
      }
      /* le bonnet rose et son revers, le chignon au-dessus */
      var bx=hx-st*1.6,sommet=hy-ry;
      function sphere(a,e,g){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*g,y:hy-sin(e)*ry*g,z:cos(az)*cos(e)};}
      volume(ROBE,function(){var p=1/G.z,x,y;for(y=sommet-3*s;y<=hy-ry*0.5;y+=p)for(x=bx-rx-2;x<=bx+rx+2;x+=p){var a=(x-bx)/(rx+1.4),b=(y-(hy-ry*0.34))/(ry*0.82+0.6);if(a*a+b*b<=1&&y<hy-ry*0.64+a*a*ry*0.22&&libre(x,y))mEllipse(x,y,p*.5,p*.5);}});
      volume(BLANCT,function(){var i;for(i=-8;i<8;i++){var a=i/8,b=(i+1)/8;mCapsule(bx+a*(rx+0.4),hy-ry*0.64+a*a*ry*0.24,bx+b*(rx+0.4),hy-ry*0.64+b*b*ry*0.24,1.9*s,1.9*s);}});
      var ch2=sphere(PI,1.0,1.1),lag=P.marche?sin(P.saut)*0.6:0;
      volume(CHEVEUX,function(){mEllipse(ch2.x,sommet-4.6*s-lag,6*s,5.4*s);});
      point(ch2.x-3,sommet-7*s-lag,CHEVEUX.l);point(ch2.x-2,sommet-8*s-lag,CHEVEUX.l);ligne(ch2.x-2,sommet-3*s-lag,ch2.x+3,sommet-5*s-lag,CHEVEUX.o);
      volume(JAUNE,function(){mEllipse(ch2.x+4*s,sommet-1.6*s,2.2*s,2.2*s);});
      /* sourcils bruns à la place des roux, et une boucle d'oreille */
      (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],SOURCIL);});
      [-1,1].forEach(function(g){var o=sphere(g*1.62,-0.3,1.04);if(o.z>-0.1&&libre(o.x,o.y))disque(o.x,o.y+1.5,1.4,1.4,emi('#ffd84a'));});
    }
    function coeur(cx,cy,c){[[-2,-1],[-1,-2],[1,-2],[2,-1],[-2,0],[-1,-1],[0,-1],[1,-1],[2,0],[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1],[0,2]].forEach(function(p){point(cx+p[0],cy+p[1],c);});point(cx-1,cy-1,emi('#ffffff'));}
    function note(x,y,c){disque(x,y,2,1.6,c);rect(x+1,y-7,1,7,c);rect(x+1,y-7,4,2,c);}
    function zzz(x,y,l,c){rect(x,y,l,1,c);ligne(x+l-1,y,x,y+l-1,c);rect(x,y+l-1,l,1,c);}
    function effets(P,q,t,bouche,O){
      var nom=q.nom,u=q.u,i,v;
      var boit=nom==='biberon'&&u>1.6&&u<3.6;
      if(!boit)for(i=0;i<3;i++){v=(t*per(3.4)+i/3)%1;if(v>0.05&&v<0.9)zzz(LIT.x+4+v*12+sin(v*8)*2,LIT.y-22-v*30,3+floor(v*3),rgb(v<0.5?'#3c5aa8':'#5a7cc4'));}
      if(boit){for(i=0;i<4;i++){v=(u*1.4+i/4)%1;point(LIT.x+12+sin(v*9+i)*3,LIT.y-15-v*14,emi('#ffffff'));point(LIT.x+13+sin(v*9+i)*3,LIT.y-15-v*14,emi('#bfe4ff'));}}
      if(nom==='biberon'&&u>2.2&&u<4.2)for(i=0;i<3;i++){v=(u-2.2)*0.75-i*0.28;if(v>0&&v<1)coeur(LIT.x-2+i*11+sin(v*7+i)*2,LIT.y-22-v*30,emi('#ff6a94'));}
      if(nom==='chanson'&&u>0.8&&u<4.2)for(i=0;i<5;i++){v=((u-0.8)*0.62+i*0.2)%1;var sens=i%2?1:-1;if(v<0.9&&u-0.8>v)note(P.tete[0]+sens*(17+v*16)+sin(v*9)*3,P.tete[1]+8-v*30,emi(['#e8487c','#3c88d8','#f09c18','#48a85c','#8a50c8'][i]));}
      if(nom==='tour'&&u>2.45&&u<3.2&&P.mains){etoile(TOUR.x+9,TOUR.y-30,(floor(u*9)%2)+1,emi('#ffd84a'));}
      if(nom==='tour'&&u>3.85&&u<4.5){v=(u-3.85)/0.65;for(i=0;i<5;i++){var an=PI+i*PI/4;point(TOUR.x-19+cos(an)*v*10,TOUR.y+17+sin(an)*v*6,rgb('#f8e4c0'));point(TOUR.x-18+cos(an)*v*10,TOUR.y+17+sin(an)*v*6,rgb('#f8e4c0'));}}
      if(nom==='boite'&&u>1.5&&u<2.6){var hx=P.tete[0],hy=P.tete[1];[-1,1].forEach(function(g){ligne(hx+g*17,hy-10,hx+g*23,hy-16,emi('#ffd020'),1.6);ligne(hx+g*19,hy-3,hx+g*25,hy-4,emi('#ffd020'),1.6);});}
      if(nom==='boite'&&u>1.42&&u<2.8){v=(u-1.42)/1.38;var C=['#f8c030','#e8487c','#3c88d8','#48a85c'];for(i=0;i<26;i++){var x=COFFRE.x+(alea(i)-0.5)*56*v,y=COFFRE.y-18-sin(min(1,v*1.6)*PI/2)*(10+alea(i+3)*24)+v*v*52*(0.4+alea(i+7)*0.6);rect(x,y,1+(floor(t*9+i)%2),1,emi(C[i%4]));}}
      if(nom==='cheval'&&u>2&&u<4.6)for(i=0;i<4;i++){v=(u-2)*0.6-i*0.25;if(v>0&&v<1)coeur(P.tete[0]-22+i*14+sin(v*8+i)*2,P.tete[1]-4-v*26,emi(i%2?'#ffb020':'#ff6a94'));}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.14],fond:[138,182],vitesse:44,foulee:10,lumPerso:lumPerso,lumObjet:lum,lampeX:166,lisere:[26,20,6],ombre:rgb('#5a2c28'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:2.0};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.daycare=daycare_;
})();
