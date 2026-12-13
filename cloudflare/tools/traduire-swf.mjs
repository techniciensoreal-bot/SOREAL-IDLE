/*
 * Traduit les textes d'un jeu Flash (menu « Énigmes », Norman 2026-12-13 : « traduis le jeu en français »).
 *   node cloudflare/tools/traduire-swf.mjs <jeu.swf> <traductions.json> <jeu-traduit.swf>
 * traductions.json : { "polices": { "<id du texte fixe>": id d'une police de remplacement }, "medailles": { "<id>": "description" }, "chaines": { "texte d'origine": "traduction" }, "fixes": { "<id du texte fixe>": ["ligne", …] }, "gauche": [ids alignés à gauche] }.
 * Trois sortes de textes sont traités : les chaînes des scripts (réserve de constantes), les textes fixes (DefineText) et le contenu des champs de texte. Les textes DESSINÉS ne sont pas touchés.
 * Les polices embarquées du jeu n'ont pas de lettres accentuées : les accents sont retirés. Le fichier d'origine n'est jamais modifié ; le résultat n'entre pas dans le dépôt.
 */
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";

const [entree, table, sortie] = process.argv.slice(2);
if (!entree || !table || !sortie) { console.error("usage : traduire-swf.mjs <jeu.swf> <traductions.json> <sortie.swf>"); process.exit(2); }
const T = JSON.parse(fs.readFileSync(table, "utf8"));
const sansAccents = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/Œ/g, "OE").replace(/’/g, "'");
const chaines = new Map(Object.entries(T.chaines || {}).map(([k, v]) => [k, sansAccents(v)]));
const vues = new Set(), fixesVus = new Set();

const fichier = fs.readFileSync(entree);
const signature = fichier.subarray(0, 3).toString();
const corps = signature === "CWS" ? zlib.inflateSync(fichier.subarray(8), { finishFlush: zlib.constants.Z_SYNC_FLUSH }) : fichier.subarray(8, fichier.readUInt32LE(4));

/* ---------- bits ---------- */
function lecteur(buf, pos) {
  let b = pos * 8;
  return {
    u(k) { let v = 0; for (let i = 0; i < k; i++, b++) v = v * 2 + ((buf[b >> 3] >> (7 - (b & 7))) & 1); return v; },
    s(k) { const v = this.u(k); return k && v >= 2 ** (k - 1) ? v - 2 ** k : v; },
    align() { b = Math.ceil(b / 8) * 8; },
    get octet() { return Math.ceil(b / 8); }
  };
}
function ecrivain() {
  const bits = [];
  return {
    u(v, k) { for (let i = k - 1; i >= 0; i--) bits.push(Math.floor(v / 2 ** i) & 1); },
    s(v, k) { this.u(v < 0 ? v + 2 ** k : v, k); },
    octets() { const o = Buffer.alloc(Math.ceil(bits.length / 8)); bits.forEach((x, i) => { if (x) o[i >> 3] |= 128 >> (i & 7); }); return o; }
  };
}
const passerRect = (r) => { const k = r.u(5); const v = [r.s(k), r.s(k), r.s(k), r.s(k)]; r.align(); return v; };
const passerMatrice = (r) => { if (r.u(1)) { const k = r.u(5); r.u(k); r.u(k); } if (r.u(1)) { const k = r.u(5); r.u(k); r.u(k); } const k = r.u(5); r.u(k); r.u(k); r.align(); };
const bitsPour = (v, signe) => { let k = signe ? 2 : 1; while (signe ? (v >= 2 ** (k - 1) || v < -(2 ** (k - 1))) : v >= 2 ** k) k++; return k; };

/* ---------- étiquettes ---------- */
function decouper(buf) {
  const l = [];
  let q = 0;
  while (q < buf.length - 1) {
    const debut = q, h = buf.readUInt16LE(q); q += 2;
    const code = h >> 6; let n = h & 63; const longue = n === 63;
    if (longue) { n = buf.readUInt32LE(q); q += 4; }
    l.push({ code, longue, brut: buf.subarray(debut, q + n), donnees: buf.subarray(q, q + n) });
    q += n;
  }
  return l;
}
function emballer(t, donnees) {
  if (donnees === t.donnees) return t.brut;
  const longue = t.longue || donnees.length >= 63;
  const h = Buffer.alloc(longue ? 6 : 2);
  h.writeUInt16LE((t.code << 6) | (longue ? 63 : donnees.length), 0);
  if (longue) h.writeUInt32LE(donnees.length, 2);
  return Buffer.concat([h, donnees]);
}

/* ---------- polices : lettre <-> glyphe et largeur ---------- */
const polices = {};
function lirePolice(t) {
  const d = t.donnees, id = d.readUInt16LE(0), f = d[2], nl = d[4];
  let o = 5 + nl;
  const ng = d.readUInt16LE(o); o += 2;
  const L = f & 8, base = o, taille = L ? 4 : 2;
  const dec = L ? d.readUInt32LE(base + ng * taille) : d.readUInt16LE(base + ng * taille);
  let cp = base + dec;
  const codes = [];
  for (let i = 0; i < ng; i++) { codes.push(f & 4 ? d.readUInt16LE(cp) : d[cp]); cp += f & 4 ? 2 : 1; }
  const largeurs = [];
  if (f & 0x80) { cp += 6; for (let i = 0; i < ng; i++) { largeurs.push(d.readInt16LE(cp)); cp += 2; } }
  const glyphe = new Map(codes.map((c, i) => [String.fromCharCode(c), i]));
  polices[id] = { codes, glyphe, largeurs, unite: t.code === 75 ? 20480 : 1024 };
}

/* ---------- textes fixes ---------- */
function texteFixe(t) {
  const d = t.donnees, id = d.readUInt16LE(0), traduit = T.fixes && T.fixes[String(id)];
  if (!traduit) return d;
  const r = lecteur(d, 2); passerRect(r); passerMatrice(r);
  let o = r.octet;
  const gb = d[o], ab = d[o + 1]; o += 2;
  const enTete = d.subarray(0, o - 2);
  const rgba = t.code === 33;
  let police = null, hauteur = 0;
  const lignes = [];
  while (d[o] !== 0) {
    const fl = d[o++], l = { fl, police: null, couleur: null, x: null, y: null, hauteur: null };
    if (fl & 8) { police = d.readUInt16LE(o); o += 2; l.police = police; }
    if (fl & 4) { l.couleur = d.subarray(o, o + (rgba ? 4 : 3)); o += rgba ? 4 : 3; }
    if (fl & 1) { l.x = d.readInt16LE(o); o += 2; }
    if (fl & 2) { l.y = d.readInt16LE(o); o += 2; }
    if (fl & 8) { hauteur = d.readUInt16LE(o); o += 2; l.hauteur = hauteur; }
    const n = d[o++], rb = lecteur(d, o);
    let largeur = 0, texte = "";
    for (let i = 0; i < n; i++) { const g = rb.u(gb); largeur += rb.s(ab); texte += String.fromCharCode(polices[police].codes[g]); }
    rb.align(); o = rb.octet;
    Object.assign(l, { texte, largeur, p: police, h: hauteur });
    lignes.push(l);
  }
  if (traduit.length !== lignes.length) throw new Error("texte fixe " + id + " : " + lignes.length + " ligne(s) attendue(s), " + traduit.length + " fournie(s)");
  fixesVus.add(String(id));
  const xs = lignes.filter((l) => l.x !== null).map((l) => l.x);
  const gauche = (T.gauche || []).includes(id) || (xs.length > 1 && Math.max(...xs) - Math.min(...xs) <= 40);
  const place = Math.max(...lignes.map((l) => l.largeur)) * 1.15;
  const neuves = lignes.map((l, i) => {
    const autre = T.polices && T.polices[String(id)];   /* la police d'origine ne contient que ses propres lettres : on peut en désigner une autre, complète */
    if (autre) { l.police = autre; l.p = autre; }
    const P = polices[l.p], texte = sansAccents(traduit[i]);
    const glyphes = [...texte].map((c) => {
      const g = P.glyphe.get(c);
      if (g === undefined) throw new Error("texte fixe " + id + " : la police n'a pas « " + c + " » (" + texte + ")");
      const brut = P.largeurs.length ? P.largeurs[g] * l.h / P.unite : (l.largeur / Math.max(1, l.texte.length));
      return { g, a: Math.round(brut) };
    });
    const largeur = glyphes.reduce((s, x) => s + x.a, 0);
    return { l, glyphes, largeur };
  });
  /* trop large : toutes les lignes du texte rétrécissent ensemble */
  const k = Math.min(1, ...neuves.map((n) => (n.largeur > place && n.largeur ? place / n.largeur : 1)));
  if (k < 1) for (const n of neuves) { n.glyphes.forEach((x) => { x.a = Math.round(x.a * k); }); n.largeur = n.glyphes.reduce((s, x) => s + x.a, 0); }
  let maxG = 0, minA = 0, maxA = 0;
  for (const n of neuves) for (const x of n.glyphes) { maxG = Math.max(maxG, x.g); minA = Math.min(minA, x.a); maxA = Math.max(maxA, x.a); }
  const ngb = bitsPour(maxG, false), nab = Math.max(bitsPour(maxA, true), bitsPour(minA, true));
  const morceaux = [enTete, Buffer.from([ngb, nab])];
  for (const n of neuves) {
    const l = n.l, i16 = (v) => { const b = Buffer.alloc(2); b.writeInt16LE(Math.max(-32768, Math.min(32767, v))); return b; };
    let fl = l.fl;
    const champs = [];
    if (fl & 8) champs.push(i16(T.polices && T.polices[String(id)] || l.police));
    if (fl & 4) champs.push(l.couleur);
    if (fl & 1) champs.push(i16(gauche ? l.x : l.x + Math.round((l.largeur - n.largeur) / 2)));
    if (fl & 2) champs.push(i16(l.y));
    if (fl & 8) champs.push(i16(Math.round(l.hauteur * k)));
    const w = ecrivain();
    for (const x of n.glyphes) { w.u(x.g, ngb); w.s(x.a, nab); }
    morceaux.push(Buffer.from([fl]), ...champs, Buffer.from([n.glyphes.length]), w.octets());
  }
  morceaux.push(Buffer.from([0]));
  return Buffer.concat(morceaux);
}

/* ---------- champs de texte ---------- */
const html = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function champTexte(t) {
  const d = t.donnees, r = lecteur(d, 2); passerRect(r);
  let o = r.octet;
  const f1 = d[o], f2 = d[o + 1]; o += 2;
  if (!(f1 & 0x80)) return d;
  if (f1 & 1) o += 2;
  if (f2 & 0x80) { while (d[o++]); }
  if (f1 & 1) o += 2;
  if (f1 & 4) o += 4;
  if (f1 & 2) o += 2;
  if (f2 & 0x20) o += 9;
  o = d.indexOf(0, o) + 1;
  const fin = d.indexOf(0, o), avant = d.subarray(o, fin).toString("utf8");
  let apres = avant;
  if (avant.startsWith("<")) apres = avant.replace(/>([^<>]+)</g, (m, x) => { const v = chaines.get(x); if (v === undefined) return m; vues.add(x); return ">" + html(v) + "<"; });
  else if (chaines.has(avant)) { apres = chaines.get(avant); vues.add(avant); }
  return apres === avant ? d : Buffer.concat([d.subarray(0, o), Buffer.from(apres, "utf8"), d.subarray(fin)]);
}

/* ---------- scripts : seule la réserve de constantes est réécrite (les sauts et les longueurs de fonctions restent justes si elle est en tête du bloc) ---------- */

function actions(bloc) {
  if (bloc[0] !== 0x88) return bloc;
  const n = bloc.readUInt16LE(1), nb = bloc.readUInt16LE(3);
  const liste = bloc.subarray(5, 3 + n).toString("utf8").split("\0").slice(0, nb);
  let change = false;
  const neuve = liste.map((s) => { const v = chaines.get(s); if (v === undefined) return s; vues.add(s); change = true; return v; });
  if (!change) return bloc;
  const texte = Buffer.from(neuve.join("\0") + "\0", "utf8");
  if (texte.length + 2 > 65535) throw new Error("réserve de constantes trop grande");
  const h = Buffer.alloc(5);
  h[0] = 0x88; h.writeUInt16LE(texte.length + 2, 1); h.writeUInt16LE(nb, 3);
  return Buffer.concat([h, texte, bloc.subarray(3 + n)]);
}

function traiter(t) {
  const d = t.donnees;
  if (t.code === 11 || t.code === 33) return emballer(t, texteFixe(t));
  if (t.code === 37) return emballer(t, champTexte(t));
  if (t.code === 12) { const a = actions(d); return emballer(t, a === d ? d : a); }
  if (t.code === 59) { const bloc = d.subarray(2), a = actions(bloc); return emballer(t, a === bloc ? d : Buffer.concat([d.subarray(0, 2), a])); }
  if (t.code === 39) {
    const dedans = decouper(d.subarray(4)), neufs = dedans.map(traiter);
    if (neufs.every((x, i) => x === dedans[i].brut)) return t.brut;
    return emballer(t, Buffer.concat([d.subarray(0, 4), ...neufs, Buffer.from([0, 0])].slice(0, -1)));
  }
  return t.brut;
}

let p = Math.ceil((5 + (corps[0] >> 3) * 4) / 8) + 4;
const etiquettes = decouper(corps.subarray(p));
const tout = (l) => { for (const t of l) { if (t.code === 75 || t.code === 48) lirePolice(t); if (t.code === 39) tout(decouper(t.donnees.subarray(4))); } };
tout(etiquettes);
const nouveau = Buffer.concat([corps.subarray(0, p), ...etiquettes.map(traiter)]);
const fin = nouveau.length >= 2 && nouveau.readUInt16LE(nouveau.length - 2) === 0 ? nouveau : Buffer.concat([nouveau, Buffer.from([0, 0])]);
const entete = Buffer.alloc(8);
entete.write("CWS"); entete[3] = fichier[3]; entete.writeUInt32LE(fin.length + 8, 4);
fs.writeFileSync(sortie, Buffer.concat([entete, zlib.deflateSync(fin, { level: 9 })]));
const absentes = [...chaines.keys()].filter((k) => !vues.has(k)), fixesAbsents = Object.keys(T.fixes || {}).filter((k) => !fixesVus.has(k));
console.log("chaînes traduites : " + vues.size + " / " + chaines.size + " ; textes fixes : " + fixesVus.size + " / " + Object.keys(T.fixes || {}).length);
if (absentes.length) console.log("chaînes introuvables :\n  " + absentes.join("\n  "));
if (fixesAbsents.length) console.log("textes fixes introuvables : " + fixesAbsents.join(", "));

/* descriptions des médailles (liste « medailles.json » à côté du jeu) : traduites à côté du jeu traduit ; les NOMS ne changent jamais (le jeu débloque par le nom). Le « 07 - » du niveau est gardé. */
const listeMedailles = path.join(path.dirname(entree), "medailles.json");
if (T.medailles && fs.existsSync(listeMedailles)) {
  const liste = JSON.parse(fs.readFileSync(listeMedailles, "utf8"));
  let n = 0;
  for (const m of liste) {
    const v = T.medailles[String(m.medal_id)];
    if (!v) continue;
    m.medal_description = (/^\w+ - /.exec(m.medal_description) || [""])[0] + sansAccents(v);
    n += 1;
  }
  fs.writeFileSync(path.join(path.dirname(sortie), "medailles.json"), JSON.stringify(liste));
  console.log("médailles traduites : " + n + " / " + liste.length);
}
