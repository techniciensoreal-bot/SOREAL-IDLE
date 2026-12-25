/* SOREAL IDLE — labos en pixel art, réglages du Labo des NGU d'énergie : un grand échalas blond ébouriffé (lunettes de soudeur sur le front) dans son atelier électrique.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (labos-pixel-base-v1.js). */
(function(){
  'use strict';
  function energie_(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,melange=G.melange,teinte=G.teinte,tache=G.tache,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly,etoile=G.etoile;
    var PEAU=T('#8a5248','#d49a84','#f4c2a4','#fcdcc4'),CHEV=T('#8a6208','#d4a414','#f4d832','#fff48a'),NEZ=T('#a05048','#e0806c','#f29c86','#fcc0a8');
    var ARD=T('#10101c','#2a2c40','#40445c','#62688a'),CUIVRE=T('#3c1808','#8a4418','#c26c28','#f0a050'),ACIER=T('#343846','#727888','#a2a8b8','#dce2ee'),JAUNE=T('#4a3404','#a87c08','#e0ae14','#fcdc50'),
        BOIS=T('#201210','#422820','#60402c','#80583c'),ROUGE=T('#4a0c10','#98201c','#d03830','#f46c58'),VERRE_=T('#2c4a40','#6a9c88','#98c4b0','#e4fcf0'),NOIRP=T('#08080e','#16161f','#242432','#40405a'),
        HAM=T('#5a2c10','#b06c2c','#e09a48','#fcc878'),CAOU=T('#0a0a10','#1a1a24','#2c2c3a','#48485c');
    var BLANC=rgb('#f4f0f6'),K=rgb('#201408'),POT=emi('#48e050'),POTC=emi('#d0ffb0'),POTF=emi('#1ca838'),REFLET=emi('#f4fff0'),ELEC=emi('#9adcff'),ELECC=emi('#f0fcff'),ELECF=emi('#4a90f8'),ORC=emi('#ffe048');

    var style={peau:PEAU,cheveux:CHEV,blouse:T('#666878','#b4b8c0','#e4e8e8','#fcffff'),chemise:T('#5a4004','#b08808','#e4bc18','#fce458'),noeud:CAOU,pantalon:T('#10182c','#1e2c4c','#2c406c','#42589a'),
      souliers:JAUNE,gants:CAOU,monture:T('#2a2c40','#4c5068','#6a7090','#a0a8c8'),stylo:ROUGE,nez:NEZ,
      carrure:{largeur:0.74,hauteur:1.08,tete:11.4,jambes:22,blouse:5},verre:[3.4,3.4],frange:0.66,
      touffes:[[0,1.2,14],[0.7,1.0,12],[-0.7,1.0,12],[1.5,0.75,11],[-1.5,0.75,11],[2.4,0.6,12],[-2.4,0.6,12],[3.14,0.8,12],[0.35,1.45,11],[-0.4,1.4,13],[2.8,1.1,11],[-2.8,1.15,11]]};

    var PP=null,nCh=0,vol0=G.volume,zap=0;
    function tete(P){var s=P.s,ct=cos(P.th),st=sin(P.th),C=style.carrure,h=C.jambes-P.bas*1+P.saut+23*P.etir+12.8+P.ty,a=P.penche*1.4+P.ta,c=P.tx,
        x=P.x+(c*C.largeur*ct+a*st)*s,y=P.y-(h*C.hauteur-(a*ct-c*st)*0.22)*s,rx=C.tete*s*1.02,ry=C.tete*s*0.94;
      return {x:x,y:y,rx:rx,ry:ry,ct:ct,st:st,s:s,sur:function(az,e,k){var z=az+P.th;return {x:x+sin(z)*cos(e)*rx*k-P.roulis*sin(e)*ry*0.6,y:y-sin(e)*ry*k+P.roulis*sin(z)*cos(e)*2,z:cos(z)*cos(e)};}};}
    /* les lunettes de soudeur relevées sur le front, et les taches de rousseur */
    function lunettes(P){var h=tete(P),i,prec=null;
      for(i=-16;i<=16;i++){var p=h.sur(i/16*PI,0.6,1.08);if(p.z<-0.05){prec=null;continue;}if(prec)ligne(prec.x,prec.y,p.x,p.y,CUIVRE.d,2.4);prec=p;}
      [-1,1].forEach(function(g){var o=h.sur(g*0.42,0.62,1.1);if(o.z<0.2)return;var r=4*min(1,o.z*1.2)*P.s;
        vol0(CUIVRE,function(){mEllipse(o.x,o.y,r+1,4.4*P.s);});disque(o.x,o.y,r*0.62,2.8*P.s,emi(zap>0?'#e0f8ff':'#2a9a8c'));point(o.x-1,o.y-1,ELECC);point(o.x,o.y-2,ELECC);});}
    function rousseur(P){var h=tete(P);[-1,1].forEach(function(g){[[0.62,-0.28],[0.82,-0.22],[0.74,-0.4]].forEach(function(q){var p=h.sur(g*q[0],q[1],0.98);if(p.z>0.35)point(p.x,p.y,rgb('#b86a44'));});});}
    /* électrocuté : la tignasse se dresse */
    function herisson(P){var h=tete(P),i;vol0(CHEV,function(){for(i=0;i<11;i++){var a=-PI*(0.06+i*0.088),l=(1.5+0.45*(i%2)+0.12*sin(P.seg.t*40+i*2))*zap+1*(1-zap);
      mCapsule(h.x+cos(a)*h.rx*0.85,h.y+sin(a)*h.ry*0.85,h.x+cos(a)*h.rx*l,h.y+sin(a)*h.ry*l,3*P.s,0.6);}});}
    G.volume=function(t,fn,sans){
      if(PP&&t===CHEV&&nCh===1&&zap>0)herisson(PP);
      vol0(t,fn,sans);if(!PP)return;if(t===NEZ)rousseur(PP);else if(t===CHEV&&++nCh===2){var P=PP;PP=null;lunettes(P);}};

    var lum=G.lumiere([0.42,0.42,0.62],[
      {x:118,y:36,rx:120,ry:80,c:[0.44,0.42,0.24]},
      {x:118,y:160,rx:112,ry:52,c:[0.50,0.46,0.30]},
      {x:44,y:88,rx:48,ry:62,c:[0.12,0.44,0.14]},
      {x:198,y:66,rx:52,ry:62,c:[0.12,0.28,0.56]}]);
    function lumPerso(x,y){var l=lum(x,y-6);return [clamp(l[0]*0.8+0.26,0.88,1.05),clamp(l[1]*0.8+0.26,0.88,1.05),clamp(l[2]*0.8+0.22,0.86,1.06)];}
    var SOL=116,ROUE={x:120,y:96,r:19},CUVE={x:42},TES={x:198},LEV={x:74,y:70};

    function poly(t,pts){volume(t,function(){mPoly(pts);});}
    function bloc(t,x,y,w,h){poly(t,[[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);}
    function rond(t,x,y,rx,ry){volume(t,function(){mEllipse(x,y,rx,ry);});}
    function ombreMur(x,y,w,h){var i,j,n=rgb('#06060e');for(j=0;j<h;j++)for(i=0;i<w;i++)teinte(x+i+(x>120?-4:4),y+j+5,n,.34);}

    /* ---------- l'atelier ---------- */
    function murs(){
      var P=[rgb('#545870'),rgb('#5c607a'),rgb('#4e5268')],J=rgb('#2c2e42'),C=rgb('#747a98');
      remplir(0,0,240,148,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0,bas=SOL+cote*1.35;if(y>bas)return 0;
        var haut=12-cote*0.55;if(y<haut)return rgb('#181824');
        if(y>bas-30-cote*0.4){var py=y-(bas-30-cote*0.4);if(py<4){var u0=cote?x*2.4:x;return (((u0+py*1.6)%12+12)%12)<6?rgb('#e8b818'):rgb('#26222a');}
          var u1=cote?x*2.6:x,m=((u1%14)+14)%14;return m<1.3?J:m<3?rgb('#666c88'):rgb('#464a62');}
        var r=floor(y/18),u=(cote?x*2.4:x)+(r%2)*20,i=floor(u/40),du=u-i*40,dv=y-r*18;
        if(dv<1.2||du<1.2)return J;if(dv<2.4||du<2.4)return C;
        if((abs(du-5)<0.9||abs(du-36)<0.9)&&(abs(dv-5)<0.9||abs(dv-14)<0.9))return J;
        if(alea(floor(x*0.7)+floor(y*1.3)*173)>.985)return rgb('#7c5040');
        return P[floor(alea(i*29+r*13)*3)];});
      ligne(21,12,21,SOL,J,1.5);ligne(218,12,218,SOL,J,1.5);
      /* les gros tuyaux de cuivre au plafond */
      bloc(CUIVRE,0,7,240,7);bloc(ACIER,0,15,240,4);for(var x=16;x<240;x+=44){bloc(ACIER,x,5,5,12);}
    }
    function sol(){
      var A=rgb('#4a4650'),B=rgb('#524e58'),J=rgb('#25222c'),C=rgb('#706a78');
      remplir(0,SOL,240,205,function(x,y){
        var cote=x<22?22-x:x>218?x-218:0;if(y<=SOL+cote*1.35)return 0;
        var d=y-52,u=(x-120)/d*4.4+40,v=640/d,i=floor(u),j=floor(v),du=u-i,dv=v-j;
        if(du*d/4.4<1||dv*d*d/640<1)return J;if(du*d/4.4<2)return C;
        var q=floor(x/4)+floor(y/3);if(floor(x)%4<2&&floor(y)%3===0&&q%2===0)return C;
        return (i+j)%2?A:B;});
      /* le tapis isolant, cerclé de jaune et noir, frappé d'un éclair */
      disque(118,166,73,22.6,rgb('#141016'));remplir(45,143,192,189,function(x,y){var a=(x-118)/71,b=(y-166)/21.6,d=a*a+b*b;return d<=1&&d>0.8?((floor((M.atan2(b,a)+PI)*9)%2)?rgb('#e8b818'):rgb('#201c22')):0;});
      disque(118,166,63,19,rgb('#2c2c40'));disque(118,166,58,17,rgb('#34364c'));
      volume({o:rgb('#6a4a08'),d:rgb('#b08810'),b:rgb('#d8ac18'),l:rgb('#f8d850')},function(){mPoly([[126,150],[102,168],[117,168],[108,183],[138,162],[121,162],[136,150]]);});
      for(var y=SOL;y<SOL+9;y++)for(var x=22;x<219;x++)teinte(x,y,rgb('#08060e'),.45*(1-(y-SOL)/9));
    }
    function meubles(){
      ombreMur(28,42,30,86);ombreMur(64,52,24,44);ombreMur(98,76,44,42);ombreMur(146,36,30,36);
      /* la grande cuve à énergie */
      bloc(ACIER,26,116,34,10);bloc(ARD,28,126,30,4);bloc(ACIER,28,40,30,8);rond(CUIVRE,43,40,10,5);
      volume(VERRE_,function(){mPoly([[29,47],[57,47],[57,117],[29,117]]);});rect(33,50,20,64,rgb('#10241c'));
      bloc(CUIVRE,40,26,5,13);bloc(CUIVRE,42,24,18,5);
      /* le tableau du grand levier */
      bloc(ARD,62,54,26,40);rect(65,57,20,34,rgb('#1e2032'));bloc(CUIVRE,73,60,4,28);rect(74,62,2,24,K);
      [[64,56],[84,56],[64,90],[84,90]].forEach(function(q){point(q[0],q[1],ACIER.l);});
      /* le pied de la roue-dynamo et ses bornes */
      [-1,1].forEach(function(g){volume(BOIS,function(){mCapsule(ROUE.x,ROUE.y,ROUE.x+g*18,124,2.8,2.6);});});bloc(BOIS,ROUE.x-24,122,48,5);
      bloc(CUIVRE,139,108,12,14);rect(142,111,6,3,K);
      /* l'étagère à ampoules et le plan du circuit */
      bloc(BOIS,148,64,32,4);[[154,ELEC],[164,JAUNE],[174,ROUGE]].forEach(function(q,i){bloc(ACIER,q[0]-2,59,5,5);rond(VERRE_,q[0],55,4,5);ligne(q[0]-1,55,q[0]+1,55,i===1?JAUNE.l:CUIVRE.b);});
      bloc(ACIER,147,28,32,26);rect(149,30,28,22,rgb('#1c4a78'));var L_=rgb('#a8d4f8');[[152,35,162,35],[162,35,162,45],[162,45,173,45],[152,45,157,45],[157,45,157,39],[168,35,173,35],[173,35,173,45]].forEach(function(q){ligne(q[0],q[1],q[2],q[3],L_);});anneau(166,40,3,3,1,function(){return L_;});
      /* le socle de la bobine */
      bloc(ARD,183,112,31,16);rect(187,117,6,4,rgb('#e8b818'));rect(204,117,6,4,rgb('#e8b818'));
      /* les câbles au sol */
      [[rgb('#14121c'),0],[rgb('#a02c28'),2.6]].forEach(function(q){for(var a=58;a<184;a++){var y=126+q[1]+sin(a*0.09+q[1]*2)*2.4;point(a,y,q[0]);point(a,y+1,q[0]);}});
    }
    function peindreDecor(f){G.viser(f);rect(0,0,240,205,rgb('#181824'));murs();sol();meubles();G.eclairer(f,lum);}

    /* ---------- premier plan : le matériel ---------- */
    function peindrePremier(f){
      G.viser(f);
      var SOMB=T('#08060c','#181420','#262030','#443a54'),CUIP=T('#1c0a04','#4a240c','#6c3814','#a86028'),JAUP=T('#201604','#5a4208','#80600c','#b89020'),ACP=T('#101420','#30384a','#485268','#7c88a0'),
          ROUP=T('#1c0408','#500e14','#74181c','#a83430'),VERP=T('#101c20','#244440','#346058','#6aa898');
      var CHAUD=rgb('#88c8e8'),i;
      function pile(x,y,w,h,t){bloc(t,x,y,w,h);bloc(JAUP,x,y+h*0.55,w,h*0.3);bloc(ACP,x+w*0.3,y-3,w*0.45,4);ligne(x+2,y+2,x+2,y+h-3,t.l);point(x+w/2,y+4,BLANC);ligne(x+w/2-1,y+5,x+w/2+1,y+5,BLANC);point(x+w/2,y+6,BLANC);}
      function bobine(x,y,r){rond(SOMB,x,y,r,r*0.5);var k;for(k=0;k<3;k++){anneau(x,y-2-k*3,r*0.82,r*0.4,2.2,function(a,b){return b<0?CUIP.d:CUIP.b;});ligne(x-r*0.6,y-k*3+r*0.3-2,x+r*0.2,y-k*3+r*0.4-2,CUIP.l);}}
      /* gauche : deux piles, la bobine et le tournevis */
      pile(3,170,13,26,ROUP);pile(19,178,11,20,ACP);
      poly(SOMB,[[-4,197],[62,195],[62,212],[-4,212]]);ligne(0,197,61,195,CHAUD);
      bobine(46,194,13);ligne(47,183,58,172,CUIP.b,1.4);point(58,171,CHAUD);point(59,170,BLANC);
      volume(ROUP,function(){mCapsule(8,203,22,201,3,3);});ligne(22,201,38,199.4,rgb('#a8b0c8'),2);ligne(8,202,20,200,rgb('#e86860'));
      /* droite : caisse à outils, pince, ampoule de rechange, batterie de voiture */
      poly(SOMB,[[180,197],[246,194],[246,212],[182,212]]);ligne(182,197,240,194.6,CHAUD);
      poly(ROUP,[[206,178],[244,176],[244,194],[208,196]]);ligne(207,178,243,176,rgb('#e86860'));volume(ACP,function(){mCapsule(218,177,219,171,1.4,1.4);mCapsule(219,171,232,170,1.4,1.4);mCapsule(232,170,233,176,1.4,1.4);});bloc(ACP,222,183,7,5);
      bloc(ACP,236,160,4,17);disque(238,159,3.6,3.6,ACP.b);rect(237,154,2,6,SOMB.o);
      ligne(190,200,206,190,rgb('#7c88a0'),2.4);ligne(196,202,206,190,rgb('#485268'),2.4);ligne(184,204,192,199,rgb('#a83430'),3);ligne(190,207,197,201,rgb('#a83430'),3);
      rond(VERP,194,181,8,9);bloc(ACP,190,189,9,6);ligne(190,191,198,191,ACP.o);ligne(190,193,198,193,ACP.o);ligne(192,184,194,180,rgb('#d8a020'));ligne(194,180,196,184,rgb('#d8a020'));ligne(189,177,190,175,BLANC);
      pile(226,192,16,18,JAUP);
    }

    /* ---------- les objets vivants ---------- */
    function arc(x1,y1,x2,y2,seed,c,ampl){var i,px=x1,py=y1,n=6;for(i=1;i<=n;i++){var u=i/n,a=i<n?ampl:0,nx=mix(x1,x2,u)+(alea(seed+i*7)-0.5)*a,ny=mix(y1,y2,u)+(alea(seed+i*13)-0.5)*a;ligne(px,py,nx,ny,c);px=nx;py=ny;}}
    function courant_(q){var u=q.u;return q.nom==='levier'?doux(clamp((u-1.6)/0.4,0,1))*(1-doux(clamp((u-4.2)/1,0,1))):0;}
    function ampoules(t,D,q){
      var i,c=courant_(q),COUL=[emi('#ffe048'),emi('#58e8ff'),emi('#ff6a5a'),emi('#78ff70')],pas=floor(t*round(D*3/5)*5/D),prec=null;
      for(i=0;i<=30;i++){var x=22+i*6.53,y=21+abs(sin(i*PI/6))*5;if(prec)ligne(prec[0],prec[1],x,y,rgb('#14101c'));prec=[x,y];}
      for(i=0;i<15;i++){var bx=28+i*13,by=23+abs(sin((bx-22)/6.53*PI/6))*5,on=c>0.5||(pas+i)%5===0;
        rect(bx-1,by,3,2,ACIER.d);disque(bx,by+4,2.4,2.8,on?COUL[i%4]:rgb('#3c4058'));if(on)point(bx-1,by+3,REFLET);else point(bx-1,by+3,rgb('#8c90a8'));}
    }
    function cuve(t,D,q){
      var c=courant_(q),niv=0.42+0.05*sin(t*PI2*round(D/7)/D)+c*0.5+(q.nom==='mesurer'&&q.u>1.4?0.14*sin(clamp((q.u-1.4)/2.6,0,1)*PI):0),top=114-niv*62,i;
      remplir(33,top-2,53,114,function(x,y){var s=top+sin(x*0.6+t*PI2*round(D*1.2)/D)*1.2;return y>s+1.2?(x>48?POTF:POT):y>s?POTC:0;});
      for(i=0;i<7;i++){var v=(t*round(D*0.7)/D+alea(i))%1,y=114-v*(114-top);if(y>top+3)rect(35+alea(i+3)*15+sin(v*9+i),y,1.6,1.6,POTC);}
      for(i=58;i<112;i+=10){ligne(33,i,38,i,ACIER.l);}
      ligne(31,50,31,112,REFLET);
      /* le manomètre */
      disque(43,123,4.6,4.6,ACIER.l);disque(43,123,3.4,3.4,BLANC);var a=PI*0.75+niv*PI*1.5;ligne(43,123,43+cos(a)*3,123+sin(a)*3,ROUGE.b);
      if(c>0.3)arc(52,26,62,54,floor(t*16),ELEC,7);
    }
    function levier(t,D,q){
      var u=q.u,d=q.nom==='levier'?doux(clamp((u-1.35)/0.35,0,1))*(1-doux(clamp((u-4.6)/0.5,0,1))):0,y=LEV.y-7+d*20,c=courant_(q);
      volume(ACIER,function(){mCapsule(75,y,75,y+1,1.6,1.6);mCapsule(68,y,82,y,1.6,1.6);});rond(ROUGE,75,y,3.4,3.4);point(74,y-2,BLANC);
      disque(68,88,2,2,c>0.5?emi('#60ff70'):rgb('#1c4424'));disque(82,88,2,2,c>0.5?rgb('#501c1c'):emi('#ff5048'));
    }
    /* la roue-dynamo et son hamster : toujours un nombre entier de tours par boucle */
    function roue(t,D,q){
      var x=ROUE.x,y=ROUE.y,r=ROUE.r,u=q.u,boost=q.nom==='hamster'?doux(clamp((u-1.7)/1,0,1))*(1-doux(clamp((u-4.6)/0.8,0,1))):0;
      var an=t*round(D*0.3)/D*PI2+(q.nom==='hamster'?PI2*4*doux(clamp((u-1.7)/3.7,0,1)):0),i;
      anneau(x,y,r,r,2.6,function(a,b){return a+b>r*0.4?CUIVRE.d:CUIVRE.b;});anneau(x,y,r+1.6,r+1.6,1,function(){return CUIVRE.o;});
      for(i=0;i<8;i++){var a=an+i*PI/4;ligne(x+cos(a)*3,y+sin(a)*3,x+cos(a)*(r-1),y+sin(a)*(r-1),boost>0.5?rgb('#8a6434'):ACIER.d);point(x+cos(a)*(r-0.5),y+sin(a)*(r-0.5),ACIER.l);}
      rond(ACIER,x,y,3.4,3.4);point(x,y,K);
      /* le hamster trotte en bas de la roue */
      var p=floor(t*round(D*(boost>0.2?9:5))/D)%2,bx=x+1,by=y+r-7-(p?1:0)-boost;
      volume(HAM,function(){mEllipse(bx,by,7,4.6);mEllipse(bx+6,by-2,4,3.6);mEllipse(bx+5,by-5,1.6,1.8);mEllipse(bx-7,by-1,1.6,1.4);});
      disque(bx-1,by+2,4,2,BLANC);point(bx+7,by-3,K);point(bx+10,by-2,rgb('#e86878'));point(bx+5,by-5,rgb('#e88a9a'));
      [-4,4].forEach(function(o,n){var j=(p+n)%2?2:-2;ligne(bx+o,by+4,bx+o+j,by+6,HAM.o,2);});
      if(boost>0.4)for(i=0;i<4;i++){var v=(t*6+i/4)%1;ligne(x-r-2-v*9,y+2+i*4,x-r-6-v*9,y+2+i*4,ELECC);}
      disque(145,116,2,2,boost>0.3&&floor(t*10)%2?ORC:rgb('#4a3408'));
      if(boost>0.3)arc(x+r,y+4,142,108,floor(t*18),ELEC,6);
    }
    /* la bobine à éclairs */
    function bobine(t,D,q){
      var x=TES.x,i,u=q.u,fort=q.nom==='tesla'&&u>1.5&&u<3.1;
      bloc(BOIS,x-7,56,15,57);for(i=58;i<111;i+=3){ligne(x-8,i,x+7,i+1,CUIVRE.b,1.4);point(x-5,i,CUIVRE.l);}
      volume(ACIER,function(){mEllipse(x,51,17,6.6);});disque(x,51,7,2,ACIER.d);rond(ACIER,x,43,5.4,5.4);point(x-2,41,REFLET);point(x-1,40,REFLET);
      var f=floor(t*round(D*11)/D);
      if(f%9<4||fort){arc(x-4,43,x-20-alea(f)*6,30+alea(f+1)*30,f,ELEC,9);arc(x+4,43,x+17,28+alea(f+2)*26,f+9,ELEC,8);}
      if(f%5<2)arc(x,39,x-12+alea(f+3)*22,24,f+21,ELECF,7);
    }
    function fiole(cx,cy,r,angle,clapot,niveau,t){
      var ux=sin(angle),uy=-cos(angle),x,y,i;
      volume(VERRE_,function(){mEllipse(cx,cy,r+0.3,r+0.3);mCapsule(cx+ux*(r-1),cy+uy*(r-1),cx+ux*(r+4),cy+uy*(r+4),2.1,2.1);});
      remplir(cx-r,cy-r,cx+r,cy+r,function(px,py){var a=px-cx,b=py-cy;if(a*a+b*b>(r-1)*(r-1)+0.5)return 0;var s=cy+niveau+a*clapot;return py>s+0.6?(a+b>r*0.5?POTF:POT):py>s-0.5?POTC:0;});
      ligne(cx+1,cy,cx-2,cy+3,ORC);ligne(cx-2,cy+3,cx+1,cy+3,ORC);ligne(cx+1,cy+3,cx-1,cy+5,ORC);
      for(i=0;i<3;i++){var u=(t*0.9+i/3)%1;x=cx-2+i*2+sin(u*9+i);y=cy+r-2-u*(r-niveau-1);if(y>cy+niveau+1)point(x,y,POTC);}
      point(cx-r+2,cy-1,REFLET);point(cx-r+2,cy-2,REFLET);point(cx-r+3,cy-3,REFLET);
      var bx=cx+ux*(r+4),by=cy+uy*(r+4);ligne(bx-cos(angle)*2,by-sin(angle)*2,bx+cos(angle)*2,by+sin(angle)*2,REFLET);
      return [bx+ux,by+uy];
    }

    /* ---------- la ronde ---------- */
    var ronde=[
      {geste:'eureka',d:5.6,x:118,y:172,face:0},
      {aller:[[92,156],[94,142]]},
      {geste:'levier',d:6,x:93,y:139,face:-1.95},
      {aller:[[78,150],[66,144]]},
      {geste:'mesurer',d:5,x:68,y:142,face:-1.2},
      {aller:[[92,146],[146,140]]},
      {geste:'hamster',d:5.8,x:147,y:138,face:-1.15},
      {aller:[[160,142],[172,143]]},
      {geste:'tesla',d:6.2,x:171,y:142,face:1.2},
      {aller:[[164,168],[118,172]]}
    ];
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false,fiole:true};
    function tremblement(){var c=[[0.3,{}],[0.8,{mg:[-11,30,9],fg:'index',regard:[1,-0.3],bouche:'dents',sourcil:1}],[1.2,{mg:[-8,33,12],fg:'index',wG:0.6,yeux:'mi',bouche:'langue',froncer:0.6,penche:1.2}],[1.55,{mg:[-8,33,14],fg:'index',wG:1,penche:1.8,bouche:'langue',yeux:'mi'}]],i;
      for(i=0;i<9;i++){var g=i%2?1:-1;c.push([1.7+i*0.16,{fiole:false,fd:'ouverte',wG:1,fg:'index',mg:[-8,33,14],md:[19+g*3,38,4],yeux:'grand',bouche:'o',sourcil:2,saut:i%2?4:1,tx:g*2,roulis:g*0.16,etir:1.12,penche:0.8,froncer:-1},'v']);}
      c.push([3.6,{wG:0,mg:[-18,30,4],md:[18,28,4],saut:8,penche:-3,ta:-1.5,tx:0,roulis:0,yeux:'grand',bouche:'o',dface:-0.6},'v'],[3.9,{saut:0,bas:5,etir:0.9,penche:-2,mg:[-14,14,2],md:[14,14,2],yeux:'clos',bouche:'o',dface:-1},'v'],
        [4.5,{bas:3,penche:0,etir:0.96,yeux:'mi',bouche:'o',roulis:0.18,dface:-1.2,ty:-1}],[5.0,{fiole:true,fd:'tient',md:[15,19,7],mg:[-13,38,6],fg:'poing',bas:0,etir:1.06,roulis:0,yeux:'joie',bouche:'rire',sourcil:1,saut:4,dface:-1.2},'r'],[5.4,{saut:0,bas:2,mg:[-14,30,6],fg:'poing',yeux:'joie',bouche:'rire',dface:-1.2},'v'],[6.2,REPOS]);return c;}
    var gestes={
      eureka:[[0.3,{}],[0.8,{mg:[-8,30,8],fg:'index',regard:[-0.6,-0.6],bouche:'plat',froncer:0.8,yeux:'mi',roulis:0.14,ty:-0.5}],[1.5,{mg:[-7,31,9],fg:'index',regard:[0.6,-0.8],bouche:'plat',froncer:0.8,roulis:-0.12}],
        [1.85,{saut:7,etir:1.14,mg:[-16,46,3],fg:'index',yeux:'grand',bouche:'o',sourcil:2,froncer:-0.5,regard:[-0.6,-1],roulis:0},'v'],[2.2,{saut:0,bas:2,mg:[-16,46,3],fg:'index',yeux:'grand',bouche:'rire',sourcil:1.6},'v'],
        [2.7,{bas:0,mg:[-19,28,6],md:[18,38,6],saut:5,roulis:0.18,yeux:'joie',bouche:'rire',dface:0.5},'v'],[3.1,{saut:0,bas:2.5,roulis:-0.18,mg:[-18,44,4],md:[18,22,6],yeux:'joie',bouche:'rire',dface:-0.5},'v'],
        [3.5,{saut:5,bas:0,roulis:0.18,mg:[-19,28,6],md:[18,38,6],yeux:'joie',bouche:'rire',dface:0.5},'v'],[3.9,{saut:0,bas:2.5,roulis:-0.18,mg:[-18,44,4],md:[18,22,6],yeux:'joie',bouche:'rire',dface:-0.5},'v'],
        [4.4,{dface:0,roulis:0,bas:0,saut:9,etir:1.12,mg:[-20,44,2],md:[20,44,2],yeux:'joie',bouche:'rire'},'v'],[4.8,{saut:0,bas:4,etir:0.9,yeux:'joie',bouche:'dents'},'v'],[5.6,REPOS]],
      levier:[[0.3,{}],[0.9,{mg:[-10,38,10],fg:'poing',wG:1,regard:[-0.8,-0.5],bouche:'dents',froncer:0.6}],[1.3,{mg:[-10,40,10],fg:'poing',wG:1,etir:1.08,saut:2,froncer:1,bouche:'dents'}],[1.7,{mg:[-10,22,10],fg:'poing',wG:1,bas:6,penche:1.6,etir:0.92,yeux:'clos',bouche:'dents',froncer:1},'v'],
        [2.3,{wG:0,mg:[-18,26,4],bas:0,penche:-1.6,ta:-1,yeux:'grand',bouche:'o',sourcil:2,dface:0.6,regard:[0,-1],ty:1},'r'],[3.0,{dface:1.3,mg:[-17,30,4],yeux:'grand',bouche:'o',sourcil:1.8,regard:[0,-1],ty:1.6,penche:0}],
        [3.5,{dface:1.95,fiole:true,mg:[-19,44,3],fg:'poing',saut:8,etir:1.12,yeux:'joie',bouche:'rire'},'v'],[3.9,{dface:1.95,saut:0,bas:3,mg:[-16,30,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[4.3,{dface:1.95,saut:5,bas:0,mg:[-19,42,3],fg:'poing',yeux:'joie',bouche:'rire'},'v'],
        [4.6,{mg:[-10,24,10],fg:'poing',wG:1,saut:0,bouche:'sourire'}],[5.1,{mg:[-10,40,10],fg:'poing',wG:1,etir:1.05,bouche:'sourire'}],[6,REPOS]],
      mesurer:[[0.3,{}],[0.8,{penche:2.4,bas:2,mg:[-10,26,8],regard:[-1,0.2],yeux:'mi',froncer:0.9,bouche:'plat'},'r'],[1.3,{mg:[-9,27,13],fg:'index',penche:2.8,bas:2,bouche:'langue',froncer:0.9}],[1.55,{mg:[-9,27,10],fg:'index',penche:2.6,bouche:'langue'},'v'],[1.8,{mg:[-9,27,14],fg:'index',penche:2.9,bouche:'langue'},'v'],
        [2.4,{mg:[-15,20,4],penche:0,bas:0,etir:1.06,ty:1.6,regard:[-0.7,-0.8],yeux:'grand',bouche:'o',sourcil:1.6,froncer:0}],[3.2,{ty:2,regard:[-0.6,-1],yeux:'grand',bouche:'o',sourcil:1.8,mg:[-17,26,4],etir:1.08}],
        [3.7,{dface:1.2,mg:[-12,32,8],fg:'poing',bouche:'dents',yeux:'joie',bas:2.6,etir:0.95,sourcil:1},'v'],[4.1,{dface:1.2,mg:[-13,22,8],fg:'poing',yeux:'joie',bouche:'rire',bas:0,saut:4},'r'],[5,REPOS]],
      hamster:[[0.3,{}],[0.9,{penche:2,bas:3,mg:[-8,22,14],wG:1,fg:'poing',regard:[-1,0.6],bouche:'sourire',sourcil:1,roulis:0.14},'r'],[1.4,{penche:2.6,bas:4,mg:[-8,22,15],wG:1,fg:'poing',yeux:'joie',bouche:'rire',roulis:0.18}],
        [1.9,{wG:0,mg:[-18,28,4],penche:-1,bas:0,saut:5,yeux:'grand',bouche:'o',sourcil:1.8,roulis:0},'v'],[2.4,{saut:0,mg:[-12,18,3],yeux:'grand',bouche:'o',sourcil:1.6,regard:[-1,0.4]}],
        [2.8,{mg:[-10,28,8],fg:'poing',md:[10,24,8],bouche:'rire',yeux:'joie',bas:3},'v'],[3.1,{mg:[-10,22,10],fg:'poing',bouche:'rire',yeux:'joie',bas:0,saut:5},'v'],[3.4,{mg:[-10,30,8],fg:'poing',bouche:'rire',yeux:'joie',bas:3,saut:0},'v'],[3.7,{mg:[-10,22,10],fg:'poing',bouche:'rire',yeux:'joie',bas:0,saut:5},'v'],[4.0,{mg:[-10,30,8],fg:'poing',bouche:'rire',yeux:'joie',bas:3,saut:0},'v'],
        [4.6,{dface:1.15,mg:[-17,40,3],fg:'ouverte',yeux:'joie',bouche:'rire',bas:0},'r'],[5.1,{dface:1.15,mg:[-21,40,3],yeux:'joie',bouche:'rire'}],[5.8,REPOS]],
      tesla:tremblement()
    };

    /* ---------- à chaque image ---------- */
    function animer(t,D,q){
      var c=courant_(q),f=sin(t*PI2*round(D*1.9)/D),pas=floor(t*round(D*3/5)*5/D),fort=q.nom==='tesla'&&q.u>1.5&&q.u<3.1;
      /* les halos se posent sur le mur, avant les objets */
      tache(TES.x,46,22,15,rgb('#60a8ff'),fort?0.45:0.14+0.06*(floor(t*round(D*11)/D)%3),4);
      for(var k=0;k<15;k++)if(c>0.5||(pas+k)%5===0){var bx=28+k*13;tache(bx,27+abs(sin((bx-22)/6.53*PI/6))*5,7,7,rgb(['#ffe048','#58e8ff','#ff6a5a','#78ff70'][k%4]),0.34,3);}
      tache(43,86,21+f,38,rgb('#48ff60'),0.12+c*0.14,4);if(c>0)tache(118,30,108,26,rgb('#ffe880'),0.2*c,4);
      for(var i=0;i<8;i++){var u=(t*round(D/6)/D+alea(i))%1,x=30+alea(i+20)*180+sin(u*PI2*2+i)*3,y=130-u*100;if(sin(u*PI)>0.6&&floor(t*9+i)%4)melange(round((x+.5)*G.z),round((y+.5)*G.z),rgb(i%2?'#a0e8ff':'#c0ff90'),0.6*sin(u*PI));}
    }
    function objets(t,D,q){return [
      {y:117,x:120,peindre:function(){ampoules(t,D,q);}},
      {y:117,x:75,peindre:function(){levier(t,D,q);}},
      {y:128,x:CUVE.x,peindre:function(){cuve(t,D,q);}},
      {y:130,x:ROUE.x,peindre:function(){roue(t,D,q);}},
      {y:130,x:TES.x,peindre:function(){bobine(t,D,q);}}
    ];}
    function cibles(P,q){
      var nom=q.nom,u=q.u;PP=P;nCh=0;P.ty-=3.4;
      zap=nom==='tesla'?doux(clamp((u-1.6)/0.15,0,1))*(1-doux(clamp((u-4.6)/0.8,0,1))):0;
      P.devantD=false;
      if(nom==='levier'){var d=doux(clamp((u-1.35)/0.35,0,1))*(1-doux(clamp((u-4.6)/0.5,0,1)));P.cibleG=[75,LEV.y-6+d*20];}
      if(nom==='mesurer')P.cibleG=[55,98];
      if(nom==='hamster')P.cibleG=[ROUE.x+17,ROUE.y+9];
      if(nom==='tesla')P.cibleG=[TES.x-11,97];
    }
    function parDessus(){PP=null;}
    function effets(P,q,t,bouche){
      var nom=q.nom,u=q.u,i,tx=P.tete[0],ty=P.tete[1],f=floor(t*22);
      if(nom==='eureka'&&u>1.8&&u<4.9){
        var a=min(1,(u-1.8)/0.2),x=tx,y=ty-30+sin(u*5)*1.4;tache(x,y,17*a,15*a,rgb('#ffe860'),0.45,4);disque(x,y,5.6*a,6*a,emi('#ffe860'));disque(x-1.6,y-2,2*a,2.4*a,emi('#fffbe0'));rect(x-3,y+5,6,4,ACIER.b);ligne(x-3,y+6,x+2,y+6,ACIER.o);ligne(x-3,y+8,x+2,y+8,ACIER.o);ligne(x-2,y,x,y-2,CUIVRE.b);ligne(x,y-2,x+2,y,CUIVRE.b);
        for(i=0;i<8;i++){var an=i*PI/4+u*0.8;ligne(x+cos(an)*9,y+sin(an)*9,x+cos(an)*(12+(f%2)),y+sin(an)*(12+(f%2)),ORC);}}
      if(nom==='levier'&&u>1.65&&u<2.5){arc(78,74,96,62,f,ELEC,8);arc(72,80,58,66,f+4,ELEC,8);for(i=0;i<6;i++){var v=(u-1.65)/0.85;point(75+(alea(i)-0.5)*40*v,80-sin(v*PI)*14+v*v*20,i%2?ORC:ELECC);}}
      if(nom==='tesla'&&u>1.55&&u<3.15){
        var hx=P.mains&&P.mains[0]?P.mains[0]:[187,97],flash=f%2;
        arc(TES.x-6,50,hx[0],hx[1],f,ELECC,10);arc(TES.x-8,70,hx[0],hx[1],f+5,ELEC,9);arc(hx[0],hx[1],tx,ty+18,f+11,ELEC,9);
        tache(tx,ty+20,30,40,flash?ELECC:rgb('#60a8ff'),flash?0.34:0.2,4);
        for(i=0;i<5;i++){var an2=i*1.3+f;arc(tx+cos(an2)*14,ty+14+sin(an2)*20,tx+cos(an2)*26,ty+14+sin(an2)*34,f+i*31,i%2?ELEC:ORC,7);}
        /* le squelette apparaît un instant sur deux */
        if(flash){var os=emi('#f4fcff'),cy=ty+18;for(i=0;i<3;i++)ligne(tx-5,cy+i*4,tx+5,cy+i*4,os);ligne(tx,cy-4,tx,cy+16,os);ligne(tx,cy+16,tx-4,cy+28,os);ligne(tx,cy+16,tx+4,cy+28,os);}
      }
      /* noirci, il fume puis s'ébroue */
      if(nom==='tesla'&&u>3.1&&u<5.1){
        var s=1-doux(clamp((u-4.4)/0.7,0,1));tache(tx,ty+2,10,9,rgb('#1c1418'),0.7*s,3);tache(tx,ty+22,9,12,rgb('#1c1418'),0.45*s,3);
        if(u<4.7)[-1,1].forEach(function(g){var h=tete_(P);point(h[0]+g*4,h[1],BLANC);});
        for(i=0;i<5;i++){var v2=(u*0.8+i/5)%1,r=1.5+v2*3.5;if(s>0.3)tache(tx+(i-2)*5+sin(v2*7+i)*3,ty-12-v2*24,r,r,rgb('#b8b4c4'),0.75*(1-v2)*s,3);}
      }
      if(nom==='mesurer'&&u>1.3&&u<2.1){var w=(u*4)%1;anneau(53,98,2+w*7,2+w*7,1,function(){return ELECC;});}
      if(nom==='mesurer'&&u>2.6&&u<4){etoile(58,52,(f%2)+1,ORC);etoile(30,66,2,ORC);}
      if(nom==='hamster'&&u>1&&u<1.8){var v3=(u-1)/0.8;[[-2,-1],[-1,-2],[1,-2],[2,-1],[-2,0],[0,0],[-1,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2],[0,-1],[-1,-1],[1,-1]].forEach(function(p){point(137+p[0],82-v3*12+p[1],emi('#ff6a84'));});}
      if(nom==='hamster'&&u>2.6&&u<4.6){for(i=0;i<3;i++){var v4=(u*1.2+i/3)%1,px=ROUE.x-14+i*14,py=ROUE.y-20-v4*12;ligne(px+2,py-4,px-1,py,ORC);ligne(px-1,py,px+2,py,ORC);ligne(px+2,py,px-1,py+4,ORC);}}
    }
    function tete_(P){return [P.tete[0],P.tete[1]+1];}

    return {style:style,ronde:ronde,gestes:gestes,echelle:[0.97,1.12],fond:[134,182],vitesse:52,foulee:14,lumPerso:lumPerso,lumObjet:lum,lampeX:118,lisere:[14,22,34],ombre:rgb('#08060e'),
      peindreDecor:peindreDecor,peindrePremier:peindrePremier,animer:animer,objets:objets,cibles:cibles,parDessus:parDessus,effets:effets,fiole:fiole,instantFixe:2.3};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.labos.energyNgu=energie_;
})();
