/* Lot C de l'audit du 2026-11-30 (ressenti local) : PV max identique au moteur (TRV-03), plus de lot vers l'auto-aventure morte (TRV-08), moteur arrêté = bandeau + reprise (TRV-07), envoi de sauvegarde compressé (TRV-05). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const lire = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");

// TRV-03 : la page calcule le PV max comme le moteur (Character::updateCharacter : 10 + 10 x attaque)
const entr = lire("cloudflare/public/modules/ui-entrainement-v1.js");
assert.ok(/const pvMaxCalcule=\s*Math\.max\(\s*1,\s*attaqueArrondie\*\s*10\+10\s*\)/.test(entr), "PV max local = 10 x attaque + 10");
assert.ok(lire("cloudflare/src/idle-runtime-boss.js").includes("10 + attaque * 10"), "formule du moteur inchangée");

// TRV-08 : l'arrêt de l'ancienne auto-aventure n'envoie plus de lot « autoAdventure » vers une opération désactivée
const combat1 = lire("cloudflare/public/modules/ui-combat-1-v1.js");
const arret = combat1.slice(combat1.indexOf("function arreterCombatAutoIdleV30_("), combat1.indexOf("function peutRelancerCombatAutoIdleV30_"));
assert.ok(arret.length > 100 && !arret.includes("ajouterActionRapideIdleV60_"), "plus de lot autoAdventure à l'arrêt");

// TRV-07 : un moteur figé ou tué ne bloque plus la file pour toujours
const ml = lire("cloudflare/public/modules/moteur-local-v1.js");
assert.ok(ml.includes('if(msg.type==="appel"){const t=setTimeout(function(){if(attentes.has(id))moteurArrete();},20000)'), "délai de 20 s sur les opérations de jeu");
assert.ok(ml.includes("function moteurArrete()") && ml.includes('afficherBandeauSauvegarde("moteurArrete")') && ml.includes("location.reload()"), "bandeau puis rechargement");
assert.ok(ml.includes("soreal_idle_moteur_relance_v1") && ml.includes("Date.now()-d>60000"), "un seul rechargement automatique par minute");
assert.ok(/worker\.onerror=function\(\)\{\s*if\(!vivant\)/.test(ml), "au démarrage le repli sur le serveur reste");
const dict = JSON.parse(readFileSync("cloudflare/public/modules/traduction-anglais-dict-v1.json", "utf8"));
assert.ok(dict["⚠️ Le moteur du jeu s’est arrêté. Ta partie est gardée sur cet appareil : la page se recharge pour la reprendre."], "bandeau traduit en anglais");

// TRV-05 : envoi compressé côté page, décompression bornée côté serveur
assert.ok(ml.includes("async function compresserEnvoi(texte)") && ml.includes('"content-encoding"]="gzip"') && ml.includes("compressionPermise=false"), "envoi gzip avec repli en clair");
const entree = lire("cloudflare/src/idle-worker-entry-v1.js");
const debut = entree.indexOf("async function idleLireJsonBorneV1");
const fin = entree.indexOf("const idleTropDeRequetesV1");
assert.ok(debut > 0 && fin > debut);
const idleLireJsonBorneV1 = new Function(`${entree.slice(debut, fin)}; return idleLireJsonBorneV1;`)();
const requete = (corps, entetes = {}) => new Request("https://x.test/api/v1/local/push", { method: "POST", body: corps, headers: entetes });
const objet = { cells: ["a".repeat(30000), "é", 3], flux: [] };
const clair = await idleLireJsonBorneV1(requete(JSON.stringify(objet)), 4194304);
assert.deepEqual(clair.corps, objet, "corps en clair lu comme avant");
const zip = gzipSync(Buffer.from(JSON.stringify(objet)));
assert.ok(zip.length < 2000, "le JSON répétitif est bien compressé");
const comp = await idleLireJsonBorneV1(requete(zip, { "content-encoding": "gzip" }), 4194304);
assert.deepEqual(comp.corps, objet, "corps gzip décompressé");
const bombe = gzipSync(Buffer.alloc(3 * 1024 * 1024, 0x61));
const refus = await idleLireJsonBorneV1(requete(bombe, { "content-encoding": "gzip" }), 1048576);
assert.equal(refus.tropGros, true, "décompression bornée : une bombe est refusée");
const sansEntete = await idleLireJsonBorneV1(requete(zip), 4194304);
assert.deepEqual(sansEntete.corps, objet, "reconnu aux octets de tête, même sans en-tête");
console.log("idle-audit-lot-c-v1: OK");
