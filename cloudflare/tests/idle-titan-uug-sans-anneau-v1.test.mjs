import assert from "node:assert/strict";
import { normalizeIdleAdventureStateV47, applyIdleAdventureActionV47 } from "../src/idle-adventure-v47.js";
import { IDLE_ADVENTURE_TITANS } from "../src/idle-adventure-zones.js";

/*
 * Norman (2026-11-29) : « je n'arrive pas à lancer un combat manuel contre UUG ; regarde si c'est le cas pour d'autres titans ». Cause : seul UUG portait encore un verrou « Anneau d'Apathie au maximum »
 * (PROTECTION_TITAN_REQUISE) pour LANCER le combat. Le jeu ne l'exige pas (EnemyAI::uugAI lit le niveau de l'anneau équipé PENDANT le combat ; checkUUGSecret ne vaut que pour le secret de la Bête) : le combat se lance
 * toujours (règle du 2026-11-24), le verrou ne reste que pour le kill instantané sans combat. Tous les autres titans se lancent dès que leurs prérequis sont remplis.
 */
const ctx = { bosses: 301, stats: { power: 1, toughness: 1, hp: 50 }, difficulty: "normal" };
const etat = () => {
  const s = normalizeIdleAdventureStateV47({});
  for (const x of IDLE_ADVENTURE_TITANS) { if (x.requiresUnlock) s.unlockFlags[x.requiresUnlock] = true; if (x.requiresTitan) s.titans[x.requiresTitan] = { kills: 99, nextAt: 0, hiddenPanel: "" }; }
  s.unlockFlags.ringOfApathyMaxed = false;
  return s;
};
const agir = (s, p, t = 10_000, c = ctx) => applyIdleAdventureActionV47(s, p, c, t);

// 1. UUG, sans Anneau d'Apathie au maximum : le combat se lance (en Zone sûre, comme les autres)
const r = agir(etat(), { action: "startTitanFight", titan: "t4" });
assert.equal(r.result.titanStarted, "t4");
assert.ok(r.state.fight.active && r.state.fight.titanId === "t4" && r.state.fight.mobType === "titan", "combat de UUG lancé");

// 2. ... et sa victoire se résout (la simulation du combat décide, pas un drapeau)
const identite = { titanId: r.state.fight.titanId, titanStartedAt: r.state.fight.titanStartedAt };
const v = agir(r.state, Object.assign({ action: "resolveZoneFight" }, identite), 10_000 + 600_000);
assert.ok(!v.state.fight.active, "victoire résolue");
assert.equal(v.state.titans.t4.kills, 1);

// 3. le kill instantané (sans combat) garde son verrou : il contournerait l'invincibilité de UUG
assert.throws(() => agir(etat(), { action: "titan", titan: "t4" }, 10_000, { ...ctx, stats: { power: 1e20, toughness: 1e20, hp: 500 } }), /PROTECTION_TITAN_REQUISE/);

// 4. aucun autre titan ne porte ce verrou
assert.deepEqual(IDLE_ADVENTURE_TITANS.filter((d) => d.flag).map((d) => d.id), ["t4"], "seul UUG avait un drapeau de protection");

// 5. tous les titans visibles se lancent dès que leurs prérequis sont remplis
for (const d of IDLE_ADVENTURE_TITANS) {
  if (d.hiddenWhenFlag) continue;   /* remplacés par leur forme secrète une fois celle-ci débloquée */
  const diff = d.sadisticOnly ? "extreme" : d.evilOnly ? "difficile" : "normal";
  for (const palier of d.difficulties ? ["easy", "normal", "hard", "brutal"] : [undefined]) {
    const x = agir(etat(), { action: "startTitanFight", titan: d.id, difficulty: palier }, 10_000, { ...ctx, difficulty: diff });
    assert.ok(x.state.fight.active, d.id + " " + (palier || "") + " : combat lancé");
  }
}
console.log("idle-titan-uug-sans-anneau-v1: OK");
