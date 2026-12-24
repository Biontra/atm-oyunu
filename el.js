// Müşterinin eli: parçalar üst üste dizilmez, tek bir yumuşak yüzey olarak hesaplanır (uzaklık alanı + yüzey ağı).
// Avuç +y, parmak uçları +z yönünde. Her parmağın kapanışı ayrı bir morf hedefidir.
import { kumasla, tenle } from "./ten.js";
import * as T from "three";
import { koy, sekil } from "./parca.js";
const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), gecis = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const karis = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }; // yumuşak birleşim
const oy = (a, b, k) => -karis(-a, b, k); // a'dan b'yi yumuşakça oyar
function koni(p, a, b, ra, rb) { // uçları farklı kalınlıkta boğum
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], t = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
}
const elips = (p, m, r) => { const k = Math.hypot((p[0] - m[0]) / r[0], (p[1] - m[1]) / r[1], (p[2] - m[2]) / r[2]); return (k - 1) * Math.min(...r); };
// Karakterlerle aynı dil: üç tombul parmak ve başparmak. x, dip z, boğum z, uç z, kalınlık
const PARMAK = [[-.44, .2, .5, .74, .212], [0, .27, .62, .9, .225], [.44, .2, .53, .79, .212]];
const parmakUzak = (p, [x, a, b, c, r]) => karis(koni(p, [x, 0, a], [x * 1.1, .03, b], r, r), koni(p, [x * 1.1, .03, b], [x * 1.14, .1, c], r, r * .97), .06);
const BAS = [[.38, 0, -.52], [.86, .09, -.32], [1.04, .19, -.05]];
function uzak(p) {
  let avuc = 9; for (const [x, a] of PARMAK) avuc = karis(avuc, koni(p, [x * .62, 0, -.62], [x, 0, a], .33, .25), .24);
  avuc = karis(avuc, elips(p, [0, -.02, -.3], [.66, .3, .56]), .2); avuc = oy(avuc, elips(p, [0, .66, -.12], [.5, .46, .46]), .2); // dolgun avuç, ortası çukur
  avuc = karis(avuc, koni(p, [0, 0, -1.7], [0, 0, -.8], .34, .34), .2); // bilek
  avuc = karis(avuc, karis(koni(p, BAS[0], BAS[1], .22, .21), koni(p, BAS[1], BAS[2], .21, .2), .08), .16);
  let par = 9; for (const q of PARMAK) par = Math.min(par, parmakUzak(p, q)); return karis(avuc, par, .1);
}
function yuzey(f, alt, ust, h) { // yüzey ağları (surface nets)
  const N = alt.map((a, i) => Math.ceil((ust[i] - a) / h) + 1), [nx, ny, nz] = N, v = new Float32Array(nx * ny * nz), ad = [1, nx, nx * ny], yer = new Int32Array(v.length).fill(-1), P = [], I = [];
  for (let z = 0, q = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, q++) v[q] = f([alt[0] + x * h, alt[1] + y * h, alt[2] + z * h]);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const q = x + y * nx + z * ad[2]; let n = 0, sx = 0, sy = 0, sz = 0;
    for (let a = 0; a < 3; a++) for (let k = 0; k < 4; k++) { const u = (a + 1) % 3, w = (a + 2) % 3, o = [0, 0, 0]; o[u] = k & 1; o[w] = k >> 1; const i = q + o[0] + o[1] * ad[1] + o[2] * ad[2], A = v[i], B = v[i + ad[a]]; if (A < 0 === B < 0) continue; o[a] = A / (A - B); sx += o[0]; sy += o[1]; sz += o[2]; n++; }
    if (n) { yer[q] = P.length / 3; P.push(alt[0] + (x + sx / n) * h, alt[1] + (y + sy / n) * h, alt[2] + (z + sz / n) * h); }
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const q = x + y * nx + z * ad[2];
    for (let a = 0; a < 3; a++) { const ic = v[q] < 0; if (ic === v[q + ad[a]] < 0) continue; const U = ad[(a + 1) % 3], W = ad[(a + 2) % 3], A = yer[q], B = yer[q - U], C = yer[q - U - W], D = yer[q - W]; ic ? I.push(A, B, C, A, C, D) : I.push(A, C, B, A, D, C); } }
  return { P, I };
}
let hazir; // geometri bir kez hesaplanır
function geometri() {
  if (hazir) return hazir; const { P, I } = yuzey(uzak, [-.95, -.55, -1.75], [1.35, .6, 1.25], .05), n = P.length / 3, N = new Float32Array(P.length), R = new Float32Array(P.length), e = .004, p = [0, 0, 0];
  const egim = q => { const a = [0, 1, 2].map(i => { const u = [...q], w = [...q]; u[i] += e; w[i] -= e; return uzak(u) - uzak(w); }), l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  for (let i = 0; i < n; i++) { for (let t = 0; t < 2; t++) { p[0] = P[i * 3]; p[1] = P[i * 3 + 1]; p[2] = P[i * 3 + 2]; const g = egim(p), d = uzak(p); for (let k = 0; k < 3; k++) P[i * 3 + k] -= g[k] * d; }
    const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], g = egim(q); N.set(g, i * 3);
    let ara = 0; for (const m of [.08, .18, .32]) ara += Math.max(0, m - uzak(q.map((x, k) => x + g[k] * m))) * .9; ara = kis(ara, 0, .5); // aralara sıcak, yumuşak gölge
    const uc = gecis(.62, .95, Math.max(q[2], q[0] > .8 ? .5 + q[2] * 2 : 0)) * .07; R.set([1 - ara * .34, 1 - ara * .8 - uc, 1 - ara * .92 - uc], i * 3); }
  const g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(R, 3));
  // Kapanış: her parmak dibinden ve boğumundan yukarı kıvrılır, son hedef başparmaktır
  const don = (q, m, y0, z0, a) => { const c = Math.cos(a), s = Math.sin(a), y = q[1] - y0, z = q[2] - z0; q[1] = y0 + y * c + z * s; q[2] = z0 - y * s + z * c; const u = m[1], w = m[2]; m[1] = u * c + w * s; m[2] = -u * s + w * c; };
  const mp = [], mn = []; for (let j = 0; j < 4; j++) { const A = new Float32Array(P), B = new Float32Array(N);
    for (let i = 0; i < n; i++) { const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], m = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
      if (j < 3) { let en = 0, d0 = 9; PARMAK.forEach((x, t) => { const d = parmakUzak(q, x); if (d < d0) { d0 = d; en = t; } }); if (en !== j || q[2] < .05) continue; const pay = gecis(-.06, .16, Math.min(koni(q, BAS[0], BAS[1], .22, .21), koni(q, BAS[1], BAS[2], .21, .2)) - d0); if (!pay) continue; /* başparmak dibi yırtılmasın */ const [, a, b] = PARMAK[j]; don(q, m, .03, b, gecis(b - .13, b + .13, q[2]) * 1.45 * pay); don(q, m, 0, a, gecis(a - .14, a + .22, P[i * 3 + 2]) * 1.15 * pay); }
      else { const w = gecis(.42, .86, q[0]) * gecis(-.62, -.2, q[2]); if (!w) continue; q[0] -= w * .34; q[1] += w * .34; q[2] += w * .1; }
      A.set(q, i * 3); B.set(m, i * 3); }
    mp.push(new T.BufferAttribute(A, 3)); mn.push(new T.BufferAttribute(B, 3)); }
  g.morphAttributes.position = mp; g.morphAttributes.normal = mn; return hazir = g;
}
export function el() {
  const g = new T.Group(), ten = tenle(new T.MeshStandardMaterial({ color: "#e3ab84", vertexColors: true })), kol = kumasla(new T.MeshStandardMaterial({ color: "#d98a2b" })), manset = new T.MeshStandardMaterial({ color: "#f6efd9", roughness: .8 });
  const e = new T.Mesh(geometri(), ten); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; g.el = new T.Group(); g.el.position.z = -.95; e.position.z = .95; g.el.add(e); g.add(g.el);
  const donel = (n, m) => { const q = koy(sekil(new T.LatheGeometry(n.map(([r, y]) => new T.Vector2(r, y)), 40), m), 0, 0, .38, Math.PI / 2); q.castShadow = true; return q; }, halka = (r, k, z, m) => { const q = koy(sekil(new T.TorusGeometry(r, k, 14, 40), m), 0, 0, z); q.castShadow = true; return q; };
  g.add(donel([[.7, -4], [.64, -2.6], [.6, -1.9], [.57, -1.55], [.5, -1.42], [.3, -1.4]], kol), halka(.45, .13, -.93, kol)); // tombul kol, ağzı kıvrık
  g.ten = ten; g.kol = kol; g.manset = manset; // k: 0 açık, 1 yumruk. t ve h: sabırsızca parmak oynatma
  g.kivir = (k, t = 0, h = 0) => { for (let i = 0; i < 3; i++) e.morphTargetInfluences[i] = kis(.1 + k + h * Math.max(0, Math.sin(t - i * .7)) * .2); e.morphTargetInfluences[3] = k; };
  g.kivir(0); return g;
}
