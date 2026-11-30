import fs from 'fs';
import {files,raw,strip} from './lib.mjs';
const html=raw('cloudflare/public/index.html');
const order=[...html.matchAll(/<script[^>]*\bsrc="\/?([^"?]+)/g)].map(m=>m[1]).filter(s=>/\.js$/.test(s)&&!/vendor\//.test(s));
const idx=new Map(order.map((s,i)=>[s,i]));
const prov=new Map(); // pont -> premier index fournisseur
const reA=new RegExp(String.raw`window\.(__[\w$]+__)\s*(?:\|\|)?=(?!=)`,'g');
const codes={};
for(const s of order){ const f='cloudflare/public/'+s.replace(/^modules\//,'modules/'); const c=strip(f); codes[s]=c; for(const m of c.matchAll(reA)){ if(!prov.has(m[1]))prov.set(m[1],idx.get(s)); } }
const reR=new RegExp(String.raw`window\.(__[\w$]+__)(?!\s*(?:\|\|)?=(?!=))`,'g');
const found=[];
for(const s of order){
  const L=codes[s].split('\n'); let depth=0;
  // profondeur d'accolades : on ne garde que les lignes à profondeur <=1 (corps de l'IIFE) ou 0
  let d=0;
  for(let i=0;i<L.length;i++){
    const line=L[i];
    const dBefore=d;
    for(const ch of line){ if(ch==='{'||ch==='('||ch==='[')d++; else if(ch==='}'||ch===')'||ch===']')d--; }
    // état de départ de la ligne : IIFE = '(function(){' ouvre 2 niveaux (parenthèse + accolade) -> corps à profondeur 2
    const ind=line.length-line.trimStart().length; if(ind>2)continue;
    if(/^\s*(?:async\s+)?function\b/.test(line))continue;
    for(const m of line.matchAll(reR)){
      const p=prov.get(m[1]); if(p===undefined)continue;
      if(p>idx.get(s)){ if(/if\s*\(\s*!?\s*window\.|typeof|\|\||&&|\?/.test(line)||true) found.push(s+':'+(i+1)+' lit '+m[1]+' fourni plus tard par '+order[p]+'  | '+line.trim().slice(0,110)); }
    }
  }
}
console.log('lectures à profondeur de corps d\'IIFE d\'un pont fourni par un script chargé APRÈS ('+found.length+')');
found.forEach(l=>console.log(l));
