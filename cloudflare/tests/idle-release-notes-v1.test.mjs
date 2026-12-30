import assert from "node:assert/strict";
import { lireNotes, chargerNotes } from "./_notes.mjs";
import { lireUiComplet } from "./_ui-sources.mjs";
import vm from "node:vm";
import { readFileSync } from "node:fs";

/* Norman (2026-09-25) : version Beta avec un petit nom ; « Notes de mise à jour » dans Settings. Refonte 2026-10-02 : une entrée par jour (1.0 -> 3.0). */
const n = JSON.parse(JSON.stringify(chargerNotes()));

assert.equal(n.courante, "10.1");
assert.deepEqual(n.versions.map((v) => v.version), ["10.1", "10.0", "9.9", "9.8", "9.7", "9.6", "9.5", "9.4", "9.3", "9.2", "9.1", "9.0", "8.9", "8.8", "8.7", "8.6", "8.5", "8.4", "8.3", "8.2", "8.1", "8.0", "7.9", "7.8", "7.7", "7.6", "7.5", "7.4", "7.3", "7.2", "7.0", "6.9", "6.8", "6.7", "6.6", "6.5", "6.4", "6.3", "6.2", "6.1", "6.0", "5.9", "5.8", "5.7", "5.6", "5.5", "5.4", "5.3", "5.2", "5.1", "5.0", "4.9", "4.8", "4.7", "4.6", "4.5", "4.4", "4.3", "4.2", "4.1", "4.0", "3.9", "3.8", "3.7", "3.6", "3.5", "3.4", "3.3", "3.2", "3.1", "3.0", "2.9", "2.8", "2.7", "2.6", "2.5", "2.4", "2.3", "2.2", "2.1", "2.0", "1.9", "1.8", "1.7", "1.6", "1.5", "1.4", "1.3", "1.2", "1.1", "1.0"], "une entrée par jour : 1.0 le 2026-09-23 puis +0.1 par jour, la plus récente en tête");
assert.deepEqual(n.versions.map((v) => v.date), ["2026-12-30", "2026-12-29", "2026-12-27", "2026-12-26", "2026-12-25", "2026-12-24", "2026-12-23", "2026-12-22", "2026-12-20", "2026-12-19", "2026-12-18", "2026-12-16", "2026-12-15", "2026-12-14", "2026-12-13", "2026-12-12", "2026-12-11", "2026-12-10", "2026-12-08", "2026-12-07", "2026-12-06", "2026-12-05", "2026-12-04", "2026-12-03", "2026-12-02", "2026-12-01", "2026-11-30", "2026-11-29", "2026-11-28", "2026-11-27", "2026-11-25", "2026-11-24", "2026-11-23", "2026-11-22", "2026-11-21", "2026-11-20", "2026-11-19", "2026-11-18", "2026-11-17", "2026-11-16", "2026-11-15", "2026-11-14", "2026-11-13", "2026-11-12", "2026-11-11", "2026-11-10", "2026-11-09", "2026-11-08", "2026-11-07", "2026-11-06", "2026-11-05", "2026-11-04", "2026-11-03", "2026-11-02", "2026-11-01", "2026-10-31", "2026-10-30", "2026-10-29", "2026-10-28", "2026-10-27", "2026-10-26", "2026-10-25", "2026-10-24", "2026-10-23", "2026-10-22", "2026-10-21", "2026-10-20", "2026-10-19", "2026-10-17", "2026-10-16", "2026-10-15", "2026-10-14", "2026-10-13", "2026-10-12", "2026-10-11", "2026-10-10", "2026-10-07", "2026-10-06", "2026-10-05", "2026-10-04", "2026-10-03", "2026-10-02", "2026-10-01", "2026-09-30", "2026-09-29", "2026-09-28", "2026-09-27", "2026-09-26", "2026-09-25", "2026-09-24", "2026-09-23"], "une seule entrée par jour");
assert.equal(n.versions[0].version, n.courante, "la version courante est la première entrée");
/* Notes regroupées par menu (Norman, 2026-10-11) : groupes { menu, titre, points }. */
const MENUS_VALIDES = ["general", "entrainement", "combat", "aventure", "renaissance", "moneyPit", "augmentations", "avance", "machine", "sang", "tower", "daycare", "challenges", "titans", "ngu", "wandoos", "yggdrasil", "diggers", "beards", "macguffins", "hacks", "questing", "quirks", "wishes", "cards", "cooking", "scummvm", "shop", "chroniques", "chat", "parametres"];
function lignes(v) { return (v.groupes || []).flatMap((g) => g.points); }
/* Le groupe « Titans » n'est montré qu'aux joueurs dont les titans sont accessibles (voir idle-release-notes-groupes-v1.test.mjs) : ses lignes peuvent nommer les Titans. */
/* Idem pour « Garderie » : groupe montré seulement quand la garderie est débloquée. */
function lignesNeutres(v) { return (v.groupes || []).filter((g) => g.menu !== "titans" && g.menu !== "daycare").flatMap((g) => g.points); }
for (const v of n.versions) {
  assert.ok(Array.isArray(v.groupes) && v.groupes.length > 0, "notes groupées par menu : " + v.version);
  for (const g of v.groupes) assert.ok(MENUS_VALIDES.includes(g.menu) && g.titre && g.points.length > 0, "groupe valide : " + v.version + " / " + g.menu);
  assert.equal(v.groupes[0].menu === "general" || v.groupes.every((g) => g.menu !== "general"), true, "« Général » vient en premier");
  assert.ok(v.nom && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && (lignes(v).length >= 3 || v.version === n.courante || v.version === "8.8"), "chaque version : petit nom, date, résumé (la version du jour peut commencer petite) : " + v.version);
}
// Numéros strictement décroissants (en tête = la plus récente)
const nums = n.versions.map((v) => Number(v.version));
assert.deepEqual(nums, [...nums].sort((a, b) => b - a));

// Anti-spoil : les notes visibles de tous ne nomment pas de système verrouillé ni le Classement (bouton encore réservé)
/* Seules les LIGNES sont vérifiées : les titres de menu (ITOPOD…) ne s'affichent que si le joueur possède déjà ce menu (voir idle-release-notes-groupes-v1.test.mjs). */
const texte = JSON.stringify(n.versions.map(lignesNeutres)).toLowerCase();
for (const interdit of ["classement", "cooking", "titan", "tippi", "evil", "sadistic", "time machine", "macguffin", "yggdrasil", "wandoos", "gold digger", "mineurs d", "barbes", "souhaits", "piratages", "garderie", "itopod", "quirks", "giant seed"]) {
  assert.ok(!texte.includes(interdit), "spoil dans les notes : " + interdit);
}

const ui = lireUiComplet();
assert.ok(ui.includes("📝 Notes de mise à jour") && ui.includes("window.__basculerNotesMajIdleV1__"));
assert.ok(ui.includes("Build <b style=\"color:#dce5f3\">Beta '+idleHtml_(notesMajIdleV1_().courante)"), "version affichée = courante des notes");
{
  const h = readFileSync("cloudflare/public/index.html", "utf8");
  const i = [1, 2].map((k) => h.indexOf("/modules/release-notes-anciennes-" + k + "-v1.js?v="));
  assert.ok(i[0] > 0 && i[1] > i[0] && h.indexOf("/modules/release-notes-v1.js?v=") > i[1], "les anciennes notes (1 puis 2) sont chargées avant les notes principales");
}

console.log("idle-release-notes-v1 OK");

/* Norman (2026-10-14) : la date de CHAQUE version (anciennes comprises) s'affiche en toutes lettres. */
{
  const ui = lireUiComplet();
  assert.ok(ui.includes("function dateNotesMajIdleV1_(iso)") && ui.includes("idleHtml_(dateNotesMajIdleV1_(v.date))"), "date des notes en toutes lettres");
}
