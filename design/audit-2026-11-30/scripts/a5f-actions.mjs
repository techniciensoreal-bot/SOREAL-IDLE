import {files,raw,strip,isGenerated} from './lib.mjs';
// actions traitées côté moteur : comparaisons à `action`
const src=files.filter(f=>/^cloudflare\/src\/.*\.js$/.test(f));
const handled=new Map();
const reA=new RegExp(String.raw`\baction\s*(?:===|==|!==)\s*["']([\w-]+)["']`,'g');
const reB=new RegExp(String.raw`["']([\w-]+)["']\s*(?:===|==)\s*action\b`,'g');
const reC=new RegExp(String.raw`case\s*["']([\w-]+)["']\s*:`,'g');
for(const f of src){
  const c=strip(f);
  const isAct=/idle-ngu-actions|idle-runtime-actions|idle-ngu-pistes|idle-ngu-systemes|idle-adventure|idle-ngu-progression|idle-inventory/.test(f);
  for(const re of [reA,reB]) for(const m of c.matchAll(re)){ if(!handled.has(m[1]))handled.set(m[1],new Set()); handled.get(m[1]).add(f.replace('cloudflare/src/','')); }
  if(/idle-ngu-actions\.js$/.test(f)) for(const m of c.matchAll(reC)){ if(!handled.has(m[1]))handled.set(m[1],new Set()); handled.get(m[1]).add(f.replace('cloudflare/src/','')+'(case)'); }
}
// actions envoyées par le client
const prod=files.filter(f=>/^(cloudflare\/(public|local)|desktop\/)/.test(f)&&/\.(js|html)$/.test(f)&&!isGenerated(f)&&!/node_modules|dist\//.test(f));
const sent=new Map();
const reS=new RegExp(String.raw`\baction\s*:\s*["']([\w-]+)["']`,'g');
for(const f of prod){ const c=strip(f); for(const m of c.matchAll(reS)){ if(!sent.has(m[1]))sent.set(m[1],new Set()); sent.get(m[1]).add(f.replace('cloudflare/public/','')); } }
// dispatch dynamique : tableau de noms / mapping
console.log('actions comparées côté moteur (toutes variables action confondues):',handled.size,'| action:"x" côté client:',sent.size);
const onlyClient=[...sent.keys()].filter(k=>!handled.has(k));
const onlyServer=[...handled.keys()].filter(k=>!sent.has(k));
console.log('\n## envoyées par le client sans traitement évident côté moteur ('+onlyClient.length+') [bruit possible : action: pour autre chose que le protocole]');
for(const k of onlyClient)console.log(k,'<-',[...sent.get(k)].slice(0,3).join(','));
console.log('\n## traitées par le moteur sans envoi action:"x" dans ce dépôt ('+onlyServer.length+')');
for(const k of onlyServer){
  // cherche autres formes d'envoi : chaîne brute du nom
  let any=0; const w=[]; for(const f of prod){ const t=raw(f); if(t.includes("'"+k+"'")||t.includes('"'+k+'"')){any++; if(w.length<3)w.push(f.replace('cloudflare/public/',''));} }
  console.log(k,'| moteur:',[...handled.get(k)].slice(0,2).join(','),'| nom brut dans le client:',any,w.join(','));
}
