// Hasan'ın ilk anlattığı bölümün çizimi: giriş ekranının sahnesine Hasan'ı, kapağı ve "SEN" etiketini ekler. Cümleler ve duruşlar tanitim-kural.js'te
import * as T from "three";
import * as P from "./parca.js";
import * as K from "./tanitim-kural.js";
import { insan } from "./insan.js";
import { KONUSAN } from "./kisiler.js";
import { kapakYap, senYap } from "./kapak.js";
const { koy, kure, silindir } = P, PI = Math.PI, yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));
export function tanitimKur({ M, s, adam, ON, KAT, UST, ORTA, EN }) {
  const o = K.kur(), g = new T.Group(); s.add(g); const kapak = kapakYap({ M, EN, UST, ON, ORTA }), sen = senYap(); g.add(kapak.g, sen.g);
  const hasan = insan(M, KONUSAN.cayci); hasan.scale.setScalar(1.66); koy(hasan, -1.62, 0, 1.15, 0, .42); g.add(hasan); const taze = [hasan];
  // Sol elinde çay tepsisi: elin çocuğu değil, elle birlikte yürür ama hep düz durur
  const tepsi = new T.Group(), cam = M("#b5441f"), gumus = M("#c9d2d6", { metalness: .6, roughness: .3 }); tepsi.add(koy(silindir(.3, .26, .035, gumus, 28), 0, 0, 0)); for (const [x, z] of [[-.11, .05], [.11, .08], [0, -.12]]) tepsi.add(koy(silindir(.085, .085, .012, M("#fbf3e2"), 18), x, .025, z), koy(silindir(.052, .036, .13, cam, 16), x, .095, z), koy(kure(.014, M("#fbf3e2")), x + .06, .04, z + .02)); g.add(tepsi);
  const v = new T.Vector3(), eski = {}; let faz = 0;
  return {
    ilerle(dt) { return K.ilerle(o, dt); }, durum: () => ({ ...o }), atla: () => K.atla(o), git: i => { o.i = i; o.t = 0; }, bitir: () => [], poz: () => K.poz(K.adimi(o), o.t), baska: () => false, kutu: () => K.poz(K.adimi(o), o.t).kutu,
    kapat() { s.remove(g); kapak.birak(); sen.birak(); g.traverse(x => x.geometry?.dispose()); },
    adam(a, dt) {
      const z = o.t; faz += dt; kapak.g.visible = a.kapak < 1 || K.adimi(o) !== "ev"; kapak.guncelle(a.kapak, faz, a.kapak < .02 && K.adimi(o) === "icerde" ? Math.sin(z * 70) * .012 : 0, a.kapak < .1); sen.guncelle(a.sen, z, adam.position.x, KAT, ON);
      if (a.bak === "biz") { adam.rotation.y = yaklas(adam.rotation.y, -.36, 9, dt); adam.bas.rotation.set(-.04, 0, Math.sin(faz * 2) * .05); } else if (a.bak === "disari") { adam.rotation.y = yaklas(adam.rotation.y, -PI / 2 + .35, 9, dt); adam.bas.rotation.set(-.1, 0, Math.sin(faz * 2) * .04); }
      if (a.robot) { const n = Math.floor(z * 3.4), yon = [-.5, -.95, -.5, -.05][n % 4]; adam.rotation.set(0, yaklas(adam.rotation.y, yon, 40, dt), 0); adam.bas.rotation.set(0, [0, -.3, 0, .3][n % 4], 0); adam.kollar.forEach((q, i) => { const y = i ? 1 : -1; q.rotation.set(-.12, 0, y * 1.27); q.on.rotation.set(0, 0, y * ((n + i) % 2 ? 1.45 : -1.3)); }); adam.bas.kirp?.(-.95); }
      // Hasan: konuşurken başı ve gövdesi oynar, sağ eliyle gösterir ya da el sallar
      hasan.visible = tepsi.visible = !!a.hasan; if (!a.hasan) return; const [sol, sag] = hasan.kol, H = (k, x) => eski[k] = yaklas(eski[k] ?? x, x, 10, dt), kon = Math.max(0, 1 - z / 2.2), el = a.el;
      hasan.position.y = Math.abs(Math.sin(faz * 5.2)) * .035 * kon; hasan.govde.rotation.set(.03 + Math.sin(faz * 2.1) * .015, H("don", el === "salla" ? 0 : .34), Math.sin(faz * 1.7) * .02); hasan.bas.rotation.set(Math.sin(faz * 6.3) * .05 * kon, H("bas", el === "salla" ? -.12 : .2), Math.sin(faz * 3.1) * .06);
      sol.rotation.set(-.62, 0, -.3); sol.on.rotation.set(-1.02, 0, .1); const s1 = H("s1", el === "salla" ? -2.5 : -1.42), s2 = H("s2", el === "salla" ? .42 : .62), s3 = H("s3", el === "salla" ? -.5 : -.12); sag.rotation.set(s1, 0, s2); sag.on.rotation.set(s3, 0, el === "salla" ? Math.sin(faz * 8.5) * .42 : 0); hasan.bas.kirp?.(faz % 3.1 < .11 ? .86 : -.5);
      hasan.updateMatrixWorld(true); sol.el.getWorldPosition(v); tepsi.position.set(v.x, v.y + .13, v.z + .08); tepsi.rotation.y = Math.sin(faz * 1.3) * .1;
    },
  };
}
