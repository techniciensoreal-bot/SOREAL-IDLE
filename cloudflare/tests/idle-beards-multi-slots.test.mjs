import assert from "node:assert/strict";
import { normalizeIdleNguState, applyIdleNguAction, advanceIdleNguState, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/*
 * 2026-09-23 (wiki Beards of Power) : plusieurs Beards actives selon les slots (1 + Troll 4 + EXP 50 000 + Sellout x4) ;
 * les Beards de même ressource se ralentissent (diviseur = nombre actif, x0,9 avec Beardverse).
 */
const ctx = { bosses: 100 };
function base() {
  let s = normalizeIdleNguState({}, ctx, 1_000_000);
  s.systems.beards.unlocked = true;
  s.resources.energy.power = 100; s.resources.energy.bars = 100;
  s.resources.magic.power = 100; s.resources.magic.bars = 100;
  return s;
}
const select = (s, track) => applyIdleNguAction(s, { action: "selectTrack", system: "beards", track }, ctx, 1_000_000).state;

{
  let s = base();
  s = select(s, "drop");
  /* AllBeardsController::activateBeard : places pleines = refus. */
  assert.throws(() => select(s, "ngu"), /AUCUN_SLOT_BARBE/);
  const snap = idleNguSnapshot(s, ctx, 1_000_000);
  const actives = snap.systems.find(x => x.id === "beards").tracks.filter(t => t.active).map(t => t.id);
  assert.deepEqual(actives, ["drop"], "1 slot : la Beard active reste");
  s = select(select(s, "drop"), "ngu"); // la couper puis lancer l'autre
  assert.deepEqual(s.systems.beards.data.activeTracks, ["ngu"]);
}
{
  /* AllBeardsController::deactivateBeard (barbe d'or) et clearActiveBeards : les mineurs s'arrêtent. */
  const avecMineur = () => {
    const s = base();
    s.challenge.completions.troll = 7;
    s.systems.diggers.unlocked = true;
    Object.assign(s.systems.diggers.data.diggers.drop, { maxLevel: 1, runLevel: 1, active: true });
    return s;
  };
  const agir = (s, p) => applyIdleNguAction(s, p, ctx, 1_000_000);
  const actif = (s) => s.systems.diggers.data.diggers.drop.active;
  for (const couper of [
    { action: "selectTrack", system: "beards", track: "gold" },
    { action: "toggleAllBeards", active: false },
    { action: "toggle", system: "beards", active: false }
  ]) {
    const avec = select(avecMineur(), "gold");
    avec.systems.diggers.data.diggers.drop.active = true;
    const r = agir(avec, couper);
    assert.equal(actif(r.state), false, "mineur arrêté : " + couper.action);
    assert.equal(r.result.mineursArretes, 1);
    assert.deepEqual(r.state.systems.diggers.data.lastActive, [{ id: "drop", level: 1 }]);
  }
  /* Une autre barbe coupée ne touche pas aux mineurs. */
  const autre = select(avecMineur(), "drop");
  autre.systems.diggers.data.diggers.drop.active = true;
  assert.equal(actif(agir(autre, { action: "toggleAllBeards", active: false }).state), true);
}
{
  let s = base();
  s.challenge.completions.troll = 4; // +1 slot
  s = select(s, "drop");
  s = select(s, "ngu");
  const snap = idleNguSnapshot(s, ctx, 1_000_000);
  const actives = snap.systems.find(x => x.id === "beards").tracks.filter(t => t.active).map(t => t.id).sort();
  assert.deepEqual(actives, ["drop", "ngu"]);
  s = select(s, "ngu"); // retirer
  assert.deepEqual(s.systems.beards.data.activeTracks, ["drop"]);
}
{
  // deux Beards Energy (drop, ngu) : chacune deux fois plus lente qu'une Beard seule
  const seule = base();
  let a = select(seule, "drop");
  a = advanceIdleNguState(a, 100, ctx, 1_100_000);
  let b = base();
  b.challenge.completions.troll = 4;
  b = select(select(b, "drop"), "ngu");
  b = advanceIdleNguState(b, 100, ctx, 1_100_000);
  const pa = a.systems.beards.data.tracks.drop.progress + a.systems.beards.data.tracks.drop.tempLevel;
  const pb = b.systems.beards.data.tracks.drop.progress + b.systems.beards.data.tracks.drop.tempLevel;
  assert.ok(Math.abs(pb / pa - 0.5) < 1e-6, "diviseur Beards_SameResource = 2 : " + pb / pa);
}
console.log("idle-beards-multi-slots ok");
