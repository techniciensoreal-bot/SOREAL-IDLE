/* Blind Challenge : masque progressif comme dans le jeu (build 1260), rien n'est réécrit dans la page. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const code = readFileSync("cloudflare/public/modules/blind-v1.js", "utf8");
const classes = new Set();
let feuille = null;
const document = {
  documentElement: { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } },
  getElementById: () => feuille,
  createElement: () => ({}),
  head: { appendChild: (e) => { feuille = e; } }
};
const window = {};
new Function("window", "document", code)(window, document);
const B = window.__SOREAL_IDLE_BLIND_V1__;
const etat = (active, blind) => ({ systemes: { challenge: { active, completions: { blind } } } });

B.appliquer(etat("", 5));
assert.equal(classes.size, 0, "hors défi : rien n'est caché");
B.appliquer(etat("blind", 0));
assert.deepEqual([...classes].sort(), ["sib", "sib0"], "première tentative : seulement les textes");
B.appliquer(etat("blind", 3));
assert.deepEqual([...classes].sort(), ["sib", "sib0", "sib1", "sib2", "sib3"], "les seuils se cumulent");
assert.ok(B.actif() && B.niveau() === 3);
B.appliquer(etat("blind", 25));
assert.equal(B.niveau(), 10);
assert.ok(classes.has("sib8"));
B.appliquer(etat("", 10));
assert.equal(classes.size, 0, "défi fini : tout revient");

const css = readFileSync("cloudflare/public/soreal-idle-defis-v1.css", "utf8");
assert.ok(css.includes("visibility:hidden") && !css.includes("!important"), "cachés sans saut de mise en page");
assert.ok(css.includes("html.sib.sib1 #sorealIdleHudPvBarV2"), "barre de PV du joueur à une réussite");
assert.ok(css.includes("html.sib.sib6 .bm-sang"), "Blood Magic à six");
const regles = css.split("\n").filter((l) => l.startsWith("html.sib")).join(" ");
assert.ok(!/BossPvBar|BossHealthBar|BossNomV61 canvas/i.test(regles), "la barre de vie du boss reste visible");
assert.ok(!/adventure|aventure|inventaire|dfi-/i.test(regles), "Aventure, Inventaire et la page des Défis restent lisibles");
assert.ok(readFileSync("cloudflare/public/index.html", "utf8").includes("/soreal-idle-defis-v1.css?v="), "feuille chargée");

B.appliquer(etat("blind", 1));
const S = { nom: "Boss", nomJ: "Joueur", pv: { cur: "5", max: "9", regen: "+1", pct: 0.5 }, bar: { v: 0.3 } };
B.borne(S);
assert.deepEqual([S.nom, S.nomJ, S.pv.cur, S.pv.max, S.pv.pct, S.bar.cache], ["", "", "", "", 0.5, true], "la borne : plus de noms ni de chiffres, la barre du boss reste");
B.appliquer(etat("", 1));

const defis = readFileSync("cloudflare/public/modules/challenges-v1.js", "utf8");
assert.ok(defis.includes("masque.appliquer(j)") && !defis.includes("masquerTexte") && !defis.includes("MutationObserver"), "plus de réécriture des nombres");
const index = readFileSync("cloudflare/public/index.html", "utf8");
assert.ok(index.indexOf("modules/blind-v1.js") > 0 && index.indexOf("modules/blind-v1.js") < index.indexOf("modules/challenges-v1.js"));
assert.ok(readFileSync("cloudflare/public/modules/borne-led-v1.js", "utf8").includes("aveugle.borne(S)"), "la borne d'arcade suit le masque");
console.log("idle-blind-masque-v1: OK");
