import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

/* Effets dessinés de la météo du Trou sans fond (modules/trou-meteo-canvas-v1.js, 2026-11-30) : le vrai module sur un faux navigateur. */
const src = fs.readFileSync(new URL("../public/modules/trou-meteo-canvas-v1.js", import.meta.url), "utf8");

const ctx2d = new Proxy({}, { get: (c, k) => (k in c ? c[k] : k === "createRadialGradient" ? () => ({ addColorStop() {} }) : () => {}), set: (c, k, v) => { c[k] = v; return true; } });
function fauxCanvas() {
  const c = { width: 0, height: 0, style: {}, parentNode: null, attrs: {}, className: "", setAttribute(k, v) { this.attrs[k] = v; }, getContext: () => Object.assign(ctx2d, { canvas: c }) };
  return c;
}
function creerEnv(extra) {
  const rafs = new Map(); let nextRaf = 1; const annules = [];
  const couche = { clientWidth: 300, clientHeight: 300, children: [], getBoundingClientRect: () => ({ width: 300, height: 300 }), appendChild(n) { n.parentNode = this; this.children.push(n); }, removeChild(n) { this.children = this.children.filter((x) => x !== n); n.parentNode = null; } };
  const win = {
    devicePixelRatio: 2, innerWidth: 800, innerHeight: 600,
    matchMedia: () => ({ matches: Boolean(extra && extra.reduit) }),
    requestAnimationFrame: (f) => { const id = nextRaf++; rafs.set(id, f); return id; },
    cancelAnimationFrame: (id) => { annules.push(id); rafs.delete(id); },
  };
  const ecouteurs = [];
  const document = { visibilityState: "visible", createElement: () => fauxCanvas(), addEventListener: (t, f) => ecouteurs.push([t, f]), removeEventListener() {} };
  const c = { window: win, document, Math, Date, Object, Array, JSON, Number, String, Boolean, Proxy, setTimeout, clearTimeout };
  vm.createContext(c);
  vm.runInContext(src, c);
  const pas = (n, dt = 16) => { let t = 1000; for (let i = 0; i < n; i++) { const [id, f] = [...rafs.entries()][0] || []; if (!f) return false; rafs.delete(id); t += dt; f(t); } return true; };
  return { win, couche, C: win.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__, rafs, pas, annules };
}

const e = creerEnv();
assert.ok(e.C && e.C.disponible(), "module chargé et canvas disponible");
assert.deepEqual(Array.from(e.C.modes), ["bruine", "pluie", "forte-pluie", "orage", "neige", "forte-neige", "nuageux", "couvert", "brouillard", "beau"]);

/* chaque mode : démarre, dessine des centaines d'images (avec vent) sans lever d'erreur, s'arrête proprement */
for (const mode of e.C.modes) {
  for (const vent of [false, true]) {
    assert.equal(e.C.demarrer(e.couche, { mode, vent }), true, mode + " démarre");
    assert.equal(e.couche.children.length, 1, mode + " : un seul canvas dans la couche");
    const cv = e.couche.children[0];
    assert.ok(/mp-m-canvas/.test(cv.className) && "data-morph-vivant" in cv.attrs && "aria-hidden" in cv.attrs, "règle n°4 : canvas vivant, masqué aux lecteurs d'écran");
    assert.ok(cv.width <= 300 * 1.5 + 1, "résolution plafonnée à 1,5 (" + cv.width + ")");
    assert.ok(e.pas(400), mode + " : la boucle tourne");
    assert.equal(e.C.demarrer(e.couche, { mode, vent }), true);
    assert.equal(e.couche.children.length, 1, mode + " : même effet redemandé = rien de plus");
  }
}
/* vent seul (sans mode) */
assert.equal(e.C.demarrer(e.couche, { mode: "", vent: true }), true);
assert.ok(e.pas(200), "vent seul");
/* ni mode ni vent : tout s'arrête et le canvas disparaît */
assert.equal(e.C.demarrer(e.couche, { mode: "", vent: false }), false);
assert.equal(e.couche.children.length, 0, "plus de canvas");
assert.equal(e.rafs.size, 0, "plus de boucle");
/* arreter(autre couche) ne touche pas la bonne */
e.C.demarrer(e.couche, { mode: "pluie" });
e.C.arreter({});
assert.equal(e.couche.children.length, 1, "arrêter une autre couche ne change rien");
e.C.arreter(e.couche);
assert.equal(e.couche.children.length, 0);
assert.equal(e.rafs.size, 0, "boucle annulée");

/* « réduire les animations » : rien n'est dessiné (le module météo garde alors les tuiles fixes) */
const r = creerEnv({ reduit: true });
assert.equal(r.C.disponible(), false);
assert.equal(r.C.demarrer(r.couche, { mode: "pluie" }), false);
assert.equal(r.couche.children.length, 0);

/* pause quand la scène n'est pas à l'écran : l'IntersectionObserver coupe la boucle, le retour la relance */
{
  const e2 = creerEnv(); let rappel = null;
  e2.win.IntersectionObserver = undefined;
  const ctxVm = vm.createContext({ window: e2.win, document: { visibilityState: "visible", createElement: () => fauxCanvas(), addEventListener() {}, removeEventListener() {} }, IntersectionObserver: function (f) { rappel = f; this.observe = () => {}; this.disconnect = () => {}; }, Math, Date, Object, Array, JSON, Number, String, Boolean, Proxy });
  e2.win.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__ = undefined;
  vm.runInContext(src, ctxVm);
  const C2 = e2.win.__SOREAL_IDLE_TROU_METEO_CANVAS_V1__;
  C2.demarrer(e2.couche, { mode: "neige" });
  assert.ok(rappel, "observateur d'intersection posé");
  e2.pas(3);
  rappel([{ isIntersecting: false }]);
  assert.equal(e2.pas(5), false, "hors écran : la boucle s'arrête d'elle-même");
  rappel([{ isIntersecting: true }]);
  assert.ok(e2.pas(3), "de retour à l'écran : la boucle repart");
}

/* légèreté : aucun filtre ni flou ni mélange, une seule boucle d'animation, pas de minuterie */
assert.ok(!/ctx?\.filter|\.filter\s*=|shadowBlur|globalCompositeOperation|setInterval|setTimeout/.test(src), "aucun filtre, flou, mélange ni minuterie");
assert.equal((src.match(/g\.requestAnimationFrame\(/g) || []).length, 1, "une seule boucle, un seul point d'appel (planifier)");
assert.ok(/Math\.min\(g\.devicePixelRatio\|\|1,1\.5\)/.test(src), "résolution plafonnée");

/* branchement dans le module météo : effets composés, essais forcés, repli sur les tuiles */
const meteoSrc = fs.readFileSync(new URL("../public/modules/trou-meteo-v1.js", import.meta.url), "utf8");
const win = { __SOREAL_IDLE_TROU_NUIT_V1__: { position: () => [50.85, 4.35], estNuit: () => false } };
const cm = { window: win, document: { querySelector: () => null, getElementById: () => null, visibilityState: "visible" }, localStorage: { getItem: () => null }, setInterval: () => 0, clearTimeout() {}, setTimeout: () => 0, fetch: undefined, encodeURIComponent, Math, Date };
vm.createContext(cm); vm.runInContext(meteoSrc, cm);
const M = win.__SOREAL_IDLE_TROU_METEO_V1__;
assert.deepEqual({ ...M.effets("vent") }, { mode: "", vent: true }, "essai « vent »");
assert.deepEqual({ ...M.effets("beau") }, { mode: "beau", vent: false }, "essai « beau »");
assert.deepEqual({ ...M.effets("pluie", true) }, { mode: "pluie", vent: true }, "pluie et vent fort : gouttes penchées et feuilles");
assert.deepEqual({ ...M.effets("clair", false) }, { mode: "", vent: false }, "ciel clair avant la réponse du serveur : rien");
assert.equal(M.forcer("vent"), "vent"); assert.equal(M.forcer("beau"), "beau"); assert.equal(M.forcer("zzz"), null);
for (const c of M.CATEGORIES.filter((x) => x !== "clair")) assert.ok(M.couchesCanvas(c).includes("mp-m-voile"), c + " : sa teinte de ciel");
assert.ok(M.couchesCanvas("orage").includes("mp-m-foudre") && M.couchesCanvas("neige").includes("mp-m-sol"), "éclairs et sol enneigé gardés en HTML");
assert.ok(!/mp-m-chute|mp-m-derive/.test(M.couchesCanvas("forte-pluie")), "gouttes et nuages ne sont plus des tuiles quand le canvas est là");
assert.ok(/trou-meteo-canvas-v1\.js[^\n]*\n[^\n]*trou-meteo-v1\.js/.test(fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8")), "canvas chargé avant le module météo");
/* Norman (2026-12-20) : « l'eau s'écrase comme si c'était le sol alors que c'est un trou » : une goutte ou un flocon qui entre dans l'ouverture n'éclabousse pas, il est avalé par le noir */
assert.ok(/function dansTrou\(e,x,y\)/.test(src) && /if\(dansTrou\(e,q\.x,q\.y\)\)\{[^}]*e\.avales\.push/.test(src), "une goutte qui arrive dans l'ouverture continue dans le noir, sans éclaboussure");
assert.ok(/var dans=false,g=1;/.test(src), "plus de ronds dans l'eau du trou");
assert.ok(/if\(dansTrou\(e,p\.x,p\.y\)\)\{p\.fin=0;p\.trou=true;\}/.test(src), "un flocon qui entre dans l'ouverture est avalé");
/* Norman (2026-12-20) : « la partie brun foncé est déjà le trou : c'est la pente descendante vers le trou, il faudrait que les gouttes glissent dessus » */
assert.ok(/function dansPente\(e,x,y\)/.test(src) && /else if\(dansPente\(e,q\.x,q\.y\)\)\{[^}]*e\.glisses\.push/.test(src), "une goutte qui touche la pente glisse vers le noir");
assert.ok(/else if\(dansPente\(e,p\.x,p\.y\)\)\{[^}]*p\.tx=tn\.x/.test(src), "un flocon qui touche la pente glisse vers le noir");
console.log("idle-trou-meteo-canvas-v1: OK");
