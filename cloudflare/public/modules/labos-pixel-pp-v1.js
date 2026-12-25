/* SOREAL IDLE — labos en pixel art, réglages du Labo des étoiles : une petite astronome toute ronde, chignons blancs et diadème, sous la coupole de son observatoire.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). Chignons, diadème, étoiles de la robe et filet sont dessinés ici. */
(function(){
  'use strict';
  function pp_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#94504c','#dc9a86','#f6bea6','#ffdcc8'),BLANCH=T('#7c7490','#c4bed4','#eae6f2','#ffffff'),ROBE=T('#0c1038','#1a2668','#283a92','#4258bc'),
        BOIS=T('#1a0e14','#361e20','#502e2a','#704638'),BOISC=T('#2e1a12','#5a3420','#804c2a','#a66a3a'),OR=T('#6a3c14','#a87220','#dca838','#fcd870'),
        CUIVRE=T('#44200c','#88461c','#b8682a','#e89c50'),FER=T('#101426','#232a44','#384262','#566488'),VERRE_=T('#3a4a78','#6c84b8','#98b0d8','#e0f0ff'),PARCH=T('#4a3424','#b89c70','#dcc494','#f8e8c0'),
        BORD=T('#2a0820','#5c1440','#841e58','#b83c7c'),VERTG=T('#08282c','#105058','#18747c','#30a8a8');
    var BLANC=rgb('#f8f6ff'),K=rgb('#140c24'),ORC=emi('#ffd84a'),ORP_=emi('#fff6b0'),CIELC=emi('#a8c0ff'),CYAN=emi('#80e8ff'),ROSE=emi('#ff9ad0'),REFLET=emi('#f4f8ff');

    var style={peau:PEAU,cheveux:BLANCH,blouse:ROBE,chemise:T('#5a3c08','#a87818','#d8a828','#ffe070'),noeud:BORD,pantalon:T('#141030','#282058','#3a307c','#5448a8'),
      souliers:T('#38081c','#6e1234','#96204a','#c84870'),gants:T('#6a3c14','#b07c24','#dca838','#fcd870'),monture:OR,stylo:OR,nez:T('#a85c54','#e89a86','#fcb8a2','#ffd8c8'),
      carrure:{largeur:1.14,hauteur:0.9,tete:13.2,jambes:15,blouse:10},verre:[4,3.9],frange:0.62,
      touffes:[[1.5,0.35,6],[-1.5,0.35,6],[1.9,-0.1,7],[-1.9,-0.1,7],[2.6,-0.2,7],[-2.6,-0.2,7],[3.14,-0.3,6],[0.5,0.72,4],[-0.3,0.78,4]]};

    var SOL=116,PLANET={x:42,y:90},BOCAL={x:103,y:106},LUNETTE={x:186,y:96};
    var lum=G.lumiere([0.36,0.40,0.68],[
      {x:194,y:46,rx:76,ry:96,c:[0.20,0.34,0.62]},
      {x:56,y:52,rx:66,ry:66,c:[0.66,0.42,0.16]},
      {x:110,y:54,rx:60,ry:60,c:[0.40,0.28,0.14]},
      {x:118,y:164,rx:108,ry:48,c:[0.50,0.40,0.42]},
      {x:188,y:136,rx:44,ry:30,c:[0.06,0.14,0.34]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.84+0.22,0.88,1.08),clamp(l[1]*0.82+0.22,0.84,1.04),clamp(l[2]*0.76+0.24,0.92,1.1)];}

    function bloc(t,x,y,w,h){volume(t,function(){mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function capsule(t,x1,y1,x2,y2,r1,r2){volume(t,function(){mCapsule(x1,y1,x2,y2,r1,r2);});}
    function ombreMur(x,y,w,h){var i,j;for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+3,y+j+4,rgb('#06081c'),.36);}
    function etoile5(x,y,r,a,c){volume({o:c,d:c,b:c,l:c},function(){var p=[],i;for(i=0;i<10;i++){var an=a-PI/2+i*PI/5,q=i%2?r*0.45:r;p.push([x+cos(an)*q,y+sin(an)*q]);}mPoly(p);},true);}

    /* ---------- la coupole : panneaux bleus rivetés, fente ouverte sur le ciel, parquet à rose des vents ---------- */
    function salle(){
      var PAN=[rgb('#38467c'),rgb('#404f8a')],JOINT=rgb('#1c2450'),CLAIR=rgb('#5c6ca8');
      remplir(0,0,240,150,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y>SOL+cote*1.35)return 0;
        if(y>SOL-30-cote*0.5){var p=y-(SOL-30-cote*0.5),u=cote?x*2.4:x,m=((u%20)+20)%20;if(p<3)return p<1.4?rgb('#e0b050'):rgb('#6a4418');if(m<1.2)return rgb('#2a1618');if(m<3.4||p<6)return rgb('#6c4230');return rgb('#57342a');}
        /* les nervures de la coupole convergent vers le sommet */
        var a=M.atan2(x-112,190-y)*15,f=a-floor(a),d=sqrt((x-112)*(x-112)+(190-y)*(190-y)),ep=1.6/(d*PI/47);
        if(f<ep*0.6)return JOINT;if(f<ep*1.1)return CLAIR;
        if(abs(d-118)<1.2||abs(d-162)<1.2)return JOINT;if(abs(d-119.8)<0.8||abs(d-163.8)<0.8)return CLAIR;
        return PAN[(floor(a)&1)];});
      for(var k=-9;k<=9;k+=1){var a2=(k+0.3)/15;[124,168].forEach(function(r){var x=112+sin(a2)*r,y=190-cos(a2)*r;if(y<SOL-32&&y>2&&x>2&&x<238){point(x,y,CLAIR);point(x,y+1,JOINT);}});}
      ligne(21,0,21,SOL,JOINT,1.5);ligne(218,0,218,SOL,JOINT,1.5);
      var BOISF=[rgb('#6c4434'),rgb('#784c38'),rgb('#603a30')],J=rgb('#382024');
      remplir(0,SOL,240,204,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var r=floor(sqrt((y-SOL)*14)/3),haut=(r+1)*(r+1)*9/14,u=(x-120)/(y-44)*6+(r%3)*0.37+30,i=floor(u),du=(u-i)*(y-44)/6;
        if(haut-(y-SOL)<1.1||du<1)return J;if(du<2)return rgb('#8c5c44');return BOISF[floor(alea(i*19+r*7)*3)];});
      /* la rose des vents incrustée */
      function ov(rx,ry,c){disque(116,165,rx,ry,c);}
      ov(70,23,rgb('#d8a848'));ov(68,22,rgb('#1c2456'));ov(56,18,rgb('#d8a848'));ov(54.4,17.2,rgb('#24306c'));
      for(var n=0;n<8;n++){var an=n*PI/4,l=n%2?0.62:1,c=n%2?rgb('#a8782c'):rgb('#e8c060');
        volume({o:c,d:c,b:c,l:c},function(){mPoly([[116+cos(an)*52*l,165+sin(an)*16.4*l],[116+cos(an+0.5)*11,165+sin(an+0.5)*4],[116+cos(an-0.5)*11,165+sin(an-0.5)*4]]);},true);}
      ov(7,2.6,rgb('#fce088'));
      for(var m=0;m<24;m++){var an2=m*PI/12;point(116+cos(an2)*62,165+sin(an2)*20,rgb('#e8c060'));}
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#080820'),.5*(1-(y-SOL)/9));
    }
    function meubles(){
      var i;
      /* la carte du ciel, grande et ronde */
      ombreMur(118,22,44,44);rond(OR,139,43,23,23);rond(T('#080c28','#101848','#18245c','#24347c'),139,43,20,20);
      anneau(139,43,13,13,1,function(){return rgb('#6c80c0');});anneau(139,43,20,8,1,function(){return rgb('#8c6c40');});
      [[[128,36],[134,30],[141,35],[149,32]],[[131,52],[138,48],[145,53],[150,46]],[[126,45],[133,43]]].forEach(function(c){for(i=0;i<c.length;i++){if(i)ligne(c[i-1][0],c[i-1][1],c[i][0],c[i][1],rgb('#8ca0e0'));rect(c[i][0]-1,c[i][1]-1,2,2,BLANC);}});
      /* étagère des grimoires et du sablier */
      ombreMur(30,44,36,8);bloc(BOISC,28,48,38,4);var x=31;[[BORD,13],[VERTG,11],[ROBE,15],[CUIVRE,10],[BORD,12]].forEach(function(q){bloc(q[0],x,48-q[1],4,q[1]);rect(x,51-q[1],3,1,OR.l);x+=5;});
      poly(VERRE_,[[58,36],[66,36],[63,42],[66,48],[58,48],[61,42]]);bloc(OR,57,34,11,3);poly(OR,[[59,47],[65,47],[62,44]]);
      /* parchemins épinglés */
      ombreMur(74,34,22,30);bloc(PARCH,74,34,23,30);[[79,40,4],[90,46,3],[82,55,5]].forEach(function(p){anneau(p[0],p[1],p[2],p[2],1,function(){return rgb('#6a4a80');});});ligne(79,40,90,46,rgb('#8a5a40'));ligne(90,46,82,55,rgb('#8a5a40'));point(75.5,35.5,BORD.l);point(95,35.5,BORD.l);
      /* le guéridon du bocal */
      ombreMur(92,112,24,14);capsule(BOIS,BOCAL.x,120,BOCAL.x,132,2.4,2.4);capsule(BOIS,BOCAL.x,130,BOCAL.x-9,135,2,1.4);capsule(BOIS,BOCAL.x,130,BOCAL.x+9,135,2,1.4);rond(BOISC,BOCAL.x,120,14,3.6);
      /* le pied du planétaire */
      capsule(BOIS,PLANET.x,104,PLANET.x,128,3,3);capsule(BOIS,PLANET.x,125,PLANET.x-11,133,2.4,1.6);capsule(BOIS,PLANET.x,125,PLANET.x+11,133,2.4,1.6);bloc(BOISC,PLANET.x-6,112,13,5);
      /* le pied de la lunette */
      ombreMur(196,92,16,34);poly(FER,[[198,86],[208,86],[212,128],[194,128]]);bloc(OR,194,126,19,4);bloc(FER,190,129,27,5);ligne(200,92,198,124,FER.l);rond(OR,203,88,5,5);
      /* un tabouret à coussin */
      rond(BORD,150,115,11,4.4);[142,150,158].forEach(function(a){capsule(BOIS,a,118,a+(a-150)*0.3,127,1.6,1.3);});
    }
    function lueurs(){
      /* la fente de la coupole, ouverte sur la nuit */
      var CIEL=[emi('#0a0c2a'),emi('#141a48'),emi('#1e2a66'),emi('#304080')];
      remplir(176,0,213,84,function(x,y,X,Y){var h=x<180?(180-x)*1.5:x>209?(x-209)*1.5:0;if(y>84-h)return 0;var v=y/84*3,i=floor(v);if(sin(x*0.11+y*0.07)+sin(y*0.05-x*0.09)>1.35&&bayer(X,Y)>0.55)return emi('#46348c');return CIEL[min(3,i+(v-i>bayer(X,Y)?1:0))];});
      for(var i=0;i<46;i++)point(178+alea(i)*33,2+alea(i+50)*76,i%5?emi('#7c8cd0'):REFLET);
      disque(186,18,6,6,emi('#e8b070'));disque(184.6,16.6,3.4,3.4,emi('#f8d098'));anneau(186,18,11,3,1.2,function(x,y){return y>0||abs(x)>6.4?emi('#c8a0e0'):0;});
      [[175,0,175,81],[214,0,214,81]].forEach(function(l){ligne(l[0],l[1],l[2],l[3],OR.d,2);});ligne(175,81,180,86,OR.d,2);ligne(214,81,209,86,OR.d,2);ligne(180,86,209,86,OR.b,2);
      /* la lanterne de l'étagère et le lustre */
      ligne(56,0,56,18,OR.d);poly(OR,[[52,18],[60,18],[63,21],[49,21]]);rect(52,21,9,9,emi('#ffc850'));rect(54,22,5,6,emi('#fff0a8'));ligne(56,21,56,30,OR.o);poly(OR,[[51,30],[61,30],[56,34]]);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#0a0c24'));salle();meubles();G.eclairer(f,lum);lueurs();}

    /* ---------- premier plan : globe céleste, rouleaux, livres ; sphère armillaire, tasse et encrier ---------- */
    function peindrePremier(f){
      G.viser(f);var i;
      /* le globe céleste */
      poly(BOIS,[[8,196],[30,196],[34,205],[4,205]]);capsule(OR,19,188,19,198,2.4,2.4);
      rond(T('#060c2c','#122060','#1e327c','#3654a8'),19,171,18,18);anneau(19,171,18,6,1,function(){return rgb('#c89838');});anneau(19,171,7,18,1,function(){return rgb('#8c6c34');});
      [[11,163],[16,160],[23,166],[28,162],[9,176],[14,180],[25,178],[30,172]].forEach(function(p,n){if(n%4)ligne(p[0],p[1],p[0]-5,p[1]+3,rgb('#5c74c0'));rect(p[0],p[1],1.6,1.6,n%3?BLANC:rgb('#ffe080'));});
      anneau(19,171,20,20,1.8,function(x,y){return x+y<0?OR.l:OR.d;});rond(OR,19,151,2.4,2.4);
      /* rouleaux de cartes et livres */
      bloc(BORD,30,192,34,10);bloc(PARCH,33,194,31,6);bloc(BORD,30,192,6,10);ligne(31,193,62,193,BORD.l);rect(32,196,2,2,OR.l);
      capsule(PARCH,38,188,62,182,3.4,3.4);disque(38,188,2.6,3,PARCH.d);disque(38,188,1,1.4,PARCH.o);ligne(49,182,51,189,BORD.b,2.4);
      capsule(PARCH,44,190,68,190,3,3);disque(68,190,2.2,2.6,PARCH.d);ligne(56,187,56,193,VERTG.l,2.4);
      /* compas d'or */
      ligne(66,203,72,190,OR.l,1.6);ligne(72,190,78,203,OR.d,1.6);rond(OR,72,189,2.4,2.4);
      /* à droite : la sphère armillaire */
      var cx=226,cy=176;poly(BOIS,[[214,196],[238,196],[242,205],[210,205]]);capsule(OR,cx,cy+14,cx,197,2,3);
      anneau(cx,cy,17,17,2,function(x,y){return x+y<0?OR.l:OR.d;});anneau(cx,cy,17,5.4,1.6,function(){return OR.b;});anneau(cx,cy,6,17,1.6,function(){return CUIVRE.l;});ligne(cx-14,cy+11,cx+15,cy-12,OR.d,1.4);rond(T('#3a1c60','#6434a0','#8c52cc','#c090f0'),cx,cy,5,5);poly(OR,[[cx+12,cy-12],[cx+19,cy-16],[cx+16,cy-8]]);
      /* tasse de tisane et soucoupe de sablés-étoiles */
      bloc(BOIS,176,199,36,7);rond(PARCH,188,198,11,2.8);poly(VERRE_,[[182,188],[195,188],[193,198],[184,198]]);bloc(BORD,182,190,14,3);anneau(197,192,3.4,3,1.4,function(x){return x>0?VERRE_.b:0;});disque(188.5,188.4,5.6,1.4,rgb('#c87820'));
      etoile5(204,198,5,0.2,rgb('#e8a840'));etoile5(204,198,2.4,0.2,rgb('#ffd070'));etoile5(177,197,4,-0.3,rgb('#e8a840'));
    }

    /* ---------- les objets vivants ---------- */
    function planetaire(t,D,tours){
      var x=PLANET.x,y=PLANET.y,i,f=t/D;
      var P_=[[9,3,'#c8c0d0',2,9],[15,5,'#e89040',2.6,6],[21,7,'#40a8e8',3.2,4],[27,9,'#d85878',2.4,2]];
      P_.forEach(function(q){anneau(x,y+4,q[0],q[1],1,function(){return rgb('#a8843c');});});
      var astres=P_.map(function(q,n){var a=PI2*(f*q[4]*3+tours*(4-n))+n*1.9;return {x:x+cos(a)*q[0],y:y+4+sin(a)*q[1],r:q[3],c:q[2],z:sin(a)};});
      function astre(a){ligne(a.x,a.y,a.x,a.y+4,OR.d);disque(a.x,a.y,a.r+0.6,a.r+0.6,K);disque(a.x,a.y,a.r,a.r,emi(a.c));point(a.x-1,a.y-1,REFLET);}
      astres.filter(function(a){return a.z<0;}).forEach(astre);
      capsule(OR,x,y+4,x,y+17,1.6,2.4);disque(x,y,6,6,emi('#ffb020'));disque(x,y,4.4,4.4,emi('#ffe060'));disque(x-1,y-1,2,2,ORP_);
      astres.filter(function(a){return a.z>=0;}).forEach(astre);
    }
    function bocal(t,D,n,eclat){
      var x=BOCAL.x,y=BOCAL.y,i;
      volume(VERRE_,function(){mPoly([[x-7,y-13],[x+7,y-13],[x+11,y-7],[x+11,y+10],[x+7,y+13],[x-7,y+13],[x-11,y+10],[x-11,y-7]]);});
      volume(T('#101848','#18245c','#24347c','#3c50a0'),function(){mPoly([[x-9,y-10],[x+9,y-10],[x+9,y+10],[x-9,y+10]]);},true);
      for(i=0;i<n;i++){var w=t*PI2*round(D/(2.6+i*0.3))/D+i*1.7,px=x+sin(w)*6.4,py=y+cos(w*2+i)*3+(i%3)*5-4;etoile5(px,py,2.6+eclat,w*0.5,i%2?ORC:ORP_);}
      ligne(x-9,y-8,x-9,y+8,REFLET);point(x-8,y-9,REFLET);bloc(CUIVRE,x-7,y-18,15,5);ligne(x-6,y-18,x+6,y-18,CUIVRE.l);
    }
    function lunette(){
      var x=LUNETTE.x,y=LUNETTE.y;
      capsule(OR,x,y,x+6,y-7,2.6,3);capsule(FER,x+6,y-7,x+24,y-40,5,6.6);capsule(CUIVRE,x+9,y-13,x+13,y-20,6,6.4);capsule(OR,x+22,y-37,x+26,y-44,7.6,7.6);
      ligne(x+5,y-10,x+20,y-38,FER.l,1.4);disque(x+26.4,y-44.6,4.6,3,emi('#203060'));disque(x+25.4,y-45.4,1.8,1.2,CIELC);
      capsule(FER,x+12,y-24,x+4,y-28,1.4,1.4);rond(OR,x+3,y-29,2.4,2.4);rond(OR,x,y+1,3.2,3.2);disque(x,y+1,1.6,1.6,K);
    }
    var fioleVue=null;
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x;fioleVue=[cx,cy,r,angle,clapot,niveau,t];
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?emi('#e0a010'):emi('#ffd030')):py>s-0.5?ORP_:0;});
      for(var i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);var y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,ORP_);}
      etoile(cx,cy+2,2,emi('#fff6b0'));point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'reverence',d:4.6,x:118,y:171,face:0},
      {aller:[[92,148],[70,141]]},
      {geste:'planetes',d:6,x:70,y:141,face:-1.0},
      {aller:[[130,142]]},
      {geste:'bocal',d:5.4,x:130,y:142,face:-0.95},
      {aller:[[171,140]]},
      {geste:'lunette',d:6.4,x:171,y:140,face:1.0},
      {aller:[[148,160],[112,164]]},
      {geste:'filet',d:7,x:112,y:164,face:0},
      {aller:[[118,171]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var gestes={
      reverence:[[0.3,{}],[0.9,{bas:4,etir:0.9,penche:2,ty:-2,mg:[-19,17,4],yeux:'clos',bouche:'sourire',roulis:-0.1},'r'],[1.5,{bas:4,etir:0.9,penche:2,ty:-2,mg:[-19,17,4],yeux:'clos',roulis:-0.1}],
        [2.0,{bas:0,etir:1.08,penche:0,ty:0,md:[14,42,7],regard:[0.7,-1],yeux:'grand',bouche:'o',sourcil:1.4,roulis:0.12},'r'],[2.9,{md:[15,43,7],yeux:'joie',bouche:'rire',mg:[-18,36,5]}],[3.4,{yeux:'joie',bouche:'rire',saut:3,mg:[-19,40,5]},'v'],[3.8,{saut:0,bas:1.8,yeux:'joie',bouche:'rire'},'v'],[4.6,REPOS]],
      planetes:[[0.35,{}],[0.9,{fg:'ouverte',wG:1,penche:1.6,regard:[-1,0],bouche:'dents',sourcil:0.8},'r'],[1.4,{wG:1,froncer:0.5,bouche:'langue'}],[1.7,{wG:0,mg:[-18,26,12],penche:2.2,bas:1.6},'v'],
        [2.4,{mg:[-13,36,8],fg:'index',penche:0,bas:0,yeux:'grand',bouche:'o',sourcil:1.4,regard:[-1,-0.2]},'r'],[3.4,{mg:[-15,38,8],fg:'index',yeux:'grand',bouche:'rire',roulis:0.14}],[4.3,{mg:[-11,38,8],fg:'index',yeux:'joie',bouche:'rire',roulis:-0.14}],
        [4.8,{mg:[-18,36,5],fg:'poing',yeux:'joie',bouche:'rire',roulis:0,saut:3},'v'],[5.2,{saut:0,bas:1.6,yeux:'joie',bouche:'rire'},'v'],[6,REPOS]],
      bocal:[[0.3,{}],[0.8,{md:[14,34,8],regard:[0.7,-0.4],bouche:'dents'},'r'],[1.6,{md:[15,36,10],wD:1,pf:0.6,regard:[1,0],yeux:'mi',bouche:'langue',penche:1.6}],[2.2,{wD:1,pf:2.0,yeux:'mi',bouche:'langue',froncer:0.6,penche:2}],[3.1,{wD:1,pf:2.1,yeux:'mi',bouche:'langue',froncer:0.6,penche:2}],
        [3.4,{wD:1,pf:0.3,penche:-1,yeux:'grand',bouche:'o',sourcil:1.6,froncer:0,saut:3,mg:[-19,34,4]},'v'],[3.9,{wD:0,saut:0,bas:1.6,yeux:'grand',bouche:'o',mg:[-18,30,4],pf:0.12},'v'],[4.4,{bas:0,penche:0,yeux:'joie',bouche:'rire',mg:[-8,26,12]},'r'],[5.4,REPOS]],
      lunette:[[0.35,{}],[0.8,{regard:[1,-0.5],sourcil:0.8,bouche:'o',etir:1.05}],[1.4,{fiole:false,fd:'poing',wD:1,penche:4,bas:1.4,ta:2.6,ty:-1,md:[16,28,10],mg:[-8,28,14],yeux:'mi',bouche:'langue',froncer:0.6,dface:-0.25},'r'],[2.6,{wD:1,penche:4,bas:1.4,ta:2.6,yeux:'mi',bouche:'langue',froncer:0.6,dface:-0.25,md:[16,30,10],mg:[-8,28,14]}],
        [2.9,{wD:0,fiole:true,fd:'tient',penche:-1.6,bas:0,ta:-1,ty:1,yeux:'grand',bouche:'o',sourcil:2,froncer:-0.4,dface:-1.0,saut:6,etir:1.12,mg:[-20,38,4],md:[19,38,6]},'v'],[3.5,{saut:0,bas:2,yeux:'grand',bouche:'o',sourcil:1.8,dface:-1.0,mg:[-8,36,12]},'v'],
        [4.2,{bas:0,etir:1,penche:0,ta:0,ty:0,yeux:'joie',bouche:'rire',dface:-1.0,mg:[-15,40,6],fg:'index',sourcil:1},'r'],[5.4,{yeux:'joie',bouche:'rire',dface:-1.0,mg:[-17,43,6],fg:'index',roulis:0.14}],[6.4,REPOS]],
      filet:[[0.3,{}],[0.8,{mg:[-18,30,6],fg:'poing',regard:[0.9,-1],sourcil:1.2,bouche:'o',yeux:'grand',ty:1.4},'r'],[1.7,{mg:[-19,26,4],bas:2.6,etir:0.94,regard:[0.2,-1],froncer:0.7,bouche:'langue',ty:1.4,penche:-1}],
        [2.2,{mg:[-20,44,2],bas:0,saut:11,etir:1.14,froncer:0,regard:[-0.6,-1],bouche:'rire',yeux:'joie'},'v'],[2.7,{mg:[-20,28,8],saut:0,bas:3.4,etir:0.9,penche:1.6,bouche:'o',yeux:'grand',regard:[-1,0.4]},'v'],
        [3.4,{mg:[-18,22,12],bas:1.6,penche:1.6,regard:[-0.8,0.8],bouche:'o',yeux:'grand',sourcil:1.4}],[4.2,{mg:[-18,38,5],bas:0,penche:0,yeux:'joie',bouche:'rire',roulis:0.18,etir:1.06},'r'],[4.8,{mg:[-18,40,5],saut:4,yeux:'joie',bouche:'rire',roulis:-0.18},'v'],[5.2,{mg:[-18,38,5],saut:0,bas:2,yeux:'joie',bouche:'rire',roulis:0.14},'v'],
        [5.7,{mg:[-18,40,5],bas:0,saut:3,yeux:'joie',bouche:'rire',roulis:-0.1},'v'],[6.1,{saut:0,yeux:'ouvert',bouche:'dents'},'v'],[7,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    var temps=0,duree=1;
    function filante(x,y,dx,dy,u,c){if(u<=0||u>=1)return;for(var i=0;i<12;i++){var v=u-i*0.022;if(v<0)break;point(x+dx*v,y+dy*v,i<2?REFLET:i<6?c:emi('#6070c0'));}}
    function animer(t,D,q){
      temps=t;duree=D;var f=sin(t*PI2*round(D*1.3)/D),i;
      tache(56,26,20+f,20+f,rgb('#ffb848'),0.3,5);
      for(i=0;i<14;i++){var v=((t*round(D/(2.4+i%4*0.5))/D)+alea(i))%1;if(v<0.2)etoile(179+alea(i+7)*31,4+alea(i+21)*70,v<0.05||v>0.15?1:2,CIELC);}
      /* une étoile filante de temps en temps dans la fente */
      var a=(t*round(D/6)/D)%1;filante(209,6,-28,36,a*4.5,CIELC);
      if(q.nom==='lunette'&&q.u>2.2&&q.u<3.4)filante(180,4,30,52,(q.u-2.2)/1.2,ORC);
      /* les constellations des murs scintillent */
      [[128,36],[149,32],[138,48],[150,46],[133,43],[108,14],[86,18],[30,22]].forEach(function(p,n){var w=((t*round(D/3.6)/D)+n*0.13)%1;if(w<0.16)etoile(p[0],p[1],w<0.04||w>0.12?1:2,CIELC);else if(n>4)point(p[0],p[1],CIELC);});
      for(i=0;i<9;i++){var u=(t*round(D/13)/D+alea(i))%1;if(sin(u*PI)>0.6)point(40+alea(i+4)*170+sin(u*PI2*2+i)*4,30+u*90,i%3?ORC:CYAN);}
    }
    function toursPlanetes(u){var v=clamp((u-1.6)/3.4,0,1);return 1-(1-v)*(1-v);}
    function objets(t,D,q){
      var nom=q.nom,u=q.u,tours=nom==='planetes'?toursPlanetes(u):0,plein=nom==='bocal'&&u>3.0?1:0;
      return [{y:133,x:PLANET.x,peindre:function(){planetaire(t,D,tours);}},{y:135,x:BOCAL.x,peindre:function(){bocal(t,D,4+plein*3,plein&&u<4.2?1:0);}},{y:136,x:LUNETTE.x,peindre:lunette}];
    }
    function cibles(P,q){
      var nom=q.nom,u=q.u;
      if(nom==='planetes'){var a=clamp((u-0.9)*5,0,PI2);P.cibleG=[PLANET.x+24+cos(a)*3,PLANET.y+6+sin(a)*4];}
      if(nom==='lunette'){P.cibleD=[LUNETTE.x+8,LUNETTE.y+17];P.devantD=true;}
      if(nom==='bocal'){P.cibleD=[BOCAL.x+17,BOCAL.y-25];P.devantD=true;}
    }

    /* ---------- chignons, diadème, robe étoilée, filet ---------- */
    function tete_(P){
      var R=style.carrure.tete*P.s,rx=R*1.02,ry=R*0.94,hx=P.tete[0],hy=P.tete[1],inc=P.roulis,th=P.th;
      return {hx:hx,hy:hy,rx:rx,ry:ry,sur:function(a,e,k){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*k-inc*sin(e)*ry*0.6,y:hy-sin(e)*ry*k+inc*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}};
    }
    function gant(m,s){volume(style.gants,function(){mEllipse(m[0],m[1],3.2*s,3.1*s);mCapsule(m[0],m[1],m[0]+2.4,m[1]-3,1.4,1.2);});}
    function chignon(o,s,g){
      var w=sin(temps*PI2*round(duree/1.8)/duree+g)*0.5;
      volume(BLANCH,function(){mEllipse(o.x,o.y+w,6.2*s,5.8*s);});
      anneau(o.x+g,o.y+w+1,3.4*s,3*s,1,function(x,y){return x*g+y<1?BLANCH.d:0;});point(o.x-2,o.y-2+w,BLANC);
      ligne(o.x-g*5,o.y-3+w,o.x+g*7,o.y-7+w,OR.b);disque(o.x+g*7,o.y-7+w,1.3,1.3,emi('#ff80b0'));
    }
    function filet(P,q){
      var m=P.mains&&P.mains[0],u=q.u;if(!m)return null;
      var a=u<1.7?-1.9:u<2.2?mix(-1.9,-2.9,(u-1.7)/0.5):u<2.7?mix(-2.9,-1.3,(u-2.2)/0.5):u<4.2?mix(-1.3,-2.5,clamp((u-2.7)/0.7,0,1)):-1.9+sin((u-4.2)*7)*0.22*clamp((6-u)/1,0,1);
      var l=22*P.s,cx=m[0]+cos(a)*l,cy=m[1]+sin(a)*l;
      capsule(BOISC,m[0]-cos(a)*5,m[1]-sin(a)*5,cx-cos(a)*8,cy-sin(a)*8,1.3,1.3);
      var i;for(i=-6;i<=6;i+=3){ligne(cx+i,cy,cx+i*0.35-3,cy+13,CIELC);}ligne(cx-6,cy+4,cx+2,cy+4,CIELC);ligne(cx-5,cy+8,cx,cy+8,CIELC);
      anneau(cx,cy,8,5.4,1.8,function(x,y){return y<0?OR.l:OR.b;});
      gant(m,P.s);
      return [cx,cy+5];
    }
    var poche=null;
    function parDessus(P,q){
      var H=tete_(P),ct=cos(P.th),st=sin(P.th),s=P.s,i,u=q.u;
      /* la robe semée d'étoiles, sous la ceinture */
      var by=P.y-(style.carrure.jambes-style.carrure.blouse*0.5-P.bas*0.7+P.saut)*s*0.9;
      [[-9,-1],[-2,2],[7,-2],[10,2],[2,-4]].forEach(function(p,n){var x=P.x+(p[0]*ct+4*st)*s,y=by+p[1]*s;if(n%2)etoile5(x,y,2.4,0,rgb('#fcd870'));else point(x,y,rgb('#e8e0a0'));});
      if(ct>-0.3){var yc=H.hy+H.ry+9*s;volume(OR,function(){mEllipse(P.x+st*7,yc,3*s,3*s);});disque(P.x+st*7,yc,1.4,1.4,emi('#80e8ff'));}
      /* les chignons, de part et d'autre */
      [-1,1].forEach(function(g){var o=H.sur(g*1.55,0.66,1.16);chignon(o,s,g);});
      /* le diadème à étoile */
      var pts=[];for(i=-3;i<=3;i++){var p=H.sur(i*0.34,0.82,1.06);if(p.z>-0.25)pts.push(p);}
      for(i=1;i<pts.length;i++){ligne(pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y,OR.b,2);ligne(pts[i-1].x,pts[i-1].y-1,pts[i].x,pts[i].y-1,OR.l);}
      var som=H.sur(0,1.02,1.12);if(som.z>-0.4){var w=sin(temps*PI2*round(duree/3)/duree)*0.25;etoile5(som.x,som.y-4,6.2,w,emi('#c88818'));etoile5(som.x,som.y-4,4.6,w,ORC);point(som.x-1,som.y-5,REFLET);
        var v=(temps*round(duree/2.2)/duree)%1;if(v<0.14)etoile(som.x+3,som.y-8,v<0.07?2:3,ORP_);}
      /* l'oculaire contre son œil quand elle observe */
      if(q.nom==='lunette'&&u>1.15&&u<2.75){var o=H.sur(0.44,0.04,1),k=clamp((u-1.15)/0.25,0,1),x0=LUNETTE.x+5,y0=LUNETTE.y-6,ex=mix(x0,o.x+2,k),ey=mix(y0,o.y,k);
        capsule(OR,x0,y0,ex,ey,2.8,2.4);rond(FER,ex,ey,2.6,3.4);if(P.mains)gant(P.mains[1],s);}
      /* les mains levées repassent devant chignons et diadème */
      if(ct>0&&P.mains)for(i=0;i<2;i++){var m=P.mains[i];if(!m||m[1]>H.hy+6||abs(m[0]-H.hx)>H.rx*2)continue;if(i===1&&P.fiole&&fioleVue)fiole.apply(null,fioleVue);gant(m,s);}
      (P.sourcils||[]).forEach(function(b){ligne(b[0],b[1],b[2],b[3],BLANCH.d);ligne(b[0]+1,b[1]-1,b[2]-1,b[3]-1,BLANCH.b);});
      poche=(q.nom==='filet'&&u>0.45&&u<6.3)?filet(P,q):null;
      return false;
    }
    function coeur5(x,y,r,a){etoile5(x,y,r+1.4,a,emi('#e89818'));etoile5(x,y,r,a,ORC);point(x-1,y-1,REFLET);}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(nom==='reverence'&&u>1.9&&u<4.2){var a=(u-1.9),m=P.mains&&P.mains[1];if(m){var x=m[0]+6,y=m[1]-20-a*6;tache(x,y,12,12,rgb('#ffe060'),0.45*clamp((4.2-u)/0.8,0,1),4);coeur5(x,y,min(6,a*9)*clamp((4.2-u)/0.5,0,1),a*3);for(i=0;i<6;i++){var an=i*PI/3+a*2,r=10+((a*1.3+i/6)%1)*10;point(x+cos(an)*r,y+sin(an)*r,i%2?ORP_:CYAN);}}}
      if(nom==='planetes'&&u>1.7&&u<5){var f=clamp((u-1.7)/0.6,0,1)*clamp((5-u)/0.8,0,1);for(i=0;i<14*f;i++){var w=(u*0.8+i/14)%1,an2=i*2.4+u*5;point(PLANET.x+cos(an2)*(8+w*26),PLANET.y+4+sin(an2)*(4+w*12)-w*10,i%3?ORC:CYAN);}
        tache(PLANET.x,PLANET.y,20,18,rgb('#ffc840'),0.3*f,4);}
      if(nom==='bocal'){
        if(u>1.9&&u<3.25&&bouche){var force=min(1,(u-1.9)/0.2),bx=bouche[0],by=bouche[1],ex=BOCAL.x,ey=BOCAL.y-17;
          for(i=0;i<=26*force;i++){var k=i/26,sx=mix(bx,ex,k),sy=mix(by,ey,k*k);point(sx,sy,ORC);point(sx+1,sy,((k*7-t*11)%1+1)%1<0.35?REFLET:ORP_);}
          for(i=0;i<3;i++){var k2=((u*1.8+i/3)%1);coeur5(mix(bx,ex,k2),mix(by,ey,k2*k2),2.2,u*6+i);}}
        if(u>3.1&&u<4.8){var a3=(u-3.1)/1.7;tache(BOCAL.x,BOCAL.y,40+a3*20,36+a3*16,rgb('#ffe060'),0.5*(1-a3),5);
          for(i=0;i<9;i++){var an3=i*PI2/9+0.3,r3=12+a3*30;coeur5(BOCAL.x+cos(an3)*r3,BOCAL.y-6+sin(an3)*r3*0.8+a3*a3*18,3.4*(1-a3),a3*8+i);}
          if(a3<0.18)tache(BOCAL.x,BOCAL.y,20+a3*120,18+a3*100,REFLET,0.75,4);}
      }
      if(nom==='lunette'){
        if(u>1.5&&u<2.7){for(i=0;i<3;i++){var w2=(u*1.6+i/3)%1;point(LUNETTE.x+26+w2*4,LUNETTE.y-46-w2*16,ORP_);}}
        if(u>2.9&&u<3.8){rect(tx-18,ty-24,2.4,7,ORC);rect(tx-18,ty-15,2.4,2.4,ORC);}
        if(u>4.1&&u<5.8&&P.mains){var e=clamp((u-4.1)/0.4,0,1)*clamp((5.8-u)/0.5,0,1),C=[[96,30],[108,20],[120,28],[132,14],[118,42],[104,48]];
          for(i=0;i<C.length*min(1,(u-4.1)/1);i++){if(i){ligne(C[i-1][0],C[i-1][1],C[i][0],C[i][1],CIELC);}etoile(C[i][0],C[i][1],e>0.6?2:1,ORP_);}}
      }
      if(nom==='filet'){
        /* l'étoile tombe de la fente, finit dans le filet et s'y débat */
        if(u>0.7&&u<2.45){var k3=(u-0.7)/1.75,cible=poche||[P.x-30,P.y-90],x3=mix(196,cible[0],k3),y3=mix(8,cible[1],k3*k3)+sin(k3*PI)*-6;
          for(i=1;i<10;i++){var v=k3-i*0.03;if(v>0)point(mix(196,cible[0],v),mix(8,cible[1],v*v)-sin(v*PI)*6,i<4?ORC:CIELC);}tache(x3,y3,11,11,rgb('#ffe060'),0.5,4);coeur5(x3,y3,5,u*7);}
        if(u>=2.45&&u<6.3&&poche){var x4=poche[0]+sin(u*13)*1.6-1,y4=poche[1]+2+cos(u*11);tache(x4,y4,14,14,rgb('#ffd840'),0.45,4);coeur5(x4,y4,4.6,sin(u*5)*0.5);
          if(u<3.1){var f2=(u-2.45)/0.65;anneau(x4,y4,4+f2*24,4+f2*20,1.6,function(){return f2<0.5?REFLET:ORC;});}
          for(i=0;i<8;i++){var w3=((u-2.45)*0.8+alea(i))%1;etoile(x4+(alea(i+2)-0.5)*30,y4-8+w3*26,sin(w3*PI)>0.7?2:1,i%2?ORP_:CYAN);}}
        if(u>6.1&&u<6.9){var f3=(u-6.1)/0.8;for(i=0;i<5;i++){coeur5(tx-22+i*11,ty-26-sin(f3*PI)*8-f3*26-(i%2)*6,3*(1-f3),f3*9+i);}}
      }
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.99,1.15],fond:[134,182],vitesse:36,foulee:9,lumPerso:lumPerso,lumObjet:lum,lampeX:170,lisere:[10,22,42],ombre:rgb('#080820'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:3.0};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos['pp']=pp_;
})();
