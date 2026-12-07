/* Audit des défis (2026-12-07), côté écran : confirmations, annonces retenues, échec du 24 Hour, menu du troll, textes. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const code = readFileSync("cloudflare/public/modules/challenges-v1.js", "utf8");
const charger = (stock) => {
  const annonces = [];
  const window = {
    __sorealFadeNoticeV1__: (t, l) => annonces.push([t, l]),
    localStorage: { getItem: (k) => (k in stock ? stock[k] : null), setItem: (k, v) => { stock[k] = String(v); }, removeItem: (k) => { delete stock[k]; } }
  };
  const document = { body: null, createElement: () => ({ style: {} }), querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
  new Function("window", "document", code)(window, document);
  return { window, annonces, D: window.__SOREAL_IDLE_DEFIS_V1__ };
};
const etat = (challenge) => ({ systemes: { challenge, challengeDefinitions: [] } });
const fin = (seq) => ({ seq, completed: "basic", rewarded: false, completion: 1, tier: "normal" });

// Un défi terminé pendant l'absence est annoncé au retour ; une vieille fin n'est pas rejouée.
{
  const stock = {};
  let c = charger(stock);
  c.D.verifierFin(etat({ lastCompletion: fin(1) }));
  assert.equal(c.annonces.length, 0, "rien en mémoire : rien n'est rejoué");
  c = charger(stock);
  c.D.verifierFin(etat({ lastCompletion: fin(1) }));
  assert.equal(c.annonces.length, 0, "déjà vue");
  c = charger(stock);
  c.D.verifierFin(etat({ lastCompletion: fin(2) }));
  assert.equal(c.annonces.length, 1, "finie hors ligne : annoncée");
}
// Échec du 24 Hour : annoncé une seule fois.
{
  const c = charger({});
  c.D.verifierFin(etat({}));
  c.D.verifierFin(etat({ lastFailure: { id: "twentyFourHours", seq: 1 } }));
  c.D.verifierFin(etat({ lastFailure: { id: "twentyFourHours", seq: 1 } }));
  assert.equal(c.annonces.length, 1);
  assert.equal(c.annonces[0][0], "⏱️ Défi échoué");
}
// Lancement et abandon demandent confirmation ; l'abandon du Blind ne fait pas rire la borne tout de suite.
const actions = readFileSync("cloudflare/public/modules/defis-page-v1.js", "utf8");
assert.ok(actions.includes("api.confirmer('start',challengeId,partir)") && actions.includes("api.confirmer('stop','',partir)"));
assert.ok(actions.includes("active==='blind'))"));
assert.ok(!code.includes("window.confirm"), "fenêtre dans la page");
// Gros troll « menus » : consulté par la navigation elle-même.
assert.ok(readFileSync("cloudflare/public/modules/ui-navigation-v1.js", "utf8").includes("menu=troll(menu)"));
assert.ok(!code.includes("window.__menuIdleV28__=function"), "plus d'enveloppe sur le bouton seul");
// Textes.
const T = charger({}).D.textes;
assert.ok(T.DEFIS.twentyFourHours.recompenses.normal.some((r) => r.t.startsWith("+1 EXP de base")));
for (const palier of ["normal", "difficile", "extreme"]) {
  for (const r of T.DEFIS.twentyFourHours.recompenses[palier]) assert.ok(!/Titans/.test(r.t) || r.s, "le mot Titans reste une surprise");
}
assert.ok(!code.includes("n° de complétion"), "l'EXP et les AP annoncés sont déjà multipliés");
assert.equal(charger({}).D.traduire("DEFI_SANS_BOSS"), "Bats d’abord le premier boss avant de lancer un défi.");
console.log("idle-audit-defis-ecran-v1: OK");
process.exit(0); /* le module pose des minuteries */
