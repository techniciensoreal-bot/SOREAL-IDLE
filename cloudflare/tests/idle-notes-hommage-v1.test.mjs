import assert from "node:assert/strict";
import { lireNotes, chargerNotes } from "./_notes.mjs";
import { lireUiComplet } from "./_ui-sources.mjs";
import { readFileSync } from "node:fs";

/* Hommage à Grizboule (Norman, 2026-10-08) : une ligne en bas de chaque note de mise à jour, présente aussi en anglais. */
const notes = readFileSync("cloudflare/public/modules/release-notes-v1.js", "utf8");
const ui = lireUiComplet();
const dict = JSON.parse(readFileSync("cloudflare/public/modules/traduction-anglais-dict-v1.json", "utf8"));
const m = notes.match(/hommage:'([^']+)'/);
assert.ok(m && m[1].includes("Grizboule"), "hommage dans les données des notes");
assert.ok(dict[m[1]] && dict[m[1]].includes("Grizboule"), "traduction anglaise de l'hommage");
assert.ok(ui.includes("(v.hommage||notes.hommage)?'<div class=\"soreal-idle-notes-maj-hommage-v1\">'"), "affiché sous chaque version (celui de la version, sinon l'hommage général)");
const bloc = ui.slice(ui.indexOf("notes.versions.filter(function(v,i){"), ui.indexOf("notes.versions.filter(function(v,i){") + 700);
assert.ok(bloc.indexOf("htmlVersionNotesMajIdleV1_(v,possedes)") < bloc.indexOf("notes.hommage"), "en bas de la note, après les lignes");
assert.equal(m[1], "🐾 En hommage à Grizboule", "Norman (2026-10-11) : seulement une patte de chat et « En hommage à Grizboule »");
// Norman (2026-10-11) : les versions déjà publiées gardent l'ancien hommage ; le texte court ne vaut qu'à partir d'aujourd'hui.
import vm from "node:vm";
const nn = chargerNotes();
const ancien = nn.versions.filter((v) => v.version !== "10.1" && v.version !== "10.0" && v.version !== "9.9" && v.version !== "9.8" && v.version !== "9.7" && v.version !== "9.6" && v.version !== "9.5" && v.version !== "9.4" && v.version !== "9.3" && v.version !== "9.2" && v.version !== "9.1" && v.version !== "9.0" && v.version !== "8.9" && v.version !== "8.8" && v.version !== "8.7" && v.version !== "8.6" && v.version !== "8.5" && v.version !== "8.4" && v.version !== "8.3" && v.version !== "8.2" && v.version !== "8.1" && v.version !== "8.0" && v.version !== "7.9" && v.version !== "7.8" && v.version !== "7.7" && v.version !== "7.6" && v.version !== "7.5" && v.version !== "7.4" && v.version !== "7.3" && v.version !== "7.2" && v.version !== "7.0" && v.version !== "6.9" && v.version !== "6.8" && v.version !== "6.7" && v.version !== "6.6" && v.version !== "6.5" && v.version !== "6.4" && v.version !== "6.3" && v.version !== "6.2" && v.version !== "6.1" && v.version !== "6.0" && v.version !== "5.9" && v.version !== "5.8" && v.version !== "5.7" && v.version !== "5.6" && v.version !== "5.5" && v.version !== "5.4" && v.version !== "5.3" && v.version !== "2.6" && v.version !== "2.7" && v.version !== "2.8" && v.version !== "2.9" && v.version !== "3.0" && v.version !== "3.1" && v.version !== "3.2" && v.version !== "3.3" && v.version !== "3.4" && v.version !== "3.5" && v.version !== "3.6" && v.version !== "3.7" && v.version !== "3.8" && v.version !== "3.9" && v.version !== "4.0" && v.version !== "4.1" && v.version !== "4.2" && v.version !== "4.4" && v.version !== "4.5" && v.version !== "4.6" && v.version !== "4.7" && v.version !== "4.8" && v.version !== "5.0" && v.version !== "5.2" && v.version !== "5.1" && v.version !== "4.9" && v.version !== "4.3");
assert.equal(ancien.length, 16);
for (const v of ancien) assert.ok(String(v.hommage).startsWith("🐾 En souvenir de Grizboule, mon chat adoré") && String(v.hommage).includes("je t’aime et tu me manques.") && dict[v.hommage], "ancien hommage conservé et traduit : " + v.version);
for (const [i, nom] of ["6.2", "6.1", "6.0", "5.9", "5.8", "5.7", "5.6", "5.5", "5.4", "5.3", "5.2", "5.1", "5.0", "4.9", "4.8", "4.7", "4.6", "4.5", "4.4", "4.3", "4.2", "4.1", "4.0", "3.9", "3.8", "3.7", "3.6", "3.5", "3.4", "3.3", "3.2", "3.1", "3.0", "2.9", "2.8", "2.7", "2.6"].entries()) assert.equal(nn.versions[i].hommage, undefined, nom + " utilise l hommage court");
console.log("idle-notes-hommage-v1: OK");
