import fs from 'fs';
import path from 'path';
import {R,files,raw,isGenerated} from './lib.mjs';
const size=f=>{try{return fs.statSync(R+f).size;}catch{return 0;}};
const textExt=/\.(js|mjs|cjs|html|css|json|jsonc|md|yml|yaml|bat|py|webmanifest|txt|svg)$/;
// corpus de texte « consommateur » : tout sauf les fichiers de données énormes et design/
const consumers=files.filter(f=>textExt.test(f)&&!/^design\/(apercu|archive|traductions|external)/.test(f)&&!/(traduction-anglais-dict|package-lock|moteur-local-worker-v1)/.test(f)&&!/node_modules/.test(f)&&size(f)<6e6);
let corpus=''; for(const f of consumers)corpus+='\n\u0001'+f+'\u0001\n'+raw(f);
// inclut le worker local généré (il référence des chemins)
console.log('corpus consommateur:',(corpus.length/1e6).toFixed(1),'Mo,',consumers.length,'fichiers');
const pub=files.filter(f=>/^cloudflare\/public\//.test(f)&&!/\.(js|css|html)$/.test(f)||/^cloudflare\/public\/.*\.(json)$/.test(f));
const res={orphelinsCertains:[],dossiersDynamiques:new Map(),tailleOrph:0};
const dirHit=new Map();
const idxDir=d=>{ if(dirHit.has(d))return dirHit.get(d); const r=corpus.includes('/'+d+'/')||corpus.includes('"'+d+'/')||corpus.includes("'"+d+"/")||corpus.includes('`'+d+'/'); dirHit.set(d,r); return r; };
for(const f of pub){
  const rel=f.replace('cloudflare/public/',''); const base=path.posix.basename(rel); const stem=base.replace(/\.[^.]+$/,'');
  if(/_headers|manifest|index\.html/.test(base))continue;
  const refd=corpus.includes(rel)||corpus.includes('/'+base)||corpus.includes("'"+base)||corpus.includes('"'+base)||corpus.includes('`'+base)||corpus.includes('/'+stem+'.')||corpus.includes('/'+stem+'"')||corpus.includes('/'+stem+"'")||corpus.includes('/'+stem+'`');
  if(refd)continue;
  const top=rel.split('/').slice(0,-1).join('/'); const topdirs=[]; const parts=rel.split('/'); for(let i=1;i<parts.length;i++)topdirs.push(parts.slice(0,i).join('/'));
  const dyn=topdirs.some(d=>idxDir(d));
  const rec={f,size:size(f),dyn};
  if(dyn){ const k=top; if(!res.dossiersDynamiques.has(k))res.dossiersDynamiques.set(k,{n:0,size:0,ex:[]}); const e=res.dossiersDynamiques.get(k); e.n++; e.size+=rec.size; if(e.ex.length<3)e.ex.push(base); }
  else { res.orphelinsCertains.push(rec); res.tailleOrph+=rec.size; }
}
console.log('fichiers de public/ (hors js/css/html):',pub.length);
console.log('\n## orphelins non référencés, sans dossier cité ('+res.orphelinsCertains.length+', '+(res.tailleOrph/1e6).toFixed(2)+' Mo)');
res.orphelinsCertains.sort((a,b)=>b.size-a.size).forEach(r=>console.log(r.size,r.f));
console.log('\n## non référencés par nom mais dans un dossier référencé dynamiquement (probable : générés par id) ');
for(const [k,e] of [...res.dossiersDynamiques].sort((a,b)=>b[1].size-a[1].size))console.log(k,'| fichiers sans citation de leur nom:',e.n,'| taille',(e.size/1e6).toFixed(2)+' Mo','| ex:',e.ex.join(','));
// JS/CSS de public jamais référencés
const code=files.filter(f=>/^cloudflare\/public\/[^/]+\.(js|css)$/.test(f)&&!/modules\//.test(f));
console.log('\n## js/css racine de public non référencés ('+code.length+' examinés)');
for(const f of code){ const base=path.posix.basename(f); const n=consumers.filter(g=>g!==f&&raw(g).includes(base)).length; if(!n)console.log(f,size(f)); }
// tools
console.log('\n## outils (cloudflare/tools, desktop/*.mjs, bench) jamais cités ailleurs');
const toolFiles=files.filter(f=>/^(cloudflare\/(tools|bench)\/[^/]+\.(mjs|js|py|bat)|desktop\/[^/]+\.(mjs|js)|cloudflare\/tools\/[^/]+\/[^/]+\.(mjs|js|py|bat))$/.test(f));
const cite=new Map();
for(const f of toolFiles){ const base=path.posix.basename(f); const n=consumers.filter(g=>g!==f&&raw(g).includes(base)); const nt=n.filter(g=>/^cloudflare\/tests\//.test(g)).length; const nw=n.filter(g=>/^\.github|package\.json/.test(g)).length; cite.set(f,[n.length,nt,nw]); if(n.length===0)console.log('AUCUNE CITATION',f,size(f)); }
console.log('\n## outils cités seulement par des docs/design (aucun test, workflow, package.json, autre outil)');
for(const f of toolFiles){ const base=path.posix.basename(f); const n=consumers.filter(g=>g!==f&&raw(g).includes(base)); if(n.length&&n.every(g=>/\.md$/.test(g)||/^design\//.test(g)||/^docs\//.test(g)))console.log(f,'<-',n.slice(0,3).join(','));}
// gros fichiers versionnés
console.log('\n## 40 plus gros fichiers versionnés');
const sz=files.map(f=>[size(f),f]).sort((a,b)=>b[0]-a[0]).slice(0,40); sz.forEach(([s,f])=>console.log((s/1e6).toFixed(2)+' Mo',f));
const byTop={}; for(const f of files){const t=f.split('/').slice(0,2).join('/'); byTop[t]=(byTop[t]||0)+size(f);}
console.log('\n## taille cumulée par dossier (2 niveaux), >1 Mo');
Object.entries(byTop).filter(([k,v])=>v>1e6).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>console.log((v/1e6).toFixed(1)+' Mo',k));
