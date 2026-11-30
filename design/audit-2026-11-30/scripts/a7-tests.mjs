import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {R,files,raw,strip,isGenerated} from './lib.mjs';
const tests=files.filter(f=>/^cloudflare\/tests\/[^/]+\.test\.mjs$/.test(f));
const helpers=files.filter(f=>/^cloudflare\/tests\/(_[^/]+|helpers\/.*)\.(mjs|json)$/.test(f));
const exists=p=>{try{return fs.existsSync(R+p);}catch{return false;}};
const out={sansAssertion:[],assertionTriviale:[],seulementNegatif:[],doublonsExacts:[],quasiDoublons:[],lisentFichierInexistant:[],importInexistant:[],petitsTests:[],refsOrphelines:[],ecritDansDepot:[]};
const hashes=new Map(); const sigs=[];
const allTestText=tests.concat(helpers).map(f=>raw(f)).join('\n');
for(const f of tests){
  const t=raw(f); const c=strip(f);
  const nAssert=(c.match(/\bassert(?:\.\w+)?\s*\(/g)||[]).length+(c.match(/\bassert\.\w+\s*\(/g)||[]).length;
  const nExpect=(c.match(/\bexpect\s*\(/g)||[]).length;
  const nThrow=(c.match(/\bthrow\s|process\.exit\(\s*1|process\.exitCode\s*=\s*1|console\.error/g)||[]).length;
  const nTestCalls=(c.match(/\b(?:test|it)\s*\(/g)||[]).length;
  if(nAssert+nExpect===0&&nThrow===0) out.sansAssertion.push(f+'  (lignes:'+t.split('\n').length+')');
  // assertions triviales
  const triv=(c.match(/assert(?:\.ok|\.equal|\.strictEqual)?\s*\(\s*(true|1|"[^"]*"|!0)\s*[,)]/g)||[]);
  if(triv.length) out.assertionTriviale.push(f+'  '+triv.slice(0,2).join(' | '));
  const neg=(c.match(/doesNotMatch|assert\.ok\(\s*!|notStrictEqual|notEqual|doesNotThrow|\.not\./g)||[]).length;
  const pos=(c.match(/\bassert\.(match|ok|equal|strictEqual|deepEqual|deepStrictEqual|throws|rejects|equal)\b/g)||[]).length - (c.match(/assert\.ok\(\s*!/g)||[]).length;
  if(neg>0&&pos<=0) out.seulementNegatif.push(f+'  (assertions négatives: '+neg+')');
  // doublons exacts
  const h=crypto.createHash('md5').update(t.replace(/\s+/g,' ')).digest('hex'); if(!hashes.has(h))hashes.set(h,[]); hashes.get(h).push(f);
  // signature d'assertions
  const lines=new Set((c.match(/assert[^\n;]*/g)||[]).map(s=>s.replace(/\s+/g,'')).filter(s=>s.length>25));
  sigs.push([f,lines]);
  // fichiers lus
  for(const m of t.matchAll(/(?:readFileSync|existsSync|readdirSync|statSync)\(\s*["'`]([^"'`$]+)["'`]/g)){
    const p=m[1]; if(!/^(cloudflare|design|desktop|docs|android|shared)\//.test(p))continue; if(!exists(p)&&!/\*/.test(p)) out.lisentFichierInexistant.push(f+' -> '+p);
  }
  for(const m of t.matchAll(/new URL\(\s*["'`]([^"'`$]+)["'`]\s*,\s*import\.meta\.url/g)){
    const rel=m[1]; if(/^\.\.?\//.test(rel)){ const abs=path.posix.normalize('cloudflare/tests/'+rel); if(!exists(abs)&&!/\*|\$\{/.test(abs)&&!/\/$/.test(abs)) out.lisentFichierInexistant.push(f+' -> new URL('+rel+') => '+abs); }
  }
  for(const m of t.matchAll(/(?:^|\n)\s*import\s[^;]*?from\s*["'](\.[^"']+)["']/g)){
    const abs=path.posix.normalize('cloudflare/tests/'+m[1]); if(!exists(abs)) out.importInexistant.push(f+' -> '+m[1]);
  }
  for(const m of t.matchAll(/import\(\s*["'](\.[^"']+)["']\s*\)/g)){ const abs=path.posix.normalize('cloudflare/tests/'+m[1]); if(!exists(abs)) out.importInexistant.push(f+' -> import() '+m[1]); }
  // écrit dans le dépôt ?
  if(/writeFileSync\([^)]*(?:cloudflare\/|import\.meta\.url)/.test(t)&&!/tmpdir/.test(t)) out.ecritDansDepot.push(f);
  if(t.split('\n').length<12) out.petitsTests.push(f+' ('+t.split('\n').length+' lignes)');
}
for(const [h,l] of hashes) if(l.length>1) out.doublonsExacts.push(l.join(' == '));
// quasi-doublons : Jaccard sur signatures
const big=sigs.filter(([f,s])=>s.size>=6);
for(let i=0;i<big.length;i++)for(let j=i+1;j<big.length;j++){
  const a=big[i][1],b=big[j][1]; let inter=0; for(const x of a)if(b.has(x))inter++; const u=a.size+b.size-inter; const jac=inter/u;
  if(jac>=0.7) out.quasiDoublons.push(big[i][0]+' ~ '+big[j][0]+'  jaccard='+jac.toFixed(2)+' ('+inter+' assertions communes)');
}
// fixtures de référence non référencées
for(const f of files.filter(f=>/^cloudflare\/tests\/references\//.test(f))){ const b=path.posix.basename(f); if(!allTestText.includes(b)&&!files.filter(g=>/^cloudflare\/tools\//.test(g)).some(g=>raw(g).includes(b))) out.refsOrphelines.push(f); }
// fichiers d'aide/fixtures _* non référencés
const helperOrph=[]; for(const f of helpers){ const b=path.posix.basename(f).replace(/\.(mjs|json)$/,''); const n=tests.concat(helpers).filter(g=>g!==f&&raw(g).includes(b)).length; if(n===0)helperOrph.push(f); }
// couverture : modules front / src jamais cités par aucun test
const cites=name=>allTestText.includes(name);
const cov={modulesNonCites:[],srcNonCites:[],toolsNonCites:[]};
for(const f of files.filter(f=>/^cloudflare\/public\/modules\/[^/]+\.js$/.test(f))){ const b=path.posix.basename(f); if(!cites(b)&&!cites(b.replace(/\.js$/,''))) cov.modulesNonCites.push(b); }
for(const f of files.filter(f=>/^cloudflare\/src\/[^/]+\.js$/.test(f))){ const b=path.posix.basename(f); if(!cites(b)&&!cites(b.replace(/\.js$/,''))) cov.srcNonCites.push(b); }
// tests dont le nom rappelle un comportement retiré (mots-clés)
const nomsRetires=tests.filter(f=>/piper|secours|legacy|v47-legacy|ancien|deprecated|retire|supprim|obsolete/i.test(f));
console.log('tests:',tests.length,'helpers:',helpers.length);
for(const k in out){console.log('\n## '+k+' ('+out[k].length+')');out[k].forEach(l=>console.log(l));}
console.log('\n## helpersOrphelins ('+helperOrph.length+')');helperOrph.forEach(l=>console.log(l));
for(const k in cov){console.log('\n## cov.'+k+' ('+cov[k].length+')');console.log(cov[k].join(' '));}
console.log('\n## noms évoquant un comportement retiré ('+nomsRetires.length+')');nomsRetires.forEach(l=>console.log(l));
