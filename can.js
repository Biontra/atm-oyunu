// Canlılık motoru: camdaki müşteri göz kırpar, bakar, nefes alır, konuşur, sıkılır. Biçim yuz.js'te, burada yalnız hareket.
// Kullanım: const can = canKur(musteriGrubu, tohum); her karede el = can.guncelle(dt, { ruh, konusuyor, bak: [x, y] }).
// Dönen { el, elFaz } gişedeki ele gider: hand.kivir(kivrim, elFaz, el). Aynı nesne döner, karede yeni nesne üretilmez.
// Ten rengini (öfke kızarması) değiştirmez: o sahnenin ruh sayısından gelir (g.ruh / g.kizar).
const PI = Math.PI, sinir = (x, a, b) => Math.max(a, Math.min(b, x)), yakin = (hiz, dt) => 1 - Math.exp(-hiz * dt);
// Bir ruhun yüzü. ust: üst kapak iner (+), alt: alt kapak kalkar, kasY: kaş yüksekliği, kasE: kaş eğimi (+ çatık, - üzgün), fark: tek kaş, egX/egY/egZ: başın eğimi,
// gulus/uzgun/ac/o/dis: ağız morfları, yanak: elmacık kalkışı, kirp: kırpma aralığı (sn), gez: bakışın gezme sıklığı, uzak: ne kadar uzağa kaçar, nefes: hız ve derinlik, el: parmak tıkırtısı
const DUZ = { ust: 0, alt: 0, kasY: 0, kasE: 0, fark: 0, egX: 0, egY: 0, egZ: 0, gulus: 0, uzgun: 0, ac: 0, o: 0, dis: 0, yanak: 0, kirp: 3.6, gez: .5, uzak: .5, nefes: 1, derin: 1, el: .12, tempo: 1, bakY: 0 };
export const RUH = {
  sakin: DUZ,
  mutlu: { ...DUZ, ust: -.03, alt: .15, kasY: .045, kasE: -.06, gulus: .85, ac: .12, yanak: .95, egX: -.05, egZ: .05, kirp: 3, gez: .4, uzak: .3, nefes: 1.15, el: .06 },
  sabirsiz: { ...DUZ, ust: .12, alt: .05, kasY: -.012, kasE: .13, fark: .075, uzgun: .5, yanak: 0, egX: .02, egY: .07, egZ: -.07, kirp: 2.2, gez: 1.5, uzak: 1.5, nefes: 1.35, derin: 1.5, el: 1, tempo: 1.9 },
  kizgin: { ...DUZ, ust: .17, alt: .15, kasY: -.06, kasE: .4, uzgun: .75, dis: .5, egX: .1, kirp: 5, gez: .25, uzak: .15, nefes: 1.9, derin: 1.9, el: .55, tempo: 2.6 },
  uykulu: { ...DUZ, ust: .62, alt: .04, kasY: .035, kasE: -.09, uzgun: .12, egX: .13, egZ: .09, kirp: 1.9, gez: .15, uzak: .3, nefes: .55, derin: 1.9, el: 0, tempo: .5, bakY: -.02 },
  saskin: { ...DUZ, ust: -.24, alt: -.09, kasY: .125, kasE: -.1, ac: .25, o: .9, egX: -.09, kirp: 5.5, gez: .2, uzak: .15, nefes: 1.5, derin: .7, el: 0 },
  uzgun: { ...DUZ, ust: .17, alt: .07, kasY: .03, kasE: -.36, uzgun: 1, egX: .15, egZ: .08, kirp: 2.8, gez: .3, uzak: .7, nefes: .75, derin: 1.6, el: .05, tempo: .7, bakY: -.045 },
};
const ALAN = Object.keys(DUZ), YUZ_HIZ = 7; // duruşlar arası geçiş hızı (1/sn): yaklaşık üçte bir saniye

export function canKur(m, tohum = 1) {
  const bas = m.bas, U = m.uclar ?? bas?.uclar, govde = m.govde, ag = U?.agiz ?? [], yz = U?.yuz ?? [], basY = bas?.position.y ?? 0;
  let r = Math.abs(Math.floor(tohum * 7919) + 101) % 2147483646 + 1; const z = () => (r = r * 48271 % 2147483647) / 2147483647, ara = (a, b) => a + (b - a) * z();
  const huy = { kirp: ara(.8, 1.3), oyna: ara(.8, 1.25), yon: z() < .5 ? -1 : 1 }, S = { ...DUZ }, sonuc = { el: 0, elFaz: ara(0, 6) };
  let t = ara(0, 20), nf = ara(0, 6), kirpBek = ara(.4, 3), kirpT = -1, kirpCift = false, kirpGuc = 1, bakBek = ara(.3, 1.5), bx = 0, by = 0, kx = 0, ky = 0, gx = 0, gy = 0;
  let heceBek = 0, sus = 0, hA = 0, hO = 0, hG = 0, kA = 0, kO = 0, kG = 0, vurgu = 0, konus = 0, esne = -1, esneBek = ara(3, 7), ilk = true;
  // baş yay gibi döner: hızlı kalkar, hafif taşıp oturur
  const yay = [0, 0, 0], hiz = [0, 0, 0], hedef = [0, 0, 0];
  const kirpEgri = q => q < .07 ? q / .07 : q < .1 ? 1 : Math.max(0, 1 - (q - .1) / .15); // hızlı iner, yavaş açılır
  function guncelle(dt, hal) {
    dt = sinir(dt, 0, .1); t += dt; const R = RUH[hal?.ruh] ?? DUZ, k = ilk ? 1 : yakin(YUZ_HIZ, dt); ilk = false; for (let i = 0; i < ALAN.length; i++) { const a = ALAN[i]; S[a] += (R[a] - S[a]) * k; }
    // Bakış: sıçrar ve durur (gerçek göz kaymaz, atlar). Sabırsızken uzağa kaçar, sonra geri döner
    if ((bakBek -= dt) <= 0) { const kac = z() < .22 * S.uzak + .08; kx = (z() - .5) * (kac ? .1 * S.uzak + .03 : .018); ky = (z() - .5) * (kac ? .05 * S.uzak + .02 : .014) + (kac && S.el > .6 ? .03 : 0); if (Math.abs(kx) > .035 && z() < .6) kirpBek = 0; bakBek = (kac ? ara(.35, .9) : ara(.7, 2.6)) / Math.max(.2, .5 + S.gez); }
    bx = (hal?.bak?.[0] ?? 0) + kx; by = (hal?.bak?.[1] ?? 0) + ky + S.bakY; const kb = yakin(24, dt); gx += (bx - gx) * kb; gy += (by - gy) * kb;
    // Konuşma: heceler, aralarda kısa susuşlar, vurguda baş ve kaş
    konus += ((hal?.konusuyor ? 1 : 0) - konus) * yakin(9, dt);
    if (hal?.konusuyor) { if ((heceBek -= dt) <= 0) { if (sus-- <= 0) { sus = 3 + Math.floor(z() * 8); hA = hO = hG = 0; heceBek = ara(.16, .42); } else { const s = z(); hA = s < .5 ? ara(.45, 1) : ara(.12, .4); hO = s > .72 ? ara(.4, .9) : 0; hG = s > .5 && s < .72 ? ara(.25, .6) : 0; heceBek = ara(.075, .15); if (z() < .16) vurgu = 1; } } } else hA = hO = hG = 0;
    const kh = yakin(22, dt); kA += (hA - kA) * kh; kO += (hO - kO) * kh; kG += (hG - kG) * kh; vurgu *= 1 - yakin(5, dt);
    // Uykulu esner
    if (hal?.ruh === "uykulu" && !hal.konusuyor) { if (esne < 0 && (esneBek -= dt) <= 0) esne = 0; } if (esne >= 0 && (esne += dt) > 2.2) { esne = -1; esneBek = ara(5, 10); } const es = esne < 0 ? 0 : Math.sin(PI * sinir(esne / 2.2, 0, 1)) ** 1.4;
    // Kırpma
    if (kirpT < 0 && (kirpBek -= dt) <= 0) { kirpT = 0; kirpGuc = z() < .12 ? .75 : 1; kirpCift = z() < .16; } let kr = 0; if (kirpT >= 0) { kirpT += dt / (S.ust > .4 ? 1.9 : 1); kr = kirpEgri(kirpT) * kirpGuc; if (kirpT > .25) { kirpT = -1; kirpBek = kirpCift ? .06 : S.kirp * huy.kirp * ara(.55, 1.5); } }
    // Nefes
    nf += dt * 1.55 * S.nefes; const n = Math.sin(nf) + .22 * Math.sin(nf * 2), nd = n * S.derin;
    if (govde) { govde.scale.set(1 + nd * .0035, 1 + nd * .0045, 1 + nd * .014); govde.position.y = nd * .004; }
    if (bas) { // baş: bakışı biraz takip eder, ruhuna göre eğilir, nefesle kalkar
      hedef[0] = .12 + S.egX - gy * .9 + vurgu * .05 * konus + es * -.16 + Math.sin(t * .53 * huy.oyna) * .012 + (S.ust > .4 ? Math.max(0, Math.sin(t * .9)) ** 3 * .1 : 0); hedef[1] = S.egY * huy.yon + gx * 1.5 + Math.sin(t * .7 * huy.oyna) * .05 + Math.sin(t * .31) * .03; hedef[2] = S.egZ * huy.yon + Math.sin(t * .9 * huy.oyna) * .016 + konus * Math.sin(t * 2.6) * .02;
      if (hal?.bas) { hedef[0] += hal.bas[0]; hedef[1] += hal.bas[1]; } for (let i = 0; i < 3; i++) { hiz[i] += ((hedef[i] - yay[i]) * 60 - hiz[i] * 11) * dt; yay[i] += hiz[i] * dt; }
      bas.rotation.set(yay[0], yay[1], yay[2]); bas.position.y = basY + nd * .009 + vurgu * konus * .006;
    }
    if (U) {
      const taban = m.kapali ?? -.62, ust = taban + S.ust * (1 - sinir((taban + .62) / .92, 0, 1)) + sinir(-gy * 1.1, -.12, .07) - vurgu * konus * .06, kapali = Math.max(kr, es * .92); m.bakis?.(gx, gy);
      const alt = U.altTaban - S.alt - kr * .06 - es * .1, kE = S.kasE - es * .1, kY = Math.min(U.kasPay ?? .14, S.kasY + vurgu * konus * .035 + es * .05) - kr * .008, F = (m.kasFark ?? 0) + S.fark;
      for (let i = 0; i < 2; i++) { const x = i ? 1 : -1; U.kapak[i].rotation.x = ust + (.86 - ust) * kapali; U.kapak[i].rotation.z = -x * S.kasE * .34; U.altKapak[i].rotation.x = alt; U.kas[i].rotation.z = U.kasZ[i] + x * kE; U.kas[i].position.y = U.kasY + kY + (x * huy.yon > 0 ? F : -F * .35); }
      if (ag.length) { const s = 1 - .45 * konus; ag[0] = sinir(S.gulus * s, 0, 1); ag[1] = S.uzgun * s; ag[2] = sinir(S.ac * (1 - konus) + kA * konus + es * 1.5, 0, 1.6); ag[3] = sinir(S.o * (1 - konus) + kO * konus + es * .35, 0, 1); ag[4] = sinir(S.dis * (1 - konus) * (.75 + .25 * Math.sin(t * 1.3)) + kG * konus, 0, 1); if (yz.length) { yz[0] = sinir(S.yanak + kG * konus * .25, 0, 1.1); yz[1] = sinir(ag[2] * .85 + ag[3] * .25 + ag[4] * .1, 0, 1.4); } }
    }
    // Parmaklar: sabırsızlanınca serçeden işarete dalga dalga tıkırdar
    sonuc.el += (S.el - sonuc.el) * yakin(4, dt); sonuc.elFaz += dt * (1.6 + 3.2 * S.tempo); return sonuc;
  }
  return { guncelle, huy };
}
