// Camdan bakan dev müşteri: omuzlu gövde, kumaşı çizilmiş kıyafet, yuz.js'teki baş. Hâli (telefon, mercek, uyku, şüphe) buradan okunur.
import * as T from "three";
import { koy, kutu, kure, kapsul, silindir, sekil, cubuk, tuval } from "./parca.js";
import { bogum, avuc, birles } from "./insan.js";
import { basYap, serit, YUZ } from "./yuz.js"; import { kumasla, tenle } from "./ten.js";
const PI = Math.PI;

// ---- Gövde: yanlara geniş, önden arkaya yassı. Kesitleri aşağıdan yukarı
const KESIT = [[.86, -1.7], [.9, -.8], [.97, .1], [1.02, .72], [.97, 1.12], [.76, 1.42], [.47, 1.6], [.37, 1.76]].map(([r, y]) => new T.Vector2(r, y)), NOKTA = new T.SplineCurve(KESIT).getPoints(48), GX = 1.1, GZ = .76;
const yari = y => { for (let i = 1; i < NOKTA.length; i++) if (NOKTA[i].y >= y) { const a = NOKTA[i - 1], b = NOKTA[i], t = (y - a.y) / (b.y - a.y || 1); return [a.x + (b.x - a.x) * t, (i - 1 + t) / (NOKTA.length - 1)]; } return [NOKTA.at(-1).x, 1]; };
const onde = (en, x, y, dis = 0) => { const r = yari(y)[0], a = x / (GX * en); return new T.Vector3(x, y, Math.sqrt(Math.max(0, r * r - a * a)) * GZ + dis); };
// Gövdedeki (x, y) noktasının kumaş resmindeki yeri
const kumasta = (w, h, x, y) => { const [r, v] = yari(y); return [(.5 + Math.asin(Math.max(-1, Math.min(1, x / GX / r))) / (2 * PI)) * w, (1 - v) * h]; };
const DESEN = {
  cizgi: (c, w, h, o) => { c.fillStyle = o.ust2; const n = o.kolmu ? 3 : 9; for (let i = 0; i < n; i++) c.fillRect(0, (i + .3) * h / n, w, h / n * .42); },
  kare: (c, w, h, o) => { const n = o.kolmu ? 8 : 22, m = o.kolmu ? 4 : 10; c.globalAlpha = .5; c.fillStyle = o.ust2; for (let i = 0; i < n; i++) c.fillRect((i + .1) * w / n, 0, w / n * .38, h); for (let i = 0; i < m; i++) c.fillRect(0, (i + .2) * h / m, w, h / m * .38); c.globalAlpha = .8; c.fillStyle = "#fbf3e2"; for (let i = 0; i < n; i++) c.fillRect((i + .72) * w / n, 0, w / n * .06, h); for (let i = 0; i < m; i++) c.fillRect(0, (i + .82) * h / m, w, h / m * .06); c.globalAlpha = 1; },
  nokta: (c, w, h, o) => { c.fillStyle = o.ust2; const n = o.kolmu ? 6 : 18, m = o.kolmu ? 4 : 10; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse((i + (j % 2 ? .75 : .25)) * w / n, (j + .5) * h / m, w / n * .15, h / m * .17, 0, 0, 7); c.fill(); } },
  orgu: (c, w, h, o) => { const n = o.kolmu ? 16 : 52, m = o.kolmu ? 14 : 34; c.strokeStyle = "rgba(0,0,0,.17)"; c.lineWidth = w / n * .2; c.lineCap = "round"; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, y = (j + .5) * h / m; c.beginPath(); c.moveTo(x - w / n * .34, y - h / m * .3); c.lineTo(x, y + h / m * .26); c.lineTo(x + w / n * .34, y - h / m * .3); c.stroke(); } if (o.ust2 && !o.kolmu) { c.globalAlpha = .9; c.fillStyle = o.ust2; c.fillRect(0, h * .47, w, h * .1); c.globalAlpha = 1; } },
};
const V_YAKA = { hirka: [[-.36, 1.66], [-.27, 1.2], [0, .3]], ceket: [[-.38, 1.66], [-.22, .85], [0, -.1]], pardosu: [[-.38, 1.66], [-.22, .95], [0, .25]] };
function kumas(o, kolmu) {
  const W = kolmu ? 128 : 1024, H = kolmu ? 128 : 512, P = (x, y) => kumasta(W, H, x, y);
  return tuval(W * .75, H * .75, c => { c.scale(.75, .75); c.fillStyle = o.ust; c.fillRect(0, 0, W, H); if (o.desen) DESEN[o.desen](c, W, H, { ust2: "#fbf3e2", ...o, kolmu, ...(o.desen === "orgu" ? { ust2: o.ust2 } : {}) }); if (kolmu) return;
    const v = V_YAKA[o.giysi]; if (v) { const sag = [...v].reverse().slice(1).map(([x, y]) => [-x, y]); c.fillStyle = o.ic ?? "#fbf3e2"; c.beginPath(); [...v, ...sag].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](...P(x, y))); c.closePath(); c.fill(); if (o.icCizgi) { c.save(); c.clip(); c.fillStyle = o.icCizgi; for (let y = -.1; y < 1.7; y += .17) { const [, a] = P(0, y), [, b] = P(0, y + .075); c.fillRect(0, b, W, a - b); } c.restore(); } }
    if (v || o.giysi === "gomlek") { const alt = v ? v[2][1] : 1.62; c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 3; for (const x of o.giysi === "gomlek" ? [-.085, .085] : [0]) { c.beginPath(); c.moveTo(...P(x, alt)); c.lineTo(...P(x, -1.6)); c.stroke(); } }
    if (o.onluk) { c.fillStyle = o.onluk; const [a, b] = P(-.6, .92), [d] = P(.6, .92); c.fillRect(a, b, d - a, H - b); for (const x of [-1, 1]) { c.strokeStyle = o.onluk; c.lineWidth = 15; c.beginPath(); c.moveTo(...P(x * .52, .9)); c.lineTo(...P(x * .4, 1.6)); c.stroke(); } c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 3; c.setLineDash([9, 7]); c.strokeRect(a + 8, b + 8, d - a - 16, H); c.setLineDash([]); }
    if (o.cep) { c.fillStyle = "rgba(0,0,0,.14)"; const [a, b] = P(.32, .86), [d, e] = P(.72, .4); c.fillRect(a, b, d - a, e - b); c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(a, b, d - a, (e - b) * .16); } });
}
// Gövdeye yatan dört köşeli kumaş parçası: yaka kanadı, ceket klapası. Kenarı dikişli gibi dolgun
function kanat(en, m, A, B, C, D, dis = .05, bel = 0) {
  const n = 9, p = [], ix = [], g = new T.Group(), N = (u, v) => { const a = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], b = [D[0] + (C[0] - D[0]) * u, D[1] + (C[1] - D[1]) * u], q = onde(en, (a[0] + (b[0] - a[0]) * v) * en, a[1] + (b[1] - a[1]) * v, dis + bel * Math.sin(PI * v)); return q; };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(...N(i / n, j / n).toArray()); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const ge = new T.BufferGeometry(); ge.setAttribute("position", new T.Float32BufferAttribute(p, 3)); ge.setIndex(ix); ge.computeVertexNormals(); const y = sekil(ge, m); m.side = T.DoubleSide; g.add(y);
  for (const [a, b] of [[t => N(t, 0), 1], [t => N(1, t), 1], [t => N(1 - t, 1), 1], [t => N(0, 1 - t), 1]]) g.add(serit(Array.from({ length: 6 }, (_, i) => a(i / 5)), () => .022, m, 12, 6)); return g;
}
const iki = f => [-1, 1].map(f);
function yaka(m, en) {
  const g = new T.Group(), h = sekil(new T.LatheGeometry([[.4, -.16], [.45, -.05], [.43, .08], [.39, .13]].map(([a, b]) => new T.Vector2(a, b)), 40), m); m.side = T.DoubleSide; h.scale.z = .92; g.add(koy(h, 0, 1.72, .01));
  g.add(...iki(x => kanat(en, m, [x * .015, 1.6], [x * .36, 1.64], [x * .5, 1.32], [x * .17, 1.16], .1, .03))); return g;
}
const DUGME = { gomlek: [1.25, .82, .39, -.04], hirka: [.14, -.28, -.7], ceket: [-.22, -.66], pardosu: [.05, -.4] };

// ---- Yerlinin başındaki ve boynundakiler (kisiler.js, YERLI). Ölçü başın kendi ölçüsü: yarıçap 1 dolayında
const kase = (p, m, n = 40) => sekil(new T.LatheGeometry(new T.SplineCurve(p.map(([a, c]) => new T.Vector2(a, c))).getPoints(20), n), m);
function yuzeyAg(m, su, sv, f) { const p = [], uv = [], ix = []; for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) { p.push(...f(i / su, j / sv)); uv.push(i / su, j / sv); } for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const a = j * (su + 1) + i, c = a + su + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); m.side = T.DoubleSide; return sekil(g, m); }
const BASLIK = {
  // Kasket: önü inik, tepesi kabarık; kaptanınkinde kuşak ve arma da var
  kasket(M, o, b) {
    const m = kumasla(M(o.kasket), 5), si = M(o.siper ?? o.kasket, { roughness: o.arma ? .3 : .85 }), g = new T.Group(), dik = o.arma ? 1.12 : 1, tac = kase([[.94, -.04], [1.0, .05], [1.05, .13], [1.24, .28 * dik], [1.28, .4 * dik], [1.1, .56 * dik], [.66, .66 * dik], [.001, .69 * dik]], m); tac.scale.z = 1.06; g.add(tac, koy(kure(.075, m), 0, .7 * dik, 0));
    if (o.kusak) g.add(koy(silindir(1.045, .985, .17, M(o.kusak), 44), 0, .055, 0)); if (o.arma) { const a = M(o.arma, { metalness: .5, roughness: .3 }), t = sekil(new T.TorusGeometry(1.03, .026, 8, 40, PI * .86), a); g.add(koy(t, 0, .02, .02, PI / 2, 0, PI * .07), koy(kure(.12, a), 0, .27, 1.13), ...iki(x => koy(kapsul(.045, .22, a), x * .2, .27, 1.09, 0, x * .3, x * 1.25))); }
    const on = (a, r) => { const u = Math.max(0, Math.cos(a * 1.32)) ** .7, R = .98 + .46 * u * r; return [Math.sin(a) * R, -.01 - .2 * r * r * u - .05 * Math.abs(a), Math.cos(a) * R * 1.06]; }; g.add(yuzeyAg(si, 30, 8, (u, v) => on((u - .5) * 2.36, v)), serit(Array.from({ length: 13 }, (_, i) => on((i / 12 - .5) * 2.3, 1)), () => .026, si, 30, 6));
    koy(g, 0, b.boy * .36, -.04, -.17); g.scale.set(.98 * b.en, 1, .97); return g;
  },
  // Ressam beresi: yana yatık yassı kubbe, tepesinde sapı
  ressam(M, o, b) { const m = kumasla(M(o.ressam), 5), g = new T.Group(); g.add(kase([[.93, -.05], [.98, .03], [1.08, .07], [1.42, .2], [1.45, .32], [1.2, .45], [.6, .52], [.001, .53]], m), koy(silindir(.035, .045, .16, m, 10), 0, .58, 0), koy(sekil(new T.TorusGeometry(.95, .045, 8, 40), M("#231c1a")), 0, -.03, 0, PI / 2)); g.scale.set(b.en, 1, 1); return koy(g, .1, b.boy * .46, -.08, -.2, 0, -.2); },
  // Yazma: yüzün çevresinden başlar, arkayı ve boynu örter; kenarı oyalı, çenede düğümü var
  yazma(M, o, b) {
    const d = tuval(256, 256, (c, w, h) => { c.fillStyle = o.yazma; c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const x = (i * 97) % w, y = 34 + (i * 61) % (h - 40); c.fillStyle = i % 3 ? o.oya : "#4f8f6a"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 4.6, 0, 7); c.fill(); } c.fillStyle = "#f2c14e"; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } }); d.wrapS = d.wrapT = T.RepeatWrapping;
    const m = kumasla(M("#ffffff", { map: d, roughness: .86 })), oya = M(o.oya), g = new T.Group(), f = (u, v) => { const a = u * 2 * PI, s = Math.sin(a), c = Math.cos(a), e0 = .95 - .2 * Math.max(0, s) ** 2 + .26 * Math.max(0, -s) ** 2, e = e0 + (PI - e0) * v, r = Math.sin(e), z = Math.cos(e), k = 1.1 + .06 * Math.sin(Math.min(1, v * 6) * PI / 2) + .012 * Math.sin(a * 9 + v * 6); return [c * r * k * b.en * (1.02 + .05 * Math.max(0, -s)), s * r * k * b.boy * (s < 0 ? 1.0 : 1.03), z * k * .98 + .03]; };
    g.add(yuzeyAg(m, 48, 18, f)); const kenar = Array.from({ length: 41 }, (_, i) => f(i / 40, .015)); g.add(serit(kenar, () => .04, oya, 80, 6)); for (let i = 1; i < 24; i++) { const a = f(.5 * i / 24, .02); g.add(koy(sekil(new T.SphereGeometry(.042, 8, 6), i % 2 ? oya : M("#f2c14e")), a[0] * 1.0, a[1] - .035, a[2] + .03)); }
    g.add(yuzeyAg(m, 40, 8, (u, v) => { const a = u * 2 * PI, r = .74 + .34 * v ** 1.3 + .02 * Math.sin(a * 11) * v; return [Math.sin(a) * r * 1.12, -b.boy * .86 - .62 * v, Math.cos(a) * r * .9 + .02]; }));
    const y = -b.boy * 1.06; g.add(koy(kure(.13, m), 0, y, .86), ...iki(x => serit([[x * .05, y, .88], [x * .2, y - .16, .98], [x * .34, y - .42, .98]], t => .1 * (.7 + .8 * t) * (t > .97 ? .55 : 1), m, 14, 8))); return g;
  },
  // Bigudi: sabah açılan komşunun saçında kalmış altı makara
  bigudi(M, o, b) { const g = new T.Group(), m = M(o.bigudi, { roughness: .5 }), sm = M(o.sac), t = M("#fbf3e2"); for (const [a, e, r] of [[0, .86, 0], [-.62, .82, .3], [.62, .82, -.3], [0, 1.3, 0], [-1.1, 1.22, .4], [1.1, 1.22, -.4]]) { const q = new T.Group(); q.add(koy(silindir(.175, .175, .56, m, 16), 0, 0, 0, 0, 0, PI / 2), koy(silindir(.215, .215, .36, sm, 18), 0, 0, 0, 0, 0, PI / 2), koy(cubuk([-.33, 0, 0], [.33, 0, 0], .03, t), 0, .16, .06)); const R = 1.2; g.add(koy(q, Math.sin(a) * Math.cos(e) * R * b.en, Math.sin(e) * R * b.boy * .99, Math.cos(a) * Math.cos(e) * R, -.3, a * .5, r)); } return g; },
  kulaklik(M, o, b) { const g = new T.Group(), m = M(o.kulaklik, { roughness: .4 }), k = M("#2a2f36"), R = b.en * 1.17; g.add(serit(Array.from({ length: 15 }, (_, i) => { const a = PI * i / 14; return [Math.cos(a) * R, .02 + Math.sin(a) * b.boy * 1.17, -.06]; }), () => .055, m, 36, 8)); for (const x of [-1, 1]) g.add(koy(silindir(.29, .29, .16, k, 24), x * R * .97, -.04, -.04, 0, 0, PI / 2), koy(silindir(.25, .21, .1, m, 24), x * R * 1.09, -.04, -.04, 0, 0, -x * PI / 2)); return g; },
  kalem(M, o, b) { const g = new T.Group(); g.add(cubuk([0, 0, -.5], [0, 0, .42], .045, M(o.kalem)), koy(silindir(.012, .045, .13, M("#f1d3a6"), 8), 0, 0, .48, PI / 2), koy(silindir(.048, .048, .08, M("#d4708a"), 8), 0, 0, -.54, PI / 2)); return koy(g, b.en * 1.12, .2, .2, -.3, .5); },
  serit(M, o) { return koy(silindir(1.085, 1.1, .22, M(o.serit), 44), 0, .62, -.06, -.06); },
};
function baslikTak(M, o, bas) { const y = YUZ[o.yuz] ?? YUZ.oval, b = { en: o.yuzEn ?? y.en, boy: o.yuzBoy ?? y.boy }; for (const k in BASLIK) if (o[k]) bas.sabit.add(BASLIK[k](M, o, b)); if (o.kasket || o.yazma || o.ressam) bas.uclar.kasPay = .05; } // kaş siperin altına girmesin

const kolDoku = k => { const p = k.geometry.attributes.position, u = k.geometry.attributes.uv; k.geometry.computeBoundingBox(); const { min, max } = k.geometry.boundingBox; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - min.y) / (max.y - min.y)); return k; };
export function musteri(boya, o) {
  const bel = {}, M = (c, a) => a ? boya(c, a) : bel[c] ??= boya(c);
  const g = new T.Group(), en = o.en ?? 1, b = basYap(M, o.yazma ? { ...o, sac: undefined } : o), ten = b.ten, K = (c, a) => kumasla(M(c, a), 1, o.desen === "orgu"), ust = K("#ffffff", { map: kumas(o), roughness: .86 }), kol = K("#ffffff", { map: kumas(o, true), roughness: .86 }), duz = K(o.ust), ust2 = K(o.ust2 ?? o.ust), koyu = M("#231c1a"), gi = o.giysi;
  const gv = sekil(new T.LatheGeometry(NOKTA, 56, PI), ust); gv.scale.set(GX * en, 1, GZ); g.add(gv);
  for (const x of [-1, 1]) { const k = new T.Group(); k.add(kolDoku(bogum(.33, .27, .95, kol))); const on = new T.Group(); on.add(kolDoku(bogum(.27, .21, .8, kol))); k.add(koy(on, 0, -1.08, 0, -.5)); g.add(koy(k, x * .93 * en, 1.0, -.02, .04, 0, x * .13)); }
  g.add(koy(silindir(.32, .4, .62, tenle(M("#" + new T.Color(o.ten).lerp(new T.Color("#6b2c1c"), .26).getHexString())), 32), 0, 1.86, -.02)); // çenenin gölgesi boyna düşer
  // yakalar
  if (gi === "gomlek") g.add(yaka(K(o.yaka ?? o.ust), en)); if (gi === "ceket" || gi === "pardosu") g.add(yaka(K(o.ic ?? "#fbf3e2"), en));
  if (gi === "kazak") for (const [y, r, t] of [[1.62, .43, .11], [1.76, .4, .105]]) { const ge = new T.TorusGeometry(r, t, 12, 90), p = ge.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), k = 1 + .02 * Math.cos(Math.atan2(Y, X) * 36); p.setXY(i, X * k, Y * k); } ge.computeVertexNormals(); g.add(koy(sekil(ge, K(o.yaka ?? o.ust)), 0, y, 0, PI / 2)); }
  if (gi === "tisort" || gi === "hirka") { const t = sekil(new T.TorusGeometry(.44, .055, 10, 48), gi === "hirka" ? M(o.ic ?? "#fbf3e2") : ust2); t.scale.y = .92; g.add(koy(t, 0, 1.63, .02, PI / 2 + .12)); }
  if (gi === "kapusonlu") { const k = sekil(new T.TorusGeometry(.58, .23, 14, 44), duz); k.scale.set(1.08, .84, 1); g.add(koy(k, 0, 1.55, -.12, PI / 2 + .34)); for (const x of [-1, 1]) g.add(serit([[x * .2, 1.42, .74], onde(en, x * .22, 1.05, .05), onde(en, x * .19, .62 - x * .08, .05)], () => .028, M("#fbf3e2"), 14, 8), koy(kapsul(.042, .07, M("#c98f3c")), ...onde(en, x * .19, .56 - x * .08, .05).toArray())); }
  if (gi === "hirka") for (const x of [-1, 1]) { const v = V_YAKA[gi]; g.add(serit([...v.map(([a, y]) => onde(en, a * -x * en, y, .02)), onde(en, 0, -1.4, .02)], t => (gi === "hirka" ? .062 : .045) * (t > .97 ? .5 : 1), gi === "hirka" ? ust2 : duz, 40, 8)); }
  if (gi === "ceket" || gi === "pardosu") { const alt = V_YAKA[gi][2][1], l = K("#" + new T.Color(o.ust).multiplyScalar(.86).getHexString()), e = sekil(new T.TorusGeometry(.5, .1, 10, 40, PI * 1.25), l); g.add(...iki(x => kanat(en, l, [x * .37, 1.6], [x * .56, 1.5], [x * .62, .98], [x * .02, alt], .035, .03)), koy(e, 0, 1.62, -.04, PI / 2 + .2, 0, PI * .875)); }
  if (o.kravat) { const m = K(o.kravat), u = onde(en, 0, 1.44, .1), a = onde(en, 0, .1, .07); g.add(koy(kutu(.2, .17, .12, m, .05), 0, u.y, u.z, -.3), serit([[0, 1.36, u.z + .02], onde(en, 0, .8, .06), a], t => .06 + .1 * Math.sin(PI * (.1 + .62 * t)), m, 20, 10)); }
  for (const y of o.onluk ? [] : DUGME[gi] ?? []) { const p = onde(en, gi === "hirka" || gi === "ceket" || gi === "pardosu" ? .07 : 0, y, .015), d = silindir(.055, .055, .03, M(o.dugme ?? "#fbf3e2"), 18); g.add(koy(d, p.x, p.y, p.z, PI / 2)); }
  if (o.yastik) { const m = K(o.yastik), t = sekil(new T.TorusGeometry(.66, .27, 16, 40, PI * 1.62), m); g.add(koy(t, 0, 1.66, .02, PI / 2 + .1, 0, PI * .69), ...iki(x => koy(kure(.27, m), x * .37, 1.6, .58))); }
  baslikTak(M, o, b);
  if (o.atki) { const m = K(o.atki), t = sekil(new T.TorusGeometry(.5, .17, 14, 44), m); t.scale.set(1, .9, 1.15); g.add(koy(t, 0, 1.66, .02, PI / 2 + .16), serit([[.3, 1.6, .5], onde(en, .34, 1.1, .12), onde(en, .3, .35, .1)], t => .15 * (t > .96 ? .7 : 1), m, 20, 10)); }
  birles(g, true); const govde = new T.Group(); govde.add(...g.children); g.add(govde); g.govde = govde; /* nefes gövdeyi oynatır, kökün yeri sahnenindir */ birles(b.sabit, true); const gz = o.gozBoy ?? 1; b.goz.forEach(q => q.scale.setScalar(gz)); b.scale.setScalar(.88 * (o.basBoy ?? 1)); b.position.set(0, 2.78, .04); g.add(b); g.bas = b; g.ten = ten; g.gozBoy = gz;

  // Hâl: müşterinin ne kadar uyanık olduğu buradan okunur. Eşyalar ilk gerektiğinde yapılır.
  let hal = "", telefon, mercek, uyku; g.bak = [0, 0]; g.kapali = -.62;
  const el = (x, r = .22) => { const h = avuc(ten, r, x, .8), q = new T.Group(); q.add(h, koy(bogum(r * .95, r * 1.25, 1.0, kol), 0, .12, 0, PI), koy(sekil(new T.TorusGeometry(r * .95, .05, 10, 26), duz), 0, .12, 0, PI / 2)); return q; };
  g.hal = ad => { if (hal === ad) return; hal = ad;
    if (ad === "telefon" && !telefon) { telefon = new T.Group(); telefon.add(kutu(.6, 1.1, .1, M("#2b3f55"), .09), koy(sekil(new T.PlaneGeometry(.5, .96), new T.MeshBasicMaterial({ color: "#a9e4ff" })), 0, 0, -.055, 0, PI), koy(kutu(.24, .24, .03, koyu, .07), -.13, .38, .055), koy(silindir(.06, .06, .03, M("#5c7a94"), 20), -.18, .43, .075, PI / 2), koy(silindir(.06, .06, .03, M("#5c7a94"), 20), -.08, .33, .075, PI / 2)); for (let i = 0; i < 4; i++) telefon.add(koy(kapsul(.075, .26 - Math.abs(i - 1.3) * .035, ten), .2 - Math.abs(i - 1.3) * .015, -.02 - i * .15, .1, 0, 0, PI / 2 + .08)); const a = kure(.25, ten); a.scale.set(.75, 1.15, .7); telefon.add(koy(a, .36, -.3, -.02), koy(bogum(.2, .29, 1.0, kol), .4, -.5, -.1, 1.5, 0, .16), koy(sekil(new T.TorusGeometry(.2, .055, 10, 26), duz), .4, -.48, -.12, 0)); telefon.scale.setScalar(.92); g.add(koy(telefon, .74, 2.42, 1.12, -.2, -.5, .08)); }
    if (ad === "mercek" && !mercek) { mercek = new T.Group(); const e = el(1); mercek.add(sekil(new T.TorusGeometry(.42, .06, 14, 44), M("#c98f3c", { metalness: .5, roughness: .35 })), sekil(new T.CircleGeometry(.42, 36), new T.MeshBasicMaterial({ color: "#dff4ff", transparent: true, opacity: .2 })), koy(kapsul(.075, .6, koyu), .3, -.68, 0, 0, 0, .42), koy(e, .5, -1.0, -.06, 1.25, .3, PI + .3)); g.add(koy(mercek, .33, 2.95, 1.32)); }
    if (ad === "uykulu" && !uyku) { uyku = new T.Group(); [[1.2, .15, .4], [1.58, .65, .58]].forEach(([x, y, u]) => { const z = tuval(64, 64, c => { c.fillStyle = "#fbf3e2"; c.strokeStyle = "#26323a"; c.lineWidth = 9; c.font = "900 58px 'Barlow Condensed',Helvetica,Arial"; c.textAlign = "center"; c.strokeText("Z", 32, 53); c.fillText("Z", 32, 53); }), m = new T.Mesh(new T.PlaneGeometry(u, u), new T.MeshBasicMaterial({ map: z, transparent: true })); uyku.add(koy(m, x, y, .7)); }); b.add(uyku); }
    if (telefon) telefon.visible = ad === "telefon"; if (mercek) mercek.visible = ad === "mercek"; if (uyku) uyku.visible = ad === "uykulu"; g.uyku = uyku; b.goz[1].scale.setScalar(ad === "mercek" ? 1.5 : gz);
    g.kapali = { uykulu: .3, telefon: -.1, kisik: -.06 }[ad] ?? -.62; g.bak = { telefon: [.075, -.09], uykulu: [0, -.03] }[ad] ?? [0, 0]; g.kasFark = { kisik: .13, mercek: .12 }[ad] ?? 0; };
  g.uclar = b.uclar; g.kirp = b.kirp; g.bakis = b.bakis; g.kizar = b.kizar; g.gul = b.gul; g.ruh = r => b.ruh(r, g.kasFark ?? 0); g.ruh(0); return g;
}
