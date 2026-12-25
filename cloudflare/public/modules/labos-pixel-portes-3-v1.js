/* SOREAL IDLE — labos en pixel art, fermetures 3/3 : la coupole (étoiles), la chambre d'enfant (garderie), la herse (sang), la bibliothèque secrète (professeur).
 * Chaque fonction est autonome (recopiée telle quelle dans le Worker par labos-pixel-v1.js) : elle peint sa porte une fois sur une feuille à elle, puis rend peindre(p,t) qui la déplace
 * par-dessus la salle. p = 0 fermé (tout le canevas couvert), p = 1 ouvert (rien). */
(function(){
  'use strict';
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.portes=R.portes||{};

  /* ====================== les étoiles : la coupole, huit volets qui s'écartent en iris ====================== */
  R.portes.pp=function(G,L){
    var M=Math,PI=M.PI,z=G.z,W=G.W,H=G.H,rgb=G.rgb,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer,CX=120,CY=102,SEC=PI/4;
    var tex=new G.Feuille();
    function liste(a){return a.map(rgb);}
    var NUIT=liste(['#080a22','#0e1236','#161c4c','#202a66','#2c3a82','#3c4e9c','#5468b4']),
        OR=liste(['#3a1c0c','#6a3c14','#a87220','#dca838','#fcd870','#fff4b8']),
        CIEL=liste(['#060820','#0a0e2c','#10163e','#1a2154']);
    var BLANC=rgb('#fbfaff'),BLEU=rgb('#a8c0ff'),CYAN=rgb('#80e8ff'),ROSE=rgb('#ff9ad0'),K=rgb('#05061a');
    function ton(r,v,x,y){var n=r.length,i=M.floor(clamp(v,0,.999)*(n-1)+bayer(M.round(x*z),M.round(y*z)));return r[clamp(i,0,n-1)];}
    function etoile4(x,y,r,c){var i;for(i=1;i<=r;i++){var k=i<r?c:BLEU;G.point(x+i,y,k);G.point(x-i,y,k);G.point(x,y+i,k);G.point(x,y-i,k);}G.point(x,y,BLANC);}
    G.viser(tex);
    /* la tôle bleu nuit, en lés rivetés qui montent vers le sommet, éclairée d'en haut à gauche */
    G.remplir(0,0,240,204,function(x,y){
      var dx=x-CX,dy=y-CY,r=M.sqrt(dx*dx+dy*dy),a=M.atan2(dy,dx),s=((a/(PI/16))%1+1)%1,v=.56-r/420-(dx+dy)/900;
      if(s<.08)return NUIT[0];if(s<.2)v+=.2;else if(s>.86)v-=.14;else v+=(s-.5)*-.12;
      var b=r%31;if(b<1.2)return NUIT[0];if(b<2.6)v+=.18;
      return ton(NUIT,v,x,y);
    });
    var i,j;
    for(i=0;i<32;i++){var a=(i+.34)*PI/16;for(j=66;j<170;j+=31){var x=CX+M.cos(a)*j,y=CY+M.sin(a)*j;G.point(x,y,NUIT[6]);G.point(x+1,y+1,NUIT[0]);}}
    for(i=0;i<110;i++){var sx=alea(i*3+1)*240,sy=alea(i*3+2)*204,c=alea(i*7)<.1?CYAN:alea(i*5)<.3?BLANC:BLEU;G.point(sx,sy,c);}
    /* quatre constellations dans les coins */
    [[[14,22],[30,12],[42,27],[36,46],[55,40]],[[190,14],[206,28],[224,20],[218,44],[228,58]],[[12,150],[28,166],[20,188],[44,178],[58,192]],[[186,188],[196,166],[214,172],[226,152],[232,182]]].forEach(function(C){
      for(i=1;i<C.length;i++)G.ligne(C[i-1][0],C[i-1][1],C[i][0],C[i][1],NUIT[5]);
      C.forEach(function(p,n){etoile4(p[0],p[1],n%2?2:3,OR[4]);});
    });
    /* le cadran : anneaux de laiton, ciel profond, zodiaque de points, croissant et grande étoile */
    function couronne(r0,r1,cuivre){G.remplir(CX-r1,CY-r1,CX+r1,CY+r1,function(x,y){var dx=x-CX,dy=y-CY,r=M.sqrt(dx*dx+dy*dy);if(r>r1||r<r0)return 0;
      var u=(r-r0)/(r1-r0);if(u<.14||u>.87)return OR[0];var lum=-(dx+dy)/(r*1.42);return ton(cuivre,.55+lum*.4*(u>.5?1:-1),x,y);});}
    G.disque(CX+2,CY+3,56,56,K);
    couronne(45,55,OR);
    G.remplir(CX-45,CY-45,CX+45,CY+45,function(x,y){var dx=x-CX,dy=y-CY,r=M.sqrt(dx*dx+dy*dy);return r>45?0:ton(CIEL,1-r/48+(-dx-dy)/300,x,y);});
    for(i=0;i<24;i++){var b=i*PI/12;G.ligne(CX+M.cos(b)*47.5,CY+M.sin(b)*47.5,CX+M.cos(b)*52,CY+M.sin(b)*52,OR[i%3?1:0]);}
    for(i=0;i<8;i++){var c8=i*SEC;G.disque(CX+M.cos(c8)*50,CY+M.sin(c8)*50,3,3,OR[0]);G.disque(CX+M.cos(c8)*50,CY+M.sin(c8)*50,2,2,OR[4]);G.point(CX+M.cos(c8)*50-1,CY+M.sin(c8)*50-1,OR[5]);}
    couronne(31,35,OR);
    for(i=0;i<40;i++){var d=i*PI/20+.04;G.point(CX+M.cos(d)*40,CY+M.sin(d)*40,i%5?NUIT[6]:OR[4]);}
    for(i=0;i<26;i++){var e=alea(i*11)*PI*2,f=8+alea(i*13)*21;G.point(CX+M.cos(e)*f,CY+M.sin(e)*f,i%4?BLEU:BLANC);}
    /* la planète à anneau : l'arrière de l'anneau, le globe à bandes, puis l'avant */
    function orbite(devant){G.remplir(CX-28,CY-20,CX+28,CY+20,function(x,y){var dx=x-CX,dy=y-CY,u=dx*.93-dy*.36,v=dx*.36+dy*.93,q=M.sqrt(u*u/729+v*v/64);
      if(q>1||q<.7||(v>0)!==devant)return 0;return q>.95||q<.74?OR[1]:q>.84&&q<.87?OR[2]:ton(OR,.72-u/90,x,y);});}
    orbite(false);
    G.disque(CX,CY,16,16,OR[0]);
    G.remplir(CX-15,CY-15,CX+15,CY+15,function(x,y){var dx=x-CX,dy=y-CY;if(dx*dx+dy*dy>225)return 0;var bande=M.sin((dy*.93+dx*.36)*.62);return ton(OR,.62-(dx+dy)/46+(bande>.55?-.2:bande<-.7?.16:0),x,y);});
    orbite(true);
    etoile4(CX+14,CY-19,4,OR[4]);etoile4(CX-18,CY+17,3,ROSE);etoile4(CX-17,CY-17,2,CYAN);etoile4(CX+20,CY+17,2,BLEU);
    for(i=0;i<4;i++){var m=PI/4+i*PI/2;G.disque(CX+M.cos(m)*66,CY+M.sin(m)*66,5,5,OR[0]);G.disque(CX+M.cos(m)*66,CY+M.sin(m)*66,4,4,OR[2]);G.disque(CX+M.cos(m)*66-1,CY+M.sin(m)*66-1,2,2,OR[4]);}
    var TG=M.tan(SEC/2),NX=[],NY=[],q;for(q=0;q<8;q++){NX.push(M.cos(q*SEC));NY.push(M.sin(q*SEC));}
    var T_=tex.p,min_=M.min;
    function noircir(c,k){return (255<<24|((c>>16&255)*k)<<16|((c>>8&255)*k)<<8|((c&255)*k))>>>0;}
    return function peindre(p,t){
      if(p>=1)return;
      /* d'abord le cadran tourne et se déverrouille, puis l'iris s'ouvre */
      var dev=doux(p/.2),cadran=dev*PI/2+(p>.2&&p<.26?M.sin((p-.2)/.06*PI)*.05:0);
      var u=clamp((p-.22)/.78,0,1),ouv=u*u*(3-2*u),a=ouv*168,rot=ouv*.5,cr=M.cos(rot),sr=M.sin(rot),joint=p>.02?clamp((p-.1)/.15,0,1):0;
      var cc=M.cos(cadran),sc=M.sin(cadran);
      var q=G.cible().p,Xf=min_(W-1,M.ceil(240*z)),Yf=min_(H-1,M.ceil(204*z)),X,Y;
      for(Y=0;Y<=Yf;Y++){var y=(Y+.5)/z-.5,dy=y-CY;for(X=0;X<=Xf;X++){
        var x=(X+.5)/z-.5,dx=x-CX,qx=dx*cr+dy*sr,qy=-dx*sr+dy*cr,ax=qx<0?-qx:qx,ay=qy<0?-qy:qy,
          k=ay<=ax*TG?(qx>0?0:4):ax<=ay*TG?(qy>0?2:6):qy>0?(qx>0?1:3):(qx>0?7:5),nx=NX[k],ny=NY[k],d=qx*nx+qy*ny,h=-qx*ny+qy*nx;
        if(d<a){if(a-d<6&&p<.93){if(bayer(M.round(x*z),M.round(y*z))<1-(a-d)/6)G.melange(M.floor((x+.5)*z),M.floor((y+.5)*z),K,.45);}continue;}
        var tx=qx-nx*a+ny*a*.22,ty=qy-ny*a-nx*a*.22,r2=tx*tx+ty*ty,c;
        if(r2<31*31&&cadran>0){var vx=tx*cc+ty*sc,vy=-tx*sc+ty*cc;tx=vx;ty=vy;}
        var lx=M.floor((CX+tx+.5)*z),ly=M.floor((CY+ty+.5)*z);
        c=T_[(ly<0?0:ly>H-1?H-1:ly)*W+(lx<0?0:lx>W-1?W-1:lx)];
        if(a>0){
          if(d-a<1.2)c=OR[5];else if(d-a<3)c=OR[3];else if(d-a<4.2)c=OR[1];
          if(d-a<4.2){q[Y*W+X]=c;continue;}
        }
        if(joint>0){var bord=d*TG-(h<0?-h:h);
          if(bord<1.1)c=noircir(c,1-.75*joint);
          else if(h<0&&bord<2.4&&joint>bayer(M.round(x*z),M.round(y*z)))c=OR[2];}
        q[Y*W+X]=c;
      }}
      /* la lumière qui court sur les joints au moment du déclic */
      if(p>.08&&p<.34){var f=M.sin((p-.08)/.26*PI),n;for(n=0;n<8;n++){var ang=(n+.5)*SEC+rot,rr=M.max(a*1.1,4)+(p-.08)*420;
        G.tache(CX+M.cos(ang)*rr,CY+M.sin(ang)*rr,7,7,CYAN,.75*f,4);G.point(CX+M.cos(ang)*rr,CY+M.sin(ang)*rr,BLANC);}}
    };
  };

  /* ====================== la garderie : la porte de la chambre, deux battants et leurs guirlandes ====================== */
  R.portes.daycare=function(G,L){
    var M=Math,PI=M.PI,z=G.z,W=G.W,H=G.H,rgb=G.rgb,T=G.T,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer;
    var tex=new G.Feuille();
    var TURQ=['#2c6c74','#46929a','#66b4b4','#86ccc6','#a8e0d6','#ccf0e8'].map(rgb),
        ROSE_=['#8c2c58','#c04c7c','#e8749c','#fc9cb8','#ffc4d4','#ffe4ec'].map(rgb);
    var BLANC=rgb('#fffaf0'),K=rgb('#3a1c38'),OR=T('#7a4414','#c08424','#f0bc3c','#ffe488'),CREME=T('#8a6050','#e8c8a0','#fce8c4','#fffaea'),
        BRUN=T('#4a2414','#8a4e28','#b4703c','#dc9c60'),ROUGE=T('#70142c','#b82c44','#e84c58','#ff8c88'),BLEU=T('#14386c','#2868b0','#3c94dc','#84ccfc'),
        VERT=T('#105040','#208860','#3cb878','#8ce4a8'),JAUNE=T('#985814','#dc9c20','#fcd034','#fff08c'),VIOL=T('#3c2468','#6c48a8','#9470d4','#c4a8f4');
    function ton(r,v,x,y){var n=r.length,i=M.floor(clamp(v,0,.999)*(n-1)+bayer(M.round(x*z),M.round(y*z)));return r[clamp(i,0,n-1)];}
    function coeur(x,y,s,t){G.volume(t,function(){G.mEllipse(x-s*.5,y,s*.62,s*.62);G.mEllipse(x+s*.5,y,s*.62,s*.62);G.mPoly([[x-s*1.08,y+s*.2],[x+s*1.08,y+s*.2],[x,y+s*1.35]]);});}
    function astre(x,y,r,t){G.volume(t,function(){var p=[],k;for(k=0;k<10;k++){var g=-PI/2+k*PI/5,h=k%2?r*.48:r;p.push([x+M.cos(g)*h,y+M.sin(g)*h]);}G.mPoly(p);});}
    G.viser(tex);
    /* le bois peint : planches verticales, rose en bas, turquoise en haut, veinage doux et lumière chaude en haut */
    G.remplir(0,0,240,204,function(x,y){
      var bas=y>128,r=bas?ROSE_:TURQ,pl=x%20,n=M.floor(x/20),v=.6-y/900-M.abs(x-120)/700+(alea(n+(bas?40:0))-.5)*.12;
      if(pl<1)return r[1];if(pl<2.2)v+=.22;else if(pl>18)v-=.14;
      if(M.sin(y*.19+M.sin(x*.7+n)*2.4+n*5)>.965)v-=.13;
      return ton(r,v,x,y);
    });
    /* le papier à petits pois du haut */
    for(var i=0;i<60;i++){var x=alea(i*3)*236,y=24+alea(i*3+1)*96;if(i%3===0){G.point(x,y,BLANC);G.point(x-1,y,TURQ[4]);G.point(x+1,y,TURQ[4]);G.point(x,y-1,TURQ[4]);G.point(x,y+1,TURQ[4]);}else G.point(x,y,TURQ[5]);}
    /* les cimaises et les caissons moulurés de chaque battant */
    function baguette(x,y,w,h){G.volume(CREME,function(){G.mPoly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);});}
    function caisson(x,y,w,h){G.rect(x,y,w,1.6,ROSE_[1]);G.rect(x,y,1.6,h,ROSE_[1]);G.rect(x,y+h-1.4,w,1.4,ROSE_[5]);G.rect(x+w-1.4,y,1.4,h,ROSE_[5]);
      G.remplir(x+4,y+4,x+w-4,y+h-4,function(a,b){return ton(ROSE_,.72-(b-y)/h*.3,a,b);});G.rect(x+4,y+4,w-8,1,ROSE_[5]);G.rect(x+4,y+h-5,w-8,1,ROSE_[1]);}
    caisson(12,140,44,52);caisson(62,140,46,52);caisson(132,140,46,52);caisson(184,140,44,52);
    [34,85,155,206].forEach(function(x){coeur(x,160,8,ROSE_[0]?{o:ROSE_[0],d:ROSE_[2],b:ROSE_[3],l:ROSE_[5]}:ROUGE);});
    baguette(0,126,240,6);baguette(0,197,240,7);
    /* l'arc-en-ciel autour de la grande lucarne ronde, coupée par le milieu */
    var arc=[ROUGE,JAUNE,VERT,BLEU,VIOL];
    G.remplir(40,20,200,104,function(x,y){var dx=x-120,dy=y-99,r=M.sqrt(dx*dx+dy*dy);if(dy>0||r<47||r>77)return 0;var k=M.floor((77-r)/6),f=((77-r)%6),c=arc[k]||arc[4];return f<1?c.l:f>5?c.o:f>3.8?c.d:c.b;});
    [[52,99],[188,99]].forEach(function(c){G.volume({o:TURQ[2],d:TURQ[4],b:BLANC,l:BLANC},function(){G.mEllipse(c[0]-9,c[1]+1,9,7);G.mEllipse(c[0]+2,c[1]-3,11,9);G.mEllipse(c[0]+12,c[1]+2,8,6);});});
    /* le médaillon : l'ourson endormi */
    G.disque(122,100,40,40,TURQ[0]);
    G.volume(OR,function(){G.mEllipse(120,97,40,40);});
    G.disque(120,97,34,34,OR.o);
    G.remplir(87,64,153,130,function(x,y){var dx=x-120,dy=y-97;return dx*dx+dy*dy<33*33?ton(['#2c2660','#3c3884','#5450a8','#7470c4'].map(rgb),.7-(dy+dx*.4)/70,x,y):0;});
    for(i=0;i<8;i++){var g=i*PI/4;G.disque(120+M.cos(g)*37,97+M.sin(g)*37,1.6,1.6,BLANC);}
    G.volume(BRUN,function(){G.mEllipse(103,81,9,9);});G.volume(BRUN,function(){G.mEllipse(137,81,9,9);});
    G.disque(103,81,4.4,4.4,CREME.d);G.disque(137,81,4.4,4.4,CREME.d);
    G.volume(BRUN,function(){G.mEllipse(120,100,23,21);});
    G.volume(CREME,function(){G.mEllipse(120,108,12,9);});
    [[110,96],[130,96]].forEach(function(e){G.ligne(e[0]-4,e[1],e[0]-2,e[1]+2,K,1.4);G.ligne(e[0]-2,e[1]+2,e[0]+2,e[1]+2,K,1.4);G.ligne(e[0]+2,e[1]+2,e[0]+4,e[1],K,1.4);});
    G.disque(120,104,4,2.8,K);G.point(118,103,BLANC);G.ligne(120,107,120,110,K);G.ligne(116,111,120,110,K);G.ligne(120,110,124,111,K);
    G.tache(104,107,5,3,ROSE_[2],.85,3);G.tache(136,107,5,3,ROSE_[2],.85,3);
    astre(97,70,6,JAUNE);astre(145,114,4,JAUNE);
    /* les gonds et les boutons */
    [28,110,178].forEach(function(y){[0,226].forEach(function(x){G.volume(OR,function(){G.mPoly([[x,y],[x+14,y],[x+14,y+9],[x,y+9]]);});G.point(x+4,y+4,OR.o);G.point(x+10,y+4,OR.o);});});
    [107,133].forEach(function(x){G.disque(x+1,141,7,7,ROSE_[0]);G.volume(OR,function(){G.mEllipse(x,139,7,7);});G.disque(x-2,137,2,2,BLANC);});
    /* les guirlandes de fanions, une par battant, sous un linteau */
    var fan=[ROUGE,JAUNE,BLEU,VERT,VIOL];
    G.volume(CREME,function(){G.mPoly([[0,0],[240,0],[240,7],[0,7]]);});
    [0,120].forEach(function(o){function fil(u){return 12+M.sin(u*PI)*16;}var k,u;
      for(k=0;k<30;k++){u=k/30;G.ligne(o+3+u*114,fil(u),o+3+(u+1/30)*114,fil(u+1/30),K);}
      for(k=0;k<7;k++){u=(k+.5)/7;var x=o+3+u*114,y=fil(u);G.volume(fan[(k+(o?2:0))%5],function(){G.mPoly([[x-7,y],[x+7,y+1],[x,y+16]]);});G.disque(x,y+5,1.4,1.4,BLANC);}
      G.disque(o+4,12,3,3,OR.b);G.disque(o+116,12,3,3,OR.b);});
    /* quelques cœurs et étoiles collés */
    coeur(26,62,6,ROUGE);coeur(216,58,6,ROUGE);astre(22,104,8,JAUNE);astre(218,108,8,JAUNE);coeur(70,120,3,ROUGE);astre(170,121,4,JAUNE);
    var T_=tex.p,CX=new Int32Array(W),CS=new Int32Array(W),CB=new Int32Array(W),CM=new Int32Array(W),CE=new Float64Array(W),CL=new Float64Array(W);
    return function peindre(p,t){
      if(p>=1)return;
      /* le bouton tourne (petit tremblement), les battants pivotent sur leurs gonds, butent et s'effacent */
      var secousse=p<.16?M.sin(p*PI/.02)*1.1*(1-p/.16)*(p>0?1:0):0;
      var u=clamp((p-.14)/.86,0,1),o=u<.82?doux(u/.82)*1.04:1.04-.04*doux((u-.82)/.1),th=M.min(1,o)*PI*.49+(o>1?(o-1)*.6:0);
      var c=M.max(.03,M.cos(th)),s=M.sin(th),fuite=doux((p-.72)/.27)*16;
      [1,-1].forEach(function(cote){
        var gond=cote>0?-fuite:240+fuite,larg=120*c+9*s+1;
        /* l'ombre portée du battant sur la chambre */
        if(p>.14&&p<.9){var bx=gond+cote*larg,k;for(k=0;k<10;k++)G.remplir(M.min(bx+cote*k,bx+cote*(k+1)),0,M.max(bx+cote*k,bx+cote*(k+1))-.5,204,function(x,y,X,Y){if(bayer(X,Y)<(1-k/10)*.9)G.melange(X,Y,K,.42*(1-p));return 0;});}
        var X0=M.max(0,M.floor((cote>0?M.max(0,gond-1):gond-larg-1)*z)),Xf=M.min(W-1,M.ceil((cote>0?gond+larg:M.min(240,gond+1))*z)),Yf=M.min(H-1,M.ceil(204*z)),q=G.cible().p,X,Y;
        var n=0,i;
        for(X=X0;X<=Xf;X++){
          /* tout ce qui ne dépend que de la colonne */
          var x=(X+.5)/z-.5,d=(x-gond)*cote-(cote>0?secousse:-secousse);if(d<-1.2)continue;d=M.max(0,d);
          var w=d/c,plein=w<=120.6,ww=M.min(w,120),e=d-120*c;
          if(!plein&&e>9*s)continue;
          var tx=cote>0?w:240-w;tx=clamp(tx,0,239);
          CX[n]=X;CE[n]=1+.2*(ww/120)*s;CB[n]=plein?0:e<1?1:e>9*s-1.2?2:3;CS[n]=clamp(M.floor((tx+.5)*z),0,W-1);
          CM[n]=p===0&&w>119.2?(cote>0?1:2):s>.02?3:0;CL[n]=1-.42*s*(1-w/150);n++;
        }
        for(Y=0;Y<=Yf;Y++){
          var yo=((Y+.5)/z-.5)-102,o_=Y*W;
          for(i=0;i<n;i++){
            var yy=102+yo/CE[i];if(yy<0||yy>203.6)continue;
            var col,b=CB[i];
            if(b)col=b===1?CREME.l:b===2?ROSE_[0]:yy>128?ROSE_[1]:TURQ[1];
            else{
              col=T_[clamp(M.floor((yy+.5)*z),0,H-1)*W+CS[i]];
              var mode=CM[i];
              if(mode===1)col=K;
              else if(mode===3){var lum=CL[i];col=(255<<24|((col>>16&255)*lum)<<16|((col>>8&255)*lum)<<8|((col&255)*lum))>>>0;}
            }
            if(col)q[o_+CX[i]]=col;
          }
        }
      });
      /* un rai de lumière dorée entre les battants qui s'entrouvrent, et des confettis */
      if(p>.14&&p<.55){var f=M.sin((p-.14)/.41*PI),demi=120*(1-c)+2,i;G.tache(120,102,demi*.7+5,120,rgb('#fff4c0'),.45*f,4);
        for(i=0;i<22;i++){var q=(p-.14)/.41,x=120+(alea(i*5)-.5)*(30+q*150),y=alea(i*9)*150+q*q*70,col2=[ROUGE.l,JAUNE.b,BLEU.l,VERT.l,VIOL.l][i%5];
          if(q<.9||bayer(i,0)<.5){G.point(x,y,col2);G.point(x+(i%2),y+1,col2);}}}
    };
  };

  /* ====================== le sang : la herse aux vitraux rouges, hissée par à-coups ====================== */
  R.portes.blood=function(G,L){
    var M=Math,PI=M.PI,z=G.z,W=G.W,H=G.H,rgb=G.rgb,T=G.T,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer;
    var tex=new G.Feuille();
    var VERRE_=['#1c0410','#38081a','#5a0c24','#86102c','#b41c34','#dc3840','#fc6c58'].map(rgb),
        FER=T('#08040a','#241620','#40303c','#705864'),OR=T('#4a2008','#8a5414','#c48c28','#fcd468'),SANG=T('#38000c','#7c0820','#bc1430','#ff5864');
    function ton(v,x,y){var n=VERRE_.length,i=M.floor(clamp(v,0,.999)*(n-1)+bayer(M.round(x*z),M.round(y*z)));return VERRE_[clamp(i,0,n-1)];}
    G.viser(tex);
    /* les vitraux : des carreaux en losange, chacun son rouge, bombés, avec la lune derrière */
    G.remplir(0,0,240,204,function(x,y){
      var a=(x+y)/17,b=(x-y+400)/17,ia=M.floor(a),ib=M.floor(b),fa=a-ia-.5,fb=b-ib-.5;
      if(M.abs(fa)>.44||M.abs(fb)>.44)return FER.o;
      var lune=M.max(0,1-M.sqrt((x-120)*(x-120)+(y-88)*(y-88))/150);
      var v=.14+alea(ia*31+ib*7)*.3+lune*.34-(fa+fb*.3)*.2;
      if(fa<-.26&&fa>-.34&&M.abs(fb)<.22)v+=.28;
      return ton(v,x,y);
    });
    /* la rosace : huit pétales autour d'une goutte */
    var CX=120,CY=90;
    G.disque(CX,CY,52,52,FER.o);
    G.volume(FER,function(){G.mEllipse(CX,CY,51,51);});
    G.disque(CX,CY,45,45,FER.o);
    G.remplir(CX-44,CY-44,CX+44,CY+44,function(x,y){var dx=x-CX,dy=y-CY,r=M.sqrt(dx*dx+dy*dy);if(r>44)return 0;
      var a=M.atan2(dy,dx)/(PI/4),f=a-M.floor(a)-.5,bord=23+18*M.sqrt(M.max(0,1-f*f*4));
      if(r<23)return ton(.5-r/70-(dx+dy)/160,x,y);
      if(M.abs(f)>.45||M.abs(r-bord)<1.7)return FER.d;
      if(r<bord)return ton(.92-(r-23)/42-f*.35,x,y);
      return ton(.3+(r-bord)/40,x,y);});
    for(var i=0;i<8;i++){var g=(i+.5)*PI/4;G.ligne(CX+M.cos(g)*23,CY+M.sin(g)*23,CX+M.cos(g)*45,CY+M.sin(g)*45,FER.b,1.4);}
    G.anneau(CX,CY,23,23,3.6,function(dx,dy){return dx+dy<-6?OR.l:dx+dy>12?OR.d:OR.b;});
    G.disque(CX,CY,20,20,FER.o);
    G.volume(SANG,function(){G.mEllipse(CX,CY+5,12,12);G.mPoly([[CX-11,CY+1],[CX,CY-18],[CX+11,CY+1]]);});
    G.ligne(CX-6,CY+3,CX-5,CY+9,rgb('#ffd0d0'),1.6);G.point(CX-3,CY+12,rgb('#ff9ca0'));G.point(CX-4,CY-2,rgb('#ffffff'));
    /* le fer : montants, traverses, arc brisé et rivets */
    function barre(x1,y1,x2,y2,r){G.volume(FER,function(){G.mCapsule(x1,y1,x2,y2,r,r);});}
    [4,42,80,160,198,236].forEach(function(x){barre(x,-6,x,210,3.6);});
    barre(120,-6,120,36,3.6);barre(120,144,120,210,3.6);
    [14,152,190].forEach(function(y){barre(-6,y,246,y,3.6);[4,42,80,120,160,198,236].forEach(function(x){G.volume(OR,function(){G.mEllipse(x,y,3.4,3.4);});G.point(x-1,y-1,OR.l);});});
    /* l'arc brisé au-dessus de la rosace */
    function arc(dx){var k,prec=null;for(k=0;k<=14;k++){var u=k/14,pt=[120+dx*M.sin(u*PI/2),36+108*M.pow(u,1.7)];if(prec)barre(prec[0],prec[1],pt[0],pt[1],3);prec=pt;}}
    arc(-116);arc(116);
    G.volume(OR,function(){G.mPoly([[120,8],[127,21],[120,36],[113,21]]);});G.disque(120,21,3,4,SANG.b);
    /* les blasons : la goutte d'or des bannières, et deux crânes veilleurs */
    [[24,170],[216,170]].forEach(function(c){G.volume(FER,function(){G.mEllipse(c[0],c[1],12,13);});G.volume(OR,function(){G.mEllipse(c[0],c[1]+3,5,5);G.mPoly([[c[0]-5,c[1]+2],[c[0],c[1]-8],[c[0]+5,c[1]+2]]);});});
    var OS=T('#54383c','#a8887c','#d4bca4','#f4e8d0');
    [[61,170],[179,170]].forEach(function(c){G.volume(OS,function(){G.mEllipse(c[0],c[1]-2,8,8);G.mPoly([[c[0]-4,c[1]+3],[c[0]+4,c[1]+3],[c[0]+3,c[1]+9],[c[0]-3,c[1]+9]]);});
      G.disque(c[0]-3,c[1]-1,2.4,2.6,FER.o);G.disque(c[0]+3,c[1]-1,2.4,2.6,FER.o);G.point(c[0],c[1]+3,FER.o);G.ligne(c[0]-1.5,c[1]+6,c[0]-1.5,c[1]+8,FER.o);G.ligne(c[0]+1.5,c[1]+6,c[0]+1.5,c[1]+8,FER.o);G.point(c[0]-3,c[1]-1,SANG.l);G.point(c[0]+3,c[1]-1,SANG.l);});
    /* les chaînes qui la hissent */
    [61,179].forEach(function(x){var y;for(y=-4;y<130;y+=11){G.anneau(x,y+4,4,6,2.6,function(dx,dy){return dx<0?FER.l:FER.b;});G.rect(x-1,y+8,2,5,FER.l);}
      G.volume(OR,function(){G.mEllipse(x,134,6,6);});G.disque(x,134,2,2,FER.o);});
    /* la poutre du bas et ses pointes (sous le canevas quand la herse est baissée, visibles dès qu'elle monte) */
    var T_=tex.p;
    function pointe(x){var k=((x-4)%19+19)%19;if(k>9.5)k-=19;return M.max(0,15-M.abs(k)*2.6);}
    return function peindre(p,t){
      if(p>=1)return;
      /* un ébranlement, puis six crans de chaîne : chaque à-coup monte, retombe un peu, attend */
      var lev=0,tremble=0;
      if(p>0&&p<.1)tremble=M.sin(p*PI/.012)*1.4*(p/.1);
      else if(p>=.1){var u=(p-.1)/.9*6,n=M.floor(u),f=u-n,mont=f<.6?(f/.6)*(f/.6)*1.12:f<.82?1.12-.12*(f-.6)/.22:1;
        var cran=[0,16,42,74,114,166,232];lev=cran[n]+(cran[n+1]-cran[n])*mont;tremble=f>.6&&f<.8?M.sin(f*90)*.8:0;}
      var sol=204-lev;
      /* la lueur rouge et l'ombre sous la herse */
      if(p>0&&sol>0&&sol<230)G.remplir(0,sol,240,sol+26,function(x,y,X,Y){var k=1-(y-sol)/26;if(k>0&&bayer(X,Y)<k)G.melange(X,Y,VERRE_[1],.55*(1-p*.6));return 0;});
      var q=G.cible().p,Xf=M.min(W-1,M.ceil(240*z)),Yf=M.min(H-1,M.ceil(M.min(204,sol+17)*z)),Xi,Yi,COL=[];
      for(Xi=0;Xi<=Xf;Xi++)COL[Xi]=clamp(M.floor(((Xi+.5)/z-.5-tremble+.5)*z),0,W-1);
      for(Yi=0;Yi<=Yf;Yi++){
        var y=(Yi+.5)/z-.5,o_=Yi*W;
        if(y>sol-7){
          var bas=y-sol;
          for(Xi=0;Xi<=Xf;Xi++){
            var col;
            if(bas<=0)col=bas<-5.6?FER.l:bas<-1.2?FER.b:FER.o;
            else{var X=(Xi+.5)/z-.5-tremble;if(bas>pointe(X))continue;var k=((X-4)%19+19)%19;if(k>9.5)k-=19;var demi=(15-bas)/2.6;
              col=M.abs(k)>demi-1?FER.o:k<0?FER.l:bas>11?SANG.d:FER.d;}
            q[o_+Xi]=col;
          }
        }else{
          var ty=y+lev;if(ty>203.6)ty=203.6;
          var r_=clamp(M.floor((ty+.5)*z),0,H-1)*W;
          for(Xi=0;Xi<=Xf;Xi++){var c=T_[r_+COL[Xi]];if(c)q[o_+Xi]=c;}
        }
      }
      /* le sang perle aux pointes et tombe ; la poussière de pierre part des glissières */
      if(p>.1&&p<.95){var i;for(i=0;i<12;i++){var x=4+19*i+tremble,c=(p*2.6+alea(i*17))%1,y=sol+15+c*c*70;if(y<204&&i%2===0){G.point(x,y,SANG.b);G.point(x,y-1.5,SANG.d);G.point(x,y-1,SANG.d);G.point(x,y+1,SANG.l);}else if(sol+15<204){G.point(x,sol+15,SANG.b);}}}
      if(p>.02&&p<.45){var j,q=(p-.02)/.43,P1=rgb('#c49880');for(j=0;j<40;j++){var cote=j%2?1:-1,dx=alea(j*3)*26*q+alea(j*7)*8,px=cote>0?dx:239-dx,py=alea(j*11)*200+q*40*(.4+alea(j));G.teinte(px,py,P1,.85*(1-q));}}
    };
  };

  /* ====================== le professeur : la bibliothèque secrète, un livre bascule et tout le meuble pivote ====================== */
  R.portes.experience=function(G,L){
    var M=Math,PI=M.PI,z=G.z,W=G.W,H=G.H,rgb=G.rgb,T=G.T,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer;
    var tex=new G.Feuille();
    var BOIS=['#1c0a0a','#32140e','#4c2014','#68301a','#844422','#a45c2c','#c47c3c'].map(rgb),
        OR=T('#4a2a08','#946414','#d09c2c','#fce07c'),PAPIER=T('#6a4c30','#c4a878','#e8d4a4','#fff4d4'),VERT=T('#06241c','#0c4434','#146850','#38a078'),
        LIVRES=[T('#2a0810','#64141c','#8e2428','#c04c40'),T('#081838','#14305c','#20488c','#4478c0'),T('#05261c','#0c4a34','#14704c','#38a070'),T('#2c1404','#6c3810','#98581c','#cc8c38'),T('#200c34','#3c1c5c','#5c3084','#8c58b4'),T('#082830','#0c4c58','#147480','#3cacb0')];
    var NOIR=rgb('#100408'),LUEUR=rgb('#ffd880');
    function ton(v,x,y){var n=BOIS.length,i=M.floor(clamp(v,0,.999)*(n-1)+bayer(M.round(x*z),M.round(y*z)));return BOIS[clamp(i,0,n-1)];}
    function bloc(t,x,y,w,h){G.volume(t,function(){G.mPoly([[x,y],[x+w-1,y],[x+w-1,y+h-1],[x,y+h-1]]);});}
    var TB={o:BOIS[0],d:BOIS[2],b:BOIS[4],l:BOIS[6]};
    G.viser(tex);
    /* le fond des niches, profond, avec la chaleur des bougies */
    G.remplir(0,0,240,204,function(x,y){var v=.22-M.abs(x-120)/1100-(y%44<10?.12:0)+(x%9<1?-.06:0);return ton(v,x,y);});
    /* les rangées de livres : largeurs, hauteurs, dos dorés, quelques penchés et quelques piles */
    var etages=[[18,52],[62,96],[106,140],[150,184]],n=0,e;
    for(e=0;e<4;e++){var haut=etages[e][0],bas=etages[e][1],x=11;
      while(x<226){n++;var a=alea(n*5.3),w=5+M.floor(alea(n*2.1)*6),h=bas-haut-3-M.floor(alea(n*3.7)*11),c=LIVRES[M.floor(alea(n*9.1)*6)],y=bas-h;
        if(x+w>229)w=229-x;if(w<3)break;
        if(a>.93&&x<208){var k;for(k=0;k<4;k++)bloc(LIVRES[(n+k)%6],x+(k%2),bas-6-k*5.4,16-k*1.5,6);x+=19;continue;}
        if(a<.07&&x<212){G.volume(c,function(){G.mPoly([[x,bas-1],[x+w,bas-1],[x+w+9,y+6],[x+9,y+3]]);});G.ligne(x+9,y+8,x+w+6,y+10,OR.d);x+=w+11;continue;}
        bloc(c,x,y,w,h);
        G.rect(x+1,y+3,w-2,1,OR.b);G.rect(x+1,y+5,w-2,1,OR.d);G.rect(x+1,bas-6,w-2,1,OR.b);
        if(w>6&&alea(n*4)<.5){bloc(PAPIER,x+2,y+9,w-4,6);}else if(w>5){G.point(x+w/2-.5,y+11,OR.l);G.point(x+w/2-.5,y+14,OR.d);}
        x+=w;}
    }
    /* tablettes, montants, corniche et plinthe */
    etages.forEach(function(et){G.rect(9,et[1]+3,222,3,NOIR);bloc(TB,8,et[1],224,5);G.rect(9,et[1]+1,222,1,BOIS[5]);});
    [[0,11],[229,11],[76,6],[158,6]].forEach(function(m){bloc(TB,m[0],8,m[1],190);G.rect(m[0]+m[1]/2,14,1,180,BOIS[2]);
      [14,54,98,142,186].forEach(function(y){G.disque(m[0]+m[1]/2,y,2.2,2.2,OR.o);G.disque(m[0]+m[1]/2,y,1.4,1.4,OR.b);});});
    bloc(TB,0,0,240,10);G.rect(1,10,238,3,BOIS[0]);var i;for(i=4;i<238;i+=7)bloc(TB,i,9,5,7);G.rect(1,3,238,1,OR.d);G.rect(1,4,238,1,BOIS[6]);
    bloc(TB,0,188,240,16);G.rect(2,193,236,1,BOIS[1]);G.rect(2,194,236,1,BOIS[5]);
    for(i=14;i<230;i+=36){G.rect(i,196,28,5,BOIS[2]);G.rect(i,196,28,1,BOIS[0]);G.rect(i,200,28,1,BOIS[5]);}
    /* les curiosités */
    function niche(x,y,w,h){G.rect(x,y,w,h,BOIS[0]);G.remplir(x+2,y+2,x+w-2,y+h,function(a,b){return ton(.26-(b-y)/400,a,b);});}
    niche(14,62,34,34);G.volume(T('#0c2850','#1c5490','#3080bc','#80c8ec'),function(){G.mEllipse(31,76,12,12);});
    G.volume(VERT,function(){G.mEllipse(27,72,5,4);G.mEllipse(35,80,4,5);G.mEllipse(36,70,3,2);});G.anneau(31,76,15,15,2,function(dx,dy){return dx<-4||dy>6?OR.b:0;});bloc(OR,29,89,4,5);bloc(OR,22,93,18,3);
    niche(190,106,36,34);bloc(OR,197,111,22,4);bloc(OR,197,134,22,4);
    G.volume(T('#2c4858','#6c98a8','#a4ccd4','#e8fcfc'),function(){G.mPoly([[201,115],[215,115],[209,124],[215,134],[201,134],[207,124]]);});
    G.volume(T('#8a5010','#cc8c20','#f4c440','#fff098'),function(){G.mPoly([[204,119],[212,119],[208,124]]);G.mPoly([[203,133],[208,128],[213,133]]);});G.rect(208,124,1,5,OR.l);
    /* la chandelle */
    niche(196,18,30,34);G.tache(211,31,13,15,LUEUR,.5,5);bloc(OR,205,48,13,4);bloc(PAPIER,208,34,7,14);
    G.volume(T('#c45c10','#f49c20','#ffd040','#fff8c0'),function(){G.mEllipse(211,28,2.8,4);G.mPoly([[209,27],[212,19],[214,27]]);});
    /* le grand médaillon : la chouette de laiton */
    G.disque(122,101,37,37,NOIR);
    G.volume(OR,function(){G.mEllipse(120,98,36,36);});G.disque(120,98,30,30,OR.o);
    G.remplir(91,69,149,127,function(x,y){var dx=x-120,dy=y-98,r=dx*dx+dy*dy;if(r>29*29)return 0;var v=.62-(dx+dy)/90;return [VERT.o,VERT.d,VERT.b,VERT.l][clamp(M.floor(v*3+bayer(M.round(x*z),M.round(y*z))-.3),0,3)];});
    for(i=0;i<16;i++){var g=i*PI/8;G.disque(120+M.cos(g)*33,98+M.sin(g)*33,1.3,1.3,i%2?OR.o:OR.l);}
    G.volume(OR,function(){G.mEllipse(120,101,17,20);G.mPoly([[104,92],[103,76],[115,84]]);G.mPoly([[136,92],[137,76],[125,84]]);});
    [[112,91],[128,91]].forEach(function(o){G.disque(o[0],o[1],8,8,OR.o);G.disque(o[0],o[1],6.6,6.6,PAPIER.l);G.disque(o[0],o[1],4.2,4.2,OR.b);G.disque(o[0],o[1],2.6,2.6,NOIR);G.point(o[0]-1.5,o[1]-2,PAPIER.l);});
    G.volume(T('#4a2a08','#b05c10','#e48c20','#fcc050'),function(){G.mPoly([[116,96],[124,96],[120,104]]);});
    for(e=0;e<3;e++)for(i=0;i<4-e%2;i++){var px=111+i*6+(e%2)*3,py=106+e*4.6;G.ligne(px-2,py,px,py+2,OR.o);G.ligne(px,py+2,px+2,py,OR.o);}
    bloc(TB,99,120,42,5);G.ligne(111,118,111,121,OR.l,1.6);G.ligne(115,118,115,121,OR.l,1.6);G.ligne(125,118,125,121,OR.l,1.6);G.ligne(129,118,129,121,OR.l,1.6);
    var T_=tex.p,F=420,DEMI=120,EP=26,CX=120,CY=102,KX=new Int32Array(W),KT=new Int32Array(W),KC=new Int32Array(W),KK=new Float64Array(W),KU=new Float64Array(W),KL=new Float64Array(W);
    function sombre(c,k){return (255<<24|((c>>16&255)*k)<<16|((c>>8&255)*k)<<8|((c&255)*k))>>>0;}
    /* le livre rouge qui sert de loquet, dessiné sur la face : il bascule vers l'avant */
    function livre(u,v,bas){
      var x=u-57,h=30-bas*9,y=v-(140-h);
      if(x<0||x>=9||v>=140)return 0;
      if(y<0){if(bas>0&&y>-bas*11)return x<1||x>8?PAPIER.o:y<-bas*11+1?PAPIER.l:(M.floor(x)%2?PAPIER.b:PAPIER.d);return 0;}
      var c=LIVRES[0];if(x<1||x>8||y<1)return c.o;if((y>3&&y<5)||(y>h-6&&y<h-4))return OR.b;
      var dx=x-4.5,dy=y-h/2;if(dx*dx+dy*dy<5)return OR.l;return x<3?c.l:x>6?c.d:c.b;
    }
    return function peindre(p,t){
      if(p>=1)return;
      var tire=doux(p/.16),recul=p>.18&&p<.3?M.sin((p-.18)/.12*PI):0;
      var u=clamp((p-.26)/.56,0,1),th=doux(u)*1.44,c=M.cos(th),s=M.sin(th),glisse=doux((p-.66)/.33);glisse=glisse*glisse*170;
      var trem=u>0&&u<1?M.sin(p*170)*.7*(1-u):0,ech=1-recul*.025;
      /* l'ombre du meuble sur le bureau du professeur */
      if(u>0&&p<.92){var bord=CX+glisse-DEMI*c*F/(F+DEMI*s);G.remplir(bord-16,0,bord,204,function(x,y,X,Y){if(bayer(X,Y)<(x-bord+16)/16)G.melange(X,Y,NOIR,.5*(1-p));return 0;});}
      var q=G.cible().p,Xf=M.min(W-1,M.ceil(240*z)),Yf=M.min(H-1,M.ceil(204*z)),X,Y;
      var n=0,i;
      for(X=0;X<=Xf;X++){
        /* la face, la tranche ou le noir : la colonne décide une fois */
        var x=(X+.5)/z-.5,sx=(x-CX-glisse-trem)/ech,den=c*F+sx*s;
        if(den<=0)continue;
        var w=sx*F/den;
        if(w>=-DEMI-.6&&w<=DEMI+.6){
          var k=F/(F-w*s),tx=clamp(w+120,0,239);
          KX[n]=X;KT[n]=0;KK[n]=k*ech;KU[n]=tx;KC[n]=clamp(M.floor((tx+.5)*z),0,W-1);KL[n]=1-s*(.5-w/600);n++;continue;
        }
        if(w>DEMI&&s>.3){
          /* la tranche du meuble */
          var qe=(F*DEMI*c-sx*(F-DEMI*s))/(sx*c-F*s);
          if(qe>=0&&qe<=EP){KX[n]=X;KT[n]=1;KK[n]=F/(F-DEMI*s+qe*c);KU[n]=qe;n++;continue;}
        }
        /* tout autour, tant que le meuble recule à peine : le noir du passage */
        if(recul>0){KX[n]=X;KT[n]=2;n++;}
      }
      var eteint=s>.01,dehors=p<.3&&p>0;
      for(Y=0;Y<=Yf;Y++){
        var y=(Y+.5)/z-.5,dy=y-CY,o_=Y*W;
        for(i=0;i<n;i++){
          var type=KT[i];X=KX[i];
          if(type===0){
            var v=CY+dy/KK[i];
            if(v<0||v>203.8){if(dehors)q[o_+X]=NOIR;continue;}
            var tu=KU[i],col=(tu>=57&&tu<66?livre(tu,v,tire):0)||T_[clamp(M.floor((v+.5)*z),0,H-1)*W+KC[i]];
            if(eteint)col=sombre(col,KL[i]);
            if(col)q[o_+X]=col;
          }else if(type===1){
            var v2=CY+dy/KK[i],e2=KU[i];if(v2<0||v2>204)continue;
            q[o_+X]=e2<1.5?BOIS[6]:e2>EP-1.5?BOIS[0]:(v2<9||v2>190)?BOIS[2]:ton(.34+(M.sin(e2*.9+M.sin(v2*.07)*3)>.8?-.12:0),(X+.5)/z-.5,y);
          }else q[o_+X]=NOIR;
        }
      }
      /* le déclic : une lueur au pied du livre, puis la poussière qui tombe de la corniche */
      if(p>.06&&p<.3){var f=M.sin((p-.06)/.24*PI);G.tache(CX-58.5,128,20,18,LUEUR,.6*f,4);}
      if(p>.2&&p<.85){var q2=(p-.2)/.65,i2,P1=rgb('#e8d0a8');for(i2=0;i2<55;i2++){var px=alea(i2*3.3)*240,py=alea(i2*7.7)*30+q2*q2*(60+alea(i2)*140);if(py<204)G.teinte(px+M.sin(q2*9+i2)*2,py,P1,.8*(1-q2));}}
    };
  };
})();
