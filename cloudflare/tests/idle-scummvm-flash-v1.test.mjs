import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
assert.ok(lecteur.includes("localStorage.setItem(BRUTE,compte)") && lecteur.includes("hote.localStorage.setItem(CLE_SAUVE,v)"), "sauvegarde recopiée dans les deux sens (Ruffle écrit sans passer par setItem)");
assert.equal(idleScummvmCleV1("moteur-flash/flash.html"), "scummvm/moteur-flash/flash.html");
assert.equal(idleScummvmAliasV1("/moteur-flash/ruffle.js"), null);
console.log("idle-scummvm-flash-v1: OK");
