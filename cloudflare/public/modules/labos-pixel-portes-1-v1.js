/* SOREAL IDLE — labos en pixel art : les fermetures (1/…) de la Chance (rideau de théâtre), de Wandoos (porte blindée), des Statistiques (rideau métallique) et de l'Aventure (portes de fort).
 * R.portes[id](G,L) rend peindre(p,t) : p = 0 fermé (tout est caché) … 1 ouvert (rien). Chaque fonction est autonome (recopiée par toString dans le Worker).
 * Les pièces immobiles sont peintes et éclairées UNE fois sur leurs propres feuilles (à la fabrication), puis seulement déplacées ou déformées. */
(function(){
  'use strict';
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.portes=R.portes||{};

  /* ====================== Chance : le grand rideau de velours, relevé par ses cordons ====================== */
  R.portes.drop=function(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,max=M.max,min=M.min,sqrt=M.sqrt,PI=M.PI;
    var rgb=G.rgb,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,W=G.W,H=G.H,z=G.z;
    var OR=T('#5a3008','#a86c18','#e0a832','#ffe07a'),VERT=T('#06281c','#0e5234','#168048','#4cc070'),IVOIRE=T('#6a5c48','#b8ac90','#e8e0c8','#fffcee'),ROUGE=rgb('#a81e34');
    function couche(fn){var f=new G.Feuille();G.viser(f);fn();return f;}
    var lum=G.lumiere([0.56,0.50,0.62],[{x:120,y:200,rx:150,ry:130,c:[0.60,0.44,0.20]},{x:120,y:96,rx:96,ry:86,c:[0.38,0.34,0.20]}]);

    /* le velours : des plis larges, plus profonds vers le bas */
    var TONS=['#1c0a2a','#06241e','#093228','#0d4434','#125640','#186a4c','#22805a','#38986a'].map(rgb);
    function velours(x,y,X,Y){
      var u=x+sin(y*0.035+x*0.05)*2.2,v=sin(u*PI/13.5)*0.78+sin(u*PI/5.6+y*0.012)*0.22,k=(v+1)*3.1+bayer(X,Y)*0.95;
      if(y>184)k-=(y-184)*0.05;if(y<40)k-=(40-y)*0.06;
      return TONS[clamp(floor(k),0,7)];
    }
    function etoile4(x,y,r){G.volume(OR,function(){G.mPoly([[x,y-r],[x+r*0.3,y-r*0.3],[x+r,y],[x+r*0.3,y+r*0.3],[x,y+r],[x-r*0.3,y+r*0.3],[x-r,y],[x-r*0.3,y-r*0.3]]);},true);G.point(x,y,OR.l);}
    function coeur(x,y,s,t){G.volume(t,function(){G.mEllipse(x-s*0.5,y-s*0.3,s*0.62,s*0.6);G.mEllipse(x+s*0.5,y-s*0.3,s*0.62,s*0.6);G.mPoly([[x-s*1.08,y-s*0.1],[x+s*1.08,y-s*0.1],[x,y+s*1.2]]);});}
    function motifs(){
      var cx=120,cy=104,i,a;
      /* le médaillon : disque sombre, double cercle d'or */
      G.disque(cx,cy,47,47,rgb('#06241a'));
      G.anneau(cx,cy,48,48,4.4,function(x,y){return x+y<-14?OR.l:x+y>30?OR.d:OR.b;});
      G.anneau(cx,cy,41,41,1.4,function(x,y){return x+y<0?OR.b:OR.d;});
      for(i=0;i<24;i++){a=i*PI/12;G.rect(cx+cos(a)*44.5-0.5,cy+sin(a)*44.5-0.5,1.4,1.4,i%2?OR.l:OR.d);}
      /* le trèfle à quatre feuilles */
      G.volume(OR,function(){G.mCapsule(cx+2,cy+4,cx+15,cy+32,2.6,1.6);});
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){var x=cx+q[0]*13,y=cy+q[1]*13-2;
        function feuille(t,k){G.volume(t,function(){G.mEllipse(x+q[0]*(-q[1]>0?0:0)-q[0]*0+4.6*q[0]*k,y-2.4*q[1]*k,9.4*k,9.4*k);G.mEllipse(x-2.4*q[0]*k,y+4.6*q[1]*k,9.4*k,9.4*k);G.mPoly([[cx+q[0]*1,cy-2+q[1]*1],[x+q[0]*9*k,y-q[1]*5*k],[x-q[0]*5*k,y+q[1]*9*k]]);});}
        feuille(OR,1);feuille(VERT,0.72);
        G.ligne(cx+q[0]*3,cy-2+q[1]*3,cx+q[0]*15,cy-2+q[1]*15,OR.b);G.point(x+q[0]*3-2,y+q[1]*2-3,rgb('#c8ffd8'));});
      G.disque(cx,cy-2,4.4,4.4,OR.o);G.disque(cx,cy-2,3.2,3.2,OR.b);G.rect(cx-2,cy-4,2,2,OR.l);
      /* le fer à cheval porte-bonheur au-dessus */
      var fy=48;G.volume(OR,function(){var j;for(j=0;j<16;j++){var u=PI*0.8+j/16*PI*1.4,v=PI*0.8+(j+1)/16*PI*1.4;G.mCapsule(cx+cos(u)*11,fy+sin(u)*11,cx+cos(v)*11,fy+sin(v)*11,3,3);}});
      for(i=0;i<6;i++){a=PI*0.92+i*PI*0.232;G.rect(cx+cos(a)*11-0.5,fy+sin(a)*11-0.5,1.6,1.6,OR.o);}
      /* les quatre enseignes aux coins */
      coeur(54,58,7,OR);coeur(54,58,4.6,T('#4a0814','#801226','#b42238','#e85a64'));
      G.volume(OR,function(){G.mPoly([[186,47],[195,59],[186,71],[177,59]]);});G.volume(T('#4a0814','#801226','#b42238','#e85a64'),function(){G.mPoly([[186,51],[192,59],[186,67],[180,59]]);},true);
      /* dés d'ivoire en bas */
      function de(x,y,pts){G.volume(IVOIRE,function(){G.mPoly([[x,y+2],[x+2,y],[x+16,y],[x+18,y+2],[x+18,y+16],[x+16,y+18],[x+2,y+18],[x,y+16]]);});pts.forEach(function(q){G.disque(x+q[0],y+q[1],1.7,1.7,ROUGE);});}
      de(44,140,[[4.5,4.5],[9,9],[13.5,13.5]]);de(178,140,[[4.5,4.5],[13.5,4.5],[9,9],[4.5,13.5],[13.5,13.5]]);
      [[78,38],[162,38],[34,96],[206,96],[74,166],[166,166],[120,166],[28,34],[212,34],[30,160],[210,160]].forEach(function(q,i){etoile4(q[0],q[1],i<7?5:3.6);});
      for(i=0;i<150;i++){var x=alea(i)*232+4,y=alea(i+200)*150+30,dx=x-cx,dy=y-cy;if(dx*dx+dy*dy>2900)G.point(x,y,i%3?OR.d:OR.b);}
    }
    function bas(){
      var x;G.rect(0,180,240,2,OR.o);G.rect(0,182,240,5,OR.b);G.rect(0,182,240,1,OR.l);G.rect(0,186,240,2,OR.d);G.rect(0,190,240,1,OR.d);
      for(x=3;x<240;x+=8){G.disque(x+1,184.5,1.6,1.6,OR.l);G.point(x+1,184,OR.l);}
      for(x=1;x<240;x+=3){var l=7+sin(x*PI/13.5)*2.4+(x%2);G.ligne(x,192,x,192+l,x%2?OR.d:OR.b,1.6);G.point(x,192+l,OR.l);}
      G.rect(0,191,240,2,OR.b);
    }
    var tissu=couche(function(){G.remplir(0,0,241,206,velours);motifs();bas();});G.eclairer(tissu,lum);
    /* la fente du milieu : un ourlet d'or sur chaque pan */
    var fente=couche(function(){G.rect(118,0,1,181,OR.d);G.rect(119,0,1,181,rgb('#04140e'));G.rect(121,0,1,181,OR.b);});G.eclairer(fente,lum);
    /* le lambrequin (violet, festons frangés) */
    var haut=couche(function(){
      var P=['#22081e','#3a0e32','#561646','#741f58','#94306c','#b04880'].map(rgb),x,i;
      function bord(x){var u=((x%48)+48)%48/48;return 20+sin(u*PI)*13;}
      G.remplir(0,0,241,42,function(x,y,X,Y){var b=bord(x);if(y>b)return 0;var u=((x%48)+48)%48/48,v=sin((y-sin(u*PI)*13*(y/b))*PI/6.4);
        return P[clamp(floor((v+1)*2.4+bayer(X,Y)-(y<6?1:0)),0,5)];});
      for(x=0;x<241;x+=1){var b=bord(x);G.rect(x,b-2,1,2.6,OR.b);G.point(x,b-2,OR.l);G.point(x,b+1,OR.o);if(x%3===0){G.ligne(x,b+1,x,b+6,x%2?OR.d:OR.b);G.point(x,b+6,OR.l);}}
      G.rect(0,0,240,5,OR.d);G.rect(0,1,240,2,OR.b);G.rect(0,1,240,1,OR.l);G.rect(0,5,240,1,OR.o);
      for(i=0;i<=5;i++){var cx=i*48;G.volume(OR,function(){G.mEllipse(cx,20,6,6);});G.disque(cx,20,2.4,2.4,VERT.b);G.point(cx-1,19,IVOIRE.l);
        G.volume(OR,function(){G.mCapsule(cx,26,cx,31,1.4,1.4);G.mPoly([[cx-2,31],[cx+2,31],[cx+4,42],[cx-4,42]]);});for(x=-3;x<=3;x+=2)G.ligne(cx+x*0.7,34,cx+x,42,OR.d);}
    });
    G.eclairer(haut,lum);
    /* la rampe : des lampes en coquille au pied de la scène */
    var rampe=couche(function(){
      G.rect(0,199,240,7,rgb('#2a1420'));G.rect(0,199,240,1,OR.b);
      for(var x=12;x<240;x+=27){G.tache(x,198,14,11,rgb('#ffd860'),0.5,4);G.volume(OR,function(){G.mEllipse(x,203,8,6);});G.ligne(x,198,x,204,OR.d);G.ligne(x-4,199,x-6,204,OR.d);G.ligne(x+4,199,x+6,204,OR.d);G.disque(x,197.5,3,2,rgb('#fff6c0'));}
    });

    /* les deux pans sont le miroir l'un de l'autre : la géométrie (et le pli) d'une ligne n'est calculée qu'une fois ; seule la colonne lue dans le velours change */
    var PU=new Float64Array(W),PV=new Float64Array(W),PK=new Float64Array(W);
    function pans(p){
      var o=clamp(p/0.74,0,1),sortie=doux((p-0.72)/0.24),onde=sin(clamp(p/0.12,0,1)*PI);
      var lev=doux((p-0.04)/0.7);
      /* largeur du pan à la hauteur y : le cordon serre vers y = 132, le bas reste plus large */
      var larg=[],Y;
      for(Y=0;Y<H;Y++){var y=Y/z,pince=y<132?M.pow(clamp(y/132,0,1),1.5):1-doux((y-132)/70)*0.34;
        var w=120*(1-doux(o)*(0.12+0.66*pince))+sin(y*0.07-p*22)*3*onde;
        larg[Y]=w-sortie*(w+14);}
      var q=G.cible().p,T_=tissu.p,F_=fente.p,Y_,X,n;
      for(Y_=0;Y_<H;Y_++){
        var wl=larg[Y_];if(wl<=0)continue;
        var yl=(Y_+.5)/z-.5,serre=clamp(1-wl/120,0,1),pince_=serre>0.02,demi=max(2.6,wl/8),phase=(yl-132)*0.045,bas_=yl>=120,l86=lev*86,o0=Y_*W;
        for(n=0;n<W;n++){
          var xx=(n+.5)/z-.5;if(xx>wl)break;
          var u=clamp(xx/wl*120,0,119.5),v=yl;
          /* le bas se relève en courbe vers la fente */
          if(bas_){var leve=l86===0?0:l86*M.pow(u/120,1.7);v=120+(yl-120)*85/max(10,85-leve);}
          PU[n]=u;PV[n]=v;
          if(pince_){var pli=sin(xx*PI/demi+phase);PK[n]=1+pli*0.34*serre-serre*0.12;}else PK[n]=1;
        }
        for(var cote=0;cote<2;cote++)for(X=0;X<n;X++){
          var vv=PV[X];if(vv>204.6)continue;
          var uu=PU[X],sx=round((cote?239-uu:uu)*z),sy=min(H-1,round(vv*z)),o_=sy*W+(sx<0?0:sx>W-1?W-1:sx),c=T_[o_];if(!c)continue;
          if(uu>117.5&&vv<181){var f=F_[o_];if(f)c=f;}
          var k=PK[X];
          if(wl-((X+.5)/z-.5)<1.4&&p>0.02)c=OR.d;
          else if(k!==1)c=(255<<24|min(255,(c>>16&255)*k)<<16|min(255,(c>>8&255)*k)<<8|min(255,(c&255)*k))>>>0;
          q[o0+(cote?W-1-X:X)]=c;
        }
      }
      cordon(p,larg,sortie,true);cordon(p,larg,sortie,false);
    }
    function cordon(p,larg,sortie,g){
      /* le cordon et son gland */
      var a=doux((p-0.02)/0.2);
      if(a>0&&sortie<1){
        var w=larg[min(H-1,round(132*z))],bx=w-2,ax=-4-sortie*20;
        function X_(x){return g?x:239-x;}
        var prec=null,i;for(i=0;i<=14;i++){var q=i/14,x=mix(ax,bx,q),y=mix(112,132,q)+sin(q*PI)*12-(1-a)*150*(q<1?1:1);
          if(prec){G.ligne(X_(prec[0]),prec[1],X_(x),y,OR.o,3.4);G.ligne(X_(prec[0]),prec[1]-0.6,X_(x),y-0.6,i%2?OR.l:OR.d,1.8);}prec=[x,y];}
        var gx=X_(bx),gy=132-(1-a)*150,bal=sin(p*26)*3*(1-p);
        G.volume(OR,function(){G.mEllipse(gx,gy,3.6,3.6);});G.volume(OR,function(){G.mCapsule(gx,gy+3,gx+bal,gy+9,1.6,1.6);G.mPoly([[gx+bal-3,gy+9],[gx+bal+3,gy+9],[gx+bal*1.6+5,gy+22],[gx+bal*1.6-5,gy+22]]);});
        for(i=-4;i<=4;i+=2)G.ligne(gx+bal+i*0.5,gy+12,gx+bal*1.6+i,gy+22,OR.d);
      }
    }
    function glisse(f,dy,y0,y1){G.glisser(f,0,round(dy*z),0,max(0,y0+dy),240,min(205,y1+dy));}

    return function peindre(p,t){
      pans(p);
      var s=doux((p-0.68)/0.31),boum=sin(clamp((p-0.55)/0.13,0,1)*PI)*2.4;
      glisse(rampe,s*24,183,205);
      glisse(haut,boum-s*(46+boum),0,44);
      /* paillettes d'or secouées par le rideau */
      if(p>0.02&&p<0.98){var i;for(i=0;i<46;i++){var d=alea(i+7)*0.3,u=(p-d)/(0.55+alea(i)*0.3);if(u<=0||u>=1)continue;
        var x=alea(i+31)*236+2+sin(u*9+i)*4,y=30+alea(i+61)*40+u*u*170,c=i%3?OR.l:OR.b;if(floor(u*14+i)%3===0)G.etoile(x,y,2,c);else G.rect(x,y,1.6,1.6,c);}}
    };
  };

  /* ====================== Wandoos : la porte blindée à verrous et ses deux vantaux crantés ====================== */
  R.portes.wandoos=function(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,max=M.max,min=M.min,PI=M.PI;
    var rgb=G.rgb,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,W=G.W,H=G.H,z=G.z;
    var ACIER=T('#0c1020','#2a3454','#445078','#7484b0'),SOMBRE=T('#080a16','#161c34','#232c4c','#3a466c'),CHROME=T('#141828','#6c7894','#a8b4cc','#eef4ff'),
        JAUNE=T('#3a2404','#9a6a0c','#dca418','#ffdc58'),VERT=T('#04261c','#0c5a40','#149060','#48e098'),TUBE=T('#3a0c14','#801a28','#b82c34','#ec6454');
    var CY=rgb('#7ae8ff'),CYC=rgb('#e0fcff'),LED=rgb('#58ffa8'),LEDR=rgb('#ff5050'),LEDJ=rgb('#ffcc40'),K=rgb('#060812');
    function couche(fn){var f=new G.Feuille();G.viser(f);fn();return f;}
    var lum=G.lumiere([0.66,0.70,0.86],[{x:120,y:30,rx:150,ry:120,c:[0.34,0.46,0.46]},{x:120,y:102,rx:80,ry:80,c:[0.16,0.34,0.38]},{x:120,y:200,rx:150,ry:70,c:[0.20,0.20,0.24]}]);
    /* le joint cranté entre les deux vantaux */
    function joint(y){var P=[[0,120],[40,120],[52,134],[62,134],[72,120],[134,120],[146,106],[160,106],[172,120],[206,120]],i;for(i=1;i<P.length;i++)if(y<=P[i][0])return mix(P[i-1][1],P[i][1],(y-P[i-1][0])/(P[i][0]-P[i-1][0]));return 120;}
    function rivet(x,y){G.disque(x,y,2.2,2.2,ACIER.o);G.disque(x-0.4,y-0.4,1.4,1.4,ACIER.l);G.point(x-1,y-1,CHROME.l);}
    function plaque(x,y,w,h,t){G.volume(t,function(){G.mPoly([[x+3,y],[x+w-4,y],[x+w-1,y+3],[x+w-1,y+h-4],[x+w-4,y+h-1],[x+3,y+h-1],[x,y+h-4],[x,y+3]]);});rivet(x+4,y+4);rivet(x+w-5,y+4);rivet(x+4,y+h-5);rivet(x+w-5,y+h-5);}
    function piste(pts){var i;for(i=1;i<pts.length;i++){G.ligne(pts[i-1][0],pts[i-1][1]+1,pts[i][0],pts[i][1]+1,K,2);G.ligne(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],VERT.b,1.6);}
      var q=pts[pts.length-1];G.disque(q[0],q[1],3,3,VERT.o);G.disque(q[0],q[1],1.9,1.9,VERT.l);G.point(q[0],q[1],CYC);}

    /* toute la porte est peinte d'un seul tenant, puis découpée le long du joint */
    var porte=couche(function(){
      G.remplir(0,0,241,206,function(x,y,X,Y){var k=alea(floor(x*1.6)*0.37)*0.8+bayer(X,Y)*0.8+(sin(x*0.06+y*0.012)+1)*0.5;return k>2.3?ACIER.l:k>0.6?ACIER.b:ACIER.d;});
      var i,x,y;
      [12,160].forEach(function(px){
        plaque(px,27,68,50,ACIER);plaque(px,129,68,46,ACIER);
        /* grilles d'aération */
        for(i=0;i<5;i++){G.rect(px+12,138+i*6,44,3,K);G.rect(px+12,141+i*6,44,1,ACIER.l);}
      });
      plaque(12,81,56,44,SOMBRE);plaque(172,81,56,44,SOMBRE);
      piste([[84,102],[62,102],[52,92],[26,92]]);piste([[84,110],[66,110],[56,116],[22,116]]);piste([[92,78],[92,68],[74,50],[36,50]]);piste([[100,74],[100,44],[62,44],[54,36],[26,36]]);piste([[24,66],[56,66],[64,60]]);
      piste([[156,102],[178,102],[188,92],[214,92]]);piste([[156,110],[174,110],[184,116],[218,116]]);piste([[148,78],[148,68],[166,50],[204,50]]);piste([[140,74],[140,44],[178,44],[186,36],[214,36]]);piste([[216,66],[184,66],[176,60]]);
      /* bande de danger */
      G.remplir(0,181,241,199,function(x,y){if(y<183||y>197)return K;return ((floor((x+y)/9))%2)?JAUNE.b:SOMBRE.d;});G.rect(0,183,240,1,JAUNE.l);
      /* tubulures sur les bords */
      [4,235].forEach(function(px){G.volume(TUBE,function(){G.mCapsule(px,0,px,206,3.4,3.4);});for(y=36;y<200;y+=40){G.rect(px-5,y,10,5,CHROME.d);G.rect(px-5,y,10,1,CHROME.l);G.rect(px-5,y+5,10,1,K);}});
      /* le grand verrou : couronne crantée et processeur */
      G.volume(SOMBRE,function(){var j;for(j=0;j<12;j++){var a=j*PI/6;G.mCapsule(120+cos(a)*30,102+sin(a)*30,120+cos(a)*43,102+sin(a)*43,5,4);}G.mEllipse(120,102,38,38);});
      G.disque(120,102,33,33,K);G.anneau(120,102,35,35,3,function(a,b){return a+b<-8?CHROME.l:a+b>20?CHROME.d:CHROME.b;});
      for(i=-2;i<=2;i++){[[-1,0],[1,0],[0,-1],[0,1]].forEach(function(d){var u=i*5.4;if(d[0]){G.rect(120+d[0]*15-(d[0]<0?7:0),102+u-1.2,7,2.6,CHROME.b);G.rect(120+d[0]*15-(d[0]<0?7:0),102+u-1.2,7,0.9,CHROME.l);}else{G.rect(120+u-1.2,102+d[1]*15-(d[1]<0?7:0),2.6,7,CHROME.b);G.rect(120+u-1.2,102+d[1]*15-(d[1]<0?7:0),0.9,7,CHROME.l);}});}
      G.volume(VERT,function(){G.mPoly([[104,86],[135,86],[135,117],[104,117]]);});G.rect(108,90,23,23,SOMBRE.d);G.rect(108,90,23,1,VERT.o);
      /* le noyau : quatre fenêtres lumineuses */
      G.tache(120,102,16,16,CY,0.55,4);
      [[111,93],[121,93],[111,103],[121,103]].forEach(function(q){G.rect(q[0],q[1],8,8,CY);G.rect(q[0],q[1],8,2,CYC);G.rect(q[0],q[1],2,8,CYC);});
      G.point(106,88,CHROME.l);G.point(133,115,VERT.o);
    });
    G.eclairer(porte,lum);
    /* les lumières du noyau restent vives */
    G.viser(porte);[[111,93],[121,93],[111,103],[121,103]].forEach(function(q){G.rect(q[0],q[1],8,8,CY);G.rect(q[0],q[1],8,2,CYC);G.rect(q[0],q[1],2,8,CYC);});

    var linteau=couche(function(){
      G.volume(SOMBRE,function(){G.mPoly([[-4,-4],[244,-4],[244,15],[176,15],[166,23],[74,23],[64,15],[-4,15]]);});
      var x;for(x=8;x<60;x+=12){rivet(x,5);rivet(240-x,5);}
      G.rect(76,4,88,14,K);G.rect(77,5,86,1,SOMBRE.l);
      G.remplir(0,10,62,14,function(x,y){return floor((x+y)/5)%2?JAUNE.b:SOMBRE.o;});G.remplir(179,10,240,14,function(x,y){return floor((x+y)/5)%2?JAUNE.b:SOMBRE.o;});
    });
    G.eclairer(linteau,lum);
    var seuil=couche(function(){G.volume(SOMBRE,function(){G.mPoly([[-4,198],[244,198],[244,210],[-4,210]]);});for(var x=10;x<240;x+=22)rivet(x,202);G.rect(0,198,240,1,CHROME.d);});
    G.eclairer(seuil,lum);

    function glisse(f,dy,y0,y1){G.glisser(f,0,round(dy*z),0,max(0,y0+dy),240,min(205,y1+dy));}
    var J=[],Y_;for(Y_=0;Y_<H;Y_++)J[Y_]=round((joint(Y_/z)+0.5)*z);
    /* l'ouverture : un choc, puis deux à-coups de vérin */
    function ecart(p){if(p<0.3)return 0;if(p<0.37)return 3.5*G.rebond((p-0.3)/0.07);if(p<0.55)return 3.5+34*doux((p-0.4)/0.13);if(p<0.6)return 37.5+sin((p-0.55)/0.05*PI)*-2;return 37.5+112*M.pow(clamp((p-0.6)/0.34,0,1),1.6);}

    return function peindre(p,t){
      var e=ecart(p),dx=round(e*z),sec=p>0.29&&p<0.38?round(sin(p*420)*1.6*z):0,i;
      var verrou=doux((p-0.03)/0.2);
      var q=G.cible().p,S_=porte.p,Xf=min(W-1,M.ceil(240*z)),X,Y;
      for(Y=0;Y<H;Y++){var jy=J[Y],o_=Y*W;for(X=0;X<=Xf;X++){var sx=X+dx,c=0;if(sx<jy&&sx<W)c=S_[o_+sx];else{sx=X-dx;if(sx>=jy&&sx>=0)c=S_[o_+sx];}if(c)q[o_+X]=c;}}
      /* le bord des vantaux : chanfrein, ombre et lueur */
      var y;for(y=0;y<205;y+=1/z){var j=joint(y),g=j-e,d=j+e;
        if(e<0.3){G.rect(j-0.5,y,1.6,1.2,K);G.rect(j+1.1,y,0.8,1.2,CHROME.d);}
        else{G.rect(g-3,y,2,1.2,CHROME.b);G.rect(g-1,y,1.4,1.2,K);G.rect(d,y,1.4,1.2,CHROME.l);G.rect(d+1.4,y,1.6,1.2,SOMBRE.d);}}
      /* la couronne tourne, les broches se rétractent */
      var ang=verrou*PI*1.5+(p<0.03?0:0);
      for(i=0;i<6;i++){var a=i*PI/3+ang,x0=120+cos(a)*26.5,y0=102+sin(a)*26.5,c=x0<120?-e:e;
        G.disque(x0+c,y0,3.4,3.4,K);G.disque(x0+c,y0,2.4,2.4,CHROME.b);G.point(x0+c-1,y0-1,CHROME.l);}
      [[60,-1],[145,-1],[60,1],[145,1]].forEach(function(q){
        var s=q[1],rentre=doux((p-0.16-(q[0]>100?0.03:0))/0.1),lon=36*(1-rentre),px=120+s*(45+e),py=q[0];
        G.rect(px+(s<0?-12:0),py-6,12,12,SOMBRE.o);G.rect(px+(s<0?-11:1),py-5,10,10,SOMBRE.b);G.rect(px+(s<0?-11:1),py-5,10,1,SOMBRE.l);
        if(lon>1){var bx=s<0?px:px-lon;G.rect(bx,py-4,lon,8,CHROME.o);G.rect(bx,py-3,lon,6,CHROME.b);G.rect(bx,py-3,lon,2,CHROME.l);G.rect(bx,py+1.6,lon,1.4,CHROME.d);}
        G.disque(px+s*6,py,2.4,2.4,K);G.disque(px+s*6,py,1.6,1.6,rentre>0.98?LED:LEDR);});
      /* la vapeur qui fuse du joint */
      if(p>0.29&&p<0.72){var u=(p-0.29)/0.43,BR=rgb('#c8e4f4');for(i=0;i<22;i++){var sy=alea(i)*190+6,v=clamp(u*1.5-alea(i+9)*0.4,0,1);if(v<=0||v>=1)continue;var sg=i%2?1:-1;
        G.tache(joint(sy)+sg*(e*0.6+v*26),sy-v*14,4+v*10,3+v*7,BR,0.75*(1-v),4);}}
      var mt=doux((p-0.76)/0.22),sortie=mt*34;
      glisse(linteau,-sortie,-4,24);glisse(seuil,sortie*0.5,197,206);
      /* les voyants du linteau */
      if(mt<1){var etat=p<0.08?0:p<0.3?1:2;for(i=0;i<9;i++){var on=etat===0?i%2===0:etat===1?i<=floor((p-0.08)/0.22*9):true,col=etat===0?LEDR:etat===1?LEDJ:LED,lx=82+i*9.5,ly=11-sortie;
        G.disque(lx,ly,3,3.6,K);if(on){G.tache(lx,ly,7,7,col,0.45,3);G.disque(lx,ly,2.2,2.8,col);G.point(lx-1,ly-2,CYC);}else G.disque(lx,ly,2,2.6,SOMBRE.l);}}
    };
  };

  /* ====================== Statistiques : le rideau de fer de la salle, soulevé à la force des contrepoids ====================== */
  R.portes.stats=function(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,max=M.max,min=M.min,PI=M.PI;
    var rgb=G.rgb,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,W=G.W,H=G.H,z=G.z;
    var FONTE=T('#08060a','#1c1822','#322e3c','#605a70'),ACIER=T('#24222e','#6c6a7c','#9c9aac','#e0deec'),OR=T('#5a3008','#a86c14','#e0a426','#ffdc62'),
        ROUGE=T('#3a060c','#86141c','#c22a2c','#f26050'),BLANCT=T('#6a5448','#c0ac98','#eadcc6','#fff6e4'),BR=T('#3c160e','#6e2e22','#8c4434','#b4644a');
    var K=rgb('#120a0c'),ORC=rgb('#fff0a0');
    function couche(fn){var f=new G.Feuille();G.viser(f);fn();return f;}
    var lum=G.lumiere([0.66,0.56,0.62],[{x:120,y:18,rx:150,ry:150,c:[0.50,0.40,0.22]},{x:120,y:110,rx:90,ry:90,c:[0.18,0.14,0.08]},{x:20,y:60,rx:60,ry:70,c:[0.26,0.14,0.04]},{x:220,y:60,rx:60,ry:70,c:[0.26,0.14,0.04]}]);

    /* les lames du rideau : bombées, rouges en haut et en bas, ardoise au milieu */
    var tole=couche(function(){
      var A=['#181420','#2c2a3a','#42405a','#565474','#6e6c8c','#9c9ab8'].map(rgb),B=['#2c060c','#560e14','#82161c','#a42228','#c23630','#e86a52'].map(rgb);
      G.remplir(0,0,241,206,function(x,y,X,Y){
        var v=((y%9)+9)%9,k=v<1?0:v<2.2?5:v<3.6?4:v<6?3:v<7.6?2:1,pal=(y<45||y>=144)?B:A;
        if(k>0&&k<5&&alea(floor(x*0.9)+floor(y/9)*71)>.93)k--;
        if(k>1&&alea(floor(x/2.5)*13+floor(y*1.4))>.975)k++;
        if(k>1&&bayer(X,Y)<(x<34?(34-x):x>206?(x-206):0)/34)k--;
        return pal[clamp(k,0,5)];});
      [45,144].forEach(function(y){G.rect(0,y-4,240,5,OR.d);G.rect(0,y-3,240,2,OR.b);G.rect(0,y-3,240,0.9,OR.l);});
      /* le blason peint : disque clair, étoile et grand haltère */
      var cx=120,cy=94,i,a;
      G.disque(cx,cy,44,44,K);G.disque(cx,cy,42,42,OR.b);G.disque(cx,cy,37,37,OR.o);G.disque(cx,cy,35,35,ROUGE.b);
      for(i=0;i<16;i++){a=i*PI/8;G.volume({o:ROUGE.d,d:ROUGE.d,b:ROUGE.d,l:ROUGE.d},function(){G.mPoly([[cx,cy],[cx+cos(a-0.1)*34,cy+sin(a-0.1)*34],[cx+cos(a+0.1)*34,cy+sin(a+0.1)*34]]);},true);}
      var pts=[];for(i=0;i<10;i++){a=-PI/2+i*PI/5;var r=i%2?12:28;pts.push([cx+cos(a)*r,cy-4+sin(a)*r]);}
      G.volume(OR,function(){G.mPoly(pts);});
      /* l'haltère en travers */
      G.volume(ACIER,function(){G.mCapsule(cx-52,cy+6,cx+52,cy+6,3.6,3.6);});
      [-1,1].forEach(function(s){[[36,21,4.8],[46,17,4.4],[54,11,3]].forEach(function(q){G.volume(FONTE,function(){G.mCapsule(cx+s*q[0],cy+6-q[1]+q[2],cx+s*q[0],cy+6+q[1]-q[2],q[2],q[2]);});});G.rect(cx+s*58-2,cy+3,5,6,ACIER.b);G.rect(cx+s*58-2,cy+3,5,1.4,ACIER.l);G.rect(cx+s*36-3,cy-8,1.6,16,FONTE.l);});
      for(i=-9;i<=9;i+=2.4)G.ligne(cx+i,cy+3,cx+i-2,cy+9,ACIER.d);
      /* deux couronnes de laurier */
      [-1,1].forEach(function(s){for(i=0;i<7;i++){a=PI/2+s*(0.3+i*0.3);var x=cx+cos(a)*51,y=cy+sin(a)*47;if(abs(y-cy-6)<22)continue;G.volume(OR,function(){G.mCapsule(x,y,x+cos(a+s*0.9)*8,y+sin(a+s*0.9)*8,3,0.6);});G.volume(OR,function(){G.mCapsule(x,y,x+cos(a+s*2.2)*7,y+sin(a+s*2.2)*7,2.6,0.6);});}});
      /* petites étoiles et éclairs */
      [[56,160],[120,160],[184,160]].forEach(function(q,n){var p=[],j;for(j=0;j<10;j++){var b=-PI/2+j*PI/5,r=(j%2?3.4:8)*(n===1?1.3:1);p.push([q[0]+cos(b)*r,q[1]+sin(b)*r]);}G.volume(OR,function(){G.mPoly(p);});});
      [52,188].forEach(function(x){G.volume(OR,function(){G.mPoly([[x+4,56],[x-8,76],[x-1,76],[x-6,92],[x+9,69],[x+1,69],[x+8,56]]);});});
      for(var n=0;n<90;n++){var x=alea(n)*230+5,y=alea(n+90)*170+4;G.ligne(x,y,x+alea(n+3)*4-2,y+1+alea(n+5)*2,n%3?K:ACIER.d);}
      /* la barre du bas : acier, zébrures, poignées */
      G.rect(0,178,240,21,K);G.remplir(0,180,241,194,function(x,y){return floor((x-y)/10)%2?OR.b:FONTE.b;});G.rect(0,180,240,1.4,OR.l);G.rect(0,194,240,4,ACIER.d);G.rect(0,194,240,1,ACIER.l);
      [70,170].forEach(function(x){G.volume(ACIER,function(){G.mCapsule(x-11,184,x-11,190,2,2);G.mCapsule(x+11,184,x+11,190,2,2);G.mCapsule(x-11,190,x+11,190,2.6,2.6);});});
    });
    G.eclairer(tole,lum);
    var sol=couche(function(){G.rect(0,198,240,8,FONTE.b);G.rect(0,198,240,1,FONTE.l);G.rect(0,199,240,1,K);for(var x=14;x<240;x+=24){G.disque(x,202,1.8,1.4,ACIER.d);G.point(x-1,201,ACIER.l);}});
    G.eclairer(sol,lum);
    /* les piliers de briques et leur glissière */
    var piliers=couche(function(){
      [0,218].forEach(function(px){
        G.remplir(px,0,px+22,206,function(x,y){if(x>=px+22)return 0;var r=floor(y/9),u=x+(r%2)*7,du=((u%15)+15)%15,dv=y-r*9;if(dv<1.2||du<1.2)return BR.o;return dv<2.4?BR.l:alea(floor(u/15)*5+r*3)>.5?BR.b:BR.d;});
        var rx=px?px-3:px+18;G.rect(rx,0,7,206,K);G.rect(rx+1,0,5,206,ACIER.d);G.rect(rx+1,0,1.4,206,ACIER.l);
        for(var y=8;y<206;y+=22){G.disque(rx+3.5,y,1.8,1.8,FONTE.o);G.point(rx+3,y-1,ACIER.l);}
      });
    });
    G.eclairer(piliers,lum);
    var coffre=couche(function(){
      G.volume(FONTE,function(){G.mPoly([[-4,-4],[244,-4],[244,22],[236,27],[4,27],[-4,22]]);});
      G.rect(0,20,240,1.4,FONTE.o);G.rect(0,21.4,240,1,FONTE.l);
      for(var x=10;x<240;x+=20){G.disque(x,7,1.8,1.8,FONTE.o);G.point(x-1,6,ACIER.l);}
      G.volume(OR,function(){G.mEllipse(120,13,13,11);});G.disque(120,13,9,7.6,ROUGE.d);
      /* un kettlebell en écusson */
      G.anneau(120,10,4.6,3.6,1.8,function(){return ACIER.l;});G.volume(ACIER,function(){G.mEllipse(120,15,5.4,4.4);},true);
      [44,196].forEach(function(cx){G.volume(FONTE,function(){G.mPoly([[cx-8,4],[cx+8,4],[cx+5,11],[cx-5,11]]);});G.rect(cx-5,11,10,3,ORC);G.tache(cx,20,22,14,ORC,0.4,4);});
    });
    G.eclairer(coffre,lum);G.viser(coffre);[44,196].forEach(function(cx){G.rect(cx-5,11,10,3,ORC);G.tache(cx,18,18,12,ORC,0.3,4);});

    function glisse(f,dx,dy){G.glisser(f,round(dx*z),round(dy*z),0,0,240,205);}
    /* la levée : arraché, temps d'arrêt, épaulé, jeté */
    function levee(p){
      function seg(a,b){return clamp((p-a)/(b-a),0,1);}
      var h=34*G.rebond(seg(0.2,0.34))+58*G.rebond(seg(0.42,0.58))+114*M.pow(seg(0.66,0.86),2);
      return h;
    }
    function disquePoids(x,y,r,c){G.volume(c,function(){G.mEllipse(x,y,r,r*0.5);});G.rect(x-2,y-1,4,2,ACIER.l);}
    function cadenas(p){
      var tremble=p>0.02&&p<0.1?sin(p*300)*1.6:0,ouvert=p>0.1,chute=M.pow(clamp((p-0.14)/0.2,0,1),2),x=120+tremble+chute*14,y=176+chute*48;
      if(chute>=1)return;
      /* le moraillon reste sur le rideau, le cadenas tombe */
      var h=levee(p);G.volume(ACIER,function(){G.mPoly([[113,175-h],[127,175-h],[127,181-h],[113,181-h]]);});
      var lift=ouvert?-4:0;G.anneau(x+(ouvert?3:0),y+1+lift,7,8,3.2,function(a,b){return b<2?(a<0?ACIER.l:ACIER.d):0;});
      G.volume(OR,function(){G.mPoly([[x-11,y+3],[x+11,y+3],[x+11,y+17],[x+7,y+21],[x-7,y+21],[x-11,y+17]]);});
      G.disque(x,y+10,2.6,2.6,K);G.rect(x-1,y+10,2,7,K);G.point(x-8,y+6,ORC);
    }

    return function peindre(p,t){
      var h=levee(p),dh=round(h*z),sortie=doux((p-0.82)/0.17),i;
      var bas=max(0,198-h);
      if(h<178)G.glisser(tole,0,-dh,0,0,240,min(198,bas));
      if(h<0.5)G.glisser(tole,0,0,0,197,240,205);
      /* l'ombre sous le rideau */
      if(h>0.5&&h<200){for(i=0;i<5;i++){var yy=198-h+i*1.4,x;if(yy>204||yy<0)continue;for(x=19;x<221;x++)G.teinte(x,yy,K,0.5-i*0.09);}}
      glisse(sol,0,doux(p/0.3)*10);
      if(p<0.4)cadenas(p);
      /* à la fin, les piliers s'écartent */
      var ecart=sortie*30,de=round(ecart*z),mi=W>>1;
      G.glisser(piliers,-de,0,0,0,240,205,0,mi-1,0,mi-1);G.glisser(piliers,de,0,0,0,240,205,mi,W-1,mi,W-1);
      /* les contrepoids descendent quand le rideau monte */
      if(sortie<1)[10,230].forEach(function(cx){
        var y=44+h*0.62;cx+=cx<120?-ecart:ecart;
        G.ligne(cx,20,cx,y,K,3);for(var j=22;j<y-2;j+=4)G.rect(cx-1,j+(h%4),2,2,ACIER.b);
        disquePoids(cx,y+22,9,ROUGE);disquePoids(cx,y+14,9,T('#0a1c40','#1c3c80','#2c58b4','#6090e8'));disquePoids(cx,y+6,8,OR);G.rect(cx-2,y-2,4,6,ACIER.l);
      });
      glisse(coffre,0,sin(clamp((p-0.6)/0.1,0,1)*PI)*1.5-sortie*32);
      /* poussière à chaque à-coup */
      [[0.2,1],[0.42,0.8],[0.66,1.2],[0.02,0.4]].forEach(function(q,n){var u=(p-q[0])/0.2;if(u<=0||u>=1)return;var C=rgb('#e0b8a0');
        for(i=0;i<12;i++){var x=24+i*17.4+alea(i+n*9)*10;G.tache(x+(x<120?-1:1)*u*9,198-u*16*alea(i+n)-u*3,(4+u*9)*q[1],(2.4+u*5)*q[1],C,0.6*(1-u),4);}});
    };
  };

  /* ====================== Aventure : les grandes portes du fort, barre levée, vantaux qui s'enfoncent ====================== */
  R.portes.adventure=function(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,max=M.max,min=M.min,sqrt=M.sqrt,PI=M.PI;
    var rgb=G.rgb,T=G.T,clamp=G.clamp,mix=G.mix,doux=G.doux,alea=G.alea,bayer=G.bayer,W=G.W,H=G.H,z=G.z;
    var BOIS=T('#1e0e06','#3e2210','#5c361a','#80502a'),PIERRE=T('#261c1a','#564440','#726058','#968478'),FER=T('#0e0a10','#26202a','#3c3440','#665a68'),
        OR=T('#543008','#9c6614','#d29a2c','#fcd464'),CUIR=T('#2a0a08','#5a1810','#8a2a1a','#b4482c'),VERT=T('#0c2814','#1a4c26','#286c34','#489448');
    var K=rgb('#140a06'),ROUGE=rgb('#c02c20'),FLAM=rgb('#ff8c20'),FLAMC=rgb('#ffe060'),FLAMB=rgb('#fff6c8');
    function couche(fn){var f=new G.Feuille();G.viser(f);fn();return f;}
    var lum=G.lumiere([0.62,0.52,0.60],[{x:14,y:74,rx:110,ry:120,c:[0.56,0.32,0.10]},{x:226,y:74,rx:110,ry:120,c:[0.56,0.32,0.10]},{x:120,y:20,rx:130,ry:110,c:[0.26,0.22,0.18]}]);
    function clou(x,y,r){G.disque(x+0.6,y+0.8,r,r,K);G.disque(x,y,r,r,FER.b);G.disque(x-0.5,y-0.5,r*0.55,r*0.55,FER.l);G.point(x-r*0.5,y-r*0.6,rgb('#b0a4b0'));}

    /* les deux vantaux, peints ensemble */
    var bois=couche(function(){
      var P=['#3c200e','#4e2c14','#60381a','#724522','#86562c','#9c6a38'].map(rgb);
      G.remplir(0,0,241,206,function(x,y,X,Y){
        var i=floor(x/15),du=x-i*15;if(du<1.1)return K;
        var k=1.4+alea(i*7)*1.8+sin(du*0.9+sin(y*0.045+i*3)*2.4+y*0.012)*0.7+bayer(X,Y)*0.8;
        if(du<2.4)k+=1.4;if(du>13.4)k-=1.3;
        var ny=50+alea(i+40)*120,ex=du-7.5,ey=(y-ny)*0.55,d=ex*ex+ey*ey;if(d<9)k=d<3?0.2:k-1.2;
        return P[clamp(floor(k),0,5)];});
      /* les ferrures en flèche, depuis les gonds */
      [40,104,170].forEach(function(y){[0,1].forEach(function(c){var s=c?-1:1,x0=c?240:0,i;
        function X_(d){return x0+s*d;}
        G.volume(FER,function(){G.mPoly([[X_(0),y-7],[X_(70),y-4],[X_(78),y-9],[X_(96),y],[X_(78),y+9],[X_(70),y+4],[X_(0),y+7]]);});
        for(i=8;i<=72;i+=16)clou(X_(i),y,2.2);clou(X_(82),y,2.4);});});
      /* clous forgés en rangs */
      [14,68,138,194].forEach(function(y){for(var x=8;x<240;x+=15)clou(x,y,1.9);});
      /* la rose des vents en laiton */
      var cx=120,cy=104,i,a;
      G.disque(cx+1,cy+2,46,46,K);G.disque(cx,cy,45,45,FER.b);G.anneau(cx,cy,42,42,5,function(x,y){return x+y<-16?OR.l:x+y>28?OR.d:OR.b;});
      G.disque(cx,cy,38,38,rgb('#d8bc82'));G.anneau(cx,cy,31,31,1.2,function(){return rgb('#8a6834');});
      G.remplir(cx-38,cy-38,cx+38,cy+38,function(x,y,X,Y){var d=((x-cx)*(x-cx)+(y-cy)*(y-cy))/1444;return d<1&&bayer(X,Y)<d*d*0.8?rgb('#b8945a'):0;});
      for(i=0;i<32;i++){a=i*PI/16;G.ligne(cx+cos(a)*(i%4?35:32),cy+sin(a)*(i%4?35:32),cx+cos(a)*37.5,cy+sin(a)*37.5,rgb('#6a4820'));}
      function branche(a,l,w,c1,c2){var tx=cx+cos(a)*l,ty=cy+sin(a)*l,px=-sin(a)*w,py=cos(a)*w;
        G.volume({o:c1,d:c1,b:c1,l:c1},function(){G.mPoly([[cx,cy],[cx+px+cos(a)*w,cy+py+sin(a)*w],[tx,ty]]);},true);
        G.volume({o:c2,d:c2,b:c2,l:c2},function(){G.mPoly([[cx,cy],[cx-px+cos(a)*w,cy-py+sin(a)*w],[tx,ty]]);},true);
        G.ligne(cx+px+cos(a)*w,cy+py+sin(a)*w,tx,ty,K);G.ligne(cx-px+cos(a)*w,cy-py+sin(a)*w,tx,ty,K);}
      for(i=0;i<4;i++)branche(PI/4+i*PI/2,27,5,VERT.l,VERT.d);
      for(i=0;i<4;i++)branche(-PI/2+i*PI/2,i?41:44,7,i?OR.l:rgb('#f05840'),i?OR.d:rgb('#8c1c14'));
      G.disque(cx,cy,6,6,OR.o);G.disque(cx,cy,4.6,4.6,OR.b);G.disque(cx-1,cy-1,2,2,OR.l);
      for(i=0;i<12;i++){a=i*PI/6;clou(cx+cos(a)*42,cy+sin(a)*42,1.5);}
      /* les heurtoirs */
      [88,152].forEach(function(x){G.volume(OR,function(){G.mEllipse(x,157,6,6);});G.anneau(x,166,8,8,3,function(a,b){return a+b<-2?OR.l:a+b>6?OR.d:OR.b;});G.disque(x,157,2.4,2.4,OR.o);});
      G.rect(0,190,240,9,FER.b);G.rect(0,190,240,1,FER.l);for(var x=8;x<240;x+=15)clou(x,194.5,1.8);
    });
    G.eclairer(bois,lum);

    function bloc(x,y,w,h){G.volume(PIERRE,function(){G.mPoly([[x+1,y],[x+w-2,y],[x+w-1,y+1],[x+w-1,y+h-2],[x+w-2,y+h-1],[x+1,y+h-1],[x,y+h-2],[x,y+1]]);});
      for(var i=0;i<w*h/22;i++)G.point(x+2+alea(x*3+y+i)*(w-5),y+2+alea(x+y*5+i)*(h-5),i%2?PIERRE.d:PIERRE.l);}
    function torche(x){
      G.volume(FER,function(){G.mPoly([[x-5,82],[x+5,82],[x+3,90],[x-3,90]]);});G.volume(BOIS,function(){G.mCapsule(x,88,x,102,2.6,1.8);});G.rect(x-4,94,8,3,FER.b);
    }
    var murs=couche(function(){
      var y,r=0;
      G.rect(0,0,22,206,PIERRE.o);G.rect(218,0,22,206,PIERRE.o);
      for(y=18;y<206;y+=19,r++){[0,218].forEach(function(px){if((r+(px?1:0))%2){bloc(px,y,11,19);bloc(px+11,y,11,19);}else bloc(px,y,22,19);});}
      [11,229].forEach(torche);
      /* lierre */
      for(var i=0;i<46;i++){var g=i%2,x=g?222+alea(i)*16:2+alea(i)*16,yy=150+alea(i+3)*52;G.volume(VERT,function(){G.mEllipse(x,yy,2.8,2.2);});}
    });
    G.eclairer(murs,lum);
    var linteau=couche(function(){
      G.rect(0,0,240,24,PIERRE.o);
      var x;for(x=0;x<240;x+=30)bloc(x,0,30,12);for(x=-14;x<240;x+=28)bloc(max(0,x),12,min(28,240-max(0,x)),12);
      /* la clé de voûte et son écu au casque colonial */
      G.volume(PIERRE,function(){G.mPoly([[102,-2],[138,-2],[132,34],[108,34]]);});
      G.volume(OR,function(){G.mPoly([[109,5],[131,5],[130,21],[120,30],[110,21]]);});G.volume(CUIR,function(){G.mPoly([[112,8],[128,8],[127,20],[120,26],[113,20]]);},true);
      G.volume(T('#5a4220','#a88c54','#d0b478','#ecd8a0'),function(){G.mEllipse(120,16,6,6);});G.rect(112,17,16,6,CUIR.b);G.volume(T('#5a4220','#a88c54','#d0b478','#ecd8a0'),function(){G.mEllipse(120,17,9,2);});G.rect(114,14,12,1.4,CUIR.o);
    });
    G.eclairer(linteau,lum);
    var seuil=couche(function(){for(var x=-6;x<240;x+=36)bloc(max(0,x),198,min(36,240-max(0,x)),12);});
    G.eclairer(seuil,lum);
    /* la barre de chêne, cerclée de fer, avec la corde */
    var barre=couche(function(){
      G.volume(BOIS,function(){G.mPoly([[18,128],[222,128],[224,131],[224,143],[222,146],[18,146],[16,143],[16,131]]);});
      var i;for(i=0;i<34;i++){var x=24+alea(i)*180,y=131+alea(i+9)*12;G.rect(x,y,6+alea(i+2)*16,1,i%2?BOIS.d:BOIS.l);}
      [30,76,164,210].forEach(function(x){G.volume(FER,function(){G.mPoly([[x-4,125],[x+4,125],[x+4,149],[x-4,149]]);});clou(x,129,1.8);clou(x,145,1.8);});
    });
    G.eclairer(barre,lum);

    function glisse(f,dx,dy){G.glisser(f,round(dx*z),round(dy*z),max(0,dx-1),0,min(240,240+dx+1),205);}
    function moitie(f,gauche,dec){var d=round(dec*z),mi=W>>1;
      if(gauche)G.glisser(f,-d,0,0,0,240,205,0,mi-1,0,mi-1);else G.glisser(f,d,0,0,0,240,205,mi,W-1,mi,W-1);}

    /* un vantail qui tourne sur ses gonds en s'éloignant : projection inverse, colonne par colonne */
    var F_=240,CY_=92;
    function vantail(gauche,ang,dec){
      var c=cos(ang),s=sin(ang),dmax=120,scf=F_/(F_+dmax*s),bord=120+(dmax*c-120)*scf,ombre=1-0.62*s;
      /* tout ce qui ne dépend que de la colonne est calculé une fois */
      var X0=max(0,floor((gauche?0:120)*z)),Xf=min(W-1,M.ceil((gauche?120:240)*z)),n=0,CX=[],CS=[],CU=[],CK=[],CB=[],X,Y,i;
      for(X=X0;X<=Xf;X++){
        var x=(X+.5)/z-.5,xx=(gauche?x:239-x)+dec;if(xx<0||xx>bord)continue;
        var den=F_*c-(xx-120)*s;if(den<=0)continue;
        var d=F_*xx/den;if(d<0||d>119.6)continue;
        var u=gauche?d:239-d;
        CX[n]=X;CS[n]=F_/(F_+d*s);CU[n]=min(W-1,max(0,round(u*z)));CK[n]=ombre+(s>0.02?0.3*s*(d/120)*(d/120):0);
        /* l'épaisseur du vantail, éclairée par la salle */
        CB[n]=(s>0.04&&d>119.6-9*s)?(d>119-9*s+1.4?rgb('#c89050'):rgb('#8a5a2c')):0;n++;
      }
      var q=G.cible().p,S_=bois.p;
      for(Y=0;Y<H;Y++){var y=(Y+.5)/z-.5,dy=y-CY_,o_=Y*W;
        for(i=0;i<n;i++){
          var v=CY_+dy/CS[i];if(v<0||v>205)continue;
          var sy=min(H-1,round(v*z)),col=S_[sy*W+CU[i]];if(!col)continue;
          var k=CK[i];
          if(CB[i])col=CB[i];else if(!(k>0.99))col=(255<<24|min(255,(col>>16&255)*k)<<16|min(255,(col>>8&255)*k)<<8|min(255,(col&255)*k))>>>0;
          q[o_+CX[i]]=col;
        }
      }
    }

    return function peindre(p,t){
      var ang=M.pow(clamp((p-0.24)/0.6,0,1),1.5)*PI*0.47,sortie=doux((p-0.74)/0.25),i;
      var sec=p>0.2&&p<0.27?sin(p*300)*0.9:0,ouvre=doux((p-0.24)/0.06);
      vantail(true,ang,sortie*54+sec);vantail(false,ang,sortie*54-sec);
      if(ang<0.02){G.rect(119.2,0,1.6,205,K);if(p>0.18)for(i=0;i<205;i+=1)G.teinte(120,i,rgb('#ffc870'),clamp((p-0.18)/0.1,0,1)*0.8);}
      /* la barre : un coup vers le haut, puis elle file vers la droite dans le mur */
      var lev=doux((p-0.02)/0.1),file=M.pow(clamp((p-0.12)/0.16,0,1),2);
      if(file<1){
        var dy=-9*lev-file*4,dx=file*230;
        if(p<0.24)for(i=0;i<120;i++){G.teinte(60+i,150+dy,K,0.3*(1-lev*0.5));}
        glisse(barre,dx,dy);
      }
      moitie(murs,true,sortie*26);moitie(murs,false,sortie*26);
      /* les flammes des torches */
      if(sortie<1)[11-sortie*26,229+sortie*26].forEach(function(x,n){
        var a=sin(t*13+n*2)+sin(t*7.3+n),H_=17+a*2;
        G.tache(x,74,26,30,FLAM,0.34,4);
        G.volume({o:ROUGE,d:FLAM,b:FLAM,l:FLAM},function(){G.mEllipse(x,77,5,5.4);G.mPoly([[x-5,77],[x+a*1.4,81-H_],[x+5,77]]);},true);
        G.volume({o:FLAMC,d:FLAMC,b:FLAMC,l:FLAMC},function(){G.mEllipse(x,79,2.8,3.4);G.mPoly([[x-2.8,79],[x-a,70],[x+2.8,79]]);},true);
        G.rect(x-1,78,2,3,FLAMB);
      });
      moitie(seuil,true,sortie*130);moitie(seuil,false,sortie*130);
      glisse(linteau,0,-sortie*38+sin(clamp((p-0.22)/0.1,0,1)*PI)*1.2);
      /* poussière et feuilles quand les gonds cèdent */
      var u=(p-0.24)/0.55;
      if(u>0&&u<1){var C=rgb('#d0ac88');
        for(i=0;i<14;i++){var x=14+i*16.5,v=clamp(u*1.4-alea(i)*0.4,0,1);if(v<=0||v>=1)continue;G.tache(x+(x<120?1:-1)*v*6,197-v*9*alea(i+4),4+v*9,2.5+v*5,C,0.6*(1-v),4);}
        for(i=0;i<16;i++){var w=clamp(u*1.3-alea(i+20)*0.3,0,1);if(w<=0||w>=1)continue;var fx=alea(i+50)*200+20+sin(w*11+i)*6,fy=22+w*(120+alea(i)*90);G.rect(fx,fy,3,1.6,i%3?VERT.l:OR.d);G.point(fx+1,fy+1,VERT.d);}}
    };
  };
})();
