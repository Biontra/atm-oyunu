// Parçalayıcı: tezgâhın arkasından çıkan aç makine. Sahteyi üstünden yutar, dişleri çevirir, şeritler camlı hazneye dolar.
import * as T from "three";
import * as P from "./parca.js";
import { birles } from "./insan.js";
const { koy, kutu, kure, silindir, sekil } = P, PI = Math.PI, EN = 1.78, BOY = EN / 2, AGIZ = 1.78, KESIM = 1.06, TABAN = .17;
const yay = x => { x = Math.min(1, Math.max(0, x)); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; }, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

function model(M) {
  const g = new T.Group(), kir = M("#d0493a"), koyu = M("#22272b"), celik = M("#c9cfd2", { metalness: .55, roughness: .34 }), krem = M("#f6efd9"), ic = new T.Group(); g.add(ic); g.ic = ic;
  const dis = new T.Group(); dis.add(koy(kutu(2.42, .17, 1.0, koyu, .06), 0, .085, 0), koy(kutu(2.1, .92, .05, M("#2f3a40"), .02), 0, .62, -.4), koy(kutu(.17, .98, .9, kir, .06), -1.09, .62, 0), koy(kutu(.17, .98, .9, kir, .06), 1.09, .62, 0));
  // baş: iki yanı yuvarlak, ortası yarık
  dis.add(koy(kutu(2.42, .72, .98, kir, .16), 0, 1.4, 0), koy(kutu(2.46, .07, 1.02, krem, .03), 0, 1.075, 0), koy(kutu(2.08, .07, .34, celik, .03), 0, 1.765, 0), koy(kutu(1.9, .06, .1, koyu, .02), 0, 1.78, 0)); for (const x of [-1, 1]) dis.add(koy(silindir(.05, .05, .02, celik, 18), x * 1.08, 1.62, .492, PI / 2), koy(kutu(.18, .06, .3, koyu, .02), x * .95, .02, .3)); birles(dis); ic.add(dis);
  ic.add(koy(kutu(1.94, .3, .06, koyu, .06), 0, 1.24, .475));
  // dişler: karşılıklı dönen iki merdane
  g.merdane = [1, -1].map((y, i) => { const m = new T.Group(); m.add(silindir(.04, .04, 1.84, celik, 12)); for (let q = 0; q < 13; q++) m.add(koy(sekil(new T.CylinderGeometry(.092, .092, .075, 7), i ? krem : celik), 0, (q - 6) * .142 + (i ? .07 : 0), 0, 0, q * .45)); birles(m); koy(m, 0, 1.24 + y * .062, .5, 0, 0, PI / 2); ic.add(m); return m; });
  g.gozler = [-1, 1].map(x => { const q = new T.Group(), a = kure(.155, M("#fffaf0")), b = kure(.075, koyu), i = kure(.022, M("#ffffff")); a.scale.z = .5; b.scale.z = .5; q.add(a); const bebek = new T.Group(); bebek.add(koy(b, 0, 0, .062), koy(i, .028, .032, .1)); q.add(bebek); koy(q, x * .27, 1.55, .47); ic.add(q); const kap = koy(sekil(new T.TorusGeometry(.115, .026, 8, 20, PI), koyu), x * .27, 1.5, .5); kap.visible = false; ic.add(kap); q.bebek = bebek; q.mutlu = kap; return q; });
  const cam = kutu(2.02, .84, .03, new T.MeshStandardMaterial({ color: "#bfe3ea", transparent: true, opacity: .17, roughness: .08, depthWrite: false }), .012); cam.castShadow = false; cam.renderOrder = 3; ic.add(koy(cam, 0, .6, .4)); for (const [x, w] of [[-.62, .11], [-.44, .04]]) { const p = new T.Mesh(new T.PlaneGeometry(w, 1.0), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: .2, depthWrite: false })); p.renderOrder = 4; ic.add(koy(p, x, .6, .42, 0, 0, -.35)); }
  return g;
}

// malzeme(map, mor, serit): incele.js'nin para malzemesi, kes çizgisinin üstünü ya da altını çizer
export function kiyiciKur(s, M, malzeme) {
  const g = model(M), gecici = new T.Vector3(); g.visible = false; s.add(g); let acik = 0, bekle = 0, isler = [], yutma = 0, bakis = null, agiz = 0; const yigin = [];
  const temizle = m => { g.ic.remove(m); m.geometry.dispose(); };
  return {
    // Para nerede duruyorsa oradan makineye uçar
    ver({ map, yer, donus, en }) {
      const k = { t: 0, map, m: new T.Mesh(new T.PlaneGeometry(1, .5), malzeme(map)), p0: yer.clone(), r0: donus.clone(), e0: en }; k.m.position.copy(yer); k.m.rotation.copy(donus); k.m.scale.setScalar(en); s.add(k.m);
      const n = 15, sm = malzeme(map, null, 1); k.sm = sm; k.serit = Array.from({ length: n }, (_, i) => { const ge = new T.PlaneGeometry(EN / n * .7, BOY), uv = ge.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, (i + uv.getX(q) * .7 + .15) / n); const m = new T.Mesh(ge, sm); m.x0 = (i + .5) / n * EN - EN / 2; m.x1 = (Math.random() - .5) * 1.25; m.y1 = TABAN + .06 + Math.random() * .2; m.r1 = (Math.random() < .5 ? -1 : 1) * (1.05 + Math.random() * .5); m.z1 = -.18 + Math.random() * .44; m.gec = Math.random() * .1; m.visible = false; g.ic.add(m); return m; });
      isler.push(k); bekle = 1.05; while (yigin.length > 34) temizle(yigin.shift());
    },
    calisiyor: () => isler.length > 0,
    // Para sürüklenirken tezgâhın arkasından çıkar, gelen paraya bakar. yer: paranın yeri, ustunde: bırakılırsa yutacak
    davet(yer, ustunde) { bekle = Math.max(bekle, .22); bakis = yer ? { yer, ustunde } : null; },
    guncelle(x, y, z, dt, t) {
      bekle -= dt; const once = acik; acik = Math.max(0, Math.min(1, acik + dt * (bekle > 0 ? 6 : -5))); g.visible = acik > 0; if (!acik) { if (once) while (yigin.length) temizle(yigin.pop()); return; }
      const ceken = isler.some(k => k.t > .2 && k.t < .74); yutma = Math.max(0, yutma - dt * 3); g.position.set(x, y - (1 - (bekle > 0 ? yay(acik) : ease(acik))) * 2.3, z); g.ic.position.x = ceken ? Math.sin(t * 83) * .014 : 0; agiz += ((bakis?.ustunde ? 1 : 0) - agiz) * (1 - Math.exp(-16 * dt)); g.ic.scale.set(1 + yutma * .035 + agiz * .05, 1 - yutma * .05 + agiz * (.05 + Math.sin(t * 15) * .02), 1); g.merdane.forEach((m, i) => m.rotation.x += ceken ? dt * 15 * (i ? -1 : 1) : agiz > .3 ? dt * 6 * (i ? -1 : 1) : 0);
      const mutlu = !ceken && yutma > 0 || !isler.length && bekle > 0 && !bakis; g.gozler.forEach((q, i) => { q.visible = !mutlu; q.mutlu.visible = mutlu; if (bakis?.yer && !ceken) q.bebek.position.set(T.MathUtils.clamp((bakis.yer.x - g.position.x) * .05, -.05, .05), T.MathUtils.clamp((bakis.yer.y - g.position.y - 1.5) * .05, -.05, .055), 0); else q.bebek.position.set(ceken ? Math.sin(t * 20 + i) * .012 : 0, ceken ? -.035 : .05, 0); }); if (bekle < .1) bakis = null;
      isler = isler.filter(k => { k.t += dt; const a = ease(k.t / .2), u = Math.min(1, Math.max(0, (k.t - .2) / .5)); if (u < 1) { gecici.set(g.position.x + g.ic.position.x, g.position.y + AGIZ + BOY / 2 - u * BOY + (1 - a) * .25, g.position.z); k.m.position.lerpVectors(k.p0, gecici, a); k.m.rotation.set(k.r0.x * (1 - a), 0, k.r0.z * (1 - a)); k.m.scale.setScalar(k.e0 + (EN - k.e0) * a); } k.m.material.uniforms.kes.value = u; k.m.visible = u < 1; if (u === 1 && !k.bitti) { k.bitti = true; yutma = 1; }
        k.sm.uniforms.kes.value = u; k.serit.forEach((m, i) => { m.visible = u > 0; const d = ease((k.t - .7 - m.gec) / .3), y0 = KESIM + BOY / 2 - u * BOY; m.position.set(m.x0 + Math.sin(t * 24 + i) * .012 * (1 - d) + (m.x1 - m.x0) * d, y0 + (m.y1 - y0) * d * d, .06 + (m.z1 - .06) * d); m.rotation.set(-.3 * d, 0, Math.sin(k.t * 14 + i * 2) * .05 * u * (1 - d) + m.r1 * d); });
        if (k.t < 1.12) return true; s.remove(k.m); k.m.geometry.dispose(); k.m.material.dispose(); yigin.push(...k.serit); return false; });
    },
  };
}
