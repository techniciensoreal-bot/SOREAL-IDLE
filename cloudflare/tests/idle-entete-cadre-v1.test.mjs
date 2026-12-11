/*
 * Inclusion dans un cadre (audit 2026-12-11) : en production Cloudflare sert « / » sans passer par le Worker ; la politique doit donc être dans public/_headers,
 * identique à celle du Worker, et n'autoriser que le jeu, SOREAL TV et SOREAL APP.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const entetes = lire("../public/_headers");
const worker = lire("../src/idle-worker-entry-v1.js");
const attendue = JSON.parse(worker.match(/"object-src 'none'; base-uri 'self'; frame-ancestors [^"]*"/)[0]);

for (const chemin of ["/", "/index.html"]) {
  const bloc = entetes.split("\n").reduce((acc, l) => {
    if (l && !/^[\s#]/.test(l)) acc.courant = l.trim();
    else if (acc.courant === chemin && /^\s+\S/.test(l)) acc.lignes.push(l.trim());
    return acc;
  }, { courant: "", lignes: [] }).lignes;
  assert.ok(bloc.includes("Content-Security-Policy: " + attendue), "politique de cadre absente ou différente pour « " + chemin + " »");
}

const origines = attendue.split("frame-ancestors ")[1].split(" ");
assert.equal(origines[0], "'self'");
for (const o of origines.slice(1)) assert.match(o, /^https:\/\/soreal-(tv|app)(-staging)?\.technicien-soreal\.workers\.dev$/, "origine inattendue : " + o);

console.log("idle-entete-cadre-v1 : OK");
