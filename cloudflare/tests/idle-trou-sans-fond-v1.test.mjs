import assert from "node:assert/strict";
import fs from "node:fs";
const lire = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const page = lire("public/modules/money-pit-page-v1.js");
const meta = lire("public/modules/meta-progression-v130.js");
const css = lire("public/soreal-idle-itopod.css");
const dico = JSON.parse(lire("public/modules/traduction-anglais-dict-v1.json"));

/*
 * Trou sans fond (Norman, 2026-10-31) : image refaite (fichier statique du dépôt, donc hors ligne), titre et phrase au-dessus en français + anglais,
 * yeux qui brillent, puanteur sobre, pièces d'or SEULEMENT quand on jette son or.
 */
// Image statique légère, référencée par la page ; plus d'appel à l'ancienne image
assert.ok(fs.existsSync(new URL("../public/trou/trou-sans-fond-v1.webp", import.meta.url)), "image du trou dans le dépôt");
assert.ok(fs.statSync(new URL("../public/trou/trou-sans-fond-v1.webp", import.meta.url)).size < 150000, "image légère (< 150 Ko)");
assert.ok(page.includes("/trou/trou-sans-fond-v1.webp") && page.includes("__SOREAL_IDLE_TROU_NUIT_V1__"), "la page référence trou-sans-fond-v1.webp (et l'image de nuit via le module du soleil)");
assert.ok(!page.includes('src="/api/idle/media/banner?name=Money_Pit.jpg"'), "plus l'ancienne image dans la page");

// Titre et phrase, français + dictionnaire anglais, police du jeu
assert.ok(page.includes("Trou sans fond\u200b") && page.includes("(Lance tout l’or gagné à la sueur de ton front dedans !)"), "titre et phrase en français");
assert.equal(dico["Trou sans fond​"], "Bottomless Pit");
assert.equal(dico["(Lance tout l’or gagné à la sueur de ton front dedans !)"], "(Just throw all your hard earned gold into it.)");
assert.equal(dico["Trou sans fond"], "Money Pit", "le nom du menu reste Money Pit");
assert.ok(/\.mp3-titre\{[^}]*color:#000;--f-texte:"Russo One"[^}]*font-family:"Russo One"/.test(css), "titre noir, police du jeu");
assert.ok(/\.mp3-titre-phrase\{[^}]*text-transform:uppercase/.test(css), "phrase en capitales (français et anglais)");

// Yeux : une paire qui s'ouvre + une paire minuscule qui s'approche lentement (Norman, 2026-11-01), 2 points chacune, luminosité 25 % à 100 %, boucle parfaite
assert.equal((page.match(/\[\d+\.\d+,\d+\.\d+,\d*\.?\d+,-?[\d.]+,-?[\d.]+,[01]\]/g) || []).length, 3, "3 paires d'yeux");
assert.ok(page.includes("' mp3-approche'") && css.includes("@keyframes mp3Approche") && css.includes("scale(.16)") && css.includes("100%{opacity:1;transform:translate(-50%,-50%) scale(1)}"), "2e et 3e paires : minuscules, arrivent l'une après l'autre et finissent à la position et la taille de l'image de base");
assert.ok(page.includes('<i></i><i></i></span>'), "deux points par paire");
assert.ok(css.includes("animation:mp3Yeux .45s cubic-bezier(.2,.9,.3,1.25) 1 both") && css.includes(".mp3-calques.mp3-vu .mp3-yeux{animation-play-state:running}") && !css.includes("mp3Yeux var(--p"), "yeux : en pause jusqu'à ce que l'image soit à l'écran, apparition une seule fois, puis fixes");
assert.ok(page.includes("IntersectionObserver") && page.includes("data-morph-classes-gardees=\"^mp3-vu$\""), "les yeux démarrent quand l'image est visible, la classe survit au redessin");

// Puanteur : 5 volutes, fondu d'entrée et de sortie, un seul sens
assert.equal((page.match(/\[\d+(\.\d)?,'#[0-9a-f]{6}',[\d.]+,-?[\d.]+,[\d.]+,[\d.]+,-?[\d.]+\]/g) || []).length, 5, "5 volutes");
assert.ok(css.includes("animation:mp3Balance var(--bal,6s) ease-in-out infinite;animation-delay:var(--bd,0s)") && page.includes("--bal:'+v[5]+'s;--bd:'+v[6]+'s"), "volutes : le balancement est une boucle indépendante de la montée, propre à chaque volute");
const monte = /@keyframes mp3Monte\{0%\{opacity:0;transform:translateY\(8cqw\)[^}]*\}15%\{opacity:\.8\}70%\{opacity:\.7\}100%\{opacity:0;transform:translateY\(-12cqw\)/.exec(css);
assert.ok(monte, "volute : opacité 0 à 0 % et 100 %, toujours vers le haut");

// Salve : seulement par __jeterOrSalveV1__, appelée après la réponse du moteur à moneyPit
assert.ok(page.includes("window.__jeterOrSalveV1__=function(n)"), "salve exposée");
assert.equal((page.match(/mp3-chute/g) || []).length, 1, "pièces fabriquées uniquement dans pieceDeOrIdleV1_ (une génération, une règle CSS ou une classe)");
assert.ok(!/mp3-pieces/.test(page.split("calquesTrouSansFondIdleV1_(){")[1].split("const DEFS_PIECE_IDLEV1_")[0]), "aucune pièce dans le rendu de la page");
const iHook = meta.indexOf("if(payload&&payload.action==='moneyPit'){");
assert.ok(iHook > 0 && meta.indexOf("window.__jeterOrSalveV1__(", iHook) > iHook && meta.indexOf("window.__jeterOrSalveV1__(", iHook) < meta.indexOf("loginCalendar", iHook), "hook réel dans le bloc moneyPit");
assert.equal((meta.match(/__jeterOrSalveV1__\(/g) || []).length, 1, "un seul appelant");

// Règle n°4 : le bloc ajouté par le module porte data-morph-garder
assert.ok(/c\.setAttribute\('data-morph-garder',''\)/.test(page), "salve data-morph-garder");

assert.ok(css.includes("@media (prefers-reduced-motion:reduce){.mp3-yeux{animation:none;opacity:1}.mp3-yeux.mp3-approche{transform:translate(-50%,-50%)}.mp3-volute,.mp3-volute svg{animation:none}.mp3-volute{display:none}.mp3-pieces{display:none}}"), "mouvement réduit coupé");
// Réalisme de la chute (Norman, 2026-10-31) : le bord inférieur du trou est au premier plan
assert.ok(css.includes("pointer-events:none;clip-path:polygon(0 0,100% 0,100% 56%,56% 66%,54% 66%,50% 63.5%,45% 62%,40% 61%,38% 60%,33% 57%,29% 54%,0 54%)}"), "calque coupé au bord inférieur du trou");
assert.ok(css.includes(".mp3-dehors .mp3-echelle{animation-name:mp3ChuteD}") && page.includes("mp3-dehors"), "pièces qui passent le bord : sans fondu ni rétrécissement");
// Norman (2026-11-01) : les pièces qui ne passent pas le bord CONTINUENT leur chute en rapetissant de plus en plus et s'effacent en fondu, sans éclat
/* Norman (2026-11-03) : pièces de taille normale (3,8 à 5 cqw, plus de grossissement à l'apparition), chute crédible : accélération de la pesanteur (chute en t², easeInQuad), dérive horizontale à vitesse constante, et en s'enfonçant dans le noir la pièce rapetisse (perspective) et s'assombrit. */
assert.ok(css.includes("@keyframes mp3ChuteE{0%{opacity:0;transform:scale(1);filter:brightness(1)}9%{opacity:1;transform:scale(1);filter:brightness(1)}55%{opacity:1;transform:scale(.62);filter:brightness(.55)}100%{opacity:0;transform:scale(.1);filter:brightness(.12)}}"), "pièces dans le trou : rapetissent, s'assombrissent et s'effacent en fondu");
assert.ok(css.includes("animation:mp3ChuteY var(--d) cubic-bezier(.11,0,.5,0) 1 both") && css.includes("animation:mp3ChuteX var(--d) linear 1 both"), "chute en t² (pesanteur), dérive horizontale constante");
/* Norman (2026-12-20) : « certaines pièces sont encore trop grosses » : 1,7 à 2,6 cqw (avant 3,8 à 5) */
assert.ok(page.includes("t:(1.7+r(i+5)*.9).toFixed(2)"), "pièces plus petites");
/* paliers : de plus en plus de pièces selon l'Or jeté, 3 à 60 */
assert.ok(page.includes("window.__nbPiecesSalveV1__=nbPiecesSalveIdleV1_") && meta.includes("window.__nbPiecesSalveV1__(orJete)"), "nombre de pièces par paliers");
{
  const m = page.match(/const PALIERS_PIECES_IDLEV1_=(\[\[.*?\]\]);/s);
  const pal = JSON.parse(m[1]);
  const nb = (v) => { if (!(v > 0)) return 8; if (!isFinite(v)) return 60; const l = Math.log10(v); for (const [seuil, n] of pal) if (l < seuil) return n; return 60; };
  const suite = [1, 1e3, 1e6, 1e9, 1e12, 1e15, 1e18, 1e21, 1e24, 1e30, Infinity].map(nb);
  for (let i = 1; i < suite.length; i++) assert.ok(suite[i] >= suite[i - 1], "jamais moins de pièces pour plus d'Or : " + suite);
  assert.ok(suite[0] === 3 && suite[suite.length - 1] === 60 && nb(NaN) === 8, "3 pièces au minimum, 60 au maximum, 8 si le montant manque : " + suite);
}
assert.ok(css.includes(".mp3-chute:not(.mp3-dehors){animation-name:mp3ChuteYn}") && css.includes("@keyframes mp3ChuteYn{0%{transform:translateY(-30cqw)}100%{transform:translateY(9cqw)}}"), "elles continuent de tomber dans le noir au-delà du point d'arrivée");
assert.ok(!css.includes("mp3Eclat") && !page.includes("mp3-eclat"), "plus d'éclat à la fin de la chute");
// PC (Norman, 2026-10-31) : images côte à côte, menus dessous, tableaux côte à côte
assert.ok(css.includes(".mp-col-v1{display:flex;flex-direction:column;gap:14px;min-width:0}") && page.includes("mp-col-trou-v1") && page.includes("mp-col-roue-v1"), "PC : deux colonnes indépendantes, le trou à gauche et la roue à droite, chacune avec son menu");
assert.ok(page.indexOf("mp-col-trou-v1") < page.indexOf("cadreRecompensesMoneyPitIdleV1_('pit'") && page.indexOf("cadreRecompensesMoneyPitIdleV1_('pit'") < page.indexOf("mp-col-roue-v1") && page.indexOf("mp-col-roue-v1") < page.indexOf("cadreRecompensesMoneyPitIdleV1_('roue'"), "chaque tableau de récompenses est dans la colonne de son menu");
console.log("idle-trou-sans-fond-v1: OK");
