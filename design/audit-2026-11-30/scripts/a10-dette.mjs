import fs from 'fs';
import {files,raw,strip,isGenerated} from './lib.mjs';
const short=x=>x.replace('cloudflare/public/','');
const code=files.filter(f=>/^(cloudflare\/(src|public|local|tools|bench)\/|desktop\/(src\/|[^/]+\.(js|mjs))|android\/[^/]+\.mjs)/.test(f)&&/\.(js|mjs)$/.test(f)&&!isGenerated(f)&&!/node_modules|dist\//.test(f));
const res={marqueurs:[],consoleLog:[],ifFalse:[],codeCommente:[],catchVideSrc:[],catchVideFront:[],grandesFonctions:[],grandsFichiers:[]};
for(const f of code){
  const t=raw(f); const lines=t.split('\n');
  lines.forEach((l,i)=>{ if(/\b(TODO|FIXME|HACK|XXX)\b/.test(l)&&!/XXXX|0xXX|#XXX/.test(l)) res.marqueurs.push(short(f)+':'+(i+1)+' '+l.trim().slice(0,110)); });
  // console.log (hors outils/bench/tests)
  if(!/^cloudflare\/(tools|bench)|^desktop|^android/.test(f)){ lines.forEach((l,i)=>{ if(/\bconsole\.(log|debug)\(/.test(l)&&!/^\s*(\/\/|\*|\/\*)/.test(l)) res.consoleLog.push(short(f)+':'+(i+1)+' '+l.trim().slice(0,100)); }); }
  const c=strip(f);
  for(const m of c.matchAll(/\bif\s*\(\s*(?:false|0|!1)\s*\)/g)) res.ifFalse.push(short(f)+' : '+m[0]);
  // code commenté : lignes de commentaire // qui ressemblent à du code
  let run=0,start=0;
  lines.forEach((l,i)=>{ const s=l.trim(); const isC=/^\/\/\s*(?:const|let|var|function|if|for|return|await|window\.|document\.|[\w.]+\(.*\);?$|\}\s*(?:else|catch)?)/.test(s)&&/[;{})]\s*$/.test(s); if(isC){ if(!run)start=i+1; run++; } else { if(run>=4)res.codeCommente.push(short(f)+':'+start+' ('+run+' lignes)'); run=0; } });
  // blocs /* */ de code
  for(const m of t.matchAll(/\/\*(?!\*)([\s\S]*?)\*\//g)){ const b=m[1]; const lc=b.split('\n').length; if(lc>=6){ const codeLines=b.split('\n').filter(x=>/;\s*$|\{\s*$|^\s*\}/.test(x)&&/(?:const|let|var|function|return|if \(|if\(|=>|\.\w+\()/.test(x)).length; if(codeLines>=5&&codeLines/lc>0.5){ const ln=t.slice(0,m.index).split('\n').length; res.codeCommente.push(short(f)+':'+ln+' (bloc /* */ '+lc+' lignes dont ~'+codeLines+' de code)'); } } }
  // catch vides
  const critical=/idle-(sqlite-runtime|runtime-|local-sync|migrations|partie-fichier|ngu-etat|ngu-progression|classeur)|moteur-local|prefs-compte|standalone-bridge|apk-synchro|scummvm-sync|scummvm-sauvegarde/.test(f);
  const n=(c.match(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g)||[]).length;
  if(/^cloudflare\/src\//.test(f)){ for(const m of c.matchAll(/catch\s*(?:\([^)]*\))?\s*\{\s*\}/g)){ const ln=c.slice(0,m.index).split('\n').length; res.catchVideSrc.push(short(f)+' (catch vide #'+(res.catchVideSrc.filter(x=>x.startsWith(short(f))).length+1)+')'+(critical?' [chemin critique]':'')); } }
  else if(critical&&n) res.catchVideFront.push(short(f)+' : '+n+' catch vides');
  else if(n) res.catchVideFront.push('(autre) '+short(f)+' : '+n);
  // fonctions longues (hors esbuild) : repère simple par accolades sur code reformaté
  const L=c.split('\n'); const stack=[];
  L.forEach((l,i)=>{ const m=/^(\s*)(?:export\s+)?(?:async\s+)?function\*?\s+([\w$]+)/.exec(l); if(m){ const ind=m[1].length; let j=i+1; while(j<L.length&&!(L[j].startsWith(m[1]+'}')&&L[j].trim().startsWith('}')&&(L[j].length-L[j].trimStart().length)===ind))j++; const len=j-i+1; if(len>450)res.grandesFonctions.push(short(f)+' '+m[2]+' ~'+len+' lignes (code reformaté par esbuild)'); } });
  if(t.split('\n').length>2700)res.grandsFichiers.push(short(f)+' '+t.split('\n').length+' lignes');
}
for(const k in res){console.log('\n## '+k+' ('+res[k].length+')');res[k].forEach(l=>console.log(l));}
