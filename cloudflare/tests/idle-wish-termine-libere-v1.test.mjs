import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";
import { syncIdleNguState } from "../src/idle-ngu-bonus.js";
import { IDLE_NGU_TRACKS } from "../src/idle-ngu-catalogues.js";

/* IL 4874 (updateAllWishes -> removeAllResources) : un souhait qui atteint son niveau maximum rend l'Énergie, la Magie et la Ressource 3. */
const T0 = 1_000_000;
const ctx = { bosses: 300 };
const def = IDLE_NGU_TRACKS.wishes.find((w) => w.id === "1");
let s = normalizeIdleNguState({ difficulty: "extreme" }, ctx, T0);
for (const id of ["wishes", "hacks", "bloodMagic", "advancedTraining"]) s.systems[id].unlocked = true;
const RES = ["energy", "magic", "r3"];
for (const r of RES) { s.resources[r].cap = 1000; s.resources[r].current = 1000; }
s = applyIdleNguAction(s, { action: "setWishSlot", slot: 0, wish: def.id }, ctx, T0).state;
s.systems.wishes.data.tracks[def.id].level = def.levels - 1;
s.systems.wishes.data.tracks[def.id].progress = 0.999999999;

for (const r of RES) s = applyIdleNguAction(s, { action: "allocateWishSlot", slot: 0, resource: r, value: 1000 }, ctx, T0).state;
for (const r of RES) assert.ok(s.systems.wishes.data.slots[0].allocation[r] > 0, r + " placée");

/* Niveau suivant : il faut des ressources suffisantes ; on avance largement. */
s.systems.wishes.data.tracks[def.id].level = def.levels - 1;
const params = s.systems.wishes.data.slots[0];
assert.equal(params.wish, def.id);
let apres = syncIdleNguState(s, ctx, T0 + 40 * 86400 * 1000);
if (apres.systems.wishes.data.tracks[def.id].level < def.levels) {
  /* Ressources trop faibles pour finir : on pose directement le niveau maximum (même libération attendue au calcul suivant). */
  apres.systems.wishes.data.tracks[def.id].level = def.levels;
  apres = syncIdleNguState(apres, ctx, T0 + 40 * 86400 * 1000 + 1000);
}
const slot = apres.systems.wishes.data.slots[0];
assert.equal(slot.wish, def.id, "le souhait terminé reste affiché dans son slot");
for (const r of RES) {
  assert.equal(slot.allocation[r], 0, r + " : allocation rendue");
  assert.equal(apres.systems.wishes.allocation[r], 0, r + " : total du système à 0");
}

/* Un slot au souhait terminé ne prend plus rien. */
const essai = applyIdleNguAction(apres, { action: "allocateWishSlot", slot: 0, resource: "energy", value: 500 }, ctx, T0 + 40 * 86400 * 1000 + 2000).state;
assert.equal(essai.systems.wishes.data.slots[0].allocation.energy, 0);
console.log("idle-wish-termine-libere-v1 : OK");
