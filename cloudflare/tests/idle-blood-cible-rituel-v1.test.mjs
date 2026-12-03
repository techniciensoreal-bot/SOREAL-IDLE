import assert from "node:assert/strict";
import fs from "node:fs";
import { normalizeIdleNguState, advanceIdleNguState, applyIdleNguAction, idleNguSnapshot } from "../src/idle-ngu-progression.js";

/* Objectif de SANG (Norman, 2026-12-03 : « on indique combien de sang on désire et le rituel s'arrête à la fin. La magie doit nous être rendue aussi »). */
const ctx = { adventurePower: 1e6, adventureToughness: 1e6, bosses: 60 };
const OR = 1e15;
const prepare = (rituels = [["tack", 1e9]]) => {
  let s = normalizeIdleNguState({}, ctx, 1_000_000);
  s.systems.bloodMagic.unlocked = true; s.currencies.gold = OR; s.resources.magic.current = 1e9; s.resources.magic.cap = 1e9;
  for (const [ritual, value] of rituels) s = applyIdleNguAction(s, { action: "allocateRitual", ritual, value }, ctx, 1_000_000).state;
  return s;
};
const jouer = (s, n = 40, pas = 30) => { for (let i = 0; i < n; i++) s = advanceIdleNguState(s, pas, ctx, 1_000_000 + (i + 1) * pas * 1000); return s; };
const regler = (s, value) => applyIdleNguAction(s, { action: "setBloodTarget", value }, ctx, 1_000_000).state;
const completions = (s) => Object.values(s.systems.bloodMagic.data.rituals).reduce((n, r) => n + r.completions, 0);
const magieRituels = (s) => Object.values(s.systems.bloodMagic.data.rituals).reduce((n, r) => n + (r.magic || 0), 0);

const gain = (() => { const s = jouer(prepare(), 1); return s.systems.bloodMagic.data.rituals.tack.bloodGain; })();
assert.ok(gain > 0);

{ /* sans objectif : le rituel enchaîne et le champ n'existe pas dans l'état */
  const s = jouer(prepare());
  assert.ok(completions(s) > 1000);
  assert.ok(!("bloodTarget" in s.systems.bloodMagic.data));
}
for (const [n, pas, tours] of [[40, 30, 40], [1, 86_400, 5000]]) { /* objectif atteint pile, aussi dans un seul très long pas */
  const s0 = regler(prepare(), tours * gain);
  const libre0 = s0.resources.magic.current, magie = magieRituels(s0);
  assert.ok(magie > 0);
  const s = jouer(s0, n, pas);
  assert.equal(completions(s), tours, "pas un rituel de trop");
  assert.equal(s.currencies.blood, tours * gain);
  assert.equal(OR - s.currencies.gold, tours * 30_000_000, "aucun niveau suivant payé");
  assert.equal(magieRituels(s), 0, "la Magic des rituels est rendue");
  assert.ok(s.resources.magic.current >= libre0 + magie - 1, "elle redevient libre");
  assert.equal(s.systems.bloodMagic.data.bloodTarget, tours * gain, "l'objectif reste réglé");
  const vue = idleNguSnapshot(s, ctx, 90_000_000).bloodMagicView;
  assert.equal(vue.objectifAtteint, true); assert.equal(vue.bloodTarget, tours * gain);
}
{ /* plusieurs rituels : arrêt commun, sang au moins égal à l'objectif, dépassement d'une complétion au plus */
  const s0 = regler(prepare([["tack", 4e8], ["papercuts", 4e8]]), 5_000_000);
  const s = jouer(s0, 1, 86_400);
  const r = s.systems.bloodMagic.data.rituals;
  assert.ok(s.currencies.blood >= 5_000_000);
  assert.ok(s.currencies.blood < 5_000_000 + r.tack.bloodGain + r.papercuts.bloodGain, "arrêt à la complétion qui franchit l'objectif : " + s.currencies.blood);
  assert.equal(magieRituels(s), 0);
}
{ /* placer de la Magic alors que l'objectif est déjà atteint la rend aussitôt ; relever l'objectif relance ; 0 le retire */
  let s = jouer(regler(prepare(), 10 * gain));
  s = applyIdleNguAction(s, { action: "allocateRitual", ritual: "tack", value: 1000 }, ctx, 90_000_000).state;
  assert.equal(magieRituels(s), 0);
  s = regler(s, 20 * gain);
  s = applyIdleNguAction(s, { action: "allocateRitual", ritual: "tack", value: 1e9 }, ctx, 90_000_000).state;
  assert.ok(magieRituels(s) > 0);
  s = jouer(s);
  assert.equal(completions(s), 20);
  s = regler(s, 0);
  assert.ok(!("bloodTarget" in s.systems.bloodMagic.data));
}
{ /* verrouillé tant que Blood Magic ne l'est pas */
  const s = normalizeIdleNguState({}, { ...ctx, bosses: 10 }, 1_000_000); s.systems.bloodMagic.unlocked = false;
  assert.throws(() => applyIdleNguAction(s, { action: "setBloodTarget", value: 3 }, { ...ctx, bosses: 10 }, 1_000_000), /SYSTEME_VERROUILLE/);
}
/* Client : un champ sur le sang (aucun sur les rituels) et copie dans le rejeu local */
const vdom = fs.readFileSync(new URL("../public/modules/blood-magic-vdom-v1.js", import.meta.url), "utf8");
const boucle = fs.readFileSync(new URL("../public/modules/ui-boucle-v1.js", import.meta.url), "utf8");
assert.ok(/SaisieObjectif/.test(vdom) && /__objectifSangBloodIdleV1__/.test(vdom) && !/SaisieCible/.test(vdom), "un seul objectif, sur le sang");
assert.ok(/objectifB/.test(boucle) && /resteRituelsB/.test(boucle), "le rejeu local s'arrête à l'objectif");
console.log("idle-blood-cible-rituel-v1: OK");
