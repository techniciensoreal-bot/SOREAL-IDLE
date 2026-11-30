import fs from 'fs';
import path from 'path';
import {R,files,raw,isGenerated} from './lib.mjs';
const all=new Set(files); const bases=new Map(); for(const f of files){const b=path.posix.basename(f); if(!bases.has(b))bases.set(b,[]); bases.get(b).push(f);}
const scan=files.filter(f=>/\.(js|mjs|html|css|md)$/.test(f)&&!/^design\/(apercu|archive|traductions|external)/.test(f)&&!/^(docs|design)\/.*\.md$/.test(f)&&!isGenerated(f)&&!/node_modules|package-lock|traduction-anglais-dict/.test(f));
const re=new RegExp(String.raw`(?<![\w./@-])((?:cloudflare|design|docs|desktop|android)/[\w./-]+\.(?:js|mjs|md|json|css|html|py|bat|jsonc|yml)|(?:modules)/[\w./-]+\.(?:js|json))(?![\w-])`,'g');
const reBase=new RegExp(String.raw`(?<![\w./@-])([a-z][\w-]*-v\d+[\w-]*\.(?:js|css|json|mjs))`,'g');
const miss=new Map(); const missBase=new Map();
for(const f of scan){
  const t=raw(f);
  for(const m of t.matchAll(re)){
    let p=m[1].replace(/[.,;:]+$/,''); if(/\*|\$\{/.test(p))continue;
    const cand=[p,'cloudflare/public/'+p,'cloudflare/'+p];
    if(!cand.some(c=>all.has(c)||fs.existsSync(R+c))){ const k=p; if(!miss.has(k))miss.set(k,new Set()); miss.get(k).add(f); }
  }
  for(const m of t.matchAll(reBase)){
    const b=m[1]; if(!bases.has(b)&&!/-v\d+\.\w+$/.test('x')){ if(!missBase.has(b))missBase.set(b,new Set()); missBase.get(b).add(f); }
  }
}
console.log('## chemins cités (commentaires/code) vers un fichier inexistant ('+miss.size+')');
for(const [k,s] of miss)console.log(k,'<-',[...s].slice(0,3).join(', '));
console.log('\n## noms de fichiers versionnés (xxx-vN.ext) cités mais absents du dépôt ('+missBase.size+')');
for(const [k,s] of missBase)console.log(k,'<-',[...s].slice(0,3).join(', '));
// ancres docs/UI-MONOLITH-HISTORY.md#bloc-N
const hist=fs.existsSync(R+'docs/UI-MONOLITH-HISTORY.md')?raw('docs/UI-MONOLITH-HISTORY.md'):'';
const anchors=new Set([...hist.matchAll(/bloc-(\d+)/g)].map(m=>m[1]));
const cited=new Map(); for(const f of ['cloudflare/public/soreal-idle-ui.js']){ for(const m of raw(f).matchAll(/UI-MONOLITH-HISTORY\.md#bloc-(\d+)/g))cited.set(m[1],(cited.get(m[1])||0)+1); }
console.log('\nUI-MONOLITH-HISTORY.md existe:',fs.existsSync(R+'docs/UI-MONOLITH-HISTORY.md'),'taille',hist.length,'ancres présentes:',anchors.size,'ancres citées dans soreal-idle-ui.js:',cited.size,'; citées mais absentes:',[...cited.keys()].filter(k=>!anchors.has(k)).join(','));
// familles de modules à suffixes de version
const mods=files.filter(f=>/^cloudflare\/public\/modules\/[^/]+\.js$/.test(f)).map(f=>path.posix.basename(f));
const fam=new Map(); for(const m of mods){ const stem=m.replace(/-(?:v\d+|page|vdom)\w*\.js$/,'').replace(/-v\d+.*$/,''); if(!fam.has(stem))fam.set(stem,[]); fam.get(stem).push(m); }
console.log('\n## familles de modules partageant un même radical (>=3 fichiers)');
for(const [k,v] of fam) if(v.length>=3)console.log(k,'=>',v.join(', '));
// suffixes de version « vNNN » dans les noms de fichiers : distribution
const vs=new Map(); for(const m of mods){ const mm=/-v(\d+)\.js$/.exec(m); if(mm){ const n=Number(mm[1]); vs.set(n,(vs.get(n)||0)+1);} }
console.log('\n## modules dont le suffixe de version n\'est pas v1 :',mods.filter(m=>/-v(?!1\.js)\d+\.js$/.test(m)).join(' '));
