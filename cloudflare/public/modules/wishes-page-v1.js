/*
 * SOREAL IDLE — page Wishes (Norman, 2026-10-16 : audit d'architecture, découpage du monolithe).
 * Extrait tel quel de meta-progression-v130.js (même code, mêmes ponts window.__x__ pour les onclick inline).
 * Dépendances : window.__SOREAL_IDLE_META_V130__ et window.__SOREAL_IDLE_META_HOST_V130__, relus seulement à l'exécution
 * (l'ordre de chargement des <script> n'a pas d'importance). Expose window.__SOREAL_IDLE_WISHES_PAGE_V1__.
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_WISHES_PAGE_V1__)return;

      function systemeMetaParIdIdleV130_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.systemeMetaParIdIdleV130_.apply(null,arguments);}
      function libelleRessourceMetaIdleV130_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.libelleRessourceMetaIdleV130_.apply(null,arguments);}
      function dureeLongueNguIdleV1_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.dureeLongueNguIdleV1_.apply(null,arguments);}
      function capRessourceMetaIdleV1_(){return window.__SOREAL_IDLE_META_PARTAGE_V130__.capRessourceMetaIdleV1_.apply(null,arguments);}

      /*
       * Filtres et tris du jeu (WishesController 4856-4863 : abordables, non terminés, difficulté actuelle ; tri par coût de base ou coût total, du moins cher au plus cher).
       * Réglages du joueur, liés au compte (règle n°6).
       */
      const CLE_FILTRES_V1='soreal_idle_wishes_filtres_v1';
      function lireFiltresV1(){
        let o=null;
        try{o=JSON.parse(localStorage.getItem(CLE_FILTRES_V1)||'null');}catch(_e){o=null;}
        o=o||{};
        return {abordables:Boolean(o.abordables),nonMax:Boolean(o.nonMax),difficulte:Boolean(o.difficulte),tri:o.tri==='base'||o.tri==='total'?o.tri:''};
      }
      function niveauSouhaitV1(p){return Number(p.state&&p.state.level)||0;}
      function coutTotalV1(p){
        const n=niveauSouhaitV1(p),max=Number(p.levels)||0;
        return n>=max?0:0.5*(Number(p.speedDivider)||0)*(max-n)*(max+n+1);
      }
      function filtrerSouhaitsV1(pistes,f){
        const liste=pistes.filter(function(p){
          return !(f.difficulte&&p.horsDifficulte)&&!(f.abordables&&!p.abordable)&&!(f.nonMax&&niveauSouhaitV1(p)>=Number(p.levels));
        });
        if(f.tri)liste.sort(function(a,b){return f.tri==='base'?(Number(a.speedDivider)||0)-(Number(b.speedDivider)||0):coutTotalV1(a)-coutTotalV1(b);});
        return liste;
      }
      function barreFiltresV1(f){
        const coche=function(cle,libelle){
          return '<label><input type="checkbox"'+(f[cle]?' checked':'')+' onchange="window.__filtrerSouhaitsIdleV1__(\''+cle+'\',this.checked)"> '+libelle+'</label>';
        };
        const choix=function(v,libelle){return '<option value="'+v+'"'+(f.tri===v?' selected':'')+'>'+libelle+'</option>';};
        return '<div class="ws-filtres">'+
          coche('abordables','Abordables')+coche('nonMax','Non terminés')+coche('difficulte','Difficulté actuelle')+
          '<select onchange="window.__filtrerSouhaitsIdleV1__(\'tri\',this.value)">'+choix('','Ordre normal')+choix('base','Tri par coût de base')+choix('total','Tri par coût total')+'</select>'+
        '</div>';
      }
      window.__filtrerSouhaitsIdleV1__=function(cle,valeur){
        const f=lireFiltresV1();
        f[cle]=cle==='tri'?String(valeur||''):Boolean(valeur);
        try{localStorage.setItem(CLE_FILTRES_V1,JSON.stringify(f));}catch(_e){}
        const H=window.__SOREAL_IDLE_META_HOST_V130__;
        if(H&&typeof H.rafraichirMenuRacineIdleV28_==='function')H.rafraichirMenuRacineIdleV28_();
      };

      /*
       * Wishes (2026-09-23) : jusqu'à 4 slots, chacun avec son souhait et sa propre allocation
       * Energy/Magic/R3. Toutes les valeurs (slots débloqués, durées, plafonds) viennent du
       * snapshot serveur j.systemes.wishSlots ; les boutons 0/25/50/100 % visent la part libre
       * du cap (le serveur plafonne de toute façon à ce que le joueur possède).
       */
      function pageWishesIdleV1_(j){
        const H=window.__SOREAL_IDLE_META_HOST_V130__;
        const titre=H.entetePageIdleV28_('🌠 Wishes','Chaque slot travaille sur son propre souhait avec sa propre allocation d\'Énergie, de Magie et de Ressource 3. Répartir ses ressources sur plusieurs souhaits est très efficace : doubler une ressource n\'accélère un souhait que d\'environ 12,5 %.');
        const sys=systemeMetaParIdIdleV130_(j,'wishes');
        const snap=(j&&j.systemes)||{};
        const ws=snap.wishSlots||null;
        if(!sys||!sys.state||!sys.state.unlocked||!ws){
          return '<div class="soreal-idle-section-v8" style="text-align:center;padding:26px">Rien à afficher pour le moment.</div>';
        }
        const pistes=Array.isArray(sys.tracks)?sys.tracks:[];
        /* Wiki : chaque souhait exige une difficulté (Evil ou Sadistic) ; à une difficulté plus basse la liste est vide. */
        if(!pistes.length)return titre+'<div class="soreal-idle-section-v8" style="text-align:center;padding:26px">Aucun souhait n’est disponible à cette difficulté pour l’instant.</div>';
        const filtres=lireFiltresV1();
        const visibles=filtrerSouhaitsV1(pistes,filtres);
        const systemes=Array.isArray(snap.systems)?snap.systems:[];
        const slots=Array.isArray(ws.slots)?ws.slots:[];
        const ressources=['energy','magic','r3'];
        function capDe(r){return capRessourceMetaIdleV1_(snap,r);}
        function alloueAilleurs(r,indexSlot){
          let total=0;
          systemes.forEach(function(x){
            if(!x||x.id==='wishes')return;
            total+=Math.max(0,H.idleNombre_(x.state&&x.state.allocation&&x.state.allocation[r]||0));
          });
          slots.forEach(function(sl){
            if(sl.index!==indexSlot)total+=Math.max(0,H.idleNombre_(sl.allocation&&sl.allocation[r]));
          });
          return total;
        }
        const occupes={};
        slots.forEach(function(sl){if(sl.unlocked&&sl.wish)occupes[sl.wish]=sl.index;});
        const src=ws.sources||{};
        const resume=
          '<div class="ws-hero"><div class="ws-hero-texte"><div class="ws-hero-titre">Fais un vœu</div><div class="ws-hero-sous">Chaque lampe abrite un génie qui réalise un vœu. Nourris-le avec tes ressources : plus tu en donnes, plus vite il l’exauce.</div></div>'+
            '<div class="ws-chiffres">'+
              '<div class="ws-chiffre">🎰 Slots débloqués<b>'+H.idleEntier_(ws.slotCount)+'</b></div>'+
              '<div class="ws-chiffre">⏳ Temps minimum par niveau<b>'+dureeLongueNguIdleV1_(ws.minSecondsPerLevel)+'</b></div>'+
              '<div class="ws-chiffre">💨 Vitesse des souhaits<b>x'+H.formatGrandNombreIdleV70_(Math.max(0,H.idleNombre_(ws.speedMultiplier)),2)+'</b></div>'+
            '</div></div>'+
          '<div class="ws-etapes">'+
            '<div class="ws-etape"><i>1</i><span><b>Choisis un vœu</b> pour chaque lampe, dans la liste.</span></div>'+
            '<div class="ws-etape"><i>2</i><span><b>Nourris la lampe</b> avec de l’énergie, de la magie ou de la ressource 3 (+, − ou Max).</span></div>'+
            '<div class="ws-etape"><i>3</i><span><b>Le vœu s’exauce</b> niveau après niveau, tout seul. Plusieurs lampes à la fois, c’est bien plus efficace.</span></div>'+
          '</div>'+
          /* ANTI-SPOIL : seules les sources de slot déjà obtenues sont citées (jamais celles qui restent à débloquer). */
          '<div class="ws-note">Sources des slots obtenues : base'+(src.trollEvil?' · Troll Challenge Evil':'')+(src.pinkHeart?' · My Pink Heart':'')+(src.quirk?' · Quirk « A Wish Slot! »':'')+'</div>';
        function carte(sl){
          const numero=sl.index+1;
          if(!sl.unlocked)return '';/* ANTI-SPOIL : un slot encore verrouillé n'apparaît pas (ni cadenas, ni sources). */
          /* Le souhait du slot reste proposé même si un filtre le cache. */
          const enPlace=sl.wish&&!visibles.some(function(p){return p.id===sl.wish;})?pistes.filter(function(p){return p.id===sl.wish;}):[];
          const options=['<option value=""'+(sl.wish?'':' selected')+'>— Aucun souhait —</option>'].concat(enPlace.concat(visibles).filter(function(p){
            const st=p.state||{};
            const fini=H.idleNombre_(st.level)>=H.idleNombre_(p.levels);
            const ailleurs=occupes[p.id]!==undefined&&occupes[p.id]!==sl.index;
            return p.id===sl.wish||(!fini&&!ailleurs);
          }).map(function(p){
            const st=p.state||{};
            return '<option value="'+H.idleHtml_(p.id)+'"'+(p.id===sl.wish?' selected':'')+'>#'+H.idleHtml_(p.id)+' · '+H.idleHtml_(p.name)+' ('+H.idleEntier_(st.level)+'/'+H.idleEntier_(p.levels)+')</option>';
          })).join('');
          const choix='<select class="ws-choix" onchange="window.__actionMetaIdleV130__({action:\'setWishSlot\',slot:'+sl.index+',wish:this.value})">'+options+'</select>';
          const pct=Math.max(0,Math.min(100,H.idleNombre_(sl.progress)*100));
          const etat=!sl.wish
            ?'Aucun souhait dans ce slot.'
            :sl.done
              ?'✔ Souhait terminé : choisis-en un autre.'
              :(sl.secondsRemaining!==null&&sl.secondsRemaining!==undefined
                ?'Niveau suivant dans ≈ '+dureeLongueNguIdleV1_(sl.secondsRemaining)+' (niveau complet : '+dureeLongueNguIdleV1_(sl.secondsPerLevel)+') · '+(sl.secondsPerLevel>0?(1/sl.secondsPerLevel<0.005?'< 0,01':Math.min(50,1/sl.secondsPerLevel).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})):'0,00')+' niv/s'
                :'Alloue de l\'Énergie, de la Magie ET de la Ressource 3 pour progresser.');
          const allocations=ressources.map(function(r){
            const verrou=(r==='magic'&&!ws.magicUnlocked)||(r==='r3'&&!ws.r3Unlocked);
            if(verrou)return '';/* ANTI-SPOIL : une ressource non débloquée n'apparaît pas. */
            const dispo=Math.max(0,capDe(r)-alloueAilleurs(r,sl.index));
            const courantSlot=Math.floor(H.idleNombre_(sl.allocation&&sl.allocation[r]));
            const argsVoeu=sl.index+',\''+r+'\',';
            const finVoeu=','+courantSlot+','+Math.floor(dispo)+')';
            /* + − MAX comme dans les autres menus (Input partagé) ; MAX place tout ce qui est libre pour ce souhait. */
            const boutons=
              '<button type="button" class="soreal-idle-expand-button-v25" title="Retirer la valeur de Input" onclick="window.__SOREAL_IDLE_ALLOC_V1__.ajusterVoeu('+argsVoeu+'\'moins\''+finVoeu+'">−</button>'+
              '<button type="button" class="soreal-idle-expand-button-v25" title="Placer la valeur de Input" onclick="window.__SOREAL_IDLE_ALLOC_V1__.ajusterVoeu('+argsVoeu+'\'plus\''+finVoeu+'">+</button>'+
              '<button type="button" class="soreal-idle-expand-button-v25" title="Placer toute la ressource libre" onclick="window.__SOREAL_IDLE_ALLOC_V1__.ajusterVoeu('+argsVoeu+'\'max\''+finVoeu+'">Max</button>'+
              '<button type="button" class="soreal-idle-expand-button-v25" title="Retirer toute l’énergie de cette barre" onclick="window.__SOREAL_IDLE_ALLOC_V1__.ajusterVoeu('+argsVoeu+'\'zero\''+finVoeu+'">0</button>';
            return '<div class="ws-alloc ws-alloc-'+r+'"><div class="ws-alloc-tete"><span>'+libelleRessourceMetaIdleV130_(r)+'</span><b>'+H.formatGrandNombreIdleV70_(H.idleNombre_(sl.allocation&&sl.allocation[r]))+'</b></div>'+
              '<div class="ws-alloc-boutons">'+boutons+'</div></div>';
          }).join('');
          const nomVoeu=sl.wish?H.idleHtml_(sl.name):'';
          const lampe='<img class="ws-lampe" src="/img/souhaits/lampe-'+(sl.wish&&!sl.done?'on':'off')+'.webp" width="84" height="84" alt="" aria-hidden="true">';
          const bulle=sl.wish
            ?'<div class="ws-bulle"><small>'+(sl.done?'Vœu exaucé !':'Mon vœu…')+'</small><b>'+nomVoeu+'</b><span>'+H.idleHtml_(sl.effect)+'</span></div>'
            :'<div class="ws-bulle ws-bulle-vide"><small>Cette lampe dort.</small><b>Choisis un vœu pour la réveiller.</b></div>';
          return '<div class="ws-slot'+(sl.wish&&!sl.done?' ws-slot-actif':'')+'">'+
            '<div class="ws-slot-tete"><span class="ws-slot-num">Lampe '+numero+'</span>'+(sl.wish?'<span class="ws-niveau">Niveau '+H.idleEntier_(sl.level)+' / '+H.idleEntier_(sl.maxLevel)+'</span>':'')+'</div>'+
            '<div class="ws-slot-corps">'+lampe+bulle+'</div>'+
            '<label class="ws-etiq">'+(sl.wish?'Changer de vœu':'Choisir un vœu')+choix+'</label>'+
            (sl.wish?'<div class="ws-etiq">Vers le niveau suivant<div class="ws-barre"><i style="transform:scaleX('+(pct/100)+')"></i></div></div>':'')+
            '<div class="ws-etat">'+etat+'</div>'+
            '<div class="ws-nourrir"><div class="ws-etiq">Nourris la lampe</div>'+allocations+'</div>'+
          '</div>';
        }
        const liste=visibles.map(function(p){
          const st=p.state||{};
          return '<div class="ws-liste-ligne"><b>#'+H.idleHtml_(p.id)+' · '+H.idleHtml_(p.name)+'</b> · Niv. '+H.idleEntier_(st.level)+' / '+H.idleEntier_(p.levels)+(p.active?' · ▶️ en cours':'')+'<br><span>'+H.idleHtml_(p.effect||'')+'</span></div>';
        }).join('');
        const cadresVoeux=window.__SOREAL_IDLE_ALLOC_V1__
          ?'<div class="soreal-idle-bt-toolbar-v120">'+window.__SOREAL_IDLE_ALLOC_V1__.entree('sorealIdleGenInputV1')+
            ressources.filter(function(r){return !((r==='magic'&&!ws.magicUnlocked)||(r==='r3'&&!ws.r3Unlocked));}).map(function(r){return window.__SOREAL_IDLE_ALLOC_V1__.cadres(r,'wishes');}).join('')+'</div>'
          :'';
        return titre+'<div class="ws-page">'+resume+
          '<div class="ws-slots">'+slots.map(carte).join('')+'</div>'+
          (cadresVoeux?'<div class="ws-reserve"><div class="ws-reserve-titre">Ta réserve : ce que tu peux donner aux lampes</div>'+cadresVoeux+'</div>':'')+
          barreFiltresV1(filtres)+
          '<details class="ws-tous"><summary><b>Tous les souhaits</b></summary>'+liste+'</details></div>';
      }

  window.__SOREAL_IDLE_WISHES_PAGE_V1__={
    pageWishesIdleV1_:pageWishesIdleV1_
  };
})();
