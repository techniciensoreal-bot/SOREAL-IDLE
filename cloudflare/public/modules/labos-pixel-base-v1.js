/* SOREAL IDLE — labos en pixel art, socle 1/3 : la feuille de pixels, les volumes et la lumière.
 * Tout se dessine en UNITÉS DE SCÈNE (240 x 204) et se rastérise à la résolution demandée (W pixels de large, z = W / 240) : la même scène reste nette sur une carte étroite ou large.
 * Cette fonction est autonome (recopiée telle quelle dans le Worker par labos-pixel-v1.js) : elle ne lit rien à l'extérieur. */
(function(){
  'use strict';
  function base_(W,H){
    var M=Math,z=W/240,SU=240,SV=204;
    var G={W:W,H:H,z:z,SU:SU,SV:SV};
    function rgb(h){var n=parseInt(h.slice(1),16);return (255<<24|(n&255)<<16|(n&0xff00)|(n>>16&255))>>>0;}
    /* « émissif » : la couleur n'est pas assombrie par la lumière de la pièce */
    function emi(h){return ((rgb(h)&0x00ffffff)|0xfe000000)>>>0;}
    /* quatre tons : contour (teinte foncée, jamais noir), ombre, couleur, reflet */
    function T(o,d,b,l){return {o:rgb(o),d:rgb(d),b:rgb(b),l:rgb(l)};}
    function clamp(v,a,b){return v<a?a:v>b?b:v;}
    function mix(a,b,u){return a+(b-a)*u;}
    function doux(u){u=clamp(u,0,1);return u*u*(3-2*u);}
    function rebond(u){u=clamp(u,0,1);var s=1.9;u-=1;return u*u*((s+1)*u+s)+1;}
    function alea(n){var x=M.sin(n*127.1+311.7)*43758.5453;return x-M.floor(x);}
    var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    function bayer(X,Y){return (BAYER[(X&3)+(Y&3)*4]+.5)/16;}

    function Feuille(){this.p=new Uint32Array(W*H);this.x0=W;this.y0=H;this.x1=-1;this.y1=-1;}
    var F=null;
    function viser(f){F=f;}
    function vider(f){for(var y=f.y0;y<=f.y1;y++)f.p.fill(0,y*W+f.x0,y*W+f.x1+1);f.x0=W;f.y0=H;f.x1=-1;f.y1=-1;}
    function ecrire(X,Y,c){if(X<0||Y<0||X>=W||Y>=H)return;F.p[Y*W+X]=c;if(X<F.x0)F.x0=X;if(X>F.x1)F.x1=X;if(Y<F.y0)F.y0=Y;if(Y>F.y1)F.y1=Y;}
    /* un « point » est un carré d'une unité de scène : des points voisins se touchent toujours */
    function point(x,y,c){var X=M.round(x*z),Y=M.round(y*z),X1=M.max(X+1,M.round((x+1)*z)),Y1=M.max(Y+1,M.round((y+1)*z)),i,j;for(j=Y;j<Y1;j++)for(i=X;i<X1;i++)ecrire(i,j,c);}
    function rect(x,y,w,h,c){var X=M.round(x*z),Y=M.round(y*z),X1=M.max(X+1,M.round((x+w)*z)),Y1=M.max(Y+1,M.round((y+h)*z)),i,j;for(j=Y;j<Y1;j++)for(i=X;i<X1;i++)ecrire(i,j,c);}
    function px_(x){return (x+.5)*z-.5;}
    function ligne(x1,y1,x2,y2,c,ep){var X1=px_(x1),Y1=px_(y1),X2=px_(x2),Y2=px_(y2),n=M.ceil(M.max(M.abs(X2-X1),M.abs(Y2-Y1),1)),e=M.max(1,M.floor(z*(ep||1)+.35)),i,a,b;
      for(i=0;i<=n;i++){var x=M.round(X1+(X2-X1)*i/n-(e-1)/2),y=M.round(Y1+(Y2-Y1)*i/n-(e-1)/2);for(a=0;a<e;a++)for(b=0;b<e;b++)ecrire(x+a,y+b,c);}}
    /* parcourt les PIXELS d'une zone ; fn reçoit la position en unités de scène et renvoie une couleur (0 = rien) */
    function remplir(x0,y0,x1,y1,fn){var X,Y,X0=M.max(0,M.floor(x0*z)),Y0=M.max(0,M.floor(y0*z)),Xf=M.min(W-1,M.ceil(x1*z)),Yf=M.min(H-1,M.ceil(y1*z));
      for(Y=Y0;Y<=Yf;Y++)for(X=X0;X<=Xf;X++){var c=fn((X+.5)/z-.5,(Y+.5)/z-.5,X,Y);if(c)ecrire(X,Y,c);}}
    function disque(cx,cy,rx,ry,c){remplir(cx-rx,cy-ry,cx+rx,cy+ry,function(x,y){var a=(x-cx)/rx,b=(y-cy)/ry;return a*a+b*b<=1?c:0;});}
    function anneau(cx,cy,rx,ry,ep,fn){remplir(cx-rx-1,cy-ry-1,cx+rx+1,cy+ry+1,function(x,y){var a=(x-cx)/rx,b=(y-cy)/ry,d=M.sqrt(a*a+b*b);return M.abs(d-1)*M.min(rx,ry)<=ep/2?fn(x-cx,y-cy):0;});}
    /* mélange translucide d'un pixel (lueurs, ombres, voiles) */
    function melange(X,Y,c,a){if(X<0||Y<0||X>=W||Y>=H)return;var i=Y*W+X,v=F.p[i],r=v&255,g=v>>8&255,b=v>>16&255;
      r+=((c&255)-r)*a;g+=((c>>8&255)-g)*a;b+=((c>>16&255)-b)*a;F.p[i]=(255<<24|b<<16|g<<8|r)>>>0;}
    function teinte(x,y,c,a){var X=M.round(x*z),Y=M.round(y*z),X1=M.max(X+1,M.round((x+1)*z)),Y1=M.max(Y+1,M.round((y+1)*z)),i,j;for(j=Y;j<Y1;j++)for(i=X;i<X1;i++)melange(i,j,c,a);}
    /* ellipse translucide à bord tramé */
    function tache(cx,cy,rx,ry,c,a,paliers){var X,Y,n=paliers||4;for(Y=M.floor((cy-ry)*z);Y<=(cy+ry)*z;Y++)for(X=M.floor((cx-rx)*z);X<=(cx+rx)*z;X++){var ex=(X/z-cx)/rx,ey=(Y/z-cy)/ry,d=M.sqrt(ex*ex+ey*ey);if(d<1){var k=M.floor((1-d)*n+bayer(X,Y))/n;if(k>0)melange(X,Y,c,M.min(1,k)*a);}}}

    /* ---------- les volumes : un masque, puis contour et trois tons calculés d'un seul coup ---------- */
    var masque=new Uint8Array(W*H),bx0,by0,bx1,by1;
    function marque(X,Y){if(X<0||Y<0||X>=W||Y>=H)return;masque[Y*W+X]=1;if(X<bx0)bx0=X;if(Y<by0)by0=Y;if(X>bx1)bx1=X;if(Y>by1)by1=Y;}
    function mEllipse(cx,cy,rx,ry){var X,Y,CX=px_(cx),CY=px_(cy),RX=M.max(.6,rx*z),RY=M.max(.6,ry*z);
      for(Y=M.floor(CY-RY);Y<=CY+RY+1;Y++)for(X=M.floor(CX-RX);X<=CX+RX+1;X++){var a=(X-CX)/RX,b=(Y-CY)/RY;if(a*a+b*b<=1.02)marque(X,Y);}}
    function mCapsule(x1,y1,x2,y2,r1,r2){var X,Y,A=px_(x1),B=px_(y1),C=px_(x2),D=px_(y2),R1=r1*z,R2=r2*z,dx=C-A,dy=D-B,l2=dx*dx+dy*dy||1,R=M.max(R1,R2);
      for(Y=M.floor(M.min(B,D)-R);Y<=M.max(B,D)+R+1;Y++)for(X=M.floor(M.min(A,C)-R);X<=M.max(A,C)+R+1;X++){
        var u=clamp(((X-A)*dx+(Y-B)*dy)/l2,0,1),ex=X-A-dx*u,ey=Y-B-dy*u,r=mix(R1,R2,u);if(ex*ex+ey*ey<=r*r+.3)marque(X,Y);}}
    function mPoly(pts){var P=pts.map(function(p){return [px_(p[0]),px_(p[1])];}),ys=P.map(function(p){return p[1];}),Y,X,i,j;
      for(Y=M.floor(M.min.apply(M,ys));Y<=M.max.apply(M,ys);Y++){var xs=[];for(i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>Y+.01)!==(b[1]>Y+.01))xs.push(a[0]+(Y+.01-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
        xs.sort(function(p,q){return p-q;});for(i=0;i+1<xs.length;i+=2)for(X=M.round(xs[i]);X<=M.round(xs[i+1]);X++)marque(X,Y);}}
    /* marque les PIXELS dont le centre est dans la forme (position en unités de scène). Jamais de points posés un à un à une position fractionnaire : entre deux pixels ils ne marquaient rien et la forme clignotait. */
    function mZone(x0,y0,x1,y1,test){var X,Y;for(Y=M.floor(y0*z);Y<=M.ceil(y1*z);Y++)for(X=M.floor(x0*z);X<=M.ceil(x1*z);X++)if(test((X+.5)/z-.5,(Y+.5)/z-.5))marque(X,Y);}
    var e1=M.max(1,M.round(z)),e2=M.max(2,M.round(2*z)),e3=M.max(3,M.round(3*z));
    /* contour « sélectif » : foncé en bas et à droite, plus doux du côté de la lumière ; ombre en bas à droite, reflet en haut à gauche */
    function volume(t,fn,sans){
      bx0=W;by0=H;bx1=-1;by1=-1;fn();
      if(bx1<0)return;
      var x,y,n=0,I=[],C=[];
      function m(a,b){return a>=0&&b>=0&&a<W&&b<H&&masque[b*W+a]===1;}
      for(y=by0;y<=by1;y++)for(x=bx0;x<=bx1;x++){if(masque[y*W+x]!==1)continue;var c;
        if(!sans&&(!m(x+1,y)||!m(x,y+1)))c=t.o;
        else if(!sans&&(!m(x-1,y)||!m(x,y-1)))c=t.d;
        else if(!m(x+e3,y+e1)||!m(x+e1,y+e3)||!m(x+e2,y+e2))c=t.d;
        else if(!m(x-e2,y-e2)&&m(x+e3,y+e2))c=t.l;
        else c=t.b;
        ecrire(x,y,c);}
      for(y=by0;y<=by1;y++)masque.fill(0,y*W+bx0,y*W+bx1+1);
    }
    function etoile(x,y,r,c){var i,b=emi('#ffffff');point(x,y,b);for(i=1;i<=r;i++){var k=i<r?b:c;point(x+i,y,k);point(x-i,y,k);point(x,y+i,k);point(x,y-i,k);}}

    /* ---------- la lumière ---------- */
    /* une « ambiance » et des lampes elliptiques colorées ; la somme donne l'éclairage d'un point de la scène */
    function lumiere(amb,lampes){return function(x,y){var r=amb[0],g=amb[1],b=amb[2],i;for(i=0;i<lampes.length;i++){var l=lampes[i],a=(x-l.x)/l.rx,c=(y-l.y)/l.ry,d=a*a+c*c;if(d<1){var k=(1-d)*(1-d*.35);r+=l.c[0]*k;g+=l.c[1]*k;b+=l.c[2]*k;}}return [r,g,b];};}
    /* éclaire une feuille peinte, par paliers tramés (le dégradé reste du pixel art) */
    function eclairer(f,lum){var X,Y,N=13;for(Y=0;Y<H;Y++)for(X=0;X<W;X++){var i=Y*W+X,v=f.p[i];if(!v||(v>>>24)===254){if(v)f.p[i]=(v|0xff000000)>>>0;continue;}
      var l=lum((X+.5)/z,(Y+.5)/z),t=bayer(X,Y),r=(v&255)*M.floor(l[0]*N+t)/N,g=(v>>8&255)*M.floor(l[1]*N+t)/N,b=(v>>16&255)*M.floor(l[2]*N+t)/N;
      f.p[i]=(255<<24|M.min(255,b)<<16|M.min(255,g)<<8|M.min(255,r))>>>0;}}
    /* pose une feuille « vivante » sur l'image : teintée par la lumière du lieu, avec un liseré chaud du côté de la lampe */
    function composer(img,f,l,lampeX,lisere){
      var x,y,p=f.p,q=img.p;if(f.x1<0)return;
      var lr=l[0]*256|0,lg=l[1]*256|0,lb=l[2]*256|0,cote=((f.x0+f.x1)/2<lampeX*z)?1:-1;
      for(y=f.y0;y<=f.y1;y++)for(x=f.x0;x<=f.x1;x++){var i=y*W+x,v=p[i];if(!v)continue;
        if((v>>>24)===254){q[i]=(v|0xff000000)>>>0;continue;}
        var r=(v&255)*lr>>8,g=(v>>8&255)*lg>>8,b=(v>>16&255)*lb>>8;
        if(lisere&&y>0&&x+cote>=0&&x+cote<W&&(!p[i-W]||!p[i+cote])){r+=lisere[0];g+=lisere[1];b+=lisere[2];}
        q[i]=(255<<24|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r))>>>0;}
    }
    /* la feuille visée (pour les boucles serrées des portes, qui écrivent directement dans ses pixels) */
    function cible(){return F;}
    /* pose la feuille f, décalée de (a, b) PIXELS, dans le rectangle (x0, y0, x1, y1) en unités de scène ; [s0, s1] borne la colonne lue dans f, [d0, d1] la colonne écrite.
     * Même résultat que remplir() avec une lecture de f, sans un appel de fonction par pixel. (La boîte x0…y1 de la feuille n'est pas utilisée : melange() n'y compte pas.) */
    function glisser(f,a,b,x0,y0,x1,y1,s0,s1,d0,d1){
      var X0=M.max(0,M.floor(x0*z),(s0||0)+a,d0||0),Xf=M.min(W-1,M.ceil(x1*z),(s1===undefined?W-1:s1)+a,d1===undefined?W-1:d1),
          Y0=M.max(0,M.floor(y0*z),b),Yf=M.min(H-1,M.ceil(y1*z),H-1+b),X,Y,s=f.p,q=F.p;
      if(X0>Xf||Y0>Yf)return;
      for(Y=Y0;Y<=Yf;Y++){var i=Y*W,j=(Y-b)*W-a;for(X=X0;X<=Xf;X++){var c=s[j+X];if(c)q[i+X]=c;}}
      if(X0<F.x0)F.x0=X0;if(Xf>F.x1)F.x1=Xf;if(Y0<F.y0)F.y0=Y0;if(Yf>F.y1)F.y1=Yf;
    }
    function coller(img,f){var x,y,p=f.p,q=img.p;for(y=f.y0;y<=f.y1;y++)for(x=f.x0;x<=f.x1;x++){var i=y*W+x;if(p[i])q[i]=(p[i]|0xff000000)>>>0;}}

    var o={rgb:rgb,emi:emi,T:T,clamp:clamp,mix:mix,doux:doux,rebond:rebond,alea:alea,bayer:bayer,Feuille:Feuille,viser:viser,vider:vider,point:point,rect:rect,ligne:ligne,remplir:remplir,disque:disque,anneau:anneau,
      melange:melange,teinte:teinte,tache:tache,volume:volume,mEllipse:mEllipse,mCapsule:mCapsule,mPoly:mPoly,mZone:mZone,etoile:etoile,lumiere:lumiere,eclairer:eclairer,composer:composer,coller:coller,cible:cible,glisser:glisser};
    for(var k in o)G[k]=o[k];
    return G;
  }
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__||(window.__SOREAL_IDLE_LABOS_PIXEL__={labos:{}});
  R.base=base_;
})();
