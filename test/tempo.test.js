// Hızlı tempo: müşteriler arasında ölü bekleme yok, gün kısa, hız eşyaları yine işe yarıyor
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import { OYUNCU, oyna } from "../araclar/hesap.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), ok = assert.ok, es = assert.equal;
const I = d => E.banknotlar.indexOf(d), gec = (s, sn, dt = .02) => { const o = []; for (let t = 0; t < sn - 1e-9; t += dt) o.push(...K.ilerle(E, s, dt)); return o; };
const cek = (tutar, no) => ({ no, tur: "cek", tutar, sabir: E.musteri_sabri_sn, hal: "", onde: 0 });
const basla = (ek = {}) => { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); return Object.assign(s, { para: 0, kuyruk: [cek(50, 90), cek(50, 91), cek(50, 92)], gelecek: 1e9, gunKalan: 1e6, gelen: 50 }, ek); };
const ver50 = s => { ok(K.banknotEkle(E, s, I(50)).some(x => x.tur === "banknot"), "banknot alınmalı"); const o = K.ver(E, s); es(o.at(-1)?.tur, "gidis"); return o; };

test("para verildikten en çok 0,4 saniye sonra sıradaki müşterinin banknotuna dokunulur", () => { const s = basla(); ver50(s); const o = gec(s, .42); es(o.filter(x => x.tur === "islem").length, 1); es(s.kuyruk[0].no, 91); es(K.banknotEkle(E, s, I(50))[0]?.tur, "banknot"); });
test("adam dönerken para seçilir ve verilir, iş sıraya girmez", () => { const s = basla(); ver50(s); gec(s, .42); es(s.asama, "donus"); ver50(s); const o = gec(s, .42); es(o.filter(x => x.tur === "islem").length, 1); es(s.kuyruk[0].no, 92); });
test("dönerken verince adam olduğu yerden geri döner, ışınlanmaz", () => { const s = basla(), T = K.deger(E, s, "yurume_sn") / 2; ver50(s); gec(s, T + .2, .02); const yol = s.kalan / T; ver50(s); ok(Math.abs(1 - s.kalan / T - yol) < .02, `${s.kalan / T} / ${yol}`); });
test("yorgun adam yine yavaş, ama bekletmesi bir saniyeyi geçmez", () => { const T = enerji => K.deger(E, basla({ enerji }), "yurume_sn") / 2; ok(T(20) > T(100) * 1.3); ok(T(0) > T(20)); ok(T(0) < 1); });
test("hız artık primde görünür: roket, boru, eşofman, koşu, paten hepsi kazandırır, yorgunluk bunu silmez", () => {
  const prim = ek => { const s = basla({ kuyruk: [cek(200, 1)], ...ek }); K.banknotEkle(E, s, I(200)); K.ver(E, s); return gec(s, 1.5).find(x => x.tur === "islem").prim; }, yok = prim({});
  for (const takili of [{ roket: true }, { boru: true }]) ok(prim({ takili }) > yok * 1.08, JSON.stringify(takili)); for (const [yer, k] of [["ust", "esofman"], ["ayak", "kosu"], ["ayak", "paten"]]) ok(prim({ giyili: { [yer]: k } }) > yok * 1.02, k);
  ok(prim({ giyili: { ayak: "paten" } }) > prim({ giyili: { ayak: "kosu" } })); ok(prim({ takili: { roket: true, boru: true } }) > prim({ takili: { roket: true } })); });
test("OTO'nun yaptığı işe hız payı eklenmez", () => { const f = takili => { const s = basla({ oto: true, takili: { makine: true, ekip: false, dedektor: true, ...takili }, kuyruk: [cek(100, 1)] }); return gec(s, 8).find(x => x.tur === "islem")?.prim; }; es(f({ roket: true }), f({})); });
test("ilk gün 30-35, sonraki günler 40-45 saniye; büyük bölgelerde en çok 50", () => { ok(E.ilk_gun_sn >= 30 && E.ilk_gun_sn <= 35); ok(E.gun_sn >= 40 && E.gun_sn <= 45); for (const S of E.subeler) ok((S.gun_sn ?? E.gun_sn) <= 50, S.kod); });
test("gişe kapanınca içeridekiler gönderilmez, sırayla bitirilir", () => { const s = basla({ gunKalan: .01 }); const o = gec(s, .1); es(o.find(x => x.tur === "son_musteri").giden.length, 0); es(s.kuyruk.length, 3); ver50(s); gec(s, 1); es(s.evre, "gun"); ver50(s); gec(s, 1); ver50(s); gec(s, 1); es(s.evre, "aksam"); es(s.hesap.islem, 3); });
// Eski tempo (75 sn gün, 4 sn yürüme) aynı robotla ölçüldü: gün 2-4 arası oyuncunun baktığı müşteri, 6 tohumun ortalaması. Kaçan eski tempoda 9 günde gün başına 0,06 idi
test("makul ve yeni başlayan oyuncu eski günden az müşteriye bakmaz, kaçan artmaz", () => { for (const [ad, once] of [["makul", 14.6], ["yeni başlayan", 11.2]]) { const g = Array.from({ length: 6 }, (_, k) => oyna(OYUNCU[ad], k + 1, 4, E)).flatMap(r => r.gunler.slice(1, 4)), ort = f => g.reduce((t, x) => t + f(x), 0) / g.length; ok(ort(x => x.islem) >= once - .5, `${ad}: ${ort(x => x.islem)}`); ok(ort(x => x.kacan) <= .06, `${ad} kaçan ${ort(x => x.kacan)}`); } });
