import fs from 'fs';
import {files,raw,strip,isGenerated,esc} from './lib.mjs';
const rt=raw('cloudflare/src/idle-sqlite-runtime.js');
const i0=rt.indexOf('const IDLE_OPERATIONS={'); let i=i0+'const IDLE_OPERATIONS={'.length,d=1; while(d>0){const ch=rt[i++]; if(ch==='{')d++; else if(ch==='}')d--;}
const body=rt.slice(i0+'const IDLE_OPERATIONS={'.length,i-1);
const ops=[...body.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').matchAll(/(?:^|,|\n)\s*([A-Za-z_$][\w$]*)\s*(?::[^,\n]*)?(?=,|\n|$)/g)].map(m=>m[1]).filter(Boolean);
const opSet=[...new Set(ops)];
const contract=JSON.parse(raw('cloudflare/contracts/idle-protocol.json'));
const cset=new Set(contract.operations);
console.log('IDLE_OPERATIONS:',opSet.length,'(déclarées',ops.length,') contrat:',contract.operations.length,'protocolVersion',contract.protocolVersion);
console.log('dans IDLE_OPERATIONS pas dans le contrat:',opSet.filter(o=>!cset.has(o)));
console.log('dans le contrat pas dans IDLE_OPERATIONS:',[...cset].filter(o=>!opSet.includes(o)));
// listes
const mlv=raw('cloudflare/public/modules/moteur-local-v1.js');
const grab=(txt,start)=>{const a=txt.indexOf(start);const b=txt.indexOf('};',a);return [...txt.slice(a,b).matchAll(/([A-Za-z]\w*Sorealidle|[A-Za-z]\w*SorealIdle):1/g)].map(m=>m[1]);};
const LOCALES=grab(mlv,'const LOCALES={'); const MODIF=grab(mlv,'const MODIFIENT_LE_JOUEUR={');
const ls=raw('cloudflare/src/idle-local-sync-v1.js'); const a=ls.indexOf('OPERATIONS_DE_JEU_V1 = new Set(['); const b=ls.indexOf(']);',a);
const OPJ=[...ls.slice(a,b).replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/"(\w+)"/g)].map(m=>m[1]);
console.log('LOCALES',LOCALES.length,'MODIFIENT',MODIF.length,'OPERATIONS_DE_JEU_V1',OPJ.length);
console.log('LOCALES inconnues du moteur:',LOCALES.filter(o=>!opSet.includes(o)));
console.log('MODIFIENT inconnues:',MODIF.filter(o=>!opSet.includes(o)));
console.log('OPERATIONS_DE_JEU_V1 inconnues:',OPJ.filter(o=>!opSet.includes(o)));
console.log('LOCALES (modif joueur) absentes de OPERATIONS_DE_JEU_V1:',LOCALES.filter(o=>!OPJ.includes(o)));
console.log('OPERATIONS_DE_JEU_V1 absentes de LOCALES:',OPJ.filter(o=>!LOCALES.includes(o)));
console.log('chevauchement LOCALES/MODIFIENT:',LOCALES.filter(o=>MODIF.includes(o)));
// appelants
const prodRe=/^(cloudflare\/(public|local|tools|bench)|desktop\/|android\/|\.github)/;
const prod=files.filter(f=>prodRe.test(f)&&!isGenerated(f)&&/\.(js|mjs|html|py|bat|json|yml)$/.test(f)&&!/^cloudflare\/(public\/(voice|items)|tools\/voice-studio\/(voix|cache))/.test(f));
const prodTxt={}; for(const f of prod)prodTxt[f]=raw(f);
const srcFiles=files.filter(f=>/^cloudflare\/src\/.*\.js$/.test(f));
const tests=files.filter(f=>/^cloudflare\/tests\/.*\.mjs$/.test(f));
const res={clientDirect:[],srcAutre:[],testsSeul:[],aucun:[]};
for(const o of opSet){
  const re=new RegExp('(?<![\\w$])'+esc(o)+'(?![\\w$])');
  const pf=prod.filter(f=>re.test(strip2(f)));
  function strip2(f){return prodTxt[f];}
  const noContract=pf.filter(f=>!/contracts\//.test(f));
  const sf=srcFiles.filter(f=>{const c=raw(f);return re.test(c)&&!(f==='cloudflare/src/idle-sqlite-runtime.js'&&false);}).filter(f=>{const c=strip(f);const n=(c.match(new RegExp('(?<![\\w$])'+esc(o)+'(?![\\w$])','g'))||[]).length;const decl=(f.endsWith('idle-runtime-actions.js')||/idle-runtime-/.test(f))?1:0;return n>0;});
  const tf=tests.filter(f=>re.test(raw(f)));
  const strongProd=noContract.filter(f=>/^cloudflare\/public\/(modules|soreal-idle-ui|standalone-bridge)|^desktop\/|^android\/|cloudflare\/local\//.test(f));
  if(strongProd.length)res.clientDirect.push(o);
  else { // appelants internes src autres que la définition et IDLE_OPERATIONS ?
    const callers=sf.filter(f=>{ const c=strip(f); const n=(c.match(new RegExp('(?<![\\w$])'+esc(o)+'(?![\\w$])','g'))||[]).length; return n>0; });
    const other=noContract.filter(f=>true);
    if(tf.length)res.testsSeul.push(o+' (prod hors client: '+other.slice(0,3).join(',')+' ; tests:'+tf.length+')');
    else res.aucun.push(o+' (prod: '+other.slice(0,3).join(',')+')');
  }
}
console.log('\nop avec appelant client dans ce dépôt:',res.clientDirect.length);
console.log('\n## sans appelant client mais cités par des tests ('+res.testsSeul.length+')');res.testsSeul.forEach(x=>console.log(x));
console.log('\n## sans appelant client ni test ('+res.aucun.length+')');res.aucun.forEach(x=>console.log(x));
// appels client vers des opérations inexistantes : chaînes se terminant par SorealIdle
const bad=new Map();
for(const f of prod){ for(const m of prodTxt[f].matchAll(/['"`]([a-z]\w*SorealIdle)['"`]/g)){ if(!opSet.includes(m[1])){ if(!bad.has(m[1]))bad.set(m[1],new Set()); bad.get(m[1]).add(f);} } }
console.log('\n## appels/chaînes *SorealIdle vers des opérations inexistantes ('+bad.size+')');
for(const [k,s] of bad)console.log(k,[...s].slice(0,4).join(','));
fs.writeFileSync('ops.json',JSON.stringify({opSet,LOCALES,MODIF,OPJ},null,1));
