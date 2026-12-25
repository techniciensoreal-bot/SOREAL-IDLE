/*
 * NGU dessiné par la carte graphique (Norman, 2026-12-25 : « c'est la carte graphique qui doit faire tourner le jeu »). Les étoiles, la lune, les bougies et l'intérieur des tuyaux (nuages de couleur, grappes d'étoiles,
 * paillettes du cap) étaient une centaine d'animations CSS séparées, retravaillées par le processeur à chaque image. Ils sont maintenant dessinés sur quelques toiles (canvas) à partir d'images préparées une fois :
 * mêmes formes, couleurs et rythmes. Aucune minuterie ni boucle de plus : dessiner() est appelé par la boucle des tuyaux (ngu-labo-v1.js). Aucune valeur de jeu ici.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_NGU_TOILE_V1__)return;
  if(typeof document==='undefined'||typeof document.createElement!=='function')return;
  var essai=document.createElement('canvas');
  if(!essai.getContext||!essai.getContext('2d'))return;

  var LARG_NUAGE=118,HAUT=38,caches={},PI2=Math.PI*2;
  function toile_(l,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(l));c.height=Math.max(1,Math.ceil(h));return c;}
  function cache_(cle,fabrique){return caches[cle]||(caches[cle]=fabrique());}
  function graine_(id){var h=2166136261;for(var i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function hasard_(g){return function(){g=(g+0x6D2B79F5)|0;var t=Math.imul(g^(g>>>15),1|g);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
  /* Teinte d'un tuyau : k1 = hsl(t 92% 66%), k2 = 62 % de k1 et 38 % de blanc (mêmes formules que les variables CSS). */
  function couleurs_(teinte){
    return cache_('k'+teinte,function(){
      var s=.92,l=.66,a=s*Math.min(l,1-l);
      var f=function(n){var k=(n+teinte/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))));};
      var k1=[f(0),f(8),f(4)],k2=k1.map(function(v){return Math.round(v*.62+255*.38);});
      return {k1:k1.join(','),k2:k2.join(',')};
    });
  }
  /* « ease-in-out » d'un aller-retour de période 1 : 0 au début et à la fin, 1 au milieu. */
  function vague_(p){return .5-.5*Math.cos(PI2*p);}
  function cycle_(t,duree,retard){var p=((t+retard)/duree)%1;return p<0?p+1:p;}

  /* ---------- tuyaux ---------- */
  function ellipse_(g,x,y,rx,ry,rgb,a){
    g.save();g.translate(x,y);g.scale(rx,ry);
    var d=g.createRadialGradient(0,0,0,0,0,1);
    d.addColorStop(0,'rgba('+rgb+','+a+')');d.addColorStop(.34,'rgba('+rgb+','+(a*.55)+')');d.addColorStop(.68,'rgba('+rgb+','+(a*.18)+')');d.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore();
  }
  function nuage_(teinte,r){
    return cache_('n'+teinte+'|'+r,function(){
      var k=couleurs_(teinte),c=toile_(LARG_NUAGE*r,HAUT*r),g=c.getContext('2d');
      g.scale(r,r);g.filter='blur('+(1.3*r)+'px)';
      [[100,52,30,15,k.k1,.66],[104,42,20,9,k.k2,.78],[78,48,36,12,k.k1,.46],[54,58,38,8,k.k2,.34],[32,42,32,7,k.k1,.26],[14,56,24,5,k.k2,.18]].forEach(function(p){
        ellipse_(g,p[0],p[1]/100*34,p[2],p[3],p[4],p[5]);});
      return c;
    });
  }
  function etoiles_(teinte,calque,larg,r){
    return cache_('e'+teinte+'|'+calque+'|'+larg+'|'+r,function(){
      var k=couleurs_(teinte),h=hasard_(graine_('ciel'+calque)),nb=[18,15,12][calque-1],c=toile_(larg*r,HAUT*r),g=c.getContext('2d');
      g.scale(r,r);
      for(var i=0;i<nb;i++){
        var x=Math.round(4+h()*(400-8)),y=Math.round(4+h()*30),rgb=h()<0.7?k.k1:k.k2,ray=Math.round((0.9+h()*1.3)*10)/10,halo=h()<0.16;
        if(halo){var d=g.createRadialGradient(x,y,0,x,y,ray*3.4);d.addColorStop(0,'rgba('+rgb+',.3)');d.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=d;g.fillRect(x-ray*3.4,y-ray*3.4,ray*6.8,ray*6.8);}
        g.fillStyle='rgb('+rgb+')';g.beginPath();g.arc(x,y,ray+.4,0,PI2);g.fill();
      }
      return c;
    });
  }
  function paillettes_(larg,nb,nom,kmin,kmax,r){
    return cache_('p'+nom+'|'+r,function(){
      var h=hasard_(graine_('pail'+nom)),c=toile_(larg*r,HAUT*r),g=c.getContext('2d'),forme=new Path2D('M0-4L1.1-1.1L4 0L1.1 1.1L0 4L-1.1 1.1L-4 0L-1.1-1.1Z');
      g.scale(r,r);g.fillStyle='#fff';
      for(var i=0;i<nb;i++){
        var x=Math.round(6+h()*(larg-12)),y=Math.round(6+h()*26),k=Math.round((kmin+h()*(kmax-kmin))*100)/100;
        g.save();g.translate(x,y);g.scale(k,k);g.fill(forme);g.restore();
      }
      return c;
    });
  }
  function defiler_(g,tuile,larg,decalage,total,r,alpha,y){
    g.globalAlpha=alpha;
    for(var x=(decalage%larg)-larg;x<total;x+=larg)g.drawImage(tuile,Math.round(x*r),y*r);
  }
  /* Cap (50 niveaux par seconde) : tuyau PLEIN (Norman : « je voulais que quand ce soit cap, les tuyaux soient pleins ») : la couleur du tube sur toute la longueur, et par-dessus trois couches de paillettes claires qui défilent. */
  function cap_(g,c,t,larg,r){
    var k=couleurs_(c.__teinte),sombre=k.k1.split(',').map(function(v){return Math.round(v*.62);}).join(',');
    g.clearRect(0,0,c.width,c.height);
    var d=g.createLinearGradient(0,0,c.width,0);
    d.addColorStop(0,'rgb('+sombre+')');d.addColorStop(.5,'rgb('+k.k1+')');d.addColorStop(1,'rgb('+sombre+')');
    g.fillStyle=d;g.fillRect(0,0,c.width,c.height);
    defiler_(g,paillettes_(160,26,'a',.85,1.6,r),160,cycle_(t,.2,0)*160,larg,r,.95,-2);
    defiler_(g,paillettes_(60,18,'f',.35,.6,r),60,cycle_(t,1.2,0)*60,larg,r,.45,-2);
    defiler_(g,paillettes_(100,24,'m',.5,.95,r),100,cycle_(t,.5,0)*100,larg,r,.75,-2);
    g.globalAlpha=1;
  }
  /* Nuages (énergie) ou grappes d'étoiles (magie) : la position de chacun est celle que le tick a écrite sur son élément (aucune lecture de mise en page). */
  function grappes_(g,c,t,larg,r,barre){
    var bs=c.__bs;
    if(!bs||!bs.length||!bs[0].isConnected)bs=c.__bs=c.parentNode.querySelectorAll('b');
    var magie=barre.getAttribute('data-nl-res')==='magic',rang=c.__rang||0,id=graine_(c.__id||''),dessine=false;
    for(var i=0;i<bs.length;i++){
      var s=bs[i].style;
      if(s.visibility==='hidden')continue;
      var v=parseFloat(s.left);
      if(!(v>-25))continue;
      if(!dessine&&c.__vide===false)g.clearRect(0,0,c.width,c.height);
      dessine=true;
      var x=v/100*larg-LARG_NUAGE;
      if(!magie){g.globalAlpha=1;g.drawImage(nuage_(c.__teinte,r),Math.round(x*r),0);continue;}
      var calque=i%3+1,S=calque===1?400+id%90:calque===2?410+(id>>>3)%80:420+(id>>>7)%70;
      var o=calque===1?id%400:calque===2?(id>>>5)%400:(id>>>9)%400,q=(i%4)*118,duree=[4.7,6.9,9.3][calque-1]/(1+rang*7);
      var tuile=etoiles_(c.__teinte,calque,S,r),sx=(o+q)%S,l1=Math.min(LARG_NUAGE,S-sx);
      g.globalAlpha=.3+.7*vague_(cycle_(t,duree,id%17));
      g.drawImage(tuile,sx*r,0,l1*r,HAUT*r,x*r,-2*r,l1*r,HAUT*r);
      if(l1<LARG_NUAGE)g.drawImage(tuile,0,0,(LARG_NUAGE-l1)*r,HAUT*r,(x+l1)*r,-2*r,(LARG_NUAGE-l1)*r,HAUT*r);
    }
    g.globalAlpha=1;
    if(!dessine&&c.__vide===false)g.clearRect(0,0,c.width,c.height);
    c.__vide=!dessine;
  }

  /* ---------- ciel de nuit ---------- */
  function astre_(rgb,lune){
    return cache_('a'+rgb+'|'+(lune?1:0),function(){
      var c=toile_(128,128),g=c.getContext('2d'),d=g.createRadialGradient(64,64,0,64,64,90.5);
      if(lune){d.addColorStop(0,'rgba(255,250,225,.35)');d.addColorStop(.34,'rgba(255,250,225,.35)');d.addColorStop(.4,'rgba(214,226,255,.45)');d.addColorStop(.7,'rgba(214,226,255,0)');}
      else{d.addColorStop(0,'#fff');d.addColorStop(.08,'#fff');d.addColorStop(.2,'rgba('+rgb+',.75)');d.addColorStop(.45,'rgba('+rgb+',.18)');d.addColorStop(.7,'rgba('+rgb+',0)');}
      g.fillStyle=d;g.beginPath();g.arc(64,64,64,0,PI2);g.fill();
      return c;
    });
  }
  function ciel_(g,c,t,larg,haut,r){
    g.clearRect(0,0,c.width,c.height);
    var l=c.__points||[];
    for(var i=0;i<l.length;i++){
      var q=l[i],cote=q.lune?.42*larg:q.t*larg/100,p=c.__fixe?.5:vague_(cycle_(t,q.d,q.r)),e=(.7+.45*p)*cote;
      g.globalAlpha=.12+.88*p;
      g.drawImage(astre_(q.c,q.lune),(q.x/100*larg-e/2)*r,(q.y/100*haut-e/2)*r,e*r,e*r);
    }
    g.globalAlpha=1;
  }
  var FLAMME=[[0,.92],[.11,.66],[.19,.86],[.31,.72],[.44,1],[.57,.6],[.66,.9],[.78,.76],[.89,.97],[1,.92]];
  function bougie_(){
    return cache_('bougie',function(){
      var c=toile_(160,208),g=c.getContext('2d');
      g.shadowColor='rgba(255,150,40,.75)';g.shadowBlur=40;g.fillStyle='#ffc451';
      g.beginPath();g.ellipse(80,104,28,42,0,0,PI2);g.fill();g.fill();
      return c;
    });
  }
  function bougies_(g,c,t,larg,haut,r){
    g.clearRect(0,0,c.width,c.height);
    var l=c.__points||[];
    for(var i=0;i<l.length;i++){
      var q=l[i],w=q.t*larg/100,p=cycle_(t,q.d,q.r),k=1;
      while(k<FLAMME.length-1&&p>FLAMME[k][0])k++;
      var a=FLAMME[k-1],b=FLAMME[k];
      g.globalAlpha=a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]);
      var e=w/56;
      g.drawImage(bougie_(),(q.x/100*larg-80*e)*r,(q.y/100*haut-104*e)*r,160*e*r,208*e*r);
    }
    g.globalAlpha=1;
  }

  /* ---------- jour : animaux et oiseaux ---------- */
  var IMAGES=8,CYCLES={lapin:1,renard:1,cerf:1,mouton:1,ecureuil:1,oiseau:.68,rouge:.68,papillon:.32};
  /* Pattes, ailes et battements vivaient dans le dessin SVG : on en prépare 8 poses (animation arrêtée à un instant donné). */
  function poses_(genre){
    return cache_('f'+genre,function(){
      var dessins=(window.__SOREAL_IDLE_NGU_FAUNE_V1__||{}).dessins||{},brut=String(dessins[genre]||'').replace(/^url\("data:image\/svg\+xml,/,'').replace(/"\)$/,''),svg=decodeURIComponent(brut);
      var vb=(/viewBox="0 0 (\d+) (\d+)"/.exec(svg)||[0,80,60]),l=[];
      for(var i=0;i<IMAGES;i++){
        var x=(CYCLES[genre]*i/IMAGES).toFixed(3);
        var regle='.a,.w,.p{animation-play-state:paused}.a,.w,.p{animation-delay:-'+x+'s}.a.b{animation-delay:-'+(Number(x)+.5).toFixed(3)+'s}';
        var img=new Image();
        img.__points={};
        img.src='data:image/svg+xml,'+encodeURIComponent(svg.replace('<svg ','<svg width="'+(vb[1]*2)+'" height="'+(vb[2]*2)+'" ').replace('</style>',regle+'</style>'));
        l.push(img);
      }
      return l;
    });
  }
  function doux_(p){return p*p*(3-2*p);}
  function chemin_(p,points){
    var n=points.length-1,i=Math.min(n-1,Math.floor(p*n)),f=doux_(p*n-i);
    return points[i]+(points[i+1]-points[i])*f;
  }
  function faune_(g,c,t,larg,haut,r,vie){
    var sales=c.__sales||(c.__sales=[]),i;
    for(i=0;i<sales.length;i++)g.clearRect(sales[i][0],sales[i][1],sales[i][2],sales[i][3]);
    sales.length=0;
    var l=c.__liste||[];
    for(i=0;i<l.length;i++){
      var a=l[i];
      if(a.n>vie)continue;
      var w=a.l*larg/100,h=w/a.f,p=c.__fixe?0:cycle_(t,a.d,a.r),x,y=a.y/100*haut-h,sens=a.s;
      if(a.sol){
        var aller=p<.5,u=aller?p*2:(p-.5)*2;
        x=(aller?a.a+(a.z-a.a)*u:a.z+(a.a-a.z)*u)*larg/100;
        if(!aller)sens=-a.s;
        if(!c.__fixe){
          if(a.genre==='lapin'||a.genre==='ecureuil'){var s=(t%.62)/.62;y-=h*.38*(s<.45?doux_(s/.45):doux_((1-s)/.55));}
          else y-=h*.03*vague_((t%1)/1);
        }
      }else{
        x=(a.a+(a.z-a.a)*p)*larg/100;
        if(!c.__fixe){
          if(a.genre==='papillon'){var v=(t%2.3)/2.3;x+=w*chemin_(v,[0,.6,.1,-.55,0]);y+=h*chemin_(v,[0,-.9,-.2,-.8,0]);}
          else y+=h*(vague_((t%6.8)/6.8)*.9-.45);
        }
      }
      var img=poses_(a.genre)[c.__fixe?0:Math.floor((t%CYCLES[a.genre])/CYCLES[a.genre]*IMAGES)%IMAGES];
      if(!img.complete||!img.naturalWidth)continue;
      var lp=Math.round(w*r),hp=Math.round(h*r),points=img.__points[lp];   /* une image par taille : les animaux d'une même espèce n'ont pas la même */
      if(!points){points=img.__points[lp]=toile_(lp,hp);points.getContext('2d').drawImage(img,0,0,lp,hp);}
      g.setTransform(sens<0?-1:1,0,0,1,(sens<0?x+w:x)*r,y*r);
      g.drawImage(points,0,0);
      sales.push([Math.floor(x*r)-2,Math.floor(y*r)-2,Math.ceil(w*r)+4,Math.ceil(h*r)+4]);
    }
    g.setTransform(1,0,0,1,0,0);
  }
  /* ---------- jour : nuages (quand aucune énergie n'est placée) ; ils s'écartent et s'effacent en 3 s dès qu'il y en a ---------- */
  function banc_(k){return cache_('b'+k,function(){var i=new Image();i.src='/img/nuage-ngu-f'+k+'-v1.webp';return i;});}
  function nuages_(g,c,t,larg,haut,r,parti,maintenant){
    if(c.__parti!==parti){c.__depuis=c.__parti===undefined?-1e9:maintenant;c.__parti=parti;c.__fini=false;}
    if(c.__fini)return;
    var age=(maintenant-c.__depuis)/1000;
    /* Dérive de quelques pixels par seconde : 12 images par seconde suffisent, sauf pendant que les nuages s'en vont ou reviennent. */
    if(age>4&&c.__dernier&&maintenant-c.__dernier<80)return;
    c.__dernier=maintenant;
    g.clearRect(0,0,c.width,c.height);
    var l=c.__liste||[],cqw=larg/100,pas=Math.max(11*cqw,84);
    for(var i=0;i<l.length;i++){
      var n=l[i],q=Math.max(0,Math.min(1,(age-n.r)/3)),e=doux_(q),v=parti?e:1-e;
      if(v>=1)continue;
      var w=n.w*larg/100,h=w*5/8,x=n.x*larg/100+n.dx*cqw*v,y=(n.k-1)*pas+n.dy*cqw-4*cqw*v,z=1+.35*v;
      if(!c.__fixe)x+=w*(vague_(cycle_(t,n.d*2,0))*.06-.03);
      if(y+h*z<0||y-h>haut)continue;
      var img=banc_(n.f);
      if(!img.complete||!img.naturalWidth){c.__dernier=0;continue;}
      g.globalAlpha=1-v;
      g.setTransform((n.miroir?-1:1)*r*z,0,0,r*z,(x+w/2)*r,(y+h/2)*r);
      g.drawImage(img,-w/2,-h/2,w,h);
    }
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
    if(parti&&age>5.2){g.clearRect(0,0,c.width,c.height);c.__fini=true;}
  }

  /* Taille et visibilité : relues au plus deux fois par seconde (une lecture de mise en page à chaque image coûterait ce que la toile fait gagner). */
  /* « À l'écran » : signalé par le navigateur dès qu'une toile approche (300 px avant), pour qu'un tuyau ne reste jamais vide pendant le défilement. */
  var veille=window.IntersectionObserver?new window.IntersectionObserver(function(entrees){entrees.forEach(function(e){e.target.__proche=e.isIntersecting;e.target.__mesure=0;});},{rootMargin:'300px'}):null;
  function mesurer_(c,maintenant){
    if(veille&&!c.__suivi){c.__suivi=true;veille.observe(c);}
    if(c.__proche===false){c.__vu=false;return;}
    if(c.__mesure&&maintenant-c.__mesure<500)return;
    c.__mesure=maintenant;
    var cadre=c.parentNode,b=cadre.getBoundingClientRect();
    var l=cadre.clientWidth,h=cadre.clientHeight,r=Math.min(2,window.devicePixelRatio||1);
    c.__vu=l>0&&h>0&&b.bottom>-350&&b.top<(window.innerHeight||800)+350;
    if(!c.__vu)return;
    if(c.__l!==l||c.__h!==h||c.__r!==r){c.__l=l;c.__h=h;c.__r=r;c.width=Math.round(l*r);c.height=Math.round(h*r);c.__vide=true;c.__ciel=0;c.__sales=[];c.__fini=false;c.__dernier=0;}
  }

  var fixe=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  function dessiner(racine,maintenant){
    var l=racine.getElementsByClassName('nl-toile');
    if(!l.length)return;
    var immobile=Boolean(fixe&&fixe.matches),t=immobile?0:maintenant/1000,magie=racine.getAttribute('data-nl-magie')==='1',ouvert=racine.getAttribute('data-nl-ouvert')==='1',vie=Number(racine.getAttribute('data-nl-vie'))||0;
    for(var i=0;i<l.length;i++){
      var c=l[i],genre=c.getAttribute('data-nl-toile'),barre=null;
      if(genre==='tube'){
        barre=c.__barre&&c.__barre.isConnected?c.__barre:(c.__barre=c.closest('.nl-barre'));
        if(!barre||barre.parentNode.parentNode.hidden)continue;
        var actif=barre.classList.contains('actif');
        if(!actif&&(barre.getAttribute('data-nl-res')==='magic'||!barre.hasAttribute('data-nl-nuage')))continue;
      }else if(genre==='faune'){if(!ouvert)continue;}
      else if(genre!=='nuages'&&!magie)continue;
      mesurer_(c,maintenant);
      if(!c.__vu)continue;
      var g=c.__g||(c.__g=c.getContext('2d'));
      if(genre==='tube'){
        g.globalCompositeOperation='source-over';
        if(barre.classList.contains('pleine')){
          if(barre.getAttribute('data-nl-res')==='magic'){cap_(g,c,t,c.__l,c.__r);c.__vide=false;}
          else if(c.__vide===false){g.clearRect(0,0,c.width,c.height);c.__vide=true;}
        }else grappes_(g,c,t,c.__l,c.__r,barre);
      }else if(genre==='faune'){c.__fixe=immobile;faune_(g,c,t,c.__l,c.__h,c.__r,vie);}
      else if(genre==='nuages'){c.__fixe=immobile;nuages_(g,c,t,c.__l,c.__h,c.__r,ouvert,maintenant);}
      else{
        /* Le ciel scintille lentement (2 à 8 s par cycle) : 30 images par seconde suffisent. */
        if(c.__ciel&&maintenant-c.__ciel<32)continue;
        c.__ciel=maintenant;c.__fixe=immobile;
        if(genre==='astres')ciel_(g,c,t,c.__l,c.__h,c.__r);else bougies_(g,c,t,c.__l,c.__h,c.__r);
      }
    }
  }

  window.__SOREAL_IDLE_NGU_TOILE_V1__={dessiner:dessiner,couleurs:couleurs_};
})();
