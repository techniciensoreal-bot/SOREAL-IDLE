import assert from "node:assert/strict";
import { lireUiComplet } from "./_ui-sources.mjs";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Norman (2026-09-27) : « Uniquement quand on est dans la zone tutoriel. Au dessus de l'inventaire, je veux une
 * phrase qui explique aux gens comment ça fonctionne. "Double tape pour équiper/fusionner des items" Boostez vos
 * items avec les boosts "1" que vous recevez. »
 *
 * Vérifié dans le code (inventory-auto-v1.js: TOUCHES={KeyA:'boost',...}) : il n'existe PAS de touche « 1 » pour les
 * boosts. La vraie mécanique est une touche + clic (PC ; Q sur AZERTY, A sur QWERTY), ou le double-tap sur un objet déjà équipé (mobile). Le
 * texte affiché doit donc décrire la mécanique réelle, jamais la touche « 1 » mentionnée par erreur par Norman.
 */
const ui = lireUiComplet();
const css = readFileSync("cloudflare/public/soreal-idle-ui.css", "utf8");

// --- La fonction existe, est appelée dans la section sac, et ne mentionne jamais une touche "1". ---
{
  const debut = ui.indexOf("function indiceSacZoneTutorielIdleV1_(a){");
  assert.ok(debut > 0, "fonction d'indice introuvable");
  const fin = ui.indexOf("function pageInventaireIdleV28_(j){", debut);
  assert.ok(fin > debut, "fin de fonction introuvable");
  const bloc = ui.slice(debut, fin);

  assert.match(bloc, /zone!=='tutorial'\)return ''/, "l'indice ne doit s'afficher que dans la Zone Tutoriel");
  assert.match(bloc, /a&&a\.selectedZone/);
  assert.match(bloc, /a&&a\.lastCombatZone/, "doit retomber sur lastCombatZone comme safeZoneVisualZone_");
  assert.ok(!/Double-tapez un objet du sac pour l’équiper/.test(bloc), "plus de double-tap de base (2026-10-04) : il s'achète dans la boutique EXP");
  assert.match(bloc, /glissez-le sur un emplacement|clic droit sur PC/i, "explique les gestes de base : toucher, glisser, clic droit");
  assert.match(bloc, /\(g\.double\|\|g\.triple\)\?' Double tap/i, "le Double tap n'est rappelé que si on l'a acheté (2026-10-09 : un seul geste, fusion puis boosts)");
  assert.ok(!/Triple tap :/.test(bloc), "plus de triple appui");
  assert.match(bloc, /Maintenez la touche/, "doit expliquer la vraie mécanique de boost (touche + clic), jamais une touche « 1 »");
  assert.ok(!/touche\s*«?\s*1\s*»?/i.test(bloc), "ne doit jamais mentionner une touche « 1 » (mécanique inexistante)");
  assert.ok(!bloc.includes("boosts \"1\""), "ne doit jamais reprendre littéralement la formulation erronée de Norman");
}

assert.match(ui, /indiceSacZoneTutorielIdleV1_\(a\)\+/, "l'indice doit être inséré dans la page inventaire");

// --- Style associé présent et cache-busté ---
assert.ok(css.includes(".soreal-idle-v138-bag-indice-v1{"), "style de l'indice manquant");

// --- Comportement isolé : safe->tutorial affiche, safe->autre zone masque, zone explicite non-tutorial masque ---
{
  const debut = ui.indexOf("function indiceSacZoneTutorielIdleV1_(a){");
  const fin = ui.indexOf("\n      }\n", debut) + "\n      }\n".length;
  const source = ui.slice(debut, fin);
  let gestes = { double: false, triple: false };
  const sandbox = { gestesAchetesIdleV1_: () => gestes, window: {} };
  vm.runInNewContext(source, sandbox);
  const fn = sandbox.indiceSacZoneTutorielIdleV1_;

  assert.notEqual(fn({ selectedZone: "safe", lastCombatZone: "tutorial" }), "", "safe + dernier combat tutoriel -> affiché");
  assert.equal(fn({ selectedZone: "safe", lastCombatZone: "forest" }), "", "safe + dernier combat ailleurs -> masqué");
  assert.equal(fn({ selectedZone: "forest" }), "", "zone explicite non-tutoriel -> masqué");
  assert.notEqual(fn({ selectedZone: "tutorial" }), "", "zone explicite tutoriel -> affiché");
  assert.notEqual(fn({}), "", "aucune zone connue (fallback tutorial via lastCombatZone par défaut) -> affiché");
  assert.notEqual(fn(null), "", "ne doit jamais planter sans données aventure (fallback tutorial)");
  // Touche affichée : Q par défaut (AZERTY, Norman 2026-12-04), A si le clavier détecté est un QWERTY.
  assert.match(fn({ selectedZone: "tutorial" }), /Maintenez la touche Q /);
  sandbox.window.__SOREAL_IDLE_TOUCHE_V1__ = () => "A";
  assert.match(fn({ selectedZone: "tutorial" }), /Maintenez la touche A /);
  delete sandbox.window.__SOREAL_IDLE_TOUCHE_V1__;
  // Les raccourcis suivent la position des touches : mêmes gestes sur AZERTY (Q, D, A, Z, E) et QWERTY (A, D, Q, W, E).
  assert.match(ui + readFileSync("cloudflare/public/modules/inventory-auto-v1.js", "utf8"), /var TOUCHES={KeyA:'boost',KeyD:'merge',KeyQ:'power',KeyW:'toughness',KeyE:'special'};/);
  // Gestes achetés : rappelés seulement si achetés.
  assert.ok(!/Double tap|Triple tap/.test(fn({ selectedZone: "tutorial" })), "sans achat : aucun rappel de geste");
  gestes = { double: true, triple: false };
  assert.ok(/Double tap sur un objet : il absorbe tous les boosts/.test(fn({ selectedZone: "tutorial" })) && !/Triple tap/.test(fn({ selectedZone: "tutorial" })));
  gestes = { double: false, triple: true };
  assert.ok(/Double tap sur un objet : il fusionne/.test(fn({ selectedZone: "tutorial" })) && !/boosts du sac\./.test(fn({ selectedZone: "tutorial" }).split("Appui long")[0].split("Double tap sur un objet")[1] || ""));
  gestes = { double: true, triple: true };
  assert.ok(/Double tap sur un objet : il fusionne avec toutes les pièces identiques, puis, quand il n’y en a plus, il absorbe tous les boosts du sac/.test(fn({ selectedZone: "tutorial" })) && !/Triple tap/.test(fn({ selectedZone: "tutorial" })), "un seul geste : fusion puis boosts");
  assert.ok(/Appui long sur le Cube/.test(fn({ selectedZone: "tutorial" })), "le popup du Cube s'ouvre à l'appui long");
}

console.log("idle-inventaire-indice-zone-tutoriel-v1: OK");
