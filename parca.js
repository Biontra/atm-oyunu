// 3B parçalar: banknot, minik çalışan, dev müşteri. Hepsi kodla çizilir, hazır model yok.
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export const RENK = { 200: "#6fae7a", 100: "#e58a4b", 50: "#5f8fc9", 20: "#d4708a", 10: "#c9ab45" };

export function tuval(w, h, ciz) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const notDoku = {}, YOK = { 200: 220, 100: 110, 50: 60, 20: 30, 10: 15 }, BASKA = { 200: 20, 100: 50, 50: 10, 20: 200, 10: 100 };
// kusur yoksa gerçek para. 0: rengi yanlış, 1: LAPO yazıyor, 2: ATM'nin tek gözü var, 3: öyle bir para yok
export const banknotDoku = (d, kusur) => notDoku[d + "/" + kusur] ??= tuval(512, 256, (g, w, h) => {
  const renk = RENK[kusur === 0 ? BASKA[d] : d]; g.fillStyle = "#f6efd9"; g.fillRect(0, 0, w, h); g.fillStyle = renk; g.fillRect(14, 14, w - 28, h - 28);
  g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(136, 128, 34 + i * 11, 0, 7); g.stroke(); }
  g.fillStyle = "#f6efd9"; g.fillRect(82, 56, 108, 144); g.fillStyle = renk; g.fillRect(94, 70, 84, 48); g.fillRect(104, 150, 64, 14);
  g.fillStyle = "#26323a"; for (const x of kusur === 2 ? [118] : [118, 154]) { g.beginPath(); g.arc(x, 94, 10, 0, 7); g.fill(); }
  g.textAlign = "center"; g.font = "900 132px 'Barlow Condensed',Helvetica,Arial"; g.fillText(kusur === 3 ? YOK[d] : d, 350, 142); g.font = "800 62px 'Barlow Condensed',Helvetica,Arial"; g.fillText(kusur === 1 ? "LAPO" : "LOPA", 350, 212);
});
export const kutu = (w, h, d, m, r = .06) => { const x = new T.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); x.castShadow = x.receiveShadow = true; return x; };
export const sekil = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
export const koy = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const kapsul = (r, l, m) => sekil(new T.CapsuleGeometry(r, l, r > .5 ? 8 : 5, r > .5 ? 26 : 14), m);
export const kure = (r, m) => sekil(new T.SphereGeometry(r, r > .5 ? 32 : 18, r > .5 ? 22 : 12), m);
export const silindir = (a, b, h, m, n = 28) => sekil(new T.CylinderGeometry(a, b, h, n), m);
// İki nokta arasına kol/kablo
export function cubuk(a, b, r, m) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), k = kapsul(r, d.length(), m);
  k.position.copy(A).add(B).multiplyScalar(.5); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return k;
}
export function kablo(noktalar, r, m) { return sekil(new T.TubeGeometry(new T.CatmullRomCurve3(noktalar.map(n => new T.Vector3(...n))), 48, r, 10), m); }

// Minik çalışan. Veznedar: yeşil siperlik, yelek, kravat, paten. Stajyer: kulaklık, kapüşonlu, yaka kartı.
export function adam(M, s = {}) {
  const st = s.stajyer, g = new T.Group(), ten = M(st ? "#c98a62" : "#eeb994"), pan = M(st ? "#4a5a78" : "#4a4038"), gom = M(st ? "#8a63a8" : "#fbf3e2"), koyu = M("#2b2320"), sac = M(st ? "#2a1f1c" : "#b9b2a6"), pat = M(st ? "#3fa39a" : "#d9a13a");
  for (const x of [-.13, .13]) { g.add(koy(kapsul(.1, .22, pan), x, .32, 0)); g.add(koy(kutu(.2, .12, .34, pat, .05), x, .13, .04));
    for (const z of [-.08, .15]) g.add(koy(silindir(.05, .05, .1, koyu, 14), x, .05, z, 0, 0, Math.PI / 2)); }
  g.add(koy(kapsul(.24, .24, gom), 0, .74, 0));
  if (st) { g.add(koy(sekil(new T.TorusGeometry(.2, .08, 12, 24), gom), 0, 1.0, -.03, Math.PI / 2 - .2)); g.add(koy(kutu(.15, .19, .03, M("#fbf3e2"), .02), 0, .74, .25)); g.add(koy(kutu(.09, .05, .02, M("#d4708a"), .01), 0, .77, .265)); }
  else { const y = M("#8c3b46"); for (const x of [-1, 1]) { const p = kapsul(.255, .16, y); p.scale.set(.56, 1, 1.02); g.add(koy(p, x * .118, .7, 0)); }
    g.add(koy(kutu(.3, .56, .1, y, .05), 0, .7, -.215));
    g.add(koy(kutu(.075, .3, .04, M("#2f7d5b"), .02), 0, .8, .262)); g.add(koy(kutu(.1, .07, .05, M("#2f7d5b"), .02), 0, .965, .235)); }
  const bas = new T.Group(); bas.position.set(0, 1.24, 0); const kafa = kure(.25, ten); kafa.scale.set(1, 1.1, 1); bas.add(kafa); bas.add(koy(kure(.05, ten), 0, -.03, .25));
  for (const x of [-1, 1]) { bas.add(koy(kure(.034, koyu), x * .09, .035, .228)); bas.add(koy(kure(.055, ten), x * .245, 0, 0)); }
  bas.add(koy(sekil(new T.TorusGeometry(.06, .013, 8, 18, Math.PI), koyu), 0, -.09, .225, 0, 0, Math.PI));
  if (st) { const h = sekil(new T.SphereGeometry(.275, 28, 14, 0, Math.PI * 2, 0, Math.PI * .46), sac); h.scale.y = 1.12; bas.add(koy(h, 0, .03, -.03, -.3)); const k = M("#f2c14e"); bas.add(koy(sekil(new T.TorusGeometry(.3, .028, 10, 28, Math.PI), k), 0, .03, 0)); for (const x of [-1, 1]) bas.add(koy(silindir(.09, .09, .08, k), x * .28, .0, 0, 0, 0, Math.PI / 2)); }
  else { for (const x of [-1, 1]) bas.add(koy(kure(.1, sac), x * .2, .06, -.08)); bas.add(koy(kure(.15, sac), 0, .02, -.15));
    const ys = M("#2f9e6a"); bas.add(koy(silindir(.262, .262, .075, ys), 0, .13, 0)); const sip = silindir(.3, .33, .025, ys, 36); sip.scale.set(.95, 1, 1.15); bas.add(koy(sip, 0, .115, .14, .16));
    for (const x of [-1, 1]) bas.add(koy(sekil(new T.TorusGeometry(.062, .011, 8, 20), M("#c9a13b")), x * .09, .03, .243)); }
  g.add(bas); g.bas = bas;
  g.kollar = [-1, 1].map(x => { const k = new T.Group(); k.add(koy(kapsul(.065, .3, gom), 0, -.17, 0)); k.add(koy(kure(.085, ten), 0, -.4, 0)); k.add(koy(kure(.075, gom), 0, 0, 0)); koy(k, x * .27, .9, 0, -.5, 0, x * .15); g.add(k); return k; });
  g.paten = pat;
  return g;
}
// Dev müşteri. ruh(0..1) yüzü kızartır, kaşları çatar, ağzı çevirir. Yüzü +z yönüne bakar.
export function musteri(M, o) {
  const g = new T.Group(), sakin = new T.Color(o.ten), kizgin = new T.Color("#d8472c"), ten = M(o.ten), ust = M(o.ust), sac = M(o.sac), ak = M("#fffaf0"), koyu = M("#231c1a");
  g.add(koy(kapsul(.95, 1.5, ust), 0, .2, 0), koy(silindir(.36, .4, .5, ten), 0, 1.85, 0));
  const b = new T.Group(); b.position.set(0, 2.75, 0); const kafa = kure(.88, ten); kafa.scale.set(1, 1.08, .95); b.add(kafa, koy(kapsul(.13, .16, ten), 0, -.08, .87, .25));
  const kas = [], bebek = [];
  for (const x of [-1, 1]) {
    b.add(koy(kure(.2, ak), x * .31, .15, .7), koy(kure(.17, ten), x * .88, -.02, 0)); const p = koy(kure(.1, koyu), x * .29, .1, .865); bebek.push(p); b.add(p);
    const k = koy(kapsul(.05, .27, o.kasRenk ? M(o.kasRenk) : sac), x * .32, .45, .78, 0, 0, Math.PI / 2 - x * .14); kas.push(k); b.add(k); }
  const agiz = koy(sekil(new T.TorusGeometry(.2, .04, 10, 24, Math.PI), koyu), 0, -.36, .76, 0, 0, Math.PI); b.add(agiz);
  if (!o.kel) { const s = sekil(new T.SphereGeometry(.95, 32, 16, 0, Math.PI * 2, 0, Math.PI * .47), sac); s.scale.set(1, 1.1, 1); b.add(koy(s, 0, .06, -.06, -.32)); }
  if (o.uzun) for (const x of [-1, 1]) b.add(koy(kapsul(.27, .9, sac), x * .8, -.35, -.28, 0, 0, x * .1));
  if (o.topuz) b.add(koy(kure(.38, sac), 0, 1.08, -.3));
  if (o.sakal) { const s = sekil(new T.SphereGeometry(.8, 28, 14, 0, Math.PI * 2, Math.PI * .56, Math.PI * .44), sac); b.add(koy(s, 0, -.08, .12)); b.add(koy(kapsul(.09, .34, sac), 0, -.24, .86, 0, 0, Math.PI / 2)); }
  if (o.gozluk) for (const x of [-1, 1]) b.add(koy(sekil(new T.TorusGeometry(.26, .035, 10, 28), koyu), x * .31, .14, .86));
  if (o.bere) { const be = M(o.bere); b.add(koy(sekil(new T.TorusGeometry(.8, .14, 12, 32), be), 0, .5, -.12, Math.PI / 2 - .2)); b.add(koy(kure(.24, M("#fbf3e2")), 0, 1.25, -.35)); const s = sekil(new T.SphereGeometry(.9, 28, 14, 0, Math.PI * 2, 0, Math.PI * .42), be); b.add(koy(s, 0, .22, -.1, -.2)); }
  g.add(b); g.bas = b; g.ten = ten; g.bebek = bebek;
  g.ruh = r => { ten.color.copy(sakin).lerp(kizgin, r * .85); kas.forEach((k, i) => { const x = i ? 1 : -1; k.rotation.z = Math.PI / 2 + x * (-.14 + r * .62); k.position.y = .47 - r * .1; });
    const ters = r > .5; agiz.rotation.z = ters ? 0 : Math.PI; agiz.position.y = ters ? -.5 : -.36; agiz.scale.y = Math.max(.12, Math.abs(r - .5) * 2); };
  g.ruh(0); return g;
}
