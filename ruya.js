// Rüya baloncuğu: uyuyan adamın üstünde açılan bulut, içinde yarından bir işaret. Neyin görüneceği ruya-kural.js'te. Ölçü: baloncuğun yarıçapı 1
const TEN = ["#f0c09a", "#c98d62", "#e8b48c", "#a9714a", "#f2cba8"], SAC = ["#3a2a1c", "#1d1714", "#8a5a34", "#6b6f74", "#2b2018"];
const RESIM = {
  // Fötr şapkalı müfettiş, merceğini gezdirir
  mufettis({ kb, sl, kr, hk, G, ayri }) {
    const adam = ayri(G(sl(.3, .5, .5, "#8d6238", 0, -.62, .1), kr(.31, TEN[2], 0, -.16, .2), sl(.48, .48, .05, "#4a3626", 0, .1, .2, 0, 0, 0, 26), sl(.25, .3, .32, "#5b4330", 0, .27, .2, 0, 0, 0, 22), sl(.305, .305, .08, "#b5342a", 0, .15, .2, 0, 0, 0, 22), kb(.24, .07, .06, "#3a2a1c", 0, -.27, .48), [-1, 1].map(k => kr(.04, "#14191b", k * .11, -.1, .48))));
    const mercek = ayri(G(hk(.2, .035, "!#e0ab52"), sl(.19, .19, .01, "*#dff2f7", 0, 0, -.01, Math.PI / 2, 0, 0, 24), sl(.035, .03, .3, "#6d4a2a", .2, -.24, 0, 0, 0, .7), kr(.11, "*#ffffff", 0, 0, .01, 1, 1, .3), kr(.055, "*#14191b", 0, 0, .05, 1, 1, .3)));
    return { g: [adam, mercek], oyna(t) { mercek.position.set(.12 + Math.sin(t * 2.1) * .34, -.1 + Math.sin(t * 3.3) * .07, .72); mercek.rotation.z = Math.sin(t * 2.1) * .2; adam.rotation.y = Math.sin(t * 2.1) * .3; } };
  },
  // Ampul titrer, söner; karanlıkta iki göz kalır
  karanlik({ sl, kr, G, ayri }) {
    const duy = ayri(G(sl(.02, .02, .4, "#0d1012", 0, .82, .2), sl(.13, .15, .24, "!#9aa3a6", 0, .54, .2))), yanik = ayri(G(kr(.36, "*#ffe28a", 0, .14, .2), kr(.52, "*#4a4a78", 0, .14, -.02, 1, 1, .1))), sonuk = ayri(G(kr(.36, "#4a5260", 0, .14, .2))), goz = ayri(G([-1, 1].map(k => [kr(.1, "*#ffffff", k * .16, 0, 0, 1, 1.15, .4), kr(.05, "*#14191b", k * .16, 0, .06, 1, 1.1, .4)])));
    return { g: [duy, yanik, sonuk, goz], oyna(t) { const u = t % 2.6, acik = u < .8 || u > .9 && u < 1 || u > 1.12 && u < 1.17; yanik.visible = acik; sonuk.visible = goz.visible = !acik; goz.position.set(Math.sin(t * 3) * .05, -.46, .3); goz.scale.y = u > 1.9 && u < 2.02 ? .1 : 1; } };
  },
  // Yuvaya sıkışan buruşuk para
  sikisma({ kb, yk, G, dizi, ayri }) {
    const kaset = ayri(G(yk(1.1, .56, .4, "#2f7d5b", 0, -.42, .05), kb(.84, .08, .02, "#0d1012", 0, -.24, .27), kb(.5, .16, .02, "#fbf3e2", 0, -.5, .27))), para = ayri(G(dizi(5, i => kb(.6, .19, .03, i % 2 ? "#8cc97c" : "#b4e0a2", (i % 2 ? .04 : -.03), i * .13, 0, i % 2 ? .75 : -.75, 0, (i % 3 - 1) * .1))));
    return { g: [kaset, para], oyna(t) { const it = Math.max(0, Math.sin(t * 4)); para.position.set(Math.sin(t * 47) * .025 * it, -.2 - it * .07, .3); para.rotation.z = Math.sin(t * 39) * .05 * it; kaset.position.x = Math.sin(t * 43) * .015 * it; } };
  },
  // Tüy burnu gıdıklar, burun şişer
  hapsirik({ kb, sl, kr, G, ayri }) {
    const yuz = ayri(G(kr(.68, TEN[0], 0, .02, -.1, 1, .95, .5, 22), [-1, 1].map(k => [kb(.24, .05, .04, "#3a2a1c", k * .28, .26, .24, 0, 0, k * .3), kr(.07, "#e58f7a", k * .4, -.12, .2, 1.4, 1, .4)]), kr(.12, "#7a2f2a", 0, -.42, .16, 1.2, 1, .4))), burun = ayri(G(kr(.23, "#e3a07c", 0, 0, 0, 1, 1, .9, 18), [-1, 1].map(k => kr(.055, "#7a3f2c", k * .09, -.13, .15, 1, .7, .6)))), tuy = ayri(G(kr(.1, "#fbf3e2", 0, .3, 0, 1, 3, .35), kr(.06, "#8fd0ff", 0, .5, .03, 1, 2, .35), sl(.014, .014, .6, "#d9a04a", 0, 0, .02)));
    return { g: [yuz, burun, tuy], oyna(t) { const u = t % 2.2 / 2.2, sis = u < .8 ? u / .8 : 0, pat = u > .8 ? Math.sin((u - .8) * 5 * Math.PI) : 0; burun.position.set(Math.sin(t * 30) * .012 * sis, -.06, .34 + pat * .3); burun.scale.setScalar(1 + sis * .32); tuy.position.set(.34 + Math.sin(t * 9) * .08 + pat * .5, -.3, .5); tuy.rotation.z = .75 + Math.sin(t * 9) * .2; yuz.rotation.x = -sis * .16 + pat * .35; } };
  },
  // Dev bir kart, ucuna asılmış minicik adam
  cekisme({ kb, yk, sl, kr, G, ayri }) {
    const kart = ayri(G(yk(1.0, .62, .05, "#c4473a", 0, .2, .1, .05), kb(1.0, .12, .06, "#26323a", 0, .36, .1), kb(.18, .14, .06, "!#f0c777", -.28, .12, .11), kb(.36, .05, .06, "#fbf3e2", .2, .04, .11))), adam = ayri(G([-1, 1].map(k => sl(.03, .03, .3, "#fbf3e2", k * .09, .1, 0)), sl(.1, .13, .26, "#8c3b46", 0, -.16, 0), kr(.12, TEN[0], 0, .06, .06), kr(.13, "#2f9e6a", 0, .11, .03, 1, .8, 1), [-1, 1].map(k => sl(.035, .035, .2, "#4a4038", k * .06, -.38, 0))));
    return { g: [kart, adam], oyna(t) { const u = Math.sin(t * 2.4); kart.position.set(u * .1, .12, 0); kart.rotation.z = u * .12; adam.position.set(u * .16, -.34, .2); adam.rotation.z = -u * .5; } };
  },
  // Işıklı gözlü makine kafası
  robot({ kb, yk, sl, kr, G, ayri }) {
    const kafa = ayri(G(yk(.98, .72, .5, "#7d98a3", 0, -.1, 0, .1), kb(.78, .3, .02, "#0d1012", 0, .02, .26), [-1, 1].map(k => [kr(.1, "*#8ff0b0", k * .2, .02, .28, 1, 1, .3), sl(.1, .1, .12, "!#9aa3a6", k * .54, -.08, 0, 0, 0, Math.PI / 2)]), [-1, 0, 1].map(k => kb(.13, .06, .02, "#0d1012", k * .17, -.3, .26)), sl(.025, .025, .26, "!#9aa3a6", 0, .38, 0))), top = ayri(G(kr(.09, "*#ff7a5c")));
    return { g: [kafa, top], oyna(t) { const adim = Math.floor(t * 2.4) % 4, z = [0, .16, 0, -.16][adim]; kafa.rotation.z = z; top.position.set(-Math.sin(z) * .54, Math.cos(z) * .54, 0); top.scale.setScalar(t * 2.4 % 1 < .5 ? 1.25 : .8); } };
  },
  // Kalabalık bekler, tepeden bozuk para yağar
  maas({ sl, kr, G, dizi, ayri }) {
    const bas = dizi(5, i => ayri(G(kr(.2, TEN[i], 0, 0, 0, 1, 1.05, 1, 14), kr(.21, SAC[i], 0, .06, -.03, 1, 1, 1, 14), [-1, 1].map(k => kr(.024, "#14191b", k * .07, .02, .19)), sl(.13, .24, .22, ["#c4473a", "#2f7d5b", "#31577a", "#d9a04a", "#8c5a9c"][i], 0, -.28, 0)))), para = dizi(5, () => ayri(G(sl(.12, .12, .035, "!#f0bd5a", 0, 0, 0, Math.PI / 2, 0, 0, 20))));
    return { g: [...bas, ...para], oyna(t) { bas.forEach((b, i) => b.position.set([-.5, 0, .5, -.26, .26][i], (i > 2 ? -.52 : -.3) + Math.abs(Math.sin(t * 5 + i * 1.3)) * .07, i > 2 ? .4 : .1)); para.forEach((p, i) => { const u = (t * .7 + i * .21) % 1; p.position.set([-.44, .3, -.1, .5, -.28][i], .82 - u * .95, .3); p.rotation.y = t * 6 + i; p.scale.setScalar(Math.min(1, (1 - u) * 5, u * 6) + .001); }); } };
  },
  // Pervaneli şapkalı çocuk
  cocuk({ kb, sl, kr, hk, G, ayri }) {
    const yuz = ayri(G(kr(.44, TEN[4], 0, -.18, 0, 1, .95, .9, 20), kr(.46, "#c4473a", 0, -.02, -.02, 1, .8, .92, 20), kr(.4, TEN[4], 0, -.26, .1, 1, .8, .9, 20), [-1, 1].map(k => [kr(.045, "#14191b", k * .15, -.16, .44), kr(.06, "#ee9a86", k * .25, -.3, .38, 1.2, .8, .4)]), hk(.12, .022, "#7a2f2a", 0, -.3, .44, Math.PI, 0, Math.PI), sl(.03, .03, .16, "!#9aa3a6", 0, .42, 0))), perv = ayri(G(kb(.78, .03, .15, "#f2c14e", 0, 0, 0, .2), kr(.05, "#31577a")));
    return { g: [yuz, perv], oyna(t) { yuz.rotation.z = Math.sin(t * 4) * .1; perv.position.set(-Math.sin(yuz.rotation.z) * .5, .5, 0); perv.rotation.y = t * 14; } };
  },
  yagmur({ kr, G, dizi, ayri }) {
    const bulut = ayri(G(kr(.3, "#b9c6d6", -.34, .28, .1), kr(.4, "#cdd8e4", .02, .36, .1), kr(.3, "#b9c6d6", .38, .28, .1), kr(.24, "#a9b8ca", .12, .18, .24))), damla = dizi(7, () => ayri(G(kr(.05, "*#8bd6f8", 0, 0, 0, 1, 2.1, 1))));
    return { g: [bulut, ...damla], oyna(t) { bulut.position.x = Math.sin(t * 1.4) * .05; damla.forEach((d, i) => { const u = (t * 1.5 + i * .37) % 1; d.position.set(-.45 + i * .15, .1 - u * .85, .2 + i % 2 * .1); d.scale.setScalar(Math.min(1, (1 - u) * 6, u * 6) + .001); }); } };
  },
  kar({ sl, kr, kn, G, dizi, ayri }) {
    const adam = ayri(G(kr(.38, "#f4f8fb", 0, -.42, 0, 1, .95, 1, 20), kr(.27, "#f4f8fb", 0, .1, 0, 1, 1, 1, 18), sl(.2, .2, .22, "#26323a", 0, .43, 0), sl(.3, .3, .04, "#26323a", 0, .32, 0), [-1, 1].map(k => kr(.035, "#14191b", k * .09, .15, .25)), kn(.05, .24, "#e8912c", 0, .08, .34, Math.PI / 2), sl(.25, .27, .1, "#c4473a", 0, -.1, 0))), tane = dizi(8, () => ayri(G(kr(.04, "*#ffffff"))));
    return { g: [adam, ...tane], oyna(t) { adam.rotation.z = Math.sin(t * 2.2) * .07; tane.forEach((d, i) => { const u = (t * .4 + i * .29) % 1; d.position.set(-.62 + i * .18 + Math.sin(t * 2 + i) * .06, .75 - u * 1.45, .35); d.scale.setScalar(Math.min(1, (1 - u) * 5, u * 5) + .001); }); } };
  },
};
export const RESIMLER = Object.keys(RESIM);

// y: ev.js'in parça yapıcıları. ac: 0 kapalı, 1 açık. iz: uyuyandan baloncuğa giden üç küçük puf, yerleri baloncuğa göre
export function ruyaYap(y, ad, grup) {
  const resim = RESIM[ad]?.(y); if (!resim) return null; const { sl, kr, G, dizi, ayri } = y, duz = (q, c, x, yy, z) => sl(q, q, .02, c, x, yy, z, Math.PI / 2, 0, 0, 30);
  const bulut = ayri(G(duz(.98, "*#f6edd8", 0, 0, -.7), [[.95, .1, .34], [.7, .62, .42], [.12, .86, .4], [-.5, .74, .36], [-.9, .3, .42], [-.88, -.32, .34], [-.46, -.76, .38], [.14, -.86, .32], [.66, -.66, .4]].map(([a, b, q]) => duz(q, "*#f6edd8", a, b, -.7)))), ic = ayri(G(duz(.88, "*#2a2f63", 0, 0, -.66), dizi(7, i => kr(.018 + (i % 3) * .008, "*#fff3c9", Math.cos(i * 2.4) * (.5 + (i % 3) * .13), Math.sin(i * 2.4) * (.5 + (i % 3) * .13), -.63)))), icerik = G(...resim.g), g = G(bulut, ic, icerik), puf = dizi(3, i => ayri(G(duz([.075, .12, .18][i], "*#f6edd8", 0, 0, 0)))); g.ayri = icerik.ayri = true; icerik.scale.setScalar(.92); grup.add(g, ...puf); let t = 0;
  return { g, ciz(dt, ac, x, yy, z, b, bx, by) {
    g.visible = ac > .01; puf.forEach((p, i) => { const u = [.12, .33, .55][i], k = Math.min(1, Math.max(0, ac * 2.2 - i * .4)); p.visible = k > .01; p.position.set(bx + (x - b * .62 - bx) * u / .6, by + (yy - b * .62 - by) * u / .6 + Math.sin(t * 2 + i) * .02 * b, z - .05); p.scale.setScalar(Math.max(.001, k * b)); });
    if (!g.visible) return; t += dt; const c = 1.6, w = 1 - ac, bu = Math.max(.001, b * (1 - (c + 1) * w * w * w + c * w * w)); g.position.set(x, yy + Math.sin(t * 1.7) * .03 * b, z); g.scale.setScalar(bu); bulut.rotation.z = Math.sin(t * .8) * .06; resim.oyna(t);
  } };
}
