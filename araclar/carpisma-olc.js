// Tarayıcıda ?dene ile açıkken, akşam haritasında adamı rastgele yürütür ve kim kimin içinden geçiyor diye her karede ölçer.
import { ARABA, OTOBUS, ZIRHLI, KROKI, arabaUstunde } from "/kroki.js";
const kutuda = ([x, z], [a, b], [en, der], pay = 0) => Math.abs(x - a) < en / 2 + pay && Math.abs(z - b) < der / 2 + pay;
export async function olc(sn = 25) {
  const m = window.atm.sahne.mahalle, B = KROKI[window.atm.s.sube], son = Date.now() + sn * 1000, say = {}, enUzun = {}; let kare = 0, tik = 0, ucakEn = 99, durgun = 0, enDurgun = 0, eski = null;
  const yaz = (ad, var_) => { say[ad] ??= 0; enUzun[ad] ??= [0, 0]; if (var_) { say[ad]++; enUzun[ad][0]++; enUzun[ad][1] = Math.max(enUzun[ad][1], enUzun[ad][0]); } else enUzun[ad][0] = 0; };
  while (Date.now() < son) {
    if (tik++ % 110 === 0) { const [x0, z0, x1, z1] = B.cerceve; m.dur(); const w = innerWidth, h = innerHeight; m.surukle(w * (.1 + Math.random() * .8), h * (.15 + Math.random() * .7)); }
    await new Promise(r => setTimeout(r, 16)); const y = m.yerleri(), A = y.adam; kare++; const uz = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), tam = y.kisiler.filter(k => k[5] > .9);
    if (A) { yaz("adam-insan", tam.some(k => uz(k, A) < .24)); yaz("adam-araba", y.arabalar.some(a => arabaUstunde(A, { x: a[0], z: a[1] }, a[2]) && Math.hypot(a[0] - A[0], a[1] - A[1]) < .36)); yaz("adam-otobüs", !!y.otobus && kutuda(A, y.otobus, OTOBUS)); yaz("adam-zırhlı", !!y.zirhli && kutuda(A, y.zirhli, ZIRHLI)); if (y.ucak && y.ucak[3] < 1.2) { ucakEn = Math.min(ucakEn, uz(A, y.ucak)); } yaz("adam-uçak", !!y.ucak && y.ucak[3] < 1.2 && uz(A, y.ucak) < 1.1); }
    yaz("insan-insan", tam.some((k, i) => tam.some((b, j) => j > i && uz(k, b) < .16))); yaz("insan-araba", tam.some(k => y.arabalar.some(a => kutuda([Math.hypot(k[0] - a[0], k[1] - a[1]), 0], [0, 0], [ARABA[0], 1])))); yaz("insan-otobüs", !!y.otobus && tam.some(k => kutuda(k, y.otobus, OTOBUS))); yaz("araba-otobüs", !!y.otobus && y.arabalar.some(a => kutuda(a, y.otobus, OTOBUS, .25))); yaz("araba-araba", y.arabalar.length > 1 && uz(y.arabalar[0], y.arabalar[1]) < .6);
  }
  return { bolge: B.ad, kare, say, enUzunKare: Object.fromEntries(Object.entries(enUzun).map(([k, v]) => [k, v[1]])), ucakEn: +ucakEn.toFixed(2) };
}
