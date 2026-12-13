import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { idleFlashRepondreV1 } from "../src/idle-scummvm-v1.js";
import { DatabaseSync } from "node:sqlite";
import { idleScummvmSauvegardesTraiterV1, idleFlashFusionnerSauvegardeV1 } from "../src/idle-scummvm-sauvegardes-v1.js";
import { idleScummvmDefinirApActifV1, idleScummvmTropheesV1 } from "../src/idle-scummvm-progres-v1.js";
import { idleScummvmAliasV1, idleScummvmCleV1 } from "../src/idle-scummvm-v1.js";

/* Jeux Flash du menu Énigmes (Norman, 2026-12-13) : chaque trophée du jeu rapporte des AP ; les 99 donnent 1 000 000 AP et chacun rapporte un peu plus que le précédent, quel que soit celui qu'on débloque. */
idleScummvmDefinirApActifV1(true);
const etat = () => ({ systems: { scummvm: { unlocked: true, data: {} } }, currencies: { ap: 0 } });
const msg = (ids) => ({ jeu: "abobo", plafond: 1_000_000, reference: 99, croissance: 10, trophees: ids.map((id) => ({ id })) });
const ids = Array.from({ length: 100 }, (_, i) => "t-" + i);

const s = etat();
const gains = [];
for (const id of ids.slice(0, 99)) gains.push(idleScummvmTropheesV1(s, msg([id])).ap);
assert.ok(gains[0] > 2500 && gains[0] < 2700, "premier trophée : " + gains[0]);
assert.ok(gains[98] > 25000 && gains[98] < 26500, "dernier trophée : " + gains[98]);
for (let i = 1; i < 99; i++) assert.ok(gains[i] > gains[i - 1], "chaque trophée rapporte plus que le précédent, rang " + (i + 1));
assert.equal(s.currencies.ap, 1_000_000, "les 99 trophées donnent exactement 1 000 000 AP");
/* rien deux fois ; un 100e trophée ne rapporte plus rien */
assert.equal(idleScummvmTropheesV1(s, msg(ids.slice(0, 50))).ap, 0);
assert.equal(idleScummvmTropheesV1(s, msg([ids[99]])).ap, 0);
assert.equal(s.currencies.ap, 1_000_000);
/* autre ordre, envois groupés : même gain par rang, même total */
const g = etat(), melange = ids.slice(0, 99).reverse();
assert.equal(idleScummvmTropheesV1(g, msg([melange[0]])).ap, gains[0]);
idleScummvmTropheesV1(g, msg(melange.slice(1, 50)));
idleScummvmTropheesV1(g, msg(melange.slice(50)));
assert.equal(g.currencies.ap, 1_000_000);
/* sans courbe : le montant reste obligatoire */
assert.throws(() => idleScummvmTropheesV1(etat(), { jeu: "abobo", plafond: 100, trophees: [{ id: "a" }] }), /PAYLOAD_INVALIDE/);

/* le lecteur : aucune sortie vers l'extérieur, sauvegarde et trophées liés au compte, écoute posée après le chargement */
const lecteur = readFileSync("cloudflare/flash/flash.html", "utf8");
assert.ok(lecteur.includes("Content-Security-Policy") && lecteur.includes("default-src 'self'") && !/https?:\/\//.test(lecteur), "aucune adresse extérieure");
assert.ok(lecteur.includes("'soreal_idle_flash_save_'+id+'_v1'") && lecteur.includes("'soreal_idle_flash_trophees_'+id+'_v1'"));
assert.ok(lecteur.indexOf("api.traceObserver=") > lecteur.indexOf("}).then(function(){"), "écoute après le chargement (avant, Ruffle l'ignore)");
assert.ok(lecteur.includes("localStorage.setItem(BRUTE,debut)") && lecteur.includes("hote.localStorage.setItem(CLE_SAUVE,f)") && !lecteur.includes("removeItem(BRUTE"), "sauvegarde réunie puis recopiée, jamais effacée");
assert.equal(idleScummvmCleV1("moteur-flash/flash.html"), "scummvm/moteur-flash/flash.html");
assert.equal(idleScummvmAliasV1("/moteur-flash/ruffle.js"), null);
/* sauvegarde sur le serveur : fusionnée, jamais écrasée ni effacée (commencer sur un appareil, continuer sur l'autre) */
const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...v) { const s = db.prepare(q); if (/^\s*SELECT/i.test(q)) { const l = s.all(...v); return { toArray: () => l, [Symbol.iterator]: () => l[Symbol.iterator]() }; } s.run(...v); return { toArray: () => [] }; } };
const ctx = { autorise: async () => true, maintenant: 1_000_000 };
const sol = (...verrous) => btoa(String.fromCharCode(7, ...verrous, 9));
const ecrire = (donnees, maj) => idleScummvmSauvegardesTraiterV1(sql, "a@b.c", { action: "ecrire", jeu: "abobo", force: true, fichiers: [{ nom: "flash.sol", maj, donnees }] }, ctx);
let r = await ecrire(sol(0, 0, 1, 1), 900_000);
assert.equal(r.ok, true);
r = await ecrire(sol(0, 1, 0, 1), 800_000);   /* appareil en retard : ses niveaux ouverts s'ajoutent, rien n'est refermé */
assert.equal(r.fichiers[0].donnees, sol(0, 0, 0, 1));
assert.deepEqual(r.conflits, []);
await ecrire(sol(1, 1, 1, 1), 999_000);       /* partie neuve : n'efface rien */
await idleScummvmSauvegardesTraiterV1(sql, "a@b.c", { action: "effacer", jeu: "abobo" }, ctx);
r = await idleScummvmSauvegardesTraiterV1(sql, "a@b.c", { action: "lire", jeu: "abobo" }, ctx);
assert.equal(r.fichiers[0].donnees, sol(0, 0, 0, 1));
assert.equal(idleFlashFusionnerSauvegardeV1(sol(0, 1), sol(0, 1, 1)), sol(0, 1, 1), "structure différente : la plus longue");
/* applications sans internet : la copie idle/flash/ est servie sans jeton, et rien d'autre */
const objets = { "idle/flash/moteur-flash/flash.html": "page", "idle/flash/jeux.json": "{}", "scummvm/jeux/DOTT/x.dat": "secret", "idle/secret": "non" };
const env = { SOREAL_R2: { head: async (k) => (k in objets ? { size: objets[k].length } : null), get: async (k) => (k in objets ? { body: objets[k] } : null) } };
const lire = (chemin) => idleFlashRepondreV1(new Request("http://x" + chemin), env, new URL("http://x" + chemin));
let rep = await lire("/api/idle/flash/moteur-flash/flash.html");
assert.equal(rep.status, 200);
assert.match(rep.headers.get("content-type"), /^text\/html/);
assert.equal((await lire("/api/idle/flash/jeux.json")).status, 200);
for (const c of ["/api/idle/flash/jeux/DOTT/x.dat", "/api/idle/flash/%2e%2e/secret", "/api/idle/flash/..%2Fsecret"]) assert.equal((await lire(c)).status, 404, c);
console.log("idle-scummvm-flash-v1: OK");
