/* Blood Magic en vidéos (Norman, 2026-12-26) : une vidéo, une affiche et un rideau par rituel ; rideau ouvert quand la Magic est placée. */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const pub = fileURLToPath(new URL("../public/", import.meta.url));
const lire = (f) => readFileSync(pub + f, "utf8");
const source = lire("modules/sang-video-v1.js");
const fenetre = { addEventListener() {} };
vm.runInNewContext(source, { window: fenetre });
const api = fenetre.__SOREAL_IDLE_SANG_VIDEO_V1__;

assert.equal(api.IDS.length, 8, "huit rituels");
for (const id of api.IDS) {
  for (const f of [id + ".mp4", id + ".webp", "rideau-" + id + ".webp"]) assert.ok(existsSync(pub + "sang-videos/" + f), "fichier manquant : " + f);
}
const index = lire("index.html");
assert.match(index, /soreal-idle-sang-video\.css\?v=\d+/);
assert.match(index, /modules\/sang-video-v1\.js\?v=\d+/);
assert.match(lire("modules/sang-rituel-decor-v1.js"), /__SOREAL_IDLE_SANG_VIDEO_V1__\.maj\(\)/, "le tour des scènes met les vidéos à jour");
assert.match(source, /data-morph-garder/, "le bloc ajouté survit aux redessins");
assert.match(source, /soreal-rituel-termine/);
assert.ok(!/setInterval|requestAnimationFrame|MutationObserver/.test(source), "aucune boucle propre");
const css = lire("soreal-idle-sang-video.css");
assert.match(css, /\.bm-video\.ouvert \.bm-rideau/);
assert.match(css, /prefers-reduced-motion/);
console.log("OK idle-sang-video-v1");
