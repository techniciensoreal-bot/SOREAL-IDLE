import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Audit du 2026-11-30, lot B (règle n°2, aucun spoil) : garde contre le retour de chaque fuite corrigée. */
const lire = (p) => readFileSync("cloudflare/" + p, "utf8");
// BAR-01 : le bandeau de la page générique (Hacks, Barbes) ne montre que les monnaies possédées, jamais « Difficulté »
const meta = lire("public/modules/meta-progression-v130.js");
const bandeau = meta.slice(meta.indexOf("function bandeauMetaIdleV130_"), meta.indexOf("function pageYggdrasilIdleV47_"));
assert.ok(bandeau.includes("Number(l[1])>0") && !bandeau.includes("Difficulté"), "BAR-01");
// GAR-01 : détail des bonus de la Garderie : seulement les sources actives
const gar = lire("public/modules/daycare-page-v1.js");
assert.ok(gar.includes("const lignesDetail=") && gar.includes("lignesDetail?'<details"), "GAR-01");
// REG-01 : le Special Prize ne nomme la Garderie que si elle est débloquée
assert.ok(lire("public/modules/ui-reglages-v1.js").includes("prix.choice==='kitty'&&garderieDispoV1_()"), "REG-01");
// CHR-02 : onglets du Classement liés aux menus débloqués
const chr = lire("public/modules/ui-chroniques-v1.js");
assert.ok(chr.includes("o.id!=='rebirths'&&o.id!=='number'||renais") && chr.includes("o.id!=='achievements'||succes"), "CHR-02");
// MAC-01 : types, bonus permanents et minimums des sorts ne partent que s'ils sont découverts
const mac = lire("src/idle-macguffins-v1.js");
assert.ok(mac.includes("decouverts.has(t.id)") && mac.includes("alphaOuvert ? IDLE_MACGUFFIN_BLOOD_SPELLS_V1.alpha.minimum : 0"), "MAC-01");
console.log("idle-audit-lot-b-v1: OK");
