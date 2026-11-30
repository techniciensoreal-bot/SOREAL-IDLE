import {R,files,raw,strip,isGenerated,wordCount,lineOf,declLine,isExportedDecl,reexports} from './lib.mjs';
const src=files.filter(f=>/^cloudflare\/src\/.*\.js$/.test(f));
const corpusFiles=files.filter(f=>/\.(js|mjs|cjs)$/.test(f)&&!isGenerated(f)&&!/^desktop\/(dist|_stage)/.test(f));
// corpus code sans lignes import/export-from
function sansImports(c){return c.replace(/^import\s[\s\S]*?from\s*["'][^"']+["'];?/gm,'').replace(/^import\s*["'][^"']+["'];?/gm,'').replace(/^export\s*(\{[\s\S]*?\}|\*[^;]*)\s*from\s*["'][^"']+["'];?/gm,'');}
const corp={}; for(const f of corpusFiles) corp[f]=sansImports(strip(f));
// aussi chaînes pour usages dynamiques : import(...) etc. déjà dans strip
const res={exportsMorts:[],exportsSeulementTests:[],exportsSeulementSrcInterne:[],importsInutiles:[],fnInutiles:[],constInutiles:[]};
for(const f of src){
  const code=strip(f);
  // exports
  const names=new Set();
  for(const m of code.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([\w$]+)/gm))names.add(m[1]);
  for(const m of code.matchAll(/^export\s*\{([^}]*)\}/gm)){ for(const p of m[1].split(',')){const t=p.trim();if(!t)continue;const mm=t.split(/\s+as\s+/);names.add((mm[1]||mm[0]).trim());}}
  for(const n of names){
    let inSrc=0,inTests=0,inOther=0,own=wordCount(corp[f],n);
    for(const g of Object.keys(corp)){ if(g===f)continue; const c=wordCount(corp[g],n); if(!c)continue;
      if(/^cloudflare\/src\//.test(g))inSrc+=c; else if(/^cloudflare\/tests\//.test(g))inTests+=c; else inOther+=c; }
    // re-export chain : un autre fichier src qui réexporte (export {n} from) compte dans inSrc via imports ; on vérifie
    let reex=0; for(const g of src){ if(g===f)continue; if(reexports(strip(g),n))reex++; }
    const loc=f+':'+(declLine(f,n)||'?');
    if(!inSrc&&!inTests&&!inOther&&!reex){ res.exportsMorts.push(loc+' '+n+(own>1?' (utilisé en interne '+(own-1)+'x : retirer seulement le mot export)':' (aucun usage nulle part)')); }
    else if(!inSrc&&!inOther&&!reex){ res.exportsSeulementTests.push(loc+' '+n+' (tests:'+inTests+')'); }
  }
  // imports inutilisés
  const noimp=sansImports(code);
  for(const m of code.matchAll(/^import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/gm)){
    for(const p of m[1].split(',')){const t=p.trim();if(!t)continue;const loc=(t.split(/\s+as\s+/)[1]||t).trim(); if(wordCount(noimp,loc)===0)res.importsInutiles.push(f+' import '+loc+' depuis '+m[2]);}
  }
  for(const m of code.matchAll(/^import\s+([\w$]+)\s+from/gm)){ if(wordCount(noimp,m[1])===0)res.importsInutiles.push(f+' import default '+m[1]); }
  for(const m of code.matchAll(/^import\s+\*\s+as\s+([\w$]+)\s+from/gm)){ if(wordCount(noimp,m[1])===0)res.importsInutiles.push(f+' import * as '+m[1]); }
  // fonctions / constantes non exportées inutilisées (toute profondeur)
  for(const m of code.matchAll(/^\s*(?:async\s+)?function\*?\s+([\w$]+)\s*\(/gm)){
    const n=m[1]; if(/^export/.test(m[0].trim()))continue; const exported=isExportedDecl(code,n);
    if(exported)continue; if(wordCount(noimp,n)<=1) res.fnInutiles.push(f+':'+declLine(f,n)+' '+n);
  }
  for(const m of code.matchAll(/^(\s*)(?:const|let|var)\s+([\w$]+)\s*=/gm)){
    const n=m[2]; if(m[1].length>0)continue; // niveau supérieur uniquement
    if(isExportedDecl(code,n))continue;
    if(wordCount(noimp,n)<=1) res.constInutiles.push(f+':'+declLine(f,n)+' '+n);
  }
}
// aussi exportés mais seulement utilisés par réexport
for(const k in res){ console.log('\n## '+k+' ('+res[k].length+')'); for(const l of res[k])console.log(l); }
