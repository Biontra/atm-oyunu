// Gerçek oyuncu denemesinde çıkan takılmalar: büyütecin yeri, okundu ipucu, reklam etiketi, konuşmanın yuttuğu dokunuş, turist hesabı
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import "./three-yolu.js"; import * as K from "../kurallar.js"; import * as M from "../mercek.js"; import { anaEkranKur } from "../anaekran.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), es = assert.equal, des = assert.deepEqual, ok = assert.ok;
const BUYUTEC = 0, MOR = 1, yuzuOrter = p => p.x - M.KAP * 1.225 / 2 < M.YUZ_SAG - 1e-9;

test("büyüteç hiçbir yeni parada yüzü örtmez, ilk parada küçük yazıyı kendiliğinden okumaz", () => {
  const ilk = M.sonrakiYer(BUYUTEC, null); ok(!yuzuOrter(ilk)); ok(!M.gorur(BUYUTEC, ilk.x, ilk.y));
  for (let x = .06; x <= .94; x += .04) for (let y = .08; y <= .92; y += .04) ok(!yuzuOrter(M.sonrakiYer(BUYUTEC, { x, y })), `${x} ${y}`);
});
test("küçük yazıda bırakılan büyüteç sıradaki parada da yazıyı okur", () => { des(M.sonrakiYer(BUYUTEC, { x: .7, y: .13 }), { x: .7, y: .13 }); const p = M.sonrakiYer(BUYUTEC, { x: .45, y: .1 }); ok(M.gorur(BUYUTEC, p.x, p.y)); });
test("işe yaramayan yerde bırakılan alet kenardaki yerine döner", () => { des(M.sonrakiYer(BUYUTEC, { x: .75, y: .55 }), M.sonrakiYer(BUYUTEC, null)); des(M.sonrakiYer(MOR, { x: .2, y: .2 }), M.sonrakiYer(MOR, null)); });
test("gizli yüzde bırakılan mor ışık orada kalır, ilk parada gizli yüzü kendiliğinden göstermez", () => { des(M.sonrakiYer(MOR, { x: .7, y: .5 }), { x: .7, y: .5 }); const p = M.sonrakiYer(MOR, null); ok(!M.gorur(MOR, p.x, p.y)); });
test("yazı camda görünüyorsa okundu sayılır, görünmüyorsa sayılmaz", () => {
  for (const [x, y] of [[.7, .13], [.4, .09], [.94, .08], [.5, .2]]) ok(M.gorur(BUYUTEC, x, y), `${x} ${y}`);
  for (const [x, y] of [[.7, .3], [.31, .6], [.2, .09], [.7, .92]]) ok(!M.gorur(BUYUTEC, x, y), `${x} ${y}`);
});

// Büyütecin gerçek kodu, çizim yapmadan: para öne gelir, parmak sürükler, sıradaki para gelir
const { inceleKur } = await import("../incele.js"), T = await import("three");
function inceleme(takili, alet) {
  const cam = new T.PerspectiveCamera(40, 390 / 844, .1, 100); cam.position.set(0, 4, 14); cam.lookAt(0, 4, 0); cam.updateMatrixWorld();
  const sahne = new T.Scene(), inc = inceleKur(sahne, () => new T.MeshBasicMaterial(), cam), adam = { position: new T.Vector3() }, v = new T.Vector3(), d = { takili }; let no = 0, t = 0; if (alet) inc.alet(alet);
  const gec = sn => { for (let i = 0; i < sn * 60; i++) inc.guncelle(d, t += 1 / 60, 1 / 60, adam, { belli: false, tarama: -1 }); };
  return { inc, gec, para(deger = 100, kusur, sn = 1.2) { inc.kapat(); const m = new T.Mesh(new T.BoxGeometry(1, .5, .01), Array(6).fill(new T.MeshBasicMaterial())); inc.ac(1, no++, { m }, deger, kusur); gec(sn); }, surukle(x, y) { inc.notYeri(x, y, v).project(cam); inc.surukle(v.x, v.y); gec(.5); }, yer() { let cam_; sahne.traverse(o => { if (o.geometry?.type === "CircleGeometry") cam_ = o; }); ok(cam_.visible && cam_.parent.visible); return cam_.material.uniforms.yer.value; } }; // camın gerçekten gösterdiği yer
}
const YAZI_SAHTE = E.kartlar.buyutec.sahte, BUY = { buyutec: true }, IKI = { buyutec: true, morlamba: true };
test("oyunda: her yeni parada yüz açık, yazıda bırakılan büyüteçle sahte sürüklemeden okunur", () => {
  const o = inceleme(BUY); o.para(); ok(!yuzuOrter(o.yer())); ok(!o.inc.gordu()); o.surukle(.7, .13); ok(o.inc.gordu());
  for (const kusur of [YAZI_SAHTE, undefined, YAZI_SAHTE]) { o.para(100, kusur); ok(!yuzuOrter(o.yer())); ok(o.inc.gordu()); }
  o.surukle(.2, .6); o.para(); ok(!yuzuOrter(o.yer())); ok(!o.inc.gordu());
});
test("oyunda: bir kez okunan yazı, büyüteç çekilince unutulmaz, yeni parada baştan sorulur", () => { const o = inceleme(BUY); o.para(100, YAZI_SAHTE); o.surukle(.7, .13); o.surukle(.8, .7); ok(o.inc.gordu()); o.para(); ok(!o.inc.gordu()); });
test("oyunda: aynı parada alet değiştirip dönünce okunan unutulmaz, yeni parada ikisi de baştan sorulur", () => {
  const o = inceleme(IKI, "buyutec"); o.para(100, YAZI_SAHTE); o.surukle(.7, .13); ok(o.inc.gordu()); o.surukle(.8, .7);
  o.inc.alet("morlamba"); o.gec(.5); ok(!o.inc.gordu()); o.surukle(.7, .5); ok(o.inc.gordu()); o.surukle(.2, .2);
  o.inc.alet("buyutec"); o.gec(.5); ok(o.inc.gordu()); o.inc.alet("morlamba"); o.gec(.5); ok(o.inc.gordu());
  o.para(); ok(!o.inc.gordu()); o.inc.alet("buyutec"); o.gec(.5); ok(!o.inc.gordu());
});
test("oyunda: para daha büyürken yazıya götürülen büyüteç de sıradaki parada yerinde durur", () => { const o = inceleme(BUY); o.para(100, undefined, .04); o.surukle(.7, .13); o.para(100, YAZI_SAHTE); ok(o.inc.gordu()); });
test("oyunda: mor ışıktan büyütece geçince büyüteç yüzün üstüne düşmez", () => {
  const o = inceleme(IKI, "morlamba"); o.para(); o.inc.alet("buyutec"); o.gec(.5); ok(!yuzuOrter(o.yer())); ok(!o.inc.gordu());
  o.surukle(.7, .13); ok(o.inc.gordu()); o.inc.alet("morlamba"); o.gec(.5); ok(!o.inc.gordu()); o.inc.alet("buyutec"); o.gec(.5); ok(o.inc.gordu());
});

// Bu sahnede üç boyutlu dükkân yok, sayfa haritanın üstünde açılır; açılması bir an sürer
const acilsin = () => new Promise(r => setTimeout(r, 5));
// Ana ekranın dokunduğu kadar sahte sayfa: etiketler 100,100 ile 200,140 arasında durur
function sayfa(ek = {}) {
  const yap = () => { const e = { hidden: true, textContent: "", className: "", classList: { toggle(ad, v) { e[ad] = v; }, contains: ad => !!e[ad], add() {}, remove() {} }, dataset: {}, style: {}, offsetWidth: 100, offsetHeight: 40, offsetTop: 700, clientWidth: 400, cocuk: [], append(...x) { this.cocuk.push(...x); }, prepend() {}, replaceChildren(...x) { this.cocuk = x; }, getBoundingClientRect: () => ({ left: 100, right: 200, top: 100, bottom: 140 }) }; return e; };
  const kutu = {}, $ = i => kutu[i] ??= yap(); globalThis.document = { createElement: yap, querySelector: yap, querySelectorAll: () => ["dukkan", "salon", "dolap", "reklam", "yolculuk"].map($) };
  const s = K.yeniOyun(E, 3); Object.assign(s, { evre: "aksam", para: E.subeler[0].basamaklar[0][0] + 5, jeton: 0 }, ek); s.hesap.prim = 26; const cagri = [];
  const mahalle = { geziyor: () => false, gidiyor: () => false, yer: () => [150, 140], zipla() {}, dur: () => cagri.push("dur") }, ana = anaEkranKur({ $, E, sahne: { mahalle, portre: () => "", resim: () => "", krokiResmi: () => "" }, cal() {}, yaz: String, ucur() {}, al: () => s, isle() {}, kaydet() {}, metin: x => typeof x === "function" ? x() : x, KART: new Proxy({}, { get: () => ["", ""] }), eylem: { reklam: () => cagri.push("reklam"), terfi: () => cagri.push("terfi"), git: i => cagri.push("git" + i) } });
  ana.goster(true); ana.kare(.01); const etiket = ara => $("etiketler").cocuk.find(b => b.textContent.includes(ara)), bitir = (x, y) => { for (let i = 0; i < 20 && ana.konusuyor(); i++) $("konusma").onclick({ clientX: i ? 5 : x, clientY: i ? 5 : y }); };
  sayfa.son = etiket; return { $, s, ana, etiket, bitir, cagri, mahalle };
}
test("reklam etiketi reklamı, süreyi ve ödülü basmadan söyler", () => {
  const { etiket, s } = sayfa(), r = K.reklamTeklif(E, s).tutar; es(etiket("Reklam").textContent, `Reklam izle (${E.reklam.izleme_sn} sn) +${r} Lopa`);
  const t = sayfa({ sahip: { reklamsiz: true } }); es(t.etiket("Ödülü").textContent, `Ödülü al +${r} Lopa`); ok(!t.etiket("Reklam"));
});
test("bir kapıya yürürken konuşma araya girmez, varınca sırası gelir", () => { let gider = true; const { ana, mahalle, kutu } = sayfa(); mahalle.gidiyor = () => gider; for (let n = 0; n < 40; n++) ana.kare(.1); ok(!ana.konusuyor()); gider = false; for (let n = 0; n < 40; n++) ana.kare(.1); ok(ana.konusuyor()); });
test("dolaşırken de alınabilecek şeyin etiketi başlığın altında kaybolmaz", () => { const { ana, mahalle, s } = sayfa(); s.para = 9e4; mahalle.yer = () => [150, 20]; mahalle.geziyor = () => true; ana.kare(.01); const b = sayfa.son("Geliştir"); ok(b && !b.uzak); });
test("başlığın altında kalan ATM'nin etiketi kaybolmaz, sınıra yaslanır; dolaşırken gizlenir", () => { let gezer = false; const { ana, s, mahalle } = sayfa(); mahalle.yer = () => [150, 20]; mahalle.geziyor = () => gezer; ana.kare(.01); const b = sayfa.son("Reklam"); ok(!b.uzak); ok(+/,\s*(\d+)px\)/.exec(b.style.transform)[1] >= 34, b.style.transform); gezer = true; ana.kare(.01); ok(b.uzak); });
test("yürürken panel açılırsa varınca ikinci bir şey olmaz", async () => { const { $, ana, etiket, cagri } = sayfa(); etiket("Geliştir").onclick(); await acilsin(); ok(!$("dukkan").hidden); des(cagri, ["dur"]); ana.vardi("pano"); des(cagri, ["dur"]); ok($("salon").hidden); $("dukkan").hidden = true; ana.vardi("pano"); des(cagri, ["dur", "dur", "reklam"]); });
test("konuşma Geliştir'i örtmüşken basılırsa konuşma bitince dükkân açılır", async () => { const { $, ana, bitir, s } = sayfa(); ana.kare(2); ok(ana.konusuyor()); bitir(150, 120); ok(!ana.konusuyor()); await acilsin(); ok(!$("dukkan").hidden); des(s.gordu, ["cayci"]); });
test("konuşmayı boş yere basarak geçen dükkâna düşmez", async () => { const { $, ana, bitir } = sayfa(); ana.kare(2); bitir(5, 5); ok(!ana.konusuyor()); await acilsin(); ok($("dukkan").hidden); });
test("konuşma altındaki reklam etiketi kendiliğinden çalışmaz", async () => { const { $, ana, bitir, cagri } = sayfa({ para: 0 }); ana.kare(2); bitir(150, 120); await acilsin(); des(cagri, []); ok($("dukkan").hidden); });
test("etikete basılırken konuşma araya girmez, ilk tıklama dükkânı açar", async () => { const { $, ana, etiket } = sayfa(); ana.kare(1); const b = etiket("Geliştir"); b.onpointerdown(); ana.kare(.3); ok(!ana.konusuyor()); b.onclick(); await acilsin(); ok(!$("dukkan").hidden); });

test("turist 20 Dinka, kur 5: 100 Lopa tam sayılır, 90 eksik kalır", () => {
  const j = E.doviz.paralar.findIndex(p => p.ad === "Dinka"); ok(j >= 0); const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01);
  const m = { no: 1, tur: "cek", tutar: 0, miktar: 20, doviz: j, sabir: 25, hal: "", onde: 1, ogretici: true }; s.kur = E.doviz.paralar.map(() => 5); Object.assign(s, { kuyruk: [m], el: [], asama: "hazir", gelecek: 1e9 });
  es(K.istenen(E, s, m), 100); s.el = [E.banknotlar.indexOf(100)]; es(K.eldeki(E, s), K.istenen(E, s, m)); K.onayla(E, s); let o; for (let t = 0; t < 100 && !o; t++) o = K.ilerle(E, s, .05).find(x => x.tur === "islem"); es(o.sonuc, "tam");
});
const turist = (ek = {}, m = {}) => { const s = K.yeniOyun(E, 7); K.ilerle(E, s, .01); s.kur = E.doviz.paralar.map(() => 5); return Object.assign(s, { kuyruk: [{ no: 1, tur: "cek", tutar: 0, miktar: 20, doviz: 0, sabir: 25, hal: "", onde: 1, ogretici: true, ...m }], el: [], asama: "hazir", gelecek: 1e9 }, ek); }, elde = (...d) => d.map(x => E.banknotlar.indexOf(x));
test("ipucu turistin hesabını söylüyorsa doğru tutarda VER yanar, yanlışta yanmaz", () => {
  ok(K.verTam(E, turist({ el: elde(100) }))); ok(!K.verTam(E, turist({ el: elde(50, 20) }))); ok(!K.verTam(E, turist({ el: elde(100, 10) }))); ok(!K.verTam(E, turist()));
});
test("ipucu susunca turistin hesabı oyuncuda: VER yanmaz, hesap makinesi varsa yanar", () => {
  const m = { ogretici: undefined }; ok(!K.verTam(E, turist({ el: elde(100), islemDoviz: 1 }, m))); ok(K.verTam(E, turist({ el: elde(100), islemDoviz: 1, takili: { cevirici: true } }, m)));
});
test("reklam ekranındaki Reklam yazısı mahalle etiketinin stilini almaz", () => { const h = readFileSync(new URL("../index.html", import.meta.url), "utf8"), b = h.slice(h.indexOf('id="reklam"'), h.indexOf('id="reklamGovde"')); ok(b.includes("Reklam <span>uydurma marka")); ok(!/class="etiket"/.test(b)); });

// oyun.js sayfayı açtığı için içe aktarılamaz: reklam bölümü dosyadan alınıp sahte sayfada çalıştırılır
function reklam() {
  const k = readFileSync(new URL("../oyun.js", import.meta.url), "utf8"), bas = k.indexOf("const REKLAM"), son = k.indexOf("\n", k.indexOf('$("reklamKapat").onclick')); ok(bas > 0 && son > bas);
  const kutu = {}, $ = i => kutu[i] ??= { hidden: i === "reklam", disabled: false, textContent: "", children: [{}, {}, {}], clientWidth: 390 }, s = K.yeniOyun(E, 7); Object.assign(s, { gun: 4, evre: "aksam" }); s.hesap.prim = 26;
  const ac = new Function("$", "E", "K", "s", "cal", "isle", "ucur", "yaz", "kaydet", k.slice(bas, son) + "; return reklamAc;")($, E, K, s, () => {}, () => {}, () => {}, String, () => {}); return { $, s, ac };
}
test("reklam açıkken yeniden açılmak istenirse (klavyede Enter) süre kısalmaz, vazgeçince eski sayaç kalmaz", t => {
  t.mock.timers.enable({ apis: ["setInterval"] }); const { $, s, ac } = reklam(), para = s.para; ac(); t.mock.timers.tick(4000); ac(); $("reklamVazgec").onclick(); ok($("reklam").hidden);
  ac(); t.mock.timers.tick(4000); ok($("reklamKapat").disabled); es($("reklamKapat").textContent, "Ödül 1 saniye sonra"); es(s.para, para);
  t.mock.timers.tick(1000); ok(!$("reklamKapat").disabled); ok($("reklamVazgec").hidden); $("reklamKapat").onclick(); ok(s.para > para); ok(!K.reklamTeklif(E, s));
});
test("reklamdan vazgeçmek ödül vermez, teklifi düşürmez", t => { t.mock.timers.enable({ apis: ["setInterval"] }); const { $, s, ac } = reklam(), para = s.para; ac(); $("reklamVazgec").onclick(); t.mock.timers.tick(20000); es(s.para, para); ok(K.reklamTeklif(E, s)); });

// ---- Otobüs: başka bölgeye nasıl gidildiği görünür
import { bosHedef } from "../anaekran.js";
const son = E.subeler.length - 1, dolu = E.subeler.map(x => x.atmler.length), gordu = ["cayci", "salon", "tolga", "yegen", "sahile", "derya", "cay", "dilekce", "nermin", "pilot", "son"];
const satirlar = $ => $("bolgeler").cocuk.map(b => [b.cocuk[1].cocuk[0].textContent, b.cocuk[1].cocuk[1].textContent, !!b.disabled, b]);
test("müdür olunca haritada başka bölgeye gitme etiketi durur, basınca bölgeler listelenir", () => { const { $, etiket, cagri } = sayfa({ sube: son, acikBolge: son, atm: dolu, mudur: true, gun: 11, basamak: 9, gordu }); const b = etiket("Başka bölgeye git"); ok(b); b.onclick(); ok(!$("yolculuk").hidden); const L = satirlar($); des(L.map(x => x[0]), E.subeler.map(x => x.ad)); des(L.map(x => x[2]), [false, false, false, false, true]); ok(/Buradasın/.test(L[4][1])); L[0][3].onclick(); des(cagri.filter(x => x !== "dur"), ["git0"]); });
test("ilk bölge bitince otobüs eskisi gibi tek dokunuşla yeni bölgeye götürür", () => { const { $, etiket, cagri } = sayfa({ atm: [dolu[0], 0, 0, 0, 0], gordu }); etiket(E.subeler[1].ad).onclick(); des(cagri.filter(x => x !== "dur"), ["terfi"]); ok($("yolculuk").hidden); });
test("ikinci bölge bitince listede yeni bölge de geri dönüş de var, kilitli yer belli", () => { const { $, etiket, cagri } = sayfa({ sube: 1, acikBolge: 1, basamak: 4, atm: [dolu[0], dolu[1], 0, 0, 0], gordu }); etiket(E.subeler[2].ad).onclick(); let L = satirlar($); des(L.map(x => x[2]), [false, true, false, true, true]); ok(/Yeni bölge/.test(L[2][1])); L[2][3].onclick(); des(cagri.filter(x => x !== "dur"), ["terfi"]); const y = sayfa({ sube: 1, acikBolge: 1, atm: [dolu[0], 2, 0, 0, 0], gordu }); y.etiket("Otobüs").onclick(); L = satirlar(y.$); des(L.map(x => x[2]), [false, true, true, true, true]); ok(/Önce/.test(L[2][1]), L[2][1]); });
test("son bölge bitince listede müdürlük de var", () => { const { $, etiket, cagri } = sayfa({ sube: son, acikBolge: son, basamak: 4, atm: dolu, gordu }); etiket("Merkeze git").onclick(); const L = satirlar($); es(L.length, son + 2); L.at(-1)[3].onclick(); des(cagri.filter(x => x !== "dur"), ["terfi"]); });
test("hedef yazısı ne yapılacağını doğru söyler, dönülen bölgede ATM kur demez", () => { const s = ek => Object.assign(K.yeniOyun(E, 1), { para: 9999, basamak: 99, atm: [...dolu] }, ek); ok(/Otobüs/.test(bosHedef(E, s({ sube: son, acikBolge: son, mudur: true }), true, String))); ok(/Rekor/.test(bosHedef(E, s({ sube: son, acikBolge: son, mudur: true }), false, String))); const g = bosHedef(E, s({ sube: 0, acikBolge: 1, atm: [dolu[0], 2, 0, 0, 0] }), true, String); ok(/Otobüs/.test(g) && !/kur/.test(g), g); ok(/ATM|kur/.test(bosHedef(E, s({ sube: 1, acikBolge: 1, atm: [dolu[0], 2, 0, 0, 0] }), true, String))); });
test("karşılama yazısı ATM sayısını ekonomiden alır", () => { const o = readFileSync(new URL("../oyun.js", import.meta.url), "utf8"); ok(!/üç ATM/.test(o)); });
test("önceki bölge bitmişse listede bitecek demez, nereden geçileceğini söyler", () => { const { $, etiket } = sayfa({ sube: 0, acikBolge: 1, atm: [dolu[0], dolu[1], 0, 0, 0], gordu }); etiket("Otobüs").onclick(); const y = satirlar($)[2]; ok(y[2]); ok(!/Önce/.test(y[1]) && y[1].includes(E.subeler[1].ad), y[1]); });
test("haritada ikinci derecede etiketler küçük iğne olur; reklam ilk dokunuşta yalnız açılır, ikincide başlar", () => {
  const { etiket, cagri, ana } = sayfa(), r = etiket("Reklam"); ok(r.classList.contains("kucuk"), "reklam küçük durmalı"); ok(!etiket("Geliştir").classList.contains("kucuk"), "yapılabilecek iş yazılı kalmalı");
  r.onclick(); ok(!r.classList.contains("kucuk")); des(cagri, []); r.onclick(); des(cagri.filter(x => x === "reklam"), ["reklam"]); void ana;
});
