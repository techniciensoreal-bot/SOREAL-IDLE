import assert from "node:assert/strict";
import { normalizeIdleAdventureStateV47, applyIdleAdventureActionV47, idleAdventureSnapshotV47 } from "../src/idle-adventure-v47.js";
import { IDLE_TITAN_COMBAT_V1, idleTitanCombatV1 } from "../src/idle-titans-combat-v1.js";

/*
 * Combat de titan dans la scène d'Aventure (Norman, 2026-10-02) : le titan apparaît avec ses stats du wiki (encadré « Infobox Titan »), se combat
 * comme un ennemi de zone, puis la victoire (resolveZoneFight) donne les récompenses du titan et relance son délai ; la défaite renvoie en Safe Zone
 * sans toucher au délai.
 */
/* Norman (2026-10-13) : le combat exige les stats Manuel du wiki (PUISSANCE_INSUFFISANTE sinon) : le contexte de test est donc très fort ; le refus est vérifié plus bas. */
const ctx = { bosses: 100, stats: { power: 1e20, toughness: 1e20, hp: 500 } };
const agir = (s, p, t = 10_000, c = ctx) => applyIdleAdventureActionV47(s, p, c, t);

// 1. Données : les 14 titans (+ le Prêtre d'Exilé et SKELETON GUARDIAN, 2026-11-16), valeurs de l'encadré wiki.
assert.equal(Object.keys(IDLE_TITAN_COMBAT_V1).length, 18);   /* + THE CONSIGLIERE (chaîne de la Marraine) + GREASY NERD'S MOM (chaîne du Greasy Nerd), 2026-11-20 */
assert.deepEqual(idleTitanCombatV1("t1"), { hp: 300000, power: 666, toughness: 666, regen: 66, attackRate: 2 });
assert.equal(idleTitanCombatV1("t6", "brutal").hp, 5e13);
assert.equal(idleTitanCombatV1("t5", "", 4).hp, 1e9);
assert.equal(idleTitanCombatV1("nerd", "hard").attackRate, 1.9);

// 2. Départ du combat : le titan est l'ennemi, en Safe Zone, sans seuil de puissance (on peut perdre).
let r = agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1", restHp: 120 });
let s = r.state;
assert.equal(r.result.titanStarted, "t1");
assert.ok(s.fight.active && s.fight.titanId === "t1" && s.fight.boss === true && s.fight.mobType === "titan");
assert.equal(s.fight.monsterHpMax, 300000);
assert.equal(s.fight.mobPower, 666);
assert.equal(s.fight.mobToughness, 666);
assert.equal(s.fight.mobHpRegen, 66);
assert.equal(s.fight.mobAttackRate, 2);
assert.equal(s.fight.playerHp, 120, "PV de repos repris");
assert.equal(s.fight.zone, s.selectedZone, "zone cohérente avec resolveZoneFight");
assert.equal(s.fight.mobName, "Gordon Ramsay Bolton");

// 2 bis. Norman (2026-11-24) : un titan débloqué s'affronte MÊME sans les stats conseillées (plus de PUISSANCE_INSUFFISANTE pour le combat).
assert.ok(agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1" }, 10_000, { bosses: 100, stats: { power: 1299, toughness: 5000, hp: 500 } }).state.fight.active, "Puissance sous le seuil conseillé : combat possible");
assert.ok(agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1" }, 10_000, { bosses: 100, stats: { power: 5000, toughness: 1299, hp: 500 } }).state.fight.active, "Endurance sous le seuil conseillé : combat possible");
assert.ok(agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1" }, 10_000, { bosses: 100, stats: { power: 1, toughness: 1, hp: 50 } }).state.fight.active, "stats minuscules : combat possible");
assert.ok(agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1" }, 10_000, { bosses: 100, stats: { power: 1300, toughness: 1300, hp: 500 } }).state.fight.active, "stats Manuel exactement atteintes : combat possible");

// 3. Verrous inchangés : titan non débloqué, difficulté absente.
assert.throws(() => agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1" }, 10_000, { bosses: 10, stats: ctx.stats }), /TITAN_VERROUILLE/);
assert.throws(() => agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t7" }, 10_000, { bosses: 300, difficulty: "normal", stats: ctx.stats }), /DIFFICULTE_EVIL_REQUISE/);

// 4. Défaite : Safe Zone, délai intact, combat terminé.
const avantKills = s.titans.t1 ? s.titans.t1.kills || 0 : 0;
const identite = { titanId: s.fight.titanId, titanStartedAt: s.fight.titanStartedAt };
// Un combat de zone ordinaire qui se termine pendant que le titan démarre (client en retard) ne doit ni le gagner ni l'interrompre.
assert.throws(() => agir(s, { action: "loseZoneFight" }, 11_000), /COMBAT_TITAN_AUTRE/);
assert.throws(() => agir(s, { action: "loseZoneFight", titanId: "t2", titanStartedAt: s.fight.titanStartedAt }, 11_000), /COMBAT_TITAN_AUTRE/);
assert.equal(s.fight.active, true, "le combat du titan continue");
let perdu = agir(s, Object.assign({ action: "loseZoneFight" }, identite), 11_000);
assert.equal(perdu.state.fight.active, false);
assert.equal(perdu.state.selectedZone, "safe");
assert.equal((perdu.state.titans.t1 || { kills: 0 }).kills || 0, avantKills, "pas de victoire comptée");
assert.ok(!perdu.state.titans.t1 || !perdu.state.titans.t1.nextAt, "pas de délai relancé");

// 5. Victoire : trop court = refusé (anti-triche minimale), puis récompenses et délai.
assert.throws(() => agir(s, Object.assign({ action: "resolveZoneFight" }, identite), 10_500), /COMBAT_TITAN_TROP_COURT/);
/* Le bug du titan tué sans combat (2026-10-04) : une résolution sans identité de titan, ou avec celle d'un autre combat, est refusée, même longtemps après le départ. */
assert.throws(() => agir(s, { action: "resolveZoneFight" }, 40_000), /COMBAT_TITAN_AUTRE/, "victoire d'un combat de zone : jamais comptée contre le titan");
assert.throws(() => agir(s, { action: "resolveZoneFight", titanId: "t1", titanStartedAt: 123 }, 40_000), /COMBAT_TITAN_AUTRE/, "autre heure de départ : refusé");
assert.throws(() => agir(s, { action: "resolveZoneFight", titanId: "t2", titanStartedAt: s.fight.titanStartedAt }, 40_000), /COMBAT_TITAN_AUTRE/, "autre titan : refusé");
assert.equal(s.fight.active, true);
assert.equal((s.titans.t1 || { kills: 0 }).kills || 0, 0, "aucun titan tué par ces résolutions");
let gagne = agir(s, Object.assign({ action: "resolveZoneFight" }, identite), 40_000);
assert.equal(gagne.result.id, "t1");
assert.equal(gagne.result.kills, 1);
assert.equal(gagne.state.fight.active, false);
assert.equal(gagne.state.titans.t1.kills, 1);
assert.ok(gagne.state.titans.t1.nextAt >= 40_000 + 60 * 60 * 1000, "délai de 60 minutes relancé");
assert.ok(gagne.result.experience > 0 || gagne.result.drops.length > 0, "récompenses du titan");

// 6. Pendant le délai de réapparition : refus.
assert.throws(() => agir(gagne.state, { action: "startTitanFight", titan: "t1" }, 41_000), /TITAN_EN_REAPPARITION/);

// 7. Titan à difficultés : stats du palier choisi.
const sBete = normalizeIdleAdventureStateV47({}); sBete.unlockFlags.titan6Unlocked = true; /* la Bête n'existe qu'une fois le secret trouvé (titan6Unlocked, 2026-11-16) */
let b = agir(sBete, { action: "startTitanFight", titan: "t6", difficulty: "hard" }, 10_000, { bosses: 200, stats: ctx.stats });
assert.equal(b.state.fight.monsterHpMax, 5e12);
assert.equal(b.state.fight.mobAttackRate, 1.9);
assert.equal(b.state.fight.titanTier, "hard");

// 8. Snapshot : stats et capacités seulement pour les titans débloqués (anti-spoil).
const vue = idleAdventureSnapshotV47(normalizeIdleAdventureStateV47({}), 65);   /* boss 65 : GRB (58) ouvert, le titan 2 (66) pas encore */
const t1 = vue.titans.find((t) => t.id === "t1");
const t2 = vue.titans.find((t) => t.id === "t2");
assert.ok(t1.combat && t1.combat[""].hp === 300000 && t1.capacites.length >= 3 && t1.nomComplet === "Gordon Ramsay Bolton", "titan débloqué : stats + capacités");
assert.ok(t2.combat === undefined && t2.capacites === undefined && t2.nomComplet === undefined, "titan encore verrouillé : rien de plus que l'existant");
console.log("idle-titan-combat-fight-v1: OK");

// Choisir une zone pendant un combat de titan l'arrête, Zone sûre comprise (Norman, 2026-10-12 : « j'ai choisi Zone sûre et le combat contre le titan continuait »), sans toucher au délai du titan.
{
  const depart = agir(normalizeIdleAdventureStateV47({}), { action: "startTitanFight", titan: "t1", restHp: 120 }).state;
  assert.equal(depart.fight.active, true);
  const surZoneSure = agir(depart, { action: "selectZone", zone: "safe" }, 12_000).state;
  assert.equal(surZoneSure.fight.active, false, "Zone sûre : le combat du titan s'arrête");
  assert.equal(surZoneSure.selectedZone, "safe");
  assert.ok(!surZoneSure.titans.t1 || !surZoneSure.titans.t1.nextAt, "délai du titan intact");
  assert.equal((surZoneSure.titans.t1 || { kills: 0 }).kills || 0, 0, "aucune victoire comptée");
  const autreZone = agir(depart, { action: "selectZone", zone: "forest" }, 12_000).state;
  assert.equal(autreZone.fight.active, false, "une autre zone arrête aussi le combat");
  // un combat de zone ordinaire en Zone sûre n'existe pas : choisir la zone où l'on est ne change rien
  const sansTitan = agir(normalizeIdleAdventureStateV47({}), { action: "selectZone", zone: "safe" }, 12_000).state;
  assert.equal(sansTitan.fight.active, false);
}
console.log("idle-titan-combat-fight-v1: sélection de zone OK");
