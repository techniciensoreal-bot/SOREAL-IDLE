import fs from 'fs';
import {files,raw,strip} from './lib.mjs';
const html=raw('cloudflare/public/index.html');
const loaded=[...html.matchAll(/<script[^>]*\bsrc="\/?(modules\/[^"?]+)/g)].map(m=>m[1]);
const out=raw?[]:[];
const a2=fs.readFileSync('a2.out','utf8');
const certain=new Set([...a2.matchAll(/^CERTAIN (\S+) assigné dans (\S+)/gm)].map(m=>m[1]));
const effect=/addEventListener|\.observe\(|setInterval|setTimeout|requestAnimationFrame|document\.(?:createElement|head|body|getElementById|querySelector)|fetch\(|Object\.assign\(\s*(?:REG|window\.__SOREAL_IDLE_REG__)|REG\.\w+\s*=|window\.__[\w$]+__\s*=|appendChild|insertAdjacentHTML|localStorage|\.style\.|classList|define(?:Property)|__SOREAL_IDLE_[A-Z_]+__\.(?:push|register)/;
for(const m of loaded){
  const f='cloudflare/public/'+m; const c=strip(f);
  const bridges=[...c.matchAll(/window\.(__[\w$]+__)\s*=(?!=)/g)].map(x=>x[1]);
  const eff=(c.match(new RegExp(effect.source,'g'))||[]).length;
  const nonCertain=bridges.filter(b=>!certain.has(b));
  const lines=raw(f).split('\n').length;
  if(eff<=2||(bridges.length&&nonCertain.length===0&&eff<=6)) console.log(m,'lignes',lines,'effets',eff,'ponts',bridges.length,'dont sans lecteur',bridges.length-nonCertain.length);
}
