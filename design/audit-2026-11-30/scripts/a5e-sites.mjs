import {files,raw,strip} from './lib.mjs';
import fs from 'fs';
const {opSet}=JSON.parse(fs.readFileSync('ops.json','utf8'));
const prod=files.filter(f=>/^(cloudflare\/(public|local|tools)|desktop\/)/.test(f)&&/\.(js|mjs|html)$/.test(f)&&!/moteur-local-worker-v1|vendor|mediapipe|node_modules|dist\/|_stage/.test(f));
const tests=files.filter(f=>/^cloudflare\/tests\/.*\.mjs$/.test(f));
const cnt=(t,s)=>t.split(s).length-1;
const res=[];
const txt={}; for(const f of prod){ if(/moteur-local-v1\.js$/.test(f))continue; txt[f]=strip(f); }
for(const o of opSet){
  let n=0,where=[];
  for(const f of prod){ const t=txt[f]; if(!t)continue;
    const k=cnt(t,'.'+o+'(')+cnt(t,"'"+o+"'")+cnt(t,'"'+o+'"')+cnt(t,'`'+o+'`')+cnt(t,'.'+o+' (');
    if(k){n+=k;where.push(f.replace('cloudflare/public/','')+'x'+k);} }
  const nt=tests.filter(f=>raw(f).includes(o)).length;
  res.push([n,o,nt,where.join(' ; ')]);
}
res.sort((a,b)=>a[0]-b[0]);
for(const r of res.filter(r=>r[0]<=1))console.log(r.join(' | '));
console.log('total ops',res.length,'sans site',res.filter(r=>r[0]===0).length);
