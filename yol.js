// Bankaya yol: veznedar sırtında çantayla yürür, yanaşanlara dokunulur. Kuralları bilmez, s.yol'u çizer.
import * as T from "three";
import * as P from "./parca.js"; import * as V from "./evler.js"; import { BLOK, BOLGELER, KOSU, sadelestir } from "./sokak.js"; import { pisirHepsi } from "./pisir.js"; import { ikiYuz } from "./gorsel.js";
import { insan, adimAt } from "./insan.js";
import { TIP, HIRSIZ } from "./kisiler.js"; import { ACILIR } from "./kurallar.js";
const TENCERE = { y: .3, b: .92 };
const { koy, kutu, kure, kapsul, silindir, sekil, tuval } = P, yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));
function yayan(M, tip, hirsiz) {
  const g = insan(M, hirsiz ? { sac: "#1d1714", ...HIRSIZ[tip % 3] } : TIP[tip], hirsiz); g.scale.setScalar(hirsiz ? [1.16, 1.06, 1.1][tip % 3] : [1.0, 1.14, 1.08, 1.1, 1.04, 1.12][tip]); g.boy = g.scale.y;
  if (hirsiz) { const gz = tuval(256, 180, c => { c.fillStyle = "#efe9d8"; c.fillRect(0, 0, 256, 180); c.fillStyle = "#2a2a2a"; c.textAlign = "center"; c.font = "800 44px 'Barlow Condensed',Helvetica,Arial"; c.fillText("LOPA POSTASI", 128, 42); c.fillRect(12, 52, 232, 3); for (let i = 0; i < 9; i++) { c.fillRect(12, 66 + i * 12, 108, 4); c.fillRect(134, 66 + i * 12, i < 5 ? 0 : 108, 4); } c.fillStyle = "#9aa0a2"; c.fillRect(134, 64, 108, 56); });
    g.gazete = koy(new T.Mesh(new T.PlaneGeometry(.86, .62), new T.MeshStandardMaterial({ map: gz, side: T.DoubleSide, roughness: .9 })), 0, .82, .5); g.govde.add(g.gazete); }
  return g;
}
// Para kesesi: büzgülü boyun, ip, yuvarlak arma
function keseYap(M) {
  const g = new T.Group(), n = [[0, -.44], [.2, -.43], [.36, -.33], [.42, -.14], [.39, .06], [.27, .25], [.13, .37], [.105, .42], [.15, .5], [.19, .56]].map(([r, y]) => new T.Vector2(r, y)), ge = new T.LatheGeometry(new T.SplineCurve(n).getPoints(34), 54), p = ge.attributes.position, bez = M("#b07d44", { side: T.DoubleSide, roughness: .92 });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + Math.sin(a * 11) * .09 * Math.max(0, Math.min(1, (y - .1) / .3)) + Math.sin(a * 3 + y * 5) * .025; p.setX(i, x * k); p.setZ(i, z * k); } ge.computeVertexNormals(); const ip = M("#efe0b8"); g.add(sekil(ge, bez), koy(sekil(new T.TorusGeometry(.125, .028, 10, 26), ip), 0, .405, 0, Math.PI / 2), koy(sekil(new T.TorusGeometry(.122, .024, 10, 26), ip), 0, .365, 0, Math.PI / 2, .08), koy(kapsul(.017, .16, ip), .1, .3, .13, .3, 0, .3), koy(kapsul(.017, .12, ip), .03, .3, .16, .3, 0, -.2));
  const ar = tuval(192, 192, c => { c.fillStyle = "#f6efd9"; c.beginPath(); c.arc(96, 96, 88, 0, 7); c.fill(); c.strokeStyle = "#2f7d5b"; c.lineWidth = 9; c.beginPath(); c.arc(96, 96, 76, 0, 7); c.stroke(); c.fillStyle = "#2f7d5b"; c.textAlign = "center"; c.font = "800 118px 'Barlow Condensed',Helvetica,Arial"; c.fillText("L", 98, 137); }); g.add(koy(new T.Mesh(new T.SphereGeometry(.435, 20, 16, Math.PI / 2 - .52, 1.04, Math.PI / 2 - .52, 1.04), new T.MeshStandardMaterial({ map: ar, transparent: true, roughness: .9 })), 0, -.13, .005)); return g;
}

// Kolu verilen noktaya uzatır: üst kol ve ön kol iki kemik, dirsek dışa bakar
const ASAGI = new T.Vector3(0, -1, 0), UST = .18, ON = .165, ku = new T.Vector3(), kd = new T.Vector3(), kq = new T.Quaternion();
function kolUzat(g, k, nokta) {
  g.worldToLocal(ku.copy(nokta)).sub(k.position); const D = T.MathUtils.clamp(ku.length(), .06, UST + ON - .004), c = (UST * UST + D * D - ON * ON) / (2 * UST * D), sn = Math.sqrt(Math.max(0, 1 - c * c)); ku.normalize();
  kd.set(Math.sign(k.position.x) * 1, -.55, .2); kd.addScaledVector(ku, -kd.dot(ku)).normalize(); kd.multiplyScalar(sn * UST).addScaledVector(ku, c * UST); // dirsek
  ku.multiplyScalar(D).sub(kd).normalize(); k.quaternion.setFromUnitVectors(ASAGI, kd.normalize()); k.on.quaternion.setFromUnitVectors(ASAGI, ku.applyQuaternion(kq.copy(k.quaternion).invert()));
}

export function yolKur(r, M, veznedar) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 120); s.background = new T.Color("#f0b98a"); s.fog = new T.Fog("#f0b98a", 26, 74);
  s.add(new T.HemisphereLight("#d9d6ea", "#6b4a45", 1.0)); const gunes = new T.DirectionalLight("#ffc78a", 3.2); gunes.position.set(-6, 11, 7); gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -9, right: 9, top: 9, bottom: -16, near: 1, far: 40 }); gunes.shadow.bias = -.002; s.add(gunes); const dolgu = new T.DirectionalLight("#ffe9d2", .55); dolgu.position.set(3, 4, 9); s.add(dolgu);
  // Sokak: gece koşusunun sokağı, bölgesine göre (sokak.js). Adama göre büyütülür, bize doğru akar; bir blok sınırı hep bankanın yüzüne denk gelir
  const OLC = 1.35, B = BLOK * OLC, R = V.boyaKutusu(M), sokak = new T.Group(), yer = koy(new T.Mesh(new T.PlaneGeometry(3.9, 92), new T.MeshStandardMaterial({ roughness: .92 })), 0, 0, -36, -Math.PI / 2); yer.receiveShadow = true; sokak.scale.setScalar(OLC); sokak.add(yer); s.add(sokak);
  const gok = koy(new T.Mesh(new T.PlaneGeometry(150, 90), new T.MeshBasicMaterial({ fog: false, depthWrite: false, map: tuval(1024, 614, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h * .62); l.addColorStop(0, "#5b7fb0"); l.addColorStop(.45, "#c99aa0"); l.addColorStop(.8, "#f0b98a"); c.fillStyle = l; c.fillRect(0, 0, w, h); for (const [x, y, q] of [[300, 235, 1], [640, 190, 1.3], [820, 262, .8], [480, 120, .7]]) for (const [a, b, m] of [[-34, 6, 18], [-10, 0, 26], [18, 2, 22], [42, 8, 15]]) { c.fillStyle = b < 4 ? "rgba(255,232,214,.75)" : "rgba(246,205,188,.7)"; c.beginPath(); c.ellipse(x + a * q, y + b * q, m * 1.5 * q, m * .55 * q, 0, 0, 7); c.fill(); } }) })), 0, 20, -78); gok.renderOrder = -2; s.add(gok);
  let bolge = null, bloklar = [], zemin = null, doku = null;
  function sokakKur(sube) {
    const ad = BOLGELER[sube] ?? "mahalle"; if (ad === bolge) return; bolge = ad; const Y = KOSU[ad];
    bloklar.forEach((g, i) => { sokak.remove(g); if (i < 3) g.traverse(x => x.geometry?.dispose()); }); if (zemin) sokak.remove(zemin.g); doku?.dispose();
    const uc = [0, 1, 2].map(no => pisirHepsi(sadelestir(Y.blok(R, no).g))); bloklar = Array.from({ length: 6 }, (_, i) => { const g = i < 3 ? uc[i] : uc[i % 3].clone(); sokak.add(g); return g; });
    zemin = Y.zemin?.(R) ?? null; if (zemin) { sokak.add(zemin.g); zemin.g.children.forEach(x => x.receiveShadow = true); }
    doku = tuval(512, 512, Y.yol); doku.wrapS = doku.wrapT = T.RepeatWrapping; doku.repeat.set(1, 92 / 3.9); yer.material.map = doku; yer.material.needsUpdate = true;
  }
  // bankanın yüzü on'da, arkasında ev olmaz; yuru gidilen yol
  function sokakAk(on, yuru) { const son = Math.max(1, Math.floor((9 - on) / B) + 1); bloklar.forEach((g, i) => { const n = son - i; g.visible = n >= 1; g.position.z = (on + n * B) / OLC; }); doku.offset.y = yuru / (3.9 * OLC) % 1; zemin?.kay?.(yuru / OLC, t); }
  // banka
  const banka = new T.Group(); banka.add(koy(kutu(8.4, 5.6, 2, M("#efe6d2"), .05), 0, 2.8, 0), koy(kutu(9.2, .5, 3, M("#d8cbb0"), .06), 0, .25, .6)); for (const x of [-3.2, -1.7, 1.7, 3.2]) banka.add(koy(silindir(.3, .34, 3.6, M("#fffaf0")), x, 2.3, 1.5)); const cati = sekil(new T.CylinderGeometry(.1, 5.1, 1.7, 3, 1), M("#c98f3c")); cati.scale.z = .22; banka.add(koy(cati, 0, 5.5, 1.3, 0, Math.PI), koy(kutu(1.9, 2.7, .2, M("#5e3823"), .05), 0, 1.8, 1.0));
  const bt = tuval(512, 110, c => { c.fillStyle = "#2f7d5b"; c.fillRect(0, 0, 512, 110); c.fillStyle = "#fffaf0"; c.textAlign = "center"; c.font = "800 96px 'Barlow Condensed',Helvetica,Arial"; c.fillText("BANKA", 256, 90); }); banka.add(koy(new T.Mesh(new T.PlaneGeometry(4.6, .95), new T.MeshBasicMaterial({ map: bt })), 0, 4.25, 1.72)); s.add(banka);
  // veznedar ve çanta
  const adam = veznedar(); adam.scale.setScalar(1.35); koy(adam, 0, 0, .6, 0, Math.PI); s.add(adam); const canta = keseYap(M); koy(canta, .3, 1.4, 1.02); s.add(canta);
  const kisiler = new Map(), kacan = [], notlar = [], nm = [100, 50, 20].map(d => ikiYuz(new T.MeshBasicMaterial({ map: P.banknotDoku(d) }))), v = new T.Vector3(), isin = new T.Raycaster(), n2 = new T.Vector2(); let t = 0, sars = 0, gen = 0, yuk = 0; const agiz = new T.Vector3();
  const yurut = (g, hiz, tur) => { g.t = (g.t ?? Math.random() * 6) + hiz; const h = adimAt(g, g.t, tur, !(g.gazete?.visible || g.uzan)); if (g.gazete?.visible) g.kol.forEach((k, i) => { k.rotation.set(-1.15, 0, (i ? 1 : -1) * .16); k.on.rotation.x = -.62; }); else g.kol.forEach((k, i) => { if (g.uzan) { k.rotation.x = -1.5 + Math.sin(g.t * 1.6 + i) * .16; k.on.rotation.x = -.35; } k.rotation.z = (i ? 1 : -1) * (g.uzan ? -.12 : .1); }); g.position.y = h * g.boy; };
  // Tencereli hırsız: ilk dokunuşta tencere uçar, ikincide kendisi kaçar
  const tencereYap = () => { const g = new T.Group(), c = M("#8f9aa0", { metalness: .55, roughness: .32, side: T.DoubleSide }), k = M("#26323a"); g.add(sekil(new T.LatheGeometry([[0, .3], [.3, .3], [.345, .27], [.36, .2], [.365, -.06], [.4, -.075], [.4, -.1], [.35, -.1]].map(([r, y]) => new T.Vector2(r, y)), 40), c), koy(kapsul(.045, .34, k), .62, .1, 0, 0, 0, Math.PI / 2), koy(kapsul(.03, .12, k), -.42, .1, 0, 0, 0, Math.PI / 2)); return g; }, ucanT = [];
  const havuz = new Map(), al = (tip, h) => { const ad = (h ? "h" + tip % 3 : "y" + tip), v = havuz.get(ad) ?? havuz.set(ad, []).get(ad), g = v.pop() ?? yayan(M, tip, h); g.havuz = v; g.rotation.set(0, 0, 0); g.bas.rotation.set(0, 0, 0); g.uzan = false; s.add(g); return g; }, birak = g => { if (g.tencere) g.tencere.visible = false; s.remove(g); g.havuz.push(g); };
  s.userData.depo = () => [...havuz.values()].flat();
  function ayril(no, tur) { const g = kisiler.get(no); if (!g) return; kisiler.delete(no); kacan.push({ g, tur, t: 0, yan: Math.sign(g.position.x) || 1 }); if (g.gazete) g.gazete.visible = false; g.uzan = false; }
  return {
    temizle() { kisiler.forEach(birak); kisiler.clear(); kacan.splice(0).forEach(k => birak(k.g)); notlar.splice(0).forEach(n => s.remove(n.m)); t = 0; },
    olay(o) { if (o.tur === "sersem") { const g = kisiler.get(o.no); if (g?.tencere) { const m = tencereYap(); g.tencere.getWorldPosition(m.position); m.scale.setScalar(g.scale.x); s.add(m); ucanT.push({ m, t: 0, v: new T.Vector3((Math.sign(g.position.x) || 1) * 2.6, 5.5, 1) }); g.tencere.visible = false; g.sersem = .55; } } else if (o.tur === "kovdu") { ayril(o.no, "korktu"); } else if (o.tur === "ayip") { ayril(o.no, "kizdi"); sars = .5; } else if (o.tur === "gecti") ayril(o.no, "gecti"); else if (o.tur === "calindi") { ayril(o.no, "caldi"); sars = 1; for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.PlaneGeometry(.5, .25), nm[i % 3]); m.position.copy(canta.position); s.add(m); notlar.push({ m, t: 0, v: new T.Vector3((Math.random() - .5) * 5, 3 + Math.random() * 3, (Math.random() - .5) * 3) }); } } },
    // dokunulan kişinin numarası; küçük parmak hatası affedilir
    dokun(x, y, w, h) { let en = null, uz = 52; kisiler.forEach((g, no) => { for (const yy of [.7, 1.6]) { v.copy(g.position); v.y += yy * g.scale.y; v.project(cam); const d = Math.hypot((v.x + 1) / 2 * w - x, (1 - v.y) / 2 * h - y); if (d < uz) { uz = d; en = no; } } }); return en; },
    yer(no, w, h) { const g = no === undefined ? canta : kisiler.get(no); if (!g) return null; v.copy(g.position); v.y += no === undefined ? .4 : 2.3; v.project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; },
    guncelle(y, E, sure, giyili, sube, oranKalan, dt, w, h) {
      t += dt; if (w !== gen || h !== yuk) { gen = w; yuk = h; cam.aspect = w / h; cam.fov = w / h < .7 ? 56 : 46; cam.updateProjectionMatrix(); } sars = Math.max(0, sars - dt * 2);
      adam.giydir(giyili); const pay = Math.min(1, y.t / (sure + y.varis)), hiz = pay < .97 ? 3.1 : 0; const boy = (sure + 3) * 3.1; banka.position.set(0, 0, -7 - (1 - pay) * boy); sokakKur(sube); sokakAk(banka.position.z + 1.7, pay * boy);
      const q = t * 7.4, dur = hiz ? 1 : 0; adam.position.x = -.16 + Math.sin(t * 1.7) * .1; adam.position.y = Math.abs(Math.cos(q)) * .05 * dur; adam.rotation.set(.07, Math.PI + Math.sin(q) * .05 * dur, Math.sin(q) * .025 * dur); adimAt({ bacak: adam.bacak, kol: adam.kollar }, q, "yuru", false); if (!dur) adam.bacak.forEach(b => { b.rotation.x = 0; b.diz.rotation.x = .04; });
      // sol kol sallanır; baş en yakın kişiye döner
      adam.kollar.forEach((k, i) => { if (i) { k.rotation.set(-Math.sin(q) * .5 * dur - .1, 0, .2); k.on.rotation.set(-.5, 0, 0); } }); let bak = 0, yakin = -9; kisiler.forEach(g => { if (g.position.z > yakin) { yakin = g.position.z; bak = Math.max(-.75, Math.min(.75, -g.position.x * .5)); } }); adam.bas.rotation.y = yaklas(adam.bas.rotation.y, bak, 7, dt); adam.bas.rotation.x = -.05;
      // Kese sağ omuzdan sırta sarkar: ağzı başın dışında kalır, el boğumundan tutar
      canta.scale.setScalar(yaklas(canta.scale.x, .6 + .42 * oranKalan, 6, dt)); const sek = Math.abs(Math.sin(q)) * .03 * dur; canta.rotation.set(-.42 + Math.sin(q * 2) * .02 * dur, 0, -.16 + Math.sin(q) * .05 * dur); agiz.set(adam.position.x + .55, 1.2 + adam.position.y + sek, .92); canta.position.copy(agiz).sub(v.set(0, .39 * canta.scale.x, 0).applyEuler(canta.rotation)); adam.updateMatrixWorld(); kolUzat(adam, adam.kollar[0], v.set(agiz.x + .05, agiz.y - .02, agiz.z + .1));
      for (const k of y.kisiler) { let g = kisiler.get(k.no); if (!g) { g = al(k.tip, k.tur === "hirsiz"); if (g.gazete) g.gazete.visible = !!k.gizli; if (k.can > 1 && !g.tencere) { g.tencere = tencereYap(); g.bas.add(g.tencere); koy(g.tencere, 0, TENCERE.y, 0, -.1); g.tencere.scale.setScalar(TENCERE.b); } if (g.tencere) g.tencere.visible = k.can > 1; g.p = null; g.sersem = 0; kisiler.set(k.no, g); }
        const p0 = 1 - k.kalan / k.sure, p = g.p = g.p === null || p0 >= g.p ? p0 : yaklas(g.p, p0, 9, dt), hirsiz = k.tur === "hirsiz", x = hirsiz ? k.yan * (3.3 - 2.45 * p * p) : k.yan * (2.9 - 1.35 * p), z = -11.5 + 11.3 * p; g.rotation.y = Math.atan2(-g.position.x * (hirsiz ? 1 : .3), 9); g.position.set(x, 0, z); if (k.gizli && p > ACILIR) g.gazete.visible = false; g.sersem = Math.max(0, g.sersem - dt); g.rotation.z = Math.sin(t * 22) * .16 * (g.sersem > 0 ? 1 : 0); g.uzan = hirsiz && p > .62; yurut(g, dt * (hirsiz ? 8.5 : 6.4), hirsiz && !g.gazete.visible ? "sinsi" : "yuru"); }
      for (let i = kacan.length - 1; i >= 0; i--) { const k = kacan[i], g = k.g; k.t += dt; if (k.tur === "korktu") { g.position.y = k.t < .3 ? Math.sin(k.t / .3 * Math.PI) * .6 : 0; if (k.t > .3) { g.rotation.y = yaklas(g.rotation.y, k.yan * 1.9, 14, dt); g.position.x += k.yan * dt * 7; g.position.z -= dt * 3; } adimAt(g, k.t * 19, "kos", false); g.kol.forEach((q, j) => { q.rotation.set(-2.7 + Math.sin(k.t * 22 + j) * .2, 0, (j ? 1 : -1) * .3); q.on.rotation.x = -.35; }); }
        else if (k.tur === "kizdi") { g.rotation.y = yaklas(g.rotation.y, 0, 10, dt); g.position.x += k.yan * dt * 1.2; g.kol[0].rotation.x = -2.5; g.kol[0].on.rotation.x = -.5 + Math.sin(k.t * 20) * .4; g.bas.rotation.y = Math.sin(k.t * 18) * .25; if (k.t > .9) g.position.z += dt * 6; } else if (k.tur === "caldi") { g.position.z += dt * 7; g.position.x += k.yan * dt * 2.4; adimAt(g, k.t * 19, "kos"); } else { g.position.z += dt * 4.2; yurut(g, dt * 7, "yuru"); }
        if (k.t > 1.6) { birak(g); kacan.splice(i, 1); } }
      for (let i = ucanT.length - 1; i >= 0; i--) { const n = ucanT[i]; n.t += dt; n.v.y -= 13 * dt; n.m.position.addScaledVector(n.v, dt); n.m.rotation.z -= dt * 9; n.m.rotation.x += dt * 5; if (n.t > 1.2) { s.remove(n.m); ucanT.splice(i, 1); } }
      for (let i = notlar.length - 1; i >= 0; i--) { const n = notlar[i]; n.t += dt; n.v.y -= 8 * dt; n.m.position.addScaledVector(n.v, dt); n.m.rotation.x += dt * 7; n.m.rotation.y += dt * 5; if (n.t > 1.3) { s.remove(n.m); notlar.splice(i, 1); } }
      cam.position.set(Math.sin(t * 41) * .1 * sars, 4.3, 7.4 + Math.sin(t * 47) * .08 * sars); cam.lookAt(0, 1.35, -3.6); r.render(s, cam);
    },
  };
}
