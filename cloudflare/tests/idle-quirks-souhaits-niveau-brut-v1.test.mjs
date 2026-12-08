import assert from "node:assert/strict";
import { normalizeIdleNguState } from "../src/idle-ngu-progression.js";
import {
  idleQuirkNiveauxV1, idleWishTracksActifsV1, IDLE_QUIRK_DIFFICULTE_V1, IDLE_WISH_DIFFICULTE_V1,
  IDLE_QUIRK_SANS_TEST_DIFFICULTE_V1, IDLE_WISH_SANS_TEST_DIFFICULTE_V1
} from "../src/idle-difficulty-gates-v1.js";

/* IL build 1260 (3576, 4944, 3208) : redescendre de difficulté garde les emplacements et les effets lus sur le niveau brut. */
const etat = (difficulty) => {
  const s = normalizeIdleNguState({ difficulty }, { bosses: 300 }, 0);
  s.systems.quirks.unlocked = true;
  s.systems.wishes.unlocked = true;
  return s;
};

{
  const s = etat("normal");
  s.systems.quirks.data.levels = { ...Object.fromEntries(IDLE_QUIRK_SANS_TEST_DIFFICULTE_V1.map((id) => [id, 1])), 41: 1, 61: 1 };
  const actifs = idleQuirkNiveauxV1(s);
  for (const id of IDLE_QUIRK_SANS_TEST_DIFFICULTE_V1) {
    assert.ok(IDLE_QUIRK_DIFFICULTE_V1[id] >= 1, `quirk ${id} : l'achat exige Evil ou Sadistic`);
    assert.equal(actifs[id], 1, `quirk ${id} lu brut : actif en Normal`);
  }
  assert.equal(actifs[41], undefined, "Energy Power III (testé par le jeu) reste inactif");
  assert.equal(actifs[61], undefined);
}

{
  const s = etat("normal");
  s.systems.wishes.data.tracks = {};
  /* La double arme (28, 45) garde sa condition de Troll Challenge Evil, qu'une redescente ne retire pas. */
  s.challenge.completionsTier.difficile.troll = 6;
  for (const id of [...IDLE_WISH_SANS_TEST_DIFFICULTE_V1, 0, 79]) s.systems.wishes.data.tracks[String(id)] = { level: 1, progress: 0 };
  const actifs = idleWishTracksActifsV1(s);
  for (const id of IDLE_WISH_SANS_TEST_DIFFICULTE_V1) {
    assert.ok(IDLE_WISH_DIFFICULTE_V1[id] >= 1);
    assert.equal(actifs[String(id)]?.level, 1, `souhait ${id} lu brut : actif en Normal`);
  }
  assert.equal(actifs["0"], undefined, "un souhait passé par wishEffect reste inactif en Normal");
  assert.equal(actifs["79"], undefined);
}
console.log("idle-quirks-souhaits-niveau-brut-v1 : OK");
