// 25 Aralık son denetiminde bulunan hatalar bir daha dönmesin
import test from "node:test"; import { ok, strictEqual as es, deepStrictEqual as des } from "node:assert"; import { readFileSync } from "node:fs";
import * as K from "../kurallar.js"; import * as B from "../bolge-is.js"; import * as BK from "../banka.js"; import * as I from "../icat-kural.js"; import * as OL from "../olay.js"; import { FIKIRLER, KIME } from "../icat-veri.js"; import { cezaSatirlari } from "../notlar.js";
const E = JSON.parse(readFileSync(new URL("../ekonomi.json", import.meta.url))), SA = 3600e3, gec = (s, sn) => { const o = []; for (let i = 0; i < sn * 10; i++) o.push(...K.ilerle(E, s, .1)); return o; };
const koy = () => Object.assign(K.yeniOyun(E, 3), { sube: 4, acikBolge: 4, gun: 60, subeGun: 3, atm: [5, 5, 5, 5, 1], isler: [...E.isler.sira], isGoster: null, turler: [...E.sahte_sirasi], bolgeIsi: { kumbara: 3 }, cocuk: 3, evre: "gun", gunKalan: 40, gunBoy: 50, para: 500, gelen: 200, turist: 3, gelecek: 99 });
test("olayla gelen meraklının unvanı ve altını, sayfa yenilense de sıradaki icatta verilir", () => {
  const F = Object.keys(FIKIRLER).find(k => FIKIRLER[k].bolge === 0), kime = Object.keys(KIME).find(k => FIKIRLER[F].uyum[k] === 3), dene = yenile => { let s = K.yeniOyun(E, 5); Object.assign(s, { evre: "aksam", gun: 8, para: 500, kuyruk: [] }); s.icat = { ...I.yeni(), sayi: 2, tuttu: 2, merakli: 20, enMerakli: 20, raf: [{ fikir: F, kime: "esnaf", puan: 7 }] }; OL.sec(E, s, "gazeteci", 1); if (yenile) s = K.ac(E, K.paketle(s, 1e12), 1e12).s; I.basla(E, s, { fikir: F, kime, emek: [...FIKIRLER[F].is] }); const p = s.icat.proje; p.dolu = I.paylar(p); p.puruz = 0; const a = s.altin, [x] = I.ac(E, s); return [x.unvan, s.altin - a]; };
  const once = dene(false); ok(once[0] && once[1] > 0); des(dene(true), once); const y = I.dogrula(E, { ...I.yeni(), merakli: 30, enMerakli: undefined }); es(y.enMerakli, 30, "alan hiç yoksa eski unvan yeniden verilmez");
});
test("kumbarada fazla verilen para ihtar değil, fazla ödeme yazılır", () => {
  const s = koy(), m = { no: 1, sabir: 25, hal: "", onde: 0, ...B.uret(E, s, "kumbara") }; s.kuyruk = [m]; for (const i of B.kalanCop(m.kumbara)) B.ayikla(E, s, i); B.saydir(E, s); for (const i of K.denklestir(E, s.kasa, B.kumbaraTutar(m.kumbara))) K.banknotEkle(E, s, i); K.banknotEkle(E, s, 4); K.ver(E, s); gec(s, 3);
  es(s.hesap.ihtar, 0); ok(s.hesap.kesinti > 0); es(s.hesap.fazla, s.hesap.kesinti); des(cezaSatirlari(s.hesap).map(x => x[0]), ["Fazla verdiğin"]);
});
test("müfettişin cezası kendi satırında: 'bedava' yazan satırda para kesilmez", () => {
  const s = koy(); s.kuyruk = [{ no: 3, tur: "mufettis", tutar: 0, sabir: 25, sayim: 1, onde: 0 }]; s.cep = 60; s.hileAcik = true; s.suphe = 3; const d = gec(s, 3).find(x => x.tur === "denetim"); ok(d.ceza > 0); es(s.hesap.denetim, d.ceza);
  const L = cezaSatirlari(s.hesap); des(L.map(x => x[0]), ["İhtar", "Müfettiş cezası"]); for (const [, n, y] of L) if (y === "ilk ihtar bedava") ok(Math.abs(n) < 1e-9, String(n)); ok(Math.abs(L.reduce((t, x) => t + x[1], 0) + s.hesap.kesinti) < 1e-9);
});
test("kesilen para yoksa ihtar satırı da öyle yazar", () => { const y = (ihtar, kesinti) => cezaSatirlari({ ihtar, kesinti })[0][2]; des([y(1, 0), y(2, 0), y(2, 5)], ["ilk ihtar bedava", "2 ihtar, kesinti yok", "2 ihtar, ilki bedava"]); });
test("telefonun saati ileri alınıp düzeltilince banka sayacı donmaz, kaldığı yerden sayar", () => {
  const T0 = 1e12, s = { mudur: true, banka: null, bayrak: ["banka_acik"] }; BK.kur(E, s, Object.keys({ 0: 1 })[0], T0); s.banka ??= { ad: 0, t0: T0, enGec: T0, bolum: 3, sahne: -1, kisalan: 0, kat: 1, boy: 0, krediler: [] }; s.banka.bolum = 7; const k0 = BK.durum(s, T0 + 26 * SA).kalan; ok(k0 > 2 * SA, String(k0 / SA)); const k1 = BK.durum(s, T0).kalan; es(k1, k0, "geri alınca zaman geri gitmez"); es(BK.durum(s, T0 + SA).kalan, k0 - SA, "bir saat sonra bir saat azalır");
});
// Seçicinin ağırlığı: aynı öğeye iki kural değince hangisi kazanır (id, sınıf, etiket)
const CSS = readFileSync(new URL("../stil.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), agirlik = q => [(q.match(/#[\w-]+/g) ?? []).length, (q.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length, (q.match(/(^|[\s>+~])[a-z]\w*/g) ?? []).length], buyuk = (a, b) => { for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]; return true; };
const kazanan = (uyar, ozellik) => { let en = null; for (const [, sec, govde] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const q of sec.split(",").map(x => x.trim())) { if (!uyar(q)) continue; const v = govde.split(";").map(x => x.trim()).filter(x => x.startsWith(ozellik + ":")).at(-1); if (v) { const w = agirlik(q); if (!en || buyuk(w, en.w)) en = { w, v: v.slice(ozellik.length + 1), q }; } } return en?.v; };
test("haritada gizlenen etiket görünmez ve dokunuş almaz: arkasındaki 'Kur' düğmesini kapatmasın", () => {
  const uyar = q => ["#ana button", ".etiket", ".etiket.kenar", ".etiket.uzak", "#ana .etiket.uzak", ".etiket.jeton"].includes(q);
  es(kazanan(uyar, "opacity"), "0"); es(kazanan(uyar, "pointer-events"), "none");
});
test("ihtar kartında başlıklar sayıların üstünde durur: başlık satırı da aynı ızgarada", () => { es(kazanan(q => [".satir", ".bas", ".satir.bas", "#dersSatir .satir", "#dersSatir .satir.bas"].includes(q), "display"), "grid"); });
test("belge satırları aynı sütunlara oturur: uzun yazı sütunu itemez", () => { const k = kazanan(q => ["#evrak>p", ".satir"].includes(q), "grid-template-columns"); es((k.match(/minmax\(0,/g) ?? []).length, 3, k); });
test("akşam sorusu düğmelerle birlikte durur: uzun hesapta düğmenin altında kalmaz", () => { ok(/<div id="yollar"><p id="cantaYazi">/.test(readFileSync(new URL("../index.html", import.meta.url), "utf8"))); });
test("şemsiyenin sapı başın arkasında kalır: ne sahibinin ne yandakinin yüzünden geçer", async () => {
  const kod = readFileSync(new URL("../havalik.js", import.meta.url), "utf8"), [, x, y, z, eg] = kod.match(/koy\(semsiye\([^)]*\]\), y \* ([\d.]+), ([\d.]+), (-[\d.]+), (-[\d.]+)/).map(Number), boy = Number(kod.match(/silindir\(\.035, \.035, ([\d.]+)/)[1]);
  ok(x < .5, "sap yana taşmaz"); ok(z - boy * Math.sin(eg) < -.55, "sapın ucu yüzün önüne gelmez"); ok(y - boy * Math.cos(eg) > 1.5);
});
const oku = d => readFileSync(new URL("../" + d, import.meta.url), "utf8");
test("telefon yan duruyorken oyun durur: uyarının ekran koşuluyla döngünün koşulu aynı", () => {
  const css = oku("stil.css").match(/@media(\(orientation:landscape\) and \(max-height:\d+px\))\{body::after\{content:"Telefonu dik tut"/)[1], js = oku("oyun.js"); ok(js.includes(`matchMedia("${css}")`)); ok(/kopus\.kopuk\(\) \|\| yanda\.matches\) return;/.test(js));
});
test("ilk kez çizilen sahne perde arkasında derlenir: saat durur, perde kapalı kalır", () => { const js = oku("oyun.js"); ok(/const isin = sahne\.isiniyor\(\), dt = isin \? 0 :/.test(js)); ok(js.includes('$("gecis").classList.toggle("isin", isin)')); ok(oku("stil.css").includes("#gecis:is(.kapali,.isin){opacity:1;pointer-events:auto}")); });
test("şapka siperi ve gözlük seyreltilince yırtılmaz: üstü altına yapışmaz", async () => {
  await import("./three-yolu.js"); const T = await import("three"), { katlari, kati, pisir } = await import("../pisir.js"); const m = new T.Mesh(new T.CylinderGeometry(.4, .4, .012, 24), new T.MeshStandardMaterial()), g = new T.Group(); g.add(m); g.updateMatrixWorld(true);
  const say = () => pisir(g, undefined, .034).children[0].geometry.index.count / 3; const duz = say(); m.userData.katli = 1; ok(say() > duz, `${duz} üçgenken ${say()}`); ok(kati(katlari(m), 3) === 1); ok(kati(null, 3) === 0);
});
test("hiç seyrelmeyecek parça (gözlük) hafif insanda da olduğu gibi kalır", async () => {
  await import("./three-yolu.js"); const T = await import("three"), { pisir } = await import("../pisir.js"), g = new T.Group(), m = new T.Mesh(new T.TorusGeometry(.05, .008, 5, 18), new T.MeshStandardMaterial()); g.add(m); g.updateMatrixWorld(true);
  const say = () => pisir(g, undefined, .034).children[0].geometry.index.count / 3; ok(say() < 180); m.userData.katli = 2; es(say(), 180);
});
test("günün sürprizi gün ortasında da sorulabilir, sorulunca değişmez", async () => {
  const SP = await import("../surpriz-kural.js"); for (let t = 1; t < 60; t++) { const d = Object.assign(SP.yeniSurpriz(t), { gorulen: 9 }); for (let gun = 1; gun < 9; gun++) { const once = SP.yarinki(d, gun); SP.surprizIlerle(d, 0, { gun, asama: "hazir", musteriVar: false, gunKalan: 45, gunBoy: 45 }); es(SP.yarinki(d, gun), once, `tohum ${t}, gün ${gun}`); } }
});
test("uyku bekçisi sahne perde arkasında hazırlanırken saymaz", () => { const js = oku("evim.js"); ok(!/bekci = setTimeout\(kalk/.test(js)); ok(js.includes("sahne.isiniyor?.()")); });
test("sürprizin görüntüsü üç yoldan da önceden hazırlanır: gişeyi aç, sonraki gün, kaldığı yerden devam", () => { const js = oku("oyun.js"); ok(/\$\("sonraki"\)\.onclick = .*surprizHazirla/.test(js)); ok(/\$\("gisedeAc"\)\.onclick = .*surprizBugun = /.test(js)); ok(/import\("\.\/surpriz\.js"\).*surprizHazirla/.test(js)); });
test("gece işi yarıda kapanırsa enerjisi geri gelir, bitmiş işinki gelmez", async () => {
  const Y = await import("../yasam.js"), ac = f => { const s = K.yeniOyun(E, 3); Object.assign(s, { gun: 9, evre: "aksam", enerji: 80 }); ok(Y.geceCik(E, s).length); f(s); const y = K.ac(E, K.paketle(s, 0), 0).s, n = Y.geceIade(E, y); return [n, y.enerji, Y.geceCikabilir(E, y), Y.geceIade(E, y)]; };
  des(ac(() => {}), [true, 80, true, false]); des(ac(s => { s.geceYarim = false; }), [false, 80 - E.yasam.enerji.gece, false, false]);
  ok(/geceYarim = false;[^\n]*kaydet\(\)/.test(oku("gorev.js")), "iş bitince işaret kalkar ve kaydedilir"); ok(oku("oyun.js").includes("geceIade(E, s)"));
});
test("ekran koparsa hızlı turun rekoru yazılır; sekme notu her açılışta silinir", () => { const js = oku("oyun.js"); ok(/kopusKur\(\{[^\n]*hizli[^\n]*H\.sonuc\(hizli/.test(js)); ok(js.indexOf('removeItem("atm-sekme")') < js.indexOf("Vardiyan kaldığı yerde duruyor.")); });
test("ev listesi en kısa ekranda da kayar", () => ok(/#evListe\{[^}]*max-height:[^}]*overflow-y:auto/.test(oku("stil.css"))));
test("küçük resimde eşyanın köşesi kesilmez: taşan sığar, sığana dokunulmaz", async () => {
  await import("./three-yolu.js"); const T = await import("three"), { sigdirKadraj } = await import("../sahne.js"); const kur = (en, y) => { const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(en, 1, 1)); m.position.y = y; g.add(m); const c = new T.PerspectiveCamera(30, 1, .1, 20); c.position.set(1.2, 1.1, 3.6); c.lookAt(0, 0, 0); return [g, c]; };
  const sinir = (g, c) => { let t = 0; const v = new T.Vector3(), P = g.children[0].geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(g.children[0].matrixWorld).project(c); t = Math.max(t, Math.abs(v.x), Math.abs(v.y)); } return t; };
  des(sigdirKadraj(...kur(.4, 0)), [0, 0, 1]); for (const [en, y] of [[1, -.7], [1, .6], [3, 0], [4, -1]]) { const [g, c] = kur(en, y); sigdirKadraj(g, c); ok(sinir(g, c) <= .951, `${en} ${y}: ${sinir(g, c)}`); }
});
test("halkalı düğmede yazıya halka kadar yer ayrılır", () => { const css = oku("stil.css"), h = css.match(/#basla::after\{[^}]*right:(\d+)px[^}]*width:(\d+)px/), p = css.match(/\.ana:not\(\.sade2\)[^{]*#yarin\{[^}]*padding-right:(\d+)px/); ok(+p[1] >= +h[1] + +h[2] + 4, `${p[1]} < ${h[1]}+${h[2]}`); });
test("gölgesi kapanan yavaş telefonda yeni sahne gölgesiz hazırlanır: perde açılınca malzemeler baştan derlenmez", async () => {
  await import("./three-yolu.js"); const T = await import("three"), { gorselKur } = await import("../gorsel.js"); let hedef = null, cizim = 0; const derlenen = [];
  const r = { render() { cizim++; }, compileAsync: async s => { derlenen.push(s); }, info: { render: { calls: 0, triangles: 0 }, autoReset: true }, shadowMap: { enabled: true, autoUpdate: true }, autoClear: true, clear() {}, getRenderTarget: () => hedef, setRenderTarget: h => { hedef = h; }, getDrawingBufferSize: v => v.set(100, 200), getPixelRatio: () => 1 }, g = gorselKur(r);
  const s = new T.Scene(), m = new T.MeshStandardMaterial(), l = new T.DirectionalLight(); l.castShadow = true; s.add(new T.Mesh(new T.BoxGeometry(), m), l); s.userData.ortamsiz = true; const cam = new T.PerspectiveCamera();
  g.koy(0); g.golgeKapat(); g.kapi(true); r.render(s, cam); es(cizim, 0, "hazırlanırken çizilmez"); ok(derlenen.includes(s)); ok(!l.castShadow, "gölge derlemeden önce kapanır"); const surum = m.version; for (let i = 0; i < 9 && g.isiniyor(); i++) await new Promise(c => setTimeout(c, 0)); ok(!g.isiniyor()); r.render(s, cam); es(cizim, 1); es(m.version, surum, "ilk karede yeniden derleme yok");
});
