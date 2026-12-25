/* SOREAL IDLE — labos en pixel art, socle 2/3 : le pantin (corps, visage) et la ronde (marche, gestes).
 * Le savant tourne vraiment (visage, cheveux, bras placés selon son orientation) et marche en posant ses pieds. Couleurs, cheveux, carrure, parcours et gestes propres viennent du réglage de chaque labo.
 * Fonction autonome, recopiée telle quelle dans le Worker par labos-pixel-v1.js : G = socle (base), L = réglage du labo. */
(function(){
  'use strict';
  function pantin_(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,T=G.T,clamp=G.clamp,mix=G.mix,point=G.point,rect=G.rect,ligne=G.ligne,disque=G.disque,anneau=G.anneau,remplir=G.remplir,teinte=G.teinte,volume=G.volume,mEllipse=G.mEllipse,mCapsule=G.mCapsule,mPoly=G.mPoly;
    var S=L.style,PEAU=S.peau,ROUX=S.cheveux,BLOUSE=S.blouse,CHEMISE=S.chemise,NOEUD=S.noeud,PANTALON=S.pantalon,SOULIER=S.souliers,GANT=S.gants,OR=S.monture,ROUGE=S.stylo,NEZ=S.nez;
    var K=rgb('#2c1622'),BLANC=rgb('#f4f0f6'),NOIR=rgb('#1c0c14'),ORC=emi('#ffd84a');
    /* ====================== le savant ====================== */
    /* orientation th : 0 = face à nous, +PI/2 = vers la droite, PI = de dos. Repère du corps : c = côté (+ = à notre droite de face), h = hauteur depuis le sol, a = vers l'avant */
    /* un petit œil dessiné au pixel : blanc réduit, paupière, pupille à reflet, sourcil qui parle, fine monture ronde. (x,y) entiers ; z = de face (1) à fuyant ; g = côté */
    var IRIS=rgb('#1c6a40'),FOND=rgb('#0e2418'),SOURCIL=rgb('#6a2408');
    function oeil_(P,x,y,z,g){
      var e=P.yeux,etroit=z<0.62,d=etroit?1:2,i;
      /* la monture passe sous l'œil : il reste entier */
      var rv=S.verre[0]*min(1,z*1.2+0.1),rh=S.verre[1];
      anneau(x,y,max(2.4,rv),rh,1,function(ax,ay){return ax<0&&ay<0?OR.l:OR.d;});
      if(e==='clos'){rect(x-d,y,d*2+1,1,K);point(x-d,y+1,K);point(x+d,y+1,K);}
      else if(e==='joie'){rect(x-d+1,y-1,d*2-1,1,K);point(x-d,y,K);point(x+d,y,K);}
      else{
        var grand=e==='grand',mi=e==='mi';
        /* le blanc : cinq sur trois, coins du bas rognés ; plus haut quand il s'étonne */
        if(grand){rect(x-d,y-1,d*2+1,3,BLANC);rect(x-d+1,y-2,d*2-1,1,BLANC);rect(x-d+1,y+2,d*2-1,1,BLANC);}
        else{rect(x-d,y-1,d*2+1,2,BLANC);rect(x-d+1,y+1,d*2-1,1,BLANC);}
        var st=sin(P.th),ix=x+round(clamp(st*0.9+P.regard[0]*1.3,-d+1,d-1)+(g<0?0:-1)),iy=y+round(clamp(P.regard[1],-1,1));
        ix=round(clamp(ix,x-d,x+d-1));
        if(grand){rect(ix,iy-1,2,2,FOND);point(ix,iy,IRIS);point(ix,iy-1,BLANC);}
        else{rect(ix,iy-1,2,3,FOND);point(ix+1,iy+1,IRIS);point(ix,iy+1,IRIS);point(ix,iy-1,BLANC);}
        /* la paupière : un trait qui descend quand il se concentre */
        if(mi){rect(x-d,y-2,d*2+1,2,PEAU.d);rect(x-d,y,d*2+1,1,K);}
        else{rect(x-d+(grand?1:0),y-(grand?3:2),d*2+1-(grand?2:0),1,K);if(!grand){point(x-d-1,y-1,PEAU.o);point(x+d+1,y-1,PEAU.o);}}
      }
      /* sourcils épais, détachés de la monture */
      var sy=y-rh-1.2-P.sourcil*1.4,pente=P.froncer*g*1.5,l=d+0.6;
      P.sourcils.push([x-l,sy+pente,x+l,sy-pente]);
      /* un éclat sur le verre, de temps en temps */
      if(P.reflet>0&&e!=='clos'){var u=round(P.reflet*4)-2;for(i=0;i<2;i++)teinte(x+u+i,y+2-i*2,BLANC,.85);}
    }

    function savant(P,_,t,lag){
      P.sourcils=[];
      var th=P.th,ct=cos(th),st=sin(th),s=P.s,X=P.x,Y=P.y,larg=S.carrure.largeur,haut_=S.carrure.hauteur;
      function px(c,h,a){return [X+(c*larg*ct+a*st)*s,Y-(h*haut_-(a*ct-c*st)*0.22)*s];}
      function prof(c,a){return a*ct-c*st;}
      var bas=P.bas,saut=P.saut,etir=P.etir;
      var hHanche=S.carrure.jambes-bas*0.7+saut,hEpaule=hHanche+20*etir-bas*0.3,hCou=hEpaule+3*etir;
      var penche=P.penche,tete=px(P.tx,hCou+12.8-bas*0.1+P.ty,penche*1.4+P.ta),R=S.carrure.tete*s;
      var fiol=null;

      /* jambes et souliers */
      function jambe(i){var c=i?4.6:-4.6,pied=P.pieds[i],hip=px(c,hHanche,0),fx=pied[0],fy=pied[1]-pied[2]-saut*s;
        volume(PANTALON,function(){mCapsule(hip[0],hip[1],fx,fy-3*s,3.6*s,2.8*s);});
        volume(SOULIER,function(){mEllipse(fx+st*2.4*s,fy-1.6*s+ct*0.6,(4+abs(st)*1.6)*s,(3+max(0,ct)*0.4)*s);});
        ligne(fx+st*2.4*s-(3+abs(st)*1.4),fy+0.4*s,fx+st*2.4*s+(3+abs(st)*1.4),fy+0.4*s,SOULIER.o);
        point(fx+st*2.4*s-2,fy-3*s,SOULIER.l);}
      var devantG=prof(-4.6,0)>prof(4.6,0);jambe(devantG?1:0);jambe(devantG?0:1);

      /* les bras : coude calculé, puis manche, poignet et gant */
      function bras(i,devant){
        var sc=i?1:-1,E=[sc*8.6,hEpaule-1,penche*0.9],m=i?P.md:P.mg,d=prof(E[0],E[2])+prof(m[0],m[2])*0.6;
        if((i===1&&P.devantD?true:d>=-1.5)!==devant)return;
        var e=px(E[0],E[1],E[2]),h=px(m[0],m[1],m[2]),abs_=i?P.cibleD:P.cibleG,poids=i?P.wD:P.wG;
        if(poids>0&&abs_){h=[mix(h[0],abs_[0],poids),mix(h[1],abs_[1],poids)];}
        h=[h[0]+lag[i][0],h[1]+lag[i][1]];
        var L1=9.2*s,dx=h[0]-e[0],dy=h[1]-e[1],dist=sqrt(dx*dx+dy*dy)||0.01;
        if(dist>L1*2.15){h=[e[0]+dx/dist*L1*2.15,e[1]+dy/dist*L1*2.15];dx=h[0]-e[0];dy=h[1]-e[1];dist=L1*2.15;}
        var k=sqrt(max(0,L1*L1-dist*dist/4)),nx=-dy/dist,ny=dx/dist,dehors=sc*(ct>=0?1:-1);
        if(nx*dehors+ny*0.7<0){nx=-nx;ny=-ny;}
        var co=[(e[0]+h[0])/2+nx*k,(e[1]+h[1])/2+ny*k];
        volume(BLOUSE,function(){mCapsule(e[0],e[1],co[0],co[1],3.9*s,3.2*s);mCapsule(co[0],co[1],h[0],h[1],3.2*s,2.8*s);});
        var ux=h[0]-co[0],uy=h[1]-co[1],ul=sqrt(ux*ux+uy*uy)||1;ux/=ul;uy/=ul;
        ligne(h[0]-ux*2-uy*2.4,h[1]-uy*2+ux*2.4,h[0]-ux*2+uy*2.4,h[1]-uy*2-ux*2.4,BLOUSE.o);
        var forme=i?P.fd:P.fg,c=[h[0]+ux*2.6*s,h[1]+uy*2.6*s],dirx=ux,diry=uy;
        if(forme==='tient'){c=[h[0]+ux*1.5,h[1]+uy*1.5];}
        volume(GANT,function(){
          mEllipse(c[0],c[1],3.2*s,3.1*s);
          if(forme==='ouverte'){for(var f=-1;f<=1;f++){var an=M.atan2(diry,dirx)+f*0.55;mCapsule(c[0],c[1],c[0]+cos(an)*5*s,c[1]+sin(an)*5*s,1.4,1.25);}mCapsule(c[0],c[1],c[0]-diry*4.2*sc,c[1]+dirx*4.2*sc,1.4,1.2);}
          else if(forme==='index'){mCapsule(c[0],c[1],c[0]+dirx*6*s,c[1]+diry*6*s,1.5,1.25);}
          else if(forme==='tient'){mEllipse(c[0],c[1]+1,4*s,2.4*s);mCapsule(c[0]-3,c[1],c[0]-4.4,c[1]-3,1.4,1.1);mCapsule(c[0]+3,c[1],c[0]+4.4,c[1]-2.6,1.4,1.1);}
          else{mEllipse(c[0]+dirx*1,c[1]+diry*1,3*s,2.9*s);}
        });
        if(i===1&&P.fiole){
          var fc=[c[0],c[1]-6.6*s];
          fiol=L.fiole(fc[0],fc[1],6*s,P.pf,P.clapot,-0.5,t);
          volume(GANT,function(){mCapsule(c[0]-3.6,c[1]-1,c[0]-4.6,c[1]-4,1.3,1.1);mEllipse(c[0],c[1]+0.6,3.6*s,1.7);});
        }
        if(i===0&&P.piece){point(c[0],c[1]-3,ORC);}
        P.mains=P.mains||[];P.mains[i]=c;
      }
      bras(0,false);bras(1,false);

      /* la blouse */
      var lw=function(w,d){return sqrt(w*w*larg*larg*ct*ct+d*d*st*st)*s;};
      var ep=px(0,hEpaule,penche*0.9),ha=px(0,hHanche,0),bax=px(0,hHanche-S.carrure.blouse,0);
      var we=lw(9.6,7.2),wh=lw(10.2,8),wb=lw(12.2,9.6),vol=lag[2][0];
      var poly=[[ep[0]-we*0.62,ep[1]-3*s],[ep[0]+we*0.62,ep[1]-3*s],[ep[0]+we,ep[1]+1],[ha[0]+wh,ha[1]-4*s],[bax[0]+wb+vol,bax[1]],[bax[0]+vol*0.5,bax[1]+1.4*s],[bax[0]-wb+vol,bax[1]],[ha[0]-wh,ha[1]-4*s],[ep[0]-we,ep[1]+1]];
      volume(BLOUSE,function(){mPoly(poly);});
      var fx=st*6.4*s;
      if(ct>-0.25){
        var k=max(0.25,ct),cx=ep[0]+fx,cy=ep[1]-3*s,bb=ha[0]+fx*0.9;
        volume(CHEMISE,function(){mPoly([[cx-5*k*s,cy+1],[cx+5*k*s,cy+1],[mix(cx,bb,0.6),cy+13*s]]);});
        ligne(cx-5.6*k*s,cy+1,mix(cx,bb,0.6),cy+14*s,BLOUSE.d);ligne(cx+5.6*k*s,cy+1,mix(cx,bb,0.6),cy+14*s,BLOUSE.d);
        ligne(mix(cx,bb,0.6),cy+14*s,bax[0]+fx*0.8+vol*0.5,bax[1],BLOUSE.d);
        [[17,0.8],[21,0.9],[25,1]].forEach(function(q){var bx=mix(cx,bax[0]+fx,q[1]);rect(bx+2*k-1,cy+q[0]*s,2,2,PANTALON.b);});
        var nx=cx+lag[3][0]*0.6,ny=cy+2.8+lag[3][1]*0.6;
        volume(NOEUD,function(){mPoly([[nx-6*k*s,ny-2.6],[nx,ny],[nx-6*k*s,ny+3]]);mPoly([[nx+6*k*s,ny-2.6],[nx,ny],[nx+6*k*s,ny+3]]);mEllipse(nx,ny,1.8,2);});
        if(ct>0.3){var ppx=ep[0]+6.4*ct*s+fx*0.4,ppy=ep[1]+6*s;rect(ppx-2,ppy,5,1,BLOUSE.d);rect(ppx-1,ppy-3,1,3,ROUGE.b);rect(ppx+1,ppy-4,1,4,rgb('#2f8ae0'));}
      }else{
        /* de dos : col, couture, martingale à deux boutons et fente du bas */
        var dos=max(0.35,-ct),cy2=ep[1]-2*s;
        ligne(ep[0]-7*dos*s,cy2+1,ep[0],cy2+5*s,BLOUSE.d);ligne(ep[0]+7*dos*s,cy2+1,ep[0],cy2+5*s,BLOUSE.d);
        ligne(ep[0]-fx*0.2,cy2+5*s,ha[0]-fx*0.2,ha[1]-6*s,BLOUSE.d);
        rect(ha[0]-6*dos*s,ha[1]-6*s,12*dos*s,2.4,BLOUSE.d);point(ha[0]-5*dos*s,ha[1]-6*s,PANTALON.b);point(ha[0]+5*dos*s-1,ha[1]-6*s,PANTALON.b);
        ligne(ha[0]+vol*0.3,ha[1]-1,bax[0]+vol*0.6,bax[1]+1,BLOUSE.o);
        ligne(ep[0]-we*0.55,cy2+6,ha[0]-wh*0.7,ha[1]-8*s,BLOUSE.d);ligne(ep[0]+we*0.55,cy2+6,ha[0]+wh*0.7,ha[1]-8*s,BLOUSE.d);
      }

      /* la tête */
      var hx=tete[0],hy=tete[1],rx=R*1.02,ry=R*0.94;
      var incline=P.roulis;
      /* point de la tête à l'azimut a (0 = nez) et à la hauteur e, gonflé de k */
      function sur(a,e,k){var az=a+th;return {x:hx+sin(az)*cos(e)*rx*k-incline*sin(e)*ry*0.6,y:hy-sin(e)*ry*k+incline*sin(az)*cos(e)*2,z:cos(az)*cos(e)};}
      var TOUFFES=S.touffes;
      var tl=lag[4];
      function touffe(q){var base=sur(q[0],q[1],0.9),bout=sur(q[0],q[1]+0.12,1+q[2]/13),rr=4.6*s*(q[2]/10+0.15);
        mCapsule(base.x,base.y,bout.x+tl[0]*q[2]/9,bout.y+tl[1]*q[2]/9,rr,0.5);}
      volume(ROUX,function(){TOUFFES.forEach(function(q){if(sur(q[0],q[1],1).z<=0.05)touffe(q);});});
      /* oreilles */
      function oreille(sgn){var o=sur(sgn*1.62,-0.08,1.03);if(o.z<-0.35)return;volume(PEAU,function(){mEllipse(o.x,o.y,(2.8+abs(o.z))*s,4*s);});point(o.x,o.y,PEAU.d);point(o.x,o.y+1,PEAU.d);}
      var derriere=[-1,1].filter(function(g){return sur(g*1.62,0,1).z<0;}),devantO=[-1,1].filter(function(g){return sur(g*1.62,0,1).z>=0;});
      derriere.forEach(oreille);
      volume(PEAU,function(){mEllipse(hx,hy,rx,ry);var m=sur(0,-0.62,0.86);mEllipse(hx+(m.x-hx)*0.6,hy+ry*0.34,rx*0.72,ry*0.68);});
      devantO.forEach(oreille);
      /* le visage */
      var bouche=sur(0,-0.62,0.97);
      if(ct>-0.35){
        [-1,1].forEach(function(g){
          var j=sur(g*0.82,-0.34,0.96);if(j.z>0.2){disque(j.x,j.y,2.2*j.z+0.6,1.4,rgb('#f08a74'));}
          var o=sur(g*0.44,0.04,0.98);if(o.z<0.16)return;
          oeil_(P,round(o.x),round(o.y),o.z,g);
        });
        /* pont et branches des lunettes, fines */
        var og=sur(-0.44,0.04,0.98),od=sur(0.44,0.04,0.98),rv=S.verre[0];
        if(og.z>0.16&&od.z>0.16)ligne(og.x+rv*min(1,og.z*1.2)+0.5,og.y-1,od.x-rv*min(1,od.z*1.2)-0.5,od.y-1,OR.d);
        [-1,1].forEach(function(g){var a1=sur(g*0.44,0.04,0.98),a2=sur(g*1.45,0.02,1.02);if(a1.z>0.16&&a2.z>0.05)ligne(a1.x+g*(rv+0.6)*max(0.3,ct),a1.y-1,a2.x,a2.y-2,OR.o);});
        /* bouche */
        if(bouche.z>0.2){
          var b=P.bouche,lk=min(1,bouche.z*1.1),x=bouche.x,y=bouche.y,i,j;
          if(b==='sourire'){for(i=-4;i<=4;i++){point(x+i*lk,y+1.6-i*i*0.13,NOIR);}point(x-4.6*lk,y-1,PEAU.o);point(x+4.6*lk,y-1,PEAU.o);}
          else if(b==='rire'||b==='dents'){var h2=b==='rire'?5:3;for(j=0;j<=h2;j++){var lg=(b==='rire'?5.4:5)*lk*sqrt(max(0,1-pow2(j/(h2+0.4))));for(i=-lg;i<=lg;i++)point(x+i,y-1+j,j===0?NOIR:j===1?BLANC:j>=h2-1&&abs(i)<lg*0.6?rgb('#f0607a'):rgb('#6a1420'));point(x-lg-0.6,y-1+j,NOIR);point(x+lg+0.6,y-1+j,NOIR);}for(i=-2;i<=2;i++)point(x+i*lk,y+h2,NOIR);}
          else if(b==='o'){disque(x,y+1,2.6*lk+0.6,3,NOIR);disque(x,y+1.6,1.6*lk,1.6,rgb('#8a2030'));}
          else if(b==='langue'){for(i=-4;i<=4;i++)point(x+i*lk,y-0.1*i*i+1,NOIR);disque(x+2*lk,y+3,1.8,1.8,rgb('#f0607a'));point(x+2*lk,y+3,rgb('#c03050'));}
          else{ligne(x-3*lk,y+1,x+3*lk,y,NOIR);}
        }
      }
      /* le nez, en volume par-dessus */
      var nez=sur(0,-0.17,1.07);
      if(nez.z>-0.15){volume(NEZ,function(){mEllipse(nez.x+st*1.6,nez.y,2.3*s+abs(st),2*s);});point(nez.x+st*1.6-1,nez.y-1,BLANC);}
      /* la chevelure : calotte calculée sur la sphère de la tête, puis les mèches de devant */
      volume(ROUX,function(){
        var pas_=1/G.z,x,y;for(y=hy-ry-1;y<=hy+ry;y+=pas_)for(x=hx-rx-1;x<=hx+rx+1;x+=pas_){
          var u=(x-hx)/(rx+0.8),v=-(y-hy)/(ry+0.8),q=u*u+v*v;if(q>1)continue;
          var z=sqrt(1-q),lz=u*st+z*ct,lx=u*ct-z*st;
          var frange=S.frange+0.07*sin(lx*11)+0.05*sin(lx*5+2);
          if(v>frange||(lz<-0.12&&v>-0.66-lz*0.08)||(lz<0.34&&v>0.34&&abs(lx)>0.72))mEllipse(x,y,.5*pas_,.5*pas_);}
        TOUFFES.forEach(function(q){if(sur(q[0],q[1],1).z>0.05)touffe(q);});
      });
      /* des mèches dessinées à l'arrière du crâne */
      [[PI,0.62],[2.45,0.28],[-2.45,0.28],[PI,-0.02],[2.8,0.95],[-2.8,0.95],[1.9,0.5],[-1.9,0.5]].forEach(function(q){
        var a=sur(q[0],q[1],1.02),b=sur(q[0]+0.12,q[1]-0.3,1.02);if(a.z<0.35)return;
        ligne(a.x,a.y,b.x,b.y,ROUX.d);ligne(b.x,b.y,b.x+2,b.y-2,ROUX.d);point(a.x-2,a.y,ROUX.l);point(a.x-3,a.y+1,ROUX.l);});
      /* les sourcils passent par-dessus la frange : l'expression reste lisible */
      P.sourcils.forEach(function(q){ligne(q[0],q[1],q[2],q[3],SOURCIL);ligne(q[0]+1,q[1]-1,q[2]-1,q[3]-1,SOURCIL);});
      P.tete=[hx,hy];
      bras(0,true);bras(1,true);
      return fiol;
    }
    function pow2(v){return v*v;}

    return {savant:savant};
  }
  /* la ronde : une suite de postes (gestes) reliés par des trajets ; la durée totale est connue, tout ce qui est périodique la divise en nombres entiers */
  function ronde_(G,L){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,round=M.round,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var clamp=G.clamp,mix=G.mix,doux=G.doux,rebond=G.rebond;
    function pow2(v){return v*v;}
    var VITESSE=L.vitesse||40,FOULEE=L.foulee||11;
    var segments=[],DUREE=0;
    (function(){
      var ici=[L.ronde[0].x,L.ronde[0].y];
      L.ronde.forEach(function(r){
        var g={t0:DUREE};
        if(r.geste){g.type='geste';g.nom=r.geste;g.d=r.d;g.x=r.x;g.y=r.y;g.face=r.face;}
        else{
          g.type='aller';g.pts=[ici.slice()].concat(r.aller);g.cum=[0];
          for(var i=1;i<g.pts.length;i++)g.cum.push(g.cum[i-1]+sqrt(pow2(g.pts[i][0]-g.pts[i-1][0])+pow2((g.pts[i][1]-g.pts[i-1][1])*1.4)));
          g.lg=g.cum[g.cum.length-1];g.pas=max(2,round(g.lg/FOULEE));g.d=g.lg/VITESSE+0.3;ici=r.aller[r.aller.length-1].slice();
        }
        DUREE+=g.d;segments.push(g);
      });
    })();
    function neutre(){return {mg:[-12.5,15,2],md:[15,19,7],fg:'ouverte',fd:'tient',wG:0,wD:0,bas:0,saut:0,etir:1,penche:0,tx:0,ty:0,ta:0,roulis:0,face:null,
      yeux:'ouvert',bouche:'sourire',sourcil:0,froncer:0,regard:[0,0],reflet:0,pf:0.12,clapot:0,fiole:true,piece:false,dface:0};}
    var NUM=['wG','wD','bas','saut','etir','penche','tx','ty','ta','roulis','sourcil','froncer','pf','dface'],VEC=['mg','md','regard'];
    /* clés d'un geste : [instant, réglages, allure] ; allure 'r' = dépassement puis retour (rebond), 'v' = vif */
    function jouer(cles,u){
      var P=neutre(),Q=neutre(),i,k;
      for(i=0;i<cles.length;i++){
        var t1=cles[i][0],cible=neutre();for(k in P)cible[k]=P[k];for(k in cles[i][1])cible[k]=cles[i][1][k];
        if(u>=t1){P=cible;continue;}
        var t0=i?cles[i-1][0]:0,w=(u-t0)/((t1-t0)||1),e=cles[i][2]==='r'?rebond(w):cles[i][2]==='v'?doux(min(1,w*1.6)):doux(w);
        NUM.forEach(function(n){P[n]=mix(P[n],cible[n],e);});
        VEC.forEach(function(n){P[n]=P[n].map(function(v,j){return mix(v,cible[n][j],e);});});
        if(w>0.35)['yeux','bouche','fg','fd','fiole','piece'].forEach(function(n){P[n]=cible[n];});
        break;
      }
      return P;
    }
    function seg(t){t=((t%DUREE)+DUREE)%DUREE;for(var i=segments.length-1;i>=0;i--)if(t>=segments[i].t0)return {g:segments[i],u:t-segments[i].t0,t:t};return {g:segments[0],u:0,t:t};}
    function chemin(g,s){s=clamp(s,0,g.lg);var i=1;while(i<g.cum.length-1&&s>g.cum[i])i++;var u=(s-g.cum[i-1])/((g.cum[i]-g.cum[i-1])||1),a=g.pts[i-1],b=g.pts[i];return [mix(a[0],b[0],u),mix(a[1],b[1],u),b[0]-a[0],(b[1]-a[1])*2.4];}
    function parcouru(g,u){var v=u/g.d;/* démarrage et arrêt doux */var e=0.14;return g.lg*(v<e?v*v/(2*e*(1-e)):v>1-e?1-pow2(1-v)/(2*e*(1-e)):(v-e/2)/(1-e));}
    function cap(t){var q=seg(t),g=q.g;if(g.type==='geste')return g.face;var c=chemin(g,parcouru(g,q.u));return M.atan2(c[2],c[3]);}
    /* orientation lissée : moyenne des caps autour de l'instant, donc les demi-tours se font en quelques images */
    function orientation(t){var sx=0,sy=0,i;for(i=-3;i<=3;i++){var a=cap(t+i*0.045);sx+=sin(a)*(4-abs(i));sy+=cos(a)*(4-abs(i));}return M.atan2(sx,sy);}

    function neutre(){return {mg:[-12.5,15,2],md:[15,19,7],fg:'ouverte',fd:'tient',wG:0,wD:0,bas:0,saut:0,etir:1,penche:0,tx:0,ty:0,ta:0,roulis:0,face:null,
      yeux:'ouvert',bouche:'sourire',sourcil:0,froncer:0,regard:[0,0],reflet:0,pf:0.12,clapot:0,fiole:true,piece:false,dface:0};}
    var NUM=['wG','wD','bas','saut','etir','penche','tx','ty','ta','roulis','sourcil','froncer','pf','dface'],VEC=['mg','md','regard'];
    /* clés d'un geste : [instant, réglages, allure] ; allure 'r' = dépassement puis retour (rebond), 'v' = vif */
    function jouer(cles,u){
      var P=neutre(),Q=neutre(),i,k;
      for(i=0;i<cles.length;i++){
        var t1=cles[i][0],cible=neutre();for(k in P)cible[k]=P[k];for(k in cles[i][1])cible[k]=cles[i][1][k];
        if(u>=t1){P=cible;continue;}
        var t0=i?cles[i-1][0]:0,w=(u-t0)/((t1-t0)||1),e=cles[i][2]==='r'?rebond(w):cles[i][2]==='v'?doux(min(1,w*1.6)):doux(w);
        NUM.forEach(function(n){P[n]=mix(P[n],cible[n],e);});
        VEC.forEach(function(n){P[n]=P[n].map(function(v,j){return mix(v,cible[n][j],e);});});
        if(w>0.35)['yeux','bouche','fg','fd','fiole','piece'].forEach(function(n){P[n]=cible[n];});
        break;
      }
      return P;
    }
    var REPOS={mg:[-12.5,15,2],md:[15,19,7],bas:0,saut:0,etir:1,penche:0,ta:0,tx:0,ty:0,roulis:0,wG:0,wD:0,pf:0.12,sourcil:0,froncer:0,regard:[0,0],yeux:'ouvert',bouche:'sourire',fg:'ouverte',fd:'tient',dface:0,piece:false};
    var GESTES={
      admirer:[[0.25,{}],[0.6,{bas:2.6,md:[12,16,8],ty:-1,sourcil:-0.4}],[1.15,{bas:0,etir:1.06,md:[15,39,8],regard:[0.8,-0.9],ty:1.6,roulis:-0.12,sourcil:1.2,bouche:'o',yeux:'grand'},'r'],[1.9,{md:[16,40,8],roulis:0.14,regard:[0.9,-0.8],bouche:'o',yeux:'grand'}],
        [2.3,{bouche:'dents',yeux:'ouvert',mg:[-15,27,6],fg:'index',sourcil:1}],[2.75,{saut:3,mg:[-16,34,6],bouche:'rire',yeux:'joie',etir:1.08},'v'],[3.05,{saut:0,bas:2,etir:0.95,bouche:'rire',yeux:'joie'},'v'],[3.6,{bas:0,etir:1,yeux:'joie',bouche:'rire'},'r'],[4.4,REPOS]],
      verser:[[0.3,{}],[0.75,{bas:2.2,md:[10,20,4],regard:[0.6,0.6],ty:-1,froncer:0.4}],[1.35,{bas:0,penche:2.6,md:[17,37,10],wD:1,pf:0.5,regard:[1,0.8],yeux:'mi',bouche:'langue',froncer:0.8,mg:[-14,24,2]},'r'],
        [1.9,{md:[17,37,10],wD:1,pf:1.95,regard:[1,1],yeux:'mi',bouche:'langue',froncer:0.8,penche:2.8}],[2.9,{wD:1,pf:2.1,penche:2.8,yeux:'mi',bouche:'langue',froncer:0.8,regard:[1,1]}],
        [3.1,{wD:1,pf:0.5,yeux:'grand',bouche:'o',froncer:-0.6,sourcil:1.6,saut:4,penche:-2.4,ta:-1.5,mg:[-20,36,2],etir:1.1},'v'],[3.45,{saut:0,bas:3,etir:0.92,penche:-2.4,yeux:'grand',bouche:'o',sourcil:1.6,mg:[-20,32,2],wD:0.5},'v'],
        [3.9,{bas:0,etir:1,penche:0,yeux:'joie',bouche:'rire',wD:0,mg:[-10,26,8],fg:'poing',pf:0.12,sourcil:1},'r'],[4.3,{mg:[-10,30,8],fg:'poing',yeux:'joie',bouche:'rire',saut:2},'v'],[4.6,{mg:[-10,22,8],fg:'poing',yeux:'joie',bouche:'rire',bas:1.5},'v'],[5.2,REPOS]],
      piece:[[0.3,{}],[0.7,{mg:[-15,22,9],fg:'poing',piece:true,regard:[-0.6,0.8],ty:-1,bouche:'dents'}],[1.05,{mg:[-15,18,9],fg:'poing',piece:true,bas:2.8,sourcil:-0.3,froncer:0.5,bouche:'plat',regard:[-0.5,0.6]}],
        [1.25,{mg:[-16,34,9],fg:'index',piece:false,bas:0,etir:1.06,regard:[-0.3,-1],sourcil:1.4,bouche:'o',ty:1.5},'v'],[2.0,{mg:[-16,26,9],fg:'ouverte',regard:[-0.2,-1],yeux:'grand',bouche:'o',ty:2,sourcil:1.4}],
        [2.55,{mg:[-17,27,9],fg:'ouverte',regard:[-0.3,-0.7],yeux:'grand',bouche:'o',ty:1}],[2.7,{mg:[-16,20,10],fg:'poing',bas:2.6,etir:0.94,yeux:'clos',bouche:'dents'},'v'],
        [3.2,{mg:[-16,25,10],fg:'poing',bas:0,etir:1,yeux:'ouvert',bouche:'plat',regard:[-0.7,0.4],froncer:0.6,ty:-1}],[3.6,{mg:[-17,30,11],fg:'ouverte',piece:true,yeux:'joie',bouche:'rire',roulis:0.2,sourcil:1.2,etir:1.05},'r'],
        [4.3,{mg:[-17,30,11],fg:'ouverte',piece:true,yeux:'joie',bouche:'rire',roulis:0.2,sourcil:1}],[5,REPOS]],
      saluer:[[0.25,{}],[0.55,{bas:2,mg:[-10,14,5],ty:-1}],[1.0,{bas:0,etir:1.05,mg:[-21,44,4],fg:'ouverte',roulis:-0.2,bouche:'rire',yeux:'joie',tx:-1},'r'],[1.35,{mg:[-15,45,4],roulis:-0.12,bouche:'rire',yeux:'joie'}],[1.7,{mg:[-22,43,4],roulis:-0.2,bouche:'rire',yeux:'joie'}],
        [2.05,{mg:[-15,45,4],roulis:-0.12,bouche:'rire',yeux:'joie'}],[2.4,{mg:[-22,43,4],bouche:'dents',yeux:'ouvert',saut:2.5},'v'],[2.7,{mg:[-18,30,4],bas:1.5,bouche:'dents'},'v'],[3.6,REPOS]],
      roue:[[0.3,{}],[0.8,{mg:[-14,36,10],fg:'ouverte',wG:1,sourcil:0.6,bouche:'dents',etir:1.04}],[1.15,{mg:[-14,44,8],fg:'ouverte',wG:1,bas:1.4,froncer:0.8,bouche:'plat',roulis:0.1}],[1.35,{mg:[-18,20,12],fg:'ouverte',wG:0,bas:2.6,penche:2,etir:0.95},'v'],
        [1.8,{mg:[-13,18,3],dface:-1.95,bouche:'o',yeux:'grand',sourcil:1.4,penche:0},'r'],[2.3,{mg:[-4,29,10],md:[10,25,9],fg:'poing',dface:-2.25,bas:2,bouche:'plat',yeux:'clos',froncer:1,ty:-1}],[3.6,{mg:[-4,29,10],md:[10,25,9],fg:'poing',dface:-2.25,bas:2.6,bouche:'langue',yeux:'clos',froncer:1,ty:-1.5}],
        [3.9,{dface:-2.7,mg:[-12,26,8],md:[14,24,8],fg:'ouverte',yeux:'grand',bouche:'o',sourcil:1.8,bas:0,regard:[-1,-0.8]},'v'],[4.4,{dface:-2.7,yeux:'grand',bouche:'o',sourcil:1.8,regard:[-1,-0.8],bas:4,etir:0.9,mg:[-12,20,8],md:[14,22,8]}],
        [4.75,{dface:-2.45,saut:11,etir:1.14,mg:[-20,46,2],md:[19,44,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[5.15,{dface:-2.45,saut:0,bas:3.4,etir:0.9,mg:[-18,30,4],md:[17,30,6],fg:'poing',yeux:'joie',bouche:'rire'},'v'],
        [5.55,{dface:-2.45,saut:5,bas:0,etir:1.06,mg:[-20,43,2],md:[18,42,4],fg:'poing',yeux:'joie',bouche:'rire'},'v'],[5.95,{dface:-2.45,saut:0,bas:2,mg:[-16,26,3],md:[16,26,6],yeux:'joie',bouche:'rire'},'v'],[6.6,REPOS]],
      chat:[[0.35,{}],[0.9,{penche:3.4,bas:2.4,mg:[-6,24,14],wG:1,fg:'ouverte',md:[16,22,0],regard:[-0.9,0.8],roulis:0.16,bouche:'dents',sourcil:0.8},'r'],
        [1.3,{penche:3.6,wG:1,fg:'ouverte',yeux:'joie',bouche:'sourire',roulis:0.2,bas:2.4}],[2.9,{penche:3.6,wG:1,fg:'ouverte',yeux:'joie',bouche:'rire',roulis:0.12,bas:2.4}],
        [3.4,{penche:0,bas:0,wG:0,mg:[-7,31,9],fg:'index',yeux:'ouvert',bouche:'dents',regard:[0,0],roulis:-0.15,sourcil:1},'r'],[3.9,{mg:[-8,33,9],fg:'index',yeux:'mi',bouche:'dents',roulis:-0.15}],[4.6,REPOS]]
    };

    /* position du savant à l'instant t (pieds, corps, tête, mains) */
    function etat(t){
      var q=seg(t),g=q.g,th=orientation(q.t),P,i,x,y,pieds=[],cycle=0,marche=0;
      if(g.type==='geste'){
        P=jouer(L.gestes[g.nom],q.u);x=g.x;y=g.y;th+=P.dface;
        /* la respiration */
        P.etir+=sin(q.t*PI2*round(DUREE/2.4)/DUREE)*0.018;
      }else{
        P=neutre();
        var s=parcouru(g,q.u),c=chemin(g,s),lp=g.lg/g.pas,k=min(g.pas-1,floor(s/lp)),v=clamp(s/lp-k,0,1);x=c[0];y=c[1];
        marche=clamp(min(q.u,g.d-q.u)/0.25,0,1);cycle=(k+v);
        /* quatre temps par pas : appui, on s'enfonce, on passe, on monte */
        P.saut=(sin(v*PI)*2.6-max(0,1-v*5)*1.2)*marche;P.etir=1+(sin(v*PI*2-PI/2)*0.028)*marche;
        P.penche=1.6*marche;
        var bal=sin((k+v)*PI+(k%2?PI:0))*0+(k%2?-1:1)*cos(v*PI);
        P.mg=[-12,16+abs(bal)*2.5,2+bal*9*marche];P.md=[15,21+abs(bal)*2,8-bal*6*marche];
        P.roulis=(k%2?-1:1)*sin(v*PI)*0.07*marche;
        P.bouche=marche>0.5?'dents':'sourire';
        P.clapot=(k%2?-1:1)*sin(v*PI*2)*0.22*marche;
        for(i=0;i<2;i++){
          var sien=(k%2)===i,d0,d1,haut=0,pos;
          if(sien){d0=max(0,(k-0.5)*lp);d1=min(g.lg,(k+1.5)*lp);if(k===g.pas-1)d1=g.lg;pos=chemin(g,mix(d0,d1,doux(v)));haut=sin(v*PI)*4.6;}
          else pos=chemin(g,clamp((k+0.5)*lp,0,g.lg)*(k===0?0:1));
          pieds[i]=[pos[0],pos[1],haut];
        }
      }
      var s2=L.echelle[0]+clamp((y-L.fond[0])/(L.fond[1]-L.fond[0]),0,1)*(L.echelle[1]-L.echelle[0]),ct=cos(th),stt=sin(th);
      for(i=0;i<2;i++){
        var cote=(i?1:-1)*4.8,pf=pieds[i]||[x,y,0];
        pieds[i]=[pf[0]+cote*ct*s2,pf[1]-cote*stt*0.3,pf[2]];
      }
      /* clignements */
      if(P.yeux==='ouvert'||P.yeux==='grand'){var cl=(q.t*round(DUREE/3.1)/DUREE)%1,dc=cl*DUREE/round(DUREE/3.1);if(dc<0.09)P.yeux='mi';else if(dc<0.17)P.yeux='clos';else if(dc<0.23)P.yeux='mi';}
      P.th=th;P.x=x;P.y=y;P.s=s2;P.pieds=pieds;P.seg=q;P.marche=marche;
      return P;
    }
    /* points utiles hors du corps, pour les retards (cheveux, mains, nœud, blouse) */
    function reperes(P){
      var ct=cos(P.th),st=sin(P.th);
      function px(c,h,a){return [P.x+(c*ct+a*st)*P.s,P.y-(h-(a*ct-c*st)*0.22)*P.s];}
      var hh=L.style.carrure.jambes-P.bas*0.7+P.saut;
      return [px(P.mg[0],P.mg[1]+P.saut*0.5,P.mg[2]),px(P.md[0],P.md[1]+P.saut*0.5,P.md[2]),px(0,hh,0),px(0,hh+23*P.etir,P.penche),px(P.tx,hh+36*P.etir+P.ty,P.penche*1.4+P.ta)];
    }
    function retards(t,P){
      var maint=reperes(P),av=reperes(etat(t-0.09)),tres=reperes(etat(t-0.14)),r=[],i;
      var force=[0.35,0.2,0.7,0.6,0.85],lim=[3,2,2.5,2,3.6];
      for(i=0;i<5;i++){var src=i>=2&&i!==3?tres:av;r.push([clamp((src[i][0]-maint[i][0])*force[i],-lim[i],lim[i]),clamp((src[i][1]-maint[i][1])*force[i],-lim[i],lim[i])]);}
      return r;
    }

    return {etat:etat,retards:retards,parcouru:parcouru,duree:DUREE,segments:segments};
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.pantin=pantin_;R.ronde=ronde_;
})();
