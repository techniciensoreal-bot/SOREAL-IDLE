/*
 * Serveur LOCAL de développement (2026-09-25) : sert cloudflare/public tel quel et branche /api/v1/call sur le VRAI moteur (runSorealIdleOperation,
 * base SQLite en mémoire) — l'interface complète tourne donc en local, sans session ni déploiement, pour reproduire un bug ou vérifier un écran.
 *
 *   node cloudflare/tools/local-dev-server.mjs            (port 8799, variable PORT pour en changer ; LATENCE_MS=400 simule la latence réelle)
 *   puis ouvrir http://localhost:8799/, exécuter dans la console  sessionStorage.setItem('soreal_idle_session_v1','local'); location.reload()
 *
 * PARTIE_B=1 : les appels passent par le vrai coordinateur avec une session réelle et la partie B (celle des essais) préparée ; PARTIE_B_OPTIONS='{"magie":1e5,...}' = options de preparerPartieTestSorealIdle
 * (par défaut : boss 100, 1e18 d'Or, tous les systèmes débloqués). Sert à reproduire un bug de synchro (rituels, combats) avec un joueur « débloqué ».
 *
 * POST /debug/js (local uniquement) exécute du JS avec { sql, run, user, db } pour préparer un état (ex. modifier la ligne joueur).
 * Les médias R2 (images) n'existent pas en local : ils répondent 404.
 * SCUMMVM_DOSSIER=<dossier> : /api/idle/scummvm/* est servi depuis <dossier>/scummvm/… (miroir du préfixe R2 « scummvm/ », même route que le Worker : idle-scummvm-v1.js ; remplir ce dossier avec
 *   node cloudflare/tools/scummvm-envoyer.mjs … --local <dossier>), avec requêtes partielles (Range).
 */
import http from "node:http";
import { gunzipSync } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const REPO = fileURLToPath(new URL("../../", import.meta.url));
const { SorealIdleCoordinatorV1 } = await import(pathToFileURL(REPO + "cloudflare/src/index-idle-coordinator-v1.js").href);
const { runSorealIdleOperation } = await import(pathToFileURL(REPO + "cloudflare/src/idle-sqlite-runtime.js").href);
const { exporterPourMoteurLocalV1, recevoirDuMoteurLocalV1, textesPourMoteurLocalV1 } = await import(pathToFileURL(REPO + "cloudflare/src/idle-local-sync-v1.js").href);
const { traduireReponseV1 } = await import(pathToFileURL(REPO + "cloudflare/src/idle-traductions-v1.js").href);
const { allegerCataloguesV1 } = await import(pathToFileURL(REPO + "cloudflare/src/idle-catalogues-v1.js").href);

const db = new DatabaseSync(":memory:");
const sql = { exec(q, ...b) { const st = db.prepare(q); if (/^\s*(select|pragma|with)/i.test(q)) return st.all(...b); st.run(...b); return []; } };
db.exec("CREATE TABLE IF NOT EXISTS legacy_rows(source_key TEXT,row_index INTEGER,values_json TEXT,imported_at INTEGER)");
const coord = new SorealIdleCoordinatorV1({ storage: { sql } }, {});
for (let i = 0; i < 15; i += 1) sql.exec("INSERT INTO migration_sources(source_key,status) VALUES(?,?)", "idle:s" + i, "DONE");
const HEADERS_ = ["ID","Nom","Niveau","XP","Énergie","Énergie max","Prod/s","Force","Endurance","Organisation","Puissance","Boss actuel","PV boss","PV boss max","Boss vaincus","Dernière synchro","Public","Rang","Email principal","Email connexion","Pièces","Inventaire JSON","Équipement JSON","Améliorations JSON","Renaissances","Essence renaissance","PV joueur","PV joueur max","KO jusqu'à","Zone aventure","Progression aventure JSON","Points aventure","Dernière action aventure","Matériaux","Collection JSON","Date début","Capacité inventaire","Stats JSON"];
const feuille = (nom, lignes) => lignes.forEach((l, i) => sql.exec("INSERT INTO idle_catalog(sheet_name,row_index,row_json,updated_at) VALUES(?,?,?,?)", nom, i + 1, JSON.stringify(l), Date.now()));
feuille("JOUEURS", [HEADERS_]);
feuille("IDLE_BOUTIQUE", [["Type", "CoutBase", "Croissance", "BonusParNiveau"], ["production", 20, 1.6, 1], ["capacite", 20, 1.6, 1], ["puissance", 20, 1.6, 1]]);
/* Pour être administrateur en local : mettre son adresse dans cloudflare/tools/compte-local.txt (fichier ignoré par git). */
let adresseLocale = "joueur@soreal.test";
try { adresseLocale = fs.readFileSync(new URL("./compte-local.txt", import.meta.url), "utf8").trim() || adresseLocale; } catch (_e) { /* pas de fichier : compte ordinaire */ }
const user = { email: adresseLocale, emailConnexion: adresseLocale, emails: [adresseLocale], prenom: "Norman", idleGoogle: true };

let TOK = null;
if (process.env.PARTIE_B) {
  const tk = coord.createLaunchTicketV1({ source: "tv", user });
  TOK = coord.consumeLaunchTicketV1(tk.ticket).sessionToken;
  const op = (o, ...a) => coord.runStandaloneSessionOperationV1({ sessionToken: TOK, operation: o, args: [TOK, ...a] });
  op("obtenirEtatSorealIdle"); op("definirPartieDevSorealIdle", "b"); op("obtenirEtatSorealIdle");
  const options = Object.assign({ boss: 100, or: 1e18, systemes: true }, JSON.parse(process.env.PARTIE_B_OPTIONS || "{}"));
  console.log("partie B préparée :", JSON.stringify(op("preparerPartieTestSorealIdle", options).applique));
  /* PARTIE_B_PATCH : JSON fusionné dans les stats du joueur APRÈS la préparation (banc d'essai local uniquement, jamais déployé).
     Sert à atteindre des états que preparerPartieTestSorealIdle ne couvre pas : niveaux d'entraînement de base (rangs 2 à 5),
     Entraînement avancé débloqué, puissance d'Aventure pour les Titans...  Exemple :
     PARTIE_B_PATCH='{"entrainementBase":{"skills":{"attaque_passive":{"level":50000}}}}'
     Raccourci : {"__btNiveau": 50000} met ce niveau sur les 12 compétences d'entraînement de base. */
  const patch = process.env.PARTIE_B_PATCH ? JSON.parse(process.env.PARTIE_B_PATCH) : null;
  if (patch) {
    const fusion = (cible, src) => {
      for (const [k, v] of Object.entries(src)) {
        if (v && typeof v === "object" && !Array.isArray(v)) { if (!cible[k] || typeof cible[k] !== "object") cible[k] = {}; fusion(cible[k], v); }
        else cible[k] = v;
      }
      return cible;
    };
    const lignes = sql.exec("SELECT row_index,row_json FROM idle_catalog WHERE sheet_name='JOUEURS' ORDER BY row_index");
    const colStats = HEADERS_.length;                       // « Stats JSON » est la dernière colonne
    let touche = 0;
    for (const l of lignes) {
      const cells = JSON.parse(l.row_json);
      if (!cells || cells[0] === "ID" || !cells[colStats - 1]) continue;   // en-tête ou ligne vide
      const stats = JSON.parse(cells[colStats - 1]);
      const niveau = Number(patch.__btNiveau);
      if (Number.isFinite(niveau) && stats.entrainementBase && stats.entrainementBase.skills) {
        for (const comp of Object.values(stats.entrainementBase.skills)) { comp.level = niveau; comp.cap = Math.max(Number(comp.cap) || 0, niveau * 2); }
      }
      const reste = Object.assign({}, patch); delete reste.__btNiveau;
      fusion(stats, reste);
      cells[colStats - 1] = JSON.stringify(stats);
      sql.exec("UPDATE idle_catalog SET row_json=?,updated_at=? WHERE sheet_name='JOUEURS' AND row_index=?", JSON.stringify(cells), Date.now(), l.row_index);
      touche += 1;
    }
    console.log("patch appliqué à", touche, "ligne(s) de JOUEURS");
    op("obtenirEtatSorealIdle");
  }
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2", ".wasm": "application/wasm", ".swf": "application/x-shockwave-flash", ".png": "image/png", ".m4a": "audio/mp4" };
const ROOT = REPO + "cloudflare/public";
const port = Number(process.env.PORT || 8799);

/* Images (boss, joueur, objets, zones…) : en local il n'y a pas de R2. Les routes /api/idle/media/* sont relayées vers la production (lecture seule, publiques) pour voir les vraies images ; MEDIA_PROD=0 pour couper. */
const MEDIA_PROD = process.env.MEDIA_PROD === "0" ? "" : (process.env.MEDIA_PROD || "https://soreal-idle.technicien-soreal.workers.dev");
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const aliasScummvm = process.env.SCUMMVM_DOSSIER ? (await import(pathToFileURL(REPO + "cloudflare/src/idle-scummvm-v1.js").href)).idleScummvmAliasV1(url.pathname) : null;
  if (aliasScummvm) url.pathname = aliasScummvm;
  if (process.env.SCUMMVM_DOSSIER && (req.method === "GET" || req.method === "HEAD") && url.pathname.startsWith("/api/idle/scummvm/")) {
    const { idleScummvmCleV1 } = await import(pathToFileURL(REPO + "cloudflare/src/idle-scummvm-v1.js").href);
    const { idleScummvmFormeJetonV1 } = await import(pathToFileURL(REPO + "cloudflare/src/idle-scummvm-acces-v1.js").href);
    /* En local aucun contrôle de compte : tout jeton est accepté, on retire simplement le premier segment s'il en a la forme (production : idle-scummvm-acces-v1.js, route 404 sans jeton valide). L'interrupteur reste le maître : le miroir doit contenir scummvm/ouvert. */
    let reste = url.pathname.slice("/api/idle/scummvm/".length);
    const premier = reste.split("/")[0];
    if (premier === "local.local" || idleScummvmFormeJetonV1(premier)) reste = reste.slice(premier.length + 1);
    const cle = idleScummvmCleV1(reste);
    const fichier = cle ? path.join(process.env.SCUMMVM_DOSSIER, cle) : "";
    if (!cle || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) { res.writeHead(cle ? 404 : 400); res.end("scummvm : introuvable"); return; }
    const taille = fs.statSync(fichier).size;
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ""));
    const type = TYPES[path.extname(fichier).toLowerCase()] || "application/octet-stream";
    if (m && (m[1] !== "" || m[2] !== "")) {
      const debut = m[1] === "" ? Math.max(0, taille - Number(m[2])) : Number(m[1]);
      const fin = m[1] === "" || m[2] === "" ? taille - 1 : Math.min(Number(m[2]), taille - 1);
      res.writeHead(206, { "content-type": type, "accept-ranges": "bytes", "content-range": "bytes " + debut + "-" + fin + "/" + taille, "content-length": fin - debut + 1, "cache-control": "no-cache" });
      if (req.method === "HEAD") res.end(); else fs.createReadStream(fichier, { start: debut, end: fin }).pipe(res);
      return;
    }
    res.writeHead(200, { "content-type": type, "accept-ranges": "bytes", "content-length": taille, "cache-control": "no-cache" });
    if (req.method === "HEAD") res.end(); else fs.createReadStream(fichier).pipe(res);
    return;
  }
  /* Accès à ScummVM : en local le compte est toujours autorisé (jeton factice) tant que le miroir contient l'interrupteur scummvm/ouvert ; sinon fermé comme en production. */
  if (process.env.SCUMMVM_DOSSIER && req.method === "POST" && url.pathname === "/api/v1/scummvm-acces") {
    const ouvert = fs.existsSync(path.join(process.env.SCUMMVM_DOSSIER, "scummvm", "ouvert"));
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify(ouvert ? { ok: true, autorise: true, jeton: "local.local", expire: Math.floor(Date.now() / 1000) + 86400 } : { ok: true, autorise: false }));
    return;
  }
  if (MEDIA_PROD && req.method === "GET" && url.pathname.startsWith("/api/idle/media/")) {
    try {
      const r = await fetch(MEDIA_PROD + url.pathname + url.search);
      const corps = Buffer.from(await r.arrayBuffer());
      res.writeHead(r.status, { "content-type": r.headers.get("content-type") || "application/octet-stream", "cache-control": "public, max-age=300", "access-control-allow-origin": "*" });
      res.end(corps);
    } catch (e) { res.writeHead(502); res.end("relais media indisponible"); }
    return;
  }
  /* Jeu local : export au démarrage et réception de la progression (mêmes modules que le Worker de production). */
  if (url.pathname === "/api/v1/local/export" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(TOK ? exporterPourMoteurLocalV1(coord, TOK, url.searchParams.get("appareil") || "") : { ok: false, error: "IDLE_SESSION_REQUIRED" }));
    return;
  }
  if (url.pathname === "/api/v1/local/textes" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(TOK ? { ok: true, textes: textesPourMoteurLocalV1(coord) } : { ok: false, error: "IDLE_SESSION_REQUIRED" }));
    return;
  }
  if (url.pathname === "/api/v1/local/push" && req.method === "POST") {
    const morceaux = [];
    req.on("data", (c) => { morceaux.push(c); });
    req.on("end", () => {
      /* Envoi compressé (gzip) comme en production. */
      let octets = Buffer.concat(morceaux);
      if (octets[0] === 0x1f && octets[1] === 0x8b) octets = gunzipSync(octets);
      const corps = octets.toString("utf8");
      res.writeHead(200, { "content-type": "application/json" });
      let p = {}; try { p = JSON.parse(corps || "{}"); } catch (_) {}
      p.sessionToken = TOK;
      res.end(JSON.stringify(TOK ? recevoirDuMoteurLocalV1(coord, p) : { ok: false, error: "IDLE_SESSION_REQUIRED" }));
    });
    return;
  }
  if (url.pathname === "/api/v1/call" && req.method === "POST") {
    let corps = "";
    req.on("data", (c) => { corps += c; });
    req.on("end", () => {
      try {
        const { operation, args, catalogHashes, langue } = JSON.parse(corps || "{}");
        const a2 = Array.isArray(args) ? args.slice() : []; if (TOK) a2[0] = TOK; const resultat = allegerCataloguesV1(TOK ? coord.runStandaloneSessionOperationV1({ sessionToken: TOK, operation, args: a2, langue }) : traduireReponseV1(runSorealIdleOperation(sql, operation, args || [], user), langue, sql), catalogHashes);
        /* LATENCE_MS : simule le réseau + le serveur réel (en local tout répond en quelques ms, et les bugs de synchronisation n'apparaissent jamais). */
        const corpsReponse = JSON.stringify(resultat);
        setTimeout(() => {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(corpsReponse);
        }, Math.max(0, Number(process.env.LATENCE_MS) || 0));
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: String(e && e.message || e) }));
      }
    });
    return;
  }
  /* /jouer : ouvre le jeu COMPLET en local dans n'importe quel navigateur (Chrome, navigateur intégré de Claude…) sans rien taper dans la console : la session locale est posée puis on arrive sur le jeu (joueur neuf : intro, tutoriel…). /jouer?neuf=1 efface aussi la partie gardée par ce navigateur. */
  if (url.pathname === "/jouer" && req.method === "GET") {
    const neuf = url.searchParams.get("neuf") === "1";
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end("<!doctype html><meta charset=utf-8><title>SOREAL NGU IDLE (local)</title><body style='background:#0b0f18;color:#cfe;font:16px system-ui;padding:24px'>Ouverture du jeu local…<script>(async function(){try{sessionStorage.setItem('soreal_idle_session_v1','local');" + (neuf ? "try{var bases=await indexedDB.databases();bases.forEach(function(b){if(/soreal/i.test(b.name||''))indexedDB.deleteDatabase(b.name);});Object.keys(localStorage).forEach(function(k){if(/^soreal|^sorealIdle/.test(k))localStorage.removeItem(k);});}catch(e){}" : "") + "}catch(e){}location.replace('/');})();</script>");
    return;
  }
  if (url.pathname === "/debug/js" && req.method === "POST") {
    let corps = "";
    req.on("data", (c) => { corps += c; });
    req.on("end", async () => {
      try {
        const fn = new Function("sql", "run", "user", "db", "return (async()=>{" + corps + "})()");
        const r = await fn(sql, runSorealIdleOperation, user, db);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, r }));
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: String(e && e.stack || e) }));
      }
    });
    return;
  }
  let p = url.pathname === "/" ? "/index.html" : url.pathname;
  const fichier = path.join(ROOT, decodeURIComponent(p));
  if (!fichier.startsWith(path.resolve(ROOT)) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) {
    res.writeHead(404); res.end("not found"); return;
  }
  /* Banc de mesure seulement (jamais déployé) : autorise le profileur d'échantillonnage de la page (API JS Self-Profiling) pour attribuer le temps du fil principal fonction par fonction. */
  res.writeHead(200, { "content-type": TYPES[path.extname(fichier)] || "application/octet-stream", "cache-control": "no-store", "document-policy": "js-profiling" });
  fs.createReadStream(fichier).pipe(res);
}).listen(port, () => console.log("SOREAL IDLE local sur http://localhost:" + port));
