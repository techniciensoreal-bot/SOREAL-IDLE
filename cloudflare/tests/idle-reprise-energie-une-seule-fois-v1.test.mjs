import assert from "node:assert/strict";
import "../src/idle-sqlite-runtime.js";
import { statsJoueurSorealIdle_ } from "../src/idle-runtime-collection.js";
import { repriseEnergieTrollBasicV1 } from "../src/idle-basic-training.js";

/*
 * Une reprise d'énergie (Troll) vide l'Entraînement de base UNE fois : le compteur déjà appliqué survit à la relecture des statistiques.
 * Avant : il était oublié à chaque lecture et l'énergie replacée par le joueur repartait à chaque synchro.
 */
const stats = { metaNgu: { challenge: { troll: { reprises: 1 } } }, entrainementBase: { skills: { attaque_passive: { allocation: 30 } } } };
repriseEnergieTrollBasicV1(stats);
assert.equal(stats.entrainementBase.skills.attaque_passive.allocation, 0);
const relu = statsJoueurSorealIdle_(JSON.stringify(stats));
assert.equal(relu.trollReprisesVues, 1);
relu.metaNgu = stats.metaNgu;
relu.entrainementBase = { skills: { attaque_passive: { allocation: 30 } } };
repriseEnergieTrollBasicV1(relu);
assert.equal(relu.entrainementBase.skills.attaque_passive.allocation, 30, "pas de seconde reprise");
console.log("idle-reprise-energie-une-seule-fois-v1: OK");
