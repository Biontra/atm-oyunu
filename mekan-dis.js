// Açık hava yerlerinin ortak parçaları: gök, uzak manzara, yer, bank, çit, lamba, tabela
import { manzara } from "./mekan-doku.js";
const PI = Math.PI;
export function disKur(K) {
  const { kb, yk, sl, kr, kn, cb, dizi, G, koy, r, V } = K, T = K.T;
  return {
    // yer: 16 x 8 metre; yol: adamın yürüdüğü şerit
    yer: (d, { yol, yolZ = -.55, yolBoy = 1.5 } = {}) => [K.yuzey(18, 9.5, K.desen(d), 0, 0, -1.6, -PI / 2), yol && K.yuzey(18, yolBoy, K.desen(yol), 0, .008, yolZ, -PI / 2)],
    uzak: (ufuk = .16, z = -6.3, boy = 9, en = 19) => koy(new T.Mesh(new T.PlaneGeometry(en, boy), new T.MeshBasicMaterial({ map: K.doku(1024, Math.round(1024 * boy / en), (c, w, h) => manzara(c, w, h, K.V.bolge, ufuk, r)) })), 0, boy / 2 - .02, z),
    bank: (x, z, w = 1.4, c = "#b9743f", ayak = "#2f4a40") => [dizi(3, i => yk(w, .045, .13, c, x, .46, z - .14 + i * .15, .015)), dizi(3, i => yk(w, .11, .035, c, x, .66 + i * .14, z - .27 - i * .035, .015, -.2)), [-1, 1].map(s => [kb(.05, .46, .4, ayak, x + s * (w / 2 - .12), .23, z), kb(.05, .56, .05, ayak, x + s * (w / 2 - .12), .75, z - .28, -.2), yk(.07, .04, .4, ayak, x + s * (w / 2 - .06), .66, z, .015)]), K.golge(x, z, w * 1.05, .6)],
    cit: (x0, x1, z, c = "#fbf3e2", h = .7) => [dizi(Math.round((x1 - x0) / .24), i => [kb(.09, h, .04, c, x0 + i * .24, h / 2, z), kn(.06, .09, c, x0 + i * .24, h + .04, z, 0, PI / 4, 0, 4)]), [.25, .52].map(y => kb(x1 - x0, .05, .03, c, (x0 + x1) / 2, y, z - .03))],
    lamba: (x, z, h = 2.6, c = "#26433a") => [sl(.035, .06, h, c, x, h / 2, z, 0, 0, 0, 10), sl(.1, .13, .16, c, x, .08, z), kr(.15, "*#fff0c9", x, h + .1, z), sl(.09, .14, .07, c, x, h - .02, z), kn(.16, .12, c, x, h + .26, z), K.hale(x, h + .1, z + .1, .5, "#ffd98a", .4), K.golge(x, z, .3, .3)],
    // Çıkış yönünü gösteren levha
    tabela: (ad, x, z, yon = -1, c = "#fbf3e2", renk = "#c4473a") => [sl(.03, .035, 1.25, "#7a5232", x, .62, z, 0, 0, 0, 8), kb(.52, .22, .035, renk, x, 1.18, z + .045), kn(.156, .16, renk, x + yon * .33, 1.18, z + .045, 0, 0, -yon * PI / 2, 4), K.levha(ad, renk, c, .44, .19, x, 1.18, z + .066), K.golge(x, z, .3, .3)],
    cicek: (x, z, c, y = 0) => [cb([x, y, z], [x, y + .16, z], .008, "#5a9a58", 4), kr(.045, c, x, y + .18, z, 1, .6, 1, 6), kr(.018, "#f2c14e", x, y + .205, z + .01, 1, 1, 1, 5), kr(.03, "#5a9a58", x + .03, y + .06, z, 1.4, .3, .7, 5)],
    agac: (x, z, s = 1, c = "#6fa84f", govde = "#8d6f50") => [sl(.09 * s, .14 * s, 1.3 * s, govde, x, .65 * s, z, 0, 0, 0, 9), dizi(6, i => kr((.42 + (i % 3) * .08) * s, i % 2 ? c : "#5a9445", x + Math.cos(i * 1.9) * .35 * s, (1.5 + (i % 3) * .3) * s, z + Math.sin(i * 1.9) * .25 * s, 1, .85, 1, 8)), K.golge(x, z, 1.1 * s, .8 * s)],
    semsiye: (x, z, a = "#c4473a", b = "#fbf3e2", h = 2.1, q = .95) => [sl(.022, .026, h, "#b98350", x, h / 2, z, 0, 0, 0, 8), koy(G(dizi(8, i => { const g = new T.ConeGeometry(q, q * .42, 3, 1, true, i * PI / 4, PI / 4); return K.sekil(g, "=" + (i % 2 ? a : b)); })), x, h, z, -.08), kr(.035, a, x, h + q * .24, z)],
    deniz: (z0 = -2.6, c = "#3f97b8") => { const n = 7, L = dizi(n, i => { const q = K.ayri(K.golgesiz(G(dizi(5, j => K.kp(.018, .7, i ? "*#9fd6e3" : "*#fbfdf8", -4 + j * 2.1 + (i % 2) * .9, 0, 0, 0, 0, PI / 2, 5))))); return koy(q, 0, .03, z0 - .1 - i * .5); }); K.canli.push((dt, t) => L.forEach((q, i) => { q.position.x = Math.sin(t * .5 + i * 1.3) * .35; q.position.z = z0 - .1 - i * .5 + Math.sin(t * .8 + i) * .08; })); return [K.yuzey(18, 4, new T.MeshStandardMaterial({ color: c, roughness: .25, metalness: .1 }), 0, .02, z0 - 2, -PI / 2), L]; },
  };
}
