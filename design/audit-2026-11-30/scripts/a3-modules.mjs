import fs from 'fs';
const R='C:/Users/n0rma/Documents/Soreal-code/SOREAL-IDLE/';
const html=fs.readFileSync(R+'cloudflare/public/index.html','utf8');
const scripts=[...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
const diff=JSON.parse(html.match(/id="soreal-modules-differes-v1">([\s\S]*?)<\/script>/)[1]);
const dl=Object.values(diff).flat();
const mods=fs.readdirSync(R+'cloudflare/public/modules').filter(f=>fs.statSync(R+'cloudflare/public/modules/'+f).isFile());
const loaded=new Set(scripts.concat(dl).map(s=>s.split('?')[0].replace(/^\//,'')));
console.log('scripts index:',scripts.length,'differes:',dl.length);
// all text of repo to search refs
const files=fs.readFileSync('files.txt','utf8').split('\n').filter(Boolean);
const text={};
for(const f of files){ if(/\.(js|mjs|html|css|json|md|bat|jsonc|py)$/.test(f)&&!/audit-2026-11-30/.test(f)){try{const s=fs.readFileSync(R+f,'utf8');if(s.length<3e6)text[f]=s;}catch{}}}
for(const m of mods){
  const p='modules/'+m;
  if(!loaded.has(p)){
    const refs=Object.keys(text).filter(f=>f!=='cloudflare/public/'+p&&text[f].includes(m)).filter(f=>!/^cloudflare\/tests\//.test(f)||true);
    console.log('NON-CHARGE',m,'refs:',refs.slice(0,6).join(', '));
  }
}
for(const l of loaded){ if(!fs.existsSync(R+'cloudflare/public/'+l)) console.log('CHARGE-MAIS-ABSENT',l); }
// duplicates in index
const seen={};for(const s of scripts){const k=s.split('?')[0];seen[k]=(seen[k]||0)+1;}
for(const k in seen)if(seen[k]>1)console.log('DOUBLON index',k);
// order list
console.log(scripts.map(s=>s.split('?')[0].replace('/modules/','')).join(' '));
