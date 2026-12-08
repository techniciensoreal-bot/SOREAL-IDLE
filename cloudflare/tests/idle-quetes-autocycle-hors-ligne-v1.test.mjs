import assert from "node:assert/strict";
import fs from "node:fs";
import {
  advanceIdleQuestingV1, applyIdleQuestingActionV1, idleQuestingSnapshotV1, normalizeIdleQuestingDataV1,
  idleQuestIdleSecondsPerItemV1, IDLE_QUEST_OFFLINE_ITEMS_PER_QUEST_V1
} from "../src/idle-questing-v1.js";

/* IL 1257 et 2238 : enchaînement = atout 104 ET case « autocycle » ; hors ligne, une quête enchaînée coûte 60 objets. */
const base = (atout, data = {}) => ({
  difficulty: "difficile",
  currencies: { qp: 0, ap: 0 },
  systems: {
    questing: { unlocked: true, data },
    perks: { data: { levels: atout ? { 104: 1 } : {} } }
  },
  adventure: { completedSets: {}, inventory: [] }
});
const env = {};
const perItem = idleQuestIdleSecondsPerItemV1(8, env, 1);
assert.equal(IDLE_QUEST_OFFLINE_ITEMS_PER_QUEST_V1, 60);
assert.equal(normalizeIdleQuestingDataV1({}).autocycle, true, "cochée par défaut (PlayerSettings)");

const demarrer = (s) => {
  applyIdleQuestingActionV1(s, "questStart", {}, env, 0, () => 0);
  applyIdleQuestingActionV1(s, "questIdle", { active: true }, env, 0);
  return s;
};

/* Case décochée : la quête pleine attend. */
{
  const s = demarrer(base(true));
  applyIdleQuestingActionV1(s, "questPrefs", { autocycle: false }, env, 0);
  advanceIdleQuestingV1(s, 500 * perItem, env, 0, () => 0);
  const d = s.systems.questing.data;
  assert.equal(d.quest.progress, d.quest.required);
  assert.equal(d.stats.minorCompleted + d.stats.majorCompleted, 0);
}

/* Hors ligne : 50 objets (quête en cours) + 3 x 60 + 7 -> 4 quêtes terminées, 7 objets sur la suivante (rng = 0 : quêtes de 50). */
{
  const s = demarrer(base(true));
  applyIdleQuestingActionV1(s, "questPrefs", { autocycle: true }, env, 0);
  advanceIdleQuestingV1(s, (50 + 3 * 60 + 7.5) * perItem, env, 0, () => 0);
  const d = s.systems.questing.data;
  assert.equal(d.stats.minorCompleted + d.stats.majorCompleted, 4);
  assert.equal(d.quest.progress, 7);
  assert.equal(d.idle, true);
}

/* Anti-spoil : sans l'atout, ni champ ni case. */
assert.equal("autocycle" in idleQuestingSnapshotV1(base(false), env), false);
assert.equal(idleQuestingSnapshotV1(base(true), env).autocycle, true);
const page = fs.readFileSync(new URL("../public/modules/questing-v1.js", import.meta.url), "utf8");
assert.match(page, /data\.trulyIdle\?'<label[^\n]*type="checkbox"/);
console.log("idle-quetes-autocycle-hors-ligne-v1 : OK");
