// GPT ve Gemini'nin büyük sürümde bulduğu hatalar bir daha dönmesin
import test from "node:test"; import { ok, strictEqual as es, deepStrictEqual as des } from "node:assert"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as N from "../banka.js"; import * as H from "../hikaye.js"; import * as Y from "../yasam.js"; import * as B from "../bolge-is.js"; import { panelAnahtari } from "../is-panel.js"; import { BANKA, GOREVLER, VERESIYE } from "../hikaye-veri.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), T0 = 1e12, SA = 3600e3;
const aksam = (ek = {}) => Object.assign(K.yeniOyun(E, 5), { evre: "aksam", gun: 9, subeGun: 4, canta: 0, kuyruk: [], para: 1000 }, ek);
test("bankada seçim yapılınca bölümün sahnesi biter: sayfa o anda kapanıp açılsa da para ikinci kez gitmez", () => {
  const s = aksam({ sube: 4, acikBolge: 4, atm: [5, 5, 5, 5, 5], mudur: true, para: 5000, bayrak: ["banka_acik"] }); N.kur(E, s, 1, T0); let n = 0;
  for (let t = 0; t <= 48; t++) if (N.durum(s, T0 + t * SA).acik) { N.bolumeGir(E, s, T0 + t * SA); const x = N.bolumSahnesi(s); if (x.secim) { n++; H.sec(E, s, x, 0); } H.goruldu(s, x, E); const t2 = K.ac(E, K.paketle(s, T0), T0).s; es(N.bolumSahnesi(t2), null, x.ad); for (const k of N.masadakiler(s)) N.kararVer(E, s, k.kod, "olmaz"); }
  ok(n > 3, n); });
test("hediye edilen eşya evde bedava kurulur, başka evin eşyasına dokunmaz", () => {
  const L = GOREVLER.filter(g => g.odul.dekor); ok(L.length); for (const g of L) { const s = aksam(), { yer, no } = g.odul.dekor; ok(Y.dekorFiyat(E, s, yer, no) > 0); const [o] = H.gorevBitti(E, s, g, true, 1); es(Y.dekorFiyat(E, s, yer, no), 0); des(o.dekor, g.odul.dekor); const p = s.para; es(Y.dekorKoy(E, s, yer, no)[0].tur, "dekor"); es(s.para, p); s.ev = 1; ok(Y.dekorFiyat(E, s, yer, no) > 0); } });
test("avansta YARISI gerçekten yarısıdır", () => { for (const v of VERESIYE) es(B.verilecek({ istek: v.istek }, 1), v.istek / 2, v.kod); });
test("para yarısına yetince panel yenilenir", () => { const m = { no: 1, is: "veresiye", istek: 40 }; ok(panelAnahtari(m, 19) !== panelAnahtari(m, 20)); ok(panelAnahtari(m, 39) !== panelAnahtari(m, 40)); es(panelAnahtari(m, 21), panelAnahtari(m, 30)); });
test("ödenmeyen kira altı kiradan fazla büyümez, terk edilen bölgede de", () => { const s = aksam({ sube: 1, acikBolge: 1, atm: [2, 1, 0, 0, 0] }); s.kira["0:1"] = { borc: 3, gecik: 0 }; for (let i = 0; i < 200; i++) Y.kiraGecikti(E, s); es(s.kira["0:1"].borc, E.subeler[0].atmler[1].kira * 6); });
test("baştan başlayınca görülen sonlar kalır, gerisi sıfırdan başlar", () => { const s = aksam({ sonlar: ["koltuk"], hatir: 9 }), t = N.bastan(K.yeniOyun(E, 6), s); des(t.sonlar, ["koltuk"]); es(t.hatir, 0); es(t.gun, 1); es(t.banka, null); });
