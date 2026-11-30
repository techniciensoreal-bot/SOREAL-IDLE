import fs from 'fs';
import {files,raw,strip,isGenerated,esc} from './lib.mjs';
const jsFiles=files.filter(f=>/^cloudflare\/public\/(modules\/[^/]+|soreal-idle-ui|standalone-bridge|sw-idle-v1)\.js$/.test(f)&&!isGenerated(f)||/^cloudflare\/local\/moteur-local-worker\.js$/.test(f)||/^desktop\/(src\/.*\.mjs|coeur\.js)$/.test(f));
const keys=new Map(); // clé -> {w:Set,r:Set,d:Set,s:storage}
const dyn=[]; const idb=[];
const K=k=>{if(!keys.has(k))keys.set(k,{w:new Set(),r:new Set(),rm:new Set(),def:new Set(),store:new Set()});return keys.get(k);};
const reSet=new RegExp(String.raw`(local|session)Storage\s*\.\s*(setItem|getItem|removeItem)\s*\(\s*(?:(["'\x60])([^"'\x60]*)\3|([\w$.]+))`,'g');
for(const f of jsFiles){
  const c=strip(f);
  // constantes d'identifiants -> clé
  const idmap=new Map();
  for(const m of c.matchAll(new RegExp(String.raw`(?:const|let|var)\s+([\w$]+)\s*=\s*(["'])((?:soreal_idle_|sorealIdle)[^"']*)\2`,'g')))idmap.set(m[1],m[3]);
  for(const m of c.matchAll(new RegExp(String.raw`([\w$]+)\s*:\s*(["'])((?:soreal_idle_|sorealIdle)[^"']*)\2`,'g')))idmap.set('.'+m[1],m[3]);
  for(const m of c.matchAll(reSet)){
    const store=m[1], op=m[2]; let key=m[4]; let ident=m[5];
    if(key===undefined&&ident){ if(idmap.has(ident))key=idmap.get(ident); else { const t=ident.split('.').pop(); if(idmap.has('.'+t))key=idmap.get('.'+t); } }
    if(key===undefined){ dyn.push(f.replace('cloudflare/public/','')+' '+op+'('+ident+')'); continue; }
    if(/^`/.test(m[3]||'')&&key.includes('${')){ dyn.push(f.replace('cloudflare/public/','')+' '+op+'(`'+key+'`)'); continue; }
    const e=K(key); e.store.add(store);
    (op==='setItem'?e.w:op==='getItem'?e.r:e.rm).add(f.replace('cloudflare/public/',''));
  }
  // clés définies en constantes (même si l'accès passe par un wrapper)
  for(const m of c.matchAll(new RegExp(String.raw`["']((?:soreal_idle_|sorealIdle)[A-Za-z0-9_.:\-]*)["']`,'g'))){ K(m[1]).def.add(f.replace('cloudflare/public/','')); }
  for(const m of c.matchAll(new RegExp(String.raw`indexedDB\s*\.\s*open\s*\(\s*(["'\x60])([^"'\x60]*)\1`,'g')))idb.push(f.replace('cloudflare/public/','')+' open '+m[2]);
}
// wrappers : clés qui n'ont ni getItem ni setItem résolus mais sont définies
const EX=/^(soreal_idle_session_v1|soreal_idle_google_session_v1|soreal_idle_diag_v1|soreal_idle_perf_v1|soreal_idle_scummvm_journal_v1|soreal_idle_admin_prononciations_v1|soreal_idle_lecteur_chroniques_pos_v1|soreal_idle_prefs_|soreal_idle_volume_|soreal_idle_son_actif_|soreal_idle_tutorial_tts_auto_|soreal_idle_effet_|soreal_idle_boss_gong_index_|soreal_idle_victoire_boss_index_|soreal_idle_album_zoom_)/;
const rows=[...keys.entries()].sort((a,b)=>a[0]<b[0]?-1:1);
const out={ecritNeLuJamais:[],luNecritJamais:[],defSansAcces:[],exclusSuspects:[],nonExclusAppareil:[]};
for(const [k,e] of rows){
  const hasW=e.w.size>0,hasR=e.r.size>0;
  if(hasW&&!hasR) out.ecritNeLuJamais.push(k+'  écrit: '+[...e.w].join(',')+(e.def.size>e.w.size?'  (défini aussi dans '+[...e.def].join(',')+')':''));
  if(hasR&&!hasW) out.luNecritJamais.push(k+'  lu: '+[...e.r].join(',')+(e.def.size?'  (défini dans '+[...e.def].join(',')+')':''));
  if(!hasW&&!hasR&&e.rm.size===0) out.defSansAcces.push(k+'  défini: '+[...e.def].join(','));
  if(/volume|son_|_son|musique|voix|tts|effet|zoom|index_|gong/i.test(k)&&!EX.test(k)) out.nonExclusAppareil.push(k+'  ('+[...new Set([...e.w,...e.r,...e.def])].join(',')+')');
}
// motifs d'EXCLUES sans aucune clé correspondante dans le code
const patterns='soreal_idle_session_v1 soreal_idle_google_session_v1 soreal_idle_diag_v1 soreal_idle_perf_v1 soreal_idle_scummvm_journal_v1 soreal_idle_admin_prononciations_v1 soreal_idle_lecteur_chroniques_pos_v1 soreal_idle_prefs_ soreal_idle_volume_ soreal_idle_son_actif_ soreal_idle_tutorial_tts_auto_ soreal_idle_effet_ soreal_idle_boss_gong_index_ soreal_idle_victoire_boss_index_ soreal_idle_album_zoom_'.split(' ');
const allSrc=jsFiles.map(f=>strip(f)).join('\n');
for(const p of patterns){ const n=[...keys.keys()].filter(k=>k.startsWith(p)).length; const raw_=allSrc.includes(p); if(!n&&!raw_)out.exclusSuspects.push('motif EXCLUES sans aucune clé correspondante: '+p); }
console.log('clés trouvées:',keys.size,'| accès à clé calculée (non résolue):',dyn.length,'| IndexedDB open:',idb.length);
console.log('IndexedDB:',[...new Set(idb)].join(' ; '));
for(const k in out){console.log('\n## '+k+' ('+out[k].length+')');out[k].forEach(l=>console.log(l));}
console.log('\n## accès à clé calculée ('+dyn.length+')'); dyn.slice(0,80).forEach(l=>console.log(l));
