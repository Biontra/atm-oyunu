// Fişe not: konuşamıyorsun ama fişin altına bir satır yazabiliyorsun. Her bölgede bir müşteri dört kez gelir, yazdığın onu değiştirir, akşam ne olduğunu notuna yazar.
// adim: soz (müşteri), secenek [fişe yazılan, akşam notu]; önceki seçime göre değişen söz dizi olur. Kural da burada, çizim bilmez
const F = (ad, yuz, hediye, adim) => ({ ad, yuz, hediye, adim });
export const FIS = {
  mahalle: F("Efe", 0, "kalem", [
    { soz: "Yarın sınavım var. Çalıştım ama aklımda hiçbir şey kalmadı.", secenek: [["Uyu, sabah bakarsın", "Fişte \"uyu\" yazıyordu. Uyudum, iyi geldi."], ["Bir saat daha çalış", "Bir saat daha çalıştım. O konudan soru çıktı!"]] },
    { soz: ["Uyudum, kafam yerine geldi. Şimdi sonucu bekliyorum.", "O konudan soru çıktı! Şimdi sonucu bekliyorum."], secenek: [["Beklerken bir çay iç", "Çay içtim, biraz sakinleştim. Fiş haklıydı."], ["Elinden geleni yaptın", "Fişi cüzdanıma koydum. Annem de okudu."]] },
    { soz: "72 almışım, geçtim! Bunu ilk sana söylüyorum. Yani... makineye.", secenek: [["Aferin Efe", "Makine adımı biliyor! Kimse bana inanmıyor."], ["Makineyim, anlamam", "\"Anlamam\" yazdı ama bence sevindi."]] },
    { soz: "Üniversiteye gidiyorum. Uğurlu kalemimi sana bırakayım mı?", secenek: [["Bırak, saklarım", "Kalemimi yuvaya bıraktım. İyi baksın."], ["Yolun açık olsun", "Kalemi yine de bıraktım. Onun da sınavı olur."]] }]),
  meydan: F("Kerem", 3, "vazo", [
    { soz: "Çiçekçiden yine çiçek aldım. Evde yirmi vazo oldu.", secenek: [["Çiçekçinin adını sor", "Adını sordum: Nazlı. Fiş söylemese soramazdım."], ["Bir çiçeği de ona ver", "Aldığım çiçeği geri ona verdim. Güldü!"]] },
    { soz: ["Adı Nazlı'ymış. Bugün konuşacaktım, dilim tutuldu.", "Çiçeği alınca güldü. Bugün konuşacaktım, dilim tutuldu."], secenek: [["Kâğıda yaz, ver", "Yazdım: \"Çay içer misin?\" Olur dedi!"], ["Derin nefes al, sor", "Nefes aldım, sordum. Cumartesi çaya gidiyoruz!"]] },
    { soz: "Cumartesi çay içeceğiz. Ne giyeceğimi bilmiyorum.", secenek: [["Ütülü bir gömlek", "Gömleği ütüledim. Kolu yandı, kazak giydim."], ["Her zamanki gibi git", "Her zamanki gibi gittim. Zaten öyle seviyormuş."]] },
    { soz: "Nazlı ile nişanlandık! İlk çiçeği sana ayırdık.", secenek: [["Çok mutlu olun", "Makine bizi kutladı. Nazlı fişi çerçeveletti."], ["Vazoya su koyun", "Vazoyu ATM'nin yanına koyduk. Suyu tam."]] }]),
  sahil: F("Halil Dede", 6, "kabuk", [
    { soz: "Rahmetli eşimle her pazar buraya gelirdik. Bugün tek geldim.", secenek: [["Başınız sağ olsun", "Makine \"başınız sağ olsun\" yazdı. Oturup ağladım."], ["Ona da bir çay söyleyin", "İki çay söyledim. Biri soğudu ama iyi geldi."]] },
    { soz: "Evde sofrayı hâlâ iki kişilik kuruyorum.", secenek: [["Bir komşu çağırın", "Alt kattaki komşuyu çağırdım. Çok yedi."], ["Kurun, ne olacak", "Kurdum yine. Kimseye hesap verecek değilim."]] },
    { soz: "Torunum yüzme öğrenmek istiyor. Ben otuz yıldır suya girmedim.", secenek: [["Siz de girin", "Dizime kadar girdim. Yarın biraz daha."], ["Kıyıdan el sallayın", "Kıyıdan el salladım. O bağırdı: \"Dede sen de gel!\""]] },
    { soz: "Bugün torunumla yüzdük. Dipten sana bir şey çıkardım.", secenek: [["Eşiniz görse gülerdi", "Doğru, çok gülerdi. Kabuğu makineye bıraktım."], ["Havluyu unutmayın", "Havluyu unutmuşum. Nereden bildi?"]] }]),
  hava: F("Elif", 2, "kart", [
    { soz: "Üç gündür biletim var, üç gündür uçağa binemiyorum.", secenek: [["Korkmak ayıp değil", "Bunu bana ilk kez biri söyledi. Biri değil, makine."], ["Yarın bir daha dene", "Yarın bir daha deneyeceğim. Fiş öyle diyor."]] },
    { soz: "Ablamın düğünü var, on iki saat uçacağım. Ya düşerse?", secenek: [["Pilotu tanırım, iyidir", "Makine pilotu tanıyormuş. Nedense rahatladım."], ["Koridor tarafına otur", "Bileti değiştirdim, koridor tarafı oldu."]] },
    { soz: "Kapıya kadar gittim. Kapı kapandı, ben dışarıda kaldım.", secenek: [["Kapıya kadar gitmişsin", "Evet ya, dün kapıya bile gidememiştim."], ["Düğün yarın, koş", "Yarın son uçak. Bavulumu kapıya koydum."]] },
    { soz: "Bugün biniyorum. Senin fişlerin de cebimde.", secenek: [["İyi yolculuklar", "İndim! Düğüne yetiştim. Sana kart attım."], ["İnince haber ver", "Haber veriyorum: indim, dans ettik, kart yolladım."]] }]),
  koy: F("Dursun Amca", 6, "mektup", [
    { soz: "Bu fişte ne yazar bilmem. Benim okumam yazmam yok.", secenek: [["Güneş resmi çiz", "Fişte güneş vardı! Torun da gördü."], ["Kocaman DURSUN yaz", "Torun okudu: fişte benim adım yazıyormuş."]] },
    { soz: "Torun bana harf öğretiyor. Hadi, bir harf de sen yaz.", secenek: [["A", "A harfini bildim! Ağzını açmış adam gibi."], ["D, Dursun'un D'si", "D harfi benimmiş. Göbeği var, bana benziyor."]] },
    { soz: "Bugün bakkalın tabelasını okudum. \"Bakkal\" yazıyormuş!", secenek: [["Aferin Dursun Amca", "Fişi kendim okudum. Torun yardım etmedi."], ["Sıra gazetede", "Gazeteyi aldım. Başlığı öğlene kadar okudum."]] },
    { soz: "Bunu ben yazdım. Yuvaya bırakayım, sen de oku.", secenek: [["Okudum, çok güzel", "Makine benim yazımı okumuş. Altmış yaşımdan sonra!"], ["Bir tane daha yaz", "Yazarım. Artık yazarım."]] }]),
};
export const HEDIYE = { kalem: "Efe'nin uğurlu kalemi", vazo: "Nazlı ile Kerem'in çiçeği", kabuk: "Halil Dede'nin deniz kabuğu", kart: "Elif'in düğün kartı", mektup: "Dursun Amca'nın ilk mektubu" };
export const yeni = () => ({ yol: {}, gun: 0, not: null }); // yol: bölge -> yazdıkların; gun: son geldiği gün; not: bu akşamki notu
const kod = (E, s) => E.subeler[s.sube].kod, adimi = (E, s) => s.fis.yol[kod(E, s)]?.length ?? 0;
// Günde en çok bir kez, bölgenin ikinci gününden sonra, günün ortasında
export function sirada(E, s) { return s.subeGun >= 2 && s.gun > s.fis.gun && adimi(E, s) < 4 && s.gunKalan < s.gunBoy * .8 && s.gunKalan > s.gunBoy * .2; }
export function uret(E, s) { const k = kod(E, s), n = adimi(E, s), a = FIS[k].adim[n], once = s.fis.yol[k]?.at(-1) ?? 0; s.fis.gun = s.gun; return { is: "not", tur: "ozel", bolge: k, adim: n, ad: FIS[k].ad, yuz: FIS[k].yuz, soz: Array.isArray(a.soz) ? a.soz[once] : a.soz, secenek: a.secenek.map(x => x[0]) }; }
export function yaz(s, m) { const k = m.bolge, Y = s.fis.yol[k] ??= [], a = FIS[k].adim[m.adim]; if (Y.length !== m.adim) return null; Y.push(m.cevap); s.fis.not = { ad: m.ad, yuz: m.yuz, soz: a.secenek[m.cevap][1], gun: s.gun }; return { yazi: m.secenek[m.cevap], hediye: Y.length === 4 ? FIS[k].hediye : null }; }
export const hediyeler = s => Object.keys(FIS).filter(k => s.fis.yol[k]?.length === 4).map(k => FIS[k].hediye);
export const saglam = m => Object.hasOwn(FIS, m.bolge) && Number.isInteger(m.adim) && !!FIS[m.bolge].adim[m.adim] && typeof m.soz === "string" && Array.isArray(m.secenek) && m.secenek.length === 2;
export function dogrula(x) { const y = yeni(); if (!x || typeof x !== "object") return y; for (const k in FIS) if (Array.isArray(x.yol?.[k])) y.yol[k] = x.yol[k].filter(c => c === 0 || c === 1).slice(0, 4); y.gun = Number.isFinite(x.gun) && x.gun >= 0 ? x.gun : 0; const n = x.not; if (n && typeof n.soz === "string" && typeof n.ad === "string" && Number.isInteger(n.yuz) && Number.isFinite(n.gun)) y.not = { ad: n.ad, yuz: n.yuz, soz: n.soz, gun: n.gun }; return y; }
