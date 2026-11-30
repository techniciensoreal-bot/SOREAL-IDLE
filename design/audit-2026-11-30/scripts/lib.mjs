import fs from 'fs';
import {createRequire} from 'module';
export const R='C:/Users/n0rma/Documents/Soreal-code/SOREAL-IDLE/';
const require=createRequire(R+'cloudflare/local/');
export const esbuild=require('esbuild');
export const files=fs.readFileSync('C:/Users/n0rma/audit-mort/files.txt','utf8').split('\n').filter(Boolean);
const cache=new Map();
export function raw(f){ if(!cache.has(f)){try{cache.set(f,fs.readFileSync(R+f,'utf8'));}catch{cache.set(f,'');}} return cache.get(f); }
const sc=new Map();
// code sans commentaires (esbuild) ; repli: scanner naïf
export function strip(f){
  if(sc.has(f))return sc.get(f);
  const s=raw(f); let out;
  try{ out=esbuild.transformSync(s,{loader:'js',target:'esnext',legalComments:'none',minifyWhitespace:false}).code; }
  catch(e){ out=s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:'"`])\/\/[^\n]*/g,'$1'); out='/*FALLBACK*/'+out; }
  sc.set(f,out); return out;
}
export function isGenerated(f){return /moteur-local-worker-v1\.js$/.test(f)||/vendor\//.test(f)||/mediapipe/.test(f)||/preact/.test(f)||/sql-wasm/.test(f)||/node_modules/.test(f);}
export function wordCount(code,name){
  const re=new RegExp('(?<![\w$])'+name.replace(/\$/g,'\$')+'(?![\w$])','g'); let n=0; while(re.exec(code))n++; return n;
}
export function lineOf(f,re){const s=raw(f);const m=re.exec(s);if(!m)return 0;return s.slice(0,m.index).split('\n').length;}
export function declLine(f,n){
  const s=raw(f); const esc=n.replace(/\$/g,'\$');
  const re=new RegExp(String.raw`(?:function\*?|const|let|var|class)\s+`+esc+String.raw`(?![\w$])`);
  const m=re.exec(s); return m?s.slice(0,m.index).split('\n').length:0;
}
export function esc(n){return n.replace(/\$/g,String.raw`\$`);}
export function isExportedDecl(code,n){return new RegExp(String.raw`^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+`+esc(n)+String.raw`(?![\w$])`,'m').test(code);}
export function reexports(code,n){return new RegExp(String.raw`export\s*\{[^}]*(?<![\w$])`+esc(n)+String.raw`(?![\w$])[^}]*\}\s*from`).test(code);}
