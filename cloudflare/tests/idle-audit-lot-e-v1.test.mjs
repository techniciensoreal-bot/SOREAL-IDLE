/* Lot E de l'audit du 2026-11-30 (Titans) : annonce retirée sur refus (TIT-02), Squelette gardien (TIT-04), palier lié au compte (TIT-06), texte du Prêtre sans solution (TIT-03). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const lire = (p) => readFileSync(p, "utf8");
const meta = lire("cloudflare/public/modules/meta-progression-v130.js");
const titans = lire("cloudflare/public/modules/titans-v1.js");
const ecran = lire("cloudflare/public/modules/titans-combat-ecran-v1.js");
// TIT-02 : l'écran « Un Titan approche » se retire sur un refus, une erreur ou une action jamais envoyée ; l'image n'est révélée qu'après acceptation
assert.ok(meta.includes("function titanAnnonceResoudreV1_(payload,reussi)"), "hook de résolution du lancement de titan");
assert.ok(meta.includes("function voyageDefiResoudreV1_(payload,reussi,reussiTitan){") && meta.includes("titanAnnonceResoudreV1_(payload,reussiTitan===undefined?reussi:reussiTitan)") && meta.includes("res.resultat.started),Boolean(res&&res.ok&&res.joueur))"), "résolu à l'envoi perdu, à la réponse (succès ou refus) et à l'erreur, par le même point que le voyage de défi");
assert.ok(ecran.includes("annulerAnnonce:function(){retirerAnnonce(true);}"), "l'écran expose annulerAnnonce");
assert.ok(!/function lancerCombatTitan_[\s\S]*?marquerVu\(id\);/.test(titans), "marquerVu n'est plus appelé avant l'acceptation");
// TIT-04 : Squelette gardien = croissance additive de 1 % par attaque, jamais de coup puissant
{
  global.window = {};
  new Function("window", "self", "globalThis", lire("cloudflare/public/modules/titans-comportements-v1.js") + ";")(global.window, global.window, global.window);
  const api = global.window.SorealTitanComportementsV1;
  assert.ok(api.possede("skeleton"), "le Squelette gardien a sa routine d'IA");
  const e = api.neuf("skeleton", 1);
  for (let i = 1; i <= 5; i++) {
    const r = api.attaqueTitan("skeleton", e, i * 3000, 0.99);
    assert.equal(r.type, "base", "aucune attaque puissante");
    assert.ok(Math.abs(r.multDegats - (1 + i / 100)) < 1e-12, "x (1 + n/100) à la n-ième attaque");
  }
}
// TIT-06 : difficulté choisie conservée (règle n°6)
assert.ok(titans.includes("soreal_idle_titan_palier_v1") && titans.includes("localStorage.setItem(CLE_PALIER"), "palier enregistré dans le stockage lié au compte");
// TIT-03 : le Prêtre ne donne plus la solution de sa chaîne secrète
assert.ok(!lire("cloudflare/src/idle-titans-combat-v1.js").includes("porté en arme est la clé"), "texte du Prêtre d'Exilé sans la solution");
console.log("idle-audit-lot-e-v1: OK");
