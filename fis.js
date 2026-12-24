// Fişe not: konuşamıyorsun ama fişin altına bir satır yazabiliyorsun. Her bölgede bir müşteri dört kez gelir, yazdığın onu değiştirir, akşam ne olduğunu notuna yazar.
// adim: soz (müşteri), secenek [fişe yazılan, akşam notu]; önceki seçime göre değişen söz dizi olur. Kural da burada, çizim bilmez
const F = (ad, yuz, hediye, adim) => ({ ad, yuz, hediye, adim });
export const FIS = {
  mahalle: F("Efe", 0, "kalem", [
    { soz: "Yarın sınav var, kafam bomboş.", secenek: [["Uyu, sabah bakarsın", "Fiş \"uyu\" dedi, uyudum."], ["Bir saat daha çalış", "Çalıştım. Oradan soru çıktı!"]] },
    { soz: ["Uyudum, kendime geldim, sonuç bekliyorum.", "O konudan soru çıktı! Sonuç bekliyorum."], secenek: [["Bir çay iç", "İki çay içtim, elim titriyor."], ["Elinden geleni yaptın", "Annem fişi buzdolabına astı."]] },
    { soz: "72 aldım, geçtim! İlk sana söylüyorum.", secenek: [["Aferin Efe", "Makine adımı biliyor! Kimse inanmıyor."], ["Makineyim, anlamam", "\"Anlamam\" yazdı. Bence sevindi."]] },
    { soz: "Üniversiteye gidiyorum, uğurlu kalemim sende dursun mu?", secenek: [["Bırak, saklarım", "Kalemi yuvaya bıraktım, ucunu da açtım."], ["Yolun açık olsun", "Kalemi bıraktım, lazım olur."]] }]),
  meydan: F("Kerem", 3, "vazo", [
    { soz: "Çiçekçiden yine çiçek aldım, evde vazo kalmadı.", secenek: [["Çiçekçinin adını sor", "Sordum, Nazlı'ymış! Üç aydır soramıyordum."], ["Çiçeği ona ver", "Kendi çiçeğini geri verdim. Güldü!"]] },
    { soz: ["Adı Nazlı'ymış, konuşacaktım, dilim tutuldu.", "Çiçeği alınca güldü, konuşacaktım, dilim tutuldu."], secenek: [["Kâğıda yaz, ver", "\"Çay içer misin?\" yazdım. Olur dedi!"], ["Nefes al, sor", "Sordum! Cumartesi çaya gidiyoruz."]] },
    { soz: "Cumartesi çay var. Ne giyeyim?", secenek: [["Ütülü bir gömlek", "Ütülerken kolunu yaktım, kazak giydim."], ["Böyle git", "Öyle gittim, kazağım tersmiş."]] },
    { soz: "Nazlı'yla nişanlandık! İlk çiçek senin.", secenek: [["Çok mutlu olun", "Nazlı fişi çerçeveletti."], ["Vazoya su koyun", "Vazo ATM'nin yanında. Suyu tam."]] }]),
  sahil: F("Halil Dede", 6, "kabuk", [
    { soz: "Rahmetliyle her pazar gelirdik. Bugün tekim.", secenek: [["Başınız sağ olsun", "Makine başsağlığı yazdı. Oturdum biraz."], ["Ona da çay söyleyin", "İki çay söyledim. Biri soğudu."]] },
    { soz: "Sofrayı hâlâ iki kişilik kuruyorum.", secenek: [["Bir komşu çağırın", "Alt komşuyu çağırdım. Ne çok yiyormuş!"], ["Kurun, ne olacak", "Kurdum yine. Kime ne."]] },
    { soz: "Torun yüzecekmiş, ben otuz yıldır girmedim.", secenek: [["Siz de girin", "Dizime kadar girdim. Buz gibi!"], ["Kıyıdan el sallayın", "El salladım. \"Dede gel!\" dedi."]] },
    { soz: "Torunla yüzdük! Sana dipten kabuk çıkardım.", secenek: [["Eşiniz görse gülerdi", "Gülerdi ya. Kabuk makinede kalsın."], ["Havluyu unutmayın", "Unutmuşum. Nereden bildi?"]] }]),
  hava: F("Elif", 2, "kart", [
    { soz: "Üç gündür biletim var, uçağa binemiyorum.", secenek: [["Korkmak ayıp değil", "Bunu bana bir makine dedi."], ["Yarın yine dene", "Fiş öyle diyor, yarın yine."]] },
    { soz: "Ablam evleniyor ama ya uçak düşerse?", secenek: [["Pilotu tanırım, iyidir", "Makine pilotu tanıyormuş, rahatladım nedense."], ["Koridora otur", "Bileti koridora çevirdim, cama bakan düşünsün."]] },
    { soz: "Kapıya kadar gittim, yüzüme kapandı.", secenek: [["Kapıya kadar gitmişsin", "Evet ya! Dün kapıyı bile görmemiştim."], ["Düğün yarın, koş", "Yarın son uçak. Bavul kapıda."]] },
    { soz: "Bugün biniyorum, fişlerin cebimde.", secenek: [["İyi yolculuklar", "İndim! Düğüne yetiştim, sana kart attım."], ["İnince haber ver", "İndim! Ablamla dans ettik."]] }]),
  koy: F("Dursun Amca", 6, "mektup", [
    { soz: "Ne yazıyor burada? Okumam yok benim.", secenek: [["Güneş resmi çiz", "Fişte güneş vardı! Toruna gösterdim."], ["Kocaman DURSUN yaz", "Torun okudu, benim adımmış."]] },
    { soz: "Torun harf öğretiyor, sen de yaz.", secenek: [["A", "A'yı bildim! Ağzı açık adam gibi."], ["D, Dursun'un D'si", "D benimmiş. Göbeği var, bana benziyor."]] },
    { soz: "Tabelayı okudum. \"Bakkal\" yazıyormuş!", secenek: [["Aferin Dursun Amca", "Fişi kendim okudum, torun karışmadı."], ["Sıra gazetede", "Gazete aldım, başlığı öğlene kadar sürdü."]] },
    { soz: "Bunu ben yazdım, al oku!", secenek: [["Okudum, çok güzel", "Yazımı makine okudu. Altmış yaşımda!"], ["Bir daha yaz", "Yazarım tabii. Kalem nerede?"]] }]),
};
export const HEDIYE = { kalem: "Efe'nin uğurlu kalemi", vazo: "Nazlı ile Kerem'in çiçeği", kabuk: "Halil Dede'nin deniz kabuğu", kart: "Elif'in kartpostalı", mektup: "Dursun Amca'nın ilk mektubu" };
export const yeni = () => ({ yol: {}, gun: 0, not: null }); // yol: bölge -> yazdıkların; gun: son geldiği gün; not: bu akşamki notu
const kod = (E, s) => E.subeler[s.sube].kod, adimi = (E, s) => s.fis.yol[kod(E, s)]?.length ?? 0;
// Günde en çok bir kez, bölgenin ikinci gününden sonra, günün ortasında
export function sirada(E, s) { return s.subeGun >= 2 && s.gun > s.fis.gun && adimi(E, s) < 4 && s.gunKalan < s.gunBoy * .8 && s.gunKalan > s.gunBoy * .2; }
export function uret(E, s) { const k = kod(E, s), n = adimi(E, s), a = FIS[k].adim[n], once = s.fis.yol[k]?.at(-1) ?? 0; s.fis.gun = s.gun; return { is: "not", tur: "ozel", bolge: k, adim: n, ad: FIS[k].ad, yuz: FIS[k].yuz, soz: Array.isArray(a.soz) ? a.soz[once] : a.soz, secenek: a.secenek.map(x => x[0]) }; }
export function yaz(s, m) { const k = m.bolge, Y = s.fis.yol[k] ??= [], a = FIS[k].adim[m.adim]; if (Y.length !== m.adim) return null; Y.push(m.cevap); s.fis.not = { ad: m.ad, yuz: m.yuz, soz: a.secenek[m.cevap][1], gun: s.gun }; return { yazi: m.secenek[m.cevap], hediye: Y.length === 4 ? FIS[k].hediye : null }; }
export const hediyeler = s => Object.keys(FIS).filter(k => s.fis.yol[k]?.length === 4).map(k => FIS[k].hediye);
export const saglam = m => Object.hasOwn(FIS, m.bolge) && Number.isInteger(m.adim) && !!FIS[m.bolge].adim[m.adim] && typeof m.soz === "string" && Array.isArray(m.secenek) && m.secenek.length === 2;
export function dogrula(x) { const y = yeni(); if (!x || typeof x !== "object") return y; for (const k in FIS) if (Array.isArray(x.yol?.[k])) y.yol[k] = x.yol[k].filter(c => c === 0 || c === 1).slice(0, 4); y.gun = Number.isFinite(x.gun) && x.gun >= 0 ? x.gun : 0; const n = x.not; if (n && typeof n.soz === "string" && typeof n.ad === "string" && Number.isInteger(n.yuz) && Number.isFinite(n.gun)) y.not = { ad: n.ad, yuz: n.yuz, soz: n.soz, gun: n.gun }; return y; }
