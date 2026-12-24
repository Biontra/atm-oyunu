// Camdan bakan dev müşteri: omuzlu gövde, kumaşı çizilmiş kıyafet, yuz.js'teki baş. Hâli (telefon, mercek, uyku, şüphe) buradan okunur.
import * as T from "three";
import { koy, kutu, kure, kapsul, silindir, sekil, tuval } from "./parca.js";
import { bogum, avuc, birles } from "./insan.js";
import { basYap, serit } from "./yuz.js"; import { kumasla, tenle } from "./ten.js";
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
  return tuval(W, H, c => { c.fillStyle = o.ust; c.fillRect(0, 0, W, H); if (o.desen) DESEN[o.desen](c, W, H, { ust2: "#fbf3e2", ...o, kolmu, ...(o.desen === "orgu" ? { ust2: o.ust2 } : {}) }); if (kolmu) return;
    const v = V_YAKA[o.giysi]; if (v) { const sag = [...v].reverse().slice(1).map(([x, y]) => [-x, y]); c.fillStyle = o.ic ?? "#fbf3e2"; c.beginPath(); [...v, ...sag].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](...P(x, y))); c.closePath(); c.fill(); if (o.icCizgi) { c.save(); c.clip(); c.fillStyle = o.icCizgi; for (let y = -.1; y < 1.7; y += .17) { const [, a] = P(0, y), [, b] = P(0, y + .075); c.fillRect(0, b, W, a - b); } c.restore(); } }
    if (v || o.giysi === "gomlek") { const alt = v ? v[2][1] : 1.62; c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 3; for (const x of o.giysi === "gomlek" ? [-.085, .085] : [0]) { c.beginPath(); c.moveTo(...P(x, alt)); c.lineTo(...P(x, -1.6)); c.stroke(); } }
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

const kolDoku = k => { const p = k.geometry.attributes.position, u = k.geometry.attributes.uv; k.geometry.computeBoundingBox(); const { min, max } = k.geometry.boundingBox; for (let i = 0; i < p.count; i++) u.setY(i, (p.getY(i) - min.y) / (max.y - min.y)); return k; };
export function musteri(boya, o) {
  const bel = {}, M = (c, a) => a ? boya(c, a) : bel[c] ??= boya(c);
  const g = new T.Group(), en = o.en ?? 1, b = basYap(M, o), ten = b.ten, K = (c, a) => kumasla(M(c, a), 1, o.desen === "orgu"), ust = K("#ffffff", { map: kumas(o), roughness: .86 }), kol = K("#ffffff", { map: kumas(o, true), roughness: .86 }), duz = K(o.ust), ust2 = K(o.ust2 ?? o.ust), koyu = M("#231c1a"), gi = o.giysi;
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
  for (const y of DUGME[gi] ?? []) { const p = onde(en, gi === "hirka" || gi === "ceket" || gi === "pardosu" ? .07 : 0, y, .015), d = silindir(.055, .055, .03, M(o.dugme ?? "#fbf3e2"), 18); g.add(koy(d, p.x, p.y, p.z, PI / 2)); }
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
