/* SOREAL IDLE — labos en PIXEL ART animé (essai sur le Labo de la chance ; Norman, 2026-12-25 : « en version dessin, pixel art mais vraiment bien animé », puis « une bonne base pour faire le reste »).
 * Trois socles et un réglage par labo :
 *   labos-pixel-base-v1.js    pixels, volumes, lumière (flaques, paliers tramés, liseré) ;
 *   labos-pixel-pantin-v1.js  le savant (corps, visage) et la ronde (marche, gestes) ;
 *   labos-pixel-<labo>-v1.js  couleurs, cheveux, carrure, salle, meubles, lumières, parcours, gestes ;
 *   ce fichier                assemble, fait tourner le tout dans un Worker et branche les toiles de la page.
 * La scène est décrite en 240 x 204 unités et rastérisée à la taille réelle de la carte : un pixel du dessin couvre un nombre ENTIER de pixels de l'écran (CSS : image-rendering pixelated).
 * Porte, rideau, grille… (Norman, 2026-12-25) : un labo au repos est FERMÉ ; R.portes[id](G,L) rend peindre(p,t) qui dessine la fermeture par-dessus la salle, p = 0 fermé (tout est caché) … 1 ouvert (rien). Activer ouvre, désactiver joue l'inverse.
 * Ne remplace que les labos enregistrés (__SOREAL_IDLE_LABOS_ANIM_V1__). Chargé à la première ouverture du menu (groupe « labos » de index.html, ce fichier en dernier).
 * Une scène n'est préparée que lorsqu'elle est à peindre ; le Worker et ses scènes (une par labo) restent quand on quitte le menu : le retour est immédiat.
 * Dessin seulement pour un labo au travail et visible ; au repos ou mouvements réduits : une image fixe. Aucun setInterval ni requestAnimationFrame. */
(function(){
  'use strict';
  var R=window.__SOREAL_IDLE_LABOS_PIXEL__;
  if(!R||!R.base||!R.pantin||!R.ronde)return;

  /* la scène d'un labo à une largeur donnée : tout ce qui ne bouge pas est peint une fois */
  function scene_(S,id,W,H){
    var G=S.base(W,H),L=S.labos[id](G),P_=S.pantin(G,L),N=S.ronde(G,L);
    var fond=new G.Feuille(),devant=new G.Feuille(),image=new G.Feuille(),calque=new G.Feuille(),D=N.duree;
    L.peindreDecor(fond);L.peindrePremier(devant);
    var porte=S.portes&&S.portes[id]?S.portes[id](G,L):null,fermee=null;
    function poser(l,lisere,peindre){G.viser(calque);var r=peindre();G.composer(image,calque,l,L.lampeX,lisere);G.vider(calque);G.viser(image);return r;}
    function dessiner(t,p){
      if(porte&&p<=0){if(!fermee){fermee=new G.Feuille();G.viser(fermee);porte(0,0);G.viser(image);}return fermee;}
      var horloge=t;
      image.p.set(fond.p);G.viser(image);
      var P=N.etat(t),q=P.seg,g=q.g,info={nom:g.type==='geste'?g.nom:'',u:q.u,x:g.x,y:g.y};
      t=q.t;
      L.animer(t,D,info);
      var lag=N.retards(t,P),objets=L.objets(t,D,info),i;
      L.cibles(P,info);
      for(i=0;i<objets.length;i++)if(objets[i].y<=P.y)poser(L.lumObjet(objets[i].x,objets[i].y),null,objets[i].peindre);
      /* l'ombre portée, à l'opposé de la lampe */
      var ox=(P.pieds[0][0]+P.pieds[1][0])/2,dec=G.clamp((ox-L.lampeX)/14,-6,6),r=Math.max(9,17-P.saut*0.7);
      G.tache(ox+dec,P.y+1,r+3,4.6,L.ombre,0.78,3);
      var bouche=poser(L.lumPerso(P.x,P.y),L.lisere,function(){return P_.savant(P,L,t,lag);});
      for(i=0;i<objets.length;i++)if(objets[i].y>P.y)poser(L.lumObjet(objets[i].x,objets[i].y),null,objets[i].peindre);
      poser(L.lumPerso(P.x,P.y),null,function(){L.parDessus(P,info);});
      /* la marche : un peu de poussière sous le pied qui se pose */
      if(P.marche>0.6&&g.type==='aller'){var s=N.parcouru(g,info.u),lp=g.lg/g.pas,v=(s/lp)%1;if(v<0.4){var pf=P.pieds[Math.floor(s/lp+1)%2];[-1,1].forEach(function(d){G.teinte(pf[0]+d*(5+v*9),pf[1]-v*4,G.rgb('#d0a890'),0.7*(1-v*2));G.teinte(pf[0]+d*(4+v*7),pf[1]-v*2,G.rgb('#d0a890'),0.9*(1-v*2));});}}
      L.effets(P,info,t,bouche,objets);
      G.coller(image,devant);
      if(porte&&p<1)porte(p,horloge);
      return image;
    }
    return {dessiner:dessiner,duree:D,fixe:L.instantFixe,segments:N.segments,porte:Boolean(porte)};
  }

  /* la taille du dessin pour une toile de « appareil » pixels de large : un pixel du dessin = k pixels d'écran (entier) */
  function taille_(appareil){
    if(!appareil||appareil<60)appareil=240;
    var k=Math.max(1,Math.floor(appareil/220)),W=Math.max(200,Math.min(440,Math.round(appareil/k)));
    return [W,Math.round(W*268/316)];
  }

  /* ====================== le Worker ====================== */
  function ouvrier_(S,scene_){
    var toiles={},scenes={},minuterie=0,cachee=false,reduit=false,prochain=0,cout=0,nb=0,prepa=0,DUREE_PORTE=1.5;
    /* la scène n'est préparée (une fois par labo et par largeur) qu'au moment de peindre ; l'ancienne largeur d'un labo est libérée */
    function preparer(x){
      var cle=x.id+':'+x.W,s=scenes[cle];
      if(!s){
        for(var k in scenes)if(k.indexOf(x.id+':')===0)delete scenes[k];
        var t0=performance.now();s=scenes[cle]=scene_(S,x.id,x.W,x.H);prepa=performance.now()-t0;
      }
      x.s=s;x.toile.width=x.W;x.toile.height=x.H;x.donnees=x.g.createImageData(x.W,x.H);x.vue=new Uint32Array(x.donnees.data.buffer);
    }
    function peindre(x,t){
      if(!x.s)preparer(x);
      var t0=performance.now(),s=x.s;
      x.vue.set(s.dessiner(t===undefined?((x.actif||x.ouv>0)&&!reduit?performance.now()/1000%s.duree:s.fixe):t,x.ouv).p);x.g.putImageData(x.donnees,0,0);
      if(!x.actif&&!s.porte){x.g.fillStyle='rgba(10,8,24,.62)';x.g.fillRect(0,0,x.W,x.H);}
      cout+=performance.now()-t0;nb++;x.dessins++;x.sale=false;
    }
    /* une scène déjà en mémoire est reprise tout de suite, même avant que l'observateur ait dit « à l'écran » */
    function reprendre(x){x.s=null;x.sale=true;x.pret=Boolean(scenes[x.id+':'+x.W]);if(x.pret)preparer(x);}
    function vivante(x){return x.vu&&!cachee&&!reduit&&(x.actif||x.ouv>0);}
    /* la porte avance vers l'état voulu ; hors écran ou mouvements réduits, elle y est tout de suite */
    function avancer(x,m){
      var but=x.actif?1:0;
      if(x.vu&&!cachee&&!reduit&&!x.s)preparer(x);
      if(!x.vu||cachee||reduit||!x.s.porte){if(x.ouv!==but)x.sale=true;x.ouv=but;}
      else if(x.ouv!==but){var pas=Math.min(0.1,(m-(x.vuA||m))/1000)/DUREE_PORTE;x.ouv=but?Math.min(1,x.ouv+pas):Math.max(0,x.ouv-pas);}
      x.vuA=x.ouv===but?0:m;
    }
    function battre(){
      minuterie=0;var encore=0;
      for(var n in toiles){var x=toiles[n];if(vivante(x)||x.ouv!==(x.actif?1:0)){avancer(x,performance.now());peindre(x);if(vivante(x)||x.ouv!==(x.actif?1:0))encore++;}}
      if(encore){var m=performance.now();prochain=Math.max(prochain+1000/30,m-4);minuterie=setTimeout(battre,Math.max(0,prochain-m));}
    }
    /* ce qui n'est pas animé est peint une fois quand il change, et seulement s'il est à l'écran (ou déjà en mémoire) */
    function revoir(){
      var encore=false;
      for(var n in toiles){var x=toiles[n],but=x.actif?1:0;
        if((!x.vu||cachee||reduit)&&x.ouv!==but){x.ouv=but;x.sale=true;}
        if(vivante(x)||x.ouv!==but)encore=true;
        else if(x.sale&&!cachee&&(x.vu||x.pret))peindre(x);
      }
      if(encore&&!minuterie){prochain=performance.now();battre();}
      if(!encore&&minuterie){clearTimeout(minuterie);minuterie=0;}
    }
    self.onmessage=function(ev){
      var d=ev.data,x=toiles[d.n];
      if(d.type==='ajouter'){x=toiles[d.n]={toile:d.toile,g:d.toile.getContext('2d'),id:d.id,W:d.W,H:d.H,actif:d.actif,ouv:d.ouv,vu:!d.oeil||d.ouv!==(d.actif?1:0),dessins:0};reprendre(x);}
      else if(d.type==='retirer'){delete toiles[d.n];}
      else if(d.type==='taille'&&x){if(x.W!==d.W){x.W=d.W;x.H=d.H;reprendre(x);}}
      else if(d.type==='actif'&&x){x.actif=d.actif;x.sale=true;}
      else if(d.type==='vu'&&x){x.vu=d.vu;if(d.vu)x.sale=true;}
      else if(d.type==='page'){cachee=d.cachee;reduit=d.reduit;for(var m in toiles)toiles[m].sale=true;}
      else if(d.type==='instant'){for(var k in toiles)peindre(toiles[k],d.t);return;}
      else if(d.type==='bilan'){var b={},tl={};for(var n in toiles){b[n]=toiles[n].dessins;tl[n]=toiles[n].W+'x'+toiles[n].H;}self.postMessage({pixel:b,tailles:tl,enMarche:Boolean(minuterie),msParImage:nb?+(cout/nb).toFixed(2):0,msPreparation:+prepa.toFixed(1),scenes:Object.keys(scenes)});return;}
      revoir();
    };
  }
  function source_(){
    var labos=Object.keys(R.labos).map(function(id){return JSON.stringify(id)+':('+R.labos[id].toString()+')';}).join(',');
    return '('+ouvrier_.toString()+')({base:('+R.base.toString()+'),pantin:('+R.pantin.toString()+'),ronde:('+R.ronde.toString()+'),labos:{'+labos+'},portes:{'+Object.keys(R.portes||{}).map(function(id){return JSON.stringify(id)+':('+R.portes[id].toString()+')';}).join(',')+'}},('+scene_.toString()+'));';
  }

  /* ====================== la page ====================== */
  var autre=window.__SOREAL_IDLE_LABOS_ANIM_V1__||null;
  var ouvrier=null,suivies=[],numero=0,oeil=null,regle=null,ecoutes=false;
  /* dernier état montré de chaque labo : si la page recrée la toile au moment du clic, la porte joue quand même */
  var dernier={};
  function a_(id){return Object.prototype.hasOwnProperty.call(R.labos,id);}
  function reduit_(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(_e){return false;}}
  function envoyerPage_(){if(ouvrier)ouvrier.postMessage({type:'page',cachee:Boolean(document.hidden),reduit:reduit_()});}
  function entree_(el){for(var i=0;i<suivies.length;i++)if(suivies[i].el===el)return suivies[i];return null;}
  /* la largeur réelle de la toile, en pixels d'écran */
  function largeur_(el){return Math.round((el.clientWidth||(el.parentNode&&el.parentNode.clientWidth)||0)*(window.devicePixelRatio||1));}
  function creer_(){
    if(ouvrier)return ouvrier;
    try{
      if(typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof HTMLCanvasElement!=='undefined'&&HTMLCanvasElement.prototype.transferControlToOffscreen){
        ouvrier=new Worker(URL.createObjectURL(new Blob([source_()],{type:'text/javascript'})));
        ouvrier.onmessage=function(e){window.__SOREAL_IDLE_LABOS_PIXEL_BILAN__=e.data;};
        if(!ecoutes){
          ecoutes=true;
          document.addEventListener('visibilitychange',envoyerPage_);
          try{window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',envoyerPage_);}catch(_e){}
          if(typeof IntersectionObserver==='function')oeil=new IntersectionObserver(function(liste){liste.forEach(function(m){var e=entree_(m.target);if(e&&ouvrier)ouvrier.postMessage({type:'vu',n:e.n,vu:m.isIntersecting});});});
          if(typeof ResizeObserver==='function')regle=new ResizeObserver(function(liste){liste.forEach(function(m){var e=entree_(m.target);if(!e||!ouvrier)return;var l=largeur_(e.el);if(!l)return;var t=taille_(l);ouvrier.postMessage({type:'taille',n:e.n,W:t[0],H:t[1]});});});
        }
        envoyerPage_();
      }
    }catch(_e){ouvrier=null;}
    return ouvrier;
  }
  /* sans Worker ni toile hors écran : une image fixe, redessinée seulement quand le labo change d'état */
  function fixe_(el){
    var g=el.getContext('2d');if(!g)return;
    var t=taille_(largeur_(el)),s=scene_(R,el.getAttribute('data-labo-anim'),t[0],t[1]);
    el.width=t[0];el.height=t[1];
    el.__laboFixe=function(){
      var d=g.createImageData(t[0],t[1]);new Uint32Array(d.data.buffer).set(s.dessiner(s.fixe,el.getAttribute('data-etat')==='on'?1:0).p);g.putImageData(d,0,0);
      if(el.getAttribute('data-etat')!=='on'&&!s.porte){g.fillStyle='rgba(10,8,24,.62)';g.fillRect(0,0,t[0],t[1]);}
    };
    el.__laboFixe();
  }
  function purger_(){
    suivies=suivies.filter(function(e){
      if(e.el.isConnected)return true;
      if(oeil)oeil.unobserve(e.el);
      if(regle)regle.unobserve(e.el);
      if(ouvrier)ouvrier.postMessage({type:'retirer',n:e.n});
      return false;
    });
  }
  function brancher(el){
    if(!el){if(ouvrier)setTimeout(purger_,0);if(autre)autre.brancher(el);return;}
    var id=el.getAttribute('data-labo-anim');
    if(!a_(id)){if(autre)autre.brancher(el);return;}
    var actif=el.getAttribute('data-etat')==='on';
    if(el.__laboBranche){
      var deja=entree_(el);
      if(deja){if(deja.actif!==actif&&ouvrier){deja.actif=actif;dernier[id]=actif;ouvrier.postMessage({type:'actif',n:deja.n,actif:actif});}}
      else if(el.__laboFixe)el.__laboFixe();
      return;
    }
    if(!el.getContext)return;
    el.__laboBranche=true;
    var w=creer_();
    if(!w){fixe_(el);return;}
    var n=++numero,t=taille_(largeur_(el)),hors=el.transferControlToOffscreen();
    suivies.push({el:el,n:n,actif:actif});
    var avant=Object.prototype.hasOwnProperty.call(dernier,id)?dernier[id]:actif;dernier[id]=actif;
    w.postMessage({type:'ajouter',n:n,id:id,toile:hors,W:t[0],H:t[1],actif:actif,ouv:avant?1:0,oeil:Boolean(oeil)},[hors]);
    if(oeil)oeil.observe(el);
    if(regle)regle.observe(el);
  }

  R.scene=scene_;R.taille=taille_;
  window.__SOREAL_IDLE_LABOS_ANIM_V1__={
    a:function(id){return a_(id)||Boolean(autre&&autre.a(id));},
    brancher:brancher,
    bilan:function(){if(ouvrier)ouvrier.postMessage({type:'bilan'});if(autre)autre.bilan();},
    instant:function(t,id){if(a_(id||'drop')&&ouvrier)ouvrier.postMessage({type:'instant',t:t});if(autre)autre.instant(t,id);}
  };
})();
