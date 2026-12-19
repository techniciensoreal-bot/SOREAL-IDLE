// Norman (2026-10-29) : « quand on place de l'énergie ou de la magie dans la Machine temporelle, les barres bougent, les chronos ne sont pas fluides » et « quand on place et retire de l'énergie, la page bouge encore ».
import fs from "node:fs";
import assert from "node:assert/strict";
const lire = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").split(":where(:not(.soreal-idle-bt-toolbar-v120 *,.soreal-idle-bt-toolbar-v120))").join("");
/* 1. une synchro calculée avant le clic ne remet plus les durées et la barre périmées de la Machine temporelle */
const aug = lire("cloudflare/public/modules/augmentations-page-v1.js");
const i = aug.indexOf("function appliquerAllocationsVoulues(j)"), fin = aug.indexOf("window.__appliquerAllocationsVouluesIdleV1__", i);
const corps = aug.slice(i, fin);
const m = corps.indexOf("if(p.system==='timeMachine'){");
assert.ok(m > 0, "branche Machine temporelle dans la réapplication des allocations voulues");
const bloc = corps.slice(m, m + 900);
assert.ok(bloc.includes("precedent.systemes.timeMachineView") && bloc.includes("['Fill','Fraction','ProgressSeconds','EtaSeconds']") && bloc.includes("vj.__at=vp.__at") && bloc.includes("recalculerTimeMachineLocalIdleV1_(j,p.resource,val)"), "le visuel local de la piste est reporté puis rebasé");
assert.ok(m > corps.indexOf("if(p.action==='allocate'") && m < corps.indexOf("p.action==='allocateAdvancedTraining'"), "dans la branche allocate");
/* 2. le cadre « total placé » a une hauteur indépendante du texte sur téléphone (2026-12-19 : la barre uniforme le place elle-même ; « % du plafond » est masqué, libellé et nombre restent sur deux lignes fixes) */
const puis = lire("cloudflare/public/soreal-idle-entrainement-puissance-v1.css");
assert.ok(puis.includes(".soreal-idle-bt-total-v1 small{display:none}"), "la ligne « % du plafond » est masquée : plus de variation de hauteur");
const uni = lire("cloudflare/public/soreal-idle-barre-uniforme-v1.css");
assert.ok(uni.includes("flex-direction:column") && uni.includes(".nl-totaux") || uni.includes(">:not(.soreal-idle-bt-presets-v120)>.soreal-idle-bt-total-v1"), "totaux placés par la barre uniforme sur téléphone");
const itopod = lire("cloudflare/public/soreal-idle-itopod.css");
assert.ok(!itopod.includes("display:grid!important;grid-template-columns:minmax(0,1fr) auto;row-gap:2px"), "l'ancienne grille forcée des totaux ne revient pas (elle écrasait le champ Input)");
console.log("idle-allocation-sans-saut-v1 : OK");
