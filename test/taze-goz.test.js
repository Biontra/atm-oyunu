// İki taze oyuncunun 24 Aralık sabahı takıldığı yerler: hedef yazısı, yanlış kâğıdı gösteren ok, tutmayan toplam, unutulan kira, Hasan'ın öncelikleri
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as B from "../bolge-is.js"; import { serit } from "../anaekran.js"; import { tamSatirlar } from "../notlar.js"; import { ogut, yorum } from "../hoca.js"; import { gecikecek, kiraYaz } from "../yasam.js"; import { KROKI } from "../kroki.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), es = assert.equal, ok = assert.ok, i = d => E.banknotlar.indexOf(d), yaz = x => Math.floor(x + 1e-6).toLocaleString("tr-TR"), aksam = (ek = {}) => Object.assign(K.yeniOyun(E, 3), { evre: "aksam", gun: 6, subeGun: 6, enerji: 100, para: 0, jeton: 0 }, ek);
test("üst şerit: para yetince akşam alınacak şeyi fiyatıyla, gündüz sıradakine kaç kaldığını yazar", () => {
  const ad = q => q.tur === "atm" ? q.ad : "alet", s = aksam(), a = K.atmSirada(E, s).fiyat, k = K.kartlar(E, s).fiyat, az = Math.min(a, k); s.para = az - 10;
  let y = serit(K.siradaki(E, s), true, yaz, ad); es(y.etiket, ""); es(y.sayi, `${yaz(az - 10)} / ${yaz(az)}`); ok(y.pay < 1);
  s.para = az; y = serit(K.siradaki(E, s), true, yaz, ad); es(y.etiket, "Paran yetti"); es(y.sayi, `${yaz(az)} Lopa`); es(y.pay, 1); es(y.yazi, a <= k ? K.atmSirada(E, s).ad : "Alet");
  y = serit(K.siradaki(E, s), false, yaz, ad); es(y.etiket, "Paran yetti"); ok(y.yazi.startsWith("Sonra: ")); ok(/ daha$/.test(y.sayi), y.sayi); ok(!y.sayi.includes("/"), "cepteki parayla çelişen kesir yok");
});
test("bozarken geri konacak kâğıdı gösterir: istemediği, bozdurduğunun aynısı ya da fazla gelen", () => {
  const s = Object.assign(K.yeniOyun(E, 3), { sube: 1 }), m = { is: "boz", tutar: 100, boz: { sart: { yasak: [50] } } }; es(B.fazlasi(E, s, m, [i(50), i(20), i(20), i(10)]), i(50)); es(B.fazlasi(E, s, m, [i(20), i(100)]), i(100));
  const n = { is: "boz", tutar: 100, boz: { sart: { adet: 2 } } }, L = [i(20), i(50)], x = B.fazlasi(E, s, n, L); ok(L.includes(x)); ok(B.cozum(E, s, n, L.filter((y, j) => j !== L.indexOf(x))), "o kâğıt gidince iş yapılabilir");
});
test("akşam hesabında tam sayıya inen satırların toplamı Net'i tutar", () => {
  const S = [["Sen", 269.4], ["Nermin", 93.75], ["Öbür ATM'ler", 288.02]], T = tamSatirlar(S, 651.17); es(T.reduce((t, x) => t + x[1], 0), 651); es(T[0][0], "Sen"); es(S[0][1], 269.4);
  const Z = tamSatirlar([["Sen", 40.6], ["İhtar", -12.3], ["Dolum", -5.9]], 22.4); es(Z.reduce((t, x) => t + x[1], 0), 22); ok(Z[1][1] === -12 && Z[2][1] === -5); es(tamSatirlar([["Sen", 3]], -8.5)[0][1], -8);
});
test("ödenebilecek kira varken uyku bir kez sorar, para yoksa sormaz", () => {
  const s = aksam({ para: 300 }); s.atm[0] = 3; kiraYaz(E, s); const n = gecikecek(E, s).length; ok(n >= 2); s.para = 0; es(gecikecek(E, s).length, 0);
});
test("Hasan: müdür olunca önce bankayı söyler; çantada yiyecek varken yemeğe yollamaz; rekoru her gün aynı sözle söylemez", () => {
  const s = aksam({ sube: 4, acikBolge: 4, atm: [5, 5, 5, 5, 5], mudur: true, bayrak: ["banka_acik"], para: 0 }); es(ogut(E, s).kod, "banka_kur"); es(ogut(E, s).yer, "banka"); s.sube = 1; es(ogut(E, s).yer, "otobus");
  const a = aksam({ enerji: 40 }); a.kiralar && (a.kiralar = {}); if (ogut(E, a).kod === "ac") { a.azik = ["Tost"]; ok(ogut(E, a).kod !== "ac"); }
  const sozler = new Set([6, 7, 8, 9].map(gun => yorum(E, aksam({ gun, hesap: { ...K.yeniOyun(E, 1).hesap, rekor: true, net: 120 } })))); ok(sozler.size >= 3, [...sozler].join(" | "));
});
test("yemek yenen ve kapısından girilen dükkân haritada hep renkli durur", () => { E.subeler.forEach((S, n) => { for (const [yer, ne] of Object.entries(E.yasam.hizmet[S.kod])) if (ne.includes("sofra")) { const b = KROKI[n].bina.find(b => b.ozel === yer); ok(!b || b.zone === 9 || b.hep, `${S.kod} ${yer} zone ${b?.zone}`); } }); });
test("düğmeye verilen her renk sınıfı stilde de tanınır: tanınmayan sınıf basılabilir düğmeyi gri gösterir", async () => {
  const { readFileSync } = await import("node:fs"), css = readFileSync(new URL("../stil.css", import.meta.url), "utf8"), js = readFileSync(new URL("../oyun.js", import.meta.url), "utf8"), kural = css.match(/footer button(:not\([^)]+\))+/)[0];
  const siniflar = [...js.matchAll(/\$\("(?:parcala|kartYok|say)"\)\.className = [^;]*?"([a-z]+)"/g)].map(m => m[1]); ok(siniflar.length >= 4, siniflar.join()); for (const k of new Set(siniflar)) ok(kural.includes(`:not(.${k})`), k);
});
