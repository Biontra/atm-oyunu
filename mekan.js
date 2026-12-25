// Dükkânın içi. Adam kapıdan girer, sahibi tezgâhın arkasında ona döner, satılanlar etiketiyle tezgâhta durur.
// Ölçüler mekan-veri.js'te, odaların eşyası mekan-yerler*.js'te, ortak parçalar mekan-kit.js'te
import * as T from "three"; import * as P from "./parca.js"; import { insan, adimAt } from "./insan.js"; import { KONUSAN } from "./kisiler.js";
import { pisir } from "./pisir.js"; import { AR, yerVeri } from "./mekan-veri.js"; import { kitKur, ortakBoya, kaynat, ekle } from "./mekan-kit.js"; import { ODALAR as A } from "./mekan-yerler.js"; import { ODALAR as B } from "./mekan-yerler2.js"; import { ODALAR as C } from "./mekan-yerler3.js"; import { urunYap, etiketKur } from "./mekan-urun.js";
export const ODALAR = { ...A, ...B, ...C }, ORNEK = { bolge: "mahalle", yer: "bakkal", kim: "bakkal", satirlar: [{ tur: "kira", ad: "Bakkal kirası", fiyat: 6, yeter: true }, { tur: "yemek", ad: "Simit", fiyat: 5, yeter: true }, { tur: "yemek", ad: "Tost", fiyat: 11, yeter: false }] };
const PI = Math.PI, sinir = (x, a, b) => Math.max(a, Math.min(b, x)), yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt)), yumusak = x => { x = sinir(x, 0, 1); return x * x * (3 - 2 * x); }, aciya = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, sayi = x => Number.isFinite(x) ? x : 0;
const UST = 98, BOY = 1.07, HIZ = 1.75, YURU = [-1.05, 1.05, -.6, .02]; // UST: üstteki göstergenin payı. BOY: adamın ölçeği

export function mekanKur(r, M) {
  const O = ortakBoya(), kalici = new Set(Object.values(O)), s = new T.Scene(), cam = new T.PerspectiveCamera(50, .46, .1, 40), gok = new T.HemisphereLight("#fff", "#888", 1), gunes = new T.DirectionalLight("#fff", 2), lamba = [0, 1].map(() => new T.PointLight("#ffc98a", 0, 7, 1.6)), v = new T.Vector3(), q0 = new T.Vector3(), mx = new T.Matrix4(), isin = new T.Raycaster(), nk = new T.Vector2();
  s.background = new T.Color("#2b2320"); gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.bias = -.0012; gunes.shadow.normalBias = .06; gunes.shadow.radius = 3; Object.assign(gunes.shadow.camera, { left: -3.4, right: 3.4, top: 3.8, bottom: -3.2, near: .5, far: 16 }); gunes.shadow.autoUpdate = false; gunes.target.position.set(0, .8, -1.2); s.add(gok, gunes, gunes.target, ...lamba);
  const dumanM = new T.MeshBasicMaterial({ map: O.hale.map, transparent: true, opacity: .42, depthWrite: false }); let S = null, t = 0, gen = 0, yuk = 0, panel = 0, panelHedef = 0, kare = 0;
  const pay = x => x === true ? 300 : Number.isFinite(x) && x > 0 ? x : 0, dumanAt = m => { for (const x of [].concat(m)) kalici.add(x); }; dumanAt(dumanM);
  // ---- İnsanlar: eklemleri dışında her şey tek parça
  const eklem = (g, L) => { const d = new Set(L); for (const n of [...L, g]) kaynat(O, n, d); g.ayri = true; return g; };
  const kisi = kim => { const g = insan(M, KONUSAN[kim] ?? KONUSAN.kisi3); eklem(g, [...g.bacak, ...g.bacak.map(b => b.diz), g.govde, ...g.kol, ...g.kol.map(k => k.on), g.bas]); g.scale.setScalar(.9); return g; };
  // Veznenin arkasındaki: geride durur, bacakları tezgâhın ardında kalır. Eklemleri aynı, ağı seyrek
  const veznedar = (kim, kare = .019) => { const g = insan(M, KONUSAN[kim] ?? KONUSAN.kisi3), L = [g.govde, ...g.kol, ...g.kol.map(k => k.on), g.bas], d = new Set(L); g.bacak.forEach(b => b.visible = false); g.updateMatrixWorld(true); for (const n of L) { const y = pisir(n, new Set(L.filter(q => q !== n)), n === g.bas ? kare : .028); for (const c of [...n.children]) if (!d.has(c)) n.remove(c); n.add(y); } g.ayri = true; g.scale.setScalar(.9); return g; };
  const adamYap = giyili => { const a = P.adam(M), kapak = []; a.giydir(giyili && typeof giyili === "object" ? giyili : {}); a.bas.kirp(.123); a.bas.traverse(x => { if (x.rotation.x === .123) kapak.push(x); }); eklem(a, [...a.bacak, ...a.bacak.map(b => b.diz), ...a.kollar, ...a.kollar.map(k => k.on), a.bas, ...kapak]); a.kapak = kapak; a.scale.setScalar(BOY); return a; };
  const temizle = g => { if (!g) return; g.traverse(x => { if (!x.isMesh) return; x.geometry.dispose(); x.isInstancedMesh && x.dispose(); for (const m of [x.material].flat()) if (m.map && !m.map.userData.ortak && !kalici.has(m) && m !== S?.etiket.m) { m.map.dispose(); m.dispose(); } }); g.parent?.remove(g); };
  function birak() { if (!S) return; temizle(S.kok); S.K.bosalt(); S.etiket.bosalt(); S = null; }

  // ---- Ziyaretçi: kendi bankanda masanın önüne gelen. Karar verilince sevinir, başını sallar ya da boynunu büker ve çıkar; sıradaki o gidince girer
  const RUH = { ver: 1, az: .4, olmaz: -1 };
  // Karşıdaki yapay zekânın yüzü yok: tekerlekli ayağın üstünde bir ekran
  const arabaYap = K => { const g = K.G(K.yk(.46, .1, .4, "#3a4046", 0, .13, 0, .03), [-1, 1].flatMap(a => [-1, 1].map(b => K.sl(.055, .055, .05, "#1d2226", a * .17, .055, b * .14, 0, 0, PI / 2, 12))), K.sl(.035, .045, .72, "!#a9b2b0", 0, .52, 0), K.yk(.66, .5, .09, "#dfe6ee", 0, 1.08, 0, .04), K.afis(.56, .4, (c, w, h) => { c.fillStyle = "#12303a"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fe8e0"; for (const x of [.32, .68]) c.fillRect(w * x - w * .045, h * .3, w * .09, h * .24); c.fillRect(w * .34, h * .7, w * .32, h * .06); }, 0, 1.08, .047, 0, 0, 0, true)); K.kaynat(g); g.ayri = true; g.traverse(x => { if (x.isMesh && x.material.map) x.material.map.needsUpdate = true; }); /* yüzü, oda çizildikten sonra panoya eklendi */ return g; };
  const misafirBirak = m => { temizle(m.g); S.gidenler = S.gidenler.filter(q => q !== m); };
  function misafirAyar(ad) {
    const V = S.V; ad = V.misafir && typeof ad === "string" ? ad : null; if ((S.mis?.ad ?? null) === ad) return;
    const ilk = !S.mis && !S.gidenler.length; if (S.mis) { S.mis.g.visible ? S.gidenler.push(S.mis) : temizle(S.mis.g); S.mis = null; } if (!ad) return;
    const [kx] = V.kapi, g = ad === "kutu" ? arabaYap(S.K) : kisi(ad); g.visible = false; S.kok.add(g); S.mis = { ad, g, x: kx, z: AR - .45, aci: 0, hiz: 0, faz: 0, ruh: 0, sure: 0, yol: [[kx, AR + .5], [kx * .8, -1.15], V.misafir], bekle: ilk ? S.gelis ? .35 : 1.5 : 2.1 };
  }
  function misafirCiz(m, dt, gidiyor) {
    const { g } = m, V = S.V, [kx] = V.kapi; if (m.bekle > 0) { m.bekle -= dt; g.visible = m.bekle <= 0; g.position.set(m.x, 0, m.z); return; }
    if (gidiyor && !m.donus) { m.sure -= dt; if (m.sure <= 0) { m.donus = true; m.yol = [[kx * .8, -1.15], [kx, AR + .5], [kx, AR - .5]]; } } const h = gidiyor && !m.donus ? null : m.yol[0]; let yol = 0;
    if (h) { const dx = h[0] - m.x, dz = h[1] - m.z, d = Math.hypot(dx, dz); m.hiz = yaklas(m.hiz, HIZ * (m.ruh < 0 ? .75 : 1), 9, dt); yol = Math.min(d, m.hiz * dt); if (yol >= d - .01) { [m.x, m.z] = h; m.yol.shift(); if (gidiyor && !m.yol.length) return misafirBirak(m); } else { m.x += dx / d * yol; m.z += dz / d * yol; m.aci = aciya(m.aci, Math.atan2(dx, dz), 1 - Math.exp(-11 * dt)); } m.faz += yol * 5.2; }
    else { m.hiz = 0; m.aci = aciya(m.aci, .92, 1 - Math.exp(-7 * dt)); } // yarı dönük durur, yüzü görünsün
    const sevinc = m.ruh === 1 && gidiyor && !m.donus, uzgun = m.ruh < 0 ? 1 : 0, yuru = yol > 0; let y = 0; g.rotation.y = m.aci; g.position.set(m.x, 0, m.z);
    if (!g.bas) { g.rotation.x = uzgun * .12; g.position.y = sevinc ? Math.abs(Math.sin(t * 9)) * .06 : 0; return; }
    if (yuru) y = adimAt(g, m.faz, "yuru", true); else { g.bacak.forEach(b => { b.rotation.x = yaklas(b.rotation.x, 0, 14, dt); b.diz.rotation.x = yaklas(b.diz.rotation.x, .05, 14, dt); }); const anlat = !gidiyor && t % 5 < 1.6 ? 1 : 0; g.kol.forEach((q, i) => { const el = sevinc ? -2.7 : uzgun ? .05 : i && anlat ? -.95 + Math.sin(t * 6) * .16 : -.18; q.rotation.x = yaklas(q.rotation.x, el, sevinc ? 22 : 9, dt); q.on.rotation.x = yaklas(q.on.rotation.x, sevinc ? -.2 : i && anlat ? -.7 : -.35, 9, dt); q.rotation.z = (i ? 1 : -1) * (sevinc ? .3 : .13); }); y = sevinc ? Math.abs(Math.sin(t * 9)) * .13 : 0; }
    g.position.y = y + Math.sin(t * 2 + 1) * .003; const n = uzgun * .5 + (m.ruh === .4 && gidiyor && !m.donus ? Math.max(0, Math.sin(t * 10)) * .25 : 0); g.bas.rotation.x = yaklas(g.bas.rotation.x, n + .02, 10, dt); g.bas.rotation.y = yaklas(g.bas.rotation.y, yuru ? 0 : -.18, 6, dt); g.govde.rotation.x = yaklas(g.govde.rotation.x, uzgun * .16 + .03, 8, dt);
  }

  // ---- Satırlar: modeller ve etiketleri. Berber satırının modeli koltuğun kendisidir
  const kimlik = L => L.map(x => [x.tur, x.ad, x.kod].join()).join("|");
  function urunleriKur(L) {
    for (const u of S.urun) if (u.g) temizle(u.g); if (S.etiketler) temizle(S.etiketler); S.urunAd = kimlik(L); const { V, K } = S, et = new T.Group(), sik = L.filter(x => x.tur !== "berber" && x.tur !== "oyun").length > 1 ? Math.min(1, ...V.urun.slice(1).map((u, i) => Math.abs(u[0] - V.urun[i][0]) / .5).filter(a => a > .5)) : 1, buyut = V.vitrin ? 1.3 : 1; let n = 0;
    S.urun = L.slice(0, 8).map((x, i) => {
      const koltuk = x.tur === "berber" && V.koltuk, oyun = x.tur === "oyun", y = koltuk ? [V.koltuk[0], .62, V.koltuk[1] + .42] : V.vitrin && V.urun[x.yuva] ? V.urun[x.yuva] : V.urun[n++ % Math.max(1, V.urun.length)] ?? [V.adam[0] - .55 * i - .5, 1.06, -1]; const fazla = !koltuk && V.urun.length && n > V.urun.length ? Math.floor((n - 1) / V.urun.length) * .3 : 0, p = [y[0], y[1] + fazla, y[2]];
      let g = null; if (!koltuk && !oyun) { g = urunYap(K, M, x, y[3]); K.golgesiz(g); kaynat(O, g); g.ayri = true; g.position.set(...p); S.kok.add(g); }
      const e = S.etiket.yer(i); e.position.set(p[0], p[1] + (koltuk ? -.12 : oyun ? 1.62 : V.dis ? -.12 : -.15) + (p[1] > V.urun[0]?.[1] + .2 ? .06 : 0), p[2] + (koltuk ? .2 : oyun ? .52 : V.etiketZ ?? .19)); e.rotation.x = -.08; e.scale.setScalar(sik * buyut); et.add(e); return { g, p, kod: x.kod, one: 0, don: 0, al: 0, zip: 0, ver: 0, hit: koltuk ? [p[0], .8, V.koltuk[1], .42, .75] : oyun ? [p[0], 1.0, p[2], .5, 1.0] : y[3] ? [p[0], p[1] + y[3] * .3, p[2], y[3] * .55, y[3] * .72] : [p[0], p[1] + .08, p[2], .25, .3] };
    }); S.etiketler = et; S.kok.add(et); etiketle(L);
  }
  const etiketle = L => S.etiket.ciz(L.slice(0, 8).map(x => ({ yazi: String(x.etiket ?? `${sayi(+x.fiyat).toLocaleString("tr-TR", { maximumFractionDigits: 0 })} Lopa`), acik: x.yeter !== false, vurgu: x.vurgu ?? x.tur === "gorev" }))), satirlari = veri => (Array.isArray(veri?.satirlar) ? veri.satirlar : []).filter(x => x && typeof x === "object");

  function kur(veri, giyili) {
    birak(); const V = yerVeri(veri?.bolge, veri?.yer), K = Object.assign(kitKur(M, O, V, V.bolge), { tabela: typeof veri?.tabela === "string" ? veri.tabela.toLocaleUpperCase("tr") : undefined, boyut: Number(veri?.boyut) || 0 }), kok = new T.Group(); S = { V, K, kok, etiket: etiketKur(), urun: [], giyili: JSON.stringify(giyili ?? {}), konus: 0, sec: null, isikli: null, sevinc: 0, otur: 0, oturHedef: 0, kapi: 0, gelis: false, yakin: 0, giris: 0, damga: 0, mis: null, gidenler: [] }; s.add(kok);
    const oda = ekle(new T.Group(), (ODALAR[V.kod] ?? ODALAR.mahalle_bakkal)(K, V)); ekle(oda, K.acikta()); kok.add(kaynat(O, oda)); kok.traverse(x => { if (x.isMesh) { x.matrixAutoUpdate = true; if (x.material.isMeshStandardMaterial) x.receiveShadow = true; } });
    const I = V.isik; gok.color.set(I.gok); gok.groundColor.set(I.yer); gok.intensity = I.guc; gunes.color.set(I.gunes[0]); gunes.intensity = I.gunes[1]; gunes.position.set(...I.gunes.slice(2)); lamba.forEach((l, i) => { const L = I.lamba?.[i]; l.intensity = 0; if (L) { l.position.set(L[0], L[1], L[2] + .3); l.color.set(L[3]); l.intensity = L[4]; } }); s.background.set(V.dis ? "#8d7fb0" : "#2b2320");
    if (V.sahip) { { const kim = typeof veri?.kim === "string" ? veri.kim : V.yer; S.sahip = V.misafir ? veznedar(kim) : kisi(kim); } S.sahip.position.set(V.sahip[0], V.sahipY ?? 0, V.sahip[1]); kok.add(S.sahip); }
    if (V.misafir && K.boyut >= 2) { const v2 = veznedar("zeliha", .028); v2.position.set(-.71, V.sahipY ?? 0, V.sahip[1]); v2.rotation.y = .15; kok.add(v2); } // ikinci vezne açıldı
    const kx = V.kapi[0], kz = V.dis ? -.75 : AR - .45; S.adam = adamYap(giyili); kok.add(S.adam); S.a = { x: kx * (V.dis ? 1.15 : 1), z: kz, aci: V.dis ? -Math.sign(kx) * PI / 2 : 0, yol: V.yol ? [...V.yol, V.adam] : V.dis ? [V.adam] : [[kx, AR + .55], [kx * .86, -.62], V.adam], faz: 0, hiz: 0 };
    if (K.dumanlar.length) { const n = K.dumanlar.length * 4; S.duman = new T.InstancedMesh(new T.PlaneGeometry(1, 1), dumanM, n); S.duman.frustumCulled = false; S.duman.renderOrder = 3; kok.add(S.duman); }
    if (V.vitrin) { S.isikli = new T.Group(); S.isikli.add(K.hale(0, .3, -.28, .55, "#ffe08a", .42), K.hale(0, .005, .02, .42, "#ffd45a", .8, -PI / 2)); S.isikli.ayri = true; S.isikli.visible = false; kok.add(S.isikli); } // seçilen ürünün arkasındaki parıltı ve altındaki ışık
    urunleriKur(satirlari(veri)); misafirAyar(veri?.misafir);
  }

  // ---- Kamera: oda başlıkla sayfa arasındaki boşluğa sığar. Berber koltuğunda yaklaşır
  function kadraj() {
    if (S.V.odak) { // masa: iki kişiye yaklaşır, sayfa ya da konuşma açıkken kalan yere sığar
      const { V } = S, [ox, oy, en, boy] = V.odak, alt = Math.max(UST + 130, yuk - (panel > 1 ? panel + 4 : 30)), h = alt - UST, u = yumusak(S.giris), sal = Math.sin(t * .35) * .035, uzak = 4.5, f = Math.min(gen / (V.en * .92 + (en - V.en * .92) * u), h / (boy + .7 * (1 - u))) * uzak, x = ox * u;
      cam.fov = 2 * Math.atan(yuk / 2 / f) * 180 / PI; cam.aspect = gen / yuk; cam.position.set(x + sal, 1.62, V.adam[1] + .66 + uzak); cam.lookAt(x + sal * .3, oy, V.adam[1] + .66); cam.setViewOffset(gen, yuk, 0, Math.round(yuk / 2 - UST - h / 2), gen, yuk); cam.updateMatrixWorld(); return;
    }
    const { V, a } = S, tepe = V.vitrin ? 64 : UST, alt = Math.max(tepe + 130, yuk - (panel > 1 ? panel + 4 : 30)), h = alt - tepe, orta = tepe + h / 2, u = yumusak(S.yakin), D = V.en * (V.uzak ?? 1.2), bak = V.bak ?? (V.dis ? 1.06 : 1.16), goz = V.goz ?? (V.dis ? 2.4 : V.bak ? 2.02 : 2.1), k = V.koltuk ?? [a.x, a.z];
    const f = 1.04 * Math.min(gen * (1 + (V.dis ? .13 : .07) * (1 - u) * (panel > 250 ? 0 : 1)), h * 1.02);
    // yaklaşma yalnız yer varken: sayfa açıkken oda eskisi gibi sığar
    cam.fov = 2 * Math.atan(yuk / 2 / f) * 180 / PI; cam.aspect = gen / yuk;
    const sal = Math.sin(t * .35) * .035 + a.x * .045; cam.position.set(sal + (k[0] * .85 - sal) * u, goz + (1.72 - goz) * u, AR + D + (k[1] + 2.35 - AR - D) * u); cam.lookAt(sal * .3 + (k[0] - sal * .3) * u, bak + (1.28 - bak) * u, AR + 1.1 + (k[1] - AR - 1.1) * u);
    const cy = Math.round(yuk / 2 - orta); let kayma = cy; cam.setViewOffset(gen, yuk, 0, cy, gen, yuk); cam.updateMatrixWorld();
    // Kapalı yerde tavan payı az: arka duvarın üstü yukarıda dursun, görüntü kaydırılır
    if (!V.dis) { const kay = sinir(ekran(0, V.boy, AR)[1] - tepe - h * .08, 0, h * .16) * (1 - u); if (kay > .5) { kayma = cy + Math.round(kay); cam.setViewOffset(gen, yuk, 0, kayma, gen, yuk); cam.updateMatrixWorld(); } }
    // Sayfa ya da konuşma açıkken boş zemin kırpılır: adam, sahip, ürünler ve kapı sığdığı kadar yaklaşılır
    const y = V.dis || panel < 60 ? 0 : yumusak(S.giris) * (1 - u) * Math.min(1, panel / 200); if (y < .01) return; const K0 = [1e9, 1e9, -1e9, -1e9], diz = .02 + (V.vitrin ? sinir((330 - h) / 50, 0, 1) * .55 : 0), /* vitrin: yer daralınca adam dizden kesilir, ürünler küçülmez */ kat = (X, Y, Z, px = 0, py = 0) => { const [i, j] = ekran(X, Y, Z); K0[0] = Math.min(K0[0], i - px); K0[1] = Math.min(K0[1], j - py); K0[2] = Math.max(K0[2], i + px); K0[3] = Math.max(K0[3], j + py); };
    for (const [X, Z] of [V.adam, [sinir(a.x, V.adam[0] - .7, V.adam[0] + .7), V.adam[1]]]) { kat(X - .36, 1.85, Z); kat(X + .36, diz, Z); } if (V.sahip) { kat(V.sahip[0] - .34, (V.sahipY ?? 0) + 1.72, V.sahip[1]); kat(V.sahip[0] + .34, 1.2, V.sahip[1]); } for (const q of S.urun) { kat(q.p[0], q.p[1] + .32, q.p[2], 30); kat(q.p[0], q.p[1] - .2, q.p[2], 30, 6); } kat(V.kapi[0], 1.0, AR, 12);
    const gx = gen - 20, gy = h - 14, q = 1 + (sinir(Math.min(gx / (K0[2] - K0[0]), gy / (K0[3] - K0[1])), 1, V.vitrin ? 2.4 : 1.5) - 1) * y, w2 = gen / q, h2 = yuk / q, ox = (K0[0] + K0[2]) / 2, oy = Math.max((K0[1] + K0[3]) / 2, K0[3] + 6 / q - h / 2 / q); if (q < 1.005) return;
    const x0 = (ox - w2 / 2) * y, y0 = kayma + (oy - orta / q) * y + (1 - y) * 0; cam.setViewOffset(gen, yuk, x0, y0, w2, h2); cam.updateMatrixWorld();
  }
  const ekran = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * gen, (1 - v.y) / 2 * yuk]; };
  // Dokunma alanı: ortası, yarı eni, yarı boyu. Parmak için en az 44 piksel
  const alan = ([x, y, z, w, h]) => { const [X, Y] = ekran(x, y, z), [X2] = ekran(x + w, y, z), [, Y2] = ekran(x, y + h, z); return [X, Y, Math.max(22, Math.abs(X2 - X)), Math.max(22, Math.abs(Y2 - Y))]; }, icinde = (k, x, y) => { const [X, Y, w, h] = alan(k); return Math.abs(x - X) <= w && Math.abs(y - Y) <= h ? Math.hypot((x - X) / w, (y - Y) / h) + .001 : 0; };
  const kapiAlan = () => { const V = S.V; return V.dis ? [V.kapi[0] * .9, .95, -1.05, .5, .6] : [V.kapi[0], (V.kapiBoy ?? 2.28) / 2, AR, .52, (V.kapiBoy ?? 2.28) / 2]; };

  const kapiYolu = () => { const [k] = S.V.kapi; if (S.V.odak) return [...S.V.yol].reverse().concat([[k, AR + .3]]); return [[k * .86, -.62], S.V.dis ? [k * 1.2, -.62] : [k, AR + .3]]; };
  function adamCiz(dt) {
    const a = S.a, m = S.adam, V = S.V, hedef = a.yol[0], otur = S.oturHedef; let yol = 0;
    if (hedef && !S.otur) { const dx = hedef[0] - a.x, dz = hedef[1] - a.z, d = Math.hypot(dx, dz); a.hiz = yaklas(a.hiz, HIZ, 9, dt); yol = Math.min(d, a.hiz * dt); if (d < .02 || yol >= d) { a.x = hedef[0]; a.z = hedef[1]; a.yol.shift(); if (!a.yol.length && !S.gelis) { S.gelis = true; S.konus = Math.max(S.konus, 1.3); S.olay.push({ tur: "geldi" }); } } else { a.x += dx / d * yol; a.z += dz / d * yol; } if (d > .02) a.aci = aciya(a.aci, Math.atan2(dx, dz), 1 - Math.exp(-11 * dt)); a.faz += yol * 5.2; }
    else { a.hiz = 0; const B = V.misafir ?? V.sahip, h = B ? Math.atan2(B[0] - a.x, B[1] - a.z) : 0, don = V.misafir ? -.42 : V.sahip ? Math.sign(h) * Math.min(Math.abs(h), 1.55) : V.don ?? .25; S.sevinc = Math.max(0, S.sevinc - dt); a.aci = aciya(a.aci, otur ? .28 : S.sevinc > 0 ? .5 : don, 1 - Math.exp(-7 * dt)); }
    if (otur && a.yol.length === 0 || S.otur > 0) S.otur = sinir(S.otur + (otur ? dt : -dt) * 2.6, 0, 1); S.yakin = yaklas(S.yakin, otur ? 1 : 0, 4.5, dt); const u = yumusak(S.otur), yuru = yol > 0, ad = yuru ? adimAt({ bacak: m.bacak, kol: m.kollar }, a.faz, "yuru", true) : 0, k = V.koltuk ?? [a.x, a.z];
    if (!yuru) { m.bacak.forEach((b, i) => { b.rotation.x = yaklas(b.rotation.x, -1.42 * u, 14, dt); b.diz.rotation.x = yaklas(b.diz.rotation.x, .05 + 1.2 * u, 14, dt); }); m.kollar.forEach((q, i) => { const vur = S.sevinc > 0 && S.sevinc < 1.5 ? -2.8 : V.misafir && i ? S.damga > .22 ? -1.75 : S.damga > 0 ? -.62 : null : null; q.rotation.x = yaklas(q.rotation.x, vur ?? (V.misafir ? -.72 : -.12) - .55 * u + Math.sin(t * 2 + i) * .02, vur ? 26 : 9, dt); q.on.rotation.x = yaklas(q.on.rotation.x, (V.misafir ? -.5 : -.25) - .4 * u, 9, dt); }); }
    m.kollar.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (.14 + .1 * u); }); m.position.set(a.x + (k[0] - a.x) * u, ad + (S.sevinc > .15 && S.sevinc < 1.3 && !yuru ? Math.abs(Math.sin(S.sevinc * 9)) * .08 : 0) + .24 * u + Math.sin(u * PI) * .2 + Math.sin(t * 2.1) * .004, a.z + (k[1] + .08 - a.z) * u); m.rotation.y = a.aci; m.scale.y = BOY * (1 + Math.sin(t * 2.1) * .006);
    const B = S.mis?.g.visible ? [S.mis.x, S.mis.z] : V.misafir ? [ -.4, .8] : V.sahip, bakis = B && !yuru && !otur ? Math.atan2(B[0] - a.x, B[1] - a.z) - a.aci : 0; m.bas.rotation.y = yaklas(m.bas.rotation.y, sinir(Math.atan2(Math.sin(bakis), Math.cos(bakis)), -.6, .6) + (otur ? Math.sin(t * .8) * .12 : 0), 7, dt); const goz = t % 3.4 < .12 ? .86 : -.5; for (const q of m.kapak) q.rotation.x = goz;
    const yakin = !V.dis && Math.abs(a.x - V.kapi[0]) < .6 && a.z < AR + 1.05 || [S.mis, ...S.gidenler].some(m => m && m.bekle <= .25 && m.z < AR + 1.05 && Math.abs(m.x - V.kapi[0]) < .6); S.giris = yaklas(S.giris, S.gelis || a.yol.length < 3 ? 1 : 0, 2.4, dt); S.damga = Math.max(0, S.damga - dt); if (S.V.odak) S.adam.bacak.forEach(b => b.visible = a.yol.length > 0); S.kapi = yaklas(S.kapi, yakin ? 1 : 0, yakin ? 9 : 3.2, dt); S.K.kapi(S.kapi);
  }
  function sahipCiz(dt) {
    const g = S.sahip; if (!g) return; S.konus = Math.max(0, S.konus - dt); const k = S.konus > 0 && !S.V.misafir ? 1 : 0, a = S.a, h = S.V.misafir ? Math.sin(t * .37) * .5 - .12 : Math.atan2(a.x - g.position.x, a.z - g.position.z); /* kendi bankanda veznedar müşteriye bakar */ g.rotation.y = aciya(g.rotation.y, h * .55, 1 - Math.exp(-4 * dt)); const bas = sinir(h - g.rotation.y, -.7, .7); g.bas.rotation.y = yaklas(g.bas.rotation.y, bas, 6, dt); g.bas.rotation.x = yaklas(g.bas.rotation.x, .06 + k * Math.sin(t * 7) * .07, 10, dt); g.bas.rotation.z = Math.sin(t * .8) * .03;
    const n = Math.sin(t * 1.9); g.govde.scale.set(1 + n * .008, 1 + n * .006, 1 + n * .012); g.govde.rotation.x = .05 + k * .03; g.govde.rotation.z = Math.sin(t * .6) * .015; const v0 = S.ver > 0 ? 1 : 0; S.ver = Math.max(0, (S.ver ?? 0) - dt);
    g.kol.forEach((q, i) => { const e = i ? 1 : -1, salla = k * (i ? Math.max(0, Math.sin(t * 5.2)) : Math.max(0, Math.sin(t * 4.1 + 2))); q.rotation.x = yaklas(q.rotation.x, v0 && i === 0 ? -1.35 : -.32 - salla * .75, 10, dt); q.on.rotation.x = yaklas(q.on.rotation.x, v0 && i === 0 ? -.2 : -.75 - salla * .85, 10, dt); q.rotation.z = e * (.13 + salla * .22); });
  }
  function urunCiz(dt) {
    const { V } = S, secili = V.vitrin && S.urun.find(u => u.kod !== undefined && u.kod === S.sec); if (S.isikli) { const q = secili && !secili.al ? secili : null; S.isikli.visible = !!q; if (q) { S.isikli.position.set(...q.p); S.isikli.scale.setScalar((q.p[1] > 1.5 ? .62 : 1) * (.55 + .45 * q.one) * (1 + Math.sin(t * 3.2) * .05)); } }
    S.urun.forEach((u, i) => { if (!u.g) return; u.zip = Math.max(0, u.zip - dt * 2.4); const [x, y, z] = u.p, a = S.a; let k = 1, px = x, py = y + Math.max(0, Math.sin(t * 1.6 + i * 1.1)) * .012 + Math.abs(Math.sin(u.zip * PI * 2)) * u.zip * .16, pz = z;
      if (V.vitrin) { const s1 = S.sec !== null && S.sec === u.kod ? 1 : 0, elde = u.al > 0; u.one = yaklas(u.one, s1, 8, dt); u.don = yaklas(u.don, s1 || elde ? Math.sin(t * 1.9) * .5 : 0, 6, dt); py += .11 * u.one; k = 1 + .1 * u.one - (S.sec !== null && !s1 && secili ? .1 * (1 - u.one) : 0);
        if (elde) { u.al = S.sevinc > 0 ? Math.min(1, u.al + dt * 1.8) : Math.max(0, u.al - dt * 1.8); /* altınla alınan sevinç bitince rafına döner */ const e = yumusak(u.al), el = 1.76 + S.adam.position.y; px += (a.x + .06 - x) * e; pz += (a.z + .12 - z) * e; py += (el - py) * e + Math.sin(e * PI) * .12; k *= 1 - e * .36; /* iki eliyle başının üstüne kaldırır */ } }
      if (u.ver > 0) { u.ver = Math.max(0, u.ver - dt * 1.35); const w = 1 - u.ver; if (w < .62) { const e = yumusak(w / .62); px += (a.x - x) * e; pz += (a.z - z) * e; py += (1.05 - y) * e + Math.sin(e * PI) * .35; k = 1 - e * .75; } else k = Math.max(.001, yumusak((w - .7) / .3)); }
      u.g.position.set(px, py, pz); u.g.scale.setScalar(k); u.g.rotation.y = Math.sin(t * .9 + i * 1.3) * .22 * (1 - u.one) + u.don + u.zip * 1.2; });
    if (S.duman) { const L = S.K.dumanlar; for (let i = 0; i < L.length; i++) for (let j = 0; j < 4; j++) { const [x, y, z, k] = L[i], u = (t * .32 + j / 4 + i * .37) % 1, b = Math.sin(u * PI) * (.12 + u * .26) * k + .001; S.duman.setMatrixAt(i * 4 + j, mx.makeScale(b, b, b).setPosition(x + Math.sin(u * 5 + i + j * 2) * .05 * k, y + u * .55 * k, z)); } S.duman.instanceMatrix.needsUpdate = true; }
  }
  const olcu = (w, h) => { if (w > 0 && h > 0) { gen = w; yuk = h; } };
  return {
    basla(veri, seviye, giyili) { panelHedef = panel = pay(veri?.panel); kur(veri, giyili); S.olay = []; return S; },
    panel(x) { panelHedef = pay(x); },
    // Alışverişten sonra: etiketler ve kıyafet yenilenir, oda olduğu gibi kalır
    tazele(veri, giyili) { if (!S) return; misafirAyar(veri?.misafir); const L = satirlari(veri); if (kimlik(L) === S.urunAd) etiketle(L); else urunleriKur(L); const g = JSON.stringify(giyili ?? {}); if (giyili && g !== S.giyili) { S.giyili = g; const e = S.adam; S.adam = adamYap(giyili); S.kok.add(S.adam); for (const k of ["position", "rotation"]) S.adam[k].copy(e[k]); S.adam.bacak.forEach((b, i) => { b.rotation.x = e.bacak[i].rotation.x; b.diz.rotation.x = e.bacak[i].diz.rotation.x; }); temizle(e); } },
    // Kredi kararı: patron damgayı vurur, karşısındaki tepki verir. tazele ile yer değiştirir
    tepki(c) { if (!S?.V.misafir || !Object.hasOwn(RUH, c)) return; S.damga = .5; if (S.mis) { S.mis.ruh = RUH[c]; S.mis.sure = 1.25; } },
    soyle(sn = 1.6) { if (S) S.konus = Math.max(S.konus, sayi(sn)); },
    ver(i) { if (!S) return; S.ver = .5; const u = S.urun[i]; if (u?.g) u.ver = 1; },
    // Dükkân: sec(kod) ürünü öne çıkarır, al(i) onu adamın eline uçurur ve sevindirir, model(satır) resmi çekilecek ürünü verir
    sec(kod) { if (S) S.sec = kod ?? null; }, al(i) { if (!S) return; S.ver = .5; S.sevinc = 1.75; const u = S.urun[i]; if (u?.g) { u.zip = 0; u.al = .001; } }, model: x => S && urunYap(S.K, M, x),
    cikis() { if (S) { S.gelis = true; S.a.yol = kapiYolu(); } },
    otur(x) { if (S?.V.koltuk && !!x !== !!S.oturHedef) { S.oturHedef = x ? 1 : 0; if (x) { S.gelis = true; S.a.yol = [[S.V.koltuk[0] - Math.sign(S.V.koltuk[0]) * .12, S.V.koltuk[1] + .62]]; } else S.a.yol = [S.V.adam]; } },
    isaret(tip, x, y) {
      if (!S || tip !== "in" || !gen || !Number.isFinite(x + y)) return []; kadraj(); let en = 9, no = -1; S.urun.forEach((u, i) => { const d = icinde(u.hit, x, y); if (d && d < en) { en = d; no = i; } }); if (no >= 0) { S.urun[no].zip = 1; return [{ tur: "satir", i: no }]; } if (S.oturHedef) return [];
      const g = S.sahip?.position; if (g && icinde([g.x, 1.25 + g.y, g.z, .34, .62], x, y)) { S.konus = 2; return [{ tur: "konus" }]; } if (S.V.odak && !icinde(kapiAlan(), x, y)) { for (const o of S.K.oyuncak) if (icinde([o.k[0], o.k[1], o.k[2] + o.k[5] / 2, o.k[3] / 2, o.k[4] / 2], x, y)) { o.f?.(); return [{ tur: "ses", ad: o.ses }]; } return []; } const kapida = () => { S.a.yol = kapiYolu(); return [{ tur: "cik" }]; }; if (S.V.dis && icinde(kapiAlan(), x, y)) return kapida(); for (const o of S.K.oyuncak) if (icinde([o.k[0], o.k[1], o.k[2] + o.k[5] / 2, o.k[3] / 2, o.k[4] / 2], x, y)) { o.f?.(); return [{ tur: "ses", ad: o.ses }]; }
      if (icinde(kapiAlan(), x, y)) return kapida(); isin.setFromCamera(nk.set(x / gen * 2 - 1, 1 - y / yuk * 2), cam); const { origin: o, direction: d } = isin.ray, k = -o.y / d.y; if (!(d.y < 0) || y > yuk - panel) return []; const X = o.x + d.x * k, Z = o.z + d.z * k, [x0, x1, z0, z1] = S.V.yuru ?? YURU; if (Z < AR - .2) return []; const ilk = !S.gelis; S.gelis = true; S.a.yol = [[sinir(X, x0, x1), sinir(Z, z0, z1)]]; return ilk ? [{ tur: "geldi" }] : [];
    },
    guncelle(dt, w, h, donuk) { if (!S) return []; olcu(w, h); if (!gen) return []; dt = sinir(sayi(dt), 0, .1); t += dt; panel = Math.abs(panelHedef - panel) < .6 ? panelHedef : yaklas(panel, panelHedef, 8, dt); adamCiz(dt); sahipCiz(dt); if (S.mis) misafirCiz(S.mis, dt, false); for (const m of [...S.gidenler]) misafirCiz(m, dt, true); urunCiz(dt); S.etiketler.visible = !S.oturHedef; for (const f of S.K.canli) f(dt, t); kadraj(); gunes.shadow.needsUpdate = kare++ % 2 === 0; r.render(s, cam); const ol = S.olay; S.olay = []; return donuk ? [] : ol; },
    durum: () => S ? { puan: 0, hedef: null, kalan: null, yer: S.V.yer, bolge: S.V.bolge, kod: S.V.kod, adam: [S.a.x, S.a.z], yuruyor: S.a.yol.length > 0, otur: S.otur, konus: S.konus > 0, urun: S.urun.length, misafir: S.mis?.ad ?? null } : { puan: 0, hedef: null, kalan: null },
    birak, ekran, alanlar: () => S && { urun: S.urun.map(u => alan(u.hit)), kapi: alan(kapiAlan()), sahip: S.sahip && alan([S.sahip.position.x, 1.25 + S.sahip.position.y, S.sahip.position.z, .34, .62]), adam: alan([S.a.x, 1.9, S.a.z, .4, .4]) }, get sahne() { return s; }, get kamera() { return cam; }, get S() { return S; },
  };
}
