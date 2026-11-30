import fs from 'fs';
import {files,raw,strip,isGenerated} from './lib.mjs';
const cssFiles=files.filter(f=>/^cloudflare\/public\/.*\.css$/.test(f)&&!/node_modules|mediapipe/.test(f));
const short=x=>x.replace('cloudflare/public/','');
function stripCss(t){return t.replace(/\/\*[\s\S]*?\*\//g,'');}
function selectorsOf(css){
  let c=stripCss(css); let prev;
  // retire les blocs de déclarations (sans accolade imbriquée) jusqu'à stabilité
  do{prev=c;c=c.replace(/\{[^{}]*\}/g,';');}while(c!==prev);
  return c;
}
const defCls=new Map(); const defKf=new Map(); const useKf=new Map();
function addDef(map,k,f){if(!map.has(k))map.set(k,new Set());map.get(k).add(f);}
function harvestCss(css,f){
  const c=stripCss(css);
  for(const m of c.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)/g))addDef(defKf,m[1],f);
  for(const m of c.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)){ for(const t of m[1].split(/[\s,]+/)){ if(/^[A-Za-z_][\w-]*$/.test(t))addDef(useKf,t,f); } }
  const sel=selectorsOf(css).replace(/@(?:-webkit-)?keyframes\s+[\w-]+/g,' ').replace(/\[[^\]]*\]/g,' ').replace(/"[^"]*"|'[^']*'/g,' ');
  for(const m of sel.matchAll(/\.(-?[A-Za-z_][\w-]*)/g))addDef(defCls,m[1],f);
}
for(const f of cssFiles)harvestCss(raw(f),f);
// <style> dans index.html
const html=raw('cloudflare/public/index.html');
for(const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))harvestCss(m[1],'index.html<style>');
// CSS injecté par les modules : chaînes contenant sélecteur{decl:val;}
const jsFiles=files.filter(f=>/^cloudflare\/public\/(modules\/[^/]+|soreal-idle-ui|standalone-bridge)\.js$/.test(f)&&!isGenerated(f));
const jsCode={}; for(const f of jsFiles)jsCode[f]=strip(f);
let injected=0;
for(const f of jsFiles){
  const c=jsCode[f];
  for(const m of c.matchAll(/(?:`|"|')((?:[^`"'\\]|\\.){0,40000}?)(?:`|"|')/g)){ /* trop coûteux : repli ci-dessous */ break; }
  // détecte les blocs de style : tout texte contenant « .cls{prop:val »
  for(const m of c.matchAll(/(?:^|[\s,>}`"'])\.(-?[A-Za-z_][\w-]*)(?:[\s,>:.#\[][^{};`"']{0,120})?\{[^{}`"']{0,600}:[^{}`"']{0,600}\}/g)){ addDef(defCls,m[1],f+' (injecté)'); injected++; }
}
// ---- usages
const textUse={}; // jetons de tout le JS/HTML/JSON (hors CSS)
const useFiles=files.filter(f=>/^cloudflare\/(public|local)\/.*\.(js|html|json|webmanifest)$/.test(f)&&!isGenerated(f)&&!/traduction-anglais-dict|voice|items\/|node_modules/.test(f)||/^desktop\/src\//.test(f));
const tokens=new Map(); // jeton -> nb occurrences
const tokFiles=new Map();
for(const f of useFiles){
  const t=/\.js$/.test(f)?(jsCode[f]||strip(f)):raw(f);
  for(const m of t.matchAll(/[A-Za-z_][\w-]*/g)){ const k=m[0]; tokens.set(k,(tokens.get(k)||0)+1); }
}
// jetons des CSS eux-mêmes ne comptent pas. Classes utilisées dans les attributs class= (statique)
const usedClassTokens=new Map();
const reCls=[/class\s*=\s*\\?["']([^"'`$<>]*)["']/g,/className\s*=\s*["']([^"'`$]*)["']/g,/classList\.(?:add|remove|toggle|contains|replace)\(([^)]*)\)/g,/(?:querySelector(?:All)?|closest|matches)\(\s*["'`]([^"'`]*)["'`]/g,/\bclass\s*:\s*["']([^"'`$]*)["']/g,/\bcls\s*:\s*["']([^"'`$]*)["']/g];
const hookClasses=new Set();
for(const f of useFiles){ const t=/\.js$/.test(f)?(jsCode[f]||strip(f)):raw(f);
  for(let i=0;i<reCls.length;i++){ for(const m of t.matchAll(reCls[i])){
    const s=m[1];
    if(i===3){ for(const q of s.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)){hookClasses.add(q[1]);addDef(usedClassTokens,q[1],f);} continue; }
    if(i===2){ for(const q of s.matchAll(/["']([^"']+)["']/g))for(const c of q[1].split(/\s+/))if(/^-?[A-Za-z_][\w-]*$/.test(c))addDef(usedClassTokens,c,f); continue; }
    for(const c of s.split(/\s+/))if(/^-?[A-Za-z_][\w-]*$/.test(c))addDef(usedClassTokens,c,f);
  } }
}
// ---- classes définies jamais utilisées
const rep={clsMortes:[],clsMortesDyn:[],clsUtiliseesNonDefinies:[],kfMortes:[],kfMortesProbables:[],kfUtiliseesNonDefinies:[]};
const prefixes=[...tokens.keys()].filter(k=>/[-_]$/.test(k)&&k.length>=3&&!['soreal-idle-','idle-','soreal-'].includes(k));
const suffixes=[...tokens.keys()].filter(k=>/^[-_]/.test(k)&&k.length>=3);
const allJs=[...useFiles]; const bigText=useFiles.map(f=>/[.]js$/.test(f)?(jsCode[f]||strip(f)):raw(f)).join(" ");
for(const [c,s] of defCls){
  if(tokens.has(c))continue;
  const c2=c.replace(/[0-9]+$/,''); const dyn=prefixes.some(p=>c.startsWith(p))||suffixes.some(p=>c.endsWith(p))||(c2!==c&&bigText.includes(c2))||bigText.includes(c.replace(/-v[0-9]+$/,''))||bigText.includes(c.replace(/-[a-z]+$/,'-'));
  const where=[...s].map(short).slice(0,2).join(',');
  (dyn?rep.clsMortesDyn:rep.clsMortes).push(c+'  <= '+where);
}
// utilisées (statique) mais définies nulle part
for(const [c,s] of usedClassTokens){ if(defCls.has(c))continue; if(hookClasses.has(c))continue; rep.clsUtiliseesNonDefinies.push(c+'  <= '+[...s].map(short).slice(0,2).join(',')); }
// keyframes
const kfJs=new Set(); for(const f of useFiles){ const t=/\.js$/.test(f)?(jsCode[f]||strip(f)):raw(f); for(const m of t.matchAll(/(?:animation(?:-name)?\s*[:=]\s*|animation[^;"'`]{0,40}?\s)([A-Za-z_][\w-]*)/g))kfJs.add(m[1]); }
for(const [k,s] of defKf){ const usedCss=useKf.has(k); const usedTok=tokens.has(k); if(!usedCss&&!usedTok)rep.kfMortes.push(k+'  <= '+[...s].map(short).join(',')); else if(!usedCss&&usedTok)rep.kfMortesProbables.push(k+' (nom présent dans le JS/HTML, utilisation à vérifier)  <= '+[...s].map(short).join(',')); }
for(const [k,s] of useKf){ if(['none','infinite','alternate','linear','ease','ease-in','ease-out','ease-in-out','forwards','backwards','both','normal','reverse','running','paused','initial','inherit','unset','var'].includes(k))continue; if(/^(var|calc|cubic-bezier|steps)$/.test(k))continue; if(!defKf.has(k)&&/^[A-Za-z_][\w-]*$/.test(k)&&!/^\d/.test(k))rep.kfUtiliseesNonDefinies.push(k+'  <= '+[...s].map(short).slice(0,2).join(',')); }
console.log('fichiers CSS:',cssFiles.length,'classes définies:',defCls.size,'(blocs injectés JS repérés:',injected,') keyframes définies:',defKf.size,'classes statiques utilisées:',usedClassTokens.size);
for(const k in rep){console.log('\n## '+k+' ('+rep[k].length+')');for(const l of rep[k])console.log(l);}
