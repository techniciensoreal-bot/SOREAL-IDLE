import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Audit du 2026-11-30, lot F : code mort du front supprime. Aucun de ces noms ne doit reapparaitre dans son fichier d'origine. */
const base = new URL("../public/", import.meta.url);
const supprimes = {
  "modules/admin-histoires-v1.js": ["function parleurOptions_("],
  "modules/audio-coffre-v1.js": ["function splotch("],
  "modules/challenges-v1.js": ["ligneRecompense", "etiquetteQuand"],
  "modules/inventory-auto-v1.js": ["prochainAuto"],
  "modules/scummvm-page-v1.js": ["relancerMoteur"],
  "modules/titans-combat-ecran-v1.js": ["function gn("],
  "modules/ui-aventure-2-v1.js": ["rendreSlotEquipeIdleV10_", "ouvrirSurvolIdleV1_", "groupePrecedent"],
  "modules/ui-boucle-v1.js": ["coupsDusIdleV116_", "const prod="],
  "modules/ui-inventaire-v1.js": ["casesInventaireIdleV78_"],
  "modules/ui-magie-energie-v1.js": ["gainParTickEnergieIdleV34_"],
  "modules/ui-reglages-v1.js": ["htmlReglagesDiarrheesIdleV1_"],
  "modules/ui-aventure-1-v1.js": ["const pvMax="],
  "modules/blood-magic-v1.js": ["const emojiNomIdleV1_"],
  "modules/hud-haut-v2.js": ["var dernier="],
  "modules/machine-dessin-v1.js": ["ZONE_MOB", "CHUTE_PX", "var anneaux="],
  "modules/roue-journaliere-v1.js": ["CLAIRES"],
  "modules/valise-accident-v1.js": ["COULURES", "function goutte(", "function tache("],
  "modules/wandoos-retro-v1.js": ["vitTexte"],
  "modules/yggdrasil-elfes-v1.js": ["ETAPES_FRUITS_"],
  "soreal-idle-ui.js": ["idleCubeDetailsTimerV1"],
};
for (const [fichier, noms] of Object.entries(supprimes)) {
  const src = readFileSync(new URL(fichier, base), "utf8");
  for (const nom of noms) assert.ok(!src.includes(nom), `${fichier} : « ${nom} » ne doit plus exister (code mort supprime)`);
}
// Gardes : ce qui est reste (utilise par des tests ou des ponts) ne doit pas avoir ete supprime par erreur.
assert.ok(readFileSync(new URL("soreal-idle-ui.js", base), "utf8").includes("IDLE_CLIENT_PROTOCOL_VERSION"));
console.log("idle-audit-lot-f-v1 OK");
