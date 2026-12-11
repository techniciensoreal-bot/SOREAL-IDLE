import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
/* Audit 2026-11-14 (exe) : manifeste de mise à jour sans « \ » ni « : » dans les clés de médias et daté, médias écartés jamais comptés parmi les retirés, appels IPC refusés sans adresse d'origine. */
const maj = readFileSync(new URL("../../desktop/src/maj.mjs", import.meta.url), "utf8");
const coeur = readFileSync(new URL("../../desktop/coeur.js", import.meta.url), "utf8");
assert.ok(maj.includes('!/[\\\\:]/.test(x[0])'), "clés sans barre inverse ni deux-points");
assert.ok(maj.includes('typeof m.date === "string" && Number.isFinite(Date.parse(m.date))'), "manifeste daté exigé (anti-retour)");
assert.ok(maj.includes("calculerRetirees(manifeste, etat).filter((k) => !ecartes.includes(k))") && maj.includes("simultanes = 4, ecartes = []"), "médias écartés non retirés");
assert.ok(/progression: \(p\) => envoyerPage\("maj:progression", p\), ecartes/.test(coeur), "la liste des écartés est transmise à l'installation");
assert.ok(coeur.includes('if (!u || !String(u).startsWith("app://soreal/")) return { ok: false, code: "ORIGINE_REFUSEE" };'), "IPC : origine obligatoire");
const { verifierMaj } = await import("../../desktop/src/maj.mjs");
assert.equal(typeof verifierMaj, "function");
/* Audit 2026-12-11 : le refus de la barre inverse était écrit "[\:]" (deux-points seulement). On vérifie maintenant le COMPORTEMENT. */
const manifeste = (cle) => ({ ok: true, json: async () => ({ v: 1, version: "1", date: "2026-01-01T00:00:00Z", medias: [[cle, 1, "x"]] }) });
const juger = async (cle) => (await verifierMaj({ clePublique: "", etat: { refusees: [], index: {} }, fetchFn: async () => manifeste(cle) })).code;
for (const cle of ["idle/a\\..\\b", "idle/c:d"]) assert.equal(await juger(cle), "MANIFESTE_INVALIDE", "clé refusée : " + cle);
assert.equal(await juger("idle/images/ok.webp"), "SIGNATURE_REFUSEE", "une clé saine passe le contrôle de forme");
console.log("idle-desktop-durcissement-v1 : OK");
