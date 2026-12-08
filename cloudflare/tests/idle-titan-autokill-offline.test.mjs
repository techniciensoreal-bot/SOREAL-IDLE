import assert from "node:assert/strict";
import {
  applyIdleNguAction,
  advanceIdleNguState,
  normalizeIdleNguState
} from "../src/idle-ngu-progression.js";
import { advanceTitanAutoKillV1 } from "../src/idle-adventure-v47.js";

/*
 * Norman (2026-09-26/27), en réponse à docs/HORS-LIGNE.md : « traite le point 1 » -- Auto-Kill des Titans, en
 * ligne ET hors ligne, wiki NGU page "Titans" : « Once you have the minimum required strength to auto-kill them,
 * you can turn on "Automatically Kill Titans" in the settings. This will enable to automatically fight them
 * while online and offline as soon as the cooldown period is over ». Seuils AutoKillP/AutoKillT/AutoKillKills :
 * voir les commentaires de chaque titan dans idle-adventure-v47.js (source = section "Recommended stats" de sa
 * page wiki, ligne "AutoKill").
 */

// --- réglage par défaut fermé (aucun état existant ne se met à auto-tuer sans opt-in explicite) ---
{
  const state = normalizeIdleNguState(null, {}, 1000);
  assert.equal(state.adventure.autoKillTitansEnabled, false, "fermé par défaut, comme tout nouveau réglage");
}

// --- activer/désactiver le réglage ---
{
  const on = applyIdleNguAction(null, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: true } }, {}, 1000).state;
  assert.equal(on.adventure.autoKillTitansEnabled, true);
  const off = applyIdleNguAction(on, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: false } }, {}, 1000).state;
  assert.equal(off.adventure.autoKillTitansEnabled, false);
}

const TITAN_ITEM_IDS = ["aNumber", "giantSeed", "scrapPaper", "uugHair", "wanderersCane", "heroicSigil", "stillBeatingHeart", "incriminatingEvidence", "severedUnicornHead"];

// --- GRB (t1), hors ligne : kills réguliers au rythme du cooldown, EXP/AP/or crédités, AUCUN objet de titan ---
{
  const ctx = { bosses: 300, adventurePower: 5000, adventureToughness: 5000, difficulty: "extreme" };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  state = applyIdleNguAction(state, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: true } }, ctx, 1000).state;
  const dix_jours = 10 * 24 * 3600;
  state = advanceIdleNguState(state, dix_jours, ctx, 1000 + dix_jours * 1000);
  const t1 = state.adventure.titans.t1;
  assert.ok(t1 && t1.kills > 0, "GRB doit avoir été auto-tué au moins une fois sur 10 jours (cooldown 1h)");
  // ~240 cycles possibles en 10 jours (cooldown plancher 1h) : large marge de tolérance, aucune valeur inventée exigée au kill près.
  assert.ok(t1.kills >= 200 && t1.kills <= 241, "environ un kill par heure (cooldown plancher), pas un rattrapage instantané ni bloqué : " + t1.kills);
  assert.ok(state.adventure.permanent.experience > 0 && state.adventure.permanent.ap > 0, "EXP/AP crédités comme un vrai kill");
  assert.equal(state.adventure.permanent.gold, 0, "aucun Or hors ligne (Character::adventureOfflineProgress, audit hors ligne 2026-11-16)");
  assert.ok(!state.adventure.inventory.some((it) => TITAN_ITEM_IDS.includes(it.definitionId)), "aucun objet de titan (wiki : « no items drop while you are offline »)");
  assert.equal(Object.keys(state.adventure.unlockItems || {}).length, 0, "aucun déblocage d'objet garanti (1er kill) accordé par Auto-Kill");
}

// --- réglage désactivé : EN LIGNE aucun auto-kill ; HORS LIGNE le jeu ne lit aucune case (audit hors ligne 2026-11-16) : les seuils suffisent ---
{
  const ctx = { bosses: 300, adventurePower: 5000, adventureToughness: 5000 };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  const enLigne = advanceIdleNguState(structuredClone(state), 60, ctx, 1000 + 60 * 1000);
  assert.ok(!enLigne.adventure.titans.t1 || enLigne.adventure.titans.t1.kills === 0, "réglage fermé, en ligne : aucun Auto-Kill");
  const dix_jours = 10 * 24 * 3600;
  state = advanceIdleNguState(state, dix_jours, ctx, 1000 + dix_jours * 1000);
  assert.ok(state.adventure.titans.t1 && state.adventure.titans.t1.kills >= 200, "hors ligne : aucune case lue, GRB est tué dès que les seuils sont atteints");
}

// --- Health Regen (lu dans le jeu) : Walderp exige 150 000 de régénération en plus de la puissance et de la défense ---
{
  const ctx = { bosses: 300, adventurePower: 5e9, adventureToughness: 5e9 };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  state.adventure.unlockFlags.walderpFinalDefeated = true;
  state.adventure.titans.t5 = { kills: 7, nextAt: 2000, rebirthKills: 7 };
  const dix = 10 * 24 * 3600;
  const ok = advanceIdleNguState(structuredClone(state), dix, ctx, 1000 + dix * 1000);
  assert.ok(ok.adventure.titans.t5.kills > 7, "régénération suffisante : Walderp est auto-tué");
  /* appel direct : mêmes seuils de puissance et de défense, régénération trop basse -> aucun kill ; assez haute -> kill */
  const base = () => structuredClone(state).adventure;
  const stats = (regen) => ({ power: 5e9, toughness: 5e9, regen });
  const bas = base(); advanceTitanAutoKillV1(bas, { bosses: 300, difficulty: "extreme", enLigne: false, stats: stats(149999), wishLevels: {} }, dix, 1000 + dix * 1000);
  assert.equal(bas.titans.t5.kills, 7, "regen 149 999 < 150 000 : Walderp n'est pas auto-tué");
  const haut = base(); advanceTitanAutoKillV1(haut, { bosses: 300, difficulty: "extreme", enLigne: false, stats: stats(150000), wishLevels: {} }, dix, 1000 + dix * 1000);
  assert.ok(haut.titans.t5.kills > 7, "regen 150 000 : Walderp est auto-tué");
}

// --- Walderp (t5) : la forme finale n'est Auto-Kill qu'après une victoire manuelle (wiki : forms 1-4 "cannot autokill") ---
{
  const ctx = { bosses: 300, adventurePower: 5e9, adventureToughness: 5e9 };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  state = applyIdleNguAction(state, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: true } }, ctx, 1000).state;
  // jamais vaincu manuellement -> aucun Auto-Kill malgré des stats énormes
  const dix_jours = 10 * 24 * 3600;
  const sansFlag = advanceIdleNguState(structuredClone(state), dix_jours, ctx, 1000 + dix_jours * 1000);
  assert.ok(!sansFlag.adventure.titans.t5 || sansFlag.adventure.titans.t5.kills === 0, "Walderp jamais vaincu manuellement : pas d'Auto-Kill");
  // wiki Walderp : « 3 kills on Walderp's final form » -> 4 formes + 3 = 7 victoires ; avec 1 ou 2 kills sur la forme finale, toujours rien
  state.adventure.unlockFlags.walderpFinalDefeated = true;
  for (const kills of [5, 6]) {
    const tropTot = structuredClone(state);
    tropTot.adventure.titans.t5 = { kills, nextAt: 2000, rebirthKills: kills };
    const apres = advanceIdleNguState(tropTot, dix_jours, ctx, 1000 + dix_jours * 1000);
    assert.equal(apres.adventure.titans.t5.kills, kills, "Walderp : pas d'Auto-Kill avant 3 kills sur la forme finale (" + (kills - 4) + ")");
  }
  state.adventure.titans.t5 = { kills: 7, nextAt: 2000, rebirthKills: 7 };
  state = advanceIdleNguState(state, dix_jours, ctx, 1000 + dix_jours * 1000);
  assert.ok(state.adventure.titans.t5.kills > 7, "Walderp Auto-Kill actif après 3 kills sur la forme finale");
}

// --- IT HUNGERS : alternative "5 kills à cette difficulté" (wiki), même avec des stats bien en dessous du seuil AutoKill ---
{
  const ctx = { bosses: 300, adventurePower: 1, adventureToughness: 1, difficulty: "extreme" };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  state = applyIdleNguAction(state, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: true } }, ctx, 1000).state;
  /* Hors ligne le jeu ne regarde que la première version (autokillTitan10V1Achieved, IL 216 : 5 kills V1 ou les stats V1). */
  state.adventure.titans.hungers = { kills: 5, nextAt: 2000, rebirthKills: 5, difficultyKills: { easy: 5 } };
  const avecKills = advanceIdleNguState(structuredClone(state), 10 * 24 * 3600, ctx, 1000 + 10 * 24 * 3600 * 1000);
  assert.ok(avecKills.adventure.titans.hungers.kills > 5, "IT HUNGERS : 5 kills manuels préalables suffisent, malgré des stats dérisoires");

  // sans les 5 kills préalables (seulement 2) et les mêmes stats dérisoires : aucun Auto-Kill.
  state.adventure.titans.hungers = { kills: 5, nextAt: 2000, rebirthKills: 5, version: "brutal", difficultyKills: { easy: 2, brutal: 3 } };
  const sansKills = advanceIdleNguState(state, 10 * 24 * 3600, ctx, 1000 + 10 * 24 * 3600 * 1000);
  assert.equal(sansKills.adventure.titans.hungers.kills, 5, "ni les stats ni les kills de la première version : aucun Auto-Kill hors ligne");
}

// --- Combat manuel : incrémente bien le compteur de kills PAR DIFFICULTÉ (nécessaire à l'alternative "N kills") ---
{
  const ctx = { bosses: 300, adventurePower: 1e35, adventureToughness: 1e35 };
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "extreme";
  const r = applyIdleNguAction(state, { action: "adventure", adventure: { action: "titan", titanId: "hungers", difficulty: "brutal", stats: { power: 1e35, toughness: 1e35 } } }, ctx, 2000);
  assert.equal(r.state.adventure.titans.hungers.difficultyKills.brutal, 1, "1 kill manuel Brutal = difficultyKills.brutal=1");
}

// --- Auto-Kill vise la difficulté SÉLECTIONNÉE du titan (AdventureController::manageFight, IL 142), jamais une autre ; sans rapport avec ctx.difficulty (Normal/Evil/Sadistic). ---
{
  const ctx = { bosses: 300, adventurePower: 7.5e26, adventureToughness: 3.7e26, difficulty: "difficile" }; // seuil Brutal exact de l'Exile ; "difficile" (Evil) jamais "brutal" : bien deux notions différentes
  let state = normalizeIdleNguState(null, ctx, 1000);
  state.difficulty = "difficile";
  state.adventure.unlockFlags.titan9Unlocked = true; /* chaîne secrète de l'Exilé (2026-11-16) : l'Exilé n'existe qu'une fois assemblé */
  state = applyIdleNguAction(state, { action: "adventure", adventure: { action: "setAutoKillTitans", enabled: true } }, ctx, 1000).state;
  const sansChoix = advanceIdleNguState(structuredClone(state), 6 * 3600, ctx, 1000 + 6 * 3600 * 1000).adventure.titans.t7;
  assert.ok(sansChoix.kills > 0);
  assert.equal(sansChoix.difficultyKills.easy, sansChoix.kills, "sans choix : la première difficulté, même avec les stats Brutal");
  state = applyIdleNguAction(state, { action: "adventure", adventure: { action: "setTitanVersion", id: "t7", difficulty: "brutal" } }, ctx, 1000).state;
  const choisi = structuredClone(state).adventure;
  advanceTitanAutoKillV1(choisi, { bosses: 300, difficulty: "difficile", enLigne: true, stats: { power: 1e28, toughness: 1e28, regen: 1e28 }, wishLevels: {} }, 60, 1000 + 60 * 1000);
  const brutal = choisi.titans.t7;
  assert.equal(brutal.difficultyKills.brutal, brutal.kills, "difficulté choisie : Brutal");
  /* En ligne : la version sélectionnée doit être éligible ; pas de repli sur une plus facile. */
  const faible = structuredClone(state).adventure;
  advanceTitanAutoKillV1(faible, { bosses: 300, difficulty: "difficile", enLigne: true, stats: { power: 1e23, toughness: 5e22, regen: 1e21 }, wishLevels: {} }, 60, 1000 + 60 * 1000);
  assert.equal(faible.titans.t7.kills || 0, 0, "Brutal sélectionné avec des stats Easy : aucun Auto-Kill");
  /* Hors ligne : condition sur la première version, victoires des titans après THE BEAST comptées sur la première (Character::adventureOfflineProgress, IL 2239). */
  const absent = structuredClone(state).adventure;
  advanceTitanAutoKillV1(absent, { bosses: 300, difficulty: "difficile", enLigne: false, stats: { power: 1e23, toughness: 5e22, regen: 1e21 }, wishLevels: {} }, 6 * 3600, 1000 + 6 * 3600 * 1000);
  assert.ok(absent.titans.t7.kills > 0 && absent.titans.t7.difficultyKills.easy === absent.titans.t7.kills, "hors ligne, après THE BEAST : toujours compté sur la première version");
  assert.ok(!absent.titans.t7.difficultyKills.brutal && !absent.unlockFlags.exileBrutalDefeated, "une absence ne valide jamais la version Brutal");
}

// --- reprise unique de la difficulté choisie avant qu'elle vive dans l'état ---
{
  const brut = normalizeIdleNguState(null, {}, 1000);
  brut.uiPrefs = { soreal_idle_titan_palier_v1: JSON.stringify({ t7: "hard", t1: "x" }) };
  const repris = normalizeIdleNguState(brut, {}, 1000);
  assert.equal(repris.adventure.titans.t7.version, "hard");
  assert.ok(!repris.adventure.titans.t1 || !repris.adventure.titans.t1.version);
  repris.adventure.titans.t7.version = "normal";
  assert.equal(normalizeIdleNguState(repris, {}, 1000).adventure.titans.t7.version, "normal", "jamais par-dessus une version posée");
  assert.throws(() => applyIdleNguAction(repris, { action: "adventure", adventure: { action: "setTitanVersion", id: "t7", difficulty: "impossible" } }, {}, 1000), /DIFFICULTE_TITAN_INCONNUE/);
}

console.log("idle-titan-autokill-offline: OK");
