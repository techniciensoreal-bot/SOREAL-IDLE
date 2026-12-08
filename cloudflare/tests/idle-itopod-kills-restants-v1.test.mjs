import assert from "node:assert/strict";
import { normalizeIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/* IL 539 / 541 et AdventureController::zoneDescriptions : kills restants avant l'AP, l'EXP et le MacGuffin de la Tour, sans rien citer de verrouillé. */
const ctx = { bosses: 300 };
const s = normalizeIdleNguState({}, ctx, 1_000_000);
const lire = () => idleNguSnapshot(s, ctx, 1_000_000).systems.find((x) => x.id === "tower")?.prochainsButins;
assert.equal(lire(), undefined, "Tour fermée : rien");
s.systems.tower.unlocked = true;
s.systems.tower.data.floor = 0;
s.systems.tower.data.apProgress = 0;
s.selloutShop.unlockedEver = false;
assert.deepEqual(lire(), { kills: 39, ap: false, exp: false }, "palier 1 : 39 kills, ni AP ni MacGuffin cités");
s.selloutShop.unlockedEver = true;
s.systems.tower.data.floor = 150;
s.systems.tower.data.apProgress = 0.5;
assert.deepEqual(lire(), { kills: 18, ap: true, exp: true }, "palier 4 : la moitié de 36");
s.systems.macguffins.unlocked = true;
assert.equal(lire().macguffin, undefined, "sans l'atout 68");
s.systems.perks.unlocked = true;
s.systems.perks.data.levels = { ...(s.systems.perks.data.levels || {}), 68: 1 };
const plein = lire().macguffin;
assert.ok(plein > 0);
s.systems.macguffins.data.itopodKills = 100;
assert.equal(lire().macguffin, plein - 100);
console.log("idle-itopod-kills-restants-v1 : OK");
