/*
 * SOREAL IDLE — effets de météo dessinés du Trou sans fond (Norman, 2026-11-30 : « fais mieux la pluie du Money Pit, fais mieux tous les effets ; SOREAL APP vient de les faire beaucoup mieux »).
 * Repris des effets de l'accueil de SOREAL APP (features/meteo-effets) et adaptés à la scène du Trou : gouttes à trois profondeurs qui éclaboussent le sol et font des ronds dans l'eau du trou,
 * flocons qui se balancent, nuages et brume moelleux qui dérivent, feuilles et traînées de vent, papillons et oiseaux par beau temps de jour.
 *
 * Légèreté : UN canvas par scène (jamais de filtre), une seule boucle requestAnimationFrame, résolution plafonnée à 1,5, nombre de particules proportionnel à la surface et plafonné ; la boucle
 * s'arrête quand la scène n'est pas à l'écran ou que l'onglet est caché ; « réduire les animations » : rien n'est dessiné (trou-meteo-v1.js garde alors les tuiles fixes).
 * Redessin (règle n°4) : le canvas vit dans la couche `.mp-meteo` déjà gardée (data-morph-garder / data-morph-vivant) ; trou-meteo-v1.js arrête la boucle avant de changer la couche.
 *
 *   window.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__ = { disponible(), demarrer(couche, {mode, vent}), arreter(couche), modes }
 *   mode : bruine | pluie | forte-pluie | orage | neige | forte-neige | nuageux | couvert | brouillard | beau | (vide) ; vent : true ajoute feuilles et traînées de vent.
 */
(function(g){
  'use strict';
  if(typeof g==='undefined'||g.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__)return;
  var MODES=['bruine','pluie','forte-pluie','orage','neige','forte-neige','nuageux','couvert','brouillard','beau'];
  var etat=null;

  function alea(a,b){return a+Math.random()*(b-a);}
  function borne(v,a,b){return Math.max(a,Math.min(b,v));}
  function reduit(){try{return Boolean(g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(_e){return false;}}
  function disponible(){
    try{if(reduit()||typeof document==='undefined')return false;var c=document.createElement('canvas');return Boolean(c&&c.getContext&&c.getContext('2d'));}catch(_e){return false;}
  }

  /* ---------- sprites (fabriqués une fois, réutilisés) ---------- */
  var sprites={};
  function sprite(w,h,dessiner){var c=document.createElement('canvas');c.width=w;c.height=h;dessiner(c.getContext('2d'),w,h);return c;}
  function bouffee(c,x,y,r,rgb,a){
    r=Math.min(r,x,c.canvas.width-x,y,c.canvas.height-y);if(r<2)return;
    var gr=c.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba('+rgb+','+a+')');gr.addColorStop(.6,'rgba('+rgb+','+(a*.55).toFixed(3)+')');gr.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=gr;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();
  }
  /* un nuage : le dessous gris-bleu, le dessus clair, des bouffées qui se chevauchent */
  function spriteNuage(i,sombre){
    var k='n'+i+(sombre?'s':'c');if(sprites[k])return sprites[k];
    var w=300+(i%4)*55,h=Math.round(w*(.36+.03*(i%3)));
    return sprites[k]=sprite(w,h,function(c,W,H){
      var n=7+(i%3),j,x,y,r;
      for(j=0;j<n;j++){x=W*(.16+.68*(j+((j*37+i*11)%10)/16)/n);y=H*(.52+((j*13+i)%7)/50);r=H*(.26+((j*7+i*3)%9)/60);bouffee(c,x,y+H*.07,r,sombre?'96,108,132':'140,156,182',sombre?.42:.34);}
      for(j=0;j<n;j++){x=W*(.16+.68*(j+((j*29+i*5)%10)/16)/n);y=H*(.38+((j*11+i*2)%8)/45);r=H*(.26+((j*5+i*7)%10)/55);bouffee(c,x,y,r,sombre?'196,206,222':'232,238,247',sombre?.46:.5);}
    });
  }
  /* un voile de brume : longue bande de bouffées claires */
  function spriteBrume(i){
    var k='b'+i;if(sprites[k])return sprites[k];
    var w=520+(i%3)*110,h=150+(i%4)*38;
    return sprites[k]=sprite(w,h,function(c,W,H){
      var j,n=Math.round(W/70);
      for(j=0;j<n;j++)bouffee(c,W*(.1+.8*j/(n-1))+((j*23+i*9)%40)-20,H*(.4+((j*17+i)%5)/25),H*(.38+((j*5+i)%6)/50),'228,235,242',.42);
    });
  }

  /* ---------- particules ---------- */
  var PARAM_PLUIE={'bruine':{n:46,vy:[430,620],len:[8,14],al:.5,eclab:.35},'pluie':{n:92,vy:[640,900],len:[11,21],al:.72,eclab:1},'forte-pluie':{n:165,vy:[760,1080],len:[14,27],al:.85,eclab:1.2},'orage':{n:180,vy:[820,1150],len:[15,29],al:.88,eclab:1.2}};
  /* Le trou dans l'image (Norman, 2026-12-20 : « l'eau s'écrase comme si c'était le sol alors que c'est un trou… la partie brun foncé est déjà le trou : c'est la pente descendante vers le trou, il faudrait que les gouttes glissent dessus… juste la partie foncée du brun, pas la partie claire »).
     Deux contours relevés sur l'image (trou/trou-sans-fond-v1.webp, carrée 1000 px), en proportions de la scène : PENTE = la terre brun FONCÉ qui descend vers le trou (pas le bord brun clair autour), TROU = le noir au fond. Une goutte ou un flocon qui touche la pente GLISSE vers le noir en accélérant, puis disparaît dedans ; dans le noir, il continue de tomber en rapetissant et en s'effaçant. Jamais d'éclaboussure sur la pente ni dans le noir ; le brun clair et l'herbe, eux, éclaboussent comme le sol. */
  var PENTE=poly([[.278,.535],[.285,.505],[.335,.42],[.345,.385],[.39,.347],[.415,.36],[.47,.37],[.5,.4],[.56,.385],[.632,.37],[.662,.36],[.668,.4],[.655,.47],[.672,.52],[.64,.59],[.6,.64],[.555,.665],[.52,.64],[.48,.62],[.43,.6],[.395,.6],[.34,.57],[.29,.545]]);
  var TROU=poly([[.405,.437],[.45,.47],[.53,.495],[.556,.52],[.555,.66],[.52,.64],[.48,.62],[.43,.6],[.395,.598],[.34,.57],[.29,.54],[.3,.515],[.34,.48]]);
  function poly(pts){
    var x0=1,y0=1,x1=0,y1=0,i;
    for(i=0;i<pts.length;i++){x0=Math.min(x0,pts[i][0]);x1=Math.max(x1,pts[i][0]);y0=Math.min(y0,pts[i][1]);y1=Math.max(y1,pts[i][1]);}
    return {pts:pts,x0:x0,y0:y0,x1:x1,y1:y1};
  }
  function dansPoly(e,T,x,y){
    var px=x/e.w,py=y/e.h,P=T.pts,n=P.length,i,j,d=false;
    if(px<T.x0||px>T.x1||py<T.y0||py>T.y1)return false;
    for(i=0,j=n-1;i<n;j=i++)if((P[i][1]>py)!==(P[j][1]>py)&&px<(P[j][0]-P[i][0])*(py-P[i][1])/(P[j][1]-P[i][1])+P[i][0])d=!d;
    return d;
  }
  function dansTrou(e,x,y){return dansPoly(e,TROU,x,y);}
  function dansPente(e,x,y){return dansPoly(e,PENTE,x,y);}
  /* un point au hasard dans un contour (rejet) */
  function pointDans(e,T){
    for(var i=0;i<20;i++){var x=alea(T.x0,T.x1)*e.w,y=alea(T.y0,T.y1)*e.h;if(dansPoly(e,T,x,y))return {x:x,y:y};}
    return {x:(T.x0+T.x1)/2*e.w,y:(T.y0+T.y1)/2*e.h};
  }
  /* un point du fond noir où finit une glissade */
  function pointDansTrou(e){return pointDans(e,TROU);}
  /* position d'une glissade : l'eau COULE (Norman, 2026-12-20 : « juste couler, pas rebondir ») : départ lent, très légère accélération, jamais de sursaut */
  function posGlisse(q,u){var f=u*(.55+.45*u);return {x:q.sx+(q.tx-q.sx)*f,y:q.sy+(q.ty-q.sy)*f};}
  function nbSurface(base,e){return Math.round(base*borne(e.w*e.h/142000,.8,2.4));}

  function goutte(e,haut){
    var p=PARAM_PLUIE[e.mode],z=[.55,.8,1][Math.floor(Math.random()*3)],vy=alea(p.vy[0],p.vy[1])*z*(.8+.2*e.k),pente=e.vent?.3:.13;
    var y0=haut?alea(-40,-4):alea(-30,e.h*.4),x0=alea(0,e.w*1.2),cible=alea(e.h*.5,e.h*.97),t;
    /* un tiers des gouttes visent la pente : on choisit le point d'arrivée dans le trou, puis le départ qui y mène (la goutte penche selon le vent) */
    if(Math.random()<.34){t=pointDans(e,PENTE);cible=t.y;x0=t.x+pente*(t.y-y0);}
    return {x:x0,y:y0,len:alea(p.len[0],p.len[1])*z*e.k,vy:vy,vx:-vy*pente,z:z,cible:cible};
  }
  function flocon(e,haut){
    var z=[.5,.75,1][Math.floor(Math.random()*3)];
    return {x:alea(0,e.w),y:haut?alea(-14,-2):alea(0,e.h),r:alea(1.4,3.8)*z*e.k,vy:alea(24,64)*z,ph:alea(0,6.28),amp:alea(8,24)*z,sw:alea(.5,1.4),z:z,cible:alea(e.h*.62,e.h*1.04),fin:-1,trou:false};
  }
  function nuage(e,depart){
    var sombre=e.mode==='couvert',sp=spriteNuage(Math.floor(Math.random()*8),sombre),l=sp.width*e.k*1.05,h=sp.height*e.k*1.05;
    return {img:sp,w:l,h:h,x:depart?alea(-l,e.w):-l-alea(0,160),y:alea(-e.h*.04,e.h*.5),v:alea(8,20)*e.k,al:sombre?alea(.7,.92):alea(.5,.82)};
  }
  function voile(e,depart){
    var sp=spriteBrume(Math.floor(Math.random()*6)),l=sp.width*e.k*.7,h=sp.height*e.k*.7;
    return {img:sp,w:l,h:h,x:depart?alea(-l,e.w):-l-alea(0,240),y:alea(-h*.3,e.h-h*.55),v:alea(6,15)*e.k,al:alea(.5,.85),ph:alea(0,6.28)};
  }
  function feuille(e,gauche){
    var cols=['#d9822b','#b5651d','#7e9c3a','#c9a227','#9c4f2f','#5f8a3a'];
    return {x:gauche?alea(-50,-10):alea(-20,e.w),y:alea(10,e.h-10),t:alea(7,13)*e.k,vx:alea(170,340)*e.k,amp:alea(12,40)*e.k,ph:alea(0,6.28),f:alea(1.4,3),rot:alea(0,6.28),vr:alea(-4,4),col:cols[Math.floor(Math.random()*cols.length)]};
  }
  function papillon(e){
    var pal=[['#ffb347','#e8590c'],['#7fd1ff','#2b7fd6'],['#f59ad9','#b23fa0'],['#fff27a','#e0b400'],['#a5f0a0','#3f9f4a']],c=pal[Math.floor(Math.random()*pal.length)];
    return {x:alea(0,e.w),y:alea(e.h*.25,e.h*.9),tx:alea(0,e.w),ty:alea(e.h*.2,e.h*.9),v:alea(30,52)*e.k,ph:alea(0,6.28),t:alea(10,15)*e.k,a:c[0],b:c[1],cap:0};
  }
  function oiseau(e,entrant){
    var pal=[{c:'#f5f7fa',v:'#e3e9f0',a:'#dfe6ee',b:'#97a5b8',bec:'#f0a040'},{c:'#5fb0e8',v:'#ffe27a',a:'#3d86c6',b:'#24578a',bec:'#2a2a2a'},{c:'#b08a62',v:'#ff8a4c',a:'#7b5a3c',b:'#4e3623',bec:'#2a2a2a'}][Math.floor(Math.random()*3)];
    var dir=Math.random()<.5?1:-1;
    return {x:dir>0?(entrant?alea(-120,-30):alea(0,e.w)):(entrant?e.w+alea(30,120):alea(0,e.w)),y:alea(e.h*.05,e.h*.36),v:alea(50,92)*dir*e.k,ph:alea(0,6.28),t:alea(11,17)*e.k,ondule:alea(6,16)*e.k,f:alea(6,8.5),aile:0,plane:Math.random()<.4,tf:alea(.4,2),pal:pal};
  }
  function initialiser(e){
    var i,n,m=e.mode;e.parts=[];e.eclabs=[];e.avales=[];e.glisses=[];e.vents=[];e.traits=[];
    if(PARAM_PLUIE[m]){n=nbSurface(PARAM_PLUIE[m].n,e);for(i=0;i<n;i++)e.parts.push(goutte(e,false));}
    else if(m==='neige'||m==='forte-neige'){n=nbSurface(m==='neige'?72:135,e);for(i=0;i<n;i++)e.parts.push(flocon(e,false));}
    else if(m==='nuageux'){n=Math.round(borne(e.w/170,2,4));for(i=0;i<n;i++)e.parts.push(nuage(e,true));}
    else if(m==='couvert'){n=Math.round(borne(e.w/95,4,8));for(i=0;i<n;i++)e.parts.push(nuage(e,true));}
    else if(m==='brouillard'){n=Math.round(borne(e.w/80,5,9));for(i=0;i<n;i++)e.parts.push(voile(e,true));}
    else if(m==='beau'){for(i=0;i<4;i++)e.parts.push(papillon(e));for(i=0;i<2;i++)e.eclabs.push(oiseau(e,false));}
    if(e.vent){n=Math.round(borne(e.w/32,9,22));for(i=0;i<n;i++)e.vents.push(feuille(e,false));for(i=0;i<5;i++)e.traits.push({x:alea(0,e.w),y:alea(0,e.h),l:alea(60,150)*e.k,v:alea(800,1300)*e.k});}
  }

  /* ---------- mise à jour et dessin ---------- */
  function majPluie(e,dt){
    var p=PARAM_PLUIE[e.mode],i,j,q,k,s,a;
    for(i=0;i<e.parts.length;i++){
      q=e.parts[i];q.y+=q.vy*dt;q.x+=q.vx*dt;
      if(q.y>=q.cible){
        if(dansTrou(e,q.x,q.y)){
          /* le trou : la goutte continue dans le noir, plus petite et plus pâle, sans éclaboussure */
          if(e.avales.length<60)e.avales.push({x:q.x,y:q.y,vx:q.vx*.55,vy:q.vy*.55,len:q.len,z:q.z,age:0,vie:alea(.22,.38)});
        }else if(dansPente(e,q.x,q.y)){
          /* la pente : la goutte glisse vers le noir */
          var tt=pointDansTrou(e);
          if(e.glisses.length<70)e.glisses.push({sx:q.x,sy:q.y,tx:tt.x,ty:tt.y,len:q.len*.45,z:q.z,age:0,vie:alea(.9,1.6)});
        }else if(e.eclabs.length<34&&Math.random()<p.eclab){
          s={x:q.x,y:q.y,age:0,vie:alea(.4,.66),z:q.z,gt:[]};
          for(k=0;k<5;k++){a=alea(-2.9,-.25);s.gt.push({vx:Math.cos(a)*alea(30,100),vy:Math.sin(a)*alea(55,150),r:alea(.7,1.5)});}
          e.eclabs.push(s);
        }
        e.parts[i]=goutte(e,true);
      }else if(q.x<-40)e.parts[i]=goutte(e,true);
    }
    for(j=e.eclabs.length-1;j>=0;j--){s=e.eclabs[j];s.age+=dt;if(s.age>=s.vie)e.eclabs.splice(j,1);}
    for(j=e.avales.length-1;j>=0;j--){s=e.avales[j];s.age+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.age>=s.vie)e.avales.splice(j,1);}
    for(j=e.glisses.length-1;j>=0;j--){s=e.glisses[j];s.age+=dt;if(s.age>=s.vie)e.glisses.splice(j,1);}
  }
  function dessinerPluie(e){
    var c=e.ctx,p=PARAM_PLUIE[e.mode],z,i,q,n,ux,uy,j,s,u,al,k,t;
    c.lineCap='round';
    [.55,.8,1].forEach(function(zz){
      c.strokeStyle='rgba(205,230,255,'+(p.al*(.45+.55*zz)).toFixed(3)+')';c.lineWidth=(.9+1.1*zz)*Math.min(1.2,e.k);c.beginPath();
      for(i=0;i<e.parts.length;i++){q=e.parts[i];if(q.z!==zz)continue;n=Math.hypot(q.vx,q.vy);ux=q.vx/n;uy=q.vy/n;c.moveTo(q.x,q.y);c.lineTo(q.x-ux*q.len,q.y-uy*q.len);}
      c.stroke();
    });
    for(j=0;j<e.avales.length;j++){
      s=e.avales[j];u=s.age/s.vie;n=Math.hypot(s.vx,s.vy);ux=s.vx/n;uy=s.vy/n;
      c.strokeStyle='rgba(170,200,235,'+(p.al*.7*(1-u)*(1-u)).toFixed(3)+')';c.lineWidth=(.9+1.1*s.z)*Math.min(1.2,e.k)*(1-.5*u);
      c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-ux*s.len*(1-.6*u),s.y-uy*s.len*(1-.6*u));c.stroke();
    }
    for(j=0;j<e.glisses.length;j++){
      s=e.glisses[j];u=s.age/s.vie;
      var hd=posGlisse(s,u),tl=posGlisse(s,Math.max(0,u-.09)),fo=Math.min(1,u/.18)*(u>.7?1-(u-.7)/.3:1);
      c.strokeStyle='rgba(176,208,240,'+(p.al*.42*fo).toFixed(3)+')';c.lineWidth=(.8+.6*s.z)*Math.min(1.2,e.k)*(1-.3*u);
      c.beginPath();c.moveTo(tl.x,tl.y);c.lineTo(hd.x,hd.y);c.stroke();
    }
    for(j=0;j<e.eclabs.length;j++){
      s=e.eclabs[j];u=s.age/s.vie;al=1-u;
      /* dans l'ouverture du trou (eau) les ronds sont plus larges et plus bleus */
      var dans=false,g=1;
      c.strokeStyle=(dans?'rgba(170,215,255,':'rgba(214,236,255,')+(.62*al).toFixed(3)+')';c.lineWidth=(1.4*al+.4)*Math.min(1.2,e.k);
      c.beginPath();c.ellipse(s.x,s.y,(3+u*20)*e.k*g,(1.2+u*7)*e.k*g,0,0,6.283);c.stroke();
      c.beginPath();c.ellipse(s.x,s.y,(1.6+u*9)*e.k*g,(.6+u*3.2)*e.k*g,0,0,6.283);c.stroke();
      c.fillStyle='rgba(224,240,255,'+(.8*al).toFixed(3)+')';
      for(k=0;k<s.gt.length;k++){t=s.gt[k];c.beginPath();c.arc(s.x+t.vx*s.age,s.y+t.vy*s.age+420*s.age*s.age,(t.r*al+.2)*e.k,0,6.283);c.fill();}
    }
  }
  function majNeige(e,dt){
    for(var i=0;i<e.parts.length;i++){
      var p=e.parts[i],vie;
      if(p.fin<0){
        p.y+=p.vy*dt;p.x+=Math.sin(e.temps*p.sw+p.ph)*p.amp*dt+(e.vent?60*dt:0);
        /* un flocon qui entre dans l'ouverture est avalé par le noir ; ailleurs il se pose et fond sur place */
        if(dansTrou(e,p.x,p.y)){p.fin=0;p.trou=true;}
        else if(dansPente(e,p.x,p.y)){var tn=pointDansTrou(e);p.fin=0;p.trou=true;p.sx=p.x;p.sy=p.y;p.tx=tn.x;p.ty=tn.y;}
        else if(p.y>=p.cible){p.fin=0;p.trou=false;}
      }else{
        p.fin+=dt;vie=p.tx!==undefined?1.7:(p.trou?.6:.8);
        if(p.tx!==undefined){var gp=posGlisse(p,Math.min(1,p.fin/vie));p.x=gp.x;p.y=gp.y;}
        else if(p.trou)p.y+=p.vy*.5*dt;
        if(p.fin>=vie){e.parts[i]=flocon(e,true);continue;}
      }
      if(p.y>e.h+8||p.x<-16||p.x>e.w+16){e.parts[i]=flocon(e,true);e.parts[i].x=alea(0,e.w);}
    }
  }
  function dessinerNeige(e){
    var c=e.ctx,i,p,u;
    c.fillStyle='rgba(255,255,255,.9)';
    for(i=0;i<e.parts.length;i++){p=e.parts[i];u=p.fin<0?0:Math.min(1,p.fin/(p.tx!==undefined?1.7:(p.trou?.6:.8)));c.globalAlpha=(.55+.45*p.z)*(p.tx!==undefined?(u>.65?1-(u-.65)/.35:1):1-u);c.beginPath();c.arc(p.x,p.y,p.r*(p.trou?1-.5*u:1),0,6.283);c.fill();}
    c.globalAlpha=.16;
    for(i=0;i<e.parts.length;i++){p=e.parts[i];if(p.r>2&&p.fin<0){c.beginPath();c.arc(p.x,p.y,p.r*2.3,0,6.283);c.fill();}}
    c.globalAlpha=1;
  }
  function majDefilement(e,dt,creer){
    for(var i=0;i<e.parts.length;i++){var p=e.parts[i];p.x+=p.v*dt;if(p.x>e.w+20)e.parts[i]=creer(e,false);}
  }
  function dessinerNuages(e){
    var c=e.ctx;
    for(var i=0;i<e.parts.length;i++){var p=e.parts[i];c.globalAlpha=p.al;c.drawImage(p.img,p.x,p.y,p.w,p.h);}
    c.globalAlpha=1;
  }
  function dessinerBrume(e){
    var c=e.ctx;
    for(var i=0;i<e.parts.length;i++){var p=e.parts[i];c.globalAlpha=p.al*(.78+.22*Math.sin(e.temps*.35+p.ph));c.drawImage(p.img,p.x,p.y,p.w,p.h);}
    c.globalAlpha=1;
  }
  function majVent(e,dt){
    var i,p,w;
    for(i=0;i<e.vents.length;i++){p=e.vents[i];p.x+=p.vx*dt;p.rot+=p.vr*dt;if(p.x>e.w+30)e.vents[i]=feuille(e,true);}
    for(i=0;i<e.traits.length;i++){w=e.traits[i];w.x+=w.v*dt;if(w.x>e.w+30){w.x=-w.l-alea(0,200);w.y=alea(0,e.h);}}
  }
  function dessinerVent(e){
    var c=e.ctx,i,p,w,y;
    c.lineCap='round';
    for(i=0;i<e.traits.length;i++){w=e.traits[i];c.strokeStyle='rgba(255,255,255,.26)';c.lineWidth=1.6;c.beginPath();c.moveTo(w.x,w.y);c.bezierCurveTo(w.x-w.l*.3,w.y-4,w.x-w.l*.7,w.y+4,w.x-w.l,w.y);c.stroke();}
    for(i=0;i<e.vents.length;i++){
      p=e.vents[i];y=p.y+Math.sin(e.temps*p.f+p.ph)*p.amp;
      c.save();c.translate(p.x,y);c.rotate(p.rot);
      c.fillStyle=p.col;c.beginPath();c.moveTo(-p.t,0);c.quadraticCurveTo(0,-p.t*.7,p.t,0);c.quadraticCurveTo(0,p.t*.7,-p.t,0);c.fill();
      c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1;c.beginPath();c.moveTo(-p.t,0);c.lineTo(p.t*.85,0);c.stroke();
      c.restore();
    }
  }
  function majBeau(e,dt){
    var i,p,dx,dy,d,cap,ec,v,o,cible;
    for(i=0;i<e.parts.length;i++){
      p=e.parts[i];dx=p.tx-p.x;dy=p.ty-p.y;d=Math.hypot(dx,dy)||1;
      if(d<16){p.tx=alea(0,e.w);p.ty=alea(e.h*.2,e.h*.92);continue;}
      cap=Math.atan2(dy,dx);ec=Math.atan2(Math.sin(cap-p.cap),Math.cos(cap-p.cap));p.cap+=ec*Math.min(1,dt*2.2);
      v=p.v*(.7+.3*Math.sin(e.temps*1.7+p.ph));
      p.x+=Math.cos(p.cap)*v*dt;p.y+=Math.sin(p.cap)*v*dt+Math.sin(e.temps*5+p.ph)*10*dt;
    }
    for(i=0;i<e.eclabs.length;i++){
      o=e.eclabs[i];o.x+=o.v*dt;
      o.tf-=dt;if(o.tf<=0){o.plane=!o.plane;o.tf=o.plane?alea(1,2.4):alea(1.6,3);}
      cible=o.plane?.3+.08*Math.sin(e.temps*.7+o.ph):Math.sin(e.temps*o.f+o.ph);
      o.aile+=(cible-o.aile)*Math.min(1,dt*(o.plane?4:28));
      if(o.v>0?o.x>e.w+60:o.x<-60)e.eclabs[i]=oiseau(e,true);
    }
  }
  /* une aile d'oiseau vue de profil : l'épaule (dx,dy), v = battement (1 : haut, -1 : bas) */
  function aileOiseau(c,dx,dy,v,fond,bout){
    var L=2.1,tx=dx-.55-.25*Math.abs(v),ty=dy-v*L;
    c.beginPath();c.moveTo(dx+.4,dy+.02);
    c.quadraticCurveTo(dx+.35,dy-v*L*.7,tx,ty);
    c.quadraticCurveTo(dx-.95,dy-v*L*.4+.45,dx-.6,dy+.16);
    c.closePath();c.fillStyle=fond;c.fill();
    c.strokeStyle=bout;c.lineWidth=.1;c.stroke();
    c.lineWidth=.12;c.beginPath();
    c.moveTo(tx,ty);c.lineTo(dx-.78,dy-v*L*.62+.1);
    c.moveTo(tx+.12,ty+(v>0?.2:-.2));c.lineTo(dx-.62,dy-v*L*.42+.16);
    c.stroke();
  }
  function dessinerOiseau(e,o){
    var c=e.ctx,y=o.y+Math.sin(e.temps*.9+o.ph)*o.ondule,dir=o.v>0?1:-1,v=o.aile,p=o.pal;
    c.save();c.translate(o.x,y);c.scale(dir*o.t*.8,o.t*.8);c.rotate(-.05-v*.08);
    c.lineJoin='round';c.lineCap='round';
    aileOiseau(c,.25,-.28,v*.92+.05,p.b,p.b);
    c.fillStyle=p.b;c.beginPath();c.moveTo(-.8,-.04);c.lineTo(-1.75,-.3);c.lineTo(-1.62,.02);c.lineTo(-1.75,.26);c.lineTo(-.8,.12);c.closePath();c.fill();
    c.fillStyle=p.c;c.beginPath();c.ellipse(0,0,1.02,.44,0,0,6.283);c.fill();
    c.fillStyle=p.v;c.beginPath();c.ellipse(.1,.16,.8,.24,.05,0,6.283);c.fill();
    c.fillStyle=p.c;c.beginPath();c.arc(1.02,-.16,.31,0,6.283);c.fill();
    c.fillStyle=p.bec;c.beginPath();c.moveTo(1.28,-.2);c.lineTo(1.72,-.09);c.lineTo(1.28,-.01);c.closePath();c.fill();
    c.fillStyle='#1b2330';c.beginPath();c.arc(1.12,-.22,.065,0,6.283);c.fill();
    aileOiseau(c,.2,-.3,v,p.a,p.b);
    c.restore();
  }
  function dessinerBeau(e){
    var c=e.ctx,i,p,bat,k;
    for(i=0;i<e.parts.length;i++){
      p=e.parts[i];bat=Math.abs(Math.sin(e.temps*11+p.ph));k=.25+.75*bat;
      c.save();c.translate(p.x,p.y);c.rotate(p.cap+Math.PI/2);
      c.fillStyle=p.a;
      c.beginPath();c.ellipse(-p.t*.55*k,-p.t*.25,p.t*.55*k,p.t*.45,-.3,0,6.283);c.fill();
      c.beginPath();c.ellipse(p.t*.55*k,-p.t*.25,p.t*.55*k,p.t*.45,.3,0,6.283);c.fill();
      c.fillStyle=p.b;
      c.beginPath();c.ellipse(-p.t*.4*k,p.t*.3,p.t*.4*k,p.t*.32,.4,0,6.283);c.fill();
      c.beginPath();c.ellipse(p.t*.4*k,p.t*.3,p.t*.4*k,p.t*.32,-.4,0,6.283);c.fill();
      c.strokeStyle='rgba(30,20,10,.85)';c.lineWidth=1.3;c.lineCap='round';
      c.beginPath();c.moveTo(0,-p.t*.55);c.lineTo(0,p.t*.6);c.stroke();
      c.lineWidth=.8;c.beginPath();c.moveTo(0,-p.t*.55);c.lineTo(-2.4,-p.t*.95);c.moveTo(0,-p.t*.55);c.lineTo(2.4,-p.t*.95);c.stroke();
      c.restore();
    }
    for(i=0;i<e.eclabs.length;i++)dessinerOiseau(e,e.eclabs[i]);
  }

  /* ---------- boucle ---------- */
  function image(ts){
    var e=etat;
    if(!e)return;
    e.raf=0;
    if(!e.visible||(typeof document!=='undefined'&&document.visibilityState==='hidden')){e.dernier=0;return;}
    var dt=e.dernier?Math.min(.05,(ts-e.dernier)/1000):.016,m=e.mode;
    e.dernier=ts;e.temps+=dt;
    e.ctx.clearRect(0,0,e.w,e.h);
    if(PARAM_PLUIE[m]){majPluie(e,dt);dessinerPluie(e);}
    else if(m==='neige'||m==='forte-neige'){majNeige(e,dt);dessinerNeige(e);}
    else if(m==='nuageux'||m==='couvert'){majDefilement(e,dt,nuage);dessinerNuages(e);}
    else if(m==='brouillard'){majDefilement(e,dt,voile);dessinerBrume(e);}
    else if(m==='beau'){majBeau(e,dt);dessinerBeau(e);}
    if(e.vent){majVent(e,dt);dessinerVent(e);}
    planifier(e);
  }
  /* Unique point d'appel de la boucle d'animation (démarrage, image suivante, retour à l'écran). */
  function planifier(e){if(e&&e.visible&&!e.raf)e.raf=g.requestAnimationFrame(image);}
  function relancer(){planifier(etat);}
  function mesurer(e){
    var r=e.couche.getBoundingClientRect(),w=Math.max(60,Math.round(e.couche.clientWidth||r.width||300)),h=Math.max(60,Math.round(e.couche.clientHeight||r.height||300)),ech=Math.min(g.devicePixelRatio||1,1.5);
    if(w===e.w&&h===e.h&&e.canvas.width)return false;
    e.w=w;e.h=h;e.k=borne(w/400,.7,1.5);
    e.canvas.width=Math.round(w*ech);e.canvas.height=Math.round(h*ech);
    e.ctx.setTransform(ech,0,0,ech,0,0);
    return true;
  }
  function arreter(couche){
    var e=etat;
    if(!e||(couche&&e.couche!==couche))return;
    if(e.raf)g.cancelAnimationFrame(e.raf);
    try{if(e.io)e.io.disconnect();}catch(_e){}
    try{if(e.ro)e.ro.disconnect();}catch(_e){}
    try{document.removeEventListener('visibilitychange',relancer);}catch(_e){}
    try{if(e.canvas&&e.canvas.parentNode)e.canvas.parentNode.removeChild(e.canvas);}catch(_e){}
    etat=null;
  }
  function demarrer(couche,opts){
    opts=opts||{};
    var mode=MODES.indexOf(opts.mode)>=0?opts.mode:'',vent=Boolean(opts.vent);
    if(!couche||(!mode&&!vent)){arreter();return false;}
    if(etat&&etat.couche===couche&&etat.mode===mode&&etat.vent===vent)return true;
    arreter();
    if(!disponible())return false;
    var canvas=document.createElement('canvas');
    canvas.className='mp-m-canvas';canvas.setAttribute('aria-hidden','true');canvas.setAttribute('data-morph-vivant','');
    couche.appendChild(canvas);
    var e={couche:couche,canvas:canvas,ctx:canvas.getContext('2d'),mode:mode,vent:vent,w:0,h:0,k:1,temps:0,dernier:0,raf:0,visible:true,parts:[],eclabs:[],avales:[],glisses:[],vents:[],traits:[]};
    etat=e;
    mesurer(e);initialiser(e);
    try{
      if(typeof IntersectionObserver==='function'){e.io=new IntersectionObserver(function(es){e.visible=es.some(function(x){return x.isIntersecting;});if(e.visible)relancer();});e.io.observe(couche);}
      if(typeof ResizeObserver==='function'){e.ro=new ResizeObserver(function(){if(etat===e&&mesurer(e))initialiser(e);});e.ro.observe(couche);}
      document.addEventListener('visibilitychange',relancer);
    }catch(_e){}
    planifier(e);
    return true;
  }

  g.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__={disponible:disponible,demarrer:demarrer,arreter:arreter,modes:MODES};
})(window);
