/*
 * Yggdrasil : les fruits dessinés et animés sur l'arbre, et la scène « le personnage mange tout / ramasse les graines » (Norman, 2026-12-26 : « les personnages me vont, intègre-les dans la page Yggdrasil »).
 * Une toile par arbre, posée par la page (yggdrasil-elfes-v1.js) ; elle lit les positions des images de fruits (masquées) : la pousse, le tier et le redessin restent ceux de la page.
 * Un fruit n'est dessiné qu'une fois par image (tampon), puis recopié sur ses emplacements : coût constant quel que soit le nombre de fruits. Toiles hors écran ignorées, 30 images par seconde.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_YGG_SCENES_V1__)return;
  var D=function(){return window.__SOREAL_IDLE_YGG_DESSINS_V1__;},Pz=function(){return window.__SOREAL_IDLE_YGG_PERSOS_V1__;};
  var g,id='gold',SP=2,EA=.63,SOL=548,EG=.56;
  var scenes={},pops={},feuillages={},tampons={},halos={},enCours=false,dernier=0;
  var CL=function(v){return Math.max(0,Math.min(1,v));},L=function(a,b,p){return a+(b-a)*p;},entre=function(s,a,b){return CL((s-a)/(b-a));},ADOU=function(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;};
  var al=function(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
  function toile_(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function reduit_(){try{return Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){return false;}}
  function rond(x,y,rx,ry,a){g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),a||0,0,7);}
  function etoile(x,y,r,rot,coul){if(r<=0)return;g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=coul||'#fff';g.beginPath();for(var n=0;n<8;n++){var R=n%2?r*.22:r;g.lineTo(Math.cos(n*Math.PI/4)*R,Math.sin(n*Math.PI/4)*R);}g.fill();g.restore();}
  /* ---------- fruit : tampon redessiné puis recopié ---------- */
  function tampon_(cle,t,morsures){
    var c=tampons[cle]||(tampons[cle]=toile_(200,270)),x=c.getContext('2d');
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,200,270);x.setTransform(1.7,0,0,1.7,100,42);x.lineCap='round';
    D().queue(x);x.save();D().FRUITS[id](x,t);x.restore();
    if(morsures){
      var trous=[[[34,40],[29,56],[34,26]],[[28,76],[16,88],[34,64]]].slice(0,morsures).reduce(function(a,b){return a.concat(b);},[]);
      x.globalCompositeOperation='destination-out';trous.forEach(function(q){x.beginPath();x.arc(q[0],q[1],15,0,7);x.fill();});
      x.globalCompositeOperation='source-atop';x.strokeStyle='#fff3c4';x.lineWidth=12;trous.forEach(function(q){x.beginPath();x.arc(q[0],q[1],16,0,7);x.stroke();});
      x.globalCompositeOperation='source-over';
    }
    return c;
  }
  /* queue du fruit en (x,y) */
  function poser_(spr,x,y,e,rot,sx,sy){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(e*(sx||1),e*(sy||1));g.drawImage(spr,-100/1.7,-42/1.7,200/1.7,270/1.7);g.restore();}
  function halo_(){
    if(halos[id])return halos[id];
    var c=toile_(120,120),x=c.getContext('2d'),G=x.createRadialGradient(60,60,6,60,60,60),l=D().LUEURS(id);
    G.addColorStop(0,'rgba('+l+',.55)');G.addColorStop(1,'rgba('+l+',0)');x.fillStyle=G;x.fillRect(0,0,120,120);
    return halos[id]=c;
  }
  /* L'arbre peint, de JOUR ou de NUIT (Norman, 2026-12-26 : « comme le money pit, suivant les heures du lever du soleil ») : même calcul que le Trou sans fond (trou-nuit-v1.js). */
  function decor_(fruit){
    var nuit=false;try{nuit=window.__SOREAL_IDLE_TROU_NUIT_V1__.estNuit();}catch(_e){}
    return '/yggdrasil/decors/'+encodeURIComponent(fruit)+(nuit?'-nuit':'')+'-v1.webp';
  }
  window.__SOREAL_IDLE_YGG_DECOR_V1__=decor_;
  /* couleurs relevées sur l'arbre peint, pour les feuilles posées devant les fruits */
  function fond_(){
    var url=decor_(id),f=feuillages[url];
    if(!f){
      f=feuillages[url]={px:null};var im=new Image();
      im.onload=function(){try{var c=toile_(120,120),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,120,120);f.px=x.getImageData(0,0,120,120).data;}catch(_e){}};
      im.src=url;
    }
    return f.px;
  }
  function feuille_(cx,cy,a,long,clair){
    var px=fond_(),F=D().LUEURS(id).split(',').map(function(v,i){return v*.45+[60,110,40][i]*.55;});
    var i=(Math.max(0,Math.min(119,Math.floor(cy/5)))*120+Math.max(0,Math.min(119,Math.floor(cx/5))))*4;
    var r=px?px[i]*.35+F[0]*.65:F[0],v=px?px[i+1]*.35+F[1]*.65:F[1],b=px?px[i+2]*.35+F[2]*.65:F[2];
    g.save();g.translate(cx,cy);g.rotate(a);var l=long;
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,-l*.5,l*.55,-l*.3,l*.6,-l*.42);g.bezierCurveTo(l*.7,-l*.15,l*.85,-l*.2,l,0);g.bezierCurveTo(l*.75,l*.12,l*.7,l*.42,l*.5,l*.3);g.bezierCurveTo(l*.3,l*.45,l*.15,l*.25,0,0);
    g.fillStyle='rgb('+Math.min(255,r*clair)+','+Math.min(255,v*clair*1.05)+','+Math.min(255,b*clair*.85)+')';g.fill();g.strokeStyle='rgba(30,18,0,.45)';g.lineWidth=1;g.stroke();g.beginPath();g.moveTo(1,0);g.lineTo(l*.8,0);g.stroke();g.restore();
  }
  function pop_(x,y,r){
    if(r<0||r>.75)return;var p=r/.75,o=1-p,n,a,d;
    g.save();g.strokeStyle='rgba(255,240,150,'+o+')';g.lineWidth=5*o+1;g.beginPath();g.arc(x,y,20+48*(1-o*o),0,7);g.stroke();
    g.lineCap='round';g.lineWidth=3.5*o+.5;for(n=0;n<10;n++){a=n*Math.PI/5+.3;d=30+44*(1-o*o);g.beginPath();g.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);g.lineTo(x+Math.cos(a)*(d+12*o),y+Math.sin(a)*(d+12*o));g.stroke();}
    g.restore();for(n=0;n<5;n++){a=n*1.26+1;d=26+40*p;etoile(x+Math.cos(a)*d,y+Math.sin(a)*d+18*p*p,9*o,p*4,'#fff6b0');}
  }
  var rebond_=function(r){return r>=0&&r<.7?1+.42*Math.sin(r*15)*Math.exp(-r*5):1;};
  /* ---------- l'arbre au repos ---------- */
  function lire_(imgs){
    return imgs.map(function(im){var s=im.style,n=function(c,d){var v=parseFloat(s.getPropertyValue(c));return isNaN(v)?d:v;};
      return {x:n('--ygg-x',50)*6,y:n('--ygg-y',40)*6,k:n('--ygg-k',1),r:n('--ygg-r',0)*Math.PI/180,s:n('--ygg-s',1),mur:im.classList.contains('ygg-mur')};});
  }
  function arbre_(fruits,t,alerte,anime){
    var mem=pops[id]||(pops[id]={n:null,at:{}}),murs=0;fruits.forEach(function(f){if(f.mur)murs++;});
    if(mem.n!==null&&murs>mem.n&&anime){var rang=0;fruits.forEach(function(f){if(f.mur){if(rang>=mem.n)mem.at[rang]=t;rang++;}});}
    mem.n=murs;
    var spr=[tampon_(id+':0',anime?t:1.3),tampon_(id+':1',anime?t+1.37:1.3)],ha=halo_(),m=0;
    fruits.forEach(function(f,i){
      var depuis=-1;if(f.mur){if(mem.at[m]!=null)depuis=t-mem.at[m];m++;}
      var e=EA*f.k*f.s*rebond_(depuis),bal=anime?Math.sin(t*1.6+i*1.7)*.07:0,resp=anime?Math.sin(t*2.4+i*2.1)*.03:0;
      if(f.mur&&alerte&&anime)e*=1.05+.05*Math.sin(t*3.9);
      var cx=f.x,cy=f.y,hautX=cx+Math.sin(f.r+bal)*44*e,hautY=cy-Math.cos(f.r+bal)*44*e;
      if(f.mur){var q=anime?.75+.25*Math.sin(t*2.2+i):.85;g.globalAlpha=q;g.drawImage(ha,cx-78*e,cy-72*e,156*e,156*e);g.globalAlpha=1;}
      poser_(spr[i%2],hautX,hautY,e,f.r+bal,1-resp,1+resp);
      if(f.mur){for(var j=0;j<3;j++)feuille_(hautX+[-4,3,8][j]*e,hautY+(2+al(i*9+j)*6)*e,[2.7,.45,1.0][j]+(anime?Math.sin(t*1.6+i*1.7+.7)*.06:0)+(al(i+j)-.5)*.3,(24+al(i*5+j)*10)*e,j<2?1.1:.85);
        if(anime){var ph=(t*.8+al(i)*3)%3;if(ph<.7)etoile(cx+14*e,cy+12*e,9*e*Math.sin(ph/.7*Math.PI),t,'#fff');}}
      if(depuis>=0)pop_(cx,cy,depuis);
    });
  }
  /* ---------- la scène : tous les fruits mûrs tombent, le personnage passe ---------- */
  function preparer_(fruits,recolte,etiquette){
    var murs=fruits.filter(function(f){return f.mur;}).sort(function(a,b){return b.x-a.x;}),n=murs.length;
    var ecart=n>1?Math.min(52,430/(n-1)):0,rangs=n>12?3:2,pas=Math.max(.17,Math.min(.5,4.5/n)),deb=1.3;
    var sols=murs.map(function(_,i){return {x:(n<6?360:505)-i*ecart,y:SOL-12+(i%rangs)*(rangs>2?17:30)-(rangs>2?8:0)};});
    return {murs:murs,verts:fruits.filter(function(f){return !f.mur;}),sols:sols,n:n,pas:pas,deb:deb,fin:deb+n*pas,duree:deb+n*pas+2.1,recolte:recolte,etiquette:etiquette||''};
  }
  function marche_(G,s,a,b,x0,x1){G.x=L(x0,x1,entre(s,a,b));G.marche=s>a&&s<b;}
  var TAS=[[-17,4,-.7],[3,-4,.2],[19,8,.9]];
  function graine_(x,y,k,a){g.save();g.translate(x,y);g.rotate(a||0);g.scale(k,k);g.beginPath();g.moveTo(0,-11);g.bezierCurveTo(5,-6,9,-1,8,4);g.bezierCurveTo(7,11,-7,11,-8,4);g.bezierCurveTo(-9,-1,-5,-6,0,-11);g.lineJoin='round';g.lineWidth=3.5;g.strokeStyle='#3a2400';g.stroke();g.fillStyle='rgb('+D().LUEURS(id)+')';g.fill();g.fillStyle='rgba(255,255,255,.8)';rond(-3,1,2,4,.4);g.fill();g.restore();}
  function eclats_(x,y,d,duree,nb,germe){for(var j=0;j<nb;j++){var an=al(j+germe*11)*6.28,v=60+al(j*3+germe)*100,p=1-d/duree;g.fillStyle=j%2?'rgb('+D().LUEURS(id)+')':'#fff29a';g.strokeStyle='#8a4a00';g.lineWidth=1.5;rond(x+Math.cos(an)*v*d,y+Math.sin(an)*v*d+300*d*d,5*p,5*p);g.fill();g.stroke();}}
  function compteur_(x,texte,saut,graine){var k=1+.5*Math.max(0,1-saut*5);g.save();g.translate(Math.max(60,Math.min(x,530)),SOL-205);g.scale(k,k);if(graine)graine_(-34,-10,1.3,-.2);g.font='bold 32px system-ui';g.textAlign=graine?'left':'center';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#3a1c00';g.fillStyle='#ffe766';g.strokeText(texte,graine?-18:0,0);g.fillText(texte,graine?-18:0,0);g.restore();}
  function etoiles_(x,s,a,b){if(s<a||s>b)return;for(var j=0;j<12;j++){var p=((s-a)*.9+al(j))%1;etoile(x+(al(j+5)-.5)*150,SOL-20-p*170,9*Math.sin(p*Math.PI)*(1-entre(s,b-.5,b)),p*3,'#ffe766');}}
  function scene_(c,s,t){
    var S=c.sols,n=c.n,recolte=c.recolte,dec=recolte?66:56,debut=S[0].x+dec,der=S[n-1].x+dec,fin=c.fin;
    var G={x:690,dir:1},pris=Math.max(0,Math.min(n,Math.floor((s-c.deb)/c.pas+(recolte?.2:.16)))),enMain=null,i,p,q,av,u;
    var spr=tampon_(id+':0',t),spr2=tampon_(id+':1',t+1.37);
    marche_(G,s,.35,c.deb,690,debut);
    if(recolte)G.sac=Math.min(10,pris*.7);else G.ventre=pris/n;
    if(s>=c.deb&&s<fin){
      i=Math.min(n-1,Math.floor((s-c.deb)/c.pas));p=CL((s-c.deb)/c.pas-i);q=S[i];var dep=i?S[i-1].x+dec:debut;av=entre(p,0,.28);
      G.x=L(dep,q.x+dec,ADOU(av));G.marche=i>0&&av<1;
      if(recolte){G.accroupi=Math.sin(entre(p,.08,.9)*Math.PI);var d1=ADOU(entre(p,.12,.44)),d2=ADOU(entre(p,.52,.9));G.main=[L(L(-26,-54,d1),34,d2),L(L(-36,-14,d1),-84,d2)];}
      else{u=ADOU(entre(p,.2,.54));G.accroupi=Math.sin(entre(p,0,.54)*Math.PI);
        if(p<.84){G.main=[L((q.x-G.x)/1.12,-44,u),L(-22,-52,u)];G.main2=[L(20,-16,u),L(-36,-44,u)];
          enMain={x:L(q.x,G.x-49,u),y:L(q.y-84*EG,SOL-104,u)-Math.sin(u*Math.PI)*26,rot:-.15*u,morsures:p>.72?2:p>.58?1:0};}
        G.bouche=p>.4&&p<.84?1:.6*Math.abs(Math.sin(p*14));}
    }
    if(s>=fin){G.x=der;G.content=true;var z=entre(s,fin,fin+.7);
      if(recolte){G.main=[-34,-78];G.saut=z<1?Math.abs(Math.sin(z*Math.PI*2))*22:0;}
      else{G.main=[-20+Math.sin(t*9)*9,-30];G.main2=[22-Math.sin(t*9)*9,-30];var rot=entre(s,fin+.2,fin+.7);G.bouche=rot>0&&rot<1?Math.sin(rot*Math.PI):0;G.saut=z<.5?Math.sin(z*2*Math.PI)*14:0;}}
    if(s>fin+.9){marche_(G,s,fin+.9,fin+2.1,der,720);G.dir=-1;G.main=null;G.main2=null;G.bouche=0;G.saut=0;}
    /* les fruits pas mûrs s'effacent */
    if(s<.35)c.verts.forEach(function(f){var e=EA*f.k*f.s*(1-s/.35);poser_(spr,f.x,f.y-44*e,e,f.r);});
    Pz().dessiner(g,id,G.x,SOL,G,t);
    var ecart=Math.min(.07,.55/n);
    c.murs.forEach(function(f,k){
      var so=S[k],r=s-k*ecart,a=c.deb+k*c.pas,sp=k%2?spr2:spr,e0=EA*f.k*f.s,yf=so.y-84*EG,T0=.55,h0=f.y-44*e0;
      if(r<0){poser_(sp,f.x,h0,e0,f.r);return;}
      if(r<T0){p=r/T0;poser_(sp,L(f.x,so.x,p),L(h0,yf,p*p),L(e0,EG,p),L(f.r,-.6,p));return;}
      var w=r-T0;
      if(!recolte){if(s>=a+c.pas*.2)return;var h=Math.abs(Math.sin(w*9))*30*Math.exp(-w*4.5),ec=Math.max(0,1-h/5)*Math.exp(-w*4.5);
        g.fillStyle='rgba(20,8,0,.35)';rond(so.x+4,so.y-3,22,6);g.fill();poser_(sp,so.x,yf-h,EG,-.6*Math.exp(-w*5),1+.3*ec,1-.26*ec);return;}
      if(w<.5){pop_(so.x,so.y-26,w);eclats_(so.x,so.y-30,w,.5,6,k);}
      var envol=a+c.pas*.55;if(s>envol+c.pas*.4)return;
      var po=CL(w/.45),vol=ADOU(entre(s,envol,envol+c.pas*.4));
      TAS.slice(0,n>12?2:3).forEach(function(tas,m){var x=so.x+tas[0]*po,y=L(so.y-30,so.y-8+tas[1],po)-Math.sin(po*Math.PI)*(34+m*9);
        if(vol>0)graine_(L(x,G.x+32,vol),L(y,SOL-58,vol)-Math.sin(vol*Math.PI)*34,1-.3*vol,tas[2]);
        else graine_(x,y,1,tas[2]+(1-po)*7);});
    });
    if(enMain)poser_(tampon_(id+':m',t,enMain.morsures),enMain.x,enMain.y,EG,enMain.rot);
    if(!recolte)for(i=0;i<n;i++){var dm=s-(c.deb+(i+.6)*c.pas);if(dm>0&&dm<.55)eclats_(S[i].x+22,SOL-78,dm,.55,8,i);}
    if(pris){var saut=s-(c.deb+(pris-.2)*c.pas);
      if(recolte&&s>=fin&&c.etiquette)compteur_(G.x,c.etiquette,s-fin,true);
      else compteur_(G.x,'x'+pris,saut,false);}
    etoiles_(der,s,fin+.2,fin+1.6);
  }
  /* ---------- boucle ---------- */
  function image_(cv,t,anime){
    var vit=cv.parentNode;if(!vit)return;
    var w=vit.clientWidth;if(!w)return;
    var r=vit.getBoundingClientRect();if(r.bottom<0||r.top>(window.innerHeight||900))return;
    var dpr=Math.min(2,window.devicePixelRatio||1),px=Math.round(w*dpr);
    if(cv.width!==px){cv.width=cv.height=px;cv.__sig=null;}
    id=cv.getAttribute('data-ygg-toile');
    var sc=scenes[id];if(sc&&(Date.now()-sc.depart)/1000>sc.duree){delete scenes[id];sc=null;pops[id]=null;cv.__sig=null;}
    var fruits=sc?null:lire_([].slice.call(vit.querySelectorAll('img.ygg-fruit:not(.ygg-anim-fruit)')));
    if(!anime){var sig=JSON.stringify(fruits);if(cv.__sig===sig)return;cv.__sig=sig;}
    g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.setTransform(px/600,0,0,px/600,0,0);
    if(sc)scene_(sc,(Date.now()-sc.depart)/1000,t);
    else arbre_(fruits,t,Boolean(vit.closest&&vit.closest('.ygg-carte.ygg-alerte')),anime);
  }
  /* une seule boucle, arrêtée dès qu'aucune toile n'est à l'écran */
  function suivante_(){window.requestAnimationFrame(boucle_);}
  function boucle_(ms){
    var toiles=document.querySelectorAll('canvas.ygg-toile');
    if(!toiles.length||!D()||!Pz()){enCours=false;return;}
    suivante_();
    if(ms-dernier<32)return;dernier=ms;
    var anime=!reduit_();
    for(var i=0;i<toiles.length;i++){try{image_(toiles[i],ms/1000,anime);}catch(e){if(!boucle_.signale){boucle_.signale=true;console.error(e);}}}
  }
  function reveiller(){if(enCours||typeof window.requestAnimationFrame!=='function')return;enCours=true;suivante_();}
  /* Manger / récolter : renvoie la durée de la scène en secondes (0 : pas de scène, la page garde son animation simple). */
  function jouer(fruit,recolte,imgs,etiquette){
    if(!D()||!Pz()||reduit_())return 0;
    var c=preparer_(lire_(imgs),recolte,etiquette);
    if(!c.n)return 0;
    c.depart=Date.now();scenes[fruit]=c;reveiller();
    return c.duree;
  }
  /* image fixe d'un fruit (zoom plein écran) */
  function vignette(fruit){if(!D())return '';var avant=id;id=fruit;var u='';try{u=tampon_(fruit+':v',1.3).toDataURL('image/png');}catch(_e){u='';}id=avant;return u;}
  window.__SOREAL_IDLE_YGG_SCENES_V1__={jouer:jouer,reveiller:reveiller,vignette:vignette};
  reveiller();
})();
