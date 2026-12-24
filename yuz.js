// Yüz ve saç. Baş 1 birim yarıçaplı, ortası (0,0,0), +z'ye bakar. Camdaki müşteri, yoldaki yolcu ve çalışanlar aynı yüzden çıkar.
import * as T from "three";
import { koy, kutu, kure, kapsul, silindir, sekil, cubuk } from "./parca.js"; import { akDoku, akRenk, irisDoku, irisRenk, telle, telUv, tenle } from "./ten.js";
const PI = Math.PI, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, sinir = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- Kafanın biçimi: birim küreyi çenesi, yanağı olan başa çevirir
const bicim = o => ({ en: o.yuzEn ?? 1, boy: o.yuzBoy ?? 1.12, cene: o.cene ?? .09, yanak: o.yanak ?? .06 });
const olcek = (b, y, rr) => { const a = Math.max(0, -y), u = Math.max(0, y); return (1 - b.cene * a ** 1.8 + b.yanak * Math.exp(-(((y + .3) / .3) ** 2)) - .04 * u * u) * (a ? Math.max(rr, 1e-4) ** (-.22 * Math.min(1, a * 2)) : 1); };
const derin = y => .97 * (1 - .1 * Math.max(0, -y) ** 2), dik = (b, y) => b.boy * (y < 0 ? 1.03 : 1);
const kafa = (b, x, y, z) => { const k = olcek(b, y, Math.hypot(x, z)); return [x * k * b.en, y * dik(b, y), z * k * derin(y)]; };
// Yüzün üstünde (X, Y) noktası: ağız, kaş, göz buraya oturur, gömülmez
const yuzey = (b, X, Y, dis = 0) => { const y = sinir(Y / dik(b, Y), -.98, .98), R = Math.sqrt(1 - y * y), k = olcek(b, y, R), x = sinir(X / (k * b.en), -R * .98, R * .98); return new T.Vector3(X, Y, Math.sqrt(R * R - x * x) * k * derin(y) + dis); };
// Yön (yatay açı, yükseklik açısı) ile kafanın üstünde bir nokta
const nok = (b, az, el, k = 1) => kafa(b, Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).map(v => v * k);

// Başın üstüne giyilen ince kabuk (saç, sakal, bere, maske). ic: 0-1, nerede var; kat: ne kadar kalın
function kabuk(m, b, ic, kat, su = 44, sv = 30) {
  const ge = new T.SphereGeometry(1, su, sv), p = ge.attributes.position, var_ = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = ic ? ease(ic(x, y, z)) : 1, k = ic ? .95 + v * (kat(x, y, z) - .95) : 1, c = kafa(b, x, y, z); var_.push(v); p.setXYZ(i, c[0] * k, c[1] * k, c[2] * k); }
  if (ic) { const I = ge.index.array, y = []; for (let i = 0; i < I.length; i += 3) if (var_[I[i]] + var_[I[i + 1]] + var_[I[i + 2]] > 0) y.push(I[i], I[i + 1], I[i + 2]); ge.setIndex(y); }
  ge.computeVertexNormals(); const N = ge.attributes.normal; // kürenin dikiş yeri çizgi yapmasın
  for (let j = 0; j <= sv; j++) { const a = j * (su + 1), z = a + su, n = [0, 1, 2].map(k => N.array[a * 3 + k] + N.array[z * 3 + k]), u = Math.hypot(...n) || 1; for (const q of [a, z]) N.setXYZ(q, n[0] / u, n[1] / u, n[2] / u); }
  return sekil(telUv(ge, 46, 6), m);
}
// Saç çizgisi: önde, yanda, arkada hangi yükseklikte başlar
const cizgi = (on, yan, arka) => (x, y, z) => { const h = z > 0 ? yan + (on - yan) * z ** 1.6 : yan + (arka - yan) * (-z) ** .8; return (y - h) / .12 + .5; };

// Tepeden saç çizgisine kadar inen kep: kenarı ızgaraya değil çizgiye oturur, tırtık yapmaz
function kep(m, b, [on, yan, arka], kat, su = 56, sv = 20) {
  const p = [], uv = [], ix = [], kc = 4, top = sv + kc; for (let j = 0; j <= su; j++) { const az = j / su * 2 * PI, c = Math.cos(az); let y = .3; for (let i = 0; i < 14; i++) { const z = c * Math.sqrt(1 - y * y), h = z > 0 ? yan + (on - yan) * z ** 1.6 : yan + (arka - yan) * (-z) ** .8; y += (h - y) * .6; } const alt = Math.asin(sinir(y, -.97, .97));
    for (let i = 0; i <= top; i++) { const e = i <= sv ? PI / 2 + (alt - PI / 2) * (i / sv) ** .85 : alt - .035 * Math.sin((i - sv) / kc * PI / 2), x = Math.sin(az) * Math.cos(e), Y = Math.sin(e), z = Math.cos(az) * Math.cos(e), K = kat(x, Y, z), k = i <= sv - 1 ? K : K + (.97 - K) * (1 - Math.cos((i - sv + 1) / (kc + 1) * PI / 2)); p.push(...kafa(b, x, Y, z).map(v => v * k)); uv.push(Math.abs(1 - 2 * j / su) * 52, i / top * 3); } }
  for (let j = 0; j < su; j++) for (let i = 0; i < top; i++) { const a = j * (top + 1) + i, c = a + top + 1; ix.push(a, a + 1, c, c, a + 1, c + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals(); const N = ge.attributes.normal, son = su * (top + 1); for (let i = 0; i <= top; i++) { const n = [0, 1, 2].map(k => N.array[i * 3 + k] + N.array[(son + i) * 3 + k]), u = Math.hypot(...n) || 1; for (const q of [i, son + i]) N.setXYZ(q, n[0] / u, n[1] / u, n[2] / u); }
  return sekil(ge, m);
}

// Noktalardan geçen, kalınlığı değişen boru: saç tutamı, kaş, ağız, bıyık
export function seritGeo(nokta, kal, n = 16, k = 8) {
  const e = new T.CatmullRomCurve3(nokta.map(p => p.isVector3 ? p : new T.Vector3(...p))), F = e.computeFrenetFrames(n), p = [], uv = [], ix = [], c = new T.Vector3(), sira = nokta.length * 7.3 + (nokta[0].x ?? nokta[0][0]) * 31;
  for (let i = 0; i <= n; i++) { e.getPointAt(i / n, c); const r = kal(i / n); for (let j = 0; j < k; j++) { const a = j / k * 2 * PI, x = Math.cos(a) * r, y = Math.sin(a) * r, N = F.normals[i], B = F.binormals[i]; p.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y); uv.push(sira + Math.abs(1 - 2 * j / k) * 9, i / n * 2); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; ix.push(a, b, a + k, b, b + k, a + k); }
  const bas = p.length / 3; for (const i of [0, n]) { e.getPointAt(i / n, c); p.push(c.x, c.y, c.z); uv.push(sira, i / n * 2); } for (let j = 0; j < k; j++) { const j1 = (j + 1) % k; ix.push(bas, j1, j, bas + 1, n * k + j, n * k + j1); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals(); return ge;
}
export const serit = (nokta, kal, m, n, k) => sekil(seritGeo(nokta, kal, n, k), m);
const tutamKal = r => t => r * Math.max(.05, Math.sin(PI * (.2 + .72 * t)));

// ---- Saç
function sacYap(M, o, b, ince) {
  const g = new T.Group(), m = telle(M(o.sac)), su = ince ? 36 : 56, sv = ince ? 24 : 38, L = (p, r, n = 14) => g.add(serit(p, tutamKal(r), m, ince ? 9 : n, ince ? 6 : 9)), B = (az, el, k) => nok(b, az, el, k), E = b.en;
  const ust = (on, yan, arka, kat) => g.add(kep(m, b, [on, yan, arka], kat, su, ince ? 12 : 20)), stil = o.stil;
  if (stil === "kisa") { ust(.74, .1, -.5, (x, y) => 1.07 + .05 * ease((y - .2) * 2)); for (let i = 0; i < 5; i++) { const e = .76 + i * .16; L([B(-.85 + i * .05, e - .16, 1.03), B(-.3, e + .07, 1.1), B(.3, e + .05, 1.11), B(.88 - i * .04, e - .2, 1.03)], .17 - i * .008); } for (const x of [-1, 1]) L([B(x * 1.28, .34, 1.05), B(x * 1.34, .1, 1.05), B(x * 1.36, -.12, 1.0)], .1); }
  else if (stil === "dik") { ust(.74, .1, -.5, (x, y) => 1.07 + .06 * ease((y - .2) * 2)); // kısa, fırça gibi: her tutam kendi yerinden yukarı ve öne açılır, uçlar tepede toplanmaz (topuz gibi durmasın)
    const diken = (a, e, boy, kal) => { const [x, y, z] = ((q) => Array.isArray(q) ? q : [q.x, q.y, q.z])(B(a, e, 1.0)), d = Math.hypot(x * .55, .8, z * .3 + .22), k = boy / d; L([[x, y, z], [x + x * .55 * k * .5, y + .8 * k * .55, z + (z * .3 + .1) * k * .5], [x + x * .55 * k, y + .8 * k, z + (z * .3 + .3) * k]], kal, 10); };
    for (const [e, n, yay, boy, kal] of ince ? [[.74, 9, .27, .27, .15], [.98, 8, .36, .27, .155], [1.2, 7, .52, .25, .16]] : [[.72, 12, .2, .34, .115], [.86, 12, .23, .4, .12], [1.02, 11, .28, .42, .125], [1.2, 9, .42, .4, .13], [1.4, 6, .9, .36, .13]]) for (let i = 0; i < n; i++) diken((i - (n - 1) / 2) * yay, e + .04 * Math.cos(i * 2.3), boy + .035 * Math.cos(i * 1.7 + e * 5), kal);
    for (let i = 0; i < 6; i++) diken(PI + (i - 2.5) * .5, 1.12, .2, .16); }
  else if (stil === "topuz" || stil === "at") { ust(.72, .06, -.62, () => 1.05); for (let i = -6; i <= 6; i++) { const a = i * .25; g.add(serit([B(a, .8 - .42 * (Math.abs(i) / 6) ** 1.5, 1.02), B(a * 1.02, 1.02, 1.07), B(a * .8, 1.3, 1.08), B(a * .3, 1.5, 1.07)], t => .15 * Math.max(.08, Math.sin(PI * (.04 + .8 * t)) ** .8), m, ince ? 9 : 16, ince ? 6 : 9)); }
    if (stil === "topuz") { const t = new T.SphereGeometry(.4, ince ? 18 : 32, ince ? 12 : 22), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .055 * Math.sin(Math.atan2(x, z) * 3 + y * 13); p.setXYZ(i, x * k, y * k * .92, z * k); } t.computeVertexNormals(); g.add(koy(sekil(telUv(t, 22, 2), m), 0, b.boy + .24, -.2, -.2), koy(sekil(new T.TorusGeometry(.24, .06, 8, 24), M(o.toka ?? "#8c3b46")), 0, b.boy + .01, -.14, PI / 2 - .2)); }
    else { g.add(koy(sekil(new T.TorusGeometry(.15, .07, 8, 20), M(o.toka ?? "#f2c14e")), .28, b.boy * .93, -.62, .9, .4)); L([[.2, b.boy * .9, -.55], [.62, b.boy * 1.1, -.8], [1.12, .55, -.75], [1.2, -.25, -.5], [1.02, -.95, -.3]], .3, 24); L([[.2, b.boy * .85, -.6], [.7, b.boy * .9, -.95], [1.0, .3, -.95], [1.32, -.5, -.6]], .22, 20); } }
  else if (stil === "cifte") { ust(.86, .06, -.7, () => 1.06); for (const x of [-1, 1]) { for (let i = 0; i < 5; i++) { const a = x * (.05 + i * .27); g.add(serit([B(x * .02, 1.35 - i * .16, 1.05), B(a, 1.08 - i * .1, 1.08), B(x * 1.35, .46 - i * .05, 1.06)], t => .16 * Math.max(.1, Math.sin(PI * (.08 + .84 * t)) ** .7), m, ince ? 8 : 16, ince ? 6 : 9)); }
    g.add(koy(sekil(new T.TorusGeometry(.13, .065, 8, 20), M(o.toka ?? "#f2c14e")), x * 1.06 * E, .42, -.12, 0, PI / 2, 0)); L([[x * 1.06 * E, .42, -.12], [x * 1.42 * E, .5, -.1], [x * 1.62 * E, .1, -.04], [x * 1.5 * E, -.42, .04]], .27, 20); } }
  else if (stil === "uzun") { ust(.78, -.1, -.95, (x, y) => 1.08 + .05 * ease((y - .1) * 2)); const s = kapsul(.8, .75, m); telUv(s.geometry, 34, 2); s.scale.set(1.12 * E, 1, .55); g.add(koy(s, 0, -.5, -.5));
    for (const [x, a] of [[-1, .24], [1, .24]]) for (let i = 0; i < 3; i++) { const u = x < 0 ? a - .1 : a; L([B(u, 1.2 - i * .16, 1.07), B(x * (.55 + i * .22) + (x < 0 ? .1 : 0), .84 - i * .1, 1.15 + i * .01), B(x * (1.12 + i * .2), .26, 1.14 + i * .02), [x * (1.0 + i * .03) * E, -.5, .3 - i * .28], [x * (.86 + i * .06) * E, -1.2 - (i === 1 ? .12 : 0), .4 - i * .3]], .25, 24); } }
  else if (stil === "kut") { ust(.62, -.4, -.75, (x, y) => 1.08 + .06 * ease((y + .1) * 1.5)); for (let i = -5; i <= 5; i++) { const a = i * .19; L([B(a * .55, 1.3, 1.1), B(a * .95, .9, 1.17), B(a * 1.05, .52 - .006 * i * i, 1.1)], .17); } for (const x of [-1, 1]) for (let i = 0; i < 3; i++) L([B(x * (.95 + i * .4), .8, 1.12), B(x * (1.1 + i * .4), .2, 1.2), B(x * (1.12 + i * .4), -.35, 1.2), B(x * (.98 + i * .4), -.68, 1.12)], .24, 18); }
  else if (stil === "kivircik") { ust(.6, .06, -.6, () => 1.08); const N = ince ? 70 : 120, r = ince ? .23 : .2; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, a = i * 2.399963, R = Math.sqrt(1 - y * y), x = Math.sin(a) * R, z = Math.cos(a) * R; if (cizgi(.7, .16, -.45)(x, y, z) < .4) continue; const c = kafa(b, x, y, z), k = sekil(new T.SphereGeometry(r * (1 + .22 * Math.sin(i * 1.7)), ince ? 7 : 12, ince ? 5 : 9), m); telUv(k.geometry, 6); g.add(koy(k, c[0] * 1.09, c[1] * 1.09, c[2] * 1.09)); } }
  else if (stil === "kel") { g.add(kabuk(m, b, (x, y, z) => Math.min((.14 - z) / .14, (.24 - y) / .12, (y + .52) / .12) + .3, (x, y, z) => 1.06 + .015 * Math.sin(Math.atan2(x, z) * 22), su, sv)); }
  return g;
}

// ---- Yontu: yüzün üstünde (X, Y) noktasında kabartı. Burun, yanak, göz çukuru, dudak ve çene tek parça deriden çıkar
const can = (x, s) => Math.exp(-((x / s) ** 2)), yum = (x, a, b) => ease((x - a) / (b - a));
const BURUN = { top: { r: .17, h: .235, kok: .03, by: -.08 }, uzun: { r: .15, h: .3, kok: .09, by: -.14 }, kemer: { r: .16, h: .29, kok: .14, by: -.09 }, kucuk: { r: .125, h: .165, kok: .015, by: -.08 } };
const agizY = (X, gen) => -.52 + .15 * (X / gen) ** 2; // gülümseyen ağzın çizgisi
function yontu(b, o, X, Y) {
  const n = BURUN[o.burun ?? "top"], ax = Math.abs(X), e = b.en; let h = 0;
  const d = Math.hypot(X / 1.04, (Y - n.by) * (Y < n.by ? 1.12 : .94)) / (n.r * 1.18), uc = d < 1 ? n.h * (1 - d ** 2.5) ** .62 : 0, q = yum(Y, .4, n.by), sirt = Y > n.by - .02 ? (n.kok + (n.h * .74 - n.kok) * q ** 1.5) * can(X, .07 + .05 * q) * yum(Y, .44, .24) : 0; // uç ve sırt
  const kanat = n.h * .5 * can(Math.hypot((ax - n.r * .86) * 1.05, Y - n.by + n.r * .3), n.r * .46); h += Math.max(uc, sirt) + Math.min(uc, sirt) * .12; h = Math.max(h, kanat) + Math.min(h, kanat) * .3;
  const gd = Math.hypot((ax - .36 * e) / 1.12, Y - .14); h += -.045 * Math.exp(-((gd / .25) ** 4)) + .03 * can(Math.hypot((ax - .34 * e) / 1.7, Y - .47), .13); // göz çukuru, kaş kemeri
  h += .05 * can(Math.hypot(ax - .54 * e, (Y + .24) * 1.15), .2) + .045 * can(Math.hypot(X / 1.3, Y + .92), .17); // yanak, çene
  const my = agizY(X, .3), ic = yum(ax, .3, .16); h += ic * (.03 * can(Y - my - .05, .038) + .042 * can(Y - my + .062, .046) * yum(ax, .26, .1) - .022 * can(Y - my + .15, .05)) - .014 * can(X, .035) * yum(Y, -.4, -.34) * yum(Y, -.22, -.28); // dudak, dudak altı, burun altı oluğu
  if (o.kiris) h += -.02 * can(ax - (.25 + .2 * yum(Y, -.16, -.5)), .022) * yum(Y, -.6, -.5) * yum(Y, -.14, -.2) - .009 * (can(Y - .64 - .02 * Math.cos(X * 5), .016) + can(Y - .76 - .02 * Math.cos(X * 5), .016)) * yum(ax, .5, .3);
  return h;
}
const yuzeyY = (b, o, X, Y, dis = 0) => { const p = yuzey(b, X, Y, dis); p.z += yontu(b, o, X, Y); return p; };
// Kafanın derisi: ızgara yüzün ortasında sık, ensede seyrek. Renk köşelerde: allık, göz altı, dudak, kirli sakal, kıvrımların gölgesi
function deri(m, b, o, su = 128, sv = 96) {
  const p = [], C = [], uv = [], ix = [], ten = new T.Color(o.ten); for (let j = 0; j <= sv; j++) { const v = j / sv * 2 - 1, el = -PI / 2 * (.6 * v + .4 * v ** 3); for (let i = 0; i <= su; i++) { const u = i / su * 2 - 1, az = PI * (.36 * u + .64 * u ** 3), x = Math.sin(az) * Math.cos(el), y = Math.sin(el), z = Math.cos(az) * Math.cos(el), c = kafa(b, x, y, z), on = yum(z, .12, .5), X = c[0], Y = c[1], ax = Math.abs(X), h = on ? yontu(b, o, X, Y) * on : 0; p.push(X, Y, c[2] + h); uv.push(i / su, 1 - j / sv);
    const al = on * Math.exp(-(((ax - .56) / .2) ** 2) - (((Y + .27) / .17) ** 2)), kl = o.sakal === 2 ? .5 * ease(Math.min((-.2 + .75 * Math.abs(x) ** 3.2 - y) / .2, (z + .25) / .2, (Math.hypot(x / .3, (y + .42) / .09) - .8) / .5)) : 0, bn = BURUN[o.burun ?? "top"], bu = on * can(Math.hypot(X, Y - bn.by), bn.r * 1.05), gd = Math.hypot((ax - .36 * b.en) / 1.1, Y - .13), go = on * Math.exp(-(((gd - .25) / .06) ** 2)), my = agizY(X, .3), du = on * yum(ax, .27, .17) * Math.max(can(Y - my - .035, .035), can(Y - my + .055, .05)), de = on * can(Math.hypot((ax - bn.r * .4) * 1.1, Y - bn.by + bn.r * .92), bn.r * .22), ks = on * yum(ax, .32, .1) * can(Y - my + .15, .05), kv = o.kiris ? on * can(ax - (.25 + .2 * yum(Y, -.16, -.5)), .025) * yum(Y, -.62, -.5) * yum(Y, -.12, -.2) : 0;
    const g = (1 - .2 * go) * (1 - .5 * de) * (1 - .14 * ks) * (1 - .16 * kv), k = al * .9 + bu * .55 + du * .85; C.push((1 - kl * .75) * g, (1 - .17 * k) * (1 - kl * .55) * g * (1 - .06 * go), (1 - .18 * k) * (1 - kl * .4) * g * (1 - .06 * go)); } }
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, c = a + su + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); ge.setAttribute("color", new T.Float32BufferAttribute(C, 3)); ge.setIndex(ix); ge.computeVertexNormals(); const N = ge.attributes.normal;
  for (let j = 0; j <= sv; j++) { const a = j * (su + 1), z = a + su, n = [0, 1, 2].map(k => N.array[a * 3 + k] + N.array[z * 3 + k]), u = Math.hypot(...n) || 1; for (const q of [a, z]) N.setXYZ(q, n[0] / u, n[1] / u, n[2] / u); } return sekil(ge, m);
}

// ---- Baş
// o: ten, sac, stil, goz, burun (top|uzun|kemer|kucuk), sakal (1 dolu, 2 kirli), biyik, gozluk, kirpik, ruj, cil, kupe, kiris, kalin (kaş), bere, sapka, maske
// ince: uzaktan görünenler için az üçgen, sabit surat
export function basYap(M, o, ince) {
  const g = new T.Group(), b = bicim(o), sakin = new T.Color(o.ten), kizgin = new T.Color("#d8472c"), koyuTen = new T.Color(o.ten).lerp(new T.Color("#7a3320"), .3), su = ince ? 32 : 56, sv = ince ? 22 : 40;
  const ten = tenle(M(o.ten)), yuzM = tenle(M("#ffffff", { vertexColors: true })), icM = M("#" + koyuTen.getHexString()), koyu = M("#231c1a"), S = new T.Group(); yuzM.color.copy(sakin); g.add(S); g.sabit = S;
  S.add(ince ? deri(yuzM, b, o, 48, 36) : deri(yuzM, b, o));
    // kulak
  for (const x of [-1, 1]) { const k = kure(.2, ten), i = kure(.12, icM); k.scale.set(.5, 1.1, .85); i.scale.set(.4, 1.1, .8); if (!ince) S.add(koy(sekil(new T.TorusGeometry(.165, .045, 10, 26, PI * 1.35), ten), x * b.en * 1.045, .02, -.05, 0, x * (PI / 2 - .25), x > 0 ? -.55 : -.8)); S.add(koy(k, x * b.en * 1.0, -.02, -.06, 0, x * -.25), koy(i, x * b.en * 1.065, -.01, .015, 0, x * -.25)); if (o.kupe) S.add(koy(kure(.06, M(o.kupe, { metalness: .5, roughness: .3 })), x * b.en * 1.03, -.29, .02)); }
  // gözler: küre yuvasında döner, kapak üstünden iner
  const akM = M("#ffffff", { map: akDoku(), roughness: .22 }), piM = ince ? akM : M("#ffffff", { emissive: "#ffffff", emissiveIntensity: .6 }), irM = M("#ffffff", { map: irisDoku(o.goz ?? "#6b4226", o.gozKoyu ?? "#2c1c14"), roughness: .12 }), goz = [], bebek = [], kapak = [], kas = [], gx = .36, gy = .14, R = .225, n1 = ince ? 16 : 28, yuv = (rr, a) => { const q = new T.SphereGeometry(rr, n1, 7, 0, PI * 2, 0, a); q.rotateX(PI / 2); return q; };
  akM.userData.uvRenk = akRenk; irM.userData.uvRenk = irisRenk(o.goz ?? "#6b4226", o.gozKoyu ?? "#2c1c14");
  for (const x of [-1, 1]) {
    const q = new T.Group(), d = new T.Group(); q.position.copy(yuzey(b, x * gx * b.en, gy, -.1)); q.rotation.y = x * .12; q.add(sekil(new T.SphereGeometry(R, n1, n1 * .7 | 0), akM)); d.add(sekil(yuv(R * 1.02, .57), irM)); d.rotation.set(.06, x * -.1, 0); q.add(d);
    const pir = kure(.036, piM); if (ince) pir.geometry.attributes.uv.array.fill(.45); q.add(koy(pir, .07, .085, R * .95)); const ust = sekil(new T.SphereGeometry(R * 1.09, n1, 10, 0, PI * 2, 0, PI / 2), ten), alt = sekil(new T.SphereGeometry(R * 1.06, n1, 8, 0, PI * 2, PI / 2, PI / 2), ten), K = new T.Group(); K.add(ust); K.rotation.x = -.62; koy(alt, 0, 0, 0, .72);
    const kir_ = o.kirpik ? .02 : .011, ay = []; for (let i = -4; i <= 4; i++) { const a = i / 4 * 1.12; ay.push([Math.sin(a) * R * 1.1, 0, Math.cos(a) * R * 1.1]); } K.add(serit(ay, t => kir_ * Math.max(.2, Math.sin(PI * (.08 + .84 * t))), o.kirpik ? koyu : icM, ince ? 8 : 16, 6)); if (o.kirpik) for (const [a, u] of [[.62, .1], [.92, .12], [1.15, .1]]) K.add(serit([[x * Math.sin(a) * R * 1.08, 0, Math.cos(a) * R * 1.08], [x * Math.sin(a) * R * (1.1 + u * 4.2), .06, Math.cos(a) * R * 1.12]], t => .02 * (1.1 - t), koyu, 4, 5));
    q.add(K, alt); g.add(q); goz.push(q); bebek.push(d); kapak.push(K);
    const kk = o.kalin ? .068 : o.kirpik ? .034 : .048, m = yuzey(b, x * .37, .5, .03), N = [[.14, .5], [.27, .54], [.43, .535], [.6, .45]].map(([a, c]) => yuzeyY(b, o, x * a, c, .012).sub(m)), w = new T.Group(); w.position.copy(m); w.add(serit(N, t => kk * Math.max(.12, Math.sin(PI * (.14 + .8 * t)) ** .8), telle(M(o.kas ?? o.sac)), ince ? 8 : 14, 8)); g.add(w); kas.push(w);
  }
  // ağız: huysuzlandıkça gülüş düzleşir, sonra ters döner
  const ay = -.47, gen = o.ruj ? .25 : .3, agizG = [], kal = o.ruj ? .042 : .03, agizM = M(o.ruj ?? "#5a2620"), agizYap = k => agizG[k] ??= (() => { const m = 1 - k / 6, p = []; for (let i = -4; i <= 4; i++) { const t = i / 4; p.push(yuzeyY(b, o, t * gen, ay + (m > 0 ? -.05 : .03) * Math.abs(m) + m * .15 * t * t, .004)); } return seritGeo(p, t => kal * (.35 + .65 * Math.sin(PI * t) ** .7), ince ? 10 : 20, 8); })();
  const agiz = sekil(agizYap(0), agizM); let sonAgiz = 0; g.add(agiz);
  let kahkaha; const gulYap = () => { const q = new T.Group(), yama = (gn, us, bo, dis, m) => { const p = [], ix = [], a = 14, c = 8; for (let j = 0; j <= c; j++) for (let i = 0; i <= a; i++) { const t = i / a * 2 - 1, v = yuzeyY(b, o, t * gn, us + .05 * t * t - j / c * bo * Math.sqrt(1 - t * t * .98), dis); p.push(v.x, v.y, v.z); } for (let j = 0; j < c; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; ix.push(k, k + a + 1, k + 1, k + 1, k + a + 1, k + a + 2); } const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setIndex(ix); ge.computeVertexNormals(); return sekil(ge, m); }; q.add(yama(.31, -.36, .33, .012, M("#5e1b1c")), yama(.265, -.375, .085, .02, M("#fffaf0")), yama(.17, -.55, .12, .02, M("#d4606a"))); return q; };
  // kıllar, çizgiler, gözlük
  const sm = o.sac && telle(M(o.sac)); if (o.sakal === 1) S.add(kabuk(sm, b, (x, y, z) => { const h = -.27 + .62 * Math.abs(x) ** 3.2, e = Math.hypot(x / .37, (y + .4) / .125); return Math.min((h - y) / .09, (e - 1) / .5 + .3, (z + .2) / .15) + .3; }, (x, y, z) => 1.07 + .1 * ease(-y * 1.5 - .3) + .012 * Math.sin(Math.atan2(x, z) * 24 + y * 5), ince ? 64 : 96, ince ? 46 : 72));
  if (o.biyik || o.sakal === 1) for (const x of [-1, 1]) { const k = o.biyik ? 1 : .8; S.add(serit([[0, -.24, yuzey(b, 0, -.24).z + .05], [x * .15, -.255, yuzey(b, x * .15, -.255).z + .06], [x * .3, -.32, yuzey(b, x * .3, -.32).z + .035], [x * .4, o.biyik ? -.29 : -.38, yuzey(b, x * .4, -.3).z + .01]], t => .085 * k * Math.max(.1, Math.sin(PI * (.36 + .62 * t))), sm, ince ? 8 : 14, 8)); }
  if (o.cil) for (const [x, y] of [[.3, -.14], [.42, -.2], [.52, -.12], [.4, -.09], [.55, -.23]]) for (const s of [-1, 1]) { const c = kure(.021, icM); c.scale.z = .3; S.add(koy(c, s * x, y - (s > 0 ? .02 : 0), yuzey(b, x, y).z + .002)); }
  if (o.gozluk) { const c = M(typeof o.gozluk === "string" ? o.gozluk : "#3a2a22"), z = goz[0].position.z + .27; for (const x of [-1, 1]) S.add(koy(sekil(new T.TorusGeometry(.275, .035, ince ? 7 : 12, ince ? 22 : 40), c), x * gx * b.en, gy - .01, z, 0, x * .12), cubuk([x * (gx + .27) * b.en, gy + .05, z - .05], [x * 1.02 * b.en, gy, .02], .026, c)); S.add(serit([[-.1, gy + .03, z + .01], [0, gy + .075, z + .035], [.1, gy + .03, z + .01]], () => .028, c, 6, 7)); }
  // saç, bere, şapka
  const ort = o.bere || o.sapka; if (o.sac && !o.maske) S.add(ort ? kep(sm, b, [o.sapka ? .55 : .42, .04, -.5], () => 1.05, su, 14) : sacYap(M, o, b, ince));
  if (o.maske) S.add(kabuk(M("#1b1c1f"), b, (x, y, z) => (.3 - Math.abs(y - .13)) / .1 + .3, () => 1.03, su, sv));
  if (o.bere) { const m = M(o.bere), k = M(o.kenar ?? o.bere); S.add(kep(m, b, [.44, .34, .1], (x, y, z) => 1.12 + .1 * ease((y - .4) * 2) + .012 * Math.cos(Math.atan2(x, z) * 24), ince ? 40 : 96, 18), kabuk(k, b, (x, y, z) => { const h = z > 0 ? .28 + .14 * z ** 1.6 : .28 - .24 * (-z); return (.15 - Math.abs(y - h - .1)) / .08 + .2; }, (x, y, z) => 1.21 + .018 * Math.cos(Math.atan2(x, z) * 34), ince ? 48 : 140, ince ? 30 : 84)); if (o.pervane); else if (!o.maske) for (let i = 0; i < (ince ? 9 : 26); i++) { const y = 1 - 2 * (i + .5) / (ince ? 9 : 26), a = i * 2.4, q = Math.sqrt(1 - y * y) * .17; S.add(koy(kure(.1, M(o.ponpon ?? "#fbf3e2")), Math.sin(a) * q, b.boy * 1.27 + y * .17, -.04 + Math.cos(a) * q)); } else S.add(koy(kure(.12, k), 0, b.boy * 1.26, -.04)); }
  if (o.pervane) { const y = b.boy * 1.12 + .06, p = new T.Group(), m = M(o.pervane), k = M(o.kenar ?? "#f2c14e"); for (const x of [-1, 1]) { const c = kure(.3, x < 0 ? m : k); c.scale.set(1, .12, .36); p.add(koy(c, x * .3, 0, 0, x * .35)); } p.add(kure(.07, k)); p.position.set(0, y + .24, -.02); g.add(koy(cubuk([0, 0, 0], [0, .26, 0], .03, m), 0, y, -.02), p); g.pervane = p; }
  if (o.sapka) { const m = M(o.sapka), h = new T.Group(), L = (p, mm) => sekil(new T.LatheGeometry(new T.SplineCurve(p.map(([a, c]) => new T.Vector2(a, c))).getPoints(ince ? 14 : 26), ince ? 26 : 44), mm); const tac = L([[1.06, 0], [1.04, .25], [.96, .55], [.88, .74], [.7, .8], [.35, .72], [.001, .68]], m); tac.scale.set(.97, 1, 1.02); const ken = L([[1.0, .03], [1.25, .0], [1.5, .03], [1.62, .1], [1.6, .15], [1.4, .08], [1.05, .1]], m); ken.scale.z = 1.06; h.add(tac, ken, koy(silindir(1.07, 1.085, .2, M("#231c1a"), ince ? 26 : 44), 0, .19, 0)); S.add(koy(h, 0, .42, -.05, -.06)); }

  g.goz = goz; g.kapak = kapak; g.ten = ten; g.R = R;
  g.kirp = a => kapak.forEach(k => k.rotation.x = a); g.bakis = (x, y) => bebek.forEach((d, i) => d.rotation.set(sinir(-y * 5, -.42, .5), sinir(x * 5, -.5, .5) + (i ? -.06 : .06), 0));
  g.ruh = (r, fark = 0) => { r = Math.max(0, Math.min(1, r)); for (const [m, c] of [[ten, sakin], [yuzM, sakin], [icM, koyuTen]]) m.color.copy(c).lerp(kizgin, r * .6); kas.forEach((k, i) => { const x = i ? 1 : -1; k.rotation.z = x * r * .5; k.position.y = k.y0 ??= k.position.y; k.position.y = k.y0 - r * .09 + (i ? fark : -fark * .4); }); const a = Math.round(sinir(r, 0, 1) * 12); if (a !== sonAgiz) { sonAgiz = a; agiz.geometry = agizYap(a); } };
  g.gul = v => { if (v && !kahkaha) g.add(kahkaha = gulYap()); if (kahkaha) kahkaha.visible = v; agiz.visible = !v; };
  return g;
}
