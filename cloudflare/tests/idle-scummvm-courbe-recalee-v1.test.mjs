/*
 * Norman (2026-11-29) : partie de Day of the Tentacle menée jusqu'au bout = 348 unités (48 objets + 300 indicateurs) ; le catalogue disait 400. Puis l'offre d'emploi et le prospectus comptent (+2 : 350). La référence passe à 350 (jeux.json sur R2) et le moteur
 * recale UNE FOIS l'AP déjà crédité de chaque joueur sur cette courbe (cas de Saka) : AP crédité = F(unités vues), écart appliqué à l'AP du joueur, bonus de fin si la partie est complète.
 */
import assert from "node:assert/strict";
import { applyIdleNguAction, syncIdleNguState } from "../src/idle-ngu-progression.js";
import { IDLE_SCUMMVM_COURBES_V1, idleScummvmRebaserCourbesV1 } from "../src/idle-scummvm-progres-v1.js";
import { IDLE_SCUMMVM_BOSS_V1 } from "../src/idle-ngu-catalogues.js";

const C = IDLE_SCUMMVM_COURBES_V1.dott;
assert.deepEqual(C, { plafond: 150000, reference: 350, croissance: 100, bonus: 50000 }, "mêmes valeurs que le catalogue jeux.json (350 unités, plafond 150 000, bonus 50 000)");

const ctx = { bosses: IDLE_SCUMMVM_BOSS_V1 + 5 };
const t0 = Date.parse("2026-11-29T10:00:00.000Z");
const F = (n) => { if (n >= C.reference) return C.plafond; const r = Math.pow(C.croissance, 1 / (C.reference - 1)); return Math.floor(C.plafond * (Math.pow(r, n) - 1) / (Math.pow(r, C.reference) - 1)); };

/* joueur déjà crédité sur l'ANCIENNE courbe (400 unités) : 200 unités vues */
function joueur(unites, apCredite, extra) {
  const e = syncIdleNguState({}, ctx, t0);
  e.currencies.ap = 1000 + apCredite;
  e.systems.scummvm.data = { jeux: { dott: Object.assign({ unites, apCredite, v: 3 }, extra || {}) } };
  return e;
}
const ancienne = (n) => { const r = Math.pow(100, 1 / 399); return Math.floor(150000 * (Math.pow(r, n) - 1) / (Math.pow(r, 400) - 1)); };

{
  const avant = ancienne(200);
  const e = syncIdleNguState(joueur(200, avant), ctx, t0 + 1000);
  const j = e.systems.scummvm.data.jeux.dott;
  assert.equal(j.apCredite, F(200), "l'AP crédité est celui de la courbe actuelle pour 200 unités");
  assert.ok(F(200) > avant, "sur une courbe plus courte, les mêmes unités rapportent plus : " + F(200) + " > " + avant);
  assert.equal(j.courbe, 350, "repère de la courbe posé");
  assert.equal(j.unites, 200);
  assert.equal(e.currencies.ap, 1000 + F(200), "l'écart est ajouté à l'AP du joueur (le reste de son AP ne bouge pas)");
  const e2 = syncIdleNguState(e, ctx, t0 + 2000);
  assert.equal(e2.currencies.ap, e.currencies.ap, "idempotent : une 2e synchro ne change rien");
  assert.equal(e2.systems.scummvm.data.jeux.dott.apCredite, F(200));
}
/* plus d'AP qu'il n'en faut (courbe qui baisserait) : l'écart est retiré, jamais sous 0 */
{
  const e = syncIdleNguState(joueur(10, 5000), ctx, t0 + 1000);
  assert.equal(e.systems.scummvm.data.jeux.dott.apCredite, F(10));
  assert.equal(e.currencies.ap, Math.max(0, 6000 + F(10) - 5000));
  const bas = joueur(10, 5000); bas.currencies.ap = 100;
  assert.equal(syncIdleNguState(bas, ctx, t0 + 1000).currencies.ap, 0, "jamais sous 0");
}
/* partie complète : le plafond et le bonus de fin, une seule fois */
{
  const e = syncIdleNguState(joueur(350, ancienne(350)), ctx, t0 + 1000);
  const j = e.systems.scummvm.data.jeux.dott;
  assert.equal(j.apCredite, 150000);
  assert.equal(j.bonus, 50000, "bonus de fin offert à la partie complète");
  assert.equal(e.currencies.ap, 1000 + 150000 + 50000);
  assert.equal(syncIdleNguState(e, ctx, t0 + 2000).currencies.ap, e.currencies.ap, "le bonus n'est offert qu'une fois");
  /* bonus déjà reçu : jamais deux fois */
  const f = syncIdleNguState(joueur(350, 150000, { bonus: 50000 }), ctx, t0 + 1000);
  assert.equal(f.currencies.ap, 1000 + 150000, "bonus déjà reçu : pas de second bonus");
}
/* sans enregistrement (partie remise à zéro, joueur qui n'a pas joué) ou en mode trophées : rien ne change */
{
  const vide = syncIdleNguState({}, ctx, t0); vide.currencies.ap = 777;
  assert.equal(syncIdleNguState(vide, ctx, t0 + 1000).currencies.ap, 777, "aucun enregistrement : AP intact");
  assert.equal(idleScummvmRebaserCourbesV1(vide), false);
  const t = syncIdleNguState(joueur(50, 400, { ordre: ["a"], trophees: { a: 400 } }), ctx, t0 + 1000);
  assert.equal(t.systems.scummvm.data.jeux.dott.apCredite, 400, "jeu à trophées : pas de recalage");
}
/* un crédit fait ensuite par le client (catalogue à jour) porte le repère et n'est plus recalé (un crédit tagué par une autre courbe est respecté tel quel) */
{
  const P = { action: "scummvmProgres", jeu: "dott", plafond: 150000, reference: 350, croissance: 100, bonus: 50000 };
  let e = syncIdleNguState({}, ctx, t0);
  e = applyIdleNguAction(e, Object.assign({ unites: 120 }, P), ctx, t0 + 1000).state;
  assert.equal(e.systems.scummvm.data.jeux.dott.courbe, 350, "un crédit pose le repère de la courbe");
  assert.equal(e.systems.scummvm.data.jeux.dott.apCredite, F(120), "même courbe que le recalage");
  const ap = e.currencies.ap;
  assert.equal(syncIdleNguState(e, ctx, t0 + 2000).currencies.ap, ap, "déjà sur la courbe actuelle : rien à recaler");
  let v = syncIdleNguState({}, ctx, t0);
  v = applyIdleNguAction(v, Object.assign({}, P, { unites: 120, reference: 400 }), ctx, t0 + 1000).state;
  assert.equal(v.systems.scummvm.data.jeux.dott.courbe, 400);
  const r = syncIdleNguState(v, ctx, t0 + 2000);
  assert.equal(r.systems.scummvm.data.jeux.dott.courbe, 400, "un enregistrement qui porte déjà un repère n'est jamais recalé");
  assert.equal(r.systems.scummvm.data.jeux.dott.apCredite, v.systems.scummvm.data.jeux.dott.apCredite);
}
console.log("idle-scummvm-courbe-recalee-v1: OK");
/* repère abandonné (348, avant que l'offre d'emploi et le prospectus comptent) : recalé une fois sur la courbe à 350, puis plus jamais */
{
  const rr348 = Math.pow(100, 1 / 347);
  const a348 = Math.floor(150000 * (Math.pow(rr348, 133) - 1) / (Math.pow(rr348, 348) - 1));
  const e = syncIdleNguState(joueur(133, a348, { courbe: 348 }), ctx, t0 + 1000);
  assert.equal(e.systems.scummvm.data.jeux.dott.courbe, 350, "repère 348 abandonné : recalé");
  assert.equal(e.systems.scummvm.data.jeux.dott.apCredite, F(133));
  assert.equal(e.currencies.ap, 1000 + F(133), "l'écart entre les deux courbes est appliqué à l'AP");
  assert.equal(syncIdleNguState(e, ctx, t0 + 2000).currencies.ap, e.currencies.ap, "idempotent");
}
/* lecture admin des sauvegardes : le résumé d'Énigmes (unités, AP crédité, repère, bonus, AP du joueur) sort de la cellule d'état, rien d'autre */
{
  const { resumeScummvmLigneV1 } = await import("../src/idle-local-sync-v1.js");
  const etat = { currencies: { ap: 4321 }, systems: { scummvm: { unlocked: true, data: { jeux: { dott: { unites: 200, apCredite: 3000, v: 3 } } } } } };
  const ligne = ["1", "Nom", JSON.stringify({ autre: 1 }), JSON.stringify({ profondeur: { etat } })];
  assert.deepEqual(resumeScummvmLigneV1(ligne), { jeux: { dott: { unites: 200, apCredite: 3000, v: 3 } }, ap: 4321 });
  assert.equal(resumeScummvmLigneV1(["1", "pas de jeu"]), null, "aucun état Énigmes : rien");
  assert.equal(resumeScummvmLigneV1(["{bad \"scummvm\""]), null, "cellule illisible : rien, pas d'erreur");
  const src = (await import("node:fs")).readFileSync("cloudflare/src/idle-local-sync-v1.js", "utf8");
  assert.ok(src.includes("scummvm: i < 12 ? resumeScummvmLigneV1(c) : null"), "le résumé est borné aux 12 sauvegardes les plus récentes");
}
console.log("idle-scummvm-courbe-recalee-v1 (lecture admin): OK");
