/*
 * La vie du décor de jour du NGU (Norman, 2026-12-24 : « qu'on voit des animaux divers qui gambadent, des oiseaux également »). Dessins originaux en SVG (les pattes et les ailes bougent dans le dessin),
 * posés sur la peinture. Visibles seulement quand de l'énergie est placée ; plus la ligne la plus rapide va vite, plus ils sont nombreux, un par un : un seul à 1 niveau/s et moins, tous à 50 niveaux/s (data-nl-vie = nombre d'animaux montrés).
 */
(function(){
  'use strict';
  if(window.__SOREAL_IDLE_NGU_FAUNE_V1__)return;

  function svg(vb,corps){
    return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'"><style>.a{animation:a .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 8%}.b{animation-delay:-.5s}'+
      '@keyframes a{from{transform:rotate(26deg)}to{transform:rotate(-26deg)}}.w{animation:w .34s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:92% 90%}@keyframes w{from{transform:scaleY(1)}to{transform:scaleY(-.7)}}'+
      '.p{animation:p .16s ease-in-out infinite alternate;transform-origin:20px 16px}@keyframes p{from{transform:scaleX(1)}to{transform:scaleX(.25)}}@media(prefers-reduced-motion:reduce){.a,.w,.p{animation:none}}</style>'+corps+'</svg>')+'")';
  }
  function patte(x,y,h,c,cl){return '<rect class="a '+cl+'" x="'+x+'" y="'+y+'" width="5" height="'+h+'" rx="2.5" fill="'+c+'"/>';}

  var DESSINS={
    lapin:svg('0 0 80 60',patte(24,42,14,'#a8917c','')+patte(34,42,14,'#a8917c','b')+patte(52,42,14,'#c4ad96','b')+
      '<ellipse cx="36" cy="38" rx="20" ry="13" fill="#cdb8a2"/><circle cx="15" cy="34" r="6" fill="#fff8ee"/><circle cx="56" cy="28" r="11" fill="#d9c6b1"/>'+
      '<ellipse cx="51" cy="11" rx="4" ry="13" fill="#cdb8a2" transform="rotate(-14 51 11)"/><ellipse cx="62" cy="11" rx="4" ry="13" fill="#d9c6b1" transform="rotate(8 62 11)"/><ellipse cx="62" cy="11" rx="1.8" ry="9" fill="#eaa6a0" transform="rotate(8 62 11)"/><circle cx="60" cy="26" r="1.8" fill="#2c2118"/><circle cx="67" cy="31" r="1.6" fill="#d9807a"/>'),
    renard:svg('0 0 100 64',patte(30,40,20,'#5b2f1c','')+patte(40,40,20,'#5b2f1c','b')+patte(62,40,20,'#5b2f1c','b')+patte(70,40,20,'#5b2f1c','')+
      '<path d="M26 36C10 40 2 28 3 18c10 10 16 6 28 12z" fill="#d9691f"/><path d="M3 18c1 7 5 11 10 12-1-5-4-9-10-12z" fill="#fff3e0"/><ellipse cx="50" cy="36" rx="26" ry="12" fill="#e57a28"/>'+
      '<path d="M66 30l8-22 7 12 9-10 1 20 9 6-12 8c-10 3-20-2-22-14z" fill="#e57a28"/><path d="M82 38l18-2-12 8c-5 2-9 0-11-3z" fill="#fff3e0"/><circle cx="86" cy="28" r="2" fill="#2c2118"/><circle cx="99" cy="36" r="2.4" fill="#2c2118"/>'),
    cerf:svg('0 0 100 100',patte(28,60,36,'#6d4528','')+patte(38,60,36,'#6d4528','b')+patte(58,60,36,'#825434','b')+patte(66,60,36,'#825434','')+
      '<ellipse cx="46" cy="58" rx="27" ry="15" fill="#a86d3f"/><circle cx="20" cy="50" r="6" fill="#f4e4cc"/><path d="M62 52l8-30 12 2-6 34z" fill="#a86d3f"/><ellipse cx="82" cy="24" rx="13" ry="9" fill="#b8794a" transform="rotate(18 82 24)"/>'+
      '<path d="M76 16C70 8 66 12 62 4m10 8c-1-5 0-8 2-11m6 14c3-6 2-10 7-13m-4 7c5 1 8-1 11-4" fill="none" stroke="#e8d3ae" stroke-width="3" stroke-linecap="round"/><path d="M72 18l-10-2 7 9z" fill="#a86d3f"/><circle cx="84" cy="22" r="2" fill="#2c2118"/><circle cx="93" cy="28" r="2.6" fill="#2c2118"/>'),
    mouton:svg('0 0 90 66',patte(28,44,19,'#3d3430','')+patte(36,44,19,'#3d3430','b')+patte(54,44,19,'#3d3430','b')+patte(62,44,19,'#3d3430','')+
      '<g fill="#f4efe2"><circle cx="24" cy="34" r="14"/><circle cx="37" cy="24" r="15"/><circle cx="55" cy="25" r="14"/><circle cx="62" cy="38" r="13"/><circle cx="45" cy="41" r="16"/><circle cx="28" cy="43" r="12"/></g>'+
      '<ellipse cx="73" cy="28" rx="11" ry="13" fill="#4a403b"/><ellipse cx="63" cy="23" rx="7" ry="3.5" fill="#4a403b" transform="rotate(20 63 23)"/><circle cx="70" cy="16" r="7" fill="#f4efe2"/><circle cx="77" cy="26" r="2.2" fill="#fff"/><circle cx="77.6" cy="26" r="1.2" fill="#000"/>'),
    ecureuil:svg('0 0 70 62',patte(30,44,15,'#8d3f17','')+patte(46,44,15,'#a84f1f','b')+
      '<path d="M28 46C4 50-2 24 10 9c9-11 24-6 21 4-10-2-16 6-11 14 4 7 12 6 14 12z" fill="#c4622a"/><ellipse cx="39" cy="40" rx="14" ry="11" fill="#b85824"/><circle cx="52" cy="27" r="10" fill="#c4622a"/><path d="M46 19l2-12 7 10z" fill="#a84f1f"/><circle cx="55" cy="25" r="1.8" fill="#2c2118"/><ellipse cx="44" cy="44" rx="7" ry="6" fill="#f1d5ae"/><circle cx="62" cy="29" r="1.6" fill="#2c2118"/>'),
    oiseau:svg('0 0 80 50','<path class="w" d="M36 27C26 12 16 8 4 8c8 12 16 20 30 22z" fill="#2f4a7a"/><ellipse cx="42" cy="30" rx="17" ry="8" fill="#3d5f96"/><path d="M27 30L8 38l4-9z" fill="#2f4a7a"/><circle cx="58" cy="25" r="7" fill="#46699f"/><path d="M63 23l12 3-11 4z" fill="#f0a52c"/><circle cx="60" cy="23" r="1.6" fill="#0d1526"/><path class="w" d="M46 27C40 10 30 4 18 3c6 14 14 22 26 26z" fill="#4f74ad"/>'),
    rouge:svg('0 0 80 50','<path class="w" d="M36 27C26 12 16 8 4 8c8 12 16 20 30 22z" fill="#8e2f28"/><ellipse cx="42" cy="30" rx="17" ry="8" fill="#c4473a"/><path d="M27 30L8 38l4-9z" fill="#8e2f28"/><circle cx="58" cy="25" r="7" fill="#d4584a"/><path d="M63 23l12 3-11 4z" fill="#f5c542"/><circle cx="60" cy="23" r="1.6" fill="#1b0d0d"/><path class="w" d="M46 27C40 10 30 4 18 3c6 14 14 22 26 26z" fill="#e0685a"/>'),
    papillon:svg('0 0 40 32','<g class="p"><path d="M20 16C12 0 1 2 3 11c1 6 9 7 17 5zM20 16c-8 2-14 6-11 11 4 5 10-1 11-11z" fill="#ffb02e"/><path d="M20 16C28 0 39 2 37 11c-1 6-9 7-17 5zM20 16c8 2 14 6 11 11-4 5-10-1-11-11z" fill="#ff8f1f"/></g><rect x="18.8" y="8" width="2.4" height="17" rx="1.2" fill="#3a2412"/>')
  };

  /* [dessin, rang d'apparition, x de départ %, x d'arrivée %, y % de l'image, largeur % de la page, durée s, décalage s] */
  var SOL=[
    ['lapin',1,4,30,93,4.6,19,3],['mouton',3,62,82,89.5,6,44,11],['renard',5,70,36,95.5,7,27,6],['ecureuil',7,90,74,97,3.8,15,2],['cerf',9,12,34,86,6.4,52,20],
    ['lapin',11,86,68,93.5,4,17,9],['mouton',13,20,8,90.5,5.4,39,30],['lapin',15,40,58,96.5,5,21,14],['cerf',17,80,60,85.5,5.8,58,5],['renard',19,8,44,91.5,6,23,17],
    ['ecureuil',21,44,62,88,3,13,7],['mouton',23,46,30,87,4.6,47,23],['lapin',25,72,96,97.5,5.2,18,1]
  ];
  /* [dessin, rang, y % (moitié haute de l'image < 55, sinon basse), largeur %, durée s, décalage s, sens] */
  var CIEL=[
    ['oiseau',2,30,3.6,34,4,1],['rouge',4,70,3.2,29,17,-1],['papillon',6,92,1.8,23,6,1],['oiseau',8,38,2.6,42,25,-1],['papillon',10,88,1.5,31,13,-1],['rouge',12,20,2.4,38,30,1],
    ['oiseau',14,74,2.8,26,9,1],['papillon',16,95,1.7,19,2,1],['oiseau',18,26,3,31,12,-1],['rouge',20,45,2.2,47,21,1],['oiseau',22,66,2,36,28,-1],['papillon',24,84,1.4,27,11,1],
    ['oiseau',26,34,1.8,50,40,1],['oiseau',27,35.5,1.6,50,38.6,1],['rouge',28,78,2.6,24,15,-1],['papillon',29,90,1.6,21,8,-1]
  ];

  var TOTAL=SOL.length+CIEL.length,RANGS=[];
  for(var r=1;r<=TOTAL;r++)RANGS.push(r);

  var CSS='.nl-faune{position:absolute;inset:0;container-type:inline-size;opacity:0;visibility:hidden;transition:opacity 1.2s ease,visibility 0s 1.2s}'+
    '.nl-v1[data-nl-ouvert="1"] .nl-faune{opacity:1;visibility:visible;transition:opacity 1.6s ease 1.2s,visibility 0s 1.2s}'+
    '.nl-faune>.nl-plan{position:absolute;left:0;bottom:0;width:100%;aspect-ratio:1536/1100;background-size:100% 100%}'+
    ['milieu','devant'].map(function(k){return '.nl-faune>.nl-plan.'+k+'{background-image:url("/img/ngu-plan-'+k+'-v1.webp")}';}).join('')+
    '.nl-faune>u{position:absolute;left:0;text-decoration:none;display:none;aspect-ratio:var(--f);width:var(--l);translate:var(--a) -100%}'+
    RANGS.map(function(k){return '.nl-v1[data-nl-vie="'+k+'"] .nl-faune>u:is('+RANGS.slice(0,k).map(function(n){return '.n'+n;}).join(',')+'){display:block}';}).join('')+
    '.nl-faune>u>b{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat}'+
    Object.keys(DESSINS).map(function(k){return '.nl-faune>u.'+k+'>b{background-image:'+DESSINS[k]+'}';}).join('')+
    '@media(prefers-reduced-motion:no-preference){'+
    '.nl-faune>u.sol{animation:nlMarche var(--d) linear var(--r) infinite}.nl-faune>u.sol>b{animation:nlBond .5s ease-in-out infinite alternate}.nl-faune>u.lapin>b,.nl-faune>u.ecureuil>b{animation:nlSaut .62s ease-in-out infinite}'+
    '.nl-faune>u.vol{animation:nlVol var(--d) linear var(--r) infinite}.nl-faune>u.vol>b{animation:nlPlane 3.4s ease-in-out infinite alternate}.nl-faune>u.papillon>b{animation:nlVoltige 2.3s ease-in-out infinite}'+
    '@keyframes nlMarche{0%{translate:var(--a) -100%;scale:var(--s) 1}49.9%{translate:var(--z) -100%;scale:var(--s) 1}50%{translate:var(--z) -100%;scale:var(--t) 1}99.9%{translate:var(--a) -100%;scale:var(--t) 1}100%{translate:var(--a) -100%;scale:var(--s) 1}}'+
    '@keyframes nlBond{from{translate:0 0}to{translate:0 -3%}}@keyframes nlSaut{0%,100%{translate:0 0}45%{translate:0 -38%}}'+
    '@keyframes nlVol{from{translate:var(--a) -100%;scale:var(--s) 1}to{translate:var(--z) -100%;scale:var(--s) 1}}@keyframes nlPlane{from{translate:0 -45%}to{translate:0 45%}}'+
    '@keyframes nlVoltige{0%,100%{translate:0 0}25%{translate:60% -90%}50%{translate:10% -20%}75%{translate:-55% -80%}}}';

  var FORMES={lapin:'4/3',renard:'25/16',cerf:'1',mouton:'15/11',ecureuil:'35/31',oiseau:'8/5',rouge:'8/5',papillon:'5/4'};
  /* Plans (Norman : « les plantes au premier plan doivent cacher les animaux quand ils passent derrière ») : les plantes détourées dans la peinture (tools/decouper-plans-ngu.mjs). Ordre : animaux du fond (pieds au-dessus
   * de 90,6 %), plantes du milieu, animaux proches, plantes du premier plan, puis oiseaux et papillons qui volent devant tout. */
  var LIMITE_FOND=90.6;
  function ratio(genre){var p=FORMES[genre].split('/');return Number(p[0])/(Number(p[1])||1);}
  /* « haut » : la moitié haute de la peinture (ciel) ; sinon la moitié basse (pré). Rendu fixe, les mêmes nœuds à chaque fois. */
  function noeuds(h,haut){
    var l=[],toile=Boolean(window.__SOREAL_IDLE_NGU_TOILE_V1__);
    function calque(cle,liste){return h('canvas',{key:cle,class:'nl-toile','data-nl-toile':'faune',ref:function(c){if(c)c.__liste=liste;}});}
    function sol(q){var droite=q[3]>q[2];return {sol:true,genre:q[0],n:q[1],a:q[2],z:q[3],y:q[4],l:q[5],d:q[6],r:q[7],s:droite?1:-1,f:ratio(q[0])};}
    function ciel(q){return {genre:q[0],n:q[1],y:q[2],l:q[3],d:q[4],r:q[5],s:q[6],a:q[6]>0?-8:108,z:q[6]>0?108:-8,f:ratio(q[0])};}
    function animal(q,i){
      var droite=q[3]>q[2];
      return h('u',{key:'s'+i,class:'sol '+q[0]+' n'+q[1],style:'top:'+q[4]+'%;--f:'+FORMES[q[0]]+';--l:'+q[5]+'%;--a:'+q[2]+'cqw;--z:'+q[3]+'cqw;--s:'+(droite?1:-1)+';--t:'+(droite?-1:1)+';--d:'+q[6]+'s;--r:-'+q[7]+'s'},h('b'));
    }
    if(!haut){
      var tous=SOL.map(function(q,i){return {q:q,n:animal(q,i)};});
      if(toile)l.push(calque('t1',SOL.filter(function(q){return q[4]<LIMITE_FOND;}).map(sol)));else tous.forEach(function(a){if(a.q[4]<LIMITE_FOND)l.push(a.n);});
      l.push(h('i',{key:'milieu',class:'nl-plan milieu'}));
      if(toile)l.push(calque('t2',SOL.filter(function(q){return q[4]>=LIMITE_FOND;}).map(sol)));else tous.forEach(function(a){if(a.q[4]>=LIMITE_FOND)l.push(a.n);});
      l.push(h('i',{key:'devant',class:'nl-plan devant'}));
    }
    if(toile)l.push(calque('t3',CIEL.filter(function(q){return (q[2]<55)===haut;}).map(ciel)));
    else CIEL.forEach(function(q,i){
      if((q[2]<55)!==haut)return;
      l.push(h('u',{key:'v'+i,class:'vol '+q[0]+' n'+q[1],style:'top:'+q[2]+'%;--f:'+FORMES[q[0]]+';--l:'+q[3]+'%;--a:'+(q[6]>0?-8:108)+'cqw;--z:'+(q[6]>0?108:-8)+'cqw;--s:'+q[6]+';--d:'+q[4]+'s;--r:-'+q[5]+'s'},h('b')));
    });
    return h('span',{class:'nl-faune','aria-hidden':'true'},l);
  }

  window.__SOREAL_IDLE_NGU_FAUNE_V1__={css:CSS,noeuds:noeuds,sol:SOL,ciel:CIEL,dessins:DESSINS,total:TOTAL};
})();
