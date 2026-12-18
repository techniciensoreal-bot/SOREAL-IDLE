import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const window={}; vm.runInNewContext(readFileSync("cloudflare/public/modules/number-format-v1.js","utf8"),{window});
const api=window.__SOREAL_IDLE_NUMBER_FORMAT_V1__;
assert.equal(api.grandNombre(999),"999");
assert.equal(api.grandNombre(.03,2),"0.03");
assert.equal(api.grandNombre(1500),"1.5K");
assert.equal(api.grandNombre(1250000),"1.25M");
assert.equal(api.combat(999.44),"999,4");
assert.equal(api.combat(1984000000000000),"1.98Qa");
assert.equal(api.combat(-4),"0");
// Jamais plus que ce qu'on possède (Norman, 2026-12-18) : 49 960 d'EXP n'est pas « 50K », il en manque 40 pour un achat à 50 000.
assert.equal(api.grandNombre(49960),"49.9K");
assert.equal(api.grandNombre(50000),"50K");
assert.equal(api.grandNombre(999600),"999K");
assert.equal(api.grandNombre(9996),"9.99K");
assert.equal(api.grandNombre(2300000),"2.3M");
console.log("idle numeric format module: OK");
