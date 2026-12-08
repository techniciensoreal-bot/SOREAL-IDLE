import assert from "node:assert/strict";
import fs from "node:fs";
import { normalizeIdleNguState, idleNguSnapshot, rebirthIdleNguState } from "../src/idle-ngu-progression.js";

/* Norman (2026-12-08) : choix de la difficulté Evil / Sadistic à la Renaissance. Anti-spoil : rien tant qu'Evil n'est pas débloqué. */
const T0 = 1_000_000_000_000;
const contexte = { bosses: 20 };
const neuf = normalizeIdleNguState({}, contexte, T0);
assert.equal("difficultesRenaissance" in idleNguSnapshot(neuf, contexte, T0), false, "aucun choix avant le déblocage");

const ouvert = normalizeIdleNguState({}, contexte, T0);
ouvert.records.evilEntered = 1;
assert.deepEqual(idleNguSnapshot(ouvert, contexte, T0).difficultesRenaissance, ["normal", "difficile"], "Evil déjà connu : Normal et Evil, pas Sadistic");

const defi = structuredClone(ouvert);
defi.challenge.active = "basic";
defi.challenge.startedAt = T0;
assert.equal(idleNguSnapshot(defi, contexte, T0).difficultesRenaissance, undefined, "pendant un défi : pas de changement possible");

ouvert.runStartedAt = T0 - 3600_000;
const apres = rebirthIdleNguState(ouvert, contexte, T0, { difficulty: "difficile" });
assert.equal(apres.difficulty, "difficile");
assert.equal(apres.rebirth.number, 1, "changer de difficulté remet le Nombre à 1");

const lire = (f) => fs.readFileSync(f, "utf8").split(String.fromCharCode(13)).join("");
const ui = lire("cloudflare/public/modules/ui-renaissance-v1.js");
assert.ok(ui.includes("if(liste.length<2)return '';"), "aucun bloc sans choix");
assert.ok(ui.includes("changementDifficulte?changementDifficulte.id:''"), "la difficulté choisie part avec la Renaissance");
assert.ok(lire("cloudflare/public/modules/renaissance-fenetre-v1.js").includes("(changement?'':'<div class=\"rn-bloc vit\">'"), "la confirmation ne promet pas d'aller plus vite quand la difficulté change");
console.log("idle-choix-difficulte-v1 : OK");
