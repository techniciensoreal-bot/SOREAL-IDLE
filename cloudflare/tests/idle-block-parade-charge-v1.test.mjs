import assert from "node:assert/strict";
import { lireUiComplet, extraireFonction } from "./_ui-sources.mjs";

/*
 * Block, Parade et Charge comme le jeu (PlayerController::takeDamage, IL 674 ; AdvancedTrainingController::blockBonus, IL 48 ; build 1260) :
 * la Charge est lue et consommée au coup REÇU, jamais à l'appui ; au niveau 0, Block + Charge laisse passer 25 % du coup.
 */
const ui = lireUiComplet().replace(/\r\n/g, "\n");
const manuel = {};   /* extraireFonction rend le code sans le préfixe REG. */
const multiplicateur = new Function("idleNombre_", extraireFonction(ui, "multiplicateurChargeAdventureIdleV3_") + "\nreturn multiplicateurChargeAdventureIdleV3_;")((v) => Number(v) || 0);
const fonction = (nom) => new Function("idleAdventureManualStateV3", "multiplicateurChargeAdventureIdleV3_", extraireFonction(ui, nom) + "\nreturn " + nom + ";")(manuel, multiplicateur);
const etat = (o) => Object.assign(manuel, { blockUntil: 0, blockReduction: 0.5, parryArmed: false, charge: false }, o);

const bloc = fonction("blocageCoupAdventureIdleV1_");
let e = etat({ blockUntil: 3000 });
assert.equal(bloc({}, 1000, 100), 500, "Block niveau 0 : la moitié du coup");
e = etat({ blockUntil: 3000, charge: true });
assert.equal(bloc({}, 1000, 100), 250, "Block + Charge niveau 0 : 25 % subis");
assert.equal(e.charge, false, "Charge consommée par le coup reçu");
assert.equal(bloc({}, 1000, 200), 500, "le coup suivant sous le même Block ne profite plus de la Charge");
e = etat({ blockUntil: 3000, charge: true });
assert.equal(bloc({}, 1000, 3000), 1000, "Block terminé : coup entier");
assert.equal(e.charge, true, "hors blocage la Charge reste en place");
e = etat({ blockUntil: 3000, blockReduction: 0.999 });
assert.ok(Math.abs(bloc({}, 100000, 0) - 100) < 1e-6, "aucun plafond à 99 %");
e = etat({ blockUntil: 3000, charge: true });
assert.ok(Math.abs(bloc({ setRewards: { chargeMultiplier: 2.2 } }, 2200, 0) - 500) < 1e-9, "Charge x2,2 avec le set");

const usage = extraireFonction(ui, "utiliserCompetenceAdventureIdleV3_");
const lancementBlock = usage.slice(usage.indexOf("def.id==='block'"), usage.indexOf("def.id==='defensiveBuff'"));
assert.ok(!lancementBlock.includes(".charge"), "appui sur Block : la Charge n'est ni lue ni consommée");

const parade = fonction("paradeCoupAdventureIdleV1_");
e = etat({ parryArmed: true });
assert.deepEqual(parade({}, 1000), { degats: 500, riposte: 1 }, "Parade : la moitié du coup, riposte normale");
assert.equal(e.parryArmed, false);
e = etat({ parryArmed: true, charge: true });
assert.deepEqual(parade({}, 1000), { degats: 250, riposte: 2 }, "Parade + Charge : dégât / 4, riposte x2");
assert.equal(e.charge, false, "Charge consommée au coup paré");
e = etat({ charge: true });
assert.deepEqual(parade({}, 1000), { degats: 1000, riposte: 0 }, "sans parade armée : rien");
assert.equal(e.charge, true);
e = etat({ blockUntil: 3000, parryArmed: true, charge: true });
assert.deepEqual(parade({}, bloc({}, 1000, 0)), { degats: 125, riposte: 1 }, "Block puis Parade : la Charge ne sert qu'au Block (ordre de takeDamage)");

console.log("idle-block-parade-charge-v1 ok");
