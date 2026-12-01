import assert from "node:assert/strict";
import fs from "node:fs";

/* Norman (2026-12-01) : la carte de stats d'Aventure montre tous les bonus actifs, et les configurations d'équipement ont leurs icônes à droite de l'image du boss. */
const lire = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const scene = lire("../public/modules/adventure-scene-v79.js");
const snap = lire("../src/idle-ngu-snapshot.js");
const css = lire("../public/soreal-idle-inv-configs-v1.css");
const configs = lire("../public/modules/inventory-configs-v1.js");
const dict = JSON.parse(lire("../public/modules/traduction-anglais-dict-v1.json"));

/* serveur : les totaux réellement appliqués (mêmes sources que le combat : or et EXP) */
assert.ok(/snap\.statsBonus\s*=\s*\{[^}]*gold:[^}]*adventureGoldMultiplier[^}]*xp:[^}]*xpMultiplier[^}]*respawn:[^}]*respawnReduction/.test(snap), "statsBonus lit l'or, l'EXP et le délai d'apparition du moteur");

/* client : une ligne par bonus, créée seulement quand il est actif (règle n°2 : rien pour un système qui ne donne rien) */
assert.ok(/a\.statsBonus/.test(scene) && /if\(!actif\)return;/.test(scene), "une ligne n'est créée que si le bonus est actif");
for (const lib of ["Multiplicateur d’or", "Multiplicateur d’EXP", "Délai d’apparition", "Vitesse des Hacks", "Vitesse des Souhaits"]) {
  assert.ok(scene.includes(lib), lib + " : ligne présente");
  assert.ok(dict[lib], lib + " : traduit en anglais");
}

/* icônes des configurations à droite de l'image : seulement les configurations enregistrées, même action que l'Inventaire */
assert.ok(/soreal-idle-v79-tenues-v1/.test(scene) && /function tenues_\(/.test(scene) && /tenues_\(root,state\)/.test(scene), "raccourcis posés par le rendu de la scène");
assert.ok(/lo\.vide\|\|!\(lo\.items&&lo\.items\.length\)\)continue;/.test(scene), "une configuration vide n'apparaît pas");
assert.ok(/__inventaireAutoConfigV1__\(\\'equiper\\','\+i\+'\)/.test(scene), "un clic équipe ou déséquipe (même action que la ligne fine)");
assert.ok(/\.soreal-idle-v79-tenues-v1\{position:absolute;right:/.test(css) && /\.ic-tenue\.ic-actif\{border-color:#4ade80/.test(css), "colonne à droite, la configuration active entourée de vert");

/* fenêtre d'une configuration : les bonus qu'elle apporte */
assert.ok(/Bonus apportés par cette configuration/.test(configs) && dict["Bonus apportés par cette configuration"], "bonus listés dans l'éditeur, traduits");

/* éditeur : l'équipement porté et l'écart avec la configuration, mis à jour à chaque réponse du moteur (Norman, 2026-12-01) */
const inv = lire("../src/idle-inventory-auto-v1.js");
assert.ok(inv.includes("totalPorte: totalLoadoutV1("), "le moteur envoie les totaux de l'équipement porté");
assert.ok(configs.includes("function differenceHtml(") && configs.includes("s.totalPorte") && configs.includes("ic-gain"), "l'éditeur montre l'équipement porté et l'écart");
assert.ok(dict["Équipement porté en ce moment"] && dict["Si tu enregistres l’équipement porté ici"] && dict["Aucun changement"], "textes de l'éditeur traduits");

console.log("idle-aventure-stats-actives-tenues-v1: OK");
