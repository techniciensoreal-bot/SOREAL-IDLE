import assert from "node:assert/strict";
import { monde, ligne, tick, attendre } from "./helpers/monde-local.mjs";

/*
 * Norman (2026-12-03) : un collègue jouant sur PC puis sur téléphone a perdu sa progression. Le PC resté ouvert enregistrait en se fermant une copie datée de « maintenant » qui passait pour la plus récente et écrasait la partie
 * du téléphone. Désormais la copie dit de quelle partie du serveur elle descend : si un AUTRE appareil a écrit depuis, elle ne gagne plus à la date ; s'il lui reste des actions jamais envoyées, le joueur choisit.
 */
const CLE = "etat:2:n@x";
const copie = (n, extra) => Object.assign({ cells: ligne(n, 9000), flux: [], gains: [], at: 9000 }, extra);
const serveur = (n) => ligne(n, 5000);
const AILLEURS = { progressionAt: 4000, progressionAppareil: "telephone" };

/* Faux écran : on garde les éléments créés pour cliquer le bon bouton. */
function ecran(w) {
  const boutons = [];
  let ouvert = 0;
  w.document.createElement = () => {
    const e = { style: {}, enfants: [], attributs: {}, setAttribute(k, v) { this.attributs[k] = v; }, appendChild(c) { this.enfants.push(c); return c; }, addEventListener(_t, f) { this.clic = f; boutons.push(this); }, remove() {} };
    return e;
  };
  w.document.body.appendChild = (e) => { if (e.id === "sorealIdleChoixSauvegardeV1") ouvert += 1; return e; };
  return { boutons, ouvert: () => ouvert, cliquer: (qui) => boutons.find((b) => b.attributs["data-choix"] === qui).clic() };
}
async function demarrer(options, exportEnPlus) {
  const w = monde(options);
  Object.assign(w.exp, exportEnPlus);
  const e = ecran(w);
  const appel = w.ML.appeler("obtenirEtatSorealIdle", [], undefined, "fr", "jeton");
  await attendre(120);
  return { w, e, appel };
}

/* 1. PC resté ouvert, rien d'inédit : le téléphone a joué depuis, sa partie est gardée, sans question. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(30), idb: copie(9, { base: 1000, appareil: "pc", actions: false }) }, AILLEURS);
  await appel;
  assert.equal(e.ouvert(), 0, "aucune question");
  assert.equal(w.etat.n, 30, "la partie du serveur (téléphone) est chargée, la vieille copie datée de maintenant ne l'écrase plus");
  assert.equal(w.store.get(CLE + ":ecartee")?.cells[10], 9, "la copie est mise de côté, pas détruite");
}
/* 2. Les deux ont joué : le joueur choisit ; rien ne démarre avant. « Serveur » : la partie de l'appareil part en sauvegarde seule. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(30), idb: copie(9, { base: 1000, appareil: "pc", actions: true }) }, AILLEURS);
  assert.equal(e.ouvert(), 1, "les deux parties sont proposées");
  assert.equal(w.worker, undefined, "le jeu attend le choix");
  e.cliquer("serveur");
  await appel; await tick();
  assert.equal(w.etat.n, 30);
  assert.equal(w.pushes[0]?.sauvegardeSeule, true, "l'autre partie est gardée sur le serveur");
  assert.equal(w.pushes[0]?.cells[10], 9);
  assert.equal(w.store.get(CLE + ":ecartee")?.cells[10], 9);
}
/* 3. « Cet appareil » : sa partie remplace celle du serveur, avec le drapeau de choix. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(30), idb: copie(9, { base: 1000, appareil: "pc", actions: true }) }, AILLEURS);
  e.cliquer("appareil");
  await appel; await tick();
  assert.equal(w.etat.n, 9);
  assert.equal(w.pushes.at(-1)?.choixAppareil, true, "le serveur sait que le joueur a choisi");
}
/* 4. Personne d'autre n'a écrit (page fermée avant l'envoi) : la copie est reprise sans question, comme avant. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(9), idb: copie(12, { base: 1000, appareil: "pc", actions: true }) }, { progressionAt: 1000, progressionAppareil: "pc-avant" });
  await appel;
  assert.equal(e.ouvert(), 0);
  assert.equal(w.etat.n, 12);
}
/* 5. Réponse d'envoi perdue (le serveur a bien écrit la partie de CET onglet) : pas de question. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(9), idb: copie(12, { base: 1000, appareil: "pc", actions: true }) }, { progressionAt: 3000, progressionAppareil: "pc" });
  await appel;
  assert.equal(e.ouvert(), 0);
  assert.equal(w.etat.n, 12);
}
/* 6. Après une restauration par l'administrateur, la copie ne la défait pas. */
{
  const { w, e, appel } = await demarrer({ ligneServeur: serveur(30), idb: copie(9, { base: 1000, appareil: "pc", actions: true }) }, { progressionAt: 4000, progressionAppareil: "__restauration__" });
  await appel;
  assert.equal(e.ouvert(), 0);
  assert.equal(w.etat.n, 30);
}
/* 7. La copie écrite sur l'appareil dit d'où elle vient, et si des actions restent à envoyer. */
{
  const { w, appel } = await demarrer({ ligneServeur: serveur(3) }, AILLEURS);
  await appel;
  w.push = async () => ({ ok: false });
  await w.action(); await w.ML.envoyerMaintenant();
  w.evenement("pagehide"); await tick();
  const rec = w.store.get(CLE);
  assert.equal(rec.base, 4000);
  assert.equal(rec.actions, true);
  assert.ok(rec.appareil);
}
console.log("idle-sauvegarde-choix-appareil-v1: OK");
