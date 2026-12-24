// "Müşteri sensin": ATM'nin önü. Paralar yuvadan çıkıp tepsiye dizilir, üstteki pencerede yardımcın durur. Kural deneme-kural.js'te, düğmeler deneme-ekran.js'te
import * as T from "three"; import * as P from "./parca.js"; import { SURE, cevapla, evreSn, ilerle } from "./deneme-kural.js"; import { canKur } from "./can.js"; import { CALISAN } from "./kisiler.js"; import { kagitGeo, yuzMalzeme } from "./banknot.js"; import { birles } from "./insan.js"; import { golgeBirak } from "./bellek.js"; import { denklestir } from "./kurallar.js"; import { tente } from "./evler.js";
const { koy, kutu, kure, silindir, sekil, tuval } = P, YAZI = "'Barlow Condensed',Helvetica,Arial", PI = Math.PI, yumusak = q => (q = Math.max(0, Math.min(1, q))) * q * (3 - 2 * q), sinir = (x, a, b) => Math.max(a, Math.min(b, x));
const DUVAR = ["#b98a68", "#9d7f86", "#8fa9a6", "#8d93a8", "#c2a277"], TENTE = [["#2f7d5b", "#f3ead6"], ["#7a2f38", "#ead9b4"], ["#2f5f8c", "#fbf6ea"], ["#27527f", "#ffd98a"], ["#a5503c", "#f3e2b4"]];
// Görünmesi gereken çerçeve: x eni, y altı ve üstü (dünya birimi)
const KADRAJ = { en: 2.62, alt: -.12, ust: 3.98 }, UZAK = 9, PEN = { y: 3.0, en: 1.66, boy: .92 }, YUVA = { y: 1.62, z: .36 }, NOT = { en: .92, boy: .46 };
const yer = j => [(j % 2 ? 1 : -1) * .505, .5 - Math.floor(j / 2) * .52]; // tepsideki yerler, iki sıra yan yana

export function denemeKur(r, M) {
  const s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 40), S = { s, cam }; let v = null, gen = 0, yuk = 0, alt = 0, t = 0, sonYazi = "", sonEvre = "", panelBoy = 0;
  s.add(new T.HemisphereLight("#ffe9cf", "#5b4a5e", 1.5)); const gun = new T.DirectionalLight("#ffd9a6", 2.1); gun.position.set(-3.2, 7, 7); gun.target.position.set(0, 1.6, 0); gun.castShadow = true; gun.shadow.mapSize.set(1024, 1024); Object.assign(gun.shadow.camera, { left: -2.4, right: 2.4, top: 3, bottom: -2.6, near: 1, far: 16 }); gun.shadow.bias = -.0006; gun.shadow.normalBias = .02; s.add(gun, gun.target);
  const ic = new T.PointLight("#ffd9a0", 5, 3.4, 1.6); koy(ic, 0, PEN.y + .3, .75); s.add(ic);

  // ---- Gövde: bir kez kurulur, bölge değişince yalnız duvar ile tente değişir
  const altin = M("#d9a04a", { metalness: .55, roughness: .3 }), ye = M("#2f7d5b"), koyuYe = M("#24634a"), ko = M("#1b2326"), kr = M("#f3ead6"), isikli = new T.MeshBasicMaterial({ color: "#9be8a8" }), g = new T.Group(), G = (w, h, d, m, x, y, z, rx = 0, k = .04) => g.add(koy(kutu(w, h, d, m, Math.min(k, w / 2.2, h / 2.2, d / 2.2)), x, y, z, rx));
  const pu = PEN.y + PEN.boy / 2, pa = PEN.y - PEN.boy / 2; G(2.5, pa + .4, .5, ye, 0, (pa - .4) / 2, 0, 0, .06); G(2.5, .34, .5, ye, 0, pu + .17, 0, 0, .06); for (const x of [-1, 1]) G(.42, PEN.boy + .1, .5, ye, x * 1.04, PEN.y, 0);
  for (const [w, h, x, y] of [[PEN.en + .12, .07, 0, pu], [PEN.en + .12, .09, 0, pa], [.07, PEN.boy, -PEN.en / 2, PEN.y], [.07, PEN.boy, PEN.en / 2, PEN.y]]) G(w, h, .12, altin, x, y, .28, 0, .025);
  G(2.58, .08, .58, altin, 0, 3.86, 0, 0, .03); G(2.58, .06, .56, altin, 0, 2.42, 0, 0, .025); for (const x of [-1.12, 1.12]) for (const y of [.1, .75, 1.45, 2.2]) g.add(koy(kure(.032, altin, 10), x, y, .26));
  G(2.02, .72, .1, altin, 0, 2.02, .27, 0, .06); G(1.92, .62, .1, ko, 0, 2.02, .285, 0, .05); // ekran
  G(1.36, .17, .12, ko, 0, YUVA.y - .06, .27, 0, .05); g.add(koy(new T.Mesh(new T.BoxGeometry(1.12, .035, .02), isikli), 0, YUVA.y - .03, .335)); G(1.3, .05, .24, altin, 0, YUVA.y - .16, .34, .3, .02); // para yuvası
  const tepsi = new T.Group(); koy(tepsi, 0, .66, .42, -.2); tepsi.add(koy(kutu(2.16, 1.62, .07, koyuYe, .03), 0, -.02, -.05)); for (const [w, h, x, y] of [[2.22, .07, 0, .8], [2.22, .1, 0, -.84], [.07, 1.66, -1.09, -.02], [.07, 1.66, 1.09, -.02]]) tepsi.add(koy(kutu(w, h, .16, altin, .025), x, y, 0)); g.add(tepsi);
  birles(g); g.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; }); s.add(g);
  // pencerenin içi ve kapağı: beklerken yalnız gözleri görünür, sonuçta kapak iner
  s.add(koy(new T.Mesh(new T.PlaneGeometry(PEN.en + .7, PEN.boy + .7), new T.MeshBasicMaterial({ map: tuval(256, 160, c => { const a = c.createRadialGradient(128, 60, 8, 128, 80, 170); a.addColorStop(0, "#e2a35c"); a.addColorStop(.55, "#94552a"); a.addColorStop(1, "#4a2917"); c.fillStyle = a; c.fillRect(0, 0, 256, 160); c.fillStyle = "rgba(40,20,12,.45)"; for (const y of [44, 96]) c.fillRect(0, y, 256, 5); for (let i = 0; i < 16; i++) c.fillRect(8 + i * 16, (i * 7 % 2 ? 26 : 78) - i % 3 * 3, 11, 18 + i % 3 * 3); }) })), 0, PEN.y, -.95));
  const kapak = new T.Group(); kapak.add(kutu(PEN.en - .06, PEN.boy * .62, .06, M("#3b946c"), .025)); for (let i = 0; i < 4; i++) kapak.add(koy(kutu(PEN.en - .2, .035, .05, koyuYe, .012), 0, .17 - i * .12, .025)); kapak.add(koy(kutu(.42, .06, .09, altin, .025), 0, .26, .04)); birles(kapak); s.add(kapak);
  const ekranT = tuval(768, 248, () => {}), ekran = koy(new T.Mesh(new T.PlaneGeometry(1.8, .55), new T.MeshBasicMaterial({ map: ekranT, toneMapped: false })), 0, 2.02, .342); s.add(ekran);
  function yaz(ust, orta, renk) {
    const ad = ust + orta + renk; if (ad === sonYazi) return; sonYazi = ad; const c = ekranT.image.getContext("2d"), a = c.createRadialGradient(384, 124, 20, 384, 124, 420); a.addColorStop(0, { yesil: "#17463a", kirmizi: "#5a1c18", sari: "#4a3a12" }[renk]); a.addColorStop(1, "#08140f"); c.fillStyle = a; c.fillRect(0, 0, 768, 248); c.textAlign = "center"; c.fillStyle = { yesil: "#8ff0b0", kirmizi: "#ffb4a0", sari: "#ffd36b" }[renk];
    c.font = `600 52px ${YAZI}`; c.fillText(ust, 384, 62); let b = 178; do { c.font = `800 ${b}px ${YAZI}`; b -= 4; } while (c.measureText(orta).width > 700); c.fillText(orta, 384, 218 - (174 - b) * .3); ekranT.needsUpdate = true;
  }
  // ---- Paralar
  const nGeo = kagitGeo(NOT.en, NOT.boy, .018), kenar = M("#f6efd9"), yuz = {}, notlar = [], muhur = koy(new T.Mesh(new T.PlaneGeometry(.78, .3), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tuval(312, 120, c => { c.strokeStyle = c.fillStyle = "#c2261a"; c.lineWidth = 10; c.strokeRect(8, 8, 296, 104); c.font = `800 92px ${YAZI}`; c.textAlign = "center"; c.fillText("SAHTE", 156, 92); }) })), 0, 0, .06, 0, 0, .18); muhur.visible = false; tepsi.add(muhur); s.add(tepsi);
  const notYap = (i, j, sahte, ek) => { const d = v.o.E.banknotlar[i], m = new T.Mesh(nGeo, [kenar, kenar, kenar, kenar, yuz[d + "/" + sahte] ??= yuzMalzeme(P.banknotDoku(d, sahte)), kenar]), [x, y] = yer(j); m.castShadow = true; tepsi.add(m); const n = { m, i, j, x, y, z: .02 + j * .002, aci: Math.sin(j * 5.3 + i) * .05, t: 0, ek, sure: ek ? .5 : .34, git: null }; notlar.push(n); return n; };
  const temizle = () => { for (const n of notlar) tepsi.remove(n.m); notlar.length = 0; muhur.visible = false; };
  // Bölgenin duvarı, tentesi ve yardımcısı
  function bolgeKur(b) {
    if (S.bolge === b) return; if (S.ozel) { S.ozel.traverse(x => { if (x.isMesh) x.geometry.dispose(); }); s.remove(S.ozel); S.duvar.map.dispose(); S.duvar.dispose(); } S.bolge = b; const q = S.ozel = new T.Group(), dv = tuval(256, 256, c => { c.fillStyle = DUVAR[b]; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const f = (x * 7 + y * 13) % 5; c.fillStyle = f < 2 ? "rgba(60,30,20,.10)" : f === 2 ? "rgba(255,240,215,.12)" : "rgba(60,30,20,.03)"; c.fillRect(x * 64 - (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } c.fillStyle = "rgba(50,28,22,.22)"; for (let y = 0; y < 8; y++) { c.fillRect(0, y * 32, 256, 2); for (let x = 0; x < 5; x++) c.fillRect(x * 64 - (y % 2) * 32, y * 32, 2, 32); } }); dv.wrapS = dv.wrapT = T.RepeatWrapping; dv.repeat.set(9, 6);
    S.duvar = new T.MeshStandardMaterial({ map: dv, roughness: .95 }); const w = koy(new T.Mesh(new T.PlaneGeometry(22, 14), S.duvar), 0, 2.4, -1.15); w.receiveShadow = true; w.visible = true; q.add(w); const te = new T.Group(); tente(M, 2.9, ...TENTE[b], 0, 4.12, .22, te, .8); birles(te); te.traverse(x => { if (x.isMesh) x.castShadow = true; }); q.add(te);
    const a = S.adam = P.adam(M, { ...CALISAN[b], canli: true }); a.scale.setScalar(1.2); a.updateMatrixWorld(true); const by = a.bas.getWorldPosition(new T.Vector3()).y; koy(a, 0, PEN.y - by + .03, -.36); q.add(a); S.can = canKur({ bas: a.bas, uclar: a.yuz.uclar, bakis: a.yuz.bakis }, b + 3); s.add(q);
  }
  function kamera() { // alttaki panel ile ekranın üstü arasına sığdırılır
    const bos = Math.max(120, yuk - alt), ust = 14, k = Math.min(gen / KADRAJ.en, (bos - ust - 10) / (KADRAJ.ust - KADRAJ.alt)), yc = (KADRAJ.alt + KADRAJ.ust) / 2; cam.position.set(0, yc + .75, UZAK); cam.lookAt(0, yc, .1); cam.aspect = gen / yuk; cam.fov = 2 * Math.atan(yuk / 2 / (k * UZAK)) * 180 / PI; cam.setViewOffset(gen, yuk, 0, yuk / 2 - (ust + bos) / 2, gen, yuk); cam.updateProjectionMatrix();
  }
  const ruh = o => { if (o.evre !== "sonuc") return o.evre === "sor" && o.t > evreSn(o) * .6 ? "sabirsiz" : "sakin"; const x = o.turlar[o.no].durum, d = o.cevap?.dogru; return d ? x === "tam" ? "mutlu" : o.t < .7 ? "saskin" : "uzgun" : x === "tam" && o.cevap?.c ? "kizgin" : "mutlu"; };
  // Eksik çıkan para sonuçta tamamlanır, fazlası geri alınır, sahtesi damgalanır
  function sonucKur(o) {
    const x = o.turlar[o.no], B = o.E.banknotlar, top = x.verilen.reduce((a, i) => a + B[i], 0), fark = x.istenen - top;
    if (x.durum === "sahte") { const n = notlar[x.sahte]; muhur.position.set(n.x, n.y, .09); muhur.visible = true; muhur.t = 0; } else if (fark > 0) denklestir(o.E, B.map(() => 9), fark)?.slice(0, Math.max(0, 6 - notlar.length)).forEach((i, k) => { notYap(i, notlar.length, null, true).t = -.35 - k * .16; }); else if (fark < 0) { const n = notlar.find(n => B[n.i] === -fark); if (n) n.git = "geri"; }
  }
  return {
    S,
    basla(veri) { v = veri; bolgeKur(veri.sube); temizle(); t = 0; sonEvre = ""; sonYazi = ""; },
    // Düğmeden gelen cevap: süre dolmasıyla aynı yoldan geçer
    cevap(c) { const ol = v ? cevapla(v.o, c) : []; if (ol.length) sonucKur(v.o); return ol; },
    panel(px) { panelBoy = px; }, isaret: () => [], durum: () => v && { evre: v.o.evre, no: v.o.no, dogru: v.o.dogru },
    birak() { temizle(); golgeBirak(gun); },
    guncelle(dt, w, h, donuk) {
      if (!v) return []; gen = w; yuk = h; alt += (panelBoy - alt) * (alt ? 1 - Math.exp(-14 * dt) : 1); t += dt; const o = v.o, ol = donuk ? [] : ilerle(o, dt), x = o.turlar[o.no], B = o.E.banknotlar;
      for (const y of ol) { if (y.tur === "not") notYap(y.i, y.j, x.sahte === y.j ? x.kusur : undefined); if (y.tur === "istek") temizle(); if (y.tur === "cevap") sonucKur(o); }
      if (o.evre === "sonuc") { const top = x.verilen.reduce((a, i) => a + B[i], 0); x.durum === "sahte" ? yaz("BİRİ SAHTEYDİ", P.KUSUR[x.kusur], o.cevap.dogru ? "yesil" : "kirmizi") : yaz(`${x.istenen} İSTEDİN`, `${top} VERDİ`, o.cevap.dogru ? "yesil" : "kirmizi"); } else yaz("İSTEDİĞİN PARA", String(x.istenen), "sari");
      for (const n of notlar) { n.t += dt; const u = n.t / n.sure, q = yumusak(u), bas = n.ek ? 1.9 : .92; n.m.visible = u > 0; if (n.git === "geri" && o.t > .5) { const g = yumusak((o.t - .5) / .45); n.m.position.set(n.x * (1 - g), n.y + (.95 - n.y) * g, n.z + .1 * Math.sin(g * PI)); n.m.scale.setScalar(1 - .35 * g); if (g >= 1) n.m.visible = false; continue; }
        n.m.position.set(n.x * q, bas + (n.y - bas) * q, n.z + Math.sin(Math.min(1, u) * PI) * .28); n.m.rotation.set(-.5 * (1 - q), 0, n.aci * q); n.m.scale.setScalar(.7 + .3 * q); }
      if (o.evre === "sonuc" && o.t > SURE.sonuc - .32) { const g = yumusak((o.t - SURE.sonuc + .32) / .3); for (const n of notlar) n.m.position.y -= g * 2.6; muhur.visible = false; } // paralar cebe iner
      if (muhur.visible) { muhur.t += dt; const u = Math.min(1, muhur.t / .16); muhur.scale.setScalar(2.2 - 1.2 * u); muhur.material.opacity = u; }
      const acik = o.evre === "sonuc" ? yumusak(o.t / .22) * (1 - yumusak((o.t - SURE.sonuc + .25) / .25)) : o.evre === "istek" && o.no === 0 ? 1 - yumusak((o.t - .9) / .4) : 0; koy(kapak, 0, PEN.y - PEN.boy * .36 - acik * PEN.boy * .68, .16); kapak.visible = acik < .995;
      const bakilan = notlar.length && o.evre !== "sonuc" ? sinir(notlar.at(-1).x * .12, -.08, .08) : 0; S.can.guncelle(dt, { ruh: ruh(o), konusuyor: !!o.soz && (o.evre === "sonuc" || o.evre === "istek") && o.t < 1.1, bak: [bakilan, o.evre === "ver" || o.evre === "sor" ? -.05 : 0] });
      isikli.color.set(o.evre === "ver" && Math.sin(t * 22) > 0 ? "#ffe08a" : "#9be8a8"); kamera(); r.render(s, cam); return ol;
    },
  };
}
