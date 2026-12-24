import * as B from "../bolge-is.js"; import * as Y from "../yasam.js"; import * as H from "../hikaye.js"; import * as N from "../banka.js"; import * as I from "../icat-kural.js"; import { FIKIRLER } from "../icat-veri.js"; import { surprizGoz } from "../surpriz-kural.js"; import * as SZ from "../siparis.js";
// Tarayıcıda ?dene ile açıkken düğmelere basarak oyunu baştan sona oynar. Konsola yapıştırılır ya da import edilir.
export async function oyna({ sn = 40, hiz = .5, cep = .15 } = {}) {
  const { E, K, sahne, isle, s: ilk } = window.atm, $ = x => document.getElementById(x), acik = x => { const e = $(x); return e && !e.hidden && !e.disabled; }, w = ms => new Promise(r => setTimeout(r, ms)), S = () => window.atm.s, son = Date.now() + sn * 1000, gunluk = window.oynaGunluk ??= [];
  const iz = x => { gunluk.push(x); }, rasgele = L => L[Math.floor(Math.random() * L.length)];
  while (Date.now() < son && !(window.oynaDur ? window.oynaDur(S()) : S().sonlar.length)) {
    const s = S();
    if (acik("perde")) { $("basla").click(); await w(1500); continue; }
    if (acik("reklam")) { if (acik("reklamKapat")) $("reklamKapat").click(); await w(150); continue; }
    if (acik("ders")) { document.getElementById("ders").click(); await w(200); continue; }
    if (acik("dolap")) { $("dolapKapat").click(); await w(60); continue; }
    if (s.yol) { const h = s.yol.kisiler.find(k => k.tur === "hirsiz" && k.kalan < k.sure * .55); if (h && Math.random() < .4) isle(K.yolDokun(E, s, h.no)); isle(K.yolIlerle(E, s, hiz / 5)); await w(50); continue; }
    if (acik("sabah")) { gunluk.push([s.sube, s.gun, Object.keys(s.genelge).join("+")]); $("gisedeAc").click(); await w(200); continue; }
    if (acik("konusma")) { if (acik("secim")) { const b = rasgele([...document.querySelectorAll("#secim button:not(:disabled)")]); iz(["secim", b.textContent]); b.click(); } else $("konusma").click(); await w(40); continue; }
    if (acik("araDevam")) { iz(["yolculuk", s.sube, s.gun]); await w(400); $("araDevam").click(); await w(700); continue; } if (window.atm.ana.ara?.acik()) { document.querySelector("canvas").dispatchEvent(new PointerEvent("pointerdown", { clientX: 190, clientY: 300, pointerId: 1, bubbles: true })); await w(300); continue; }
    if (acik("yolculuk")) { (document.querySelector("#bolgeler .yeni") ?? document.querySelector("#yolculuk .kapat")).click(); await w(700); continue; }
    if (acik("bankam")) { const lv = document.querySelectorAll("#bankamGovde .levha"), uc = [...document.querySelectorAll("#bankamGovde .cevaplar.uc .cevap")], son = [...document.querySelectorAll(".urun.son:not(:disabled)")], buyu = document.querySelector("#bankamGovde .buyu:not(:disabled)"); if (buyu) { iz(["banka büyüdü", s.gun, buyu.querySelector("h3").textContent]); buyu.click(); } else if (lv.length) rasgele([...lv]).click(); else if (uc.length) { const k = N.masadakiler(s)[0], b = uc[["olmaz", "az", "ver"].indexOf(N.dogru(k))]; (b.disabled ? uc[0] : b).click(); } else if (son.length) { iz(["son", $("bankamGovde").innerText]); rasgele(son).click(); } else [...document.querySelectorAll("#bankamGovde .ana")].at(-1).click(); await w(120); continue; }
    if (window.atm.ana.evim.uyuyor()) { await w(500); if (window.atm.ana.evim.uyuyor()) window.atm.ana.evim.atla(); await w(300); continue; }
    if (acik("evim")) { const b = [...document.querySelectorAll("#evEsya button:not(:disabled):not(.secili)")]; if (b.length && Math.random() < .5) rasgele(b).click(); await w(300); $("evCik").click(); await w(700); continue; }
    // İcat defteri: fikir ve kişi seç, emeği dağıt; hazırsa komşuları çağır
    if (acik("icat")) {
      const g = $("icatGovde"), ana = [...g.querySelectorAll("button.ana:not([hidden])")]; if (g.classList.contains("yapim")) { const p = s.icat.proje; (I.dolu(p) >= p.hedef || p.gun > 1 ? ana[0] : ana.at(-1)).click(); }
      else if (g.classList.contains("fikir")) { const L = [...g.querySelectorAll(".icSerit button")]; rasgele(L).click(); rasgele([...g.querySelectorAll(".icKime button")]).click(); for (let i = 0; i < 2; i++) { const eksi = [...g.querySelectorAll('[aria-label$="azalt"]:not(:disabled)')]; if (Math.random() < .5 && eksi.length) { rasgele(eksi).click(); rasgele([...g.querySelectorAll('[aria-label$="artır"]:not(:disabled)')])?.click(); } } const b = g.querySelector("button.ana"); iz(["icat", b.textContent]); (b.disabled ? g.querySelector("button.sade") : b).click(); }
      else { iz(["icat sonuc", g.innerText.slice(0, 60)]); ana.at(-1).click(); } await w(200); continue; }
    if (acik("denemeKart")) { iz(["deneme", $("denemeBaslik").textContent, s.egitim.join("")]); $("denemeBasla").click(); await w(600); continue; }
    if (acik("deneme")) { const o = window.atm.ana.deneme.kural(); if (o?.evre === "sor") { const d = o.turlar[o.no].durum; document.querySelector(`#denemeTus [data-c=${Math.random() < .88 ? d : "tam"}]`).click(); } await w(120); continue; }
    if (acik("gorevKart")) { if (acik("gorevBasla") && !window.oynaBitti) { $("gorevBasla").click(); await w(1200); const kazandi = Math.random() < .8; iz(["gorev", kazandi, s.gorevler.length]); window.atm.ana.gorev.olay([{ tur: "bitti", kazandi, derece: 2 }]); window.oynaBitti = !kazandi; await w(1100); } else { window.oynaBitti = false; $("gorevCik").click(); await w(700); } continue; }
    if (acik("esnaf")) { const b = [...document.querySelectorAll("#esnafSatir .urun:not(:disabled)")], kira = b.find(x => x.classList.contains("kira")), yemek = s.enerji < 60 && b.find(x => x.classList.contains("yemek")), is = b.find(x => x.classList.contains("gorev")), soz = b.find(x => x.classList.contains("soz")); if (soz) { soz.click(); iz(["söz", s.gun, s.siparis?.kim, s.siparis?.dilek, s.siparis?.tutar]); await w(80); continue; } if (kira) { kira.click(); await w(80); continue; } if (yemek) { yemek.click(); await w(80); continue; } if (is && window.isGun !== s.gun) { window.isGun = s.gun; is.click(); await w(500); continue; } document.querySelector("#esnaf .kapat").click(); await w(80); continue; }
    if (acik("oyunKart")) { if (window.oynaOyun) { window.oynaOyun = false; $("oyunBasla").click(); } else $("oyunCik").click(); await w(500); continue; }
    if (sahne.kipAdi() === "oyun") { const o = sahne.salon.o, c = document.querySelector("canvas"), pe = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true, isPrimary: true })); if (o.bitti) { await w(300); continue; } if (o.tur === "yagmur") { const n = o.nesneler.filter(n => n.tur !== "sahte" && n.y < .7).sort((a, b) => a.y - b.y)[0]; if (n) { pe("pointerdown", innerWidth * (.5 + n.x * .3), 500); pe("pointerup", 0, 0); } } else if (o.tur === "kule") { if (o.puan > 12 || Math.abs(o.x - o.katlar.at(-1).x) < .1) { pe("pointerdown", 200, 400); await w(200); } } else { const f = o.hedefler[o.puan] - o.aci; o.aci += Math.sign(f - Math.round(f)) * Math.min(.02, Math.abs(f - Math.round(f))); } await w(16); continue; }
    if (acik("aksam")) { if (acik("arkaYol") && s.gun % 3 === 0) { iz(["arka yol", s.gun]); $("arkaYol").click(); } else $("bankaya").click(); await w(500); continue; }
    if (acik("dukkan")) { const k = [...document.querySelectorAll("#kartlar .kart:not(:disabled)")]; if (k.length) k[Math.floor(Math.random() * k.length)].click(); else { if (s.altin >= 3 && !s.sahip.sigorta) document.querySelector(".urun:not(:disabled)")?.click(); document.querySelector("#dukkan .kapat").click(); } await w(120); continue; }
    if (acik("salon")) { const l = document.querySelectorAll(".oyunluk"); window.oynaOyun = true; l[s.gun % 3].click(); await w(400); continue; }
    if (acik("hocam")) { document.querySelector("#hocam .kapat").click(); await w(100); continue; }
    if (acik("ana")) {
      const git = async ad => { window.atm.ana.yer(ad); await w(150); }, IS = H.isaretler(E, s), kapi = Object.keys(IS).find(y => IS[y] === "hikaye"), kira = Y.kiralar(E, s).find(k => s.para >= k.borc);
      if (window.gizliGun !== s.gun) { window.gizliGun = s.gun; const kod = `gizli-${E.subeler[s.sube].kod}-${s.gun % 2}`; if (!s.gizli.includes(kod)) { await git(kod); continue; } if (s.gun % 4 === 0) { $("hoca").click(); await w(100); continue; } }
      const soz = SZ.teklif(E, s); if (soz && window.sozGun !== s.gun) { window.sozGun = s.gun; await git(soz.yer); continue; }
      if (kira) { await git(kira.sahip); continue; } if (kapi && window.kapiSon !== s.gun + kapi) { window.kapiSon = s.gun + kapi; await git(kapi); continue; }
      if (window.atm.ana.bankam.etiket()?.[1] && s.sube === E.subeler.length - 1) { await git("banka"); continue; }
      const ic = [...document.querySelectorAll(".etiket")].find(b => /icat|İcat|İcadı/.test(b.textContent)); if (ic && window.icatGun !== s.gun) { window.icatGun = s.gun; ic.click(); await w(400); continue; }
      const is = Object.keys(IS).find(y => IS[y] === "gorev"); if (is && s.geceGun !== s.gun && s.enerji >= E.yasam.enerji.gece && window.isDene !== s.gun) { window.isDene = s.gun; await git(is); continue; }
      if (s.enerji < 45 && window.acGun !== s.gun) { window.acGun = s.gun; const h = E.yasam.hizmet[E.subeler[s.sube].kod], y = Object.keys(h).find(y => h[y].includes("sofra")); if (y) { await git(y); continue; } }
      if (window.evGun !== s.gun && s.gun % 5 === 0) { window.evGun = s.gun; await git("ev"); await w(600); continue; }
      if (window.gezGun !== s.gun && sahne.mahalle) { window.gezGun = s.gun; const c = document.querySelector("canvas"), k = c.getBoundingClientRect(); for (const [x, y] of [[.5, .55], [.62, .5], [.3, .62]]) { c.dispatchEvent(new PointerEvent("pointerdown", { clientX: k.left + k.width * x, clientY: k.top + k.height * y, pointerId: 1, bubbles: true })); c.dispatchEvent(new PointerEvent("pointerup", { pointerId: 1, bubbles: true })); await w(700); } window.oynaGezi = (window.oynaGezi ?? 0) + 1; continue; }
      // Arada bir eski bölgeye gider, orada bir gün çalışıp döner
      const eskiler = K.gidilebilir(E, s), geride = s.sube < s.acikBolge; if (eskiler.length && window.gidisGun !== s.gun && (geride || s.gun % 3 === 1)) { const i = geride ? s.acikBolge : eskiler[s.gun % eskiler.length], once = s.sube; window.gidisGun = s.gun; window.atm.ana.yer("otobus"); await w(200); document.querySelectorAll("#bolgeler button")[i].click(); await w(900); gunluk.push(["otobus", once, i, S().sube]); continue; }
      await w(120); const t = [...document.querySelectorAll(".etiket.yap")], otobus = t.find(b => /bölgesi|Merkeze|kalkıyor/.test(b.textContent) || E.subeler.some(S => b.textContent === S.ad)), al = t.find(b => b !== otobus);
      if (al) al.click(); else if (window.dolapGun !== s.gun) { window.dolapGun = s.gun; window.atm.ana.yer("dolap"); await w(900); const yy = [...document.querySelectorAll("#yerler button")]; yy[Math.floor(Math.random() * yy.length)]?.click(); const e = [...document.querySelectorAll(".esya:not(:disabled):not(.ustte)")]; e[Math.floor(Math.random() * e.length)]?.click(); }
      else if (s.jeton && s.gun % 2 && document.querySelector(".etiket.jeton")) document.querySelector(".etiket.jeton").click(); else if (s.gun % 3 === 0 && s.reklamGun !== s.gun && K.reklamTeklif(E, s)) window.atm.ana.yer("pano"); else if (otobus) { gunluk.push(["terfi", s.sube, s.gun, Math.round(s.para)]); otobus.click(); await w(200); if (!$("yolculuk").hidden) document.querySelector("#bolgeler .yeni").click(); await w(900); } else { $("yarin").click(); await w(200); }
      await w(100); continue;
    }
    if (s.evre !== "gun") { await w(100); continue; }
    if (acik("oto") && !!s.oto !== (s.gun % 3 === 0)) $("oto").click(); // her üç günde bir işi OTO'ya bırakır
    const sk = s.surpriz.k; if (sk) { const g = t => isle(K.surprizGirdi(E, s, { tur: t })); if (window.surprizAd !== sk.ad) { window.surprizAd = sk.ad; iz(["surpriz", sk.ad, s.gun]); } if (sk.ad === "sikisma") g("vur"); else if (sk.ad === "hapsirik") { const goz = surprizGoz(s.surpriz); if (!sk.basili && goz === "bakiyor") g("bas"); else if (sk.basili && goz !== "bakiyor" && goz !== "uyari") g("birak"); } else if (sk.ad === "robot" && sk.faz === "vur") g("bip"); } else window.surprizAd = "";
    const m = s.kuyruk[0];
    if (m && !(K.otoYapar(E, s, m) && !m.benim) && s.asama === "hazir" && !s.ikmal && !s.makine) {
      const kusur = m.evrak?.satirlar.findIndex(x => x.sorun) ?? -1;
      if (kusur >= 0 && m.isaret !== kusur) document.querySelectorAll("#evrakSatir .satir")[kusur]?.click();
      else if (m.isaret !== undefined || m.tur === "evrak") $("ver").click();
      else if (m.is === "ses" || m.is === "veresiye" || m.is === "not") { const b = [...document.querySelectorAll("#is .cevap")]; if (b.length) rasgele(b.filter(x => !x.disabled)).click(); }
      else if (m.is === "kart") { const d = B.kartDogru(m), b = [...document.querySelectorAll("#is .kartim")]; if (d.i >= 0 && m.secili !== d.i) b[d.i]?.click(); await w(60); if (d.karar === "yok" && m.secili !== null) b[m.secili].click(); await w(60); $({ ver: "ver", yok: "kartYok", parcala: "parcala" }[d.karar]).click(); }
      else if (m.kumbara && !m.kumbara.dizildi) { const [i] = B.kalanCop(m.kumbara); if (i !== undefined && Math.random() < .95) isle(B.ayikla(E, s, i)); else $("ver").click(); }
      else if (m.is === "boz") { if (!s.el.length) { const L = B.cozum(E, s, m); if (!L || L.some(i => L.filter(x => x === i).length > s.kasa[i])) isle(K.kasetDoldur(E, s)); else for (const i of L) isle(K.banknotEkle(E, s, i)); } else if (B.bozSart(E, m, s.el)) isle(K.geriKoy(E, s, s.el[0])); else $("ver").click(); }
      else if (m.tur === "cocuk") { if (acik("parcala")) $("parcala").click(); }
      else if (m.tur === "yatir") { if (acik("parcala")) $(K.ayrilmali(s, m.deste[m.bakilan]) ? (Math.random() < cep && acik("hile") ? "hile" : "parcala") : "ver").click(); }
      else if (m.tur === "cek") {
        const h = K.hileDurum(E, s); if (h && (h.tur === "yak" || ["uykulu", "telefon"].includes(m.hal))) { $("hile").click(); await w(60); continue; }
        const kalan = K.istenen(E, s, m) - K.eldeki(E, s), kasa = s.kasa.map((n, i) => i === s.genelge.yasak ? 0 : n), p = kalan > 0 ? K.denklestir(E, kasa, kalan, Math.max(0, (s.genelge.enAz ?? 0) - s.el.length)) : null; if (m.kim && kalan > 0 && s.gun % 4) { const D = SZ.DILEK[m.dilek], i = D.kaset; if ((m.dilek !== "ikion" || s.el.filter(x => x === i).length < 2) && s.kasa[i] > 0) { isle(K.banknotEkle(E, s, i)); await w(45); continue; } }
        if (kalan <= 0) $("ver").click(); else if (p?.length) { const o = K.banknotEkle(E, s, p[0]); isle(o[0]?.tur === "kedi_ustunde" ? K.kediOksa(E, s) : o); } else if (s.el.length) isle(K.geriKoy(E, s, s.el[0])); else if (acik("doldur")) $("doldur").click(); else isle(K.kasetDoldur(E, s));
      }
    }
    isle(K.ilerle(E, s, hiz)); await w(45);
  }
  const s = S(); return { mudur: s.mudur, gun: s.gun, sube: s.sube, atm: s.atm, para: Math.round(s.para), islem: s.islem, sonlar: s.sonlar, bolum: s.banka?.bolum, gorevler: s.gorevler, gizli: s.gizli, sayac: [s.hatir, s.sir, s.kir], ev: s.ev, dolap: Object.keys(s.dolap), rekorlar: s.rekorlar, gordu: s.gordu, gunluk };
}
