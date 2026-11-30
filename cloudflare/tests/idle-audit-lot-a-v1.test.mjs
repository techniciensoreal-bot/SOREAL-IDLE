import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Audit du 2026-11-30, lot A (sûreté et bugs certains) : garde contre le retour de chaque défaut corrigé. */
const lire = (p) => readFileSync("cloudflare/" + p, "utf8");
const meta = lire("public/modules/meta-progression-v130.js");
// ENI-01 : plus de remise à zéro universelle d'Énigmes
assert.ok(!lire("public/modules/scummvm-page-v1.js").includes("getItem('soreal_idle_scummvm_reinit_v3')"), "ENI-01");
// META-01 : un refus d'achat a un texte visible, sans code brut ni nom de ressource
assert.ok(meta.includes("function afficherRefusV1_") && meta.includes("Pas assez de ressources pour cet achat."), "META-01 : refus visible");
assert.ok(/afficherRefusV1_\(res\.message\)/.test(meta) && /afficherRefusV1_\(e\.message\)/.test(meta), "META-01 : branché sur l'échec et l'erreur");
// WAN-01 : la regex du niveau requis capture vraiment un nombre
assert.ok(meta.includes("NIVEAU_COPIE_INSUFFISANT(?::([0-9]+))?/") && !meta.includes("(?::(d+))?"), "WAN-01");
// CHR-01 / CHR-03 : pas de boucle de requêtes après un échec
assert.ok(lire("public/modules/ui-chroniques-v1.js").includes("dernierEchec")&&lire("public/modules/story-engine-v1.js").includes("echecA[boss]"), "CHR-01/03 : temporisation après échec");
// REN-01 : les libellés anglais sont reconnus
const rb = lire("public/modules/rebirth-live-v1.js");
assert.ok(rb.includes("'Number if you Rebirth now'") && rb.includes("['Variation','Change']"), "REN-01");
// animation utilisée mais jamais définie
const css = lire("public/soreal-idle-themes.css");
for (const m of css.matchAll(/animation:\s*([A-Za-z][\w-]*)/g)) {
  if (/^(none|infinite|linear|ease)/.test(m[1])) continue;
  assert.ok(css.includes("@keyframes " + m[1]) || !/^soreal/.test(m[1]), "keyframes manquants : " + m[1]);
}
console.log("idle-audit-lot-a-v1: OK");
