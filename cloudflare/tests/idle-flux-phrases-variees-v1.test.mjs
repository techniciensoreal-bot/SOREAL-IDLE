import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { instantaneJoueurV1, evenementsV1 } from "../src/idle-flux-v1.js";

/* « En direct » (Norman, 2026-12-22) : « diversifier les phrases, pour chaque menu, avec des informations intéressantes ». Plusieurs tournures par événement, en français et en anglais, toujours sans spoil. */
let langue = "fr";
const noeud = () => ({ style: {}, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector() { return noeud(); }, classList: { toggle() {} } });
const bac = { performance: { now: () => 0 }, window: {}, document: { addEventListener() {}, getElementById: () => null, querySelectorAll: () => [], createElement: noeud, head: noeud(), body: noeud() }, localStorage: { getItem: () => (langue === "en" ? "en" : null), setItem() {} }, requestAnimationFrame: () => 1, Date, Set };
vm.runInNewContext(readFileSync("cloudflare/public/modules/flux-v1.js", "utf8"), bac);
const { phrase } = bac.window.__SOREAL_IDLE_FLUX_V1__;

const menus = {};
for (const m of ["aventure", "titans", "challenges", "renaissance", "moneyPit", "sang", "wandoos", "ngu", "machine", "diggers", "tower", "avance", "yggdrasil", "augmentations", "beards", "hacks", "wishes", "cards", "cooking", "daycare", "macguffins", "entrainement", "quirks", "questing", "scummvm", "evil"]) menus[m] = true;
const expert = { zones: [{ id: 3 }], bossMax: 50, connus: { boss: { 12: "Gros Rat" }, titan: { t1: "GRB" }, succes: { a: "Premier sang" }, sets: { s: "Forêt" }, menus } };
const debutant = { zones: [], bossMax: 0, connus: { boss: {}, titan: {}, succes: {}, menus: {} } };

const cas = [["boss", { boss: 12 }], ["bossCombat", { boss: 12 }], ["titan", { id: "t1", n: 5 }], ["set", { id: "s", total: 4 }], ["succes", { id: "a", total: 64 }], ["defi", { completion: 2 }], ["defiLance", {}], ["rebirth", { n: 12, duree: 3600 }],
  ["farm", { zoneId: 3, zoneNom: "Égouts" }], ["connexion", {}], ["calendrier", { jour: 3, ap: 10 }], ["tour", { etage: 40 }], ["avance", { n: 90 }], ["quete", { majeure: true, qp: 100, n: 7 }], ["abobo", { medailles: 3, ap: 8000 }]];
for (const q of ["augmentations", "beards", "hacks", "wishes", "cartes", "repas", "garderie", "macguffins", "entrainement", "atouts", "manies"]) cas.push(["jalon", { quoi: q, n: 30 }]);

for (const [type, donnees] of cas) {
  for (const l of ["fr", "en"]) {
    langue = l;
    const textes = new Set();
    for (let id = 0; id < 12; id++) {
      const p = phrase({ id, type, nom: "Ana", donnees, moi: false }, expert);
      assert.ok(p && p.texte && !/\{|\}|undefined|NaN|null/.test(p.texte), type + " " + id + " : " + (p && p.texte));
      assert.ok(p.texte.includes("Ana"), type + " : le joueur est nommé : " + p.texte);
      assert.ok(!/(?:^|\s)(?:à|de) (?:le|un) /.test(p.texte), "accord : " + p.texte);
      if (l === "en") assert.ok(!/\s(?:le|la|une?|des|de|du|niveaux|avec|sur|dans)\s/.test(p.texte), "anglais sans français : " + p.texte);
      textes.add(p.texte);
    }
    assert.ok(textes.size >= 2, type + " " + (donnees.quoi || "") + " : plusieurs tournures (" + textes.size + ")");
  }
}
langue = "fr";

/* Anti-spoil : un lecteur qui n'a rien débloqué ne voit aucun nom. */
for (let id = 0; id < 12; id++) {
  for (const [type, donnees] of cas) {
    const p = phrase({ id, type, nom: "Ana", donnees, moi: false }, debutant);
    if (p) assert.ok(!/Gros Rat|GRB|Premier sang|Forêt|Abobo|boss n°/.test(p.texte), p.texte);
  }
  assert.equal(phrase({ id, type: "quete", nom: "Ana", donnees: {} }, debutant), null);
  assert.equal(phrase({ id, type: "abobo", nom: "Ana", donnees: {} }, { ...expert, connus: { ...expert.connus, menus: { ...menus, evil: false } } }), null, "Abobo reste caché avant Evil");
}

/* Côté serveur : quête rendue à la main, médaille d'Abobo, entraînement de base, atouts et manies. */
const etat = ({ quetes = 0, auto = false, med = 0, niveau = 0, atouts = 0, manies = 0 } = {}) => instantaneJoueurV1({ stats: {
  entrainementBase: { skills: { a: { level: niveau } } },
  metaNgu: { systems: { questing: { data: { stats: { majorCompleted: quetes }, lastReward: { major: true, qp: 100, auto } } }, scummvm: { data: { jeux: { abobo: { ordre: Array(med).fill("x"), apCredite: med * 10 } } } }, perks: { data: { levels: { 1: atouts } } }, quirks: { data: { levels: { 1: manies } } } } }
} });
const types = (a, b) => evenementsV1(etat(a), etat(b)).map((e) => e.type + (e.donnees.quoi ? ":" + e.donnees.quoi : ""));
assert.deepEqual(types({}, { quetes: 1 }), ["quete"]);
assert.deepEqual(types({}, { quetes: 1, auto: true }), [], "les quêtes enchaînées toutes seules ne sont pas annoncées");
assert.deepEqual(types({}, { med: 1 }), ["abobo"]);
assert.deepEqual(types({ niveau: 5 }, { niveau: 500 }), ["jalon:entrainement"]);
assert.deepEqual(types({}, { atouts: 1 }), ["jalon:atouts"]);
assert.deepEqual(types({}, { manies: 1 }), ["jalon:manies"]);
console.log("ok idle-flux-phrases-variees-v1");
