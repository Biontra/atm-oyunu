// Müşterinin eli: parçalar üst üste dizilmez, tek bir yumuşak yüzey olarak hesaplanır (uzaklık alanı + yüzey ağı).
// Avuç +y, parmak uçları +z yönünde. Dört parmak ve başparmak kendi kemikleriyle kıvrılır; avuç çizgileri ve boğum kıvrımları ten.js'te (avucla).
import { avucla, kumasla } from "./ten.js";
import * as T from "three";
import { sekil } from "./parca.js";
const PI = Math.PI, kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), gecis = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const karis = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }; // yumuşak birleşim
const oy = (a, b, k) => -karis(-a, b, k); // a'dan b'yi yumuşakça oyar
function koni(p, a, b, ra, rb) { // uçları farklı kalınlıkta boğum
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2], t = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
}
const elips = (p, m, r) => { const k = Math.hypot((p[0] - m[0]) / r[0], (p[1] - m[1]) / r[1], (p[2] - m[2]) / r[2]); return (k - 1) * Math.min(...r); };
// Parmaklar işaretten serçeye: dip x, dip z, boy, dip ve uç kalınlığı, yana açılma. Eklemler boyun %42 ve %72'sinde
export const PARMAK = [[.53, .04, 1.06, .172, .158, .27], [.18, .14, 1.18, .176, .162, .07], [-.18, .1, 1.1, .172, .156, -.12], [-.52, -.06, .86, .156, .14, -.34]].map(([x, z, L, r, u, a]) => { const yer = t => [x + a * L * t, .015 * t, z + (L - u) * t]; return { a: yer(0), b: yer(.42), c: yer(.72), d: yer(1), r, u }; });
const parmakUzak = (p, { a, b, c, d, r, u }) => karis(karis(koni(p, a, b, r, r * .95), koni(p, b, c, r * .97, r * .9), .05), koni(p, c, d, r * .93, u), .05);
const BAS = [[.36, .02, -.66], [.86, .09, -.44], [1.17, .15, -.14], [1.33, .19, .12]], BASR = [.24, .2, .188, .165], basUzak = p => karis(karis(koni(p, BAS[0], BAS[1], BASR[0], BASR[1]), koni(p, BAS[1], BAS[2], BASR[1] * .98, BASR[2] * .95), .08), koni(p, BAS[2], BAS[3], BASR[2], BASR[3]), .05);
function uzak(p) {
  let avuc = 9; for (const { a } of PARMAK) avuc = karis(avuc, koni(p, [a[0] * .6, 0, -.66], [a[0], -.01, a[2]], .3, .19), .2);
  avuc = karis(avuc, elips(p, [0, -.02, -.32], [.6, .26, .52]), .18); avuc = karis(avuc, elips(p, [.34, .1, -.46], [.27, .2, .36]), .14); avuc = karis(avuc, elips(p, [-.36, .07, -.46], [.22, .2, .4]), .14); // başparmak yastığı, serçe yastığı
  avuc = oy(avuc, elips(p, [-.03, .56, -.2], [.36, .42, .42]), .2); // ortası çukur
  avuc = karis(avuc, elips(p, [0, -.02, -1.5], [.36, .27, 1.0]), .22); // bilek yassı
  avuc = karis(avuc, basUzak(p), .15); let par = 9; for (const q of PARMAK) par = Math.min(par, parmakUzak(p, q)); return karis(avuc, par, .07);
}
function yuzey(f, alt, ust, h) { // yüzey ağları (surface nets)
  const N = alt.map((a, i) => Math.ceil((ust[i] - a) / h) + 1), [nx, ny, nz] = N, v = new Float32Array(nx * ny * nz), ad = [1, nx, nx * ny], yer = new Int32Array(v.length).fill(-1), P = [], I = [];
  for (let z = 0, q = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0, bos = 0; x < nx; x++, q++) if (bos > 0) { v[q] = v[q - 1]; bos--; } else { v[q] = f([alt[0] + x * h, alt[1] + y * h, alt[2] + z * h]); bos = Math.floor(Math.abs(v[q]) / h * .8) - 1; } // yüzeyden uzakta adım atlanır, sonuç aynı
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
const KEMIK = [[0, 0, 0], ...PARMAK.flatMap(q => [q.a, q.b, q.c]), BAS[0], BAS[1], BAS[2]]; // 0 avuç; 1-12 parmaklar (dip, orta, uç); 13-15 başparmak
function geometri() {
  if (hazir) return hazir; const { P, I } = yuzey(uzak, [-1.1, -.45, -1.5], [1.62, .5, 1.42], .053), n = P.length / 3, N = [], R = [], SI = [], SW = [], e = .004, p = [0, 0, 0];
  const egim = q => { const a = [0, 1, 2].map(i => { const u = [...q], w = [...q]; u[i] += e; w[i] -= e; return uzak(u) - uzak(w); }), l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const agirlik = q => { let en = 0, d0 = 9; PARMAK.forEach((x, t) => { const d = parmakUzak(q, x); if (d < d0) { d0 = d; en = t; } }); const db = basUzak(q);
    if (db < d0) { const iz = (a, b) => { const v = [0, 1, 2].map(i => b[i] - a[i]), l = Math.hypot(...v); return [0, 1, 2].reduce((t, i) => t + (q[i] - a[i]) * v[i], 0) / l; }, pay = gecis(-.02, .1, d0 - db), A = gecis(.02, .42, iz(BAS[0], BAS[1])) * pay, B = gecis(-.11, .11, iz(BAS[1], BAS[2])) , C = gecis(-.09, .09, iz(BAS[2], BAS[3])); return [[0, 13, 14, 15], [1 - A, A * (1 - B), A * B * (1 - C), A * B * C]]; }
    const f = PARMAK[en], k = 1 + en * 3, pay = gecis(-.02, .1, db - d0), A = gecis(f.a[2] - .14, f.a[2] + .16, q[2]) * pay, B = gecis(f.b[2] - .1, f.b[2] + .1, q[2]), C = gecis(f.c[2] - .08, f.c[2] + .08, q[2]); return [[0, k, k + 1, k + 2], [1 - A, A * (1 - B), A * B * (1 - C), A * B * C]]; };
  for (let i = 0; i < n; i++) { for (let t = 0; t < 2; t++) { p[0] = P[i * 3]; p[1] = P[i * 3 + 1]; p[2] = P[i * 3 + 2]; const g = egim(p), d = uzak(p); for (let k = 0; k < 3; k++) P[i * 3 + k] -= g[k] * d; }
    const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], g = egim(q); N.push(...g); const [si, sw] = agirlik(q); SI.push(...si); SW.push(...sw);
    let ara = 0; for (const m of [.06, .13, .24]) ara += Math.max(0, m - uzak(q.map((x, k) => x + g[k] * m))) * 1.35; ara = kis(ara, 0, .62); // aralara sıcak, yumuşak gölge
    const ic = gecis(-.35, .5, g[1]), uc = Math.max(...PARMAK.map(f => gecis(f.c[2] + .02, f.d[2] + .08, q[2]) * gecis(.2, .1, Math.abs(q[0] - f.d[0]))), gecis(BAS[2][2], BAS[3][2], q[2]) * gecis(.8, .95, q[0])), bogum = (1 - ic) * Math.max(...PARMAK.map(f => Math.exp(-(((q[2] - f.b[2]) / .07) ** 2)))), k = .1 + uc * .5 + bogum * .55 + ara * .9; // parmak ucu ve boğum pembe, avuç içi açık
    const koyu = gecis(-.12, -.78, q[2]), a = (.84 + .1 * ic) * (1 - ara * .62) * (1 - .6 * koyu); R.push(a, a * (1 - .17 * k) * (1 - .21 * ic - .06 * koyu), a * (1 - .19 * k) * (1 - .42 * ic - .06 * koyu)); } // avuç içi yanakla aynı sıcaklıkta, bileğe manşetin gölgesi düşer
  // Tırnaklar: ince bir levha, parmağın sırtına oturur
  const levha = (m, yon, sirt, r, boy, k) => { const yan = new T.Vector3().crossVectors(sirt, yon).normalize(), b0 = P.length / 3, a = 6, c = 6, y = []; for (let j = 0; j <= c; j++) for (let i = 0; i <= a; i++) { const v = j / c * 2 - 1, en = Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 3.2)) * .94, f = (i / a * 2 - 1) * en * .88, kal = r * (1.045 - .1 * Math.max(0, Math.abs(i / a * 2 - 1) - .8) - .13 * Math.max(0, -v - .6)), q = m.clone().addScaledVector(yon, v * boy).addScaledVector(yan, Math.sin(f) * kal).addScaledVector(sirt, Math.cos(f) * kal); P.push(q.x, q.y, q.z); const nn = yan.clone().multiplyScalar(Math.sin(f)).addScaledVector(sirt, Math.cos(f)); N.push(nn.x, nn.y, nn.z); const u = gecis(.5, .8, v), kk = gecis(-.6, -1, v) + gecis(.75, 1, Math.abs(i / a * 2 - 1)); y.push(1.0 + .1 * u - .26 * kk, .9 + .2 * u - .32 * kk, .94 + .22 * u - .32 * kk); SI.push(0, k, 0, 0); SW.push(0, 1, 0, 0); }
    R.push(...y); for (let j = 0; j < c; j++) for (let i = 0; i < a; i++) { const q = b0 + j * (a + 1) + i, w = q + a + 1; I.push(q, w, q + 1, q + 1, w, w + 1); } };
  const tenSon = I.length; PARMAK.forEach((f, i) => { const y = new T.Vector3(...f.d).sub(new T.Vector3(...f.c)).normalize(), m = new T.Vector3(...f.c).lerp(new T.Vector3(...f.d), .78); levha(m, y, new T.Vector3(0, -1, 0).addScaledVector(y, y.y).normalize(), f.u * 1.03, f.u * .92, 3 + i * 3); });
  { const c = new T.Vector3(...BAS[2]), d = new T.Vector3(...BAS[3]), y = d.clone().sub(c).normalize(), s = new T.Vector3(.35, -.9, 0); s.addScaledVector(y, -s.dot(y)).normalize(); levha(c.lerp(d, .8), y, s, BASR[3] * 1.05, BASR[3] * .95, 15); }
  const g = new T.BufferGeometry(); g.setIndex(I); for (const [ad, L] of [["position", P], ["normal", N], ["color", R]]) g.setAttribute(ad, new T.Float32BufferAttribute(L, 3)); g.setAttribute("skinIndex", new T.Uint16BufferAttribute(SI, 4)); g.setAttribute("skinWeight", new T.Float32BufferAttribute(SW, 4)); g.userData.tenSon = tenSon; return hazir = g;
}
// Kol ağzı: döner yüzey, manşet bandı fitilli. Yuvanın içinde kalan arka yarısı köşe rengiyle koyulur: üst kenarın gölgesi
function kolGeo(kesit, dilim, fitil = () => 0, golge = .74) {
  const p = [], uv = [], ix = [], c = []; kesit.forEach(([r, z], j) => { const k = 1 - golge * gecis(-.92, -1.45, z); for (let i = 0; i <= dilim; i++) { const a = i / dilim * 2 * PI, R = r + fitil(j) * Math.cos(a * 18), g = k * (1 - .16 * Math.max(0, fitil(j) * 60 * -Math.cos(a * 18))); p.push(Math.cos(a) * R, Math.sin(a) * R * .8, z); uv.push(i / dilim, j / kesit.length); c.push(g, g * (.9 + .1 * k), g * (.86 + .14 * k)); } });
  for (let j = 0; j < kesit.length - 1; j++) for (let i = 0; i < dilim; i++) { const a = j * (dilim + 1) + i, b = a + dilim + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const RAHAT = [.13, .17, .22, .29], KIVRIM = [1.3, 1.62, 1.05]; // boşta duran parmaklar serçeye doğru biraz daha kıvrık; dip, orta, uç eklemin yumruktaki açısı
// eldiven: true ise tırnaksız, dikişsiz tek renk (raftaki eldiven resmi)
export function el({ eldiven = false } = {}) {
  const g = new T.Group(), ten = eldiven ? kumasla(new T.MeshStandardMaterial({ color: "#f2b632" }), 1.5) : avucla(new T.MeshStandardMaterial({ color: "#e3ab84", vertexColors: true })), kol = kumasla(new T.MeshStandardMaterial({ color: "#d98a2b", vertexColors: true })), manset = new T.MeshStandardMaterial({ color: "#f1e8d4", roughness: .85, vertexColors: true });
  let ge = geometri(); if (eldiven) { ge = ge.clone(); ge.setDrawRange(0, ge.userData.tenSon); }
  const e = new T.SkinnedMesh(ge, ten), kem = KEMIK.map(() => new T.Bone()); KEMIK.forEach((k, i) => { const ust = i === 0 ? -1 : i > 12 ? i === 13 ? 0 : i - 1 : (i - 1) % 3 ? i - 1 : 0; if (ust < 0) return e.add(kem[i]); kem[i].position.set(...k.map((x, t) => x - KEMIK[ust][t])); kem[ust].add(kem[i]); });
  e.updateMatrixWorld(true); e.bind(new T.Skeleton(kem)); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; g.el = new T.Group(); g.el.position.z = -.95; e.position.z = .95; g.el.add(e); g.add(g.el);
  g.add(sekil(kolGeo([...(eldiven ? [[.3, -1.86], [.56, -1.88], [.57, -1.8], [.54, -1.5], [.5, -1.18]] : [[.42, -3.6], [.44, -2.4], [.455, -1.75], [.465, -1.32], [.475, -1.16]]), [.49, -1.12], [.505, -1.0], [.505, -.86], [.49, -.75], [.455, -.71], [.4, -.76]], 108, j => j > 3 && j < 9 ? .016 : 0, eldiven ? 0 : .74), kol), sekil(kolGeo([[.43, -.95], [.445, -.7], [.435, -.66], [.4, -.645], [.36, -.7]], 40), manset));
  g.ten = ten; g.kol = kol; g.manset = manset; g.kemik = kem;
  // k: 0 açık, 1 yumruk. t ve h: sabırsızca parmak tıkırdatma, dalga serçeden işarete yürür
  g.kivir = (k, t = 0, h = 0) => { for (let i = 0; i < 4; i++) { const v = Math.max(0, Math.sin(t + i * .72)), q = kis(RAHAT[i] * (1 - .8 * k) + k * (1 - i * .015) + h * v * v * .26, -.1, 1.04); for (let j = 0; j < 3; j++) kem[1 + i * 3 + j].rotation.x = -q * KIVRIM[j]; kem[1 + i * 3].rotation.y = (i - 1.4) * .05 * (1 - k); }
    const b = .1 + k * .9; kem[13].rotation.set(-.62 * b, -.72 * b, .1 * b); kem[14].rotation.set(-.1 * b, -.5 * b, .15 * b); kem[15].rotation.set(-.15 * b, -.62 * b, .1 * b); };
  g.kivir(0); return g;
}
