/*
 * Jeu local (Norman, 2026-10-19 : « je veux que le jeu soit totalement local et qu'il envoie seulement des infos au serveur »).
 * Les actions de jeu sont calculées DANS la page par le même moteur que le serveur (Web Worker moteur-local-worker-v1.js, SQLite en mémoire) :
 * plus d'attente de confirmation, plus de recalage. Le serveur garde le chat, les classements, « En direct », les comptes et la sauvegarde ;
 * il reçoit la progression toutes les 10 s (si quelque chose a changé) et à la fermeture de la page (modules/../src/idle-local-sync-v1.js).
 * Interrupteur d'essai : ?local=1 dans l'adresse l'active sur cet appareil, ?local=0 le coupe. Si le moteur local ne démarre pas, le jeu reste en mode serveur.
 */
(function(){
  "use strict";
  const CLE="soreal_idle_moteur_local_v1";
  const LOCALES={
    obtenirEtatSorealIdle:1,synchroniserSorealIdle:1,obtenirEtatBoutiqueSorealIdle:1,agirProgressionSorealIdle:1,definirAllocationsEntrainementSorealIdle:1,
    definirAutoBossSuivantSorealIdle:1,definirCombatBossSorealIdle:1,marquerVusSorealIdle:1,demarrerPartieSorealIdle:1,definirOrdreMenusSorealIdle:1,renaitreSorealIdle:1,
    sauvegarderDispositionInventaireSorealIdle:1,selectionnerBossSorealIdle:1,enregistrerClicsSorealIdle:1,definirClassementVisibleSorealIdle:1,nukerBossSorealIdle:1
  };
  /* Anciennes opérations retirées du protocole le 2026-11-30 (protocole 2, audit des 18 stubs) : le moteur local répond comme avant (« ancienne mécanique désactivée », idle-sqlite-runtime.js, IDLE_OPERATIONS_RETIREES_V1) sans aller jusqu'au serveur : un appel venu d'un vieux morceau de page ne change rien pour le joueur. */
  ["acheterAmelioration","acheterAmeliorations","acheterEntrainement","acheterEntrainements","acheterSort","acheterSorts","agrandirInventaire","agrandirInventairePlusieurs","ameliorerEquipementForge","ameliorerEquipementsForge","combattreAventure","definirCombatAutoAventure","equiperObjets","fusionnerObjet","fusionnerObjets","lancerSort","recyclerObjet","recyclerObjets"].forEach(function(n){LOCALES[n+"SorealIdle"]=1;});

  /* Opérations qui restent au serveur mais MODIFIENT la ligne du joueur (administration, partie d'essai, changement de pseudo : le profil copié dans la page doit être rechargé) : avant, on envoie ce que la page a de neuf ; après, on recharge la page pour repartir de l'état du serveur. */
  const MODIFIENT_LE_JOUEUR={annulerVictoireTitanAdminSorealIdle:1,crediterExpAdminSorealIdle:1,retirerRecordCombatLongAdminSorealIdle:1,reinitialiserCompteCompletSorealIdle:1,preparerPartieTestSorealIdle:1,copierPartieASurBSorealIdle:1,definirPartieDevSorealIdle:1,definirPseudoSorealIdle:1};
  /* Application Android hors ligne (2026-11-01) : l'envoi passe par le service worker du téléphone, qui relit le classeur et réexporte toute sa base dans IndexedDB à chaque fois. 30 s au lieu de 10 s ; la fermeture, le passage en arrière-plan et le bouton « Envoyer ma partie » envoient toujours tout de suite. */
  const EST_APK_ENVOI=(function(){try{return typeof window.AndroidSoreal!=="undefined"&&window.AndroidSoreal!==null;}catch(_){return false;}})();
  const INTERVALLE_ENVOI_MS=EST_APK_ENVOI?30000:10000;
  const DELAI_ENVOI_MS=20000;
  let delaiEnvoi=0;

  /*
   * ACTIF PAR DÉFAUT pour tous les joueurs (Norman, 2026-10-19). Coupé seulement : (1) par un choix explicite de l'appareil (?local=0, enregistré), (2) si le navigateur ne sait pas faire
   * tourner le moteur (pas de Worker, de WebAssembly ni d'IndexedDB), (3) par l'interrupteur général du serveur (l'export répond alors « IDLE_LOCAL_DESACTIVE » : la page retombe sur le
   * mode serveur) ou si le moteur ne démarre pas. Dans tous ces cas le jeu continue en mode serveur, comme avant.
   */
  let actifCache=null;
  function capable(){
    try{return typeof Worker==="function"&&typeof WebAssembly==="object"&&typeof indexedDB==="object"&&indexedDB!==null;}catch(_){return false;}
  }
  function actif(){
    if(actifCache!==null)return actifCache;
    let v="";
    try{
      const q=new URLSearchParams(location.search||"").get("local");
      /* `?local=0` ne vaut que pour CETTE page : il n'est plus enregistré. Les préférences `soreal_idle_*` sont liées au compte (règle n°6) : un « 0 » enregistré une fois sur un appareil de test coupait le jeu local
         sur TOUS les appareils du joueur sans qu'il le sache. Un « 0 » déjà enregistré est effacé. */
      if(localStorage.getItem(CLE)==="0")localStorage.removeItem(CLE);
      v=q==="0"?"0":"";
    }catch(_){}
    actifCache=v!=="0"&&capable();
    return actifCache;
  }

  /* Sauvegarde sur l'appareil (IndexedDB) : la dernière ligne du joueur et les événements pas encore reçus par le serveur. Au démarrage, si elle est plus récente
     que celle du serveur (page fermée avant l'envoi), c'est elle qui est reprise et renvoyée : aucune progression perdue. */
  /*
   * Délais (Norman, 2026-10-21 : « quand je lance SOREAL IDLE depuis l'exe, ça charge « Connexion à SOREAL IDLE » mais rien ne s'affiche ; dans Chrome ça fonctionne directement ») : dans une fenêtre intégrée (l'application de bureau de SOREAL TV), une base de l'appareil
   * ou un Worker peut ne JAMAIS répondre (stockage bloqué dans un cadre d'un autre site) : le jeu attendait sans fin la fin du démarrage du moteur. Chaque attente est maintenant bornée ; passé le délai, le moteur local est abandonné
   * et le jeu continue en mode serveur, comme avant.
   */
  function avecDelai(promesse,ms,code){
    return new Promise(function(ok,ko){
      const t=setTimeout(function(){ko(new Error(code));},ms);
      promesse.then(function(v){clearTimeout(t);ok(v);},function(e){clearTimeout(t);ko(e);});
    });
  }
  function bd(){
    return avecDelai(new Promise(function(ok,ko){
      try{
        const r=indexedDB.open("soreal_idle_moteur_local_v1",1);
        r.onupgradeneeded=function(){r.result.createObjectStore("kv");};
        r.onsuccess=function(){ok(r.result);};
        r.onerror=function(){ko(r.error);};
        r.onblocked=function(){ko(new Error("IDB_BLOQUEE"));};
      }catch(e){ko(e);}
    }),4000,"IDB_LENTE");
  }
  async function kv(mode,cle,valeur){
    try{
      const db=await bd();
      return await avecDelai(new Promise(function(ok){
        const tx=db.transaction("kv",mode==="lire"?"readonly":"readwrite"),st=tx.objectStore("kv");
        const r=mode==="lire"?st.get(cle):mode==="ecrire"?st.put(valeur,cle):st.delete(cle);
        tx.oncomplete=function(){db.close();ok(mode==="lire"?r.result:true);};
        tx.onerror=tx.onabort=function(){db.close();ok(null);};
      }),4000,"IDB_LENTE");
    }catch(_){return null;}
  }
  /* Copies écartées : les 3 dernières sont gardées (« :ecartee » la plus récente, puis « -1 », « -2 ») ; un nouvel écartement décale les précédentes au lieu de les détruire (audit anti-rollback R3, 2026-10-21). */
  function recordBossPlusBas(copie,serveur){try{const r=function(t){const o=JSON.parse(t);return Number(o&&o.metaNgu&&o.metaNgu.records&&o.metaNgu.records.highestBoss)||0;};return r(copie)<r(serveur);}catch(_){return false;}}
  async function ecarter(rec){
    const base=cleSauve+":ecartee";
    const p1=await kv("lire",base+"-1"),p0=await kv("lire",base);
    if(p1===null||p0===null)return false;   /* lecture en échec : rien n'est décalé, on ne risque pas d'écraser une copie déjà écartée */
    if(p1&&!(await kv("ecrire",base+"-2",p1)))return false;
    if(p0&&!(await kv("ecrire",base+"-1",p0)))return false;
    return Boolean(await kv("ecrire",base,rec));
  }
  /* Copie de l'appareil pas encore lue ou pas encore mise à l'abri (base lente, bloquée, pleine) : tant que c'est le cas, on n'écrit ni n'efface rien dans la clé de la partie (audit anti-rollback S1 et S5, 2026-10-21). */
  let copieEnAttente=false;
  async function resoudreCopie(){
    const rec=await kv("lire",cleSauve);
    if(rec===null)return false;
    if(rec&&Array.isArray(rec.cells)){
      if(!(await ecarter(rec)))return false;
      if(!(await kv("effacer",cleSauve)))return false;
    }
    copieEnAttente=false;
    return true;
  }
  /*
   * DEUX APPAREILS (Norman, 2026-12-03 : un collègue entre son PC et son téléphone ; « lui proposer les 2 sauvegardes et qu'il choisisse »). La copie de l'appareil retient de quelle progression du serveur elle descend (base) et si des actions n'y sont pas
   * encore envoyées (actions). Si un AUTRE appareil a écrit depuis, la date ne décide plus (un onglet resté ouvert date sa vieille partie de « maintenant » en se fermant) : sans action inédite le serveur est repris, sinon le joueur choisit.
   * La partie non retenue n'est jamais détruite. « baseServeur » = progression du serveur dont descend la partie de cette page ; « joue » = actions pas encore reçues ; « choixAEnvoyer » = le joueur a choisi la partie de l'appareil.
   */
  let baseServeur=0,joue=false,choixAEnvoyer=false;
  const OPS_SANS_ENJEU={obtenirEtatSorealIdle:1,synchroniserSorealIdle:1,obtenirEtatBoutiqueSorealIdle:1,battementSorealIdle:1,marquerVusSorealIdle:1,enregistrerClicsSorealIdle:1};
  function statsDe(cells){
    let o={};try{o=JSON.parse(cells[37])||{};}catch(_){}
    const r=(o.metaNgu&&o.metaNgu.records)||{};
    return{record:Number(r.highestBoss)||0,temps:Number(r.playSeconds)||0,renaissances:Number(cells[24])||0,boss:Number(cells[14])||0};
  }
  function differentes(a,b){const x=statsDe(a),y=statsDe(b);return x.renaissances!==y.renaissances||x.boss!==y.boss||x.record!==y.record;}
  /* "appareil" | "serveur" | "" (pas de doute : la règle habituelle s'applique) | "demander" */
  function departager(rec,exp,srv,refServeurMs){
    if(rec.choix===true)return "appareil";
    const base=Number(rec.base)||0,srvAt=Number(exp.progressionAt)||0,auteur=String(exp.progressionAppareil||"");
    if(base>0){
      if(!(srvAt>0)||srvAt===base||auteur===rec.appareil)return "";
      if(auteur==="__restauration__")return "serveur";
      return rec.actions===true?"demander":"serveur";
    }
    /* Copie écrite avant cette version (sans base) : on ne demande que si elle allait gagner ET que les deux parties diffèrent. */
    return enMs(rec.cells[15])>refServeurMs&&differentes(rec.cells,srv)?"demander":"";
  }
  function duree(sec){const m=Math.floor((Number(sec)||0)/60),h=Math.floor(m/60),j=Math.floor(h/24);return j?j+" j "+(h%24)+" h":h?h+" h "+(m%60)+" min":m+" min";}
  function element(balise,style,texte){const e=document.createElement(balise);if(style)e.style.cssText=style;if(texte)e.textContent=texte;return e;}
  /* Écran de choix : montré avant le démarrage du moteur, rien ne tourne tant que le joueur n'a pas répondu. */
  function demanderChoix(rec,srv,srvAt){
    return new Promise(function(ok){
      const fond=element("div","position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;overflow:auto;background:rgba(5,8,18,.96);padding:16px;font-family:inherit");
      fond.id="sorealIdleChoixSauvegardeV1";fond.setAttribute("data-morph-garder","");
      const boite=element("div","max-width:560px;width:100%;margin:auto;color:#e8ecfa;text-align:center");
      boite.appendChild(element("div","font-size:21px;font-weight:700;margin-bottom:8px","Deux parties différentes"));
      boite.appendChild(element("div","font-size:14px;color:#aab3d1;margin-bottom:14px","Cet appareil et un autre ont joué chacun de leur côté. Choisis la partie à garder."));
      const rangee=element("div","display:flex;flex-wrap:wrap;gap:12px;justify-content:center");
      [["appareil","Cet appareil",rec.cells,Number(rec.at)||enMs(rec.cells[15])],["serveur","L’autre appareil",srv,srvAt]].forEach(function(d){
        const s=statsDe(d[2]),carte=element("div","flex:1 1 220px;background:#12182b;border:1px solid #3b4670;border-radius:14px;padding:14px");
        carte.appendChild(element("div","font-size:17px;font-weight:700;margin-bottom:8px",d[1]));
        [["Dernière activité",d[3]>0?new Date(d[3]).toLocaleString(langueTextes()==="en"?"en-GB":"fr-FR"):"?"],["Record de boss",String(s.record||s.boss)],["Boss vaincus",String(s.boss)],["Renaissances",String(s.renaissances)],["Temps de jeu",duree(s.temps)]].forEach(function(l){
          const li=element("div","display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:2px 0");
          li.appendChild(element("span","color:#aab3d1",l[0]));li.appendChild(element("strong","",l[1]));
          carte.appendChild(li);
        });
        const b=element("button","margin-top:10px;width:100%;font:inherit;font-size:15px;font-weight:700;padding:10px;border-radius:10px;border:0;background:#4f7cff;color:#fff;cursor:pointer","Garder cette partie");
        b.type="button";b.setAttribute("data-choix",d[0]);
        b.addEventListener("click",function(){try{fond.remove();}catch(_){}ok(d[0]);});
        carte.appendChild(b);rangee.appendChild(carte);
      });
      boite.appendChild(rangee);
      boite.appendChild(element("div","font-size:12px;color:#8b93ab;margin-top:12px","L’autre partie est gardée de côté pendant 30 jours."));
      fond.appendChild(boite);
      document.body.appendChild(fond);
    });
  }
  /* La partie de l'appareil, remplacée par choix, part aussi au serveur comme sauvegarde SEULE (30 jours, jamais appliquée). Échec : la copie locale écartée reste. */
  async function garderSurServeur(cells){
    try{await avecDelai(fetch("/api/v1/local/push",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+session},body:JSON.stringify({cells:cells,flux:[],gains:[],appareil:appareil,sauvegardeSeule:true})}),DELAI_ENVOI_MS,"SAUVEGARDE_LENTE");}catch(_){}
  }
  async function copiesEcartees(){
    const out=[];
    for(const suffixe of ["",  "-1","-2"]){const c=await kv("lire",cleSauve+":ecartee"+suffixe);if(c&&Array.isArray(c.cells))out.push(c);}
    return out;
  }
  function enMs(v){const n=Number(v);return(Number.isFinite(n)&&String(v).trim()!=="")?n:Date.parse(String(v));}
  let cleSauve="",minuterieSauve=0;
  /* Écrit MAINTENANT la partie sur l'appareil (IndexedDB). Appelé par la minuterie, et sans attendre par le passage en arrière-plan / la fermeture de la page : un grand envoi réseau peut être coupé par le navigateur, cette copie est alors le seul filet (reprise au démarrage suivant). */
  async function sauverCopie(){
    if(!worker||!cleSauve||!vivant)return false;
    try{
      if(copieEnAttente&&!(await resoudreCopie()))return false;
      /* Appareil dépossédé et sans rien d'inédit : ne rien écrire, cette partie n'a plus rien à apporter (elle écraserait celle d'un autre onglet). */
      if(conflit&&!joue)return false;
      const s=await parler({type:"sortant",vider:false});
      if(s&&s.cells)return Boolean(await kv("ecrire",cleSauve,{cells:s.cells,flux:s.flux,gains:s.gains,at:Date.now(),base:baseServeur,appareil:appareil,actions:joue,choix:choixAEnvoyer}));
    }catch(_){}
    return false;
  }
  function programmerSauvegarde(){
    if(minuterieSauve||!worker||!cleSauve)return;
    minuterieSauve=setTimeout(function(){minuterieSauve=0;sauverCopie();},400);
  }

  const appareil="a"+Math.random().toString(36).slice(2)+Date.now().toString(36);
  let depuis=0,conflit=false;
  let ecartInitial=0;
  function ecartServeur(){
    const f=window.__SOREAL_IDLE_ECART_V1__;
    const e=typeof f==="function"?f():null;
    return Number.isFinite(e)?e:ecartInitial;
  }
  let importPartieEnCours=false;
  let worker=null,demarrage=null,vivant=false,sale=false,passif=false,dernierEnvoi=0,enVol=false,session="",numero=0,echec=false,raison="";
  /* Révision de la progression de CETTE page : +1 à chaque action qui modifie la partie. Un envoi porte la révision qu'il contient ; son accusé ne concerne que celle-là (audit anti-rollback, Norman, 2026-10-21). refus = envois que le serveur a reçus mais PAS écrits. */
  let rev=0,refus=0,revAcquittee=0;
  const attentes=new Map();

  function parler(msg){
    return new Promise(function(ok,ko){
      const id=++numero;
      const a={ok:ok,ko:ko,op:msg.operation||msg.type,envoi:performance.timeOrigin+performance.now()};
      /* Garde-fou (audit 2026-11-30, TRV-07) : une opération de jeu qui ne revient pas en 20 s (Worker figé ou tué sans erreur) ne bloque plus la file pour toujours : le moteur est déclaré arrêté, un bandeau le dit et la page se recharge pour reprendre la dernière copie de l'appareil. */
      if(msg.type==="appel"){const t=setTimeout(function(){if(attentes.has(id))moteurArrete();},20000);a.ok=function(v){clearTimeout(t);ok(v);};a.ko=function(e){clearTimeout(t);ko(e);};}
      attentes.set(id,a);
      worker.postMessage(Object.assign({id:id},msg));
    });
  }
  let arretSignale=false;
  /* Le moteur local est perdu en cours de partie : plus de bascule silencieuse sur un état plus ancien du serveur. La dernière copie écrite sur l'appareil (IndexedDB) est reprise au rechargement ; un seul rechargement automatique par minute (jamais de boucle). */
  function moteurArrete(){
    if(arretSignale)return;
    arretSignale=true;
    echec=true;vivant=false;
    attentes.forEach(function(a){a.ko(new Error("MOTEUR_LOCAL_ARRETE"));});attentes.clear();
    try{if(worker)worker.terminate();}catch(_){}
    afficherBandeauSauvegarde("moteurArrete");
    try{
      const k="soreal_idle_moteur_relance_v1",d=Number(sessionStorage.getItem(k)||0);
      if(!d||Date.now()-d>60000){sessionStorage.setItem(k,String(Date.now()));setTimeout(function(){location.reload();},2500);}
    }catch(_){}
  }

  /* Où va le temps d'un appel ? file = attente avant le début du calcul (le Worker traite un appel à la fois), calcul = le moteur, retour = copie du résultat vers la page. Lu par le journal de fluidité ; la durée des synchros règle aussi leur cadence. */
  let emaSyncMs=0;
  /* Coût de rendu côté page (Norman, 2026-11-18 : cadence de synchro adaptée au CPU lent ; profilage : sur un téléphone lent le callback de réponse + redessin dure 250-340 ms, bien plus que le calcul du moteur). Les suites (microtâches) de la réponse — copie, adoption de l'état, redessin synchrone — s'exécutent AVANT le prochain message du canal : la durée entre la réception et ce message est la charge réelle du fil principal. Moyenne glissante ; elle règle la cadence avec celle du calcul. */
  let emaRenduMs=0;
  const canalRendu=typeof MessageChannel==="function"?new MessageChannel():null;
  let debutRendu=0;
  if(canalRendu)canalRendu.port1.onmessage=function(){
    if(!debutRendu)return;
    const d=Math.max(0,performance.now()-debutRendu);debutRendu=0;
    emaRenduMs=emaRenduMs?emaRenduMs*0.8+d*0.2:d;
  };
  function mesurerRendu(t0){
    if(!canalRendu||debutRendu)return;
    debutRendu=t0;canalRendu.port2.postMessage(0);
  }
  function noterMesure(a,mes){
    try{
      const recu=performance.timeOrigin+performance.now();
      const file=Math.max(0,mes.debut-a.envoi),retour=Math.max(0,recu-mes.fin);
      if(a.op==="synchroniserSorealIdle")emaSyncMs=emaSyncMs?emaSyncMs*0.8+mes.calcul*0.2:mes.calcul;
      const D=window.__SOREAL_IDLE_DIAG_V1__;
      if(D&&typeof D.moteurTemps==="function")D.moteurTemps(a.op,file,mes.calcul,retour,mes.spans);
    }catch(_){}
  }

  /*
   * Jeu HORS LIGNE (Norman, 2026-10-28 : « je voulais le jeu totalement en local »). Le dernier export reçu du serveur (compte, catalogue, textes, ligne de la partie) est gardé dans IndexedDB, rangé sous l'empreinte du jeton de session (jamais le jeton
   * lui-même). Sans réseau (aucune réponse HTTP : internet coupé ou trop lent), le moteur démarre avec lui, et avec la copie de la partie la plus récente de l'appareil (même règle que d'habitude : la plus récente gagne). Un refus du serveur
   * (interrupteur général, session refusée) ne déclenche JAMAIS ce repli. Au retour d'internet, l'envoi normal reprend ; si un autre appareil a joué entre-temps, l'écran « Partie reprise sur un autre appareil » apparaît comme d'habitude.
   */
  const CLE_EXPORT="export-dernier";
  async function empreinteJeton(j){
    try{
      const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(String(j)));
      return Array.prototype.map.call(new Uint8Array(h),function(x){return x.toString(16).padStart(2,"0");}).join("").slice(0,32);
    }catch(_){return "l"+String(j).length+":"+String(j).slice(-8);}
  }
  async function exportGarde(jeton){
    try{
      const g=await kv("lire",CLE_EXPORT);
      if(g&&g.export&&g.export.ok&&g.jeton===(await empreinteJeton(jeton)))return g;
    }catch(_){}
    return null;
  }
  function garderExport(jeton,exp){
    /* Sans attendre : le démarrage ne dépend pas de cette écriture. La copie est prise TOUT DE SUITE : plus loin le démarrage fusionne la copie de l'appareil dans la ligne de l'export, et cette fusion ne doit pas être gardée. */
    let copie=null;
    try{copie=JSON.parse(JSON.stringify(exp));}catch(_){return;}
    const ecart=ecartInitial;
    empreinteJeton(jeton).then(function(h){return kv("ecrire",CLE_EXPORT,{jeton:h,export:copie,ecart:ecart,at:Date.now()});}).catch(function(){});
  }
  /* Téléchargement de la partie du serveur au démarrage : on attend jusqu'à 3 minutes (connexion très lente) ; un échec en moins de 15 s = pas de réseau. */
  const LIMITE_EXPORT_MS=180000,DELAI_REFUS_RAPIDE_MS=15000;
  let horsLigne=false;
  async function demarrer(jeton){
    session=jeton;
    const t0=Date.now();
    let rep=null,exp=null;
    try{
      rep=await avecDelai(fetch("/api/v1/local/export?appareil="+encodeURIComponent(appareil)+"&langue="+langueTextes(),{headers:{accept:"application/json",authorization:"Bearer "+jeton}}),LIMITE_EXPORT_MS,"EXPORT_LOCAL_LENT");
      exp=await avecDelai(rep.json(),LIMITE_EXPORT_MS,"EXPORT_LOCAL_LENT");
    }catch(e){
      /* Aucune réponse du serveur : repli sur le dernier export de cet appareil, s'il y en a un pour ce compte, MAIS seulement si l'appareil est vraiment hors ligne (internet coupé : refus immédiat, ou navigator.onLine faux). Une connexion LENTE (Norman, 2026-11-27 : le PC du bureau, très lent, ouvrait dans l'exe SOREAL TV l'ancienne partie gardée au lieu d'attendre celle du serveur ; dans Chrome, sans export gardé, le jeu attendait le serveur) n'ouvre JAMAIS l'ancien export : le jeu attend jusqu'à LIMITE_EXPORT_MS, puis retombe sur le mode serveur, qui lit la vraie partie. */
      const vraimentHorsLigne=(function(){try{return navigator.onLine===false;}catch(_){return false;}})()||Date.now()-t0<DELAI_REFUS_RAPIDE_MS;
      const g=(rep||!vraimentHorsLigne)?null:await exportGarde(jeton);
      if(!g)throw e;
      exp=g.export;rep={ok:true};horsLigne=true;
      ecartInitial=Number(g.ecart)||0;
      try{window.__SOREAL_IDLE_HORS_LIGNE_V1__=true;}catch(_){}
    }
    depuis=Number(exp&&exp.serveurAt)||Date.now();
    /* Écart avec l'horloge du serveur, estimé au milieu de l'aller-retour du téléchargement ; affiné ensuite par les réponses du pont (voir ecartServeur). Hors ligne : le dernier écart mesuré. */
    if(!horsLigne&&exp&&Number(exp.serveurAt)>0)ecartInitial=Number(exp.serveurAt)-(t0+(Date.now()-t0)/2);
    if(!rep.ok||!exp||!exp.ok)throw new Error((exp&&exp.error)||"EXPORT_LOCAL_REFUSE");
    if(!horsLigne)garderExport(jeton,exp);
    try{empreinteTextes=(exp.textes||[]).map(function(t){return t[0]+"@"+t[2];}).join("|");}catch(_){}
    /* Préférences du compte appliquées AVANT de démarrer le moteur : si un autre appareil en a changé, la page se recharge tout de suite (la 1re réception ne vient qu'après le démarrage complet, qui était alors perdu). */
    try{const P=window.__SOREAL_IDLE_PREFS_V1__;if(P&&exp.uiPrefsCompte&&typeof P.appliquer==="function")P.appliquer({nom:exp.uiPrefsCompte.nom,systemes:{uiPrefs:exp.uiPrefsCompte.prefs}});}catch(_){}
    cleSauve="etat:"+String((exp.user&&(exp.joueurs&&exp.joueurs.index!=null?exp.joueurs.index:"")))+":"+String(exp.user&&(exp.user.email||""));
    baseServeur=horsLigne?0:Number(exp&&exp.progressionAt)||0;
    const rec=await kv("lire",cleSauve);
    if(rec===null)copieEnAttente=true;   /* lecture en échec : on ne sait pas s'il y a une copie, on n'y touche pas */
    else if(rec&&Array.isArray(rec.cells)){
      let srv=[];try{srv=JSON.parse(exp.joueurs.ligne);}catch(_){}
      /* Recul à chaque rechargement (audit du démarrage à froid, 2026-11-11) : l'export du serveur LIT l'état avant de renvoyer la ligne, et cette lecture réécrit la colonne 16 (dernière synchro) à « maintenant » : la copie de l'appareil, forcément plus ancienne que cet instant, perdait toujours la comparaison et les dernières secondes de progression pas encore envoyées (Or, niveaux, barres) étaient perdues. La date à comparer est celle de la dernière PROGRESSION reçue (progressionAt : écrite seulement par un envoi accepté, une action passée par le serveur ou une restauration), avec la colonne 16 en repli si le serveur ne la donne pas. */
      const refServeurMs=Number(exp&&exp.progressionAt)>0?Number(exp.progressionAt):enMs(srv[15]);
      /* Garde anti-retour (Sébastien, 2026-11-12 : une vieille copie du 7 novembre, 225 renaissances, a écrasé la partie du serveur à 228) : le nombre de renaissances ne redescend JAMAIS ; une copie qui en compte moins que le serveur est une vieille copie, quelle que soit sa date (colonne 25). */
      let statsIllisible=false;if(typeof rec.cells[37]==='string'&&rec.cells[37]!==''){try{const so=JSON.parse(rec.cells[37]);statsIllisible=!(so&&typeof so==='object'&&!Array.isArray(so));}catch(_){statsIllisible=true;}}   /* audit 2026-11-14 : une copie dont le « Stats JSON » est tronqué (quota plein, fermeture brutale) ne remplace jamais la partie du serveur : mise de côté comme une copie en retard */
      /* Audit Fight Boss (2026-11-27, S1) : une copie issue d'un vieil export garde une date « fraîche » (jeu hors ligne) mais son record de boss (records.highestBoss, jamais remis à 0 par un Rebirth ni un défi) est plus bas que celui du serveur : c'est une vieille copie, elle ne remplace pas la partie (mise de côté, jamais détruite). */
      const copieEnRetard=statsIllisible||Number(rec.cells[24])<Number(srv[24])||recordBossPlusBas(rec.cells[37],srv[37]);
      let verdict=horsLigne||statsIllisible?"":departager(rec,exp,srv,refServeurMs);
      if(verdict==="demander"){
        verdict=await demanderChoix(rec,srv,refServeurMs);
        if(verdict==="appareil")choixAEnvoyer=true;
        else await garderSurServeur(rec.cells);
      }else if(verdict==="appareil")choixAEnvoyer=true;
      if(horsLigne)baseServeur=Number(rec.base)||0;
      if(verdict==="appareil"||(verdict===""&&!copieEnRetard&&enMs(rec.cells[15])>refServeurMs)){
        joue=choixAEnvoyer||rec.actions===true;
        const fusion=rec.cells.slice();
        [0,1,17,18,19].forEach(function(c){fusion[c]=srv[c];});
        exp.joueurs.ligne=JSON.stringify(fusion);
        exp.reprise={flux:rec.flux||[],gains:rec.gains||[]};
        sale=true;rev+=1;
      }else{
        /* Le serveur est plus récent (autre appareil passé depuis) : il fait foi, mais la copie de cet appareil n'est jamais détruite en silence : elle est mise de côté (un seul emplacement) avant d'être retirée de la reprise. */
        if(await ecarter(rec)){if(!(await kv("effacer",cleSauve)))copieEnAttente=true;}
        else copieEnAttente=true;   /* mise de côté non confirmée : la copie d'origine reste en place */
      }
    }
    worker=new Worker("/moteur-local-worker-v1.js?v=1b2827b325");
    worker.onmessage=function(ev){
      const m=ev.data||{},a=attentes.get(m.id);
      if(!a)return;
      attentes.delete(m.id);
      if(m.ok&&m.mesure)noterMesure(a,m.mesure);
      if(m.ok)a.ok(m.resultat);else a.ko(Object.assign(new Error(m.erreur||"MOTEUR_LOCAL"),{code:m.erreur}));
      if(m.ok&&a.op==="synchroniserSorealIdle")mesurerRendu(performance.now());
    };
    worker.onerror=function(){
      if(!vivant){echec=true;attentes.forEach(function(a){a.ko(new Error("MOTEUR_LOCAL_ARRETE"));});attentes.clear();return;}   /* au démarrage : repli sur le serveur comme avant */
      moteurArrete();
    };
    try{if(window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__)window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__(65);}catch(_e){}
    try{
      await avecDelai(parler({type:"init",ecart:ecartServeur(),export:exp,wasmUrl:new URL("/sql-wasm-v1.wasm?v=f3aaaa47b7",location.href).href}),20000,"MOTEUR_LOCAL_DEMARRAGE_LENT");
    }catch(e){
      try{worker.terminate();}catch(_){}
      worker=null;
      throw e;
    }
    vivant=true;
    if(choixAEnvoyer)setTimeout(function(){envoyer(false,true);},0);
    if(horsLigne)afficherBandeauSauvegarde("horsligne");   /* démarré sur le dernier export gardé, pas sur la partie du serveur */
    try{if(window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__)window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__(80);}catch(_e){}
    /* Chronométrage par phase du moteur : demandé seulement à l'administrateur (journal de fluidité). Réessayé quelques fois : le statut d'administrateur n'est connu qu'après les premières réponses. */
    (function demanderSpans(essais){
      try{
        const admin=typeof window.__SOREAL_IDLE_EST_ADMIN_V1__==="function"&&window.__SOREAL_IDLE_EST_ADMIN_V1__()===true;
        if(admin){parler({type:"spans",actif:true}).catch(function(){});return;}
      }catch(_){}
      if(essais>0)setTimeout(function(){demanderSpans(essais-1);},3000);
    })(20);
    window.addEventListener("pagehide",function(){sauverCopie();envoyer(true);});
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){sauverCopie();envoyer(true);}});
    setInterval(function(){envoyer(false);},INTERVALLE_ENVOI_MS);
  }

  /* Autre appareil (ou autre onglet) arrivé après nous : on arrête d'envoyer et on propose de recharger pour reprendre la partie là où elle en est. */
  function afficherConflit(){
    if(document.getElementById("sorealIdleConflitLocalV1"))return;
    const d=document.createElement("div");
    d.id="sorealIdleConflitLocalV1";
    d.style.cssText="position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(5,8,18,.88);padding:20px;font-family:inherit";
    d.innerHTML='<div style="max-width:420px;background:#12182b;border:1px solid #3b4670;border-radius:14px;padding:22px;color:#e8ecfa;text-align:center"><div style="font-size:20px;font-weight:700;margin-bottom:10px">Partie reprise sur un autre appareil</div><div style="font-size:15px;color:#aab3d1;margin-bottom:16px">Cette partie vient d’être ouverte ailleurs. Recharge la page pour la reprendre là où elle en est.</div><button type="button" style="font-size:16px;padding:10px 18px;border-radius:10px;border:0;background:#4f7cff;color:#fff;cursor:pointer" onclick="location.reload()">Recharger</button></div>';
    document.body.appendChild(d);
  }
  /* Audit 2026-11-14 : un refus durable (client plus ancien que la sauvegarde du serveur, état jugé plus ancien) laissait le joueur jouer des heures sans que rien ne parte, sans un mot. Après 6 refus de suite (~1 min), un bandeau l'en prévient ; la copie de l'appareil reste son filet. Ajouté à <body> : hors de la page redessinée (règle n°4). */
  function avertirRefusDurable(){
    if(document.getElementById("sorealIdleRefusDurableV1"))return;
    const d=document.createElement("div");
    d.id="sorealIdleRefusDurableV1";d.setAttribute("role","alert");d.setAttribute("data-morph-garder","");
    d.style.cssText="position:fixed;left:8px;right:8px;bottom:8px;z-index:2147482000;background:#3a1020;color:#ffe3e8;border:2px solid #ff5a76;border-radius:10px;padding:10px 12px;font-size:14px;text-align:center";
    d.textContent="Ta partie n’est plus enregistrée sur le serveur. Recharge la page ; si ça continue, exporte ta partie dans les Réglages.";
    document.body.appendChild(d);
  }
  /* Partie PAS enregistrée sur le serveur (Norman, 2026-11-27 : la session d'un lanceur tombait après 8 h, le jeu local continuait sans rien pouvoir envoyer, et la partie jouée ensuite était perdue au changement d'appareil ; ou le jeu démarrait sur la copie de l'appareil sans le dire). Bandeau permanent, ajouté à <body> (hors de la page redessinée, règle n°4), retiré dès qu'un envoi est accepté. */
  const TEXTES_BANDEAU_SAUVEGARDE={
    session:"⚠️ Ta partie n’est PAS envoyée au serveur : ta connexion a expiré. Ferme puis relance le jeu depuis SOREAL TV (ou reconnecte ton compte) avant de changer d’appareil.",
    moteurArrete:"⚠️ Le moteur du jeu s’est arrêté. Ta partie est gardée sur cet appareil : la page se recharge pour la reprendre.",
    horsligne:"⚠️ Partie ouverte hors ligne : ce n’est peut-être pas ta dernière partie du serveur. Ferme puis relance le jeu avant de continuer à jouer."
  };
  function afficherBandeauSauvegarde(cle){
    try{
      let d=document.getElementById("sorealIdleBandeauSauvegardeV1");
      if(!d){
        d=document.createElement("div");
        d.id="sorealIdleBandeauSauvegardeV1";d.setAttribute("role","alert");d.setAttribute("data-morph-garder","");
        d.style.cssText="position:fixed;left:8px;right:8px;top:8px;z-index:2147482500;background:#3a1020;color:#ffe3e8;border:2px solid #ff5a76;border-radius:10px;padding:10px 12px;font-size:14px;text-align:center";
        document.body.appendChild(d);
      }
      const t=TEXTES_BANDEAU_SAUVEGARDE[cle]||TEXTES_BANDEAU_SAUVEGARDE.session;
      if(d.getAttribute("data-cle")!==cle){
        d.textContent=t;d.setAttribute("data-cle",cle);
        /* Session refusée : un clic recharge le jeu (nouvelle connexion, partie du serveur) ; la page SOREAL TV réduite n'est jamais rechargée toute seule. */
        if(cle==="session"){const b=document.createElement("button");b.type="button";b.textContent="Recharger le jeu";b.style.cssText="display:block;margin:8px auto 0;padding:8px 16px;border-radius:8px;border:0;background:#ff5a76;color:#fff;font:inherit;font-weight:700;cursor:pointer";b.addEventListener("click",function(){try{location.reload();}catch(_){}});d.appendChild(b);}
      }
    }catch(_){}
  }
  function retirerBandeauSauvegarde(){try{const d=document.getElementById("sorealIdleBandeauSauvegardeV1");if(d&&d.parentNode)d.parentNode.removeChild(d);}catch(_){}}
  function retirerRefusDurable(){const d=document.getElementById("sorealIdleRefusDurableV1");if(d&&d.parentNode)d.parentNode.removeChild(d);}
  let compressionPermise=typeof CompressionStream==="function"&&typeof Blob==="function"&&typeof Response==="function";
  async function compresserEnvoi(texte){
    if(!compressionPermise||texte.length<20000)return{corps:texte,compresse:false};
    try{
      const flux=new Blob([texte]).stream().pipeThrough(new CompressionStream("gzip"));
      return{corps:await new Response(flux).blob(),compresse:true};
    }catch(_){compressionPermise=false;return{corps:texte,compresse:false};}
  }
  async function envoyer(fin,forcer){
    /* Une synchro sans action (le joueur laisse tourner) fait avancer la ligne : envoyée au plus une fois par minute, pour les classements. */
    const passifDu=passif&&Date.now()-dernierEnvoi>60000;
    if(conflit||!vivant||!(sale||passifDu||forcer)||enVol&&!fin)return false;
    enVol=true;
    passif=false;dernierEnvoi=Date.now();
    /* Révision contenue dans cet envoi : lue AVANT l'extraction (une action terminée entre-temps est dans l'état extrait mais pas comptée ici : on croit alors la copie de l'appareil plus récente que le serveur, jamais l'inverse). */
    const revEnvoyee=rev;
    try{
      /* Les événements (flux, gains d'EXP) RESTENT dans la file du Worker jusqu'à l'accusé du serveur (message « acquitter ») : un échec réseau ou une réponse perdue ne les perd plus ; le serveur ignore ceux qu'il a déjà. */
      const sortant=await parler({type:"sortant",vider:false});
      /* Dernier numéro d'événement contenu dans CET envoi : l'accusé retire jusque-là, pas « N événements » (réponses dans le désordre). */
      const dernierN=function(l){let m=0;(l||[]).forEach(function(e){if(e&&e.n>m)m=e.n;});return m;};
      const envoyes={flux:sortant.flux||[],gains:sortant.gains||[]};
      sortant.appareil=appareil;sortant.depuis=depuis;sortant.rev=revEnvoyee;
      if(choixAEnvoyer)sortant.choixAppareil=true;
      if(importPartieEnCours)sortant.importPartie=true;
      sale=false;
      /* Délai : un envoi qui ne répond jamais bloquait tous les suivants (enVol restait vrai) ; abandonné, la progression repart à l'envoi suivant (audit anti-rollback S7, 2026-10-21). */
      const ctl=typeof AbortController==="function"?new AbortController():null;
      delaiEnvoi=ctl?setTimeout(function(){try{ctl.abort();}catch(_){}},DELAI_ENVOI_MS):0;
      /* Envoi compressé (audit 2026-11-30, TRV-05) : 54 Ko de JSON deviennent environ 8 Ko. Le serveur reconnaît le gzip à ses octets de tête ; si un envoi compressé est refusé sans raison de session, la compression est coupée pour le reste de la page (l'envoi clair repart tout de suite). */
      const texteEnvoi=JSON.stringify(sortant);
      const corpsEnvoi=await compresserEnvoi(texteEnvoi);
      const enteteEnvoi={"content-type":"application/json",authorization:"Bearer "+session};
      if(corpsEnvoi.compresse)enteteEnvoi["content-encoding"]="gzip";
      const rep=await fetch("/api/v1/local/push",{signal:ctl?ctl.signal:undefined,method:"POST",keepalive:Boolean(fin)&&texteEnvoi.length<60000,headers:enteteEnvoi,body:corpsEnvoi.corps});
      const reponse=await rep.json().catch(function(){return null;});
      if(corpsEnvoi.compresse&&(!reponse||reponse.ok===false&&!reponse.conflit&&rep.status>=400&&rep.status!==401&&rep.status!==403&&rep.status!==429))compressionPermise=false;
      /* Session refusée (expirée ou révoquée) : rien ne part tant qu'elle n'est pas renouvelée ; le signaler tout de suite et en continu. */
      if(rep.status===401||rep.status===403)afficherBandeauSauvegarde("session");
      /* Reçus par le serveur (même si la LIGNE est refusée) : les événements quittent la file du Worker. */
      if(reponse&&reponse.ok&&!reponse.conflit){try{await parler({type:"acquitter",fluxJusqua:dernierN(envoyes.flux.slice(0,Number.isFinite(reponse.fluxTraites)?reponse.fluxTraites:undefined)),gainsJusqua:dernierN(envoyes.gains.slice(0,Number.isFinite(reponse.gainsTraites)?reponse.gainsTraites:undefined))});}catch(_){}}
      if(reponse&&reponse.conflit){conflit=true;sale=false;afficherConflit();}
      else if(!reponse||!reponse.ok)sale=true;
      else if(reponse.ecrit===false){
        /* Le serveur a REÇU l'état mais l'a REFUSÉ (il en détient un plus récent) : ce n'est pas une sauvegarde. La copie de l'appareil reste, l'envoi sera retenté, le refus est signalé. */
        /* Réponses INVERSÉES : si une révision plus récente a déjà été écrite, le refus d'un envoi plus ancien (arrivé après) ne concerne plus la partie actuelle. */
        if(revEnvoyee>=revAcquittee){
          sale=true;refus+=1;if(refus>=6)avertirRefusDurable();
          try{window.__SOREAL_IDLE_DIAG_V1__&&window.__SOREAL_IDLE_DIAG_V1__.signaler("sauvegarde_refusee","révision "+revEnvoyee+" refusée par le serveur ("+refus+")");}catch(_){}
          programmerSauvegarde();
        }
      }
      else{
        revAcquittee=Math.max(revAcquittee,revEnvoyee);refus=0;retirerRefusDurable();retirerBandeauSauvegarde();
        if(Number(reponse.progressionAt)>0)baseServeur=Number(reponse.progressionAt);
        if(sortant.choixAppareil)choixAEnvoyer=false;
        if(rev===revEnvoyee)joue=false;
        if(!sale&&rev===revEnvoyee&&!copieEnAttente)await kv("effacer",cleSauve);
      }   /* écriture confirmée ET aucune action depuis : la copie de l'appareil n'a plus d'utilité */
    }catch(_){sale=true;}
    finally{enVol=false;clearTimeout(delaiEnvoi);}
    return !sale && !conflit;
  }

  /*
   * File des appels au moteur (Norman, 2026-10-20 : « temps de réponse ») : le Worker traite UN appel à la fois ; un clic arrivant pendant une synchro (200 ms sur un gros compte) ou derrière plusieurs synchros en attente
   * devait toutes les attendre. Maintenant : (1) un seul appel à la fois est envoyé, (2) les ACTIONS passent avant les opérations « légères » (synchro, battement, lecture de l'état), (3) des opérations légères identiques
   * encore en attente sont FUSIONNÉES (un seul calcul, tous les appelants reçoivent le résultat). L'ordre entre actions est conservé.
   */
  const OPS_LEGERES={synchroniserSorealIdle:1,battementSorealIdle:1,obtenirEtatSorealIdle:1,obtenirEtatBoutiqueSorealIdle:1};
  const filePriorite=[];let appelEnCours=false;
  function jsonSur(v){try{return JSON.stringify(v);}catch(_){return String(Math.random());}}
  function executerAppel(msg){
    return new Promise(function(ok,ko){
      const lourd=!OPS_LEGERES[msg.operation];
      const cle=lourd?"":msg.operation+"|"+jsonSur(msg.args)+"|"+jsonSur(msg.catalogHashes)+"|"+(msg.langue||"");
      if(!lourd){const ex=filePriorite.find(function(e){return e.cle===cle;});if(ex){ex.suites.push({ok:ok,ko:ko});return;}}
      filePriorite.push({msg:msg,lourd:lourd,cle:cle,suites:[{ok:ok,ko:ko}]});
      pomper();
    });
  }
  function pomper(){
    if(appelEnCours||!filePriorite.length)return;
    let i=filePriorite.findIndex(function(e){return e.lourd;});if(i<0)i=0;
    const e=filePriorite.splice(i,1)[0];
    appelEnCours=true;
    e.msg.ecart=ecartServeur();
    parler(e.msg).then(function(r){appelEnCours=false;e.suites.forEach(function(x){x.ok(r);});pomper();},function(err){appelEnCours=false;e.suites.forEach(function(x){x.ko(err);});pomper();});
  }

  async function appeler(operation,args,catalogHashes,langue,jeton){
    if(!demarrage)demarrage=demarrer(jeton);
    try{await demarrage;}catch(e){echec=true;raison=String(e&&e.message||e).slice(0,120);return null;}   // le moteur local n'a pas démarré : l'appelant retombe sur le serveur
    const r=await executerAppel({type:"appel",ecart:ecartServeur(),operation:operation,args:args,catalogHashes:catalogHashes,langue:langue});
    if(operation==="synchroniserSorealIdle")passif=true;
    else if(operation!=="obtenirEtatSorealIdle"&&operation!=="obtenirEtatBoutiqueSorealIdle"){sale=true;rev+=1;}
    if(!OPS_SANS_ENJEU[operation]&&!conflit)joue=true;
    if(sale)programmerSauvegarde();
    return r;
  }

  /* Cadence des synchros (Norman, 2026-10-19 : « les menus doivent se mettre à jour beaucoup plus vite, plus juste »). Le moteur est dans la page : une synchro coûte ~50 ms dans un Worker, sans réseau. Les limiteurs prévus pour un serveur (4 s en menu vivant, 3 s pour une augmentation, 2 s pour la machine) sont divisés par 10 (150 ms au minimum) en jeu local. */
  window.__SOREAL_IDLE_DELAI_SYNC_V1__=function(ms){
    const ML=window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__;
    /* Jamais plus d'une synchro toutes les 4 fois sa durée : le Worker traite un appel à la fois, des synchros trop rapprochées (172 ms chacune sur un gros compte) faisaient attendre les clics derrière elles. */
    /* Et jamais plus d'une synchro toutes les 3 fois son coût de rendu sur le fil principal : sur un appareil lent, le redessin de chaque réponse (250-340 ms mesurés à ×4) laissait la page sans répit entre deux synchros. Sur un appareil rapide (rendu de quelques ms) rien ne change : le minimum reste 150 ms. */
    return(ML&&ML.actif&&ML.actif())?Math.min(ms,Math.max(150,Math.round(ms/10),Math.round(emaSyncMs*4),Math.round(emaRenduMs*3))):ms;
  };

  /*
   * Textes modifiés par l'administrateur (chroniques et noms de boss, popups) : le moteur local n'a pas la table du serveur, il la reçoit au démarrage (export) et la relit ici (Norman, 2026-10-20 : « j'ai créé une voix pour le boss 99 et c'est toujours l'ancienne qui est lue ;
   * ces voix doivent être instantanément remplacées par les dernières, et le texte aussi »). Appelé tout de suite après chaque enregistrement ou suppression d'un texte par l'administrateur (standalone-bridge.js), puis toutes les minutes pour les autres joueurs.
   * Rien n'est renvoyé au moteur si la liste n'a pas changé (empreinte de la liste : clés + dates de modification).
   */
  /* Langue du joueur : le serveur ne renvoie que les textes d'administrateur de cette langue (écrits en anglais = clés « :en »). Changer de langue recharge la page. */
  function langueTextes(){try{return window.localStorage.getItem("soreal_idle_langue_v1")==="en"?"en":"fr";}catch(_e){return "fr";}}
  let empreinteTextes="";
  async function rafraichirTextes(force){
    if(!vivant)return false;
    const jeton=session;
    if(!jeton)return false;
    const rep=await fetch("/api/v1/local/textes?langue="+langueTextes(),{headers:{accept:"application/json",authorization:"Bearer "+jeton}});
    const d=await rep.json();
    if(!rep.ok||!d||!d.ok||!Array.isArray(d.textes))return false;
    const empreinte=d.textes.map(function(t){return t[0]+"@"+t[2];}).join("|");
    if(!force&&empreinte===empreinteTextes)return false;
    await parler({type:"textes",textes:d.textes});
    empreinteTextes=empreinte;
    return true;
  }
  setInterval(function(){
    if(!vivant||document.hidden)return;
    rafraichirTextes(false).then(function(change){
      if(!change)return;
      /* Les chroniques arrivent avec l'état : une synchro tout de suite pour les montrer, sans attendre la suivante. */
      try{if(typeof window.__SOREAL_IDLE_CALL_V1__==="function")window.__SOREAL_IDLE_CALL_V1__("synchroniserSorealIdle",[]).catch(function(){});}catch(_){}
    }).catch(function(){});
  },60000);

  window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__={
    rafraichirTextes:rafraichirTextes,
    copiesEcartees:copiesEcartees,
    /* Lu par le journal de diagnostic : dit POURQUOI la page joue en mode serveur (aller-retours de 0,5 à 1 s) au lieu du jeu local. */
    /* Diagnostic (administrateur) : la ligne du joueur telle que le moteur la détient, pour reproduire hors de la page un calcul lent sur un compte avancé. */
    exporterLigne:async function(){if(!vivant)return null;const s=await parler({type:"sortant",vider:false});return s&&s.cells?s.cells:null;},
    /* Charge une partie (même format que le fichier d'« Exporter ma partie ») dans le moteur, sans interface : utilisé par la restauration de l'application Android hors ligne (modules/apk-connexion-v1.js). Le rechargement de la page est à la charge de l'appelant. */
    chargerFichier:async function(fichier){
      const valide=fichier&&fichier.format==="soreal-idle-partie-v1"&&Array.isArray(fichier.cells)&&fichier.cells.length===38&&typeof fichier.cells[37]==="string";
      if(!valide)return {ok:false,erreur:"FICHIER_INVALIDE"};
      if(!vivant)return {ok:false,erreur:"MOTEUR_NON_DEMARRE"};
      for(let i=0;i<50&&(enVol||appelEnCours);i+=1)await new Promise(function(r){setTimeout(r,100);});
      const r=await parler({type:"importer",fichier:fichier});
      if(!r||!r.ok)return {ok:false,erreur:String(r&&r.erreur||"erreur")};
      importPartieEnCours=true;sale=true;rev+=1;
      const copieOk=await sauverCopie();
      let envoye=false;
      try{envoye=Boolean(await envoyer(false,true));}catch(_){envoye=false;}
      importPartieEnCours=false;
      return (copieOk||envoye)?{ok:true}:{ok:false,erreur:"SAUVEGARDE_IMPOSSIBLE"};
    },
    etatDiag:function(){return {actif:actif(),capable:capable(),demarre:vivant,echec:echec,raison:raison,conflit:conflit,refus:refus,rev:rev,syncMs:Math.round(emaSyncMs),renduMs:Math.round(emaRenduMs)};},
    actif:function(){return actif()&&!echec;},
    prend:function(operation){return Boolean(LOCALES[operation]);},
    modifieLeJoueur:function(operation){return Boolean(MODIFIENT_LE_JOUEUR[operation]);},
    avantServeur:async function(){if(!vivant)return;for(let i=0;i<50&&enVol;i+=1)await new Promise(function(r){setTimeout(r,100);});await envoyer(false,true);},
    apresServeur:function(){setTimeout(function(){location.reload();},400);},
    appeler:appeler,
    envoyerMaintenant:async function(){for(let i=0;i<50&&enVol;i+=1)await new Promise(function(r){setTimeout(r,100);});return envoyer(false,true);}
  };
  /*
   * Réglages : sauvegarder la partie dans un FICHIER et la recharger (tout le monde). Le chargement remplace la partie du compte (copie de sécurité côté serveur), garde l'identité du compte et reprend EXACTEMENT
   * au moment de la sauvegarde : aucun temps hors ligne n'est compté (idle-partie-fichier-v1.js).
   */
  function etatPartieFichier(html,erreur){const e=document.getElementById("sorealIdlePartieFichierEtatV1");if(e){e.innerHTML=html;e.style.color=erreur?"#ff9d9d":"#8b93ab";}}
  function echapper(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  window.__exporterPartieIdleV1__=async function(bouton){
    if(bouton)bouton.disabled=true;
    try{
      if(!vivant){etatPartieFichier("⚠️ Le jeu local n’est pas démarré : impossible d’exporter pour l’instant.",true);return;}
      etatPartieFichier("Préparation du fichier…",false);
      try{await executerAppel({type:"appel",ecart:ecartServeur(),operation:"synchroniserSorealIdle",args:[session],catalogHashes:undefined,langue:"fr"});}catch(_){}
      const s=await parler({type:"sortant",vider:false});
      if(!s||!s.cells){etatPartieFichier("⚠️ Export impossible : partie introuvable.",true);return;}
      const d=new Date(Number(s.instant)||Date.now());
      const pad=function(n){return String(n).padStart(2,"0");};
      /* Version de sauvegarde de l'état (metaNgu.etatVersion, idle-migrations-v1.js), recopiée dans le fichier ; absente si l'état n'en porte pas encore. */
      let etatVersion=0;try{const meta=JSON.parse(s.cells[37]).metaNgu;const ev=Number(meta&&meta.etatVersion);if(Number.isInteger(ev)&&ev>0)etatVersion=ev;}catch(_){etatVersion=0;}
      const fichier={format:"soreal-idle-partie-v1",version:1,etatVersion:etatVersion>0?etatVersion:undefined,exporteLe:d.toISOString(),serveurAt:Number(s.instant)||Date.now(),nom:String(s.cells[1]||""),cells:s.cells};
      const blob=new Blob([JSON.stringify(fichier)],{type:"application/json"});
      const a=document.createElement("a");
      a.href=URL.createObjectURL(blob);
      a.download="soreal-idle-partie-"+d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes())+".json";
      document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
      etatPartieFichier("✅ Partie enregistrée dans le fichier « "+echapper(a.download)+" ». Garde-le précieusement.",false);
    }catch(e){etatPartieFichier("⚠️ Export impossible : "+echapper(e&&e.message||e),true);}
    finally{if(bouton)bouton.disabled=false;}
  };
  let fichierEnAttente=null;
  window.__choisirPartieIdleV1__=function(){const i=document.getElementById("sorealIdlePartieFichierChoixV1");if(i){i.value="";i.click();}};
  window.__lirePartieIdleV1__=function(input){
    const f=input&&input.files&&input.files[0];
    if(!f)return;
    if(f.size>6*1024*1024){etatPartieFichier("⚠️ Ce fichier est trop gros pour être une partie SOREAL NGU IDLE.",true);return;}
    const lecteur=new FileReader();
    lecteur.onerror=function(){etatPartieFichier("⚠️ Impossible de lire ce fichier.",true);};
    lecteur.onload=function(){
      let o=null;
      try{o=JSON.parse(String(lecteur.result||""));}catch(_){o=null;}
      const ok=o&&o.format==="soreal-idle-partie-v1"&&Array.isArray(o.cells)&&o.cells.length===38&&typeof o.cells[37]==="string";
      if(!ok){fichierEnAttente=null;etatPartieFichier("⚠️ Ce fichier n’est pas une partie SOREAL NGU IDLE valide.",true);return;}
      fichierEnAttente=o;
      const quand=new Date(Number(o.serveurAt)||0);
      etatPartieFichier("Partie du <b>"+echapper(quand.toLocaleString("fr-FR"))+"</b>"+(o.nom?" (joueur « "+echapper(o.nom)+" »)":"")+". Elle <b>remplacera ta partie actuelle</b>, sur cet appareil et sur ton compte (une copie de sécurité de ta partie actuelle est gardée). Elle reprendra exactement là où elle a été sauvegardée, sans temps écoulé. "+
        '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="soreal-idle-expand-button-v25" onclick="window.__chargerPartieIdleV1__(this)">✅ Charger cette partie</button><button type="button" class="soreal-idle-expand-button-v25" onclick="window.__annulerChargementPartieIdleV1__()">Annuler</button></div>',false);
    };
    lecteur.readAsText(f);
  };
  window.__annulerChargementPartieIdleV1__=function(){fichierEnAttente=null;etatPartieFichier("Chargement annulé. Ta partie actuelle n’a pas changé.",false);};
  window.__chargerPartieIdleV1__=async function(bouton){
    if(!fichierEnAttente)return;
    if(bouton)bouton.disabled=true;
    try{
      if(!vivant){etatPartieFichier("⚠️ Le jeu local n’est pas démarré : impossible de charger pour l’instant.",true);return;}
      etatPartieFichier("Chargement de la partie…",false);
      for(let i=0;i<50&&(enVol||appelEnCours);i+=1)await new Promise(function(r){setTimeout(r,100);});
      const r=await parler({type:"importer",fichier:fichierEnAttente});
      if(!r||!r.ok){etatPartieFichier(r&&r.erreur==="ETAT_PLUS_RECENT"&&r.message?"⚠️ "+echapper(r.message):"⚠️ Cette partie n’a pas pu être chargée ("+echapper(r&&r.erreur||"erreur")+"). Ta partie actuelle n’a pas changé.",true);return;}
      importPartieEnCours=true;sale=true;rev+=1;
      /* La partie importée est écrite sur l'appareil AVANT l'envoi et avant tout rechargement (audit anti-rollback, 2026-10-21) : si le serveur est injoignable, c'est la reprise au démarrage qui l'enverra ; avant, la page se rechargeait 0,9 s plus tard même si rien n'était encore sauvegardé. */
      const copieOk=await sauverCopie();
      let envoye=false;
      try{envoye=Boolean(await envoyer(false,true));}catch(_){envoye=false;}
      importPartieEnCours=false;
      if(!envoye&&!copieOk){
        etatPartieFichier("⚠️ La partie est chargée dans le jeu mais n’a pu être sauvegardée ni sur cet appareil ni sur le serveur : ne ferme pas la page, vérifie ta connexion puis utilise « Envoyer ma partie vers le serveur ».",true);
        return;
      }
      fichierEnAttente=null;
      etatPartieFichier(envoye?"✅ Partie chargée. Le jeu se recharge…":"✅ Partie chargée sur cet appareil (l’envoi au serveur se fera tout seul). Le jeu se recharge…",false);
      setTimeout(function(){location.reload();},900);
    }catch(e){importPartieEnCours=false;etatPartieFichier("⚠️ Chargement impossible : "+echapper(e&&e.message||e),true);}
    finally{if(bouton)bouton.disabled=false;}
  };

  /* Réglages : « Envoyer ma partie vers le serveur » (avant de changer d'appareil). */
  window.__envoyerPartieServeurIdleV1__=async function(bouton){
    const etat=document.getElementById("sorealIdlePartieServeurEtatV1");
    const ML=window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__;
    if(bouton)bouton.disabled=true;
    if(etat)etat.textContent="Envoi en cours…";
    let ok=false;
    /* Application Windows non reliée ou liaison échue : l'exe traite alors l'envoi LUI-MÊME (base locale), rien n'atteint le serveur : jamais de « ✅ sur le serveur » dans ce cas (2026-11-26, partie du bureau introuvable chez soi). */
    try{const d=window.sorealDesktop;if(d&&typeof d.liaisonEtat==="function"){const i=await d.liaisonEtat();if(!i||!i.lie||i.expiree){if(etat)etat.textContent="⚠️ Ton compte n’est pas relié (ou la connexion a expiré) : ta partie n’a PAS été envoyée au serveur. Relie ton compte dans la section « Compte », puis réessaie.";if(bouton)bouton.disabled=false;return;}}}catch(_){}
    try{ok=Boolean(await ML.envoyerMaintenant());}catch(_){ok=false;}
    if(etat)etat.textContent=ok?"✅ Ta partie est sur le serveur. Tu peux ouvrir le jeu sur l’autre appareil.":"⚠️ L’envoi a échoué. Vérifie ta connexion et réessaie.";
    if(bouton)bouton.disabled=false;
  };
})();
