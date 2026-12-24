// Hikâye ve yan görev motoru: hangi sahne ne zaman açılır, seçim neyi değiştirir. Yazılar hikaye-veri.js'te, kurallar kurallar.js'te
import * as Y from "./yasam.js";
const icerir = (L, x) => (x ?? []).every(a => L.includes(a)), arti = (s, k, n) => s[k] = Math.max(0, s[k] + n);
export const YENI = { hatir: 0, sir: 0, kir: 0, bayrak: [], gorevler: [], gizli: [], kiraOzel: {}, gorduGun: {}, gunduz: {}, banka: null, sonlar: [] }; // hatir: iyilik, sir: içeride insan olduğunu bilen kişi, kir: kirli iş
// Karar bayrakları: "yardim_kişi" ya da "zarar_kişi". İkisi birden varsa önce zarar verip sonra gönlünü almıştır
export const yardim = s => s.bayrak.filter(b => b.startsWith("yardim_")).length;
export const hal = (s, kim) => { const y = s.bayrak.includes("yardim_" + kim), z = s.bayrak.includes("zarar_" + kim); return y ? z ? "baris" : "yardim" : z ? "zarar" : "yok"; };
// Kapıda bekleyen kişi: sahnede sen ve faks dışında ilk konuşan
const konusan = x => x.satirlar.find(([k]) => k !== "sen" && k !== "faks")?.[0] ?? null;
// Hikâye sadeleşmeden önceki kayıtlarda aynı kararların adı
const ESKI = { liste_dokuldu: "yardim_cayci", liste_yollandi: "zarar_cayci", saat_saklandi: "yardim_saatci", saat_soylendi: "zarar_saatci", ses_yok: "yardim_derya", ses_kaydi: "zarar_derya", riza_uyudu: "yardim_riza", riza_uctu: "zarar_riza", rapor_yok: "yardim_anne", rapor_sisti: "yardim_anne", rapor_dogru: "zarar_anne" };
// Masadan kaldırılan krediler: eski kayıtta parası dönmemişse geri verilir
const KALKAN = ["kahveci", "saglik", "yayla", "calgici", "gazi", "riza", "postaci", "saatci"];
// hemen: final ve banka sahneleri beklemez; öbürlerinde seçimin sonucu en erken ertesi gün görülür
export function sart(E, s, k = {}, hemen = true) {
  return s.gun >= (k.gun ?? 0) && s.subeGun >= (k.subeGun ?? 0) && s.atm[s.sube] >= (k.atm ?? 0) && s.hatir >= (k.hatir ?? 0) && s.sir >= (k.sir ?? 0) && s.kir >= (k.kir ?? 0) && s.ev >= (k.ev ?? 0) && s.para >= (k.para ?? 0) && yardim(s) >= (k.yardim ?? 0)
    && (k.hatirAz === undefined || s.hatir < k.hatirAz) && (!k.calisan || !!s.takili.ekip) && (!k.mudur || s.mudur || s.eskiMudur) && (k.acik === undefined || s.acikBolge === k.acik) && (k.bolum === undefined || (s.banka?.bolum ?? -1) >= k.bolum)
    && icerir(s.gordu, k.sonra) && (hemen || (k.sonra ?? []).every(a => (s.gorduGun[a] ?? 0) < s.gun)) && icerir(s.bayrak, k.bayrak) && icerir(s.gorevler, k.gorev) && !(k.yok ?? []).some(b => s.bayrak.includes(b));
}
export function etkile(E, s, e = {}) {
  for (const k of ["hatir", "sir", "kir"]) if (e[k]) arti(s, k, e[k]); if (e.para) s.para = Math.max(0, s.para + e.para); if (e.altin) s.altin += e.altin; if (e.dekor) Y.dekorHediye(s, e.dekor); if (e.enerji) s.enerji = Math.max(0, Math.min(100, s.enerji + e.enerji));
  for (const [k, n] of Object.entries(e.dost ?? {})) s.dost[k] = Math.max(0, Math.min(10, (s.dost[k] ?? 0) + n)); Object.assign(s.kiraOzel, e.kira ?? {}); for (const b of [e.bayrak ?? []].flat()) if (!s.bayrak.includes(b)) s.bayrak.push(b);
}
export function anlatiKur(V) {
  // Müdür olunca eski banka satılır: bölgelerde yarım kalan sahne açılmaz
  const bolgede = (E, s, x) => x.bolge === "her" || x.bolge === E.subeler[s.sube].kod, acik = (E, s, x) => bolgede(E, s, x) && !(s.mudur && ["harita", "sabah"].includes(x.yer)) && !s.gordu.includes(x.ad) && sart(E, s, x.kosul, x.yer === "final" || x.yer === "banka");
  // Haritada akşam başına tek sahne: sırası gelenlerin ilki. Bugün biri görüldüyse gerisi yarını bekler
  const gunun = (E, s) => V.SAHNELER.some(x => x.yer === "harita" && s.gorduGun[x.ad] === s.gun && s.gordu.includes(x.ad)) ? null : V.SAHNELER.find(x => x.yer === "harita" && acik(E, s, x)) ?? null;
  const M = {
    siradaki(E, s, yer) { const x = yer === "harita" ? gunun(E, s) : V.SAHNELER.find(x => x.yer === yer && acik(E, s, x)); return x && !x.kapi ? x : null; },
    kapida(E, s, kapi) { const x = gunun(E, s); return x?.kapi === kapi ? x : null; },
    bekleyen(E, s) { const x = gunun(E, s); return x?.kapi ? { yer: x.kapi, kim: konusan(x) } : null; },
    goruldu(s, x, E) { if (s.gordu.includes(x.ad)) return; s.gordu.push(x.ad); s.gorduGun[x.ad] = s.gun; x.gorulunce?.(s); if (x.etki) etkile(E, s, x.etki); },
    yeter: (s, c) => !(c.etki?.para < 0) || s.para >= -c.etki.para,
    sec(E, s, x, i) { const c = x.secim?.[i]; if (!c || !M.yeter(s, c)) return []; etkile(E, s, c.etki); return [{ tur: "secim", etki: c.etki ?? {} }]; },
    // O kapıda bekleyen gece işi. Bu akşam bir işe gidildiyse yok
    gorev: (E, s, kapi) => s.geceGun === s.gun || s.gun < E.yasam.enerji.gece_ilk_gun ? null : V.GOREVLER.find(g => g.kapi === kapi && bolgede(E, s, g) && !s.gorevler.includes(g.kod) && sart(E, s, g.kosul, false)) ?? null,
    isaretler(E, s) { const o = {}; for (const g of V.GOREVLER) if (!o[g.kapi] && M.gorev(E, s, g.kapi)) o[g.kapi] = "gorev"; const b = M.bekleyen(E, s); if (b) o[b.yer] = "hikaye"; return o; },
    gizli(E, s, ad) { const x = V.GIZLILER?.find(x => x.ad === ad); if (!x || s.gizli.includes(ad)) return null; s.gizli.push(ad); etkile(E, s, x.odul); return x; },
    gorevBasla: (E, s, g) => Y.geceCik(E, s).map(o => ({ ...o, g })),
    gorevBitti(E, s, g, kazandi, derece) { if (!kazandi) return [{ tur: "gorev", g, kazandi, para: 0 }]; const para = Math.round((g.odul.para ?? 0) * [1, 1, 1.15, 1.3][derece]); s.gorevler.push(g.kod); etkile(E, s, { ...g.odul, para }); return [{ tur: "gorev", g, kazandi, para, altin: g.odul.altin ?? 0, dekor: g.odul.dekor }]; },
  };
  return M;
}
export function dogrula(s, ham) {
  const yaziliar = k => Array.isArray(ham[k]) ? ham[k].filter(x => typeof x === "string") : []; for (const k of ["hatir", "sir", "kir"]) s[k] = Number.isFinite(ham[k]) && ham[k] > 0 ? ham[k] : 0; for (const k of ["bayrak", "gorevler", "gizli"]) s[k] = yaziliar(k); s.bayrak = [...new Set(s.bayrak.map(b => ESKI[b] ?? b))];
  const sayilar = k => Object.fromEntries(Object.entries(ham[k] && typeof ham[k] === "object" ? ham[k] : {}).filter(([, x]) => Number.isFinite(x) && x >= 0)); s.gorduGun = sayilar("gorduGun"); s.gunduz = sayilar("gunduz");
  for (const x of Array.isArray(ham.banka?.krediler) ? ham.banka.krediler : []) if (KALKAN.includes(x?.kod) && x.gelen === undefined && Number.isFinite(x.tutar) && x.tutar > 0) s.para += x.tutar;
  s.kiraOzel = Object.fromEntries(Object.entries(ham.kiraOzel && typeof ham.kiraOzel === "object" ? ham.kiraOzel : {}).filter(([, x]) => Number.isFinite(x) && x >= 0));
}
