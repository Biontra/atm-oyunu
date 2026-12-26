// Gerçek telefonda çıkan, robotun ve masaüstünün göremediği hatalar bir daha dönmesin
import test from "node:test"; import { ok, strictEqual as es, deepStrictEqual as des } from "node:assert"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import { ilkParmak, kapiKur } from "../dokunus.js"; import { eminMi } from "../evim.js"; import { serit } from "../anaekran.js";
const oku = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), E = JSON.parse(oku("ekonomi.json")), DK = 60e3;
test("hızlı dokunarak geçen parmak, pencere kapanınca ya da seçim açılınca altta kalan düğmeye basmış sayılmaz", () => {
  const k = kapiKur(); ok(!k.yut(100, 1), "pencere değişmediyse beklemez"); k.degisti(1000); ok(k.yut(1180, 2), "çift dokunuşun ikincisi"); ok(k.yut(1500, 1), "dokunmayı sürdüren parmak"); ok(k.yut(1900, 1)); ok(!k.yut(2450, 1), "durup basan"); ok(!k.yut(2500, 1));
  k.degisti(5000); for (let t = 5200; t < 6600; t += 200) ok(k.yut(t, 1)); ok(!k.yut(6600, 1), "düğme sonsuza dek ölü kalmaz"); k.degisti(9000); ok(!k.yut(9001, 0), "klavye beklemez");
  const o = oku("oyun.js"), h = oku("index.html"), secici = o.match(/querySelectorAll\("([^"]*#konusma[^"]*)"\)/)?.[1] ?? ""; for (const x of [".masaustu", "#konusma", "#secim", "#evim", "#ana"]) ok(secici.split(",").includes(x), x);
  for (const ad of ["sabah", "aksam", "dukkan", "esnaf", "bankam", "hocam", "icat", "gorevKart", "oyunKart"]) ok(new RegExp(`id="${ad}" class="masaustu`).test(h), ad);
});
test("emin misin sorusu okunmadan geçilmez: çift dokunuşun ikincisi evet sayılmaz", t => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 5000 }); const b = { dataset: {} }, et = { textContent: "100 Lopa" };
  es(eminMi(b, et, "Emin misin?"), false); t.mock.timers.tick(180); es(eminMi(b, et, "Emin misin?"), false); es(et.textContent, "Emin misin?"); t.mock.timers.tick(500); es(eminMi(b, et, "Emin misin?"), true); t.mock.timers.tick(3000); es(et.textContent, "100 Lopa");
});
test("başka uygulamadan dönünce ekrandaki kart, kumbara ve masa aynı duruma bağlı kalır; kazanç kaydı açmakla birebir aynıdır", () => {
  for (const ek of [{ evre: "gun" }, { evre: "aksam", gunKalan: 0 }, { acikBolge: 2, sube: 2, atm: [5, 5, 3, 0, 0] }]) for (const dk of [1.25, 30, 600]) {
    const s = Object.assign(K.yeniOyun(E, 4), { gun: 6, para: 120, atm: [3, 0, 0, 0, 0] }, ek), t0 = 1e12, y = K.ac(E, K.paketle(s, t0), t0 + dk * DK), kuyruk = s.kuyruk, once = JSON.parse(JSON.stringify(s));
    const kazanc = K.donus(E, s, t0, t0 + dk * DK); es(kazanc, y.cevrimdisi); es(s.para, y.s.para); es(s.cevrimSaat, y.s.cevrimSaat); ok(s.kuyruk === kuyruk, "müşteriler yerinde"); des({ ...JSON.parse(JSON.stringify(s)), para: 0, cevrimSaat: 0 }, { ...once, para: 0, cevrimSaat: 0 });
  }
  const o = oku("oyun.js"), i = o.indexOf('"visibilitychange"'); ok(!/[^.\w]s = /.test(o.slice(i, o.indexOf("\n", i))), "dönüşte durum nesnesi değiştirilmez");
});
test("saklambaçta ve kasada ikinci parmak, basılı duran birincinin yerine geçmez", () => {
  const p = ilkParmak(); ok(p("in", 1, true)); ok(!p("in", 2, false)); ok(!p("kay", 2, false)); ok(!p("kalk", 2, false)); ok(p("kay", 1, true)); ok(p("kalk", 1, true)); ok(p("in", 7, true));
  const q = ilkParmak(); q("in", 1, true); ok(q("in", 5, true), "kalkışı kaybolan parmak yolu kapatmaz"); /* ilk parmak yeniden indi */
});
test("dar ve kısa ekranda hedefin adına yer kalır; eski tarayıcıda oyun alanı yüksekliksiz kalmaz", () => {
  const c = oku("stil.css"); for (const [ne] of c.matchAll(/[a-z-]+:[^;{}]*\ddvh[^;}]*/g)) { const vh = ne.replaceAll("dvh", "vh"); ok(c.includes(vh + ";" + ne), "yedeği yok: " + ne); }
  ok(/@media\(max-width:374px\),\(max-height:624px\)\{\.sira i\{display:none\}\}/.test(c), "oyun genişliği yüksekliğin 0,6'sıdır, kural ona da bakar");
  ok(/#oyun img\{[^}]*-webkit-touch-callout:none/.test(c), "resme uzun basınca telefonun resim menüsü çıkmaz"); ok(!/şeye paran yetti/.test(oku("anaekran.js")));
});
