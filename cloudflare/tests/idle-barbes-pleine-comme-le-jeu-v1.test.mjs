import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/*
 * Norman (2026-12-03) : « j'ai mis 9M d'énergie, activé la barbe Fu Manchu et il ne se passe rien ». Jeu (build 1260, AllBeardsController::beardProgressPerTick) : une barbe avance quand
 * curEnergy >= totalCapEnergy, et curEnergy compte aussi l'énergie placée ailleurs. Aucune énergie ne se place sur les barbes.
 */
const src = (f) => import(pathToFileURL(process.cwd() + "/cloudflare/src/" + f).href);
const { normalizeIdleNguState } = await src("idle-ngu-etat.js");
const { idleNguRessourcePleineV1, idleNguEffectiveResourceStatV1 } = await src("idle-ngu-ressources.js");
const { IDLE_NGU_SYSTEMS } = await src("idle-ngu-catalogues.js");
const { advanceTrackSystem } = await src("idle-ngu-pistes.js");
const def = IDLE_NGU_SYSTEMS.find((x) => x.id === "beards");
assert.deepEqual(def.resources, [], "aucune ressource à placer sur les barbes");

const s = normalizeIdleNguState({});
s.resources.energy.cap = 1e7; s.resources.energy.power = 1e6; s.resources.energy.bars = 1e6;
const cap = idleNguEffectiveResourceStatV1(s, "energy", "cap");
Object.assign(s.systems.beards, { unlocked: true, active: true });
s.systems.beards.data.activeTracks = ["drop"];
s.systems.augmentations.allocation.energy = cap - 100;
s.resources.energy.current = 100;
assert.ok(idleNguRessourcePleineV1(s, "energy"), "pleine : libre + placée ailleurs = plafond");
advanceTrackSystem(s, def, 3600);
const piste = s.systems.beards.data.tracks.drop;
assert.ok(piste.tempLevel > 0 || piste.progress > 0, "la barbe avance avec l'énergie placée ailleurs");

const avant = JSON.stringify(piste);
s.resources.energy.current = 50;
assert.ok(!idleNguRessourcePleineV1(s, "energy"));
advanceTrackSystem(s, def, 3600);
assert.equal(JSON.stringify(s.systems.beards.data.tracks.drop), avant, "barre non pleine : la barbe est en pause");

/* L'énergie placée autrefois sur les barbes est rendue. */
const vieux = JSON.parse(JSON.stringify(s));
vieux.systems.beards.allocation.energy = 9e6; vieux.resources.energy.current = 10;
const rendu = normalizeIdleNguState(vieux);
assert.equal(rendu.systems.beards.allocation.energy, 0);
assert.ok(rendu.resources.energy.current > 10, "énergie rendue");

const ui = readFileSync("cloudflare/public/modules/meta-progression-v130.js", "utf8");
assert.ok(ui.includes("data-barbe-barre"), "barre d'avancement sur la carte");
console.log("idle-barbes-pleine-comme-le-jeu-v1: OK");
