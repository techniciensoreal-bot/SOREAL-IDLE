(function(){
  "use strict";

  const SESSION_KEY="soreal_idle_session_v1";
  /* Session d'un joueur connecté par Google (hors APP / TV) : conservée sur l'appareil pour ne pas se reconnecter à chaque visite. */
  const GOOGLE_SESSION_KEY="soreal_idle_google_session_v1";
  /* Jouer sans compte Google (2026-12-19) : clé secrète de l'invité, gardée sur CET appareil seulement (clé SANS le préfixe « soreal_idle_ » : jamais recopiée sur le serveur avec les préférences). Le serveur n'en garde que l'empreinte. */
  const INVITE_CLE_KEY="horsligne_soreal_invite_cle_v1";
  const TIMEOUT_MS=45000;
  /*
   * Jeu hors ligne (Norman, 2026-10-28). Deux repères gardés sur l'appareil (clés SANS le préfixe « soreal_idle_ » : ils ne sont jamais recopiés sur le serveur avec les préférences du compte, règle n°6) :
   * le dernier jeton de session (pour rouvrir le jeu sans internet : le moteur local n'a besoin que de savoir QUEL compte, il ne contacte pas le serveur) et « l'accès au jeu a déjà été accorde à ce compte ».
   */
  const DERNIER_JETON_KEY="horsligne_soreal_jeton_v1";
  const ACCES_OK_KEY="horsligne_soreal_acces_v1";
  function horsLigneV1(){try{return navigator.onLine===false;}catch(_){return false;}}

  /*
   * Le frontend IDLE autonome ne charge plus Soreal_JS_01_Coeur.html.
   * Soreal_Idle_UI utilisait historiquement ces helpers globaux fournis
   * par APP. Ils appartiennent désormais au shell autonome.
   */
  function escapeHtmlV1(value){
    return String(value==null?"":value)
      .replace(/&/g,"&amp;")
      .replace(/</g,"&lt;")
      .replace(/>/g,"&gt;")
      .replace(/"/g,"&quot;")
      .replace(/'/g,"&#039;");
  }

  function escapeAttrV1(value){
    return escapeHtmlV1(value).replace(/`/g,"&#096;");
  }

  if(typeof window.escapeHtml!=="function"){
    window.escapeHtml=escapeHtmlV1;
  }
  if(typeof window.escapeAttr!=="function"){
    window.escapeAttr=escapeAttrV1;
  }

  function statusV1(message, error){
    const el=document.getElementById("standaloneStatus");
    if(!el)return;
    el.textContent=String(message||"");
    el.classList.toggle("error",Boolean(error));
  }

  /*
   * Ticket de lancement : « #ticket=… » (fenêtre intégrée de SOREAL APP / TV) OU « ?ticket=… » (lancement par l'application Android du jeu depuis SOREAL APP : une adresse d'ouverture d'application ne peut pas porter de « # »,
   * Norman 2026-10-08). Même ticket à usage unique, consommé par le serveur ; l'adresse est nettoyée aussitôt.
   */
  function ticketFromHashV1(){
    try{
      const raw=String(location.hash||"").replace(/^#/,"");
      const depuisHash=raw?String(new URLSearchParams(raw).get("ticket")||"").trim():"";
      if(depuisHash)return depuisHash;
      return String(new URLSearchParams(location.search||"").get("ticket")||"").trim();
    }catch(_){return "";}
  }

  function clearHashV1(){
    try{
      const q=new URLSearchParams(location.search||"");
      q.delete("ticket");
      const reste=q.toString();
      history.replaceState(null,"",location.pathname+(reste?"?"+reste:""));
    }catch(_){}
  }

  function googleSessionStockeeV1(){
    try{
      const brut=JSON.parse(String(localStorage.getItem(GOOGLE_SESSION_KEY)||"null"));
      /* Sans internet, une session échue reste valable POUR JOUER en local : rien n'est envoyé au serveur ; à son retour il demandera une nouvelle connexion, la partie de l'appareil est reprise à ce moment-là. */
      if(brut&&brut.token&&(Number(brut.expiresAt)>Date.now()||horsLigneV1()))return String(brut.token);
      if(brut&&!horsLigneV1())localStorage.removeItem(GOOGLE_SESSION_KEY);
    }catch(_){}
    return "";
  }

  /* Langue des items et des textes : choix du joueur dans les Réglages (localStorage), « fr » par défaut. */
  function langueIdleV1(){
    try{return localStorage.getItem("soreal_idle_langue_v1")==="en"?"en":"fr";}catch(_e){return "fr";}
  }
  window.__SOREAL_IDLE_LANGUE_V1__=langueIdleV1;

  function sessionV1(){
    let token="";
    try{token=String(sessionStorage.getItem(SESSION_KEY)||"").trim();}catch(_){}
    if(token)return token;
    const google=googleSessionStockeeV1();
    if(google)return google;
    /* Ouverture sans internet par un lancement depuis APP / TV (session de 8 h, gardée seulement le temps de l'onglet) : on reprend le dernier jeton connu. */
    if(horsLigneV1()){try{return String(localStorage.getItem(DERNIER_JETON_KEY)||"").trim();}catch(_){}}
    return "";
  }

  function saveSessionV1(value){
    const token=String(value||"").trim();
    try{
      if(token){sessionStorage.setItem(SESSION_KEY,token);localStorage.setItem(DERNIER_JETON_KEY,token);}
      else{
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(GOOGLE_SESSION_KEY);
        localStorage.removeItem(DERNIER_JETON_KEY);
        localStorage.removeItem(ACCES_OK_KEY);
      }
    }catch(_){}
    window.SOREAL_SESSION=token;
    return token;
  }

  function saveGoogleSessionV1(token,expiresAt){
    try{localStorage.setItem(GOOGLE_SESSION_KEY,JSON.stringify({token:String(token),expiresAt:Number(expiresAt)||0}));}catch(_){}
    return saveSessionV1(token);
  }

  /*
   * Heure du serveur (Norman, 2026-10-03 : « tous les compteurs doivent être très précis »). Les échéances (Money Pit, Daily Spin, cooldowns, début de run…) sont des
   * dates du SERVEUR : comparées à l'horloge du téléphone, elles sont décalées d'autant. Chaque réponse porte l'en-tête x-soreal-now ; l'écart est estimé au milieu de
   * l'aller-retour, en gardant la mesure au plus court aller-retour (la plus fiable), renouvelée si elle date de plus de 2 minutes.
   */
  const heureServeurV1={ecart:0,rtt:Infinity,quand:0,connu:false};
  function noterHeureServeurV1(entete,debut,fin){
    const serveur=Number(entete);
    if(!isFinite(serveur)||serveur<=0)return;
    const rtt=Math.max(0,fin-debut);
    const vieux=fin-heureServeurV1.quand>120000;
    if(!heureServeurV1.connu||vieux||rtt<=heureServeurV1.rtt*1.25){
      heureServeurV1.ecart=serveur-(debut+rtt/2);
      heureServeurV1.rtt=rtt;
      heureServeurV1.quand=fin;
      heureServeurV1.connu=true;
    }
  }
  /* Jeu local (modules/moteur-local-v1.js) : le moteur tourne dans la page mais à l'HEURE DU SERVEUR (horloge de l'appareil + cet écart, voir le Worker) : changer l'heure de l'appareil ne fait ni gagner de temps hors ligne ni rejouer une récompense du jour, et les échéances du jeu restent cohérentes avec celles des opérations qui passent par le serveur. */
  function ecartHorlogeV1_(){
    return heureServeurV1.ecart;
  }
  window.__SOREAL_IDLE_HEURE_V1__=function(){return Date.now()+ecartHorlogeV1_();};
  /* Écart connu (null tant qu'aucune réponse du serveur n'a servi à le mesurer) : lu par le jeu local pour régler l'heure de son moteur. */
  window.__SOREAL_IDLE_ECART_V1__=function(){return heureServeurV1.connu?heureServeurV1.ecart:null;};
  window.__SOREAL_IDLE_RTT_V1__=function(){const ML=window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__;return(ML&&ML.actif&&ML.actif())?0:(heureServeurV1.connu?heureServeurV1.rtt:0);};
  /*
   * Âge réel de l'état reçu (Norman, 2026-10-07 : « les barres d'Augmentations recalculent encore à chaque montée — en ligne »). Les chronos partaient de « réception moins un demi aller-retour », avec l'aller-retour le plus court jamais
   * mesuré (≈ 45 ms) : or une synchro prend 1 à 2 s de calcul côté serveur, pendant lesquelles les barres, niveaux et Or du serveur sont ceux du DÉBUT du calcul. Chaque synchro posait donc les barres 1 à 2 s en retard, puis le
   * recalage de phase les faisait sauter. Le serveur donne maintenant l'instant où il a commencé (__serveurAtV1) ; converti en horloge locale avec l'écart d'horloge connu, il donne l'âge exact de l'état. La valeur rendue est
   * celle que la lecture habituelle (« __recuPerfV1 moins un demi aller-retour ») ramène à cet instant. Sans repère fiable (pas d'écart connu, âge négatif ou > 30 s), on garde l'ancien calcul.
   */
  function calerRecuPerfV1_(joueur,perfMaintenant,dateMaintenant){
    const serveurAt=Number(joueur&&joueur.__serveurAtV1);
    const ecartAppel=Number(joueur&&joueur.__ecartAppelV1);
    const ecart=Number.isFinite(ecartAppel)?ecartAppel:(heureServeurV1.connu?heureServeurV1.ecart:null);   /* l'écart de l'appel (jeu local) prime : voir moteur-local-worker.js */
    if(ecart===null||!(serveurAt>0))return perfMaintenant;
    const ML=typeof window!=="undefined"?window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__:null;
    let age=dateMaintenant-(serveurAt-ecart);
    if(age<0&&age>-500)age=0;   /* quelques centaines de ms d'imprécision d'horloge : âge nul, pas un retour à la valeur de réception (l'ancre arrivait en retard du temps de calcul du moteur) */
    if(!(age>=0)||age>30000)return perfMaintenant;
    /* En jeu local la réponse ne voyage pas : pas de demi aller-retour à retrancher. */
    return perfMaintenant-age+((ML&&ML.actif&&ML.actif())?0:heureServeurV1.rtt/2);
  }
  window.__SOREAL_IDLE_CALER_RECU_V1__=calerRecuPerfV1_;
  window.__SOREAL_IDLE_ETAT_HEURE_V1__=heureServeurV1;

  async function jsonFetchV1(url, options, timeoutMs){
    const controller=typeof AbortController==="function"?new AbortController():null;
    const timer=setTimeout(function(){try{controller&&controller.abort();}catch(_){}},timeoutMs||TIMEOUT_MS);
    try{
      const debutFetch=Date.now();
      const response=await fetch(url,Object.assign({},options||{},{
        cache:"no-store",
        signal:controller?controller.signal:undefined
      }));
      try{noterHeureServeurV1(response.headers.get("x-soreal-now"),debutFetch,Date.now());}catch(_){}
      const data=await response.json().catch(function(){return null;});
      if(!response.ok||!data||data.ok===false){
        const error=new Error(
          data&&(data.error||data.message)
            ?String(data.error||data.message)
            :"SOREAL NGU IDLE indisponible"
        );
        error.status=response.status;
        throw error;
      }
      return data;
    }catch(error){
      if(error&&error.name==="AbortError")throw new Error("SOREAL NGU IDLE trop lent à répondre.");
      throw error;
    }finally{
      clearTimeout(timer);
    }
  }

  async function consumeLaunchTicketV1(ticket){
    const data=await jsonFetchV1("/api/v1/session",{
      method:"POST",
      headers:{accept:"application/json","content-type":"application/json"},
      body:JSON.stringify({ticket:String(ticket||"")})
    });
    if(!data.sessionToken)throw new Error("Session SOREAL NGU IDLE invalide.");
    saveSessionV1(data.sessionToken);
    return data;
  }

  /*
   * Réponses plus légères (Norman, 2026-10-02 : « le jeu est très lent par moment »). Le serveur n'envoie plus les catalogues (objets, sets, perks…) que le
   * client possède déjà (src/idle-catalogues-v1.js) : le pont garde la dernière version reçue de chaque pièce, dit au serveur son empreinte, et remet les
   * pièces omises dans la réponse AVANT de la rendre au jeu -- le reste du client voit toujours la réponse complète. Deux versions par pièce sont gardées :
   * une réponse arrivée en retard peut encore avoir été allégée par rapport à la précédente.
   */
  /*
   * Jamais de retour en arrière (Norman, 2026-10-08 : « on traite ça pour que jamais le jeu ne subisse un rollback »). Les requêtes se chevauchent et une réponse calculée plus tôt peut ARRIVER plus tard
   * (le serveur rend une synchro 1 à 2 s après avoir calculé) : elle remettait l'ancien boss, des barres en arrière, un titan absent. Chaque état porte l'instant où le serveur a commencé à le calculer
   * (__serveurAtV1, croissant car le serveur traite un joueur à la fois) : un état plus ANCIEN que le dernier reçu est remplacé par ce dernier avant d'atteindre le jeu. Les messages de résultat de l'action
   * sont conservés ; seul l'état périmé disparaît (celui reçu après contient déjà ses effets, le serveur ayant traité les requêtes dans l'ordre).
   */
  const gardeRetourArriereBaseV1={cle:"",at:0,joueur:null,ignorees:0};
  /*
   * Détecteur de retours en arrière (diagnostic, Norman, 2026-10-08) : un état reçu, PLUS RÉCENT que le précédent, dont une valeur qui ne peut que croître a reculé est noté dans le journal de diagnostic
   * (Réglages > Diagnostic) : boss vaincus et Renaissances (le boss vaincu ne revient qu'avec une Renaissance), révision d'Aventure. Aucun effet sur le jeu : il sert à voir, chez un vrai joueur, ce que la garde
   * ci-dessus ne peut pas empêcher (désaccord réel entre le client et le serveur).
   */
  function valeurV1_(o,chemin){try{return chemin.split(".").reduce(function(x,k){return x==null?undefined:x[k];},o);}catch(_){return undefined;}}
  function detecterRecul_(avant,apres,ecartMs){
    try{
      const renAv=Number(valeurV1_(avant,"renaissance.renaissances")),renAp=Number(valeurV1_(apres,"renaissance.renaissances"));
      const champs=[["renaissance.renaissances",true],["bossVaincus",renAv===renAp],["systemes.adventure.revision",renAv===renAp]];
      champs.forEach(function(c){
        if(!c[1])return;
        const x=Number(valeurV1_(avant,c[0])),y=Number(valeurV1_(apres,c[0]));
        if(isFinite(x)&&isFinite(y)&&y<x)window.__SOREAL_IDLE_DIAG_V1__&&window.__SOREAL_IDLE_DIAG_V1__.signaler("rollback_detecte",c[0]+" : "+x+" -> "+y+" (état plus récent de "+Math.round(ecartMs)+" ms)");
      });
    }catch(_){}
  }
  function gardeRetourArriereV1_(session,joueur){
    const at=Number(joueur&&joueur.__serveurAtV1);
    if(!(at>0))return {perimee:false};
    if(gardeRetourArriereBaseV1.cle!==session){gardeRetourArriereBaseV1.cle=session;gardeRetourArriereBaseV1.at=0;gardeRetourArriereBaseV1.joueur=null;}
    const g=gardeRetourArriereBaseV1;
    if(g.joueur&&g.joueur!==joueur&&at<g.at){
      g.ignorees+=1;
      return {perimee:true,joueur:g.joueur,retardMs:Math.round(g.at-at)};
    }
    if(g.joueur&&g.joueur!==joueur)detecterRecul_(g.joueur,joueur,at-g.at);
    g.at=Math.max(g.at,at);
    g.joueur=joueur;
    return {perimee:false};
  }
  window.__SOREAL_IDLE_GARDE_RETOUR_V1__=function(){return {ignorees:gardeRetourArriereBaseV1.ignorees,dernierAt:gardeRetourArriereBaseV1.at};};
  window.__SOREAL_IDLE_DERNIER_ETAT_SERVEUR_V1__=function(){return gardeRetourArriereBaseV1.joueur;};

  /* lignes : tableaux omis ligne par ligne (voir idle-catalogues-v1.js) -- { chemin: { hashes:[…], textes:{ empreinte: texte JSON de la ligne } } }. */
  const cataloguesV1={dernier:{},valeurs:{},lignes:{}};

  function lireCheminV1(objet,chemin){
    let courant=objet;
    const parties=chemin.split(".");
    for(let i=0;i<parties.length;i+=1){
      if(!courant||typeof courant!=="object")return undefined;
      courant=courant[parties[i]];
    }
    return courant;
  }

  function poserCheminV1(objet,chemin,valeur){
    const parties=chemin.split(".");
    const feuille=parties.pop();
    let courant=objet;
    for(let i=0;i<parties.length;i+=1){
      if(!courant||typeof courant!=="object")return false;
      courant=courant[parties[i]];
    }
    if(!courant||typeof courant!=="object")return false;
    courant[feuille]=valeur;
    return true;
  }

  /* Empreintes envoyées au serveur : la dernière version connue de chaque pièce. */
  function hashesCataloguesV1(){
    const h=Object.assign({},cataloguesV1.dernier);
    Object.keys(cataloguesV1.lignes).forEach(function(chemin){h[chemin+"[]"]=cataloguesV1.lignes[chemin].hashes.join(",");});
    return h;
  }

  /* Remet en place les pièces omises ; renvoie false si une pièce annoncée comme déjà connue manque (le pont redemande alors une réponse complète). */
  function restaurerCataloguesV1(data){
    if(!data||typeof data!=="object"||!data.joueur||typeof data.joueur!=="object")return true;
    const hashes=data.cataloguesHashes;
    if(!hashes||typeof hashes!=="object")return true;
    const omis=Array.isArray(data.cataloguesOmis)?data.cataloguesOmis:[];
    /* Pièces d'état : copie TEXTE gardée, copie neuve rendue (le jeu les modifie sur place ; voir idle-catalogues-v1.js). */
    const vifs=Array.isArray(data.cataloguesVifs)?data.cataloguesVifs:[];
    let complet=true;
    const gardes=data.tableauxGardes&&typeof data.tableauxGardes==="object"?data.tableauxGardes:{};
    Object.keys(hashes).forEach(function(chemin){
      const h=hashes[chemin];
      /* Tableau ligne par ligne : « <chemin>[] » = empreintes des lignes ; les lignes absentes de `tableauxGardes` viennent de la mémoire du pont. */
      if(chemin.slice(-2)==="[]"){
        const base=chemin.slice(0,-2);
        const tableau=lireCheminV1(data.joueur,base);
        const empreintes=String(h).split(",");
        if(!Array.isArray(tableau))return;
        const memoire=cataloguesV1.lignes[base]||{hashes:[],textes:{},precedents:{}};
        const envoyees=Array.isArray(gardes[base])?new Set(gardes[base]):null;
        const textes={};
        let ok=true;
        for(let i=0;i<tableau.length;i+=1){
          const e=empreintes[i];
          if(envoyees&&!envoyees.has(i)){
            /* Deux générations gardées : une réponse calculée sur d'anciennes empreintes (appels simultanés) retrouve ses lignes. */
            const texte=Object.prototype.hasOwnProperty.call(memoire.textes,e)?memoire.textes[e]:(memoire.precedents&&Object.prototype.hasOwnProperty.call(memoire.precedents,e)?memoire.precedents[e]:undefined);
            if(texte===undefined){ok=false;break;}
            tableau[i]=JSON.parse(texte);
            textes[e]=texte;
          }else{
            textes[e]=JSON.stringify(tableau[i]);
          }
        }
        if(!ok){complet=false;delete cataloguesV1.lignes[base];return;}
        cataloguesV1.lignes[base]={hashes:empreintes,textes:textes,precedents:memoire.textes};
        return;
      }
      const vif=vifs.indexOf(chemin)!==-1;
      const versions=cataloguesV1.valeurs[chemin]||(cataloguesV1.valeurs[chemin]={});
      if(omis.indexOf(chemin)!==-1){
        if(Object.prototype.hasOwnProperty.call(versions,h)&&poserCheminV1(data.joueur,chemin,vif?JSON.parse(versions[h]):versions[h]))return;
        complet=false;
        delete cataloguesV1.dernier[chemin];
        return;
      }
      const valeur=lireCheminV1(data.joueur,chemin);
      if(valeur===undefined)return;
      versions[h]=vif?JSON.stringify(valeur):valeur;
      cataloguesV1.dernier[chemin]=h;
      const cles=Object.keys(versions);
      if(cles.length>2)delete versions[cles[0]];
    });
    return complet;
  }

  async function callIdleV1(operation,args,sansAllegement){
    const session=sessionV1();
    if(!session)throw new Error("SESSION_EXPIREE");

    const liste=Array.isArray(args)?args.slice():[];
    const firstArg=typeof liste[0]==="string"?String(liste[0]||"").trim():"";
    if(!firstArg)liste.unshift(session);

    /* Application Android hors ligne : un pseudo n'est accepté que s'il est libre sur le SERVEUR (unique pour tous les joueurs) ; il y est réservé par la même occasion (modules/apk-connexion-v1.js). */
    if(operation==="definirPseudoSorealIdle"){
      const apk=window.__SOREAL_IDLE_APK_CONNEXION_V1__;
      if(apk&&apk.actif()&&!apk.sansVerif()){
        const verdict=await apk.verifierPseudo(String(liste[1]||""));
        if(!verdict.ok)return {ok:false,code:verdict.code||"PSEUDO_REFUSE",message:verdict.message};
      }
    }

    const debutAppelDiagV1=(typeof performance!=="undefined"&&performance.now)?performance.now():0;
    try{
      /* Jeu local (modules/moteur-local-v1.js) : les actions de jeu sont calculées dans la page, par le même moteur que le serveur. */
      const ML=window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__;
      let data=(ML&&ML.actif()&&ML.prend(String(operation||"")))
        ? await ML.appeler(String(operation||""),liste,sansAllegement?undefined:hashesCataloguesV1(),langueIdleV1(),session)
        : null;
      const modifieServeur=Boolean(ML&&ML.actif()&&ML.modifieLeJoueur&&ML.modifieLeJoueur(String(operation||"")));
      if(!data&&modifieServeur){try{await ML.avantServeur();}catch(_){}}
      if(!data)data=await (async function(){
          return await jsonFetchRepriseV1("/api/v1/call",{
          method:"POST",
          headers:{
            accept:"application/json",
            "content-type":"application/json",
            authorization:"Bearer "+session
          },
          body:JSON.stringify({
            operation:String(operation||""),
            args:liste,
            catalogHashes:sansAllegement?undefined:hashesCataloguesV1(),
            /* Langue des items et des textes (Réglages) : « fr » par défaut, « en » = originaux. */
            langue:langueIdleV1()
          })
        },Boolean(OPERATIONS_LECTURE_V1[String(operation||"")]));
        })();
      if(modifieServeur&&data&&data.ok!==false)ML.apresServeur();
      /* Texte modifié ou rétabli par l'administrateur : le moteur local relit la table des textes AVANT que l'appelant ne voie la réponse (chronique, nom et voix du boss à jour tout de suite). */
      if(ML&&ML.actif()&&ML.rafraichirTextes&&data&&data.ok!==false&&(operation==="enregistrerTexteAdminSorealIdle"||operation==="supprimerTexteAdminSorealIdle")){try{await ML.rafraichirTextes(true);}catch(_){}}
      try{const Dg=window.__SOREAL_IDLE_DIAG_V1__;if(Dg&&Dg.reponseRecue)Dg.reponseRecue(operation,(performance.now?performance.now():0)-debutAppelDiagV1);}catch(_){}
      if(!restaurerCataloguesV1(data)&&!sansAllegement){
        /* Pièce annoncée comme déjà connue mais perdue (cas rarissime : réponse très en retard) : on la reprend dans un état complet, JAMAIS en rejouant l'action. */
        try{
          const complet=await callIdleV1("obtenirEtatSorealIdle",[],true);
          (Array.isArray(data.cataloguesOmis)?data.cataloguesOmis:[]).forEach(function(chemin){
            const v=lireCheminV1(complet&&complet.joueur,chemin);
            if(v!==undefined)poserCheminV1(data.joueur,chemin,v);
          });
        }catch(_){}
      }
      /* Instant de réception (horloge locale) : les chronos partent de là, moins un demi aller-retour (voir meta-progression : ancreSnapshotIdleV1_). */
      if(data&&data.joueur&&typeof data.joueur==="object"){
        const garde=gardeRetourArriereV1_(session,data.joueur);
        if(garde.perimee){
          /* Réponse calculée AVANT un état déjà reçu : on rend au jeu le dernier état connu, jamais l'ancien. */
          try{window.__SOREAL_IDLE_DIAG_V1__&&window.__SOREAL_IDLE_DIAG_V1__.signaler("reponse_perimee_ignoree",String(operation)+" de "+garde.retardMs+" ms de retard");}catch(_){}
          data.joueur=garde.joueur;
        }else{
          data.joueur.__recuPerfV1=calerRecuPerfV1_(data.joueur,performance.now(),Date.now());
        }
        /* Préférences du compte (cases, saisies, réglages) : remises dans le stockage de cet appareil (modules/prefs-compte-v1.js). */
        try{if(window.__SOREAL_IDLE_PREFS_V1__)window.__SOREAL_IDLE_PREFS_V1__.appliquer(data.joueur);}catch(_){}
      }
      return data;
    }catch(error){
      if(error&&error.status===401)saveSessionV1("");
      throw error;
    }
  }

  /*
   * Lectures (état, synchro, battement) : délai court (15 s) et UNE reprise après 0,4 s (Norman, 2026-10-03 : audit réactivité). Avant : une requête pendante bloquait toutes les synchros
   * jusqu'à 45 s, et un « serveur occupé » (retryable) était une erreur définitive. Jamais pour une action de jeu : la rejouer pourrait l'appliquer deux fois.
   */
  const OPERATIONS_LECTURE_V1={obtenirEtatSorealIdle:1,synchroniserSorealIdle:1,battementSorealIdle:1};
  async function jsonFetchRepriseV1(url,options,lecture){
    if(!lecture)return jsonFetchV1(url,options);
    try{
      return await jsonFetchV1(url,options,15000);
    }catch(erreur){
      if(erreur&&(erreur.status===400||erreur.status===401||erreur.status===403))throw erreur;
      await new Promise(function(r){setTimeout(r,400);});
      return jsonFetchV1(url,options,15000);
    }
  }

  function createRunnerV1(){
    let success=null;
    let failure=null;
    const runner=new Proxy({},{
      get(_target,prop){
        if(prop==="withSuccessHandler"){
          return function(fn){success=typeof fn==="function"?fn:null;return runner;};
        }
        if(prop==="withFailureHandler"){
          return function(fn){failure=typeof fn==="function"?fn:null;return runner;};
        }
        if(prop==="then")return undefined;
        return function(...args){
          Promise.resolve()
            .then(function(){return callIdleV1(String(prop),args);})
            .then(function(value){if(success)success(value);})
            .catch(function(error){
              if(failure){failure(error);return;}
              console.error(error);
            });
          return runner;
        };
      }
    });
    return runner;
  }

  if(!window.google)window.google={};
  window.google.script=window.google.script||{};
  Object.defineProperty(window.google.script,"run",{
    configurable:true,
    enumerable:true,
    get:createRunnerV1
  });

  window.__SOREAL_IDLE_CALL_V1__=callIdleV1;

  /*
   * Connexion par Google (2026-09-26, Norman : « la personne doit se connecter avec son gmail »). Le bouton Google (Google Identity Services) renvoie un jeton
   * d'identité que le serveur vérifie (/api/v1/google-login) ; il n'est jamais cru sur parole. L'identifiant client vient de /api/v1/bootstrap : vide = pas de
   * bouton (le jeu reste alors ouvert uniquement depuis APP / TV).
   */
  function carteV1(){return document.querySelector(".soreal-idle-loading-card");}

  function masquerProgressionV1(){
    ["standaloneProgress","standalonePercent"].forEach(function(id){
      const el=document.getElementById(id);
      if(!el)return;
      el.style.display="none";
      if(el.parentNode&&el.parentNode.classList&&el.parentNode.classList.contains("soreal-idle-loading-track"))el.parentNode.style.display="none";
    });
  }

  function zoneConnexionV1(){
    let zone=document.getElementById("standaloneLogin");
    if(!zone){
      zone=document.createElement("div");
      zone.id="standaloneLogin";
      zone.style.cssText="margin:14px 8px 4px;text-align:center;font-size:13px;color:#cfe0ff";
      const carte=carteV1();
      if(carte)carte.appendChild(zone);
    }
    return zone;
  }

  function chargerGoogleV1(){
    return new Promise(function(resolve,reject){
      if(window.google&&window.google.accounts&&window.google.accounts.id){resolve();return;}
      const script=document.createElement("script");
      script.src="https://accounts.google.com/gsi/client";
      script.async=true;
      script.onload=function(){resolve();};
      script.onerror=function(){reject(new Error("Impossible de charger la connexion Google."));};
      document.head.appendChild(script);
    });
  }

  async function connexionGoogleV1(credential){
    statusV1("Connexion…",false);
    const data=await jsonFetchV1("/api/v1/google-login",{
      method:"POST",
      headers:{accept:"application/json","content-type":"application/json"},
      body:JSON.stringify({credential:String(credential||"")})
    });
    if(!data.sessionToken)throw new Error("Session SOREAL NGU IDLE invalide.");
    saveGoogleSessionV1(data.sessionToken,data.expiresAt);
    return data;
  }

  async function deconnexionV1(){
    const session=sessionV1();
    try{
      if(session)await fetch("/api/v1/logout",{method:"POST",headers:{authorization:"Bearer "+session}});
    }catch(_){}
    saveSessionV1("");
    try{if(window.google&&window.google.accounts&&window.google.accounts.id)window.google.accounts.id.disableAutoSelect();}catch(_){}
    location.reload();
  }

  /* ---- Jouer sans compte (idle-invite-v1.js côté serveur) ---- */
  function cleInviteV1(){try{return String(localStorage.getItem(INVITE_CLE_KEY)||"").trim();}catch(_){return "";}}
  function nouvelleCleInviteV1(){
    const o=new Uint8Array(16);
    (window.crypto||{getRandomValues:function(a){for(let i=0;i<a.length;i+=1)a[i]=Math.floor(Math.random()*256);}}).getRandomValues(o);
    return Array.prototype.map.call(o,function(x){return ("0"+x.toString(16)).slice(-2);}).join("");
  }
  /* Rouvre la session de l'invité avec la clé de l'appareil, sans rien demander au joueur. Retourne true si une session est ouverte. */
  async function reconnecterInviteV1(){
    const cle=cleInviteV1();
    if(!cle||horsLigneV1())return false;
    try{
      const data=await jsonFetchV1("/api/v1/invite-connexion",{method:"POST",headers:{accept:"application/json","content-type":"application/json"},body:JSON.stringify({cle:cle})});
      if(!data.sessionToken)return false;
      saveGoogleSessionV1(data.sessionToken,data.expiresAt);
      return true;
    }catch(erreur){
      /* Clé inconnue du serveur (compte supprimé) : on l'oublie, l'écran d'accueil revient. Une panne réseau garde la clé. */
      if(erreur&&(erreur.status===401||erreur.message==="INVITE_INCONNU")){try{localStorage.removeItem(INVITE_CLE_KEY);}catch(_){}}
      return false;
    }
  }
  const MESSAGES_INVITE_V1={PSEUDO_VIDE:"Choisis un pseudo.",PSEUDO_PRIS:"Ce pseudo est déjà pris.",PSEUDO_TROP_COURT:"Ton pseudo doit faire au moins 3 caractères.",PSEUDO_TROP_LONG:"Ton pseudo doit faire au plus 20 caractères.",PSEUDO_CARACTERES:"Lettres, chiffres, espace, _ . ' - seulement ; commence par une lettre ou un chiffre et finis de même.",PSEUDO_LETTRES:"Ton pseudo doit contenir au moins deux lettres.",PSEUDO_LIEN:"Un pseudo ne peut pas être une adresse de site.",PSEUDO_RESERVE:"Ce pseudo est réservé."};
  async function creerInviteV1(pseudo){
    const cle=nouvelleCleInviteV1();
    const data=await jsonFetchV1("/api/v1/invite-creer",{method:"POST",headers:{accept:"application/json","content-type":"application/json"},body:JSON.stringify({cle:cle,pseudo:String(pseudo||"")})});
    if(!data.sessionToken)throw new Error("Session SOREAL NGU IDLE invalide.");
    try{localStorage.setItem(INVITE_CLE_KEY,cle);}catch(_){}
    saveGoogleSessionV1(data.sessionToken,data.expiresAt);
    return data;
  }
  function avertirV1(texte){
    const e=document.getElementById("standaloneInviteMessage");
    if(e){e.textContent=texte||"";}
  }

  /*
   * Réglages : lier un compte Google à la partie d'un invité (récupérer sa partie sur un autre appareil). Le bouton Google est dessiné dans le conteneur donné. Si le compte Google a déjà SA partie, le joueur choisit laquelle garder ;
   * l'autre est mise de côté 30 jours côté serveur. La fenêtre de choix est posée sur la page (hors de la zone redessinée, règle n°4).
   */
  function fenetreChoixLiaisonV1(conflit){
    return new Promise(function(resolve){
      const fond=document.createElement("div");
      fond.setAttribute("data-morph-garder","1");
      fond.style.cssText="position:fixed;inset:0;z-index:2147483000;background:rgba(5,10,20,.78);display:flex;align-items:center;justify-content:center;padding:16px";
      const resume=function(r){return Number(r.renaissances)+" renaissance"+(Number(r.renaissances)>1?"s":"")+", "+Number(r.bossVaincus)+" boss vaincus";};
      const boite=document.createElement("div");
      boite.setAttribute("role","dialog");
      boite.style.cssText="max-width:420px;width:100%;background:#12213f;color:#eaf2ff;border:1px solid rgba(129,176,255,.5);border-radius:16px;padding:18px;font-size:14px;text-align:center";
      boite.innerHTML='<div style="font-weight:900;font-size:16px;margin-bottom:8px">Deux parties trouvées</div>'
        +'<div style="margin-bottom:12px;opacity:.9">Ce compte Google a déjà une partie. Laquelle veux-tu garder ? L’autre est conservée 30 jours, puis disparaît.</div>'
        +'<button type="button" data-c="invite" style="display:block;width:100%;margin-bottom:8px;padding:10px;border-radius:12px;border:1px solid rgba(129,176,255,.5);background:#1b3366;color:#fff;font-weight:800;cursor:pointer">Garder la partie de cet appareil<br><span style="font-weight:500;font-size:12px">'+resume(conflit.invite)+'</span></button>'
        +'<button type="button" data-c="google" style="display:block;width:100%;margin-bottom:8px;padding:10px;border-radius:12px;border:1px solid rgba(129,176,255,.5);background:#1b3366;color:#fff;font-weight:800;cursor:pointer">Garder la partie du compte Google<br><span style="font-weight:500;font-size:12px">'+resume(conflit.google)+'</span></button>'
        +'<button type="button" data-c="" style="padding:8px 14px;border-radius:999px;border:0;background:transparent;color:#9db8e8;cursor:pointer">Annuler</button>';
      boite.addEventListener("click",function(ev){const b=ev.target.closest&&ev.target.closest("button[data-c]");if(!b)return;document.body.removeChild(fond);resolve(b.getAttribute("data-c"));});
      fond.appendChild(boite);
      document.body.appendChild(fond);
    });
  }
  async function appelerLierV1(credential,choix){
    return jsonFetchV1("/api/v1/invite-lier",{method:"POST",headers:{accept:"application/json","content-type":"application/json",authorization:"Bearer "+sessionV1()},body:JSON.stringify({credential:String(credential||""),choix:choix||undefined})});
  }
  async function lierGoogleV1(credential,afficher){
    try{
      /* La partie jouée sur cet appareil part sur le serveur AVANT la liaison. */
      const ML=window.__SOREAL_IDLE_MOTEUR_LOCAL_V1__;
      try{if(ML&&ML.envoyerMaintenant)await ML.envoyerMaintenant();}catch(_){}
      let r=await appelerLierV1(credential,"");
      if(r&&r.conflit){
        const choix=await fenetreChoixLiaisonV1(r.conflit);
        if(!choix){afficher("");return;}
        r=await appelerLierV1(credential,choix);
      }
      if(!r||!r.lie)throw new Error("LIAISON_IMPOSSIBLE");
      /* Nouvelle session (mêmes adresses que la partie liée) puis rechargement : la page repart sur la partie retenue. */
      await reconnecterInviteV1();
      location.reload();
    }catch(erreur){
      const code=String(erreur&&erreur.message||"");
      afficher(code==="GOOGLE_DEJA_LIE"?"Ce compte Google est déjà lié à une autre partie.":(code==="INVITE_DEJA_LIE"?"Cette partie est déjà liée à un autre compte Google.":"Impossible de lier ce compte Google pour le moment."));
    }
  }
  async function boutonLierGoogleV1(idConteneur,idMessage){
    const zone=document.getElementById(idConteneur);
    const afficher=function(t){const m=document.getElementById(idMessage);if(m)m.textContent=t||"";};
    if(!zone)return;
    const clientId=await clientIdGoogleV1();
    if(!clientId){afficher("La connexion Google n’est pas disponible pour le moment.");return;}
    const pontScript=window.google&&window.google.script?Object.getOwnPropertyDescriptor(window.google.script,"run"):null;
    const espace=window.google;
    try{await chargerGoogleV1();}catch(_){afficher("Impossible de charger la connexion Google.");return;}
    if(window.google!==espace){try{window.google.script=espace.script;}catch(_){}}
    if(pontScript&&window.google.script&&!Object.getOwnPropertyDescriptor(window.google.script,"run"))Object.defineProperty(window.google.script,"run",pontScript);
    window.google.accounts.id.initialize({client_id:clientId,callback:function(rep){lierGoogleV1(rep&&rep.credential,afficher);},auto_select:false,cancel_on_tap_outside:true});
    window.google.accounts.id.renderButton(zone,{theme:"filled_blue",size:"large",text:"continue_with",shape:"pill",locale:"fr"});
  }

  /* Le bouton « lier Google » des Réglages est dessiné UNE fois par le module (zone data-morph-vivant : le redessin de la page n'y touche pas). */
  (window.__SOREAL_IDLE_APRES_REDESSIN_V1__=window.__SOREAL_IDLE_APRES_REDESSIN_V1__||[]).push(function(){
    try{
      const z=document.getElementById("sorealIdleLierGoogleV1");
      if(z&&!z.getAttribute("data-lier-init")){z.setAttribute("data-lier-init","1");boutonLierGoogleV1("sorealIdleLierGoogleV1","sorealIdleLierMessageV1");}
    }catch(_e){}
  });

  async function afficherConnexionGoogleV1(clientId,message){
    masquerProgressionV1();
    statusV1(message||"",Boolean(message&&/pas encore|impossible|refus/i.test(message)));
    const zone=zoneConnexionV1();
    const champStyle="padding:10px 14px;border-radius:999px;border:1px solid rgba(129,176,255,.5);background:#0d1830;color:#eaf2ff;font-size:15px;text-align:center;width:min(260px,80%)";
    zone.innerHTML='<div style="margin-bottom:8px;font-weight:800;font-size:15px">Choisis ton pseudo pour jouer</div>'
      +'<form id="standaloneInviteForm" style="display:flex;flex-direction:column;align-items:center;gap:8px"><input id="standaloneInvitePseudo" type="text" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Pseudo" aria-label="Pseudo" style="'+champStyle+'">'
      +'<button type="submit" id="standaloneInviteJouer" style="padding:10px 26px;border-radius:999px;border:0;background:linear-gradient(#3fae5a,#2a8a43);color:#fff;font-weight:900;font-size:15px;cursor:pointer">Jouer</button></form>'
      +'<div id="standaloneInviteMessage" role="alert" style="min-height:18px;margin-top:6px;color:#ffb4b4;font-size:12px"></div>'
      +(clientId?'<div style="margin:12px 0 8px;font-size:12px;opacity:.85">J’ai déjà un compte : me connecter avec Google</div><div id="standaloneGoogleBouton" style="display:flex;justify-content:center;min-height:44px"></div>':'')
      +'<div style="margin-top:12px;font-size:11px"><a href="/confidentialite" target="_blank" rel="noopener" style="color:#7fb2ff">Politique de confidentialité</a></div>';
    const formulaire=document.getElementById("standaloneInviteForm");
    if(formulaire)formulaire.addEventListener("submit",function(ev){
      ev.preventDefault();
      const champ=document.getElementById("standaloneInvitePseudo"),bouton=document.getElementById("standaloneInviteJouer");
      const pseudo=String(champ&&champ.value||"").trim();
      if(pseudo.length<3){avertirV1(MESSAGES_INVITE_V1.PSEUDO_TROP_COURT);return;}
      if(bouton)bouton.disabled=true;
      avertirV1("");
      creerInviteV1(pseudo).then(function(){startV1();}).catch(function(erreur){
        if(bouton)bouton.disabled=false;
        const code=String(erreur&&erreur.message||"");
        avertirV1(MESSAGES_INVITE_V1[code]||(erreur&&erreur.status===429?"Trop d’essais, réessaie dans quelques minutes.":"Impossible de créer ce pseudo. Essaie un autre.")); 
      });
    });
    if(!clientId)return;
    /* Google Identity Services complète window.google ; le pont Apps Script (google.script.run) doit y rester. */
    const pontScript=Object.getOwnPropertyDescriptor(window.google.script,"run");
    const espace=window.google;
    try{
      await chargerGoogleV1();
    }catch(error){
      statusV1(error.message,true);
      return;
    }
    if(window.google!==espace){
      try{window.google.script=espace.script;}catch(_){}
    }
    if(!Object.getOwnPropertyDescriptor(window.google.script||{},"run")&&pontScript){
      Object.defineProperty(window.google.script,"run",pontScript);
    }
    window.google.accounts.id.initialize({
      client_id:clientId,
      callback:function(reponse){
        connexionGoogleV1(reponse&&reponse.credential).then(function(){
          startV1();
        }).catch(function(error){
          statusV1(error&&error.message?error.message:"Connexion Google impossible.",true);
        });
      },
      auto_select:false,
      cancel_on_tap_outside:true
    });
    window.google.accounts.id.renderButton(document.getElementById("standaloneGoogleBouton"),{theme:"filled_blue",size:"large",text:"signin_with",shape:"pill",locale:"fr"});
  }

  async function clientIdGoogleV1(){
    try{
      const data=await jsonFetchV1("/api/v1/bootstrap",{method:"GET",headers:{accept:"application/json"}});
      return String(data&&data.googleClientId||"").trim();
    }catch(_){return "";}
  }

  /* Un joueur connecté par Google n'a accès au jeu que si l'administrateur a ouvert l'accès public : sinon message clair + changer de compte. */
  async function verifierAccesGoogleV1(){
    let acces=null,reseauAbsent=false;
    try{acces=await callIdleV1("obtenirAccesSorealIdle",[]);}catch(erreur){acces=null;reseauAbsent=!(erreur&&erreur.status);}
    if(acces&&acces.autorise!==false){try{localStorage.setItem(ACCES_OK_KEY,"1");}catch(_){}return true;}
    /* Pas de réponse du serveur (aucune réponse HTTP : internet coupé) : l'accès déjà accorde sur cet appareil suffit pour jouer en local. */
    if(reseauAbsent){let accorde=false;try{accorde=localStorage.getItem(ACCES_OK_KEY)==="1";}catch(_){}if(accorde)return true;}
    /* Session expirée ou révoquée : un invité la rouvre tout seul, sinon retour à l'écran d'accueil. */
    if(cleInviteV1()&&!reseauAbsent&&await reconnecterInviteV1()){startV1();return false;}
    if(!sessionV1()){startV1();return false;}
    masquerProgressionV1();
    statusV1("SOREAL NGU IDLE n'est pas encore ouvert au public. Reviens bientôt !",true);
    const zone=zoneConnexionV1();
    zone.innerHTML='<button type="button" id="standaloneChangerCompte" style="padding:9px 16px;border-radius:999px;border:1px solid rgba(129,176,255,.5);background:#12213f;color:#dbe8ff;font-weight:800;cursor:pointer">Changer de compte</button>';
    const bouton=document.getElementById("standaloneChangerCompte");
    if(bouton)bouton.addEventListener("click",deconnexionV1);
    return false;
  }

  /*
   * LIAISON de l'application Windows (Norman, 2026-10-28) : l'application ouvre cette page dans le navigateur du PC avec « ?liaison=<port>&etat=<code> ». Ici on ne lance PAS le jeu (on ne prend la partie à aucun autre appareil) : le joueur se connecte avec Google
   * (ou sa connexion Google déjà conservée est reprise), puis le navigateur est renvoyé vers l'application, qui écoute SEULEMENT sur cet ordinateur (127.0.0.1:<port>), avec le jeton de session. L'application vérifie le code « etat » qu'elle a donné.
   */
  function liaisonParamsV1(){
    try{
      const q=new URLSearchParams(location.search||"");
      const port=Number(q.get("liaison")),etat=String(q.get("etat")||"");
      if(Number.isInteger(port)&&port>=1024&&port<=65535&&/^[A-Za-z0-9]{24,64}$/.test(etat))return {port:port,etat:etat};
    }catch(_){}
    return null;
  }
  async function modeLiaisonV1(l){
    const jeton=googleSessionStockeeV1();
    if(jeton){
      let expire=0;
      try{expire=Number(JSON.parse(String(localStorage.getItem(GOOGLE_SESSION_KEY)||"null")).expiresAt)||0;}catch(_){}
      /* Audit 2026-11-14 : un lien piégé ne doit jamais envoyer le jeton de session sans que le joueur le décide : confirmation obligatoire (le jeton voyage dans l'adresse locale, vers le port demandé par le lien). */
      confirmerEnvoiJetonV1("Relier SOREAL NGU IDLE sur ton ordinateur à ce compte ? Ne confirme que si tu viens de cliquer sur « Relier mon compte » dans l’application.",function(){
        statusV1("Retour vers SOREAL NGU IDLE sur ton ordinateur…",false);
        location.replace("http://127.0.0.1:"+l.port+"/liaison?etat="+encodeURIComponent(l.etat)+"&jeton="+encodeURIComponent(jeton)+"&expire="+expire);
      });
      return;
    }
    const clientId=await clientIdGoogleV1();
    if(clientId)await afficherConnexionGoogleV1(clientId,"Connecte-toi avec Google pour relier ta partie de l’application SOREAL NGU IDLE à ton compte.");
    else{masquerProgressionV1();statusV1("La connexion Google n’est pas disponible pour le moment.",true);}
  }

  /*
   * RELAIS de l'application Android hors ligne (Norman, 2026-10-30) : l'application ouvre cette page dans le NAVIGATEUR du téléphone avec « ?relais=<code> » (Google refuse la connexion dans sa WebView). Ici on ne lance PAS le jeu : le joueur se connecte avec
   * Google (ou sa connexion conservée est reprise), puis le jeton de session est déposé sur le serveur sous ce code (/api/v1/relais) ; l'application le retire et continue seule. Voir modules/apk-connexion-v1.js.
   */
  function relaisParamsV1(){
    try{
      const code=String(new URLSearchParams(location.search||"").get("relais")||"").toLowerCase();
      if(/^[0-9a-f]{24,64}$/.test(code))return code;
    }catch(_){}
    return "";
  }
  async function modeRelaisV1(code){
    const jeton=googleSessionStockeeV1();
    if(jeton){
      /* Audit 2026-11-14 (faille critique) : le code vient du LIEN : un lien piégé pouvait déposer sans clic le jeton de la victime sous un code connu de l'attaquant, qui le relisait. Confirmation obligatoire, avec les 4 derniers caractères du code, affichés aussi dans l'application : ils doivent être les mêmes. */
      confirmerEnvoiJetonV1("Relier l’application SOREAL NGU IDLE de ton téléphone à ce compte ? Le code ci-dessous doit être EXACTEMENT celui affiché dans l’application, sinon refuse. Code : "+code.slice(-4).toUpperCase(),function(){transmettreRelaisV1(code,jeton);});
      return;
    }
    const clientId=await clientIdGoogleV1();
    if(clientId)await afficherConnexionGoogleV1(clientId,"Connecte-toi avec Google : ton compte sera relié à l’application SOREAL NGU IDLE de ton téléphone.");
    else{masquerProgressionV1();statusV1("La connexion Google n’est pas disponible pour le moment.",true);}
  }
  async function transmettreRelaisV1(code,jeton){
    {
      statusV1("Connexion de l’application…",false);
      try{
        const reponse=await fetch("/api/v1/relais",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+jeton},body:JSON.stringify({code:code})});
        const data=await reponse.json().catch(function(){return null;});
        if(reponse.ok&&data&&data.ok){
          masquerProgressionV1();
          statusV1("✅ Compte connecté. Reviens dans l’application SOREAL NGU IDLE : elle continue toute seule.",false);
          zoneConnexionV1().innerHTML="";
          return;
        }
        throw new Error("relais");
      }catch(_){
        statusV1("La connexion n’a pas pu être transmise à l’application. Reviens dans l’application et réessaie.",true);
      }
    }
  }
  /* Confirmation avant tout envoi du jeton de session hors de cette page (relais de l'application Android, liaison de l'exe). */
  function confirmerEnvoiJetonV1(texte,suite){
    masquerProgressionV1();
    statusV1(texte,false);
    const zone=zoneConnexionV1();
    zone.innerHTML="";
    const oui=document.createElement("button"),non=document.createElement("button");
    oui.type=non.type="button";
    oui.textContent="Relier";non.textContent="Refuser";
    oui.style.cssText="margin:0 6px;padding:9px 18px;border-radius:999px;border:1px solid rgba(129,176,255,.5);background:#12213f;color:#dbe8ff;font-weight:800;cursor:pointer";
    non.style.cssText=oui.style.cssText;
    oui.addEventListener("click",function(){zone.innerHTML="";suite();});
    non.addEventListener("click",function(){zone.innerHTML="";statusV1("Liaison refusée. Tu peux fermer cette page.",true);});
    zone.appendChild(oui);zone.appendChild(non);
  }

  async function startV1(){
    /* Application Android hors ligne : tant qu'aucun compte n'est relié, l'écran de connexion (l'image du jeu en plein écran) passe avant tout. */
    try{const apk=window.__SOREAL_IDLE_APK_CONNEXION_V1__;if(apk&&apk.requis())await apk.demarrer();}catch(_e){}
    statusV1("Connexion à SOREAL NGU IDLE…",false);
    try{
      const relais=relaisParamsV1();
      if(relais){await modeRelaisV1(relais);return;}
      const liaison=liaisonParamsV1();
      if(liaison){await modeLiaisonV1(liaison);return;}
      const ticket=ticketFromHashV1();
      if(ticket){
        await consumeLaunchTicketV1(ticket);
        clearHashV1();
      }else{
        saveSessionV1(sessionV1());
      }
      try{if(window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__)window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__(42);}catch(_e){}

      /* Invité déjà connu de cet appareil : la session se rouvre toute seule (jamais de nouvelle connexion). */
      if(!sessionV1()&&cleInviteV1())await reconnecterInviteV1();
      if(!sessionV1()){
        /* Écran d'accueil : un pseudo suffit pour jouer ; le compte Google (s'il est configuré) sert à retrouver une partie. */
        const clientId=await clientIdGoogleV1();
        await afficherConnexionGoogleV1(clientId,"");
        return;
      }

      /* Session Google conservée (ni ticket APP / TV) : vérifier tout de suite que le jeu est ouvert à cette personne. */
      if(!ticket&&googleSessionStockeeV1()&&sessionV1()===googleSessionStockeeV1()){
        if(!(await verifierAccesGoogleV1()))return;
      }

      window.PAGE_ACTIVE="idle";
      if(!window.SOREAL_USER)window.SOREAL_USER={};

      if(typeof window.__ouvrirSorealIdleModuleV1__!=="function"){
        throw new Error("Interface SOREAL NGU IDLE non chargée.");
      }

      try{if(window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__)window.__SOREAL_IDLE_CHARGEMENT_ETAPE_V1__(52);}catch(_e){}
      window.__ouvrirSorealIdleModuleV1__();
    }catch(error){
      statusV1(error&&error.message?error.message:String(error||"Erreur SOREAL NGU IDLE"),true);
    }
  }

  /*
   * Service worker (sw-idle-v1.js) : copie des fichiers du jeu sur l'appareil, pour rouvrir le jeu sans internet. « ?sw=0 » = arrêt d'urgence : le supprime avec ses copies.
   */
  (function(){
    try{
      if(!("serviceWorker" in navigator))return;
      if(new URLSearchParams(location.search||"").get("sw")==="0"){
        navigator.serviceWorker.getRegistrations().then(function(l){l.forEach(function(r){r.unregister();});}).catch(function(){});
        if(window.caches)caches.keys().then(function(n){n.forEach(function(k){if(k.indexOf("soreal-idle-coque-")===0)caches.delete(k);});}).catch(function(){});
        return;
      }
      window.addEventListener("load",function(){navigator.serviceWorker.register("/sw-idle-v1.js",{scope:"/"}).catch(function(){});});
    }catch(_){}
  })();

  window.__SOREAL_IDLE_STANDALONE_V1__={
    start:startV1,
    call:callIdleV1,
    session:sessionV1,
    logout:deconnexionV1,
    boutonLierGoogle:boutonLierGoogleV1,
    estSessionGoogle:function(){return Boolean(googleSessionStockeeV1())&&sessionV1()===googleSessionStockeeV1();}
  };
})();
