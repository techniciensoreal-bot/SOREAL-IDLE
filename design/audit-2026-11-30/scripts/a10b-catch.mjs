import {files,raw} from './lib.mjs';
const targets=files.filter(f=>/^cloudflare\/src\/(idle-runtime-(joueurs|catalogue|classeur|etat|actions|acces)|idle-sqlite-runtime|idle-local-sync-v1|idle-partie-fichier-v1|idle-migrations-v1)\.js$/.test(f)||/moteur-local-v1\.js$|standalone-bridge\.js$|prefs-compte-v1\.js$|apk-synchro-v1\.js$/.test(f));
for(const f of targets){
  const t=raw(f); const L=t.split('\n');
  for(let i=0;i<L.length;i++){
    const l=L[i];
    const m=/catch\s*(?:\(\s*[\w$]*\s*\))?\s*\{\s*\}/.exec(l);
    if(m){
      // contexte : la ligne et les 2 précédentes
      const ctx=[L[i-2]||'',L[i-1]||'',l].map(x=>x.trim().slice(0,150)).join(' || ');
      console.log(f.replace('cloudflare/','')+':'+(i+1)+'  '+ctx);
    }
  }
}
