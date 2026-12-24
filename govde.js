// ATM'nin içi: perçinli çelik gövde, camın kalın ağzı, para yuvasının merdaneleri, dişliler, bant izi zemin, kablolar. Oyunun ölçülerini bilir, kuralını bilmez.
import * as T from "three"; import { koy, kutu, kure, silindir, sekil, kablo, cubuk, tuval } from "./parca.js"; import { birles } from "./insan.js";
const PI = Math.PI, Z = -3;
// Bölge bölge gövde boyası: hep koyu, camdaki yüz ve kasetler öne çıksın
export const GOVDE = [["#3f86a0", "#2f6a83"], ["#a95a44", "#874534"], ["#3a968c", "#2b766f"], ["#7567a8", "#5a4f86"], ["#7f9248", "#647437"]];

const yuvarlak = (s, w, h, r) => { const x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; };
// Yuvarlak köşeli kalın çerçeve: dış ölçü, delik, köşe yarıçapları, kalınlık
export function agiz(dw, dh, dr, iw, ih, ir, kal, m, pah = .07) { const s = yuvarlak(new T.Shape(), dw - pah * 2, dh - pah * 2, dr), d = yuvarlak(new T.Path(), iw + pah * 2, ih + pah * 2, ir + pah); s.holes.push(d); const g = new T.ExtrudeGeometry(s, { depth: kal, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 3, curveSegments: 10 }); return sekil(g, m); }
export function disli(R, dis, kal, m, mil) {
  const s = new T.Shape(), n = dis * 4, dip = R * .84; for (let i = 0; i <= n; i++) { const a = (i - .5) / n * PI * 2, r = i % 4 < 2 ? dip : R; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, d = new T.Path(); d.absarc(Math.cos(a) * R * .5, Math.sin(a) * R * .5, R * .17, 0, PI * 2, true); s.holes.push(d); }
  const g = new T.Group(); g.add(sekil(new T.ExtrudeGeometry(s, { depth: kal, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 1, curveSegments: 7 }), m), koy(silindir(R * .24, R * .24, kal * 2.2, mil, 20), 0, 0, kal * .6, PI / 2), koy(silindir(R * .1, R * .1, kal * 3, m, 12), 0, 0, kal * .8, PI / 2)); return g;
}
const serit = (w, h, n) => tuval(w, h, c => { c.fillStyle = "#f2b83a"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1a22"; const a = w / n; for (let i = -1; i <= n; i++) { c.beginPath(); c.moveTo(i * a, h); c.lineTo(i * a + a * .5, h); c.lineTo(i * a + a * .5 + h * .8, 0); c.lineTo(i * a + h * .8, 0); c.fill(); } });
const levha = yazilar => tuval(256, 96, c => { c.fillStyle = "#f3e9cf"; c.fillRect(0, 0, 256, 96); c.strokeStyle = "#1b1a22"; c.lineWidth = 7; c.strokeRect(7, 7, 242, 82); c.fillStyle = "#c4372b"; c.textAlign = "center"; c.font = "800 40px 'Barlow Condensed',Helvetica,Arial"; c.fillText(yazilar[0], 128, 46); c.fillStyle = "#1b1a22"; c.font = "700 27px 'Barlow Condensed',Helvetica,Arial"; c.fillText(yazilar[1], 128, 76); });
// Zemin: baklava desenli sac, ortasında kasetten yuvaya giden sarı yol
const zemin = () => tuval(1024, 1024, c => { const w = 1024; c.fillStyle = "#4d5a63"; c.fillRect(0, 0, w, w); for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const x = i * 40 + (j % 2) * 20, y = j * 40; c.save(); c.translate(x, y); c.rotate((i + j) % 2 ? .78 : -.78); c.fillStyle = "#6d7c86"; c.beginPath(); c.ellipse(0, 0, 13, 4.5, 0, 0, 7); c.fill(); c.fillStyle = "#39444c"; c.beginPath(); c.ellipse(1, 4, 12, 2.4, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = "#f2b83a"; for (const x of [250, 760]) c.fillRect(x, 0, 14, w); c.fillStyle = "#e9dcb8"; for (let i = 0; i < 9; i++) { c.beginPath(); const y = i * 118 + 20; c.moveTo(512, y); c.lineTo(560, y + 44); c.lineTo(540, y + 44); c.lineTo(512, y + 20); c.lineTo(484, y + 44); c.lineTo(464, y + 44); c.fill(); } });

export function govdeKur({ M, MT, W, W2, tezgah }) {
  const sabit = new T.Group(), oynar = new T.Group(), koyu = MT("#26313a", .5), celik = MT("#8b98a1", .4), sari = MT("#e2a93a", .38), siyah = M("#17171d"), lastik = M("#22222a", { roughness: .95 }), P = (o, ...a) => sabit.add(koy(o, ...a));
  // ---- Arka duvar: pencerenin çevresi büyük paneller, araları derz
  const panel = (w, h, x, y, m = W, kal = .36) => { P(kutu(w - .05, h - .05, kal, m, .07), x, y, Z); P(new T.Mesh(new T.PlaneGeometry(w + .1, h + .1), siyah), x, y, Z + .02); // arkadaki levha derzi karartır
    for (const u of [-1, 1]) for (const v of [-1, 1]) if (w > .5) P(silindir(.055, .055, .06, celik, 8), x + u * (w / 2 - .17), y + v * (h / 2 - .17), Z + kal / 2 + .01, PI / 2); };
  panel(7, .92, 0, .42, W2); panel(1.32, 1.12, -2.78, 1.42); panel(1.32, 1.12, 2.78, 1.42); panel(7, .72, 0, 2.31, W2); panel(.66, 3.7, -3.12, 4.5); panel(.66, 3.7, 3.12, 4.5); panel(2.3, 2.1, -2.36, 7.36); panel(2.3, 2.1, 2.36, 7.36); panel(2.42, 2.1, 0, 7.36, W2); panel(3.5, 3.2, -1.76, 10); panel(3.5, 3.2, 1.76, 10);
  // havalandırma yarıkları ve uyarı levhası
  for (let i = 0; i < 5; i++) P(kutu(.78, .085, .12, koyu, .03), -2.78, 1.12 + i * .15, Z + .22, .5);
  P(new T.Mesh(new T.PlaneGeometry(.92, .345), M("#ffffff", { map: levha(["DİKKAT", "EL SIKIŞIR"]), roughness: .7 })), 2.72, 1.1, Z + .2, 0, 0, .03);
  // ---- Camın ağzı: siyah conta ve üstünde cıvatalar (metal ağız bölgenin pervazında)
  P(agiz(5.86, 3.86, .5, 5.36, 3.38, .42, .22, lastik, .04), 0, 4.5, Z + .12);
  // ---- Para yuvası: kalın çene, uyarı şeridi, iki merdane, ışık
  P(agiz(4.62, 1.62, .34, 3.86, .98, .2, .30, koyu, .06), 0, 1.42, Z + .16);
  for (const [y, d] of [[.79, 0], [2.05, PI]]) P(new T.Mesh(new T.PlaneGeometry(3.9, .15), M("#ffffff", { map: serit(780, 30, 26), roughness: .6 })), 0, y, Z + .54, 0, 0, d);
  const isikM = new T.MeshBasicMaterial({ color: "#1f5a44", toneMapped: false }), isik = koy(new T.Mesh(new T.BoxGeometry(3.5, .05, .05), isikM), 0, 1.875, Z + .5); oynar.add(isik);
  const merdane = y => { const g = new T.Group(); g.add(koy(silindir(.075, .075, 3.8, celik, 12), 0, 0, 0, 0, 0, PI / 2)); for (let i = 0; i < 7; i++) { const x = -1.62 + i * .54; g.add(koy(silindir(.145, .145, .2, i % 2 ? lastik : sari, 18), x, 0, 0, 0, 0, PI / 2), koy(kutu(.205, .05, .05, celik, .01), x, .135, 0)); } birles(g, true); g.traverse(x => { x.castShadow = false; }); return koy(g, 0, y, Z + .1); };
  const m1 = merdane(1.83), m2 = merdane(1.01); oynar.add(m1, m2);
  // ---- Üstte dişliler: ekranın iki yanında döner
  const D = [[.62, 13, -2.86, 7.62, 1], [.40, 9, -2.42, 6.78, -1.44], [.66, 14, 2.94, 7.5, -.93]].map(([R, n, x, y, h]) => { const g = disli(R, n, .13, sari, koyu); birles(g, true); g.traverse(q => { q.castShadow = false; }); oynar.add(koy(g, x, y, Z + .24)); return [g, h]; });
  for (const [, , x, y] of [[0, 0, -2.86, 7.62], [0, 0, 2.94, 7.5]]) P(silindir(.86, .9, .06, koyu, 32), x, y, Z + .2, PI / 2);
  // ---- Yan duvarlar: kaburgalar, boru, kablo demeti
  for (const x of [-1, 1]) { P(kutu(.3, 14, 16, W2, .04), x * 3.5, 6.8, 3); for (let i = 0; i < 6; i++) P(kutu(.2, 14, .34, W, .05), x * 3.32, 6.8, -2.2 + i * 1.7); for (const y of [2.55, 6.4]) P(kutu(.16, .22, 12, koyu, .04), x * 3.3, y, 3); }
  P(silindir(.17, .17, 14, celik, 16), 3.08, 7, -1.9); for (const y of [.5, 3.1, 5.7]) P(silindir(.23, .23, .2, sari, 16), 3.08, y, -1.9);
  ["#d0483a", "#3f78c4", "#e2a93a", "#3fa98a"].forEach((q, i) => sabit.add(kablo([[-3.02 + i * .035, 13, -1.9 + i * .22], [-2.98, 6.5, -1.95 + i * .24], [-3.06, 3.2, -1.8 + i * .26], [-2.94, .9, -1.5 + i * .3], [-2.6, .12, -.7 + i * .34], [-3.2, .1, .8 + i * .3]], .075, M(q))));
  for (const y of [5.6, 3.3]) P(kutu(.2, .16, 1.15, koyu, .04), -3.02, y, -1.55);
  // ekranın kıvrık kablosu
  { const n = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * PI * 2 * 9; n.push([1.72 + t * 1.1 + Math.cos(a) * .09, 7.0 - Math.sin(t * PI) * .5 + Math.sin(a) * .09, -2.35 + Math.sin(a) * .05]); } sabit.add(sekil(new T.TubeGeometry(new T.CatmullRomCurve3(n.map(q => new T.Vector3(...q))), 220, .032, 5), siyah)); }
  // ---- Zemin
  P(kutu(7, .4, 16, koyu, .01), 0, -.21, 3); const zm = new T.Mesh(new T.PlaneGeometry(6.8, 9), M("#ffffff", { map: zemin(), roughness: .62, metalness: .1 })); zm.receiveShadow = true; koy(zm, 0, .012, 1.4, -PI / 2);
  return { sabit, oynar, zemin: zm,
    // calisiyor: para yuvadan geçiyor
    guncelle(dt, t, calisiyor) { const h = calisiyor ? 9 : .0; m1.rotation.x += dt * h; m2.rotation.x -= dt * h; for (const [g, k] of D) g.rotation.z += dt * k * (calisiyor ? 2.6 : .35); isikM.color.set(calisiyor ? "#7dffb8" : Math.sin(t * 2.2) > 0 ? "#38a878" : "#1f6a4e"); } };
}
