/* SOREAL IDLE — labos en pixel art : les fermetures des NGU d'énergie, NGU de magie, barbe d'énergie et barbe de magie (Norman, 2026-12-25).
 * R.portes[id](G,L) rend peindre(p,t) : p = 0 fermé (la salle est entièrement cachée), p = 1 ouvert (rien).
 * Chaque fonction est autonome (recopiée par toString dans le Worker) : elle ne dépend que de G et L. */
(function(){
  'use strict';
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.portes=R.portes||{};

  /* ====================== NGU d'énergie : la porte blindée qui se fend en éclair ====================== */
  R.portes.energyNgu=function(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.rgb,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer,remplir=G.remplir,disque=G.disque,ligne=G.ligne,tache=G.tache,point=G.point,W=G.W,H=G.H,z=G.z;
    var ACIER=[rgb('#22253a'),rgb('#353a54'),rgb('#484e6c'),rgb('#646c8e'),rgb('#8a94b4'),rgb('#c4cce4')];
    var CUIVRE=[rgb('#3c1808'),rgb('#7a3a14'),rgb('#b06024'),rgb('#dc8c3c'),rgb('#ffc478')];
    var NOIR=rgb('#14121c'),JAUNE=rgb('#e8b818'),JAUNEO=rgb('#a87808');
    function K(c,k,X,Y){k=floor(k*14+bayer(X,Y))/14;var r=min(255,(c&255)*k),g=min(255,(c>>8&255)*k),b=min(255,(c>>16&255)*k);return (255<<24|b<<16|g<<8|r)>>>0;}
    /* la fente : un grand éclair de haut en bas */
    var F=[[-20,6],[62,-16],[78,16],[128,-14],[142,14],[224,-8]];
    function fente(y){var i;for(i=1;i<F.length;i++)if(y<=F[i][0]){var a=F[i-1],b=F[i];return 120+a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return 112;}
    var ECLAIR=[[126,70],[104,108],[118,108],[108,140],[138,96],[123,96],[135,70]];
    function dans(x,y,P){var i,j,c=false;for(i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
    function rivet(du,dv){var d=du*du+dv*dv;if(d>5.2)return -1;return (du+dv<-1)?5:(du+dv>1.2)?0:3;}

    /* la couleur d'un point du battant, en coordonnées du battant (les verrous mobiles exceptés : posés par-dessus) */
    function couleur(cote,lx,y,X,Y,rot,voyant){
        var f=fente(y),bord=abs(lx-f),ex=lx-120,ey=y-104,r=sqrt(ex*ex+ey*ey),lum=1.16-abs(ex)/330-abs(y-70)/420,k,i;
        /* le chant de la fente : reflet puis bande de danger */
        if(bord<1.4)return K(cote<0?ACIER[5]:ACIER[0],lum,X,Y);
        /* les verrous : de gros pênes d'acier à cheval sur la fente */
        for(i=0;i<2;i++){var vy=i?170:38,dv=y-vy;if(abs(dv)<6.5){var fv=fente(vy),g=lx-fv;
          if(cote<0?g>-30&&g<-20:g>5&&g<16){if(abs(dv)>5.4)return NOIR;return K(CUIVRE[dv<-2?3:dv<2?2:1],lum,X,Y);}}}
        /* le médaillon : couronne de cuivre à crans, cœur sombre et éclair */
        if(r<47){
          var a=M.atan2(ey,ex)+rot,cran=((a/PI2*14)%1+1)%1<.55,lo=(-ex-ey)/(r||1);
          if(r>39){if(cran&&r<46)return K(CUIVRE[r>44.6?0:lo>.4?3:lo<-.4?1:2],lum,X,Y);if(r<40.4)return NOIR;}
          else if(r>29){if(r>37.8||r<30.4)return K(CUIVRE[lo>.2?4:0],lum,X,Y);
            var b=((a/PI2*6)%1+1)%1;if(abs(b-.5)<.07&&abs(r-34)<2.4)return K(CUIVRE[r>34?0:4],lum,X,Y);
            return K(CUIVRE[lo>.55?3:lo<-.55?1:2],lum,X,Y);}
          else{
            if(dans(lx,y,ECLAIR))return dans(lx-2,y-2,ECLAIR)?emi(lx+y<226?'#fff48a':'#ffd838'):emi('#fffff0');
            if(dans(lx-1.6,y,ECLAIR)||dans(lx+1.6,y,ECLAIR)||dans(lx,y-1.6,ECLAIR)||dans(lx,y+1.6,ECLAIR))return rgb('#5a3404');
            var halo=1-r/29;if(halo*1.3>bayer(X,Y))return rgb(halo>.45?'#31508c':'#22305c');return rgb('#141830');}
        }
        if(r<50&&ey>-30)return K(ACIER[0],1,X,Y);
        /* voyants */
        var qx=abs(ex)-58,qy=y-30,q=qx*qx+qy*qy;
        if(q<52){if(q>26)return K(ACIER[qx+qy<0?4:0],lum,X,Y);return emi(voyant?(q<5?'#e0ffe0':'#40e860'):(q<5?'#ffd8d0':'#f03830'));}
        if(q<84)return K(ACIER[0],lum,X,Y);
        if(bord<12){var h=((y+lx*cote)%14+14)%14;return K(h<7?(bord<3?JAUNEO:JAUNE):NOIR,lum,X,Y);}
        if(bord<13.6)return NOIR;
        /* le blindage : plaques rivetées, nervures, grille d'aération */
        var bx=ex<0?lx:240-lx,py=((y-14)%46+46)%46;
        if(bx<6)return K(ACIER[bx<2?0:bx<3.4?4:2],lum,X,Y);
        if(bx<22){var cy=((y%30)+30)%30;i=rivet(bx-14,cy-15);if(i>=0)return K(CUIVRE[i>3?4:i+1],lum,X,Y);return K(ACIER[bx>20.4?0:bx<7.4?3:1],lum,X,Y);}
        if(bx<62&&y>146&&y<178){var fy=(y-146)%8;if(bx<26||bx>58||y<149||y>175)return K(ACIER[bx<24||y<147.6?4:1],lum,X,Y);return K(ACIER[fy<3?0:fy<4.4?4:2],lum,X,Y);}
        if(py<1.4)return K(ACIER[0],lum,X,Y);if(py<2.8)return K(ACIER[4],lum,X,Y);
        i=rivet(((bx-30)%26+26)%26-13+0,py-8);if(i>=0)return K(ACIER[i],lum,X,Y);
        k=ACIER[2];var gr=alea(floor(lx*.5)*31+floor(y*2)*7);
        if(gr>.92)k=ACIER[3];else if(gr<.05)k=ACIER[1];
        if(alea(floor(lx*.8)*13+floor(y*.8)*91)>.992)k=CUIVRE[1];
        if(py>38)k=ACIER[1];
        return K(k,lum,X,Y);
    }
    /* chaque battant est peint UNE fois sur sa feuille (au premier dessin) puis glissé d'un nombre entier de pixels ; seuls la couronne (qui tourne), les voyants et les pênes sont recalculés */
    var fixes={},zones=null;
    function fixe(cote){
      var f=fixes[cote];if(f)return f;
      var avant=G.cible();f=fixes[cote]=new G.Feuille();G.viser(f);
      remplir(0,0,240,205,function(x,y,X,Y){var fe=fente(y);if(cote<0?x>=fe:x<fe)return 0;return couleur(cote,x,y,X,Y,0,false);});
      G.viser(avant);return f;
    }
    function zones_(){
      var a=[],v=[],X,Y;
      for(Y=0;Y<H;Y++)for(X=0;X<W;X++){
        var x=(X+.5)/z-.5,y=(Y+.5)/z-.5,ex=x-120,ey=y-104,r=sqrt(ex*ex+ey*ey),qx=abs(ex)-58,qy=y-30;
        if(r<47&&r>29)a.push(Y*W+X);
        else if(qx*qx+qy*qy<52)v.push(Y*W+X);
      }
      return {couronne:a,voyants:v};
    }
    function retoucher(liste,cote,D,rot,voyant){
      var q=G.cible().p,n;
      for(n=0;n<liste.length;n++){
        var i=liste[n],X=i%W,Y=(i-X)/W,x=(X+.5)/z-.5,y=(Y+.5)/z-.5,fe=fente(y),Xd=X+D;
        if(Xd<0||Xd>=W||(cote<0?x>=fe:x<fe))continue;
        var c=couleur(cote,x,y,X,Y,rot,voyant);if(c)q[Y*W+Xd]=c;
      }
    }
    function penes(D,verrou){
      var q=G.cible().p,i,X,Y;
      for(i=0;i<2;i++){
        var vy=i?170:38,fv=fente(vy),g0=-34-verrou*16,g1=-verrou*24;
        for(Y=M.floor((vy-6.5)*z);Y<=M.ceil((vy+6.5)*z)&&Y<H;Y++){
          var y=(Y+.5)/z-.5,dv=y-vy;if(!(abs(dv)<6.5))continue;var fe=fente(y);
          for(X=max(0,M.floor((fv+g0)*z)-1);X<=M.ceil((fv+g1)*z)+1&&X<W;X++){
            var lx=(X+.5)/z-.5,g=lx-fv,Xd=X+D;if(Xd<0||Xd>=W||lx>=fe||!(g>g0&&g<g1)||abs(lx-fe)<1.4)continue;
            q[Y*W+Xd]=(abs(dv)>5.2||g<-32.6-verrou*16)?NOIR:K(ACIER[dv<-3?5:dv<0?4:dv<3?3:1],1.16-abs(lx-120)/330-abs(y-70)/420,X,Y);
          }
        }
      }
    }
    function battant(cote,dec,rot,verrou,voyant){
      var D=Math.round(cote*dec*z);
      if(!zones)zones=zones_();
      G.glisser(fixe(cote),D,0,0,0,240,205);
      retoucher(zones.couronne,cote,D,rot,voyant);
      if(voyant)retoucher(zones.voyants,cote,D,rot,voyant);
      if(cote<0)penes(D,verrou);
    }
    function linteau(h,bas,t,voyant){
      remplir(0,0,240,19,function(x,y,X,Y){var v=y+h;if(v>=18)return 0;
        if(v>16)return NOIR;if(v>13.6)return K(ACIER[4],1,X,Y);
        var tub=v>2&&v<11;if(tub){var j=v-2,c=CUIVRE[j<1.4?1:j<3?4:j<5.5?3:j<7.5?2:0];if((x+12)%48<6)c=ACIER[(x+12)%48<2?4:1];return K(c,1,X,Y);}
        return K(ACIER[1],1,X,Y);});
      remplir(0,188,240,205,function(x,y,X,Y){var v=y-bas;if(v<191)return 0;
        if(v<192.4)return K(ACIER[5],.9,X,Y);if(v<193.8)return NOIR;return K(((x+v)%18+18)%18<9?JAUNE:NOIR,.95,X,Y);});
    }
    function arc(x1,y1,x2,y2,n,g){var i,px=x1,py=y1;for(i=1;i<=n;i++){var u=i/n,a=i<n?(alea(g+i*7)-.5)*15:0,x=x1+(x2-x1)*u,y=y1+(y2-y1)*u+a;
      ligne(px,py,x,y,emi('#4a90f8'),2.4);ligne(px,py,x,y,emi('#e8fbff'),1);px=x;py=y;}}

    return function(p,t){
      var v=clamp(p/.2,0,1),q=clamp((p-.25)/.75,0,1);
      /* départ : un à-coup, un temps d'arrêt, puis la course qui accélère et claque en butée */
      var s=q<.16?doux(q/.16)*.07:q<.27?.07:.07+.93*doux((q-.27)/.73);
      var dec=s*150,jolt=p>.2&&p<.3?sin(p*260)*1.4*(1-abs(p-.25)/.05):0;
      battant(-1,dec-jolt,doux(p/.24)*1.9,doux(v),p>.19);
      battant(1,dec+jolt,doux(p/.24)*1.9,doux(v),p>.19);
      var sortie=doux(clamp((p-.55)/.45,0,1));
      linteau(sortie*20,sortie*16,t,p>.19);
      /* les arcs entre les deux mâchoires */
      if(p>.17&&dec<62){var g=floor(p*55)*17;[[58,0],[136,40],[100,80]].forEach(function(h,i){if(i===2&&(dec<8||alea(g)<.5))return;
        var y1=h[0]+(alea(g+h[1])-.5)*18,y2=y1+(alea(g+h[1]+3)-.5)*26;
        tache(fente(y1)-dec,y1,9,9,emi('#9adcff'),.75,3);tache(fente(y2)+dec,y2,9,9,emi('#9adcff'),.75,3);
        arc(fente(y1)-dec,y1,fente(y2)+dec,y2,7,g+h[1]);});}
      /* la vapeur des verrous */
      if(p>.04&&p<.5){var u=(p-.04)/.46,i;for(i=0;i<12;i++){var c=i%2?1:-1,o=alea(i*5);
        tache(120+c*(14+u*(30+o*80)),188-u*(8+alea(i*9)*34),4+u*11,3+u*8,rgb('#c8d0e8'),.6*(1-u),3);}}
      /* les étincelles quand ça force */
      if(p>.24&&p<.46){var w=(p-.24)/.22,j;for(j=0;j<14;j++){var y0=j%2?40:168,a=alea(j*3)*PI2,d=w*(14+alea(j*11)*30);
        point(fente(y0)+cos(a)*d+(j%3-1)*dec,y0+sin(a)*d*.6+w*w*24,emi(j%3?'#ffe048':'#fffff0'));}}
    };
  };

  /* ====================== NGU de magie : le sceau qui se défait, puis les deux vantaux qui s'ouvrent ====================== */
  R.portes.magicNgu=function(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.rgb,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer,remplir=G.remplir,ligne=G.ligne,tache=G.tache,etoile=G.etoile,melange=G.melange,W=G.W,H=G.H,z=G.z;
    var BOIS=[rgb('#160a24'),rgb('#2a1440'),rgb('#3e2058'),rgb('#542e72'),rgb('#70428e')];
    var FER=[rgb('#0c0a18'),rgb('#201e34'),rgb('#38364e'),rgb('#5c5a78'),rgb('#9894bc')];
    var OR=[rgb('#4a2c08'),rgb('#8a5c10'),rgb('#c89020'),rgb('#f4c844'),rgb('#fff0a0')];
    function K(c,k,X,Y){k=floor(k*14+bayer(X,Y))/14;var r=min(255,(c&255)*k),g=min(255,(c>>8&255)*k),b=min(255,(c>>16&255)*k);return (255<<24|b<<16|g<<8|r)>>>0;}
    function clou(du,dv){var d=du*du+dv*dv;if(d>7.5)return -1;return d>4.6?0:(du+dv<-1)?4:(du+dv>1)?1:2;}

    /* la matière d'un vantail ; u = 0 aux gonds, 120 à la jonction */
    function matiere(u,y,cote){
      var i,d;
      /* l'arc brisé sculpté, centré sur la jonction : moulure dorée, vitrail de nuit au sommet */
      var ax=120-u,arc=y<104?sqrt((ax+8.4)*(ax+8.4)+(y-104)*(y-104))-88.4:ax-80;
      if(y<182&&abs(arc)<4.4&&u<118.4)return arc<-2.8?[OR,4]:arc<0?[OR,3]:arc<2.4?[OR,1]:[BOIS,0];
      if(y>=176&&y<184&&abs(ax-80)<8&&u<118)return y<178?[OR,4]:y<181.5?[OR,2]:[OR,0];
      /* les pentures de fer forgé */
      for(i=0;i<3;i++){var py=[38,120,166][i],dy=y-py,l=i===0?52:78;
        if(u<l){var e=abs(dy),lim=5.5-u/l*2;
          if(u>l-22){var v=u-(l-12),volute=abs(sqrt(v*v+(abs(dy)-7)*(abs(dy)-7))-6);if(volute<1.9)return [FER,dy<0?3:2];}
          if(e<lim){d=clou(((u-10)%22+22)%22-11,dy);if(d>=0&&u>4)return [FER,d];return [FER,dy<-lim+1.6?4:dy>lim-1.6?0:2];}
          if(e<lim+1.4)return [BOIS,0];}
        if(u>=l&&u<l+8&&abs(dy)<(l+8-u)*.7)return [FER,dy<0?3:1];}
      if(u<6)return [FER,u<1.6?0:u<3?4:1];
      if(u>115){d=clou(u-117.5,(y%22)-11);if(d>=0)return [OR,d];return [FER,u>118.6?0:u<116.4?3:2];}
      if(y<9||y>186){d=clou((u%20)-10,y<9?y-4.5:y-195);if(d>=0)return [OR,d];if(y>7.4&&y<9)return [FER,4];if(y>186&&y<187.8)return [FER,4];return [FER,y>199?0:1];}
      /* les planches et leur veinage */
      var pl=floor(u/19),du=u-pl*19,ton=alea(pl*7+cote*3)>.5?2:3;
      if(du<1.3)return [BOIS,0];if(du<2.6)return [BOIS,4];if(du>17.4)return [BOIS,1];
      var veine=sin(du*1.1+sin(y*.045+pl*2)*3+pl*5);
      var nx=du-9,ny=y-(40+alea(pl*11+cote)*130),n=nx*nx+ny*ny*.35;
      if(n<20)return [BOIS,n<5?0:n<10?ton:1];
      if(veine>.86)return [BOIS,ton-1];if(veine<-.9)return [BOIS,ton+1];
      return [BOIS,ton];
    }
    /* la matière d'un vantail est peinte UNE fois (au premier dessin), à la position fermée : couleur, reflet du bord libre et lumière fixe de chaque pixel ; le battant qui pivote ne fait que la relire */
    var textures={},TRAME=[],VX=new Int32Array(W),VS=new Int32Array(W),VT=new Int32Array(W),VH=new Float64Array(W),VB=new Float64Array(W),VO=new Float64Array(W),VR=new Float64Array(W);(function(){var i;for(i=0;i<16;i++)TRAME[i]=bayer(i&3,i>>2);})();
    function texture(cote){
      var t=textures[cote];if(t)return t;
      t=textures[cote]={c0:new Uint32Array(W*H),c1:new Uint32Array(W*H),k:new Float64Array(W*H),h:new Float64Array(W*H)};
      var X,Y;
      for(Y=0;Y<H;Y++){var y=(Y+.5)/z-.5,ly=(y+1)/206*205-.5;
        for(X=0;X<W;X++){var x=(X+.5)/z-.5,v=cote<0?x:239-x;if(v<-2||v>122)continue;
          var u=clamp(v,0,120),m=matiere(u,ly,cote),i=Y*W+X;
          t.c0[i]=m[0][m[1]];t.c1[i]=m[0][min(4,m[1]+1)];t.k[i]=1.14-abs(120-u)/520-abs(ly-90)/460;
          /* hors de l'arc, le bois reste en retrait */
          t.h[i]=(m[0]===BOIS&&ly<184&&(ly<104?(128.4-u)*(128.4-u)+(ly-104)*(ly-104)>7815:u<40))?.64:1;
        }
      }
      return t;
    }
    function vantail(cote,a){
      var ca=max(0,cos(a)),sa=sin(a),recul=7*sa*sa*sa*sa,w=120*ca,ep=6*sa,tex=texture(cote),q=G.cible().p,X,Y,n=0,i;
      /* ce qui ne dépend que de la colonne ; l'image se remplit ensuite ligne par ligne (bien plus rapide) */
      for(X=0;X<W;X++){
        var x=(X+.5)/z-.5,v=(cote<0?x:239-x)+recul;
        if(v<0||v>w+ep)continue;
        var h=min(1,w>0?v/w:1),u=v/w*120,tranche=v>w;
        VX[n]=X;VH[n]=h*sa*24-1;VB[n]=205-h*sa*28;
        /* le bois pivote dans l'ombre et la lumière de la salle lèche le bord libre */
        VO[n]=1-sa*.55*(1-h*h*.7);
        VT[n]=tranche?(v>w+ep-1.4?4:1):-1;
        VS[n]=tranche?0:clamp(Math.round(((cote<0?u:239-u)+.5)*z-.5),0,W-1);VR[n]=(!tranche&&sa>.02&&u>100)?(u-100)/20*sa*.7:0;n++;
      }
      for(Y=0;Y<H;Y++){
        var y=(Y+.5)/z-.5,o_=Y*W;
        for(i=0;i<n;i++){
          var haut=VH[i],bas=VB[i];if(y<haut||y>bas)continue;
          X=VX[i];
          if(VT[i]>=0){q[o_+X]=K(BOIS[VT[i]],1,X,Y);continue;}
          var ly=(y-haut)/(bas-haut)*205-.5,Y2=((ly+.5)/205*206-1+.5)*z|0,t=(Y2<0?0:Y2>H-1?H-1:Y2)*W+VS[i],k=tex.k[t];
          k*=VO[i];k*=tex.h[t];
          var trame=TRAME[(X&3)+(Y&3)*4],col=tex.c0[t],reflet=VR[i];if(reflet&&reflet>trame){col=tex.c1[t];k+=.45;}
          k=((k*14+trame)|0)/14;
          var rr=(col&255)*k,gg=(col>>8&255)*k,bb=(col>>16&255)*k;
          q[o_+X]=(255<<24|(bb<255?bb:255)<<16|(gg<255?gg:255)<<8|(rr<255?rr:255))>>>0;
        }
      }
    }
    /* le sceau : deux cercles, une étoile à six branches, un croissant */
    var CX=120,CY=100;
    function arcs(r,n,plein,rot,ecart,a,col,ep,X0){
      var i,j;for(i=0;i<n;i++){var dir=rot+i/n*PI2,mil=dir+plein*PI/n,dx=cos(mil)*ecart,dy=sin(mil)*ecart+ecart*ecart*.004*(alea(i+X0)-.3),m=M.ceil(r*PI2*plein/n);
        var px=0,py=0;for(j=0;j<=m;j++){var an=dir+j/m*plein*PI2/n,x=CX+dx+cos(an)*r,y=CY+dy+sin(an)*r;if(j&&a>alea(i*13+j*(ecart>0?1:0)+X0)*.9)ligne(px,py,x,y,col,ep);px=x;py=y;}}
    }
    function sceau(p){
      var charge=doux(p/.18),casse=clamp((p-.19)/.24,0,1),a=1-casse;if(a<=0)return;
      var e=casse*casse*120,rot=charge*charge*1.7+casse*1.6;
      var vif=charge>.55,c1=emi(vif?'#f0dcff':'#c890ff'),c2=emi(vif?'#fff6c0':'#f4c844'),ombre=rgb('#10041c');
      if(!casse){
        tache(CX,CY,56,56,rgb('#0e0420'),.86,5);tache(CX,CY,50+charge*14,50+charge*14,emi('#b46cff'),.2+.5*charge,4);
      }else tache(CX,CY,40*a,40*a,emi('#f0d0ff'),.9*a,4);
      arcs(46,6,casse?.8:.93,rot,e*1.1,a,c1,2.6,1);
      arcs(39,12,casse?.55:.72,-rot*1.4,e*.8,a,c2,1.5,7);
      var i,k;for(i=0;i<12;i++){var g=rot+i/12*PI2+.26,x=CX+cos(g)*(42.5+e),y=CY+sin(g)*(42.5+e);if(a>alea(i)*.7)etoile(x,y,i%3?1:2,emi('#c890ff'));}
      /* les deux triangles de l'étoile se séparent */
      for(k=0;k<2;k++)for(i=0;i<3;i++){var b=-rot*.5+k*PI/3+i*PI2/3-PI/2,c=b+PI2/3,m=b+PI/3,ox=cos(m)*e*.9,oy=sin(m)*e*.9;
        if(a>alea(k*3+i)*.6)ligne(CX+cos(b)*37+ox,CY+sin(b)*37+oy,CX+cos(c)*37+ox,CY+sin(c)*37+oy,k?c2:c1,1.6);}
      /* le croissant au centre, qui monte et s'éteint */
      var cy=CY-casse*casse*44,rl=15*(1-casse*casse);
      if(rl>1){remplir(CX-rl-1,cy-rl-1,CX+rl+1,cy+rl+1,function(x,y){var dx=x-CX,dy=y-cy,d=dx*dx+dy*dy,ex=dx-rl*.45,ey=dy+rl*.3,f=ex*ex+ey*ey;
        if(d>rl*rl||f<rl*rl*.72)return 0;if(d>(rl-1.6)*(rl-1.6))return emi('#c89020');return emi(dx+dy<-rl*.5?'#fffbd8':'#f8dc70');});
        etoile(CX+rl*.45,cy-rl*.25,2,c2);}
      /* les éclats du verrou rompu */
      if(casse>0)for(i=0;i<38;i++){var an=alea(i*3)*PI2,d=30+casse*(30+alea(i*7)*90);
        if(a>alea(i*5)*.8)etoile(CX+cos(an)*d,CY+sin(an)*d+casse*casse*26*alea(i),i%5?0:2,emi(i%2?'#c890ff':'#fff6c0'));}
    }
    return function(p){
      var q=clamp((p-.33)/.67,0,1);
      /* l'élan lent d'un bois très lourd, puis un léger rebond sur les butées */
      var s=q<.86?doux(q/.86)*.985:.985+.015*doux((q-.86)/.14);
      var a=s*PI/2+(q>.86&&q<1?-sin((q-.86)/.14*PI)*.06:0);
      vantail(-1,a);vantail(1,a);
      /* la lumière violette qui filtre par l'entrebâillement */
      if(q>0&&q<.7){var g=120-120*cos(a),f=1-q/.7,i;tache(120,104,g*.5+7,108,emi('#e0b8ff'),.5*f,4);
        for(i=0;i<16;i++){var u=(alea(i*9)+p*1.7)%1;if(u<f)etoile(120+(alea(i)-.5)*(g*1.7+12),196-u*180,i%4?0:1,emi('#d8b0ff'));}}
      sceau(p);
    };
  };

  /* ====================== barbe d'énergie : le grand store rayé du barbier ====================== */
  R.portes.energyBeard=function(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.rgb,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer,remplir=G.remplir,ligne=G.ligne,tache=G.tache,W=G.W,H=G.H,z=G.z;
    var LAITON=[rgb('#3a2206'),rgb('#7a5210'),rgb('#b4861e'),rgb('#e4bc40'),rgb('#fff0a0')];
    var CREME=rgb('#e8dcb8'),ROUGE=rgb('#b03430'),VERT=rgb('#1e7a58'),FONCE=rgb('#0c241c'),FIL=rgb('#f0d890');
    function K(c,k,X,Y){k=floor(k*15+bayer(X,Y))/15;var r=min(255,(c&255)*k),g=min(255,(c>>8&255)*k),b=min(255,(c>>16&255)*k);return (255<<24|b<<16|g<<8|r)>>>0;}
    function dans(x,y,P){var i,j,c=false;for(i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
    function seg(x,y,x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,u=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy),0,1),ex=x-x1-dx*u,ey=y-y1-dy*u;return sqrt(ex*ex+ey*ey);}
    var ECLAIR=[[124,48],[109,71],[119,71],[113,88],[133,62],[122,62],[130,48]];
    /* la moustache en guidon : une suite de disques le long de chaque aile */
    var POILS=[];(function(){var i;for(i=0;i<=26;i++){var u=i/26;var x=2+u*31,y=3+sin(u*PI*.9)*9-max(0,u-.62)*30,r=8.2*(1-u)+1.3;POILS.push([x,y,r]);}})();
    function moustache(x,y){var ax=abs(x-120),i,best=-99,dy=0;if(ax>40)return null;for(i=0;i<POILS.length;i++){var p=POILS[i],ex=ax-p[0],ey=y-118-p[1],m=p[2]-sqrt(ex*ex+ey*ey);if(m>best){best=m;dy=ey/p[2];}}return [best,dy,ax];}
    /* le médaillon peint sur la toile : ciseaux ouverts, éclair et moustache */
    function embleme(x,y){
      var ex=x-120,ey=y-102,r=sqrt(ex*ex+ey*ey),lo=(-ex-ey)/(r||1);
      var m=moustache(x,y);
      if(m&&m[0]>0){if(m[0]<1.3)return [rgb('#5a3404'),1];var meche=sin(m[2]*.9-m[1]*4)>.55;return [rgb(m[1]<-.35?'#fff48a':m[1]>.35?'#c8900c':meche?'#c8900c':'#f4d030'),1];}
      if(m&&m[0]>-1.6)return [FONCE,1];
      if(r>52)return null;
      if(r>50.6)return [LAITON[0],1];
      if(r>44){var a=M.atan2(ey,ex),pt=((a/PI2*24)%1+1)%1;if(abs(pt-.5)<.17&&abs(r-47.2)<1.8)return [emi(lo>0?'#fffbe0':'#ffe890'),0];return [LAITON[lo>.5?3:lo<-.5?1:2],1];}
      if(r>42)return [LAITON[lo>0?0:4],1];
      if(dans(x,y,ECLAIR))return [emi(dans(x-2,y-2,ECLAIR)?'#ffe048':'#fffef0'),0];
      if(dans(x-1.5,y,ECLAIR)||dans(x+1.5,y,ECLAIR)||dans(x,y-1.5,ECLAIR)||dans(x,y+1.5,ECLAIR))return [FONCE,1];
      /* les ciseaux */
      var s,i;for(i=-1;i<=1;i+=2){var lx=120+i*(x-120);
        s=seg(lx,y,120,88,98,70);if(s<2.9*clamp(sqrt((lx-98)*(lx-98)+(y-70)*(y-70))/16,.3,1))return [rgb(y<79+(lx-98)*.82?'#f4fcff':'#94a4b4'),1];
        s=sqrt((lx-137)*(lx-137)+(y-98)*(y-98));if(s<9&&s>4.6)return [rgb(s>7.8?'#5a6272':lx+y<235?'#eef4fc':'#a8b4c4'),1];
        if(seg(lx,y,120,88,131,94)<2.4)return [rgb('#a8b4c4'),1];}
      if(ex*ex+(y-88)*(y-88)<7)return [LAITON[x+y<207?4:1],1];
      return [VERT,r>36?.62:(lo>.3?1.06:.96)-r/130];
    }
    /* la toile est peinte UNE fois (au premier dessin) dans ses propres coordonnées : couleur et lumière du tissu ; la lumière de la pièce, elle, reste liée à l'écran.
     * sorte : 0 rien, 1 couleur telle quelle, 2 tissu (lumière propre), 3 tissu éclairé par la pièce */
    var TOILE=null;
    function peindreToile(){
      var y0=-M.ceil(14*z),n=M.ceil(228*z)-y0+1,C=new Uint32Array(W*n),F=new Float64Array(W*n),S=new Uint8Array(W*n),X,R_;
      for(R_=0;R_<n;R_++){var ly=(R_+y0+.5)/z-.5;
        for(X=0;X<W;X++){
          var x=(X+.5)/z-.5,i=R_*W+X,f=ly-226,feston=abs(sin((x+4)/24*PI))*9,c=0,m=0,s=0;
          /* la barre de laiton, puis le lambrequin festonné et ses franges */
          if(!(f>-12+feston)){
            var plis=.93+.11*sin((x%24)/24*PI)+(x%24<1.4?-.2:0);
            if(f>-16+feston){c=LAITON[f>-13.4+feston?0:(x%3<1.6?3:1)];m=plis;s=3;}
            else{
              var bande=floor(x/24)%10,col=bande%2?CREME:(floor(bande/2)%2?VERT:ROUGE);
              if(f>-34){s=3;m=plis;
                if(f<-32)c=LAITON[0];else if(f<-28.5)c=LAITON[f<-30.5?4:2];else if(f<-27)c=LAITON[0];
                else if(f>-18+feston)c=FIL;else{c=col;m=plis*(f<-25?.62:1.05);}
              }else{
                var e=embleme(x,ly);
                if(e){if(!e[1]){c=e[0];s=1;}else{c=e[0];m=e[1]*(.9+plis*.12);s=2;}}
                else{
                  c=col;s=3;m=plis;
                  if(sqrt((x-120)*(x-120)+(ly-102)*(ly-102))<56)m*=.66;
                  /* la trame du tissu, les coutures */
                  var bx=x%24;if((bx>2.4&&bx<3.6||bx>20.4&&bx<21.6)&&((ly%5)+5)%5<3)m*=1.22;
                  else{
                    if((floor(x)+floor(ly)*2)%5===0)m*=.93;
                    if(alea(floor(x*.6)*7+floor(ly*.6)*131)>.985)m*=.86;
                    m*=1-max(0,sin(ly*.075+x*.011)-.82)*.55;
                  }
                }
              }
            }
          }
          C[i]=c;F[i]=m;S[i]=s;
        }
      }
      return {y0:y0,n:n,C:C,F:F,S:S};
    }
    function toile(bas,glisse,vague){
      var dy=bas-226,T=TOILE||(TOILE=peindreToile()),q=G.cible().p,X,Y;
      for(X=0;X<W;X++){
        var x=(X+.5)/z-.5,ond=sin(x*.052+vague)*vague*.35,saut=Math.round((-dy-glisse-ond)*z)-T.y0,piece=1.12-abs(x-120)/560;
        for(Y=0;Y<H;Y++){
          var r=Y+saut;if(r<0||r>=T.n)continue;
          var i=r*W+X,s=T.S[i];if(!s)continue;
          q[Y*W+X]=s===1?T.C[i]:K(T.C[i],s===2?T.F[i]:T.F[i]*(piece-abs((Y+.5)/z-.5-90)/520),X,Y);
        }
      }
    }
    function rouleau(cy,r,tour){
      /* l'ombre sous le rouleau */
      tache(120,cy+r,150,9,rgb('#04100c'),.6,3);
      remplir(0,cy-r-2,240,cy+r+2,function(x,y,X,Y){
        var v=(y-cy)/r;if(abs(v)>1)return 0;
        if(x<9||x>231){var d=x<9?x:240-x;return K(LAITON[v<-.72?3:v<-.45?4:v<0?3:v<.55?2:v<.85?1:0],d<1.5||d>7.5?.6:1,X,Y);}
        var an=M.asin(v)+tour,l=.55+.6*cos(M.asin(v)+.55),bande=floor(x/24)%10,col=bande%2?CREME:(floor(bande/2)%2?VERT:ROUGE);
        if(abs(v)>.94)return K(FONCE,1,X,Y);
        if(((an*r/9)%1+1)%1<.14)l*=.72;
        return K(col,l*(x<12||x>228?.6:1),X,Y);
      });
    }
    function cordon(y,balance){
      var x=214+balance;ligne(214,0,x,y,rgb('#4a2c08'),2.6);ligne(214,0,x,y,FIL,1);
      remplir(x-8,y-2,x+8,y+22,function(px,py){var d=px-x,v=py-y;
        if(v<7){var r=d*d+(v-3.5)*(v-3.5);return r<17?LAITON[r>11?0:d+v<2?4:2]:0;}
        var l=3+(v-7)*.34;if(abs(d)>l||v>20)return 0;return v<9?LAITON[3]:(floor(d+20)%2?rgb('#d04844'):rgb('#8a2020'));});
    }
    return function(p){
      var tire=p<.16?sin(p/.16*PI):0,q=clamp((p-.13)/.87,0,1);
      /* on tire, le ressort lâche : ça file puis ça cale en haut avec deux soubresauts */
      var s=q<.8?doux(q/.8*.96):.998+.002*doux((q-.8)/.2);
      var rebond=q>.66&&q<.96?sin((q-.66)/.3*PI*4)*(1-(q-.66)/.3)*7:0;
      var bas=226+tire*6-s*206+rebond,sortie=doux(clamp((q-.78)/.22,0,1));
      var haut=bas-sortie*48,r=9+11*doux(clamp(q/.75,0,1)),cy=10-sortie*56;
      toile(haut,0,p>0&&p<1?sin(p*30)*3*(1-p):0);
      rouleau(cy,r,s*26);
      var cy2=150+tire*16-s*170-sortie*46;
      cordon(cy2,p>0?sin(p*24)*5*(1-p):0);
    };
  };

  /* ====================== barbe de magie : le paravent de l'apothicaire, qui se replie en accordéon ====================== */
  R.portes.magicBeard=function(G){
    var M=Math,sin=M.sin,cos=M.cos,abs=M.abs,floor=M.floor,sqrt=M.sqrt,max=M.max,min=M.min,PI=M.PI,PI2=PI*2;
    var rgb=G.rgb,emi=G.emi,clamp=G.clamp,doux=G.doux,alea=G.alea,bayer=G.bayer,remplir=G.remplir,tache=G.tache,etoile=G.etoile,ligne=G.ligne,W=G.W,H=G.H,z=G.z;
    var BOIS=[rgb('#1c0810'),rgb('#3c1620'),rgb('#5c2630'),rgb('#7c3a3c'),rgb('#a45a4c')];
    var OR=[rgb('#4a2808'),rgb('#8a5410'),rgb('#c88a24'),rgb('#f4bc48'),rgb('#ffeca0')];
    var SOIE=[rgb('#240a3c'),rgb('#3a1258'),rgb('#54207a'),rgb('#74329c')];
    var BLEU=[rgb('#08303c'),rgb('#10586a'),rgb('#1c8a96'),rgb('#48c0c0')];
    function K(c,k,X,Y){k=floor(k*15+bayer(X,Y))/15;var r=min(255,(c&255)*k),g=min(255,(c>>8&255)*k),b=min(255,(c>>16&255)*k);return (255<<24|b<<16|g<<8|r)>>>0;}
    function seg(x,y,x1,y1,x2,y2){var dx=x2-x1,dy=y2-y1,u=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy),0,1),ex=x-x1-dx*u,ey=y-y1-dy*u;return sqrt(ex*ex+ey*ey);}
    /* le médaillon à cheval sur les deux feuilles du milieu : un flacon de potion et deux boucles de barbe */
    function embleme(x,y){
      var ex=x-120,ey=y-94,r=sqrt(ex*ex+ey*ey),lo=(-ex-ey)/(r||1),a=M.atan2(ey,ex);
      var lim=37+(abs(sin(a*6))<.45?3:0);
      if(r>lim)return 0;
      if(r>lim-1.6)return OR[0];
      if(r>31)return OR[lo>.5?3:lo<-.5?1:2];
      if(r>29.4)return OR[lo>0?0:4];
      var ax=abs(ex),i;
      /* deux rameaux de l'herboriste sous le flacon */
      if(y>96&&ax<23&&abs(sqrt(ex*ex/1.47+(y-94)*(y-94))-19)<1)return OR[2];
      for(i=0;i<5;i++){var g=1.4-i*.33,bx=cos(g)*23,by=94+sin(g)*19,an=g-1.57+(i%2?.8:-.8),
        dx=ax-bx,dy=y-by,l=dx*cos(an)+dy*sin(an),h=dy*cos(an)-dx*sin(an),f2=(l-2)*(l-2)/30+h*h/8;
        if(f2<1)return rgb(h<-.3?'#a0f0b0':f2>.55?'#1c6a50':'#40b470');}
      if(ex*ex+(y-113)*(y-113)<10)return rgb(ex+y<112?'#ffe0ff':'#dc54e4');
      var fx=ex,fy=y-96,f=sqrt(fx*fx+fy*fy);
      if(f<14){if(f>12.2)return rgb('#e8f4ff');if(y>94+sin(x*.45)*1.3){if((fx+5)*(fx+5)+(y-101)*(y-101)<7)return emi('#ffe0ff');return emi(f>9?'#a838c8':fx<-2?'#ff8cf0':'#dc54e4');}
        return (fx+fy<-9&&fx+fy>-13)?emi('#ffffff'):rgb('#5a4888');}
      if(ax<5&&y>74&&y<84)return rgb(ex<-2?'#e8f4ff':'#8c9cc8');
      if(ax<7&&y>72&&y<75.4)return rgb('#e8f4ff');
      if(ax<4.4&&y>66&&y<72)return rgb(ex<-1?'#e49454':y<68?'#c87438':'#8a4420');
      if((ex+17)*(ex+17)+(y-84)*(y-84)<3||(ex-18)*(ex-18)+(y-80)*(y-80)<5||(ex-12)*(ex-12)+(y-70)*(y-70)<2)return emi('#fff0b0');
      return SOIE[max(0,min(3,floor(2.8-r/14+bayer(floor(x*1.5),floor(y*1.5))*.8)))];
    }
    /* une feuille du paravent : u de 0 à 40, v de 0 à 204 */
    function matiere(u,v,n){
      var cx=u-20,ax=abs(cx),d;
      if(u<1.2||u>38.8)return BOIS[0];
      if(u<3.2)return BOIS[4];if(u<5.4)return BOIS[2];if(u>36)return BOIS[1];
      if(v<5||v>197)return BOIS[v<1.4||v>201?0:v<3?4:2];
      /* les charnières de laiton */
      if((u<8||u>32)&&(abs(v-44)<6||abs(v-160)<6)){var c=v<100?44:160;if((v-c)*(v-c)<2.5)return OR[0];return OR[v<c-3?4:v<c+3?2:1];}
      /* la grande fenêtre en ogive : treillis doré sur soie violette */
      var haut=v<46?sqrt((ax+13)*(ax+13)+(v-46)*(v-46))-27:ax-14;
      if(v<126&&haut<2.6){
        if(haut>1)return OR[1];if(haut>-1)return OR[cx+v*.2<8?3:2];if(haut>-2.2)return BOIS[0];
        var p=((u+v)%11+11)%11,q=((u-v)%11+11)%11;
        if(p<1.7&&q<1.7)return OR[4];
        if(p<1.7||q<1.7)return OR[p<.8||q<.8?3:1];
        if(p<2.8||q<2.8)return SOIE[0];
        var e=alea(floor((u+v)/11)*17+floor((u-v)/11)*53+n*7);
        if(abs(p-6.3)<1.4&&abs(q-6.3)<1.4&&e>.62)return e>.86?emi('#f4bc48'):BLEU[2];
        return SOIE[haut<-7?2:1];
      }
      if(v<30){d=abs(cx)+abs(v-13);if(d<7)return d>5.2?OR[0]:d<2?emi('#e0486c'):OR[cx+v<13?4:2];}
      if(v>=129&&v<136){return v<130.4?OR[3]:v<134?((floor(u/4)+n)%2?BLEU[2]:OR[2]):OR[0];}
      /* le panneau du bas : carreau émaillé */
      if(v>=141&&v<191){
        if(ax>13||v<144||v>187)return ax>14.4||v<142.4||v>188.6?BOIS[0]:BOIS[cx<0||v<144?1:4];
        d=ax/13+abs(v-165.5)/21;
        if(d>1.02)return BOIS[2+(alea(floor(u/2)*5+floor(v/3))>.8?1:0)];
        if(d>.88)return OR[cx+(v-165)<0?3:1];
        if(d>.62)return BLEU[cx<0?2:1];
        if(d>.5)return OR[2];
        if(d<.18)return emi(cx+v<184?'#fff0b0':'#f4bc48');
        return BLEU[abs(cx)<1.3||abs(v-165.5)<1.3?3:cx<0?1:0];
      }
      return BOIS[sin(u*.9+sin(v*.06+n)*2+n)>.8?1:2];
    }
    /* chaque feuille du paravent est peinte UNE fois (au premier dessin), à plat : couleur et lumière fixe ; le repli ne fait que la relire */
    var plats=[],TRAME=[],CX=new Int32Array(W),CS=new Int32Array(W),CH=new Float64Array(W),CB=new Float64Array(W);(function(){var i;for(i=0;i<16;i++)TRAME[i]=bayer(i&3,i>>2);})();
    function plat(n){
      var t=plats[n];if(t)return t;
      var Xa=max(0,floor((n*40-1)*z)),Xb=min(W-1,M.ceil((n*40+41)*z)),l=Xb-Xa+1,C=new Uint32Array(l*H),F=new Float64Array(l*H),X,Y;
      for(Y=0;Y<H;Y++){var v=(((Y+.5)/z-.5)+1)/206*205-.5;
        for(X=Xa;X<=Xb;X++){
          var u=clamp((((X+.5)/z-.5)-n*40)/40,0,1)*40,c=embleme(n*40+u,v),i=Y*l+X-Xa;if(!c)c=matiere(u,v,n);
          C[i]=c;F[i]=1.14-abs(n*40+u-120)/600-abs(v-86)/480;
        }
      }
      return plats[n]={Xa:Xa,l:l,C:C,F:F};
    }
    function feuille(n,x0,x1,d0,d1,a){
      if(x1-x0<.3)return;
      var pair=n%2,sa=sin(a),t=plat(n),q=G.cible().p,X,Y,m=0,i_,
        /* un pli sur deux accroche la lumière, l'autre s'enfonce */
        fac=pair===(n<3?0:1)?1+sa*.16:1-sa*.55,
        X0=max(0,floor((x0-1)*z)),Xf=min(W-1,M.ceil((x1+1)*z));
      for(X=X0;X<=Xf;X++){
        var x=(X+.5)/z-.5;if(x<x0-.5||x>x1+.5)continue;
        var h=clamp((x-x0)/(x1-x0),0,1),dec=d0+(d1-d0)*h,u=h*40;
        CX[m]=X;CH[m]=dec-1;CB[m]=205-dec;CS[m]=clamp(Math.round((n*40+u+.5)*z-.5)-t.Xa,0,t.l-1);m++;
      }
      for(Y=0;Y<H;Y++){
        var y=(Y+.5)/z-.5,o_=Y*W;
        for(i_=0;i_<m;i_++){
          var haut=CH[i_],bas=CB[i_];if(y<haut||y>bas)continue;
          var v=(y-haut)/(bas-haut)*205-.5,Y2=((v+.5)/205*206-1+.5)*z|0,i=(Y2<0?0:Y2>H-1?H-1:Y2)*t.l+CS[i_],c=t.C[i];
          if(!c)continue;
          X=CX[i_];
          if((c>>>24)===254){q[o_+X]=(c|0xff000000)>>>0;continue;}
          var k=((t.F[i]*fac*15+TRAME[(X&3)+(Y&3)*4])|0)/15,rr=(c&255)*k,gg=(c>>8&255)*k,bb=(c>>16&255)*k;
          q[o_+X]=(255<<24|(bb<255?bb:255)<<16|(gg<255?gg:255)<<8|(rr<255?rr:255))>>>0;
        }
      }
    }
    function moitie(cote,a,glisse){
      var w=max(7,40*cos(a)),relief=sin(a)*13,i;
      for(i=0;i<3;i++){var d0=(i%2)*relief,d1=((i+1)%2)*relief;
        if(cote<0)feuille(i,i*w-glisse,(i+1)*w-glisse,d0,d1,a);
        else feuille(5-i,240-(i+1)*w+glisse,240-i*w+glisse,d1,d0,a);}
      var bord=cote<0?3*w-glisse:240-3*w+glisse;
      if(a>.05)remplir(cote<0?bord:bord-7,0,cote<0?bord+7:bord,205,function(x,y,X,Y){var f=1-abs(x-bord)/7;if(f>bayer(X,Y))G.melange(X,Y,rgb('#08020c'),.45);return 0;});
    }
    /* les guirlandes de perles en travers du haut, et les pendeloques */
    function perle(x,y,r,c,cl){remplir(x-r-1,y-r-1,x+r+1,y+r+1,function(px,py){var dx=px-x,dy=py-y,d=dx*dx+dy*dy;if(d>r*r+.6)return 0;if(dx+dy<-r*.55)return cl;return dx+dy>r*.6?rgb('#2a0c20'):c;});}
    function guirlandes(haut,t,p){
      var C=[[rgb('#1c8a96'),rgb('#90f0e8')],[rgb('#c88a24'),rgb('#ffeca0')],[rgb('#a832a8'),rgb('#ffa8f0')]],k,i,bal=p>0?sin(p*26)*(1-p)*6:0;
      for(k=0;k<6;k++){var x0=k*40,prof=17+(k===2||k===3?6:0);
        for(i=1;i<13;i++){var u=i/13,x=x0+u*40,y=-2+sin(u*PI)*prof-haut,c=C[(i+k)%3];if(y>-4)perle(x+bal*sin(u*PI),y,2.1,c[0],c[1]);}}
      for(k=0;k<=6;k++){var x=clamp(k*40,4,236),n=k===3?7:k%2?4:5,px=x;
        for(i=0;i<n;i++){px=x+bal*i/n*1.6;var y=2+i*5.6-haut*1.15,c=C[(i+k)%3];if(y>-4)perle(px,y,i%2?1.7:2.4,c[0],c[1]);}
        var by=3+n*5.6-haut*1.15;if(by>-6){perle(px,by+1,3.4,rgb('#c88a24'),rgb('#ffeca0'));etoile(px,by+1,1,rgb('#f4bc48'));}}
      remplir(0,0,240,5,function(x,y,X,Y){var v=y+haut*1.4;if(v>=4.4)return 0;return K(OR[v<1.4?3:v<3?2:0],1,X,Y);});
    }
    return function(p,t){
      var q=clamp((p-.1)/.9,0,1);
      /* un petit frémissement, le repli feuille à feuille, puis les paquets glissent hors champ */
      var pli=doux(clamp(q/.74,0,1)),glisse=doux(clamp((q-.6)/.4,0,1))*30;
      var a=pli*1.45+(p>.02&&p<.14?abs(sin((p-.02)/.12*PI*2))*.14:0);
      moitie(-1,a,glisse);moitie(1,a,glisse);
      guirlandes(doux(clamp((p-.45)/.55,0,1))*44,t,p);
      if(p>.1&&p<.75){var u=(p-.1)/.65,i;for(i=0;i<26;i++){var x=120+(alea(i*3)-.5)*(20+u*170),y=30+alea(i*7)*150-u*26;
        if(alea(i*11+floor(p*24))>.35+u*.5)etoile(x,y,i%6?0:2,rgb(i%2?'#ffa8f0':'#ffeca0'));}}
    };
  };
})();
