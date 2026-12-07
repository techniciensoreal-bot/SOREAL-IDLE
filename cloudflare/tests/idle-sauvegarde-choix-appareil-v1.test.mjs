import assert from "node:assert/strict";
import { monde, ligne, tick, attendre } from "./helpers/monde-local.mjs";

/*
 * Norman (2026-12-07) : « J'ai constamment cette fenêtre quand je me reconnecte. Mais il est très simple de faire un choix. » Plus aucune question : la partie qui a le plus de renaissances gagne ; à égalité, le plus de boss vaincus ; à égalité,
 * le plus de temps de jeu. La partie non retenue n'est jamais détruite ; une restauration de l'administrateur n'est pas défaite.
 */
const CLE = "etat:2:n@x";
/* ligne(n) marque la partie (colonne 11) ; renaissances = colonne 25, boss = colonne 15, temps = records.playSeconds. */
function partie(n, instant, ren, boss, temps) {
  const l = ligne(n, instant);
  l[24] = ren; l[14] = boss; l[37] = JSON.stringify({ metaNgu: { records: { playSeconds: temps } } });
  return l;
}
const copie = (chiffres, extra) => Object.assign({ cells: partie(9, 9000, ...chiffres), flux: [], gains: [], at: 9000, base: 1000, appareil: "pc", actions: true }, extra);
const serveur = (chiffres) => partie(30, 5000, ...chiffres);
const AILLEURS = { progressionAt: 4000, progressionAppareil: "telephone" };

async function demarrer(options, exportEnPlus) {
  const w = monde(options);
  Object.assign(w.exp, exportEnPlus);
  let fenetres = 0;
  w.document.body.appendChild = (e) => { if (e && e.id === "sorealIdleChoixSauvegardeV1") fenetres += 1; return e; };
  await w.ML.appeler("obtenirEtatSorealIdle", [], undefined, "fr", "jeton");
  await tick();
  assert.equal(fenetres, 0, "aucune fenêtre de choix");
  return w;
}

/* 1 à 3 : dans chaque sens, chacun des trois critères décide, dans cet ordre. */
for (const [nom, mien, sien] of [
  ["renaissances", [446, 10, 100], [445, 149, 999999]],
  ["boss vaincus à renaissances égales", [445, 145, 100], [445, 140, 999999]],
  ["temps de jeu à renaissances et boss égaux", [445, 145, 6000000], [445, 145, 5000000]]
]) {
  const w = await demarrer({ ligneServeur: serveur(sien), idb: copie(mien) }, AILLEURS);
  assert.equal(w.etat.n, 9, nom + " : la partie de l'appareil, plus avancée, est chargée");
  assert.equal(w.pushes.at(-1)?.choixAppareil, true, nom + " : elle remplace celle du serveur");
  const w2 = await demarrer({ ligneServeur: serveur(mien), idb: copie(sien) }, AILLEURS);
  assert.equal(w2.etat.n, 30, nom + " : la partie du serveur, plus avancée, est chargée");
  assert.equal(w2.pushes[0]?.sauvegardeSeule, true, nom + " : l'autre est gardée sur le serveur");
  assert.equal(w2.store.get(CLE + ":ecartee")?.cells[10], 9, nom + " : et sur l'appareil");
}
/* 4. Le temps hors ligne ajouté par l'export ne fait pas gagner le serveur : la comparaison porte sur sa ligne d'avant. */
{
  const w = await demarrer({ ligneServeur: serveur([445, 145, 9000]), idb: copie([445, 145, 5000]) }, { progressionAt: 1000, progressionAppareil: "pc", progressionAvant: [445, 145, 4000] });
  assert.equal(w.etat.n, 9, "les dernières actions de l'appareil ne sont pas perdues");
}
/* 5. Copie sans actions mais plus avancée : reprise aussi (jamais une partie plus ancienne). */
{
  const w = await demarrer({ ligneServeur: serveur([445, 140, 100]), idb: copie([445, 145, 100], { actions: false }) }, AILLEURS);
  assert.equal(w.etat.n, 9);
}
/* 6. Après une restauration par l'administrateur, la copie ne la défait pas. */
{
  const w = await demarrer({ ligneServeur: serveur([400, 1, 1]), idb: copie([445, 145, 100]) }, { progressionAt: 4000, progressionAppareil: "__restauration__" });
  assert.equal(w.etat.n, 30);
}
/* 7. La copie écrite sur l'appareil dit d'où elle vient, et si des actions restent à envoyer. */
{
  const w = monde({ ligneServeur: ligne(3, 5000) });
  Object.assign(w.exp, AILLEURS);
  await w.ML.appeler("obtenirEtatSorealIdle", [], undefined, "fr", "jeton");
  await attendre(120);
  w.push = async () => ({ ok: false });
  await w.action(); await w.ML.envoyerMaintenant();
  w.evenement("pagehide"); await tick();
  const rec = w.store.get(CLE);
  assert.equal(rec.base, 4000);
  assert.equal(rec.actions, true);
  assert.ok(rec.appareil);
}
console.log("idle-sauvegarde-choix-appareil-v1: OK");
