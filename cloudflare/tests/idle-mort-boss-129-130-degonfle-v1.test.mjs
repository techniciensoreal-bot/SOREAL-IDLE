import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

/* Norman (2026-12-03) : les boss 129 et 130 se dégonflent avec un bruit de pet (même image ; une variante du bruit pour le 130). */
const src = readFileSync(new URL("../public/modules/morts-boss-nouvelles-v1.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
const window = {};
const document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }), getElementById: () => null, head: { appendChild() {} } };
vm.runInNewContext(src, { window, document, performance: { now: () => 0 }, requestAnimationFrame: () => 0, localStorage: { getItem: () => "", setItem() {} } });
const M = window.__SOREAL_IDLE_MORTS_BOSS_NOUVELLES_V1__;

const deux = M.speciales.filter((s) => s.id === "degonfle" || s.id === "degonfle2");
assert.deepEqual([...deux.map((s) => s.boss)], [129, 130], "le dégonflage pour le 129 et le 130");
assert.deepEqual([...deux.map((s) => s.id)], ["degonfle", "degonfle2"], "chacun son bruit");
assert.equal(deux[0].duree, deux[1].duree);
assert.ok(!M.variantes.some((v) => v.id === "degonfle"), "jamais dans la file des autres morts");
for (const s of deux) assert.ok(Number(new RegExp(s.id + ":(\\d+)").exec(src)[1]) / 1000 >= s.duree, "le son couvre l'animation : " + s.id);
const k = M.preparer("degonfle", { naturalWidth: 184, naturalHeight: 184, width: 184, height: 184 }, 160, 160);
for (let t = 0; t <= deux[0].duree + 0.1; t += 0.05) M.dessiner("degonfle", ctx, t, k, 160, 160);
console.log("idle-mort-boss-129-130-degonfle-v1 : OK");
