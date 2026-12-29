/*
 * Comptes reconnus par le jeu (audit 2026-12-29, Norman : « corrige pour les adresses ») : le dépôt est public et le moteur local est téléchargeable, donc AUCUNE adresse e-mail ici, seulement son empreinte
 * SHA-256 de « soreal-idle|adresse en minuscules ». Ajouter un compte : node -e "console.log(require('crypto').createHash('sha256').update('soreal-idle|'+ADRESSE).digest('hex'))".
 * SHA-256 écrit à la main : le moteur est synchrone (serveur ET navigateur), crypto.subtle ne l'est pas.
 */
export const IDLE_ADMIN_EMPREINTES_V1 = [
  "1a1a592dc07c43a425aa672ae50b97e7a72c4ea7daf0183d3f6ddf444a273259"
];
export const IDLE_DEV_EMPREINTES_V1 = [
  "1a1a592dc07c43a425aa672ae50b97e7a72c4ea7daf0183d3f6ddf444a273259",
  "2b24fef2cbd49cd8c49f97df5a2ebe02a99cf41fa08fdb9c6378a3a851d28d50",
  "7412abf8a5c3f8e4415f298d42a0a2a4ecdb13a304e72af2333f2d3d25d6a2b8",
  "f3cefff3799ccfa5c9b6133b76ab49679144dc12016a8fc788582cc259494d00",
  "b60542312882fb083ed69eec4e9e6edfe36c7eaa3a45716e030531ad31b06433"
];

const K = [];
const H0 = [];
for (let n = 2, i = 0; i < 64; n += 1) {
  let premier = true;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) { premier = false; break; }
  if (!premier) continue;
  if (i < 8) H0.push((Math.pow(n, 1 / 2) % 1) * 4294967296 >>> 0);
  K.push((Math.pow(n, 1 / 3) % 1) * 4294967296 >>> 0);
  i += 1;
}

export function sha256HexV1(texte) {
  const octets = Array.from(new TextEncoder().encode(String(texte)));
  const bits = octets.length * 8;
  octets.push(128);
  while (octets.length % 64 !== 56) octets.push(0);
  for (let i = 7; i >= 0; i -= 1) octets.push(Math.floor(bits / Math.pow(256, i)) % 256);
  const h = H0.slice();
  const w = new Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let bloc = 0; bloc < octets.length; bloc += 64) {
    for (let t = 0; t < 64; t += 1) {
      if (t < 16) w[t] = ((octets[bloc + 4 * t] << 24) | (octets[bloc + 4 * t + 1] << 16) | (octets[bloc + 4 * t + 2] << 8) | octets[bloc + 4 * t + 3]) | 0;
      else w[t] = (w[t - 16] + (rot(w[t - 15], 7) ^ rot(w[t - 15], 18) ^ (w[t - 15] >>> 3)) + w[t - 7] + (rot(w[t - 2], 17) ^ rot(w[t - 2], 19) ^ (w[t - 2] >>> 10))) | 0;
    }
    let [a, b, c, d, e, f, g, k] = h;
    for (let t = 0; t < 64; t += 1) {
      const t1 = (k + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      k = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, k].forEach((v, i) => { h[i] = (h[i] + v) | 0; });
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
}

export const empreinteEmailV1 = (email) => sha256HexV1("soreal-idle|" + String(email || "").trim().toLowerCase());
export const estEmailAdminV1 = (email) => Boolean(email) && IDLE_ADMIN_EMPREINTES_V1.includes(empreinteEmailV1(email));
export const estEmailDevV1 = (email) => Boolean(email) && IDLE_DEV_EMPREINTES_V1.includes(empreinteEmailV1(email));
