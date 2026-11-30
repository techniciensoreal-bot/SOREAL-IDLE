import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/*
 * Audit du 2026-11-30, lot D (traduction anglaise) : TRA-01 (franglais), TRA-02 (clés dangereuses), LAB-01/02, AVE-09, CHR-17, CMB-04, YGG-02.
 * Méthode : le vrai traducteur et le vrai dictionnaire dans un contexte vm (comme idle-traduction-anglais-v1).
 */
const R = "cloudflare/public/modules/";
const dico = JSON.parse(readFileSync(R + "traduction-anglais-dict-v1.json", "utf8"));
function charger() {
  const win = { localStorage: { getItem: () => "en" }, addEventListener() {} };
  const ctx = { window: win, document: { readyState: "complete", addEventListener() {}, body: null }, localStorage: win.localStorage, fetch: () => new Promise(() => {}), requestAnimationFrame() {}, MutationObserver: function () {}, NodeFilter: {}, console };
  win.window = win; Object.assign(win, ctx);
  vm.createContext(ctx);
  vm.runInContext(readFileSync(R + "traduction-anglais-v1.js", "utf8"), ctx);
  const T = ctx.window.__SOREAL_IDLE_TRADUCTION_ANGLAIS_V1__;
  T.charger(dico);
  return T;
}
const T = charger();
// Mots-outils français qui ne doivent plus rester dans une sortie anglaise (la liste de idle-audit-traduction-v1, sans les homographes anglais).
const FR = /(?<![\p{L}\p{N}'’-])(le|la|les|des|du|un|une|et|ou|avec|dans|sur|ton|ta|tes|ce|cette|ces|est|sont|tu|vous|qui|que|au|aux|par|chaque|ne|pas|sans|mais|donc|puis|aussi|comme|quand|si|déjà|encore|très|ici|où|nous|il|elle|ils|elles|leur|leurs|de)(?![\p{L}\p{N}'’-])|[àâçéèêëîïôùûœ]/giu;
function sansFrancais(texte, attendu) {
  const t = T.traduire(texte);
  const reste = (t.replace(/Sébastien|Aventure/g, "").match(FR) || []);
  assert.deepEqual(reste, [], "français résiduel : « " + texte + " » -> « " + t + " »");
  if (attendu) assert.equal(t, attendu, texte);
  return t;
}

// ---- (a) chaînes ajoutées : traduites, aucun mot français résiduel ----
const AJOUTS = [
  // LAB-01 / LAB-02 : page Labos et refus
  "Le rez-de-chaussée", "Le premier étage", "Le deuxième étage", "Les sous-sols", "Les caves profondes",
  "Mettre au travail", "Mettre au repos", "Ouvrir le labo", "Améliorer le labo", "Au maximum", "pas encore ouvert",
  "Il améliorera :", "Maintenant :", "S’il brassait au niveau 3 :", "x2 chance de drop", "Baisser le niveau actif", "Monter le niveau actif",
  "Sérum rétro-pixel", "Philtre de vigueur", "Fiole d’éclair", "Labo de Wandoos", "Labo des NGU d’énergie", "Labo des NGU de magie", "Labo de la barbe de magie",
  "niveau 3 sur 5", "12 d’or/s", "Tes labos consomment", "produits par seconde.", "Il te reste", "par seconde.", "Bonus de tous leurs niveaux :", "sur chaque effet.",
  "2 labos au travail sur 3 places.", "1 labo au travail sur 1 place.", "vitesse des NGU d’énergie", "gain de sang", "tes statistiques",
  "Pas assez d’or par seconde pour faire travailler ce labo à ce niveau.", "Toutes tes places de labo sont prises : mets un labo au repos d’abord.",
  "Choisis d’abord un niveau à faire travailler.", "Pas assez d’or pour ce labo.",
  "🎒 Ton sac est plein : fais de la place, puis recommence. L’objet reste où il est, rien n’est perdu.", "Cet objet est déjà à la garderie.",
  "Cette configuration est vide : enregistre d’abord ton équipement dedans.",
  // AVE-09
  "Détails de la pièce", "Fermer le détail", "Ouvrir le détail", "🎒 Un objet t’attend : ton sac est plein",
  // CHR-17
  "Aucun défi pour le moment.", "Personne n’a encore terminé ce défi.", "Le meilleur temps de chaque joueur pour terminer le défi, du plus court au plus long.", "Meilleur Nombre :",
  // CMB-04
  "⏳ Victoire en cours de confirmation : le combat démarre dans un instant.",
  // YGG-02
  "Informations",
  // TRA-01 : écran « Partie reprise », fichier de partie, mise à jour, connexion de l'application
  "Partie reprise sur un autre appareil", "Cette partie vient d’être ouverte ailleurs. Recharge la page pour la reprendre là où elle en est.",
  "Cette partie vient d’être ouverte ailleurs. Recharge l’application pour la reprendre là où elle en est.",
  "✅ Ta partie est sur le serveur. Tu peux ouvrir le jeu sur l’autre appareil.", "⚠️ L’envoi a échoué. Vérifie ta connexion et réessaie.",
  "✅ Partie chargée. Le jeu se recharge…", "✅ Partie chargée sur cet appareil (l’envoi au serveur se fera tout seul). Le jeu se recharge…",
  "⚠️ Cette partie n’a pas pu être chargée (", "). Ta partie actuelle n’a pas changé.", "remplacera ta partie actuelle",
  "de la mise à jour… Ne ferme pas le jeu.", "La mise à jour n’a pas pu être installée : réessaie dans un moment.",
  "Recherche de ta partie…", "Ta partie a été trouvée : restauration…", "Partie restaurée !", "Ta partie est reliée au compte",
  "Ton chaton t’attend dans la Garderie.",
  "Remplacer la partie de ce téléphone par celle du serveur ? La tienne reste en secours 30 jours.",
  "Remplacer la partie du serveur par celle de ce téléphone ? Celle du serveur reste en secours 30 jours.",
  "Touche l’écran pour te connecter avec ton compte Google.", "Impossible de joindre le serveur : vérifie ta connexion internet et touche l’écran pour réessayer."
];
for (const s of AJOUTS) sansFrancais(s);
assert.equal(T.traduire("Partie reprise sur un autre appareil"), "Game resumed on another device");
assert.equal(T.traduire("niveau 3 sur 5"), "level 3 of 5");
assert.equal(T.traduire("2 labos au travail sur 3 places."), "2 labs at work on 3 slots.");

// ---- (b) TRA-02 : les entrées dangereuses ne reviennent pas ----
assert.ok(!("gave" in dico), "« gave » → « stuffs » retiré du dictionnaire");
// Boss, Tu, Plus, Fin, Sort… ne servent plus au remplacement par morceaux : un texte déjà anglais ou contenant ces mots reste intact.
assert.equal(T.traduire("Fight Boss"), "Fight Boss");
assert.equal(T.traduire("Boss 12"), "Boss 12");
assert.equal(T.traduire("Tu as gagné"), "Tu as gagné", "plus de « You as gagné »");
assert.ok(!/\bBosses\b/.test(T.traduire("Boss 12 : Fight Boss")), "« Bosses » ne sort plus d'un nom de boss");
assert.ok(!/\bstuffs\b|\bOCD\b|\bWee pin\b|\bHamlet\b|\bBooms\b/.test(T.traduire("gave Toc Épé Cassque Botes et Plus Fin")), "clés dangereuses : aucune sortie absurde");
// Toujours exact : un nœud qui est exactement la clé garde sa traduction.
assert.equal(T.traduire("Plus"), "More");
// Idempotence : traduire une valeur anglaise du dictionnaire ne la change pas.
for (const en of ["Close", "Next level in 2 s", "Remove all", "Piece details", "Game resumed on another device", "Reload the page", "Fight Boss"]) {
  assert.equal(T.traduire(en), en, "idempotence : " + en);
}
// Mises à jour : plus de « mise à day ».
assert.ok(!/à day/.test(T.traduire("Une mise à jour est disponible")), "mise à day");

// ---- TRA-01 : jamais de mélange français / anglais ----
// Phrase d'au moins 4 mots, sans entrée exacte, dont la traduction par morceaux garderait 2 mots-outils français ou plus : laissée en français.
const inconnue = "Ton avatar est dans le coin de la pièce secrète";
assert.equal(T.traduire(inconnue), inconnue, "phrase inconnue : laissée en français propre");
// Les noms, nombres et gabarits à variables continuent à être traduits par morceaux.
assert.equal(T.traduire("Mickaël a réussi un Challenge en 8 min 30 s"), "Mickaël completed a Challenge in 8 min 30 s");
assert.equal(T.traduire("Niveau suivant dans 2 s"), "Next level in 2 s");
assert.ok(T.traduire("Tu as lancé le combat contre un Titan").includes("You started the fight against"));
assert.ok(readFileSync(R + "traduction-anglais-v1.js", "utf8").includes("nbMotsOutils_"), "garde anti-franglais présente");

// ---- (c) statique : aria-label / title / placeholder littéraux des modules cités sont dans le dictionnaire ----
const MODULES = ["labos-page-v1.js", "labos-savants-v1.js", "ui-chroniques-v1.js", "records-perso-v1.js", "sets-zoom-v1.js", "inventory-auto-v1.js", "aventure-vdom-v1.js", "yggdrasil-elfes-v1.js"];
const RE_ATTR = /(?:'(?:aria-label|title|placeholder)'\s*:\s*|\b(?:aria-label|title|placeholder)\s*=\s*\\?["'])((?:[^'"\\\n]|\\.)*)['"]/g;
let nb = 0;
for (const f of MODULES) {
  const src = readFileSync(R + f, "utf8");
  let m;
  while ((m = RE_ATTR.exec(src))) {
    const txt = m[1].replace(/\\'/g, "'").trim();
    if (!txt || !/[àâçéèêëîïôùûœ]|(?:^|\s)(?:le|la|les|des|du|de|un|une|ton|ta|tes|ce|cette)(?:\s|$)/i.test(txt)) continue; // seulement du français visible
    if (/[+$<>{}]/.test(txt)) continue; // gabarit à variables : traduit par morceaux
    nb++;
    sansFrancais(txt);
  }
}
assert.ok(nb >= 1, "le balayage statique a trouvé des libellés d'attributs français (" + nb + ")");
console.log("idle-audit-lot-d-v1: OK (" + AJOUTS.length + " chaînes, " + nb + " attributs)");
