/* Retrait des 18 anciennes opérations désactivées (audit 2026-11-30, protocole 2) : plus au contrat, plus de fonctions, mais un ancien client reçoit EXACTEMENT la réponse d'avant. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runSorealIdleOperation, idleOperationNames, IDLE_OPERATIONS_RETIREES_V1, IDLE_PROTOCOL_VERSION } from "../src/idle-sqlite-runtime.js";
const contrat = JSON.parse(readFileSync("cloudflare/contracts/idle-protocol.json", "utf8"));
assert.equal(IDLE_OPERATIONS_RETIREES_V1.length, 18);
assert.equal(IDLE_PROTOCOL_VERSION, 2);
assert.equal(contrat.protocolVersion, 2);
for (const op of IDLE_OPERATIONS_RETIREES_V1) {
  assert.ok(!contrat.operations.includes(op), op + " n'est plus au contrat");
  assert.ok(!idleOperationNames().includes(op), op + " n'est plus une opération");
  const r = runSorealIdleOperation(null, op, [], null);
  const boutique = op === "acheterAmeliorationSorealIdle" || op === "acheterAmeliorationsSorealIdle";
  assert.deepEqual(r, boutique
    ? { ok: false, code: "SOREAL_IDLE_V53_LEGACY_SHOP_DISABLED", message: "Cette ancienne boutique est désactivée. Utilise Spend EXP du moteur NGU." }
    : { ok: false, code: "SOREAL_IDLE_V47_LEGACY_DISABLED", message: "Cette ancienne mécanique est désactivée. SOREAL NGU IDLE utilise maintenant le moteur NGU V47." }, op + " : même réponse qu'avant");
}
assert.throws(() => runSorealIdleOperation(null, "operationQuiNExistePasSorealIdle", [], null), /SOREAL_IDLE_OPERATION_INCONNUE/, "une vraie inconnue échoue toujours");
// le client local répond lui aussi à ces noms (aucun appel réseau pour un vieux morceau de page)
const ml = readFileSync("cloudflare/public/modules/moteur-local-v1.js", "utf8");
for (const op of IDLE_OPERATIONS_RETIREES_V1) assert.ok(ml.includes('"' + op.replace("SorealIdle", "") + '"'), op + " reste répondue par le moteur local");
console.log("idle-operations-retirees-v1: OK");
