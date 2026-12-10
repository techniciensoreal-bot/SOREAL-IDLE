import assert from "node:assert/strict";
import { lireUiComplet } from "./_ui-sources.mjs";
import { readFileSync } from "node:fs";

/*
 * Norman (2026-10-09) : « le nouveau slot d'accessoire était sous mes bottes ; il doit être sous mes 2 accessoires, à côté du pantalon ; le 4e sous le 3e, à côté des bottes ».
 */
const ui = lireUiComplet();
const css = readFileSync("cloudflare/public/soreal-idle-ui.css", "utf8");
const debut = ui.indexOf("      function rendreAccessoiresAdventureIdleV138_(equipment,itemById,capacite){");
const fin = ui.indexOf("      function rendreCarteSacAdventureIdleV138_(", debut);
assert.ok(debut > 0 && fin > debut);
const rendre = new Function("idleEntier_", "rendreEmplacementAccessoireAdventureIdleV138_", ui.slice(debut, fin) + "\nreturn rendreAccessoiresAdventureIdleV138_;")(
  (v, d) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? n : (d || 0); },
  (item, classe) => `[${classe || "debord"}:${item ? item.id : "vide"}]`
);
const objets = new Map([["a", { id: "a" }], ["b", { id: "b" }], ["c", { id: "c" }], ["d", { id: "d" }], ["e", { id: "e" }]]);
// 2 accessoires de base : colonne de gauche, face au casque et au torse
let r = rendre({ accessories: ["a", "b"] }, objets, 2);
assert.equal(r.enGrille, "[soreal-idle-v138-slot-acc1:a][soreal-idle-v138-slot-acc2:b]");
assert.equal(r.debordement, "");
// 3e : sous les deux premiers (à côté du pantalon) ; 4e : à côté des bottes
r = rendre({ accessories: ["a", "b"] }, objets, 4);
assert.equal(r.enGrille, "[soreal-idle-v138-slot-acc1:a][soreal-idle-v138-slot-acc2:b][soreal-idle-v138-slot-acc3:vide][soreal-idle-v138-slot-acc4:vide]");
assert.equal(r.debordement, "");
r = rendre({ accessories: ["a", "b", "c", "d"] }, objets, 4);
assert.ok(r.enGrille.includes("slot-acc3:c") && r.enGrille.includes("slot-acc4:d"));
// Norman (2026-12-10) : dès 5 emplacements, un bloc de deux colonnes haut comme le set (2 colonnes jusqu'à 8, 3 au-delà) ; plus rien sous le paperdoll
r = rendre({ accessories: ['a', 'b', 'c', 'd', 'e'] }, objets, 5);
assert.equal(r.debordement, '');
assert.equal(r.enGrille, '<div class="soreal-idle-v138-acc-bloc soreal-idle-v138-acc-bloc2">[debord:a][debord:b][debord:c][debord:d][debord:e]</div>');
assert.ok(rendre({ accessories: ['a'] }, objets, 8).enGrille.includes('acc-bloc2'));
assert.ok(rendre({ accessories: ['a'] }, objets, 9).enGrille.includes('acc-bloc3'));
assert.ok(css.includes('"acc head weapon" "acc chest cube" "acc legs weapon2" "acc boots seul"') && css.includes('.soreal-idle-v138-acc-bloc3{grid-template-columns:1fr 1fr 1fr}'));
// 16 emplacements : 15 dans le bloc (3 × 5), le 16e sous la seconde arme
r = rendre({ accessories: ['a'] }, objets, 16);
assert.ok(r.enGrille.endsWith('</div>[soreal-idle-v138-slot-acc-seul:vide]'));
assert.equal((r.enGrille.split('</div>')[0].match(/\[debord:/g) || []).length, 15);
// Grille : acc3 à gauche du pantalon, acc4 à gauche des bottes
assert.match(css, /"acc3 legs\s+weapon2"\s*\n\s*"acc4 boots\s+\."/, "acc3 face au pantalon, acc4 face aux bottes");
assert.ok(css.includes(".soreal-idle-v138-slot-acc3{grid-area:acc3}") && css.includes(".soreal-idle-v138-slot-acc4{grid-area:acc4}"));
console.log("idle-accessoires-paperdoll-v1: OK");
