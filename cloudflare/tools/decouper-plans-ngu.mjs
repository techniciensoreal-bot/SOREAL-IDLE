/*
 * Plans du décor de jour du NGU : découpe les plantes dans la peinture elle-même (fond-ngu-jour-v2.webp) pour les reposer par-dessus les animaux, qui passent ainsi derrière.
 * Coordonnées en pixels dans la bande du bas (1536 x 1100, à partir de la ligne 1588). Usage : node cloudflare/tools/decouper-plans-ngu.mjs (ffmpeg requis).
 */
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const L = 1536, H = 1100, Y0 = 1588;
const rgb = execFileSync("ffmpeg", ["-v", "error", "-i", "cloudflare/public/img/fond-ngu-jour-v2.webp", "-vf", `crop=${L}:${H}:0:${Y0}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 26 });
const lum = (i) => 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2];

/* Bord « herbe » : la ligne droite d'un contour devient une suite de brins. */
function herbe(points) {
  const out = [];
  points.forEach(([x1, y1], k) => {
    const [x2, y2] = points[(k + 1) % points.length];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 11));
    for (let j = 0; j < n; j++) {
      const bord = (x1 <= 0 && x2 <= 0) || (x1 >= L && x2 >= L) || (y1 >= H && y2 >= H);
      const h = Math.abs(Math.sin((k + 1) * 37.1 + j * 12.9) * 43758.5) % 1;
      out.push([x1 + ((x2 - x1) * j) / n + (bord ? 0 : (h - 0.5) * 8), y1 + ((y2 - y1) * j) / n + (bord ? 0 : j % 2 ? -2 - h * h * 22 : 2)]);
    }
  });
  return out;
}
function dedans(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}

const PLANS = {
  milieu: {
    massifs: [
      [[0, 745], [60, 728], [120, 762], [200, 790], [300, 782], [345, 830], [300, 882], [150, 872], [0, 862]],
      [[388, 838], [420, 800], [462, 768], [505, 782], [528, 760], [575, 795], [600, 838], [588, 876], [640, 902], [615, 938], [520, 930], [428, 902]],
      [[1185, 765], [1205, 692], [1262, 652], [1322, 640], [1380, 604], [1432, 642], [1502, 612], [1536, 620], [1536, 792], [1384, 805], [1255, 792]],
    ],
    sombres: [[860, 690, 1010, 775, 120]],
  },
  devant: {
    massifs: [
      [[0, 805], [45, 822], [102, 900], [132, 866], [165, 832], [212, 850], [214, 902], [206, 942], [232, 975], [302, 988], [322, 1012], [300, 1042], [352, 1100], [0, 1100]],
      [[340, 1100], [350, 1052], [422, 1018], [482, 1042], [562, 1000], [602, 950], [662, 968], [702, 940], [762, 976], [802, 956], [862, 1000], [902, 1042], [962, 990], [1002, 932], [1062, 912], [1102, 950], [1150, 992], [1150, 1100]],
      [[1140, 1100], [1140, 992], [1182, 936], [1232, 910], [1302, 898], [1372, 915], [1422, 952], [1442, 928], [1502, 880], [1536, 850], [1536, 1100]],
    ],
    sombres: [[1240, 720, 1536, 955, 105], [700, 850, 920, 985, 100], [1040, 850, 1200, 960, 100], [0, 800, 340, 1000, 90]],
  },
};

for (const [nom, plan] of Object.entries(PLANS)) {
  const a = new Uint8Array(L * H);
  const polys = plan.massifs.map(herbe);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x;
    if (polys.some((p) => dedans(p, x + 0.5, y + 0.5))) a[i] = 255;
    else for (const [x1, y1, x2, y2, s] of plan.sombres) if (x >= x1 && x < x2 && y >= y1 && y < y2 && lum(i) < s) a[i] = Math.min(255, (s - lum(i)) * 22);
  }
  const out = Buffer.alloc(L * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const i = y * L + x;
    let s = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += a[Math.max(0, Math.min(H - 1, y + dy)) * L + Math.max(0, Math.min(L - 1, x + dx))];
    out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = Math.round(s / 9);
  }
  const brut = join(tmpdir(), `ngu-plan-${nom}.raw`);
  writeFileSync(brut, out);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${L}x${H}`, "-i", brut, "-c:v", "libwebp", "-quality", "86", `cloudflare/public/img/ngu-plan-${nom}-v1.webp`]);
  unlinkSync(brut);
}
