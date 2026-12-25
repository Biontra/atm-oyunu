// Yüz ve saç. Baş 1 birim yarıçaplı, ortası (0,0,0), +z'ye bakar. Camdaki müşteri, yoldaki yolcu ve çalışanlar aynı yüzden çıkar.
// Her yüz üç şeyle ayrılır: baş biçimi (YUZ), parçalar (burun, kaş, ağız, saç) ve dinlenme ifadesi (gulus, yamuk, kapak, kasEgim). Hareketi can.js sürer.
import * as T from "three";
import { koy, kure, silindir, sekil, cubuk } from "./parca.js"; import { akRenk, bebekRenk, telle, telUv, tenle, kumasla } from "./ten.js";
const PI = Math.PI, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, sinir = (x, a, b) => Math.max(a, Math.min(b, x));
const can = (x, s) => Math.exp(-((x / s) ** 2)), yum = (x, a, b) => ease((x - a) / (b - a));

// ---- Kafanın biçimi: birim küreyi şakağı, elmacığı, çenesi olan başa çevirir
// kose: çenenin köşeliliği, cene: aşağı daralma, yanak: elmacık/avurt genişliği, sakak: şakak girintisi
export const YUZ = {
  oval: { en: .92, boy: 1.22, kose: .9, cene: .2, yanak: .03, sakak: .07 }, yuvarlak: { en: 1.09, boy: 1.03, kose: 1.0, cene: .02, yanak: .11, sakak: .04 },
  kose: { en: 1.06, boy: 1.12, kose: 4.2, cene: -.1, yanak: -.02, sakak: .1 }, uzun: { en: .8, boy: 1.4, kose: 1.8, cene: .12, yanak: -.03, sakak: .06 },
  armut: { en: 1.0, boy: 1.12, kose: 2.2, cene: -.2, yanak: .2, sakak: .2 }, kalp: { en: 1.02, boy: 1.18, kose: .1, cene: .42, yanak: .07, sakak: -.03 },
};
const US = 2.7, bicim = o => { const y = YUZ[o.yuz] ?? YUZ.oval; return { en: o.yuzEn ?? y.en, boy: o.yuzBoy ?? y.boy, cene: o.cene ?? y.cene, yanak: o.yanak ?? y.yanak, kose: o.kose ?? y.kose, sakak: o.sakak ?? y.sakak }; };
const genis = (b, y) => { const a = Math.max(0, -y), u = Math.max(0, y), p = 2 + b.kose; return (a ? Math.max(1e-6, 1 - a ** p) ** (1 / p) / Math.sqrt(Math.max(1e-6, 1 - a * a)) : 1) * (1 - 1.15 * b.cene * yum(a, .08, .95)) * (1 + b.yanak * can(y + .26, .3) - b.sakak * can(y - .3, .22) - .03 * u * u); };
const derin = y => .97 * (1 - .1 * Math.max(0, -y) ** 2), dik = (b, y) => b.boy * (y < 0 ? 1.03 : 1);
// Yatay kesit tam daire değil: yanağın önü ve yanı ayrı düzlem olur. Arkada çene altı içeri çekilir, çene çizgisi görünür
const kafa = (b, x, y, z) => { const R = Math.hypot(x, z), s = R > 1e-6 ? R / (Math.abs(x) ** US + Math.abs(z) ** US) ** (1 / US) : 1, k = genis(b, y) * s, ar = z < 0 ? ease(-z * 1.4) * ease(-y * 1.5) : 0; return [x * k * b.en * (1 - .12 * ar), y * dik(b, y), z * k * derin(y) * (1 - .3 * ar)]; };
// Yüzün üstünde (X, Y) noktası: ağız, kaş, göz buraya oturur, gömülmez
const yuzey = (b, X, Y, dis = 0) => { const y = sinir(Y / dik(b, Y), -.98, .98), R = Math.sqrt(1 - y * y), k = genis(b, y), x = Math.min(Math.abs(X) / (k * b.en), R * .98); return new T.Vector3(X, Y, (R ** US - x ** US) ** (1 / US) * k * derin(y) + dis); };
// Yön (yatay açı, yükseklik açısı) ile kafanın üstünde bir nokta
const nok = (b, az, el, k = 1) => kafa(b, Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).map(v => v * k);

const dikis = (N, a, z) => { const n = [0, 1, 2].map(k => N[a * 3 + k] + N[z * 3 + k]), u = Math.hypot(...n) || 1; for (const q of [a, z]) for (let k = 0; k < 3; k++) N[q * 3 + k] = n[k] / u; }; // kapanan kenar çizgi yapmasın
const geo = (p, uv, ix, renk) => { const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); if (renk) ge.setAttribute("color", new T.Float32BufferAttribute(renk, 3)); ge.setIndex(ix); ge.computeVertexNormals(); return ge; };
// Aynı malzemeli küçük parçalar tek geometri olur: kirpik, göz parıltısı
const bir = L => { const p = [], uv = [], n = [], ix = []; let say = 0; for (const g of L) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) ix.push(i + say); say += g.attributes.position.count; g.dispose(); } const ge = geo(p, uv, ix); ge.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); return ge; };

// Başın üstüne giyilen ince kabuk (saç, sakal, bere, maske). ic: 0-1, nerede var; kat: ne kadar kalın
function kabuk(m, b, ic, kat, su = 44, sv = 30) {
  const ge = new T.SphereGeometry(1, su, sv), p = ge.attributes.position, var_ = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = ic ? ease(ic(x, y, z)) : 1, k = ic ? .95 + v * (kat(x, y, z) - .95) : 1, c = kafa(b, x, y, z); var_.push(v); p.setXYZ(i, c[0] * k, c[1] * k, c[2] * k); }
  if (ic) { const I = ge.index.array, y = []; for (let i = 0; i < I.length; i += 3) if (var_[I[i]] + var_[I[i + 1]] + var_[I[i + 2]] > 0) y.push(I[i], I[i + 1], I[i + 2]); ge.setIndex(y); }
  ge.computeVertexNormals(); for (let j = 0; j <= sv; j++) dikis(ge.attributes.normal.array, j * (su + 1), j * (su + 1) + su);
  return sekil(telUv(ge, 46, 6), m);
}
// Saç çizgisi: önde, yanda, arkada hangi yükseklikte başlar
const cizgiY = (on, yan, arka, z) => z > 0 ? yan + (on - yan) * z ** 1.6 : yan + (arka - yan) * (-z) ** .8, cizgi = (on, yan, arka) => (x, y, z) => (y - cizgiY(on, yan, arka, z)) / .12 + .5;
// Saç çizgisinin o yöndeki yükseklik açısı: önden başlayan tutamlar buradan çıkar
const cizEl = ([on, yan, arka], az) => { const c = Math.cos(az); let y = .3; for (let i = 0; i < 14; i++) y += (cizgiY(on, yan, arka, c * Math.sqrt(1 - y * y)) - y) * .6; return Math.asin(sinir(y, -.97, .97)); };
const SAC_CIZGI = { kisa: [.8, .1, -.5], dik: [.92, .1, -.5], topuz: [.72, .06, -.62], at: [.72, .06, -.62], cifte: [.84, .06, -.7], uzun: [.78, -.1, -.95], kut: [.62, -.4, -.75], kivircik: [.6, .06, -.6] };

// Tepeden saç çizgisine kadar inen kep: kenarı ızgaraya değil çizgiye oturur, tırtık yapmaz
function kep(m, b, [on, yan, arka], kat, su = 56, sv = 20) {
  const p = [], uv = [], ix = [], kc = 4, top = sv + kc; for (let j = 0; j <= su; j++) { const az = j / su * 2 * PI, alt = cizEl([on, yan, arka], az);
    for (let i = 0; i <= top; i++) { const e = i <= sv ? PI / 2 + (alt - PI / 2) * (i / sv) ** .85 : alt - .035 * Math.sin((i - sv) / kc * PI / 2), x = Math.sin(az) * Math.cos(e), Y = Math.sin(e), z = Math.cos(az) * Math.cos(e), K = kat(x, Y, z), k = i <= sv - 1 ? K : K + (.97 - K) * (1 - Math.cos((i - sv + 1) / (kc + 1) * PI / 2)); p.push(...kafa(b, x, Y, z).map(v => v * k)); uv.push(Math.abs(1 - 2 * j / su) * 52, i / top * 3); } }
  for (let j = 0; j < su; j++) for (let i = 0; i < top; i++) { const a = j * (top + 1) + i, c = a + top + 1; ix.push(a, a + 1, c, c, a + 1, c + 1); }
  const ge = geo(p, uv, ix); for (let i = 0; i <= top; i++) dikis(ge.attributes.normal.array, i, su * (top + 1) + i); return sekil(ge, m);
}

// Noktalardan geçen, kalınlığı değişen boru: ip, bıyık, kordon
export function seritGeo(nokta, kal, n = 16, k = 8) {
  const e = new T.CatmullRomCurve3(nokta.map(p => p.isVector3 ? p : new T.Vector3(...p))), F = e.computeFrenetFrames(n), p = [], uv = [], ix = [], c = new T.Vector3(), sira = nokta.length * 7.3 + (nokta[0].x ?? nokta[0][0]) * 31;
  for (let i = 0; i <= n; i++) { e.getPointAt(i / n, c); const r = kal(i / n); for (let j = 0; j < k; j++) { const a = j / k * 2 * PI, x = Math.cos(a) * r, y = Math.sin(a) * r, N = F.normals[i], B = F.binormals[i]; p.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y); uv.push(sira + Math.abs(1 - 2 * j / k) * 9, i / n * 2); } }
  return boru(p, uv, ix, n, k, e, sira);
}
function boru(p, uv, ix, n, k, e, sira) {
  const c = new T.Vector3(); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; ix.push(a, b, a + k, b, b + k, a + k); }
  const bas = p.length / 3; for (const i of [0, n]) { e.getPointAt(i / n, c); p.push(c.x, c.y, c.z); uv.push(sira, i / n * 2); } for (let j = 0; j < k; j++) { const j1 = (j + 1) % k; ix.push(bas, j1, j, bas + 1, n * k + j, n * k + j1); }
  return geo(p, uv, ix);
}
export const serit = (nokta, kal, m, n, k) => sekil(seritGeo(nokta, kal, n, k), m);
// Başa yatan yassı tutam: dışa doğru ince, yana geniş. Saç boru gibi değil, taranmış lüle gibi durur
export function tutamGeo(nokta, kal, yassi = .42, n = 14, k = 8) {
  const e = new T.CatmullRomCurve3(nokta.map(p => p.isVector3 ? p : new T.Vector3(...p))), p = [], uv = [], ix = [], c = new T.Vector3(), t = new T.Vector3(), N = new T.Vector3(), B = new T.Vector3(), sira = nokta.length * 7.3 + (nokta[0].x ?? nokta[0][0]) * 31;
  for (let i = 0; i <= n; i++) { e.getPointAt(i / n, c); e.getTangentAt(i / n, t); N.set(c.x, c.y - Math.min(.1, c.y), c.z); N.addScaledVector(t, -N.dot(t)).normalize(); B.crossVectors(N, t); const r = kal(i / n); for (let j = 0; j < k; j++) { const a = j / k * 2 * PI, x = Math.cos(a) * r, y = Math.sin(a) * r * yassi; p.push(c.x + B.x * x + N.x * y, c.y + B.y * x + N.y * y, c.z + B.z * x + N.z * y); uv.push(sira + Math.abs(1 - 2 * j / k) * 9, i / n * 2); } }
  return boru(p, uv, ix, n, k, e, sira);
}
export const tutam = (nokta, kal, m, yassi, n, k) => sekil(tutamGeo(nokta, kal, yassi, n, k), m);
const tutamKal = r => t => r * Math.max(.05, Math.sin(PI * (.2 + .74 * t)));

// ---- Saç
function sacYap(M, o, b, ince) {
  const g = new T.Group(), m = telle(M(o.sac)), su = ince ? 36 : 56, L = (p, r, n = 14, y = .42) => g.add(tutam(p, tutamKal(r), m, y, ince ? Math.min(8, n) : n, ince ? 6 : 8)), B = (az, el, k) => nok(b, az, el, k), E = b.en, stil = o.stil, C = SAC_CIZGI[stil];
  const ust = kat => g.add(kep(m, b, C, kat, su, ince ? 12 : 20));
  if (stil === "kisa") { // yandan ayrık, öne kabarmış iri bir dalga: her tutam alından kalkıp aynı yana devrilir
    ust((x, y) => 1.03 + .06 * ease((y - .4) * 2)); const e0 = cizEl(C, 0);
    [[-.62, .22], [-.3, .27], [.06, .27], [.42, .23]].forEach(([a, q], i) => { L([B(a - .16, e0 - .1, .98), B(a - .12, e0 + .16, 1.1 + q * .8), B(a + .26, e0 + .3, 1.14 + q), B(a + .66, e0 + .12, 1.1 + q * .5), B(a + .86, e0 - .14, 1.04)], .25 - i * .012, ince ? 8 : 18, .62); });
    L([B(-.5, 1.25, 1.06), B(.1, 1.42, 1.2), B(.75, 1.05, 1.16), B(1.15, .6, 1.05)], .25, 14, .6); for (const x of [-1, 1]) L([B(x * 1.24, .36, 1.04), B(x * 1.32, .08, 1.06), B(x * 1.36, -.2, 1.0)], .13, 9, .5); }
  else if (stil === "dik") { // yanlar kısa, tepe kabarık: tutamlar alından kalkıp yana devrilir
    ust((x, y) => 1.045 + .05 * ease((y - .3) * 2));
    (ince ? [[0, 6, .27], [.98, 5, .34], [1.26, 4, .6]] : [[0, 9, .19], [.84, 8, .22], [1.02, 7, .28], [1.22, 6, .4], [1.44, 4, .9]]).forEach(([e, n, yay], r) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * yay + (r % 2 ? yay * .3 : 0), [x, y, z] = B(a, r ? e - .05 * Math.abs(a) : cizEl(C, a) + .05, 1.02), s = .17 + .05 * Math.cos(i * 2.1 + r), u = .27 - r * .015 + .05 * Math.cos(i * 1.7 + r * 3); L([[x, y, z], [x + x * .05 + .02, y + u * .7, z + .09 - r * .02], [x + x * .1 + s * .6, y + u * 1.12, z + .17], [x + x * .14 + s * 1.5, y + u * .98, z + .19]], ince ? .185 : .15, 11, .55); } });
    for (const x of [-1, 1]) for (let i = 0; i < 3; i++) L([B(x * (1.0 + i * .3), .72, 1.03), B(x * (1.08 + i * .3), .42, 1.075), B(x * (1.14 + i * .3), .1, 1.0)], .13, 8); }
  else if (stil === "topuz" || stil === "at") { const at = stil === "at"; // geriye toplanmış: kepin kendisi tarak izleriyle kabarır, izler tepede birleşir
    g.add(kep(m, b, C, (x, y, z) => 1.05 + .035 * ease((y - .35) * 1.6) + (ince ? 0 : .013) * Math.cos(Math.atan2(x, z) * 21) * ease((y - .1) * 2.2) * ease((.99 - y) * 9), ince ? 36 : 126, ince ? 12 : 16));
    if (!at) { const t = new T.SphereGeometry(.4, ince ? 18 : 32, ince ? 12 : 22), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .06 * Math.sin(Math.atan2(x, z) * 3 + y * 13); p.setXYZ(i, x * k, y * k * .9, z * k); } t.computeVertexNormals(); g.add(koy(sekil(telUv(t, 22, 2), m), 0, b.boy + .22, -.2, -.2), koy(sekil(new T.TorusGeometry(.24, .06, 8, 24), M(o.toka ?? "#8c3b46")), 0, b.boy + .0, -.14, PI / 2 - .2));
      for (const x of [-1, 1]) L([B(x * 1.2, .42, 1.03), B(x * 1.26, .1, 1.09), B(x * 1.2, -.2, 1.05), B(x * 1.08, -.34, 1.02)], .05, 12, .7); } // şakaktan kaçan tel
    else { for (let i = 0; i < 4; i++) L([B(-.62 + i * .1, 1.18 + i * .06, 1.05), B(-.2 + i * .06, .98 + i * .07, 1.14), B(.36 + i * .04, .78 + i * .08, 1.14), B(.86, .5 + i * .07, 1.08), B(1.12, .2 + i * .05, 1.03)], .16 - i * .008, 18, .45); // yana düşen kâkül
      g.add(koy(sekil(new T.TorusGeometry(.15, .07, 8, 20), M(o.toka ?? "#f2c14e")), .28, b.boy * .93, -.62, .9, .4)); L([[.2, b.boy * .9, -.55], [.62, b.boy * 1.1, -.8], [1.12, .55, -.75], [1.2, -.25, -.5], [1.02, -.95, -.3]], .3, 24, .8); L([[.2, b.boy * .85, -.6], [.7, b.boy * .9, -.95], [1.0, .3, -.95], [1.32, -.5, -.6]], .22, 20, .8); } }
  else if (stil === "cifte") { ust((x, y, z) => 1.05 + .012 * Math.cos(z * 26) * ease((y - .3) * 3)); for (const x of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = x * (.06 + i * .24); L([B(x * .02, 1.36 - i * .13, 1.045), B(a, 1.12 - i * .09, 1.09), B(x * (1.0 + i * .07), .72 - i * .05, 1.1), B(x * 1.38, .42 - i * .04, 1.05)], .16, 16, .4); }
    g.add(koy(sekil(new T.TorusGeometry(.13, .065, 8, 20), M(o.toka ?? "#f2c14e")), x * 1.06 * E, .42, -.12, 0, PI / 2, 0)); L([[x * 1.06 * E, .42, -.12], [x * 1.42 * E, .52, -.1], [x * 1.64 * E, .14, -.04], [x * 1.5 * E, -.42, .06]], .26, 20, .85); L([[x * 1.06 * E, .4, -.1], [x * 1.34 * E, .42, .02], [x * 1.48 * E, .08, .08], [x * 1.36 * E, -.26, .12]], .15, 14, .8); } }
  else if (stil === "uzun") { ust((x, y) => 1.07 + .05 * ease((y - .1) * 2)); const s = new T.SphereGeometry(1, ince ? 18 : 30, ince ? 12 : 20); telUv(s, 34, 2); const q = sekil(s, m); q.scale.set(1.02 * E, 1.12, .52); g.add(koy(q, 0, -.38, -.5));
    for (const x of [-1, 1]) for (let i = 0; i < (ince ? 4 : 6); i++) { const u = .22 + (x < 0 ? -.05 : .05), k = ince ? i * 1.5 : i; L([B(u, 1.24 - k * .07, 1.06), B(u + x * (.36 + k * .1), 1.0 - k * .03, 1.13), B(x * (.98 + k * .15), .42, 1.12), [x * (1.04 + .015 * k) * E, -.38, .34 - k * .17], [x * (.93 + .03 * k) * E, -1.12 - .09 * (k * 7 % 3), .36 - k * .19]], .2, 22, .5); } }
  else if (stil === "kut") { ust((x, y) => 1.07 + .05 * ease((y + .1) * 1.5)); for (let i = -4; i <= 4; i++) { const a = i * .225; L([B(a * .5, 1.34, 1.08), B(a * .92, .96, 1.16), B(a * 1.03, .54 - .007 * i * i, 1.09)], .165, 12, .42); }
    for (const x of [-1, 1]) for (let i = 0; i < 6; i++) L([B(x * (.62 + i * .3), .98, 1.1), B(x * (.98 + i * .3), .42, 1.17), B(x * (1.06 + i * .3), -.14, 1.2), B(x * (1.02 + i * .3), -.56 - (i ? .06 : 0), 1.17), B(x * (.88 + i * .3), -.76, 1.05)], .185, 18, .5); }
  else if (stil === "kivircik") { ust(() => 1.05); const N = ince ? 78 : 128, H = cizgi(...C), n = new T.Vector3(), t = new T.Vector3(), s = new T.Vector3(); // her bukle başın dışına doğru dönen kısa bir yay
    for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, a = i * 2.399963, R = Math.sqrt(1 - y * y), x = Math.sin(a) * R, z = Math.cos(a) * R; if (H(x, y, z) < .02) continue; const c = kafa(b, x, y, z); n.set(x, y, z); t.set(Math.cos(a), .3, -Math.sin(a)).normalize(); s.crossVectors(n, t).normalize(); const p = [], r = .1 + .025 * Math.sin(i * 1.7), y0 = i % 2 ? 1 : -1; for (let j = 0; j <= 6; j++) { const f = j / 6 * 2 * PI * 1.25 + i, u = r * (1.15 - .5 * j / 6), h = .0 + j / 6 * .17; p.push([0, 1, 2].map(k => c[k] * 1.03 + n.getComponent(k) * h + (t.getComponent(k) * Math.cos(f) + s.getComponent(k) * Math.sin(f) * y0) * u)); } g.add(serit(p, q => (ince ? .1 : .072) * (.55 + .45 * Math.sin(PI * (.15 + .8 * q))), m, ince ? 10 : 13, ince ? 5 : 6)); } }
  else if (stil === "kel") { g.add(kabuk(m, b, ince ? (x, y, z) => Math.min((.12 - .34 * ease((.26 - y) / .12) - z) / .1, (.3 - y) / .1, (y + .5) / .12) + .3 : (x, y, z) => Math.min((.14 - z) / .14, (.24 - y) / .12, (y + .52) / .12) + .3, (x, y, z) => (ince ? 1.11 : 1.15) + .02 * Math.sin(Math.atan2(x, z) * 9), ince ? 56 : su, ince ? 34 : 38)); /* arkadan ve yandan görünen kişide saç kulağın arkasından dolanır, kulak açıkta kalır */ if (!ince) for (const x of [-1, 1]) for (let i = 0; i < 6; i++) L([B(x * (1.42 + i * .2), .2 + .06 * Math.cos(i * 2), 1.05), B(x * (1.5 + i * .2), .02, 1.09), B(x * (1.6 + i * .21), -.22, 1.05)], .085, 8, .5); }
  return g;
}

// ---- Yüz düz bir yumurtadır; burun, göz, kaş ve ağız üstüne konur. Yalnız gülünce yanak kalkar, gıdısı olanın yanağı sarkar
// Burun: gx yarı genişlik, gy yarı boy, gz öne çıkış, by yeri, ucu: aşağısı ne kadar tombul, egik: öne aşağı sarkma
const BURUN = { top: { gx: .2, gy: .2, gz: .3, by: -.12 }, uzun: { gx: .16, gy: .34, gz: .3, by: -.16, ucu: .5, egik: .16 }, kemer: { gx: .19, gy: .33, gz: .36, by: -.1, ucu: .3, egik: .3 }, kucuk: { gx: .115, gy: .1, gz: .17, by: -.1 }, genis: { gx: .3, gy: .19, gz: .26, by: -.14 }, sivri: { gx: .13, gy: .15, gz: .46, by: -.09, siv: 1 } };
const AY = -.52, GOZ = { x: .335, y: .1 }; // ağzın yeri; gözün yeri
// g: gülüş payı (0-1)
function yontu(b, o, X, Y, g = 0) { const ax = Math.abs(X), e = b.en; return .075 * g * can(Math.hypot(ax - .56 * e, (Y + .24) * 1.1), .17) + (o.gidi ? .08 * can(Math.hypot(ax - .5 * e, (Y + .72) * 1.1), .2) : 0); }
function burunYap(M, o, b, renk, ince) {
  const n = BURUN[o.burun ?? "top"], q = new T.SphereGeometry(1, ince ? 9 : 22, ince ? 7 : 15), p = q.attributes.position, z0 = yuzey(b, 0, n.by).z;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = (1 - y) / 2, k = n.ucu ? .62 + (.38 + n.ucu * .5) * ease(a * 1.15) : 1, on = Math.max(0, z); if (n.siv) { const d = 1 - .72 * on; x *= d; y *= d; }
    p.setXYZ(i, x * n.gx * k, y * n.gy - (n.egik ?? 0) * on * a * .6, z * n.gz * (n.ucu ? .5 + .62 * ease(a * 1.2) : 1)); }
  q.computeVertexNormals(); return koy(sekil(q, renk), 0, n.by, z0 - n.gz * .12);
}
const yuzeyY = (b, o, X, Y, dis = 0) => { const p = yuzey(b, X, Y, dis); p.z += yontu(b, o, X, Y); return p; };
// Kulak: kıvrık kenar, çukur iç, meme. Derinin ağına eklenir, ayrı çizim istemez
// arka: sırtı dönük duran kişide kulağın arka yüzü de çizilir, yoksa arkadan bakınca yalnız kenarı görünür
function kulak(b, x, p, uv, C, ix, ince, arka) {
  const bas = p.length / 3, nr = ince ? 5 : 9, nt = ince ? 14 : 24, d = [x * .5, 0, -.86], n = [x * .86, 0, .5];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const r = Math.min(1, i / (nr - 1)), a = j / nt * 2 * PI, s = Math.sin(a), c = Math.cos(a), U = r * .20 * (1 - .32 * Math.max(0, -s) ** 1.5) * c + .085 + .02 * s, V = r * (s > 0 ? .30 : .27) * s, kenar = can(r - .82, .13) * (.35 + .65 * yum(c * .7 + s * .6, -.75, .1)), ic = Math.exp(-(((c * r + .22) / .5) ** 2) - (((s * r + .06) / .42) ** 2)), H = i > nr - 1 ? -.05 : .055 * kenar - .055 * ic + .02 * can(Math.hypot(c * r, s * r + .8), .3) - (arka ? .03 : 0);
    p.push(x * b.en * .985 * Math.max(1, genis(b, V / dik(b, V))) /* dolgun yanakta kulak derinin altında kalmasın */ + d[0] * U + n[0] * H, .0 + V, -.02 + d[2] * U + n[2] * H); uv.push(0, 0); const g = ic * (1 - kenar) > .32 ? .8 : 1; C.push(g, g * .97, g * .96); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const a = bas + i * (nt + 1) + j, c = a + nt + 1; x > 0 !== !!arka ? ix.push(a, c + 1, c, a, a + 1, c + 1) : ix.push(a, c, c + 1, a, c + 1, a + 1); }
}
// Kafanın derisi: ızgara yüzün ortasında sık, ensede seyrek. Renk köşelerde: allık, göz altı, burun gölgesi, kirli sakal, saç dibi. canli: gülüş ve ağız açma morfları da hesaplanır
function deri(m, b, o, su, sv, ince) {
  const p = [], C = [], uv = [], ix = [], G = [], A = [];
  for (let j = 0; j <= sv; j++) { const v = j / sv * 2 - 1, el = -PI / 2 * (.6 * v + .4 * v ** 3); for (let i = 0; i <= su; i++) { const u = i / su * 2 - 1, az = PI * (.36 * u + .64 * u ** 3), x = Math.sin(az) * Math.cos(el), y = Math.sin(el), z = Math.cos(az) * Math.cos(el), c = kafa(b, x, y, z), on = yum(z, .12, .5), X = c[0], Y = c[1], ax = Math.abs(X), h = on ? yontu(b, o, X, Y) : 0; p.push(X, Y, c[2] + h * on); uv.push(i / su, 1 - j / sv);
    if (!ince) { const g = on && Y < .3 && Y > -.8 ? (yontu(b, o, X, Y, 1) - h) * on : 0, kn = on * can(Math.hypot(ax - .36, Y - AY - .03), .15); G.push(Math.sign(X) * .035 * kn, .03 * kn + .025 * on * can(Math.hypot(ax - .5 * b.en, Y + .2), .16), g); const ac = yum(Y, AY + .02, AY - .2) * yum(z, -.35, .35); A.push(0, -.115 * ac, -.035 * ac - .012 * on * can(Math.hypot(ax - .5 * b.en, Y + .42), .18)); }
    // renk: düz daire allık ve düz kirli sakal, kenarları belli
    const al = on * yum(.2 - Math.hypot(ax - .6 * b.en, (Y + .27) * 1.12), -.02, .02) * (o.allik ?? .8), kl = o.sakal === 2 ? .3 * yum(Math.min((-.2 + .75 * Math.abs(x) ** 3.2 - y) / .2, (z + .25) / .2, (Math.hypot(x / .27, (y + .43) / .08) - .8) / .5), .1, .3) : 0;
    C.push(1 - kl * .75, (1 - .16 * al) * (1 - kl * .6), (1 - .15 * al) * (1 - kl * .5)); } }
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, c = a + su + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const govde = p.length; for (const x of [-1, 1]) for (const arka of o.arkadan ? [false, true] : [false]) kulak(b, x, p, uv, C, ix, ince, arka); const dik_ = N => { for (let j = 0; j <= sv; j++) dikis(N, j * (su + 1), j * (su + 1) + su); return N; }, ge = geo(p, uv, ix, C), N = dik_(ge.attributes.normal.array);
  if (!ince) { ge.morphTargetsRelative = true; ge.morphAttributes.position = []; ge.morphAttributes.normal = []; const w = new T.BufferGeometry(); w.setIndex(ge.index); for (const D of [G, A]) { const y = new Float32Array(p.length), d = new Float32Array(p.length); for (let i = 0; i < p.length; i++) y[i] = p[i] + (d[i] = i < govde ? D[i] : 0); w.setAttribute("position", new T.BufferAttribute(y, 3)); w.deleteAttribute("normal"); w.computeVertexNormals(); const n = dik_(w.attributes.normal.array); for (let i = 0; i < n.length; i++) n[i] -= N[i]; ge.morphAttributes.position.push(new T.BufferAttribute(d, 3)); ge.morphAttributes.normal.push(new T.BufferAttribute(n, 3)); } }
  return sekil(ge, m);
}

// ---- Ağız tek parça: üst dudak, alt dudak, diş, ağız içi ve dil. Şekiller morf olarak karışır
export const AGIZ = { gulus: 0, uzgun: 1, ac: 2, o: 3, dis: 4 };
function agizYap(M, b, o, ince) {
  const gen = (o.agizEn ?? (o.ruj ? .25 : .29)) * 1.12, kal = o.ruj ? (o.dudak ?? .05) * .95 : .021, egri = (o.gulus ?? .07) * 1.7 + (o.gulus < 0 ? -.02 : .015), yamuk = (o.yamuk ?? 0) * 1.6, n = ince ? 12 : 22, k = ince ? 6 : 8;
  const ten = new T.Color(o.ten), renk = new T.Color(o.ruj ?? "#2a1512"), ic = renk, kenar = renk, DIS = new T.Color("#fff8ea"), KARA = new T.Color("#4a1218"), DIL = new T.Color("#e0686a"), uc = renk;
  // w: yarı genişlik, e: köşe kalkışı, a: açıklık, u: üst dudağın payı, z: öne uzama, d: dişin payı
  const S = [{ w: gen, e: egri, a: 0 }, { w: gen * 1.26, e: egri + .1, a: 0, y: -.012 }, { w: gen * .94, e: Math.min(egri, .02) - .125, a: 0, y: -.012, k: .3 }, { w: gen * .95, e: egri * .8, a: .36, u: .12, k: .5 }, { w: gen * .5, e: -.01, a: .25, u: .42, z: .03, k: .1, di: 0 }, { w: gen * 1.16, e: Math.min(egri, .02) - .02, a: .13, u: .5, d: 1, k: .6 }];
  const konum = ({ w, e, a, u = 0, y = 0, z = 0, d = 0, k: kk = 1, di: dp = .5 }) => { const p = []; const orta = (t, X) => AY + y + e * (t * t - .4) + yamuk * kk * t * (.5 + .5 * t), yar = t => Math.sqrt(Math.max(0, 1 - t * t)), nk = (X, Y, dis) => yuzeyY(b, o, X, sinir(Y, -.95, -.2), dis + z);
    for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, X = t * w, q = yar(t), r = kal * (s > 0 ? (.22 + .78 * q ** .8) * (1 - .2 * can(t, .13) + .1 * can(Math.abs(t) - .3, .16)) : (.22 + 1.02 * q ** .9)), Y = orta(t) + (s > 0 ? a * u : -a * (1 - u)) * q ** .7 + s * r * .62, c = nk(X, Y, -.004); for (let j = 0; j < k; j++) { const f = j / k * 2 * PI; p.push(c.x, c.y + Math.cos(f) * r * s, c.z + Math.sin(f) * r * .85); } }
    for (const sat of [0, 1, 2, 3]) for (const uclu of sat === 1 || sat === 2 ? [0, 1] : [0]) for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, X = t * w * .97, q = yar(t) ** .7, U = orta(t) + a * u * q, A = orta(t) - a * (1 - u) * q, ge = U - A, di = Math.min(.085, ge * dp) * (1 - d) + ge * .96 * d, dl = Math.min(ge - di, ge * .34) * (1 - d) * can(t, .75), c = nk(X, sat === 0 ? U + .004 : sat === 1 ? U - di : sat === 2 ? A + dl : A - .004, .012); p.push(c.x, c.y, c.z); } return p; };
  const p = konum(S[0]), renkler = [], uv = new Array(p.length / 3 * 2).fill(0), ix = [], c = new T.Color(); for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const t = Math.abs(i / n * 2 - 1); for (let j = 0; j < k; j++) { const y = Math.cos(j / k * 2 * PI); c.copy(renk).lerp(kenar, yum(y, .3, 1)).lerp(ic, yum(-y, .1, .7)).lerp(uc, yum(t, .82, 1) * .7); renkler.push(c.r, c.g, c.b); } }
  for (const r of [DIS, DIS, KARA, KARA, DIL, DIL]) for (let i = 0; i <= n; i++) { const t = Math.abs(i / n * 2 - 1); c.copy(r); if (r === DIS && o.disAra && Math.abs(i - n / 2) < .6) c.copy(KARA); renkler.push(c.r, c.g, c.b); }
  for (const d of [0, 1]) for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const s = d * (n + 1) * k, a = s + i * k + j, e = s + i * k + (j + 1) % k; d ? ix.push(a, a + k, e, e, a + k, e + k) : ix.push(a, e, a + k, e, e + k, a + k); }
  const bas = 2 * (n + 1) * k; for (const s of [0, 2, 4]) for (let i = 0; i < n; i++) { const a = bas + s * (n + 1) + i, e = a + n + 1; ix.push(a, e, a + 1, a + 1, e, e + 1); }
  const ge = geo(p, uv, ix, renkler);
  if (!ince) { const N = ge.attributes.normal.array, w = new T.BufferGeometry(); w.setIndex(ix); ge.morphTargetsRelative = true; ge.morphAttributes.position = []; ge.morphAttributes.normal = []; for (const s of S.slice(1)) { const y = konum(s); w.setAttribute("position", new T.Float32BufferAttribute(y, 3)); w.deleteAttribute("normal"); w.computeVertexNormals(); ge.morphAttributes.position.push(new T.Float32BufferAttribute(y.map((v, i) => v - p[i]), 3)); ge.morphAttributes.normal.push(new T.Float32BufferAttribute(w.attributes.normal.array.map((v, i) => v - N[i]), 3)); } }
  const a = sekil(ge, tenle(M("#fefefe", { vertexColors: true }))); a.frustumCulled = false; return a;
}

const KAS = { duz: [[.13, .43], [.28, .465], [.45, .465], [.62, .4]], kavis: [[.14, .465], [.29, .515], [.46, .52], [.62, .43]], cati: [[.12, .4], [.3, .49], [.47, .53], [.64, .42]], dusuk: [[.13, .49], [.28, .5], [.45, .455], [.61, .36]] };
// ---- Baş
// o: ten, sac, stil, yuz (oval|yuvarlak|kose|uzun|armut|kalp), goz, burun (top|uzun|kemer|kucuk|genis|sivri), sakal (1 dolu, 2 kirli), biyik (1, "kivrik", "sarkik"), gozluk, kirpik, ruj, cil, kupe, kiris, gidi, cukur, bere, sapka, maske
// kalin, kasBicim (duz|kavis|cati|dusuk), kasEgim, kapak (göz kapağının inikliği), gulus (ağız köşesi), yamuk (çarpık gülüş), dudak, agizEn, disAra, far
// ince: uzaktan görünenler için az üçgen, sabit surat
export function basYap(M, o, ince) {
  const g = new T.Group(), b = bicim(o), sakin = new T.Color(o.ten), kizgin = new T.Color("#d8472c"), koyuTen = sakin.clone().lerp(new T.Color("#7a3320"), .3), kapakTen = sakin.clone().lerp(new T.Color(o.far ?? "#8a4a34"), o.far ? .6 : .2), burunTen = sakin.clone().lerp(new T.Color("#e0402a"), .2), su = ince ? 32 : 56, hex = c => "#" + c.getHexString();
  const ten = tenle(M(o.ten)), yuzM = tenle(M("#ffffff", { vertexColors: true })), icM = M(hex(koyuTen)), kapakM = tenle(M(hex(kapakTen))), burM = tenle(M(hex(burunTen))), koyu = M("#2a1916", { roughness: 1 }), S = new T.Group(); yuzM.color.copy(sakin); g.add(S); g.sabit = S;
  const yuzD = ince ? deri(yuzM, b, o, 48, 36, true) : deri(yuzM, b, o, 124, 92); g.add(yuzD); if (!o.maske) S.add(burunYap(M, o, b, burM, ince));
  if (o.kupe) for (const x of [-1, 1]) S.add(koy(kure(.055, M(o.kupe, { metalness: .5, roughness: .3 })), x * b.en * 1.07, -.25, -.06));
  // gözler: küre yuvasında döner, kapak üstünden iner. Kapağın açısı dışarıdan -.62 (açık) ... .75 (kapalı) verilir; kişinin göz kısıklığı geometrinin içindedir
  const akM = M("#fffaf0", { emissive: "#fff1dc", emissiveIntensity: .22, roughness: 1 }), piM = ince ? akM : M("#ffffff", { emissive: "#ffffff", emissiveIntensity: .7 }), irM = M("#15100e", { roughness: 1 }), goz = [], bebek = [], kapak = [], altKapak = [], kas = [], gx = GOZ.x, gy = GOZ.y, R = Math.min(.292 * (.5 + .5 * b.en) * (o.gozBoy ?? 1), GOZ.x * b.en * .96), n1 = ince ? 14 : 24, yuv = (rr, a) => { const q = new T.SphereGeometry(rr, n1, 7, 0, PI * 2, 0, a); q.rotateX(PI / 2); return q; }, KP = (o.kapak ?? 0) * .9;
  akM.userData.uvRenk = akRenk; irM.userData.uvRenk = bebekRenk;
  for (const x of [-1, 1]) {
    const q = new T.Group(), d = new T.Group(); q.position.copy(yuzey(b, x * gx * b.en, gy, -.13)); q.rotation.y = x * .1; q.scale.set(1, 1.15, 1); q.add(sekil(new T.SphereGeometry(R, n1, n1 * .7 | 0), akM)); d.add(sekil(yuv(R * 1.02, .47 * (o.bebek ?? 1)), irM)); d.rotation.set(.06, x * -.1, 0); q.add(d);
    const p1 = new T.SphereGeometry(.042, 9, 7), p2 = new T.SphereGeometry(.018, 7, 5), py = R * Math.sin(.4 - KP) - .05; p1.scale(1, 1, .36); p2.scale(1, 1, .4); p1.translate(.055, py, R * .972); p2.translate(-.055, py - .095, R * .94); const pir = bir([p1, p2]); if (ince) pir.attributes.uv.array.fill(.45); q.add(sekil(pir, piM));
    const uG = new T.SphereGeometry(R * 1.1, n1, 9, 0, PI * 2, 0, PI / 2), aG = new T.SphereGeometry(R * 1.07, n1, 7, 0, PI * 2, PI / 2, PI / 2), K = new T.Group(), KG = -.2 + KP * 1.05; uG.rotateX(KG); K.add(sekil(uG, kapakM)); K.rotation.x = -.62; const alt = koy(sekil(aG, kapakM), 0, 0, 0, .72 - KP * .2);
    // kirpik dibi: herkeste ince koyu bir çizgi, bakışı belirginleştirir
    const kir = o.kirpik ? .036 : .026, ay = [], ck = Math.cos(KG), sk = Math.sin(KG), yer = (a, r, y = 0) => { const X = Math.sin(a) * r, Z = Math.cos(a) * r; return [X, y * ck - Z * sk, y * sk + Z * ck]; }; for (let i = -4; i <= 4; i++) ay.push(yer(i / 4 * 1.18, R * 1.105)); const kl = [seritGeo(ay, t => kir * Math.max(.2, Math.sin(PI * (x > 0 ? .06 + .78 * t : .16 + .78 * t))), ince ? 8 : 16, 6)]; if (o.kirpik) for (const [a, u] of [[.62, .09], [.92, .12], [1.2, .11]]) kl.push(seritGeo([yer(x * a, R * 1.09), yer(x * (a + .05), R * (1.16 + u), .03), yer(x * (a + .16), R * (1.12 + u * 3.4), .095)], t => .026 * (1.15 - t), 4, 5)); K.add(sekil(bir(kl), koyu));
    q.add(K, alt); g.add(q); goz.push(q); bebek.push(d); kapak.push(K); altKapak.push(alt);
    const kk = o.kalin ? .125 : o.kirpik ? .055 : .085, m = yuzey(b, x * .37, .5, .03), N = KAS[o.kasBicim ?? (o.kirpik ? "kavis" : "duz")].map(([a, c]) => yuzeyY(b, o, x * a * b.en, c - (o.maske ? .075 : 0), .012 + (o.maske ? .03 : 0)).sub(m)), w = new T.Group(), kM = telle(M(o.kas ?? o.sac)); w.position.copy(m); w.add(sekil(bir([[0, 1], ...(o.kalin && !ince ? [[-.03, .8]] : [])].map(([dy, u]) => tutamGeo(N.map((v, i) => new T.Vector3(v.x, v.y + dy + (i ? 0 : -.004), v.z + (dy ? .012 : 0)).add(m)), t => kk * u * Math.max(.2, Math.sin(PI * (.12 + .8 * t)) ** .4), .5, ince ? 8 : 12, 8).translate(-m.x, -m.y, -m.z))), kM)); w.rotation.z = x * (o.kasEgim ?? 0); g.add(w); kas.push(w);
  }
  const agiz = agizYap(M, b, o, ince); g.add(agiz);
  // kıllar, çizgiler, gözlük
  const sm = o.sac && telle(M(o.sac)); if (o.sakal === 1) { const sm = telle(M(hex(new T.Color(o.sac).multiplyScalar(.74)))); S.add(kabuk(sm, b, (x, y, z) => { const h = -.27 + .5 * Math.abs(x) ** 3.4, e = Math.hypot(x / .36, (y + .445) / .135); return Math.min((h - y) / .09, (e - 1) / .5 + .3, (z + .2) / .15) + .3; }, (x, y, z) => 1.08 + .13 * ease(-y * 1.5 - .3) + .035 * Math.abs(Math.sin(Math.atan2(x, z) * 5.5)) * ease(-y * 1.6 - .3), ince ? 64 : 92, ince ? 46 : 68)); }
  if (o.biyik || o.sakal === 1) for (const x of [-1, 1]) { const uc = o.biyik === "kivrik" ? [[.3, -.33], [.44, -.29], [.52, -.18]] : o.biyik === "sarkik" ? [[.27, -.34], [.37, -.44], [.4, -.58]] : [[.28, -.335], [.4, o.biyik ? -.36 : -.42]], u = o.biyik ? 1 : .82, nk = (X, Y, d) => [x * X, Y, yuzeyY(b, o, x * X, Y).z + d]; S.add(tutam([nk(.01, -.275, .035), nk(.13, -.285, .06), ...uc.map(([X, Y], i) => nk(X, Y, .05 - i * .012))], t => .088 * u * Math.max(.08, Math.sin(PI * (.32 + .66 * t))), sm, .8, ince ? 8 : 16, 8)); }
  if (o.cil) for (const [x, y] of [[.4, -.2], [.52, -.27], [.61, -.17]]) for (const s of [-1, 1]) { const c = kure(.026, icM); c.scale.z = .3; S.add(koy(c, s * x, y - (s > 0 ? .02 : 0), yuzeyY(b, o, x, y).z + .001)); }
  if (o.gozluk) { const once = S.children.length, c = M(typeof o.gozluk === "string" ? o.gozluk : "#3a2a22"), GX = gx * b.en + .02, HR = Math.min(R * 1.24, GX - .055); let z = goz[0].position.z + (ince ? .34 : .29); for (let i = 0; i < 16; i++) z = Math.max(z, yuzeyY(b, o, GX + Math.cos(i * PI / 8) * HR, gy - .01 + Math.sin(i * PI / 8) * HR).z + (ince ? .09 : .035) + Math.cos(i * PI / 8) * .03); for (const x of [-1, 1]) S.add(koy(sekil(new T.TorusGeometry(HR, .034, ince ? 5 : 12, ince ? 18 : 40), c), x * GX, gy - .01, z, 0, x * .12), cubuk([x * (GX + HR - .007), gy + .05, z - .035], [x * 1.04 * b.en, gy, .0], .026, c)); S.add(serit([[-(GX - HR * .93), gy + .06, z + .01], [0, gy + .1, z + .03], [GX - HR * .93, gy + .06, z + .01]], () => .03, c, 6, 7)); S.children.slice(once).forEach((x, i) => { if (i % 2 === 0) x.userData.katli = 2; }); } /* katli 1: üstü ve altı ayrı seyrelir (şapka), 2: hiç seyrelmez (gözlük) */
  // saç, bere, şapka
  const ort = o.bere || o.sapka; if (o.sac && !o.maske) S.add(ort ? kep(sm, b, [o.sapka ? .55 : .42, .04, -.5], () => 1.05, su, 14) : sacYap(M, o, b, ince));
  if (ort && o.sac && !o.maske && o.stil !== "kel") for (const x of [-1, 1]) for (let i = 0; i < 2; i++) S.add(tutam([nok(b, x * (1.16 + i * .22), .3, 1.03), nok(b, x * (1.22 + i * .22), .06, 1.09), nok(b, x * (1.2 + i * .24), -.2 - i * .06, 1.02)], tutamKal(.12), sm, .5, ince ? 6 : 9, 6)); // şapkanın altından çıkan favori
  if (o.maske) S.add(kabuk(M("#1b1c1f"), b, (x, y, z) => (.3 - Math.abs(y - .13)) / .1 + .3, () => 1.03, su, ince ? 22 : 40));
  if (o.bere) { const m = kumasla(M(o.bere), 5), k = kumasla(M(o.kenar ?? o.bere), 5); S.add(kep(m, b, [.44, .34, .1], (x, y, z) => 1.12 + .1 * ease((y - .4) * 2) + .012 * Math.cos(Math.atan2(x, z) * 24), ince ? 40 : 96, 18), kabuk(k, b, (x, y, z) => { const h = z > 0 ? .28 + .14 * z ** 1.6 : .28 - .24 * (-z); return (.15 - Math.abs(y - h - .1)) / .08 + .2; }, (x, y, z) => 1.21 + .018 * Math.cos(Math.atan2(x, z) * 34), ince ? 48 : 140, ince ? 30 : 84)); if (o.pervane); else if (!o.maske) for (let i = 0; i < (ince ? 9 : 26); i++) { const y = 1 - 2 * (i + .5) / (ince ? 9 : 26), a = i * 2.4, q = Math.sqrt(1 - y * y) * .17; S.add(koy(kure(.1, M(o.ponpon ?? "#fbf3e2")), Math.sin(a) * q, b.boy * 1.27 + y * .17, -.04 + Math.cos(a) * q)); } else S.add(koy(kure(.12, k), 0, b.boy * 1.26, -.04)); }
  if (o.pervane) { const y = b.boy * 1.12 + .06, p = new T.Group(), m = M(o.pervane), k = M(o.kenar ?? "#f2c14e"); for (const x of [-1, 1]) { const c = kure(.3, x < 0 ? m : k); c.scale.set(1, .12, .36); p.add(koy(c, x * .3, 0, 0, x * .35)); } p.add(kure(.07, k)); p.position.set(0, y + .24, -.02); g.add(cubuk([0, y, -.02], [0, y + .26, -.02], .03, m), p); g.pervane = p; }
  if (o.sapka) { const m = kumasla(M(o.sapka), 5), h = new T.Group(), L = (p, mm, n = 14) => sekil(new T.LatheGeometry(new T.SplineCurve(p.map(([a, c]) => new T.Vector2(a, c))).getPoints(ince ? n : 26), ince ? 20 : 44), mm); const tac = L([[1.06, 0], [1.04, .25], [.96, .55], [.88, .74], [.7, .8], [.35, .72], [.001, .68]], m); tac.scale.set(.97, Math.max(1, (b.boy * 1.09 - .42) / .68), 1.02); /* saçın tepesi şapkanın çukurundan çıkmasın */ const ken = L([[1.0, .03], [1.25, .0], [1.5, .03], [1.62, .1], [1.6, .15], [1.4, .08], [1.05, .1]], m, 7); ken.scale.z = 1.06; ken.userData.katli = 1; h.add(tac, ken, koy(silindir(1.07, 1.085, .2, M("#231c1a"), ince ? 26 : 44), 0, .19, 0)); S.add(koy(h, 0, .42, -.05, -.06)); }

  g.goz = goz; g.kapak = kapak; g.ten = ten; g.R = R;
  // Canlılık motorunun (can.js) tuttuğu uçlar. Duruşlar buradan okunur, her karede yazılır
  g.uclar = { kapak, altKapak, altTaban: altKapak[0].rotation.x, kas, kasY: kas[0].position.y, kasZ: kas.map(k => k.rotation.z), agiz: agiz.morphTargetInfluences ?? [], yuz: yuzD.morphTargetInfluences ?? [], bebek, kasPay: ort || o.maske ? .05 : o.sac && SAC_CIZGI[o.stil] ? sinir((SAC_CIZGI[o.stil][0] - .6) * .42, .045, .14) : .14 }; // kasPay: kaş saçın ya da şapkanın altına girmeden ne kadar kalkabilir
  const { agiz: ag, yuz: yz } = g.uclar;
  g.kirp = a => { for (const k of kapak) k.rotation.x = a; }; g.bakis = (x, y) => { for (let i = 0; i < 2; i++) bebek[i].rotation.set(sinir(-y * 5, -.42, .5), sinir(x * 5, -.5, .5) + (i ? -.06 : .06), 0); };
  // Öfke rengi ayrı durur: can.js mimiği sürerken renk sahneden gelmeye devam eder
  g.kizar = r => { r = sinir(r, 0, 1); for (const [m, c, k] of [[ten, sakin, .6], [yuzM, sakin, .6], [icM, koyuTen, .6], [burM, burunTen, .6], [kapakM, kapakTen, .5]]) m.color.copy(c).lerp(kizgin, r * k); };
  g.ruh = (r, fark = 0) => { r = sinir(r, 0, 1); g.kizar(r); for (let i = 0; i < 2; i++) { const x = i ? 1 : -1; kas[i].rotation.z = g.uclar.kasZ[i] + x * r * .5; kas[i].position.y = g.uclar.kasY - r * .07 + (i ? fark : -fark * .4); } if (ag.length) { ag[1] = r; ag[0] = ag[2] = ag[3] = ag[4] = 0; yz[0] = yz[1] = 0; } };
  let guldu = false; g.gul = v => { if (!ag.length) return; if (v) { ag[0] = .85; ag[1] = 0; ag[2] = .7; yz[0] = 1; yz[1] = .6; } else if (guldu) ag[0] = ag[2] = yz[0] = yz[1] = 0; guldu = !!v; for (let i = 0; i < 2; i++) altKapak[i].rotation.x = g.uclar.altTaban - (v ? .2 : 0); };
  return g;
}
