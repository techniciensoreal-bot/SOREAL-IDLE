import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/* Norman (2026-12-03) : la grande bulle au-dessus de Walderp montre son ordre tant qu'il attend la réponse, en français et en anglais (la phrase du jeu). */
const lire = (f) => readFileSync(new URL("../public/modules/" + f, import.meta.url), "utf8");
let etat = null;
const window = { addEventListener() {}, __titanEtatCombatIdleV1__: () => etat };
const document = { hidden: true, getElementById: () => null };
const monde = { window, document, setInterval: () => 0, setTimeout, clearTimeout };
vm.runInNewContext(lire("journal-jeu-v1.js"), monde);
vm.runInNewContext(lire("titans-combat-ecran-v1.js"), monde);
const E = window.__SOREAL_IDLE_TITAN_ECRAN_V1__;
const f = { titanId: "t5" };

etat = { boucle: true, dit: true, consigne: 4 };
assert.equal(E.ordreWalderp(f), "WALDERP DIT : FRAPPE-MOI AVEC UNE ATTAQUE FORTE");
etat = { boucle: true, dit: false, consigne: 6 };
assert.equal(E.ordreWalderp(f), "FRAPPE-MOI AVEC UNE ATTAQUE ULTIME");
/* en anglais : exactement la phrase que le jeu écrit dans le journal, pour les huit ordres */
const dico = JSON.parse(lire("traduction-anglais-dict-v1.json"));
for (const dit of [true, false]) for (const consigne of [3, 4, 5, 6]) {
  etat = { boucle: true, dit, consigne };
  const jeu = window.__SOREAL_IDLE_JOURNAL_JEU_V1__.titan("walderpDit", "", { dit, consigne })[0];
  assert.equal((dico.exact || dico)[E.ordreWalderp(f)], jeu);
}
etat = { boucle: false, dit: false, consigne: 0 };
assert.equal(E.ordreWalderp(f), "", "bonne réponse : la bulle disparaît");
etat = { boucle: true, dit: true, consigne: 4 };
assert.equal(E.ordreWalderp({ titanId: "t4" }), "", "Walderp seulement");
assert.ok(lire("titans-combat-ecran-v1.js").includes('id="ttnWalderpBulleV1"'), "la bulle est dans la scène du combat");
console.log("idle-titan-bulle-walderp-v1 : OK");
