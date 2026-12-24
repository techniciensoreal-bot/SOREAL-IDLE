import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/* Norman (2026-10-11) : cliquer un bouton du menu ne doit JAMAIS faire bouger la barre des menus (PC). La zone de grille où elle est collée descend jusqu'au bas du document (la marge du bas passe sur la dernière ligne), et une page courte garde une hauteur minimale. */
const css = readFileSync("cloudflare/public/soreal-idle-themes.css", "utf8");
assert.ok(css.includes(".soreal-idle-native-v4{padding-bottom:0!important}"), "plus de marge basse sur le conteneur (elle raccourcissait la zone de la barre)");
assert.ok(css.includes(".soreal-idle-native-v4>.soreal-idle-page-root-v28{margin-bottom:12px;min-height:calc((100vh - 124px)/.86)}"), "marge du bas et hauteur minimale sur la page");
assert.ok(css.includes("position:sticky;top:0"), "barre collée");
console.log("idle-menu-pc-barre-immobile-v1: OK");
/* 2026-12-19 : la zone de la barre est toujours assez haute (hauteur réelle de la barre + 14 px) et la barre n'a plus de marge basse comptée dans cette zone (sinon 14 px de saut sur une page courte, 4 px en bas de page). */
assert.ok(css.includes("min-height:calc(min(100vh - 14px,var(--nav-dispo,100vh)) + 14px)"), "hauteur minimale de la zone de la barre des menus");
assert.ok(css.includes("position:sticky;top:14px;margin:0!important;contain:paint;"), "barre collée sans marge basse");
console.log("idle-menu-pc-barre-immobile-v1 (zone assez haute): OK");
