import fs from 'fs';
import {R,files,raw,strip,isGenerated,wordCount,declLine,esc} from './lib.mjs';
const front=files.filter(f=>/^cloudflare\/public\/(modules\/[^/]+|soreal-idle-ui|standalone-bridge|sw-idle-v1)\.js$/.test(f)&&!isGenerated(f));
const out={fnMortes:[],cales:[],varMortes:[],pontsSansLecteur:[],pontsLusSansDef:[],regSansLecteur:[],regLusSansDef:[]};
const code={}; for(const f of front)code[f]=strip(f);
let fallback=0; for(const f of front)if(code[f].startsWith('/*FALLBACK*/')){fallback++;console.error('FALLBACK',f);}
const short=x=>x.replace('cloudflare/public/','');
console.error("start a",Date.now()%1e6);
// ---- (a) fonctions et variables mortes
for(const f of front){
  const c=code[f]; const T=new Map(); for(const mm of c.matchAll(/[A-Za-z0-9_$]+/g)){T.set(mm[0],(T.get(mm[0])||0)+1);}
  const reF=new RegExp(String.raw`^([ ]*)(?:async\s+)?function\*?\s+([\w$]+)\s*\(([^)]*)\)\s*\{([\s\S]{0,160})`,'gm');
  for(const m of c.matchAll(reF)){
    { let k=m.index-1; while(k>=0&&/\s/.test(c[k]))k--; if(k>=0&&/[,\[(=:?&|!]/.test(c[k]))continue; }
    const n=m[2]; const body=m[4]; const cale=/\.apply\(null,\s*arguments\)/.test(body); const cnt=(T.get(n)||0)-(cale&&body.includes('.'+n+'.apply')?1:0); if(cnt>1)continue;

    (cale?out.cales:out.fnMortes).push(short(f)+':'+declLine(f,n)+' '+n);
  }
  const reV=new RegExp(String.raw`^([ ]*)(?:const|let|var)\s+([\w$]+)\s*=`,'gm');
  for(const m of c.matchAll(reV)){
    const n=m[2]; if(m[1].length>4)continue; if((T.get(n)||0)>1)continue;
    out.varMortes.push(short(f)+':'+declLine(f,n)+' '+n+' (indent '+m[1].length+')');
  }
}
console.error("start c",Date.now()%1e6);
// ---- (c)/(d) ponts window.X
const allCodeFiles=files.filter(f=>/\.(js|mjs|html)$/.test(f)&&!isGenerated(f)&&/^(cloudflare\/(public|local)|desktop\/(src|[^/]+\.js)|android)/.test(f)&&!/node_modules|\/dist\//.test(f));
const corp={}; for(const f of allCodeFiles){corp[f]=/\.html$/.test(f)?raw(f):strip(f);}
const assigned=new Map();
const aRe=new RegExp(String.raw`(?:window|globalThis|self)\s*(?:\.([\w$]+)|\[\s*['"]([\w$]+)['"]\s*\])\s*(?:\|\|)?=(?!=)`,'g');
const selfRe=new RegExp(String.raw`(?:window|globalThis|self)\.([\w$]+)\s*=\s*(?:window|globalThis|self)\.\1\s*\|\|`,'g');
for(const f of allCodeFiles){ const c=corp[f].replace(selfRe,'window.$1=');
  for(const m of c.matchAll(aRe)){const n=m[1]||m[2];if(!assigned.has(n))assigned.set(n,new Set());assigned.get(n).add(f);}
  for(const m of c.matchAll(/Object\.assign\(\s*(?:window|globalThis)\s*,\s*\{([^}]*)\}/g)){for(const k of m[1].matchAll(/([\w$]+)\s*[:,]/g)){if(!assigned.has(k[1]))assigned.set(k[1],new Set());assigned.get(k[1]).add(f);}}
}
const testFiles=files.filter(f=>/^cloudflare\/tests\/.*\.mjs$/.test(f));
const nameRe=n=>new RegExp('(?<![\\w$])'+esc(n)+'(?![\\w$])','g');
const tok={}, asg={};
for(const f of allCodeFiles){
  const c=corp[f].replace(selfRe,'window.$1=');
  const m1=new Map(); for(const m of c.matchAll(/[\w$]+/g)){m1.set(m[0],(m1.get(m[0])||0)+1);} tok[f]=m1;
  const m2=new Map(); for(const m of c.matchAll(aRe)){const n=m[1]||m[2];m2.set(n,(m2.get(n)||0)+1);} asg[f]=m2;
}
const testTxt=testFiles.map(f=>raw(f)).join('\n\u0000\n');
for(const [n,fs_] of assigned){
  let total=0, other=0;
  for(const f of allCodeFiles){ const k=(tok[f].get(n)||0)-(asg[f].get(n)||0); if(k>0){total+=k; if(!fs_.has(f))other+=k;} }
  const testRef=testTxt.includes(n)?1:0;
  const where=[...fs_].map(short).join(',');
  if(total===0) out.pontsSansLecteur.push('CERTAIN '+n+' assigné dans '+where+' ; aucune lecture ; cité par des tests: '+(testRef?'oui':'non'));
  else if(other===0 && total<=2) out.pontsSansLecteur.push('VERIFIER '+n+' assigné dans '+where+' ; lu seulement dans le même fichier ('+total+'x) ; cité par des tests: '+(testRef?'oui':'non'));
}
const DOM=new Set('addEventListener removeEventListener location localStorage sessionStorage innerWidth innerHeight devicePixelRatio matchMedia requestAnimationFrame cancelAnimationFrame setTimeout clearTimeout setInterval clearInterval fetch navigator document performance screen history indexedDB crypto AudioContext webkitAudioContext speechSynthesis SpeechSynthesisUtterance Audio Image URL Blob open close parent top self postMessage getComputedStyle scrollTo scrollBy requestIdleCallback cancelIdleCallback visualViewport CSS Notification WebAssembly Worker alert confirm prompt print focus blur scrollY scrollX pageYOffset pageXOffset name opener frames length event onerror onunhandledrejection onresize onload isSecureContext caches structuredClone queueMicrotask btoa atob Promise Intl Math JSON Date Number String Array Object Map Set WeakMap MutationObserver ResizeObserver IntersectionObserver PerformanceObserver FileReader XMLHttpRequest FormData Event CustomEvent EventSource WebSocket MediaRecorder OffscreenCanvas createImageBitmap ImageData Path2D DOMParser DOMMatrix AbortController TextEncoder TextDecoder Capacitor webkitSpeechRecognition SpeechRecognition ontouchstart outerWidth outerHeight screenX screenY AudioBuffer GainNode Element Node HTMLElement dispatchEvent preact h render Fragment innerHeight screenLeft screenTop getSelection showOpenFilePicker showSaveFilePicker Android'.split(' '));
const readUndef=new Map();
const rRe=new RegExp(String.raw`(?:window|globalThis)\s*(?:\.([\w$]+)(?![\w$])|\[\s*['"]([\w$]+)['"]\s*\])(?!\s*(?:\|\|)?=(?!=))`,'g');
for(const f of allCodeFiles){
  for(const m of corp[f].matchAll(rRe)){
    const n=m[1]||m[2]; if(assigned.has(n)||DOM.has(n))continue;
    if(!readUndef.has(n))readUndef.set(n,new Set()); readUndef.get(n).add(f);
  }
}
for(const [n,s] of readUndef){ out.pontsLusSansDef.push(n+' lu dans '+[...s].map(short).slice(0,4).join(',')); }
console.error("start e",Date.now()%1e6);
// ---- (e) registre REG
const aliasRe=/(?:const|var|let)\s+([\w$]+)\s*=\s*window\.__SOREAL_IDLE_REG__/g;
const regW=new Map(),regR=new Map();
const add=(m,k,f)=>{if(!m.has(k))m.set(k,new Set());m.get(k).add(f);};
for(const f of front){
  const c=code[f]; const aliases=new Set(['REG']); for(const m of c.matchAll(aliasRe))aliases.add(m[1]);
  aliases.add('UI_PARTAGE_V1');
  for(const a of aliases){
    const A=esc(a);
    for(const m of c.matchAll(new RegExp(String.raw`(?<![\w$.])`+A+String.raw`\s*\.\s*([\w$]+)\s*(?:\|\|)?=(?!=)`,'g')))add(regW,m[1],f);
    for(const m of c.matchAll(new RegExp(String.raw`defineProperty\(\s*`+A+String.raw`\s*,\s*['"]([\w$]+)['"]`,'g')))add(regW,m[1],f);
    for(const m of c.matchAll(new RegExp(String.raw`Object\.assign\(\s*`+A+String.raw`\s*,\s*\{`,'g'))){
      let i=m.index+m[0].length,d=1,s=i; while(i<c.length&&d>0){const ch=c[i];if(ch==='{'||ch==='('||ch==='[')d++;else if(ch==='}'||ch===')'||ch===']')d--;i++;}
      const body=c.slice(s,i-1); let dd=0,cur='';const parts=[];for(const ch of body){if('{(['.includes(ch))dd++;if('})]'.includes(ch))dd--;if(ch===','&&dd===0){parts.push(cur);cur='';}else cur+=ch;} parts.push(cur);
      for(const p of parts){const mm=/^\s*([\w$]+)\s*(?::|$)/.exec(p);if(mm)add(regW,mm[1],f);}
    }
    for(const m of c.matchAll(new RegExp(String.raw`(?<![\w$.])`+A+String.raw`\s*\.\s*([\w$]+)(?![\w$])(?!\s*(?:\|\|)?=(?!=))`,'g')))add(regR,m[1],f);
    for(const m of c.matchAll(new RegExp(String.raw`(?<![\w$.])`+A+String.raw`\s*\[\s*['"]([\w$]+)['"]\s*\]`,'g')))add(regR,m[1],f);
    for(const m of c.matchAll(new RegExp(String.raw`\{([^}]*)\}\s*=\s*`+A+String.raw`\b`,'g')))for(const k of m[1].split(','))add(regR,k.split(':')[0].trim(),f);
  }
}
const dyn=front.filter(f=>/(REG|UI_PARTAGE_V1)\[[^'"\]]/.test(code[f]));
for(const [k,s] of regW){ if(k.startsWith('__'))continue; if(!regR.get(k)) out.regSansLecteur.push(k+' écrit dans '+[...s].map(short).join(',')); }
for(const [k,s] of regR){ if(k==='apply'||k==='call'||k.startsWith('__'))continue; if(!regW.has(k)) out.regLusSansDef.push(k+' lu dans '+[...s].map(short).slice(0,3).join(',')); }
console.log('FALLBACK files:',fallback,'| fichiers à accès dynamique REG[...]:',dyn.map(short).join(','));
console.log('assignés window:',assigned.size,'REG écrits:',regW.size,'REG lus:',regR.size);
for(const k in out){console.log('\n## '+k+' ('+out[k].length+')');for(const l of out[k])console.log(l);}
