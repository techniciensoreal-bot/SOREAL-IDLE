import {files,raw,strip} from './lib.mjs';
const src=files.filter(f=>/^cloudflare\/src\/.*\.js$/.test(f));
const all=files.filter(f=>/\.(js|mjs|json|jsonc|yml|md|bat)$/.test(f)&&!/moteur-local-worker-v1/.test(f));
for(const f of src){
  const base=f.split('/').pop();
  const importers=all.filter(g=>g!==f&&raw(g).includes(base.replace(/\.js$/,'')) ).filter(g=>!/^design\//.test(g));
  const inSrc=importers.filter(g=>/^cloudflare\/(src|local)\//.test(g)||/wrangler/.test(g));
  const inTests=importers.filter(g=>/^cloudflare\/tests\//.test(g));
  console.log(inSrc.length?'':'ORPHELIN-SRC', f, 'src:',inSrc.length,'tests:',inTests.length, 'autres:',importers.filter(g=>!inSrc.includes(g)&&!inTests.includes(g)).slice(0,3).join(','));
}
