/* SOREAL IDLE — labos en pixel art, réglages du Labo des statistiques : un colosse à bandeau rouge et crête noire dans son labo-salle de sport.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function stats_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#6a2e1c','#b0643c','#d4895a','#eeac7c'),CHEV=T('#08060c','#181620','#2a2834','#4c4a5e'),NEZ=T('#76341e','#bc6c42','#da9060','#f2b486');
    var ROUGE=T('#4a0a10','#961a22','#d23036','#f4645a'),BLANCT=T('#6a5a58','#bcaea0','#e6dccc','#fbf6ea'),BOIS=T('#2a1410','#4e2c1e','#72442a','#96603a'),
        FER=T('#0c0a12','#22202c','#383646','#5e5c70'),ACIER=T('#3a3a4a','#7c7c90','#aaaabc','#e0e0ee'),OR=T('#6a3c10','#a87216','#dea82c','#fcd860'),CUIR=T('#2c0c0c','#5e1a16','#8a2a20','#b4473a'),
        VERRE_=T('#4a3a58','#a08cb4','#c4b4d4','#f4eefc');
    var BLANC=rgb('#f4f0f6'),K=rgb('#20101a'),CRAIE=rgb('#e8ecdc'),POT=emi('#ff5a4a'),POTC=emi('#ffb0a0'),POTF=emi('#c81c28'),REFLET=emi('#fff6f0'),ORC=emi('#ffd84a');

    var style={peau:PEAU,cheveux:CHEV,blouse:BLANCT,chemise:ROUGE,noeud:T('#14101a','#26222e','#383444','#55505f'),pantalon:T('#14141e','#242434','#343448','#4a4a62'),
      souliers:T('#3a0c10','#7a181c','#b02a28','#dc5040'),gants:PEAU,monture:T('#6a2e1c','#9a5030','#b0643c','#d4895a'),stylo:ROUGE,nez:NEZ,
      carrure:{largeur:1.45,hauteur:1.1,tete:11.6,jambes:19,blouse:-1.5},verre:[3,2.8],frange:0.8,
      touffes:[[0.55,1.15,5],[-0.55,1.15,5],[0,1.2,7],[0.3,1.42,7],[-0.3,1.42,7],[3.14,1.3,7],[3.14,0.9,6]]};

    var PP=null,nCh=0,vol0=G.volume;
    function tete(P){var s=P.s,ct=cos(P.th),st=sin(P.th),C=style.carrure,h=C.jambes-P.bas*1+P.saut+23*P.etir+12.8+P.ty,a=P.penche*1.4+P.ta,c=P.tx,
        x=P.x+(c*C.largeur*ct+a*st)*s,y=P.y-(h*C.hauteur-(a*ct-c*st)*0.22)*s,rx=C.tete*s*1.02,ry=C.tete*s*0.94;
      return {x:x,y:y,rx:rx,ry:ry,ct:ct,st:st,sur:function(az,e,k){var z=az+P.th;return {x:x+sin(z)*cos(e)*rx*k-P.roulis*sin(e)*ry*0.6,y:y-sin(e)*ry*k+P.roulis*sin(z)*cos(e)*2,z:cos(z)*cos(e)};}};}
    /* bandeau noué et barbe de trois jours */
    function bandeau(P){
      var h=tete(P),i,prec=null,bal=sin(P.seg.t*7)*(1+P.marche*2);
      var n=h.sur(3.14,0.45,1.06),cache=n.z<0.25,sg=-1;
      /* de face, le nœud est derrière la tête : les pans dépassent sur le côté */
      if(cache){sg=n.x<=h.x+1?-1:1;n={x:sg<0?min(n.x,h.x-h.rx):max(n.x,h.x+h.rx),y:n.y,z:n.z};}
      function pans(){vol0(ROUGE,function(){mCapsule(n.x,n.y,n.x+sg*(8-bal),n.y+4+bal*0.6,2.2,1);mCapsule(n.x,n.y,n.x+sg*5,n.y+9-bal*0.5,2,1);mEllipse(n.x,n.y,2.6,2.6);});}
      if(cache)pans();
      for(i=-20;i<=20;i++){var a=i/20*PI,p=h.sur(a,0.56,1.05);if(p.z<-0.05){prec=null;continue;}if(prec){ligne(prec.x,prec.y,p.x,p.y,ROUGE.b,3.4*P.s);ligne(prec.x,prec.y+2.4,p.x,p.y+2.4,ROUGE.o);ligne(prec.x,prec.y-1.2,p.x,p.y-1.2,ROUGE.l);}prec=p;}
      var st_=h.sur(0,0.56,1.08);if(st_.z>0.4){rect(st_.x-1.5,st_.y-0.6,3,2.4,ORC);point(st_.x,st_.y-1.4,ORC);}
      if(!cache)pans();
    }
    function menton(P){var h=tete(P),i,j;for(i=-9;i<=9;i++)for(j=0;j<3;j++){var p=h.sur(i/9*1.15,-0.72-j*0.16,0.95);if(p.z>0.25&&(i+j)%2===0&&!(j===0&&abs(i)<5))point(p.x,p.y,rgb('#8a4a38'));}}
    /* crâne rasé et crête : la chevelure du pantin est remplacée par une rangée de pointes du front à la nuque */
    function crete(P){var h=tete(P),s=P.s,bal=sin(P.seg.t*8)*P.marche*1.2;
      vol0(CHEV,function(){[[0,0.72,5],[0,1.02,7],[0,1.32,8],[3.14,1.5,8.5],[3.14,1.2,8],[3.14,0.9,6.5],[3.14,0.6,5],[3.14,0.3,3.5]].forEach(function(q){
        var a=h.sur(q[0],q[1],0.9),b=h.sur(q[0],q[1]+(q[0]?-0.06:0.06),1+q[2]/15);if(a.z<-0.15&&q[1]<0.95)return;var l=h.ct*h.ct*2.4*s;mCapsule(a.x-l,a.y,b.x-l*1.3+bal,b.y+1,2.8*s,0.6);mCapsule(a.x+l,a.y,b.x+l*1.3+bal,b.y+1,2.8*s,0.6);mCapsule(a.x,a.y,b.x+bal,b.y,3.2*s,0.6);});});
    }
    /* pas de mèches dessinées sur le crâne rasé */
    var lig0=G.ligne;G.ligne=function(x1,y1,x2,y2,c,ep){if(c!==CHEV.d&&c!==CHEV.l)lig0(x1,y1,x2,y2,c,ep);};
    G.volume=function(t,fn,sans){
      if(PP&&t===CHEV){if(++nCh===2){var P=PP;PP=null;crete(P);bandeau(P);}return;}
      vol0(t,fn,sans);if(PP&&t===NEZ)menton(PP);
    };

    var lum=G.lumiere([0.50,0.40,0.52],[
      {x:120,y:24,rx:116,ry:100,c:[0.62,0.46,0.26]},
      {x:118,y:160,rx:112,ry:54,c:[0.56,0.42,0.24]},
      {x:40,y:70,rx:50,ry:60,c:[0.40,0.22,0.10]},
      {x:200,y:70,rx:50,ry:60,c:[0.40,0.22,0.12]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.82+0.2,0.88,1.06),clamp(l[1]*0.82+0.2,0.82,1.0),clamp(l[2]*0.8+0.22,0.82,1.0)];}
    var SOL=116,SAC={x:44,y:22},BARRE={x:120,y:146};

    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function bloc(t,x,y,w,h){poly(t,[[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function ombreMur(x,y,w,h){var i,j,n=rgb('#180808');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+(x>120?4:-4),y+j+5,n,.34);}

    /* ---------- la salle ---------- */
    function murs(){
      var BR=[rgb('#8c4a3c'),rgb('#9a5644'),rgb('#7e4036'),rgb('#924e40')],J=rgb('#c0a090'),JS=rgb('#5c302c');
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=12-cote*0.55;if(y<haut)return rgb('#1c1014');
        if(y>bas-34-cote*0.4){var py=y-(bas-34-cote*0.4);if(py<3)return py<1.4?rgb('#e8c858'):rgb('#7a5a24');
          var u=cote?x*2.6:x,m=((u%20)+20)%20;if(py>29)return rgb('#201418');return m<1.2?rgb('#2e2430'):m<2.6?rgb('#5c5262'):rgb('#453c4c');}
        var r=floor(y/8),u2=(cote?x*2.4:x)+(r%2)*9,i=floor(u2/18),du=u2-i*18,dv=y-r*8;
        if(dv<1||du<1)return cote?JS:(alea(i+r*31)>.75?J:JS);
        if(alea(floor(x*1.3)+floor(y*1.7)*191)>.985)return JS;
        return BR[floor(alea(i*29+r*13)*4)];});
      ligne(21,12,21,SOL,JS,1.5);ligne(218,12,218,SOL,JS,1.5);
      bloc(BOIS,0,7,240,8);for(var x=18;x<240;x+=51){bloc(FER,x,6,6,10);point(x+2,9,ACIER.l);point(x+2,13,ACIER.l);}
    }
    function sol(){
      var LAMES=[rgb('#c08850'),rgb('#cc945a'),rgb('#b47e48'),rgb('#c68e54')],J=rgb('#7a4a2a'),TAP=rgb('#2c2a3c');
      remplir(0,SOL,240,205,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var u=(x-120)/(y-44)*9+40,i=floor(u),du=u-i,d=y-44,r=floor(d/(17+alea(i)*9)+alea(i+5)*3),r2=floor((d-1.2)/(17+alea(i)*9)+alea(i+5)*3);
        if(du*d/9<0.9||r!==r2)return J;if(alea(floor(x*0.55)+floor(y*2.6)*97)>.93)return rgb('#a06c3c');return LAMES[floor(alea(i*19+r*3)*4)];});
      /* le grand tapis d'entraînement, à étoile */
      poly({o:rgb('#14101c'),d:rgb('#14101c'),b:TAP,l:TAP},[[66,146],[174,146],[190,186],[50,186]]);
      var R_=rgb('#c03838'),J_=rgb('#e0b040');
      ligne(70,149,170,149,R_,1.6);ligne(55,183,185,183,R_,1.6);ligne(70,149,55,183,R_,1.6);ligne(170,149,185,183,R_,1.6);
      var pts=[],k;for(k=0;k<10;k++){var a=-PI/2+k*PI/5,r=k%2?9:22;pts.push([120+cos(a)*r*1.3,166+sin(a)*r*0.55]);}
      volume({o:J_,d:rgb('#8a6a2c'),b:rgb('#a88030'),l:J_},function(){mPoly(pts);});
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#1c0a0c'),.45*(1-(y-SOL)/9));
    }
    function halt(x,y,l,r){ligne(x-l/2,y,x+l/2,y,ACIER.b,2);[-1,1].forEach(function(g){bloc(FER,x+g*l/2-2,y-r,4,r*2+1);});}
    function meubles(){
      ombreMur(148,28,44,50);ombreMur(62,30,26,44);ombreMur(194,60,20,60);
      /* le râtelier à disques, à droite */
      bloc(FER,196,66,4,58);bloc(FER,214,66,4,58);
      [[80,7],[96,9],[113,10]].forEach(function(q,i){ligne(198,q[0],216,q[0],ACIER.d,2);rond([ROUGE,OR,FER][i],207,q[0],q[1],q[1]);rond(ACIER,207,q[0],2.4,2.4);});
      /* le tableau noir */
      bloc(BOIS,146,24,48,50);rect(149,27,42,44,rgb('#24463a'));bloc(BOIS,150,74,40,4);
      ligne(153,32,153,66,CRAIE);ligne(153,66,188,66,CRAIE);for(var k=0;k<4;k++){point(151,38+k*7,CRAIE);}
      rect(182,72,6,2,CRAIE);
      /* l'affiche au bras et les trophées */
      bloc(OR,62,28,26,34);rect(64,30,22,30,rgb('#d8c098'));
      volume(PEAU,function(){mCapsule(66,52,80,53,3.4,3.4);mEllipse(72,49,5.6,5);mCapsule(80,53,81,41,3.6,2.4);mEllipse(79,39,4.4,3.8);});ligne(68,48,75,45,PEAU.l);ligne(77,39,81,39,PEAU.o);rect(66,32,18,2,ROUGE.b);bloc(ROUGE,64,47,4,11);
      bloc(BOIS,58,72,36,4);
      [[65,0],[78,1],[88,0]].forEach(function(q){var t=q[1]?OR:ACIER;poly(t,[[q[0]-4,62+4*(1-q[1])],[q[0]+4,62+4*(1-q[1])],[q[0]+1,69],[q[0]-1,69]]);bloc(t,q[0]-1,68,3,3);bloc(BOIS,q[0]-3,70,7,3);});
      /* la potence du sac */
      bloc(FER,26,18,26,3);ligne(27,20,27,36,FER.b,2);ligne(27,32,38,20,FER.d,2);
      /* le râtelier à haltères sous le tableau */
      [150,188].forEach(function(x){bloc(FER,x,100,3,22);});bloc(FER,148,108,45,3);bloc(FER,148,119,45,3);
      [[160,104,8,3],[180,103,10,4],[159,115,12,4],[181,115,10,3]].forEach(function(q){halt(q[0],q[1],q[2],q[3]);});
      /* le banc */
      bloc(CUIR,60,108,32,7);bloc(FER,64,115,4,9);bloc(FER,84,115,4,9);
      /* la lampe industrielle */
      ligne(120,15,120,22,FER.b,1.6);poly(FER,[[113,22],[127,22],[136,32],[104,32]]);
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#1c1014'));murs();sol();meubles();G.eclairer(f,lum);
      disque(120,33,9,2.6,emi('#fff2c0'));
      for(var y=35;y<116;y++){var l=14+(y-35)*0.6;for(var x=round(120-l);x<=120+l;x++)if((1-abs(x-120)/l)*(1-(y-35)/90)>bayer(x,y)*0.9)teinte(x,y,rgb('#ffe0a0'),.055);}}

    /* ---------- premier plan : la fonte et le ravitaillement ---------- */
    function peindrePremier(f){
      G.viser(f);
      var NOIRP=T('#040308','#121018','#201e2a','#46425a'),CUIRP=T('#160606','#3a1010','#56181a','#86302c'),BOISP=T('#12080a','#2a1614','#3e221a','#66402a'),
          ORP=T('#2a1408','#6a4014','#966022','#d29a3c'),CREME=T('#261c1c','#7a6660','#a08c80','#ccb8a8'),VERREP=T('#101c28','#264050','#38586a','#7aa0b0'),i;
      var CHAUD=rgb('#e09858');
      function kettle(x,y,r,t){volume(t,function(){mCapsule(x-r*0.55,y-r*0.6,x-r*0.45,y-r*1.45,2,2);mCapsule(x-r*0.45,y-r*1.45,x+r*0.45,y-r*1.45,2,2);mCapsule(x+r*0.45,y-r*1.45,x+r*0.55,y-r*0.6,2,2);});
        rond(t,x,y,r,r*0.92);bloc(t,x-r*0.6,y+r*0.68,r*1.2+1,3);ligne(x-r*0.55,y-r*0.45,x-r*0.2,y-r*0.65,t.l,1.6);disque(x,y+1,r*0.35,r*0.35,t.d);ligne(x-2,y+1,x+2,y+1,CHAUD);}
      /* gauche : deux poids, le gros haltère et le chronomètre */
      kettle(12,182,12,NOIRP);kettle(34,190,9,CUIRP);
      poly(BOISP,[[-4,199],[64,197],[64,212],[-4,212]]);ligne(0,199,63,197,CHAUD);
      volume(NOIRP,function(){mCapsule(18,200,52,197,2.6,2.6);});ligne(20,199,50,196.4,rgb('#8a88a0'));
      [[14,200],[56,196.5]].forEach(function(q){rond(NOIRP,q[0],q[1],6,9.5);rond(CUIRP,q[0]+(q[0]<30?-1:1),q[1],3.4,7);rond(ORP,q[0]+(q[0]<30?-1:1),q[1],1.4,2.4);});
      rond(ORP,42,189,6.4,6.4);disque(42,189,4.6,4.6,rgb('#c8b8a0'));ligne(42,189,42,185.6,K);ligne(42,189,45,190,K);bloc(ORP,41,180,3,3);
      /* droite : caisse, shaker, œufs, médaille et serviette */
      poly(BOISP,[[190,190],[246,188],[246,212],[192,212]]);ligne(192,190,240,188.4,CHAUD);for(i=0;i<3;i++)ligne(192,196+i*6,244,194+i*6,BOISP.o);
      poly(VERREP,[[223,166],[240,166],[238,189],[225,189]]);rect(226,175,11,13,rgb('#a83a50'));rect(226,175,11,2,rgb('#e8788a'));bloc(CUIRP,222,161,20,6);bloc(CUIRP,228,157,7,5);ligne(226,168,226,184,rgb('#a8d0dc'));
      poly(CREME,[[194,182],[220,181],[217,190],[197,190]]);[[199,180],[206,178],[213,180],[206,183]].forEach(function(q){rond(CREME,q[0],q[1],3.6,4.4);point(q[0]-1,q[1]-2,BLANC);});
      poly(CUIRP,[[198,189],[216,189],[220,204],[212,208],[196,200]]);ligne(203,190,212,204,rgb('#d8d0c0'),2);ligne(199,192,208,204,rgb('#d8d0c0'),1.2);
      ligne(224,190,229,200,rgb('#3858a8'),3);ligne(236,190,231,200,rgb('#a83838'),3);rond(ORP,230,204,6,6);rect(228.5,202.5,3,3,ORP.l);
    }

    /* ---------- les objets vivants ---------- */
    /* le sac de frappe : se balance au repos, s'envole sous les coups */
    var COUPS=[1.2,1.65,2.1,2.85];
    function angleSac(t,D,q){var a=sin(t*PI2*round(D/3.4)/D)*0.035;if(q.nom==='boxer')COUPS.forEach(function(c,i){var d=q.u-c;if(d>0&&d<2.2)a-=sin(d*6.5)*(1-d/2.2)*(1-d/2.2)*(i===3?0.42:0.16);});return a;}
    function sac(t,D,q){
      var a=angleSac(t,D,q),cx=44,cy=20,L=48,x=cx+sin(a)*L,y=cy+cos(a)*L,bx=x+sin(a)*44,by=y+cos(a)*44;
      ligne(cx,cy,x-6,y+2,ACIER.d);ligne(cx,cy,x+6,y+2,ACIER.d);ligne(cx,cy,x,y,ACIER.b);
      volume(CUIR,function(){mCapsule(x+sin(a)*9,y+cos(a)*9,bx-sin(a)*6,by-cos(a)*6,10,10.5);});
      [0.3,0.72].forEach(function(u){var px=mix(x,bx,u),py=mix(y,by,u);ligne(px-cos(a)*9,py+sin(a)*9,px+cos(a)*9,py-sin(a)*9,OR.d,2.4);});
      var mx=mix(x,bx,0.5),my=mix(y,by,0.5);disque(mx,my,3.4,3.4,rgb('#e8dcc8'));rect(mx-1,my-2,2,4,CUIR.b);
    }
    /* la barre chargée : au sol, ou dans ses mains */
    var haltX=BARRE.x,haltY=BARRE.y-7,haltL=1;
    function barre(plie){
      var x=haltX,y=haltY,i,pts=[];for(i=-8;i<=8;i++){var u=i/8;pts.push([x+u*34,y+plie*u*u]);}
      for(i=1;i<pts.length;i++)ligne(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],ACIER.b,2);
      [-1,1].forEach(function(g){var bx=x+g*28,by=y+plie*0.7;bloc(FER,bx-2,by-8,5,17);bloc(ROUGE,bx+g*5-1,by-6,4,13);bloc(ACIER,bx+g*9-1,by-2,3,5);point(bx-1,by-7,ACIER.l);});
    }
    function tableau(t,D,q){
      var nom=q.nom,u=q.u,hs=[10,15,21,28],i,c=[rgb('#8ad0f0'),rgb('#f0d060'),rgb('#90e090'),rgb('#ff8870')];
      var plus=nom==='noter'?doux(clamp((u-1.2)/1.8,0,1))-doux(clamp((u-4.6)/1,0,1)):0;
      for(i=0;i<4;i++){var h=hs[i]*(0.62+0.12*sin(t*PI2*round(D/(3+i))/D+i))+plus*(8+i*2);h=min(38,h);rect(157+i*8,66-h,5,h,c[i]);for(var y=66-h+2;y<66;y+=3)point(157+i*8+(y%2)*2,y,rgb('#24463a'));}
      if(plus>0.5){ligne(156,56,166,48,CRAIE);ligne(166,48,171,52,CRAIE);ligne(171,52,185,34,CRAIE,1.4);ligne(185,34,180,35,CRAIE);ligne(185,34,185,39,CRAIE);}
    }
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x,y,i;
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?POTF:POT):py>s-0.5?POTC:0;});
      for(i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,POTC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'biceps',d:4.6,x:120,y:172,face:0},
      /* la barre est posée DEVANT ses pieds (Norman, 2026-12-26 : « il se place devant et arrive à la prendre, alors qu'il doit être derrière ») : il la contourne par la droite, la soulève de derrière, et repart sans la traverser */
      {aller:[[170,164],[172,142],[120,144]]},
      {geste:'soulever',d:6.4,x:120,y:144,face:0},
      {aller:[[96,142],[72,143]]},
      {geste:'boxer',d:5,x:68,y:143,face:-1.2},
      {aller:[[76,166],[100,180]]},
      {geste:'boire',d:5,x:130,y:180,face:0},
      {aller:[[162,162],[174,141]]},
      {geste:'noter',d:5.6,x:172,y:139,face:2.5},
      {aller:[[184,150],[168,170],[120,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    var VIDE={fiole:false,fg:'poing',fd:'poing'};
    function avec(a,b){var o={},k;for(k in a)o[k]=a[k];for(k in b)o[k]=b[k];return o;}
    var gestes={
      biceps:[[0.3,{}],[0.8,avec(VIDE,{bas:2.6,mg:[-9,18,8],md:[9,18,8],froncer:0.8,bouche:'plat'})],[1.25,avec(VIDE,{bas:0,etir:1.07,mg:[-17,34,3],md:[17,34,3],bouche:'dents',froncer:0.5,sourcil:-0.2})],
        [1.5,{mg:[-14,39,4],md:[14,39,4],bouche:'rire',yeux:'joie',saut:1}],[1.9,{mg:[-18,33,3],md:[18,33,3],bouche:'dents',yeux:'ouvert'}],[2.2,{mg:[-14,39,4],md:[14,39,4],bouche:'rire',yeux:'joie',etir:1.1}],
        [2.8,{mg:[-19,24,6],md:[6,24,11],dface:0.55,roulis:0.14,bouche:'rire',yeux:'joie',bas:1.5,etir:1.02},'r'],[3.4,{mg:[-6,24,11],md:[19,24,6],dface:-0.55,roulis:-0.14,bouche:'dents',yeux:'ouvert',sourcil:1},'r'],
        [3.9,{dface:0,roulis:0,mg:[-18,44,2],md:[18,44,2],saut:5,bas:0,etir:1.1,bouche:'rire',yeux:'joie'},'v'],[4.6,REPOS]],
      soulever:[[0.3,{}],[0.9,avec(VIDE,{mg:[-13,10,11],md:[13,10,11],bas:8,penche:2.4,etir:0.9,froncer:0.6,bouche:'plat',regard:[0,0.8]})],
        [1.5,{mg:[-13,9,11],md:[13,9,11],bas:8.6,penche:2.6,froncer:1.3,bouche:'dents',yeux:'clos'}],[2.3,{mg:[-13,21,11],md:[13,21,11],bas:2,penche:0.6,etir:0.96,froncer:1.4,bouche:'dents',yeux:'mi',roulis:0.06},'v'],
        [2.7,{mg:[-13,24,11],md:[13,24,11],bas:4,roulis:-0.08,bouche:'dents',yeux:'clos',froncer:1.4}],[3.3,{mg:[-15,46,3],md:[15,46,3],bas:0,etir:1.09,penche:0,bouche:'o',yeux:'grand',froncer:0,sourcil:1.6,ty:-1},'r'],
        [3.8,{mg:[-15,46,3],md:[15,46,3],bouche:'rire',yeux:'joie',roulis:0.1}],[4.4,{mg:[-15,45,3],md:[15,45,3],bouche:'rire',yeux:'joie',roulis:-0.1,bas:1.6}],
        [4.8,{mg:[-13,24,11],md:[13,24,11],bas:2,bouche:'o',yeux:'ouvert',roulis:0,sourcil:0}],[5.3,{mg:[-13,9,11],md:[13,9,11],bas:8.6,penche:2.4,etir:0.9,bouche:'plat'},'v'],[6.4,REPOS]],
      boxer:[[0.3,{}],[0.8,avec(VIDE,{mg:[-8,28,9],md:[8,27,10],bas:2.4,froncer:1,bouche:'dents',penche:0.8})],
        [1.2,{mg:[-4,29,24],penche:3,etir:1.04,bouche:'o'},'v'],[1.45,{mg:[-9,28,9],penche:0.6,bouche:'dents'},'v'],[1.65,{md:[4,29,24],penche:3,bouche:'o'},'v'],[1.9,{md:[9,27,10],penche:0.6,bouche:'dents'},'v'],
        [2.1,{mg:[-4,29,24],penche:3,bouche:'o'},'v'],[2.4,{mg:[-10,22,4],md:[12,14,0],bas:5,penche:-1,bouche:'plat',yeux:'mi'}],[2.85,{md:[2,34,24],mg:[-9,28,9],bas:0,saut:4,etir:1.1,penche:3.4,yeux:'clos',bouche:'rire'},'v'],
        [3.3,{md:[14,18,6],saut:0,bas:1.5,penche:0,yeux:'grand',bouche:'o',sourcil:1.4},'v'],[3.8,{mg:[-18,42,3],md:[10,24,8],yeux:'joie',bouche:'rire',saut:3,dface:0.7,froncer:0},'r'],[4.2,{saut:0,bas:2,mg:[-17,38,3],dface:0.9,yeux:'joie',bouche:'rire'},'v'],[5,REPOS]],
      boire:[[0.3,{}],[0.8,{md:[12,30,9],bouche:'dents',sourcil:1,regard:[0.8,0.3]},'r'],[1.4,{md:[7,35,11],pf:-1.3,ta:-1.6,yeux:'clos',bouche:'o',mg:[-14,20,3],fg:'poing'}],[2.4,{md:[7,36,11],pf:-1.9,ta:-2.4,yeux:'clos',bouche:'o',bas:-0.5,etir:1.04}],
        [2.8,{md:[15,22,7],pf:0.12,ta:0,yeux:'grand',bouche:'o',sourcil:1.8,froncer:-0.5,bas:3,etir:0.92},'v'],[3.2,{mg:[-19,40,3],md:[19,40,3],fg:'poing',etir:1.18,bas:0,saut:4,yeux:'clos',bouche:'dents',froncer:1},'r'],
        [3.8,{mg:[-18,34,3],md:[18,36,3],fg:'poing',etir:1.14,yeux:'joie',bouche:'rire',froncer:0,saut:0}],[4.4,{etir:1,bas:1.5,mg:[-13,20,4],yeux:'joie',bouche:'rire'}],[5,REPOS]],
      noter:[[0.3,{}],[0.8,{fg:'index',regard:[1,-0.5],mg:[-14,32,9],bouche:'langue',froncer:0.6}],[1.2,{mg:[-15,28,13],penche:1.2,bouche:'langue'}],[1.6,{mg:[-10,36,13],bouche:'langue'}],[2.0,{mg:[-17,34,13],bouche:'langue',bas:1}],
        [2.4,{mg:[-9,41,13],bouche:'langue'}],[2.8,{mg:[-16,44,13],bouche:'dents',etir:1.04}],[3.4,{mg:[-12,16,3],fg:'poing',penche:0,dface:1.2,yeux:'mi',bouche:'dents',sourcil:1,froncer:0},'r'],
        [3.9,{dface:2.1,bas:3,mg:[-9,20,8],fg:'poing',yeux:'clos',bouche:'dents'}],[4.3,{dface:2.4,saut:8,bas:0,etir:1.12,mg:[-19,45,3],fg:'poing',md:[18,42,3],yeux:'joie',bouche:'rire'},'v'],[4.7,{dface:2.4,saut:0,bas:3,mg:[-16,30,4],yeux:'joie',bouche:'rire'},'v'],[5.6,REPOS]]
    };

    /* ---------- à chaque image ---------- */
    function animer(t,D){
      var f=sin(t*PI2*round(D*1.5)/D);tache(120,34,17+f,8,rgb('#ffe0a0'),0.24,4);
      for(var i=0;i<9;i++){var u=(t*round(D/10)/D+alea(i))%1,x=120+(alea(i+20)-0.5)*(24+u*60)+sin(u*PI2*2+i)*2,y=38+u*80;if(sin(u*PI)>0.5)melange(round((x+.5)*G.z),round((y+.5)*G.z),rgb('#ffe8c0'),0.55*sin(u*PI));}
      [[65,63],[78,64],[88,63]].forEach(function(p,n){var v=((t*round(D/3)/D)+n*0.33)%1;if(v<0.12)etoile(p[0],p[1],v<0.03||v>0.09?1:2,ORC);});
    }
    function objets(t,D,q){
      var porte=q.nom==='soulever'&&q.u>1.3&&q.u<5.45;
      if(!porte){haltX=BARRE.x;haltY=BARRE.y-7;}
      var plie=q.nom==='soulever'&&q.u>2&&q.u<4.9?3+sin(q.u*14)*1.4*max(0,1-abs(q.u-3.6)):1;
      return [
        {y:118,x:170,peindre:function(){tableau(t,D,q);}},
        {y:136,x:44,peindre:function(){sac(t,D,q);}},
        /* la barre portée passe devant lui */
        {y:porte?999:BARRE.y,x:BARRE.x,peindre:function(){if(!porte)barre(plie);}}
      ];
    }
    
    function cibles(P,q){PP=P;nCh=0;P.ty-=3.8;P.devantD=q.nom==='soulever'||q.nom==='boxer';}
    function parDessus(P,q){
      PP=null;
      if(q.nom==='soulever'&&q.u>1.3&&q.u<5.45&&P.mains&&P.mains[0]&&P.mains[1]){
        var a=P.mains[0],b=P.mains[1];haltX=(a[0]+b[0])/2;haltY=(a[1]+b[1])/2;if(haltY>BARRE.y-7)haltY=BARRE.y-7;
        barre(q.u>2&&q.u<4.9?3+sin(q.u*14)*1.4*max(0,1-abs(q.u-3.6)):1.5);
        [a,b].forEach(function(m){volume(PEAU,function(){mEllipse(m[0],haltY+0.5,3.8,3.2);});ligne(m[0]-2,haltY+1,m[0]+2,haltY+1,PEAU.d);});
      }
    }
    function goutte(x,y){point(x,y-1,emi('#c8f0ff'));rect(x-0.5,y,2,2,emi('#6ac8f8'));}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1];
      if(nom==='biceps'&&u>1.3&&u<2.5){etoile(tx-30,ty+8,(floor(u*9)%2)+1,ORC);etoile(tx+30,ty+4,2-(floor(u*9)%2),ORC);}
      if(nom==='biceps'&&u>2.7&&u<3.9){etoile(tx+(u<3.3?8:-8),ty+7,(floor(u*10)%2)+1,REFLET);}
      if((nom==='soulever'&&u>1.6&&u<4.6)||(nom==='boxer'&&u>1.5&&u<3.5)){for(i=0;i<4;i++){var v=(u*1.5+i/4)%1,g=i%2?1:-1;goutte(tx+g*(13+v*11),ty-6-sin(v*PI)*9+v*12);}}
      if(nom==='soulever'&&u>3.3&&u<4.6){for(i=0;i<3;i++){var v2=(u-3.3)*1.6+i/3;etoile(tx-24+i*24,ty-22-(v2%1)*6,(v2%1)<0.3?1:2,ORC);}}
      if(nom==='soulever'&&u>5.3&&u<5.9){var w=(u-5.3)/0.6;[-1,1].forEach(function(g){tache(BARRE.x+g*(30+w*12),BARRE.y+2-w*4,8+w*6,4+w*3,rgb('#e8c8a0'),0.7*(1-w),3);});}
      if(nom==='boxer')COUPS.forEach(function(c,k){var d=u-c;if(d>=0&&d<0.22){var x=52,y=k===3?102:108,r=(k===3?11:7)+d*20;for(i=0;i<8;i++){var an=i*PI2/8+k;ligne(x+cos(an)*r*0.5,y+sin(an)*r*0.5,x+cos(an)*r,y+sin(an)*r,i%2?ORC:REFLET);}disque(x,y,2.6,2.6,REFLET);}});
      if(nom==='boire'&&u>2.8&&u<4.6){
        var a=(u-2.8)/1.8;tache(tx,ty+22,34+a*14,42,rgb('#ff6040'),0.4*(1-a),5);
        for(i=0;i<16;i++){var v3=(a*2+alea(i))%1,x3=tx+(alea(i+3)-0.5)*62,y3=q.y-4-v3*76;if(a<0.85)ligne(x3,y3,x3,y3-5*(1-v3),i%2?POTC:ORC);}
        if(u>3.2&&u<4)etoile(tx+22,ty-10,3,ORC);
      }
      if(nom==='noter'&&u>1.1&&u<2.9&&P.mains){var m=P.mains[0];rect(m[0]+1,m[1]-6,2,4,REFLET);for(i=0;i<5;i++){var v4=(u*2.4+i/5)%1;point(m[0]+(alea(i)-0.5)*10,m[1]-4+v4*12,CRAIE);}}
      if(nom==='noter'&&u>4.2&&u<5){etoile(176,28,3,ORC);etoile(192,44,2,ORC);}
    }

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.98,1.14],fond:[134,182],vitesse:42,foulee:13,lumPerso:lumPerso,lumObjet:lum,lampeX:120,lisere:[34,18,4],ombre:rgb('#1c0810'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:1.6};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.stats=stats_;
})();
