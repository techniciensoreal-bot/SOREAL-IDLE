/* Norman, 2026-12-24 : « de plus en plus d'animaux jusqu'au cap de 50 niveaux par seconde ». */
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const lire = (f) => fs.readFileSync(new URL("../public/modules/" + f, import.meta.url), "utf8");
const window = {};
vm.runInNewContext(lire("ngu-faune-v1.js"), { window, encodeURIComponent });
const F = window.__SOREAL_IDLE_NGU_FAUNE_V1__;

const rangs = [...F.sol, ...F.ciel].map((q) => q[1]).sort((a, b) => a - b);
assert.deepEqual([...rangs], Array.from({ length: F.total }, (_, i) => i + 1), "chaque animal a son propre rang : ils arrivent un par un");
assert.ok(F.css.includes('.nl-v1[data-nl-vie="1"] .nl-faune>u:is(.n1){display:block}'), "à la vitesse minimale : un seul animal");
assert.ok(F.css.includes(`.nl-v1[data-nl-vie="${F.total}"]`), "tous les animaux ont leur seuil");
assert.ok(lire("ngu-labo-v1.js").includes("allureDe_(e)*(((window.__SOREAL_IDLE_NGU_FAUNE_V1__||{}).total||1)-1)"), "le nombre suit la vitesse de la ligne la plus rapide (1 à 50 niveaux par seconde)");

console.log("OK idle-ngu-faune-progressive-v1");
