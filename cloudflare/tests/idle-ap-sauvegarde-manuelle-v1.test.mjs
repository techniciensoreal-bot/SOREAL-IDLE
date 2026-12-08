/* 200 AP (avec bonus d'AP) par sauvegarde manuelle toutes les 23 h (OpenFileDialog::Save 4643, startSaveStandalone 4690). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { apWithBonusV1 } from "../src/idle-ngu-bonus.js";
import { normalizeIdleNguState, applyIdleNguAction } from "../src/idle-ngu-progression.js";

const ctx = { bosses: 60 };
const H = 3600 * 1000;
const T = 1_700_000_000_000;
const agir = (s, t) => applyIdleNguAction(s, { action: "sauvegardeManuelle" }, ctx, t);

{
  const s = normalizeIdleNguState({}, ctx, T);
  s.currencies.ap = 0;
  const neuf = agir(s, T);
  assert.equal(neuf.result.ap, 0, "partie neuve : le compteur part de zéro");
  assert.equal(neuf.state.currencies.ap, 0);
}
{
  const s = normalizeIdleNguState({}, ctx, T);
  s.currencies.ap = 0;
  s.records.playSeconds = 82800;
  const un = agir(s, T);
  const attendu = apWithBonusV1(un.state, 200);
  assert.ok(attendu >= 200, "200 AP, avec les bonus d'AP");
  assert.equal(un.result.ap, attendu);
  assert.equal(un.state.currencies.ap, attendu);
  assert.equal(un.state.records.sauvegardeRecompenseAt, T);
  const trop = agir(un.state, T + 22 * H);
  assert.equal(trop.result.ap, 0, "moins de 23 h : rien");
  assert.equal(trop.state.records.sauvegardeRecompenseAt, T, "le compteur n'est pas relancé");
  const deux = agir(trop.state, T + 23 * H);
  assert.equal(deux.result.ap, apWithBonusV1(deux.state, 200));
  assert.equal(deux.state.currencies.ap, attendu + deux.result.ap);
}
const local = readFileSync(new URL("../public/modules/moteur-local-v1.js", import.meta.url), "utf8");
const exporter = local.slice(local.indexOf("window.__exporterPartieIdleV1__="));
assert.ok(exporter.indexOf('action:"sauvegardeManuelle"') > 0 && exporter.indexOf('action:"sauvegardeManuelle"') < exporter.indexOf('type:"sortant"'), "la récompense est versée avant de construire le fichier");
console.log("OK idle-ap-sauvegarde-manuelle-v1");
