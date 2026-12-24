// Norman, 2026-12-23 : un défilement à la barre (aucun événement molette / doigt / clavier) doit arrêter l'épingle du clic.
import fs from 'fs';
import assert from 'assert';
const s=fs.readFileSync(new URL('../public/modules/ui-menus-v1.js',import.meta.url),'utf8');
assert(/y:window\.scrollY\|\|0,total:document\.documentElement\.scrollHeight,debut:performance\.now\(\)/.test(s),'l’épingle retient le défilement au moment du clic');
const garde=s.indexOf('Math.abs(y-pin.y)>2');
assert(garde>0&&garde<s.indexOf('window.scrollBy(0,dy)'),'le geste du joueur est testé avant tout recalage');
assert(s.includes('pin.y=window.scrollY||0;'),'le défilement de référence suit les recalages de l’épingle');
// 2026-12-24 : tout en bas, c'est aussi un geste du joueur ; seule une page raccourcie ne l'est pas.
assert(s.includes('const bute=total<pin.total&&y<pin.y'),'le bas de page n’est ignoré que si la page a raccourci');
console.log('OK épingle du clic et barre de défilement');
