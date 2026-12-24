// İcatlar: ATM'nin içindeki insanın makineye gizlice eklediği şeyler. Sayılar icat-kural.js'te
export const ISLER = [{ kod: "el", ad: "El işi", ne: "Kes, dik, süsle" }, { kod: "soz", ad: "Söz", ne: "Ne diyeceğini yaz" }, { kod: "tamir", ad: "Tamir", ne: "Vida, boru, motor" }];
export const KIME = { ogrenci: "Öğrenciler", esnaf: "Esnaf", yasli: "Yaşlılar", cocuk: "Çocuklar", yolcu: "Yolcular" };
// uyum: 3 tam onlara göre, 2 iyi gider, 1 olsa da olur, 0 yanlış seçim. is: 6 emeğin en iyi dağılımı (el işi, söz, tamir); ipucu bunu düz sözle anlatır
const F = (ad, makine, bolge, is, uyum, ipucu, sev, olmaz, der) => ({ ad, makine, bolge, is, uyum, ipucu, sev, olmaz, der });
export const FIKIRLER = {
  cay: F("Çay", "Çay veren ATM", 0, [2, 1, 3], { esnaf: 3, yasli: 2, ogrenci: 2, yolcu: 1, cocuk: 0 }, "Semaver su kaçırmasın, bardağı düzgün dursun. Az laf yeter.", "Dükkânı bırakmadan çayımı aldım.", "Ben çay sevmiyorum ki. Süt yok mu?", ["Çayını almayı unutma", "Şeker yan gözde"]),
  fal: F("Kahve falı", "Fal bakan ATM", 0, [1, 4, 1], { ogrenci: 3, yasli: 2, esnaf: 1, yolcu: 1, cocuk: 0 }, "Falı fal yapan sözdür. Gerisi bir fincan.", "\"Sınavdan yüksek alacaksın\" dedi. İnandım!", "Fal ne demek? Fincanda bir şey göremedim.", ["Fincanda bir yol görünüyor", "Üç vakte kadar haber var"]),
  fikra: F("Fıkra", "Fıkra anlatan ATM", 0, [1, 3, 2], { esnaf: 3, ogrenci: 2, cocuk: 2, yasli: 1, yolcu: 0 }, "İyi söz ister. Bir de doğru anda gülen bir makine.", "Müşteriye anlattım, o da güldü. Satış yaptım!", "Uçağım kalkıyor, fıkranın sonunu bekleyemem.", ["Bir fıkra ister misin?", "Bunu daha önce anlatmış mıydım?"]),
  sarki: F("Şarkı", "Şarkı çalan ATM", 1, [1, 2, 3], { ogrenci: 3, yasli: 2, cocuk: 2, esnaf: 1, yolcu: 0 }, "Motor döner, müzik çıkar. Sözleri de unutma.", "Okula giderken bu şarkıyı söyledik.", "Anonsu duyamadım, uçağı kaçırıyordum.", ["Bu şarkı sana gelsin", "Nakaratı birlikte söyleyelim"]),
  masal: F("Masal", "Masal anlatan ATM", 1, [3, 3, 0], { cocuk: 3, yasli: 2, yolcu: 2, ogrenci: 1, esnaf: 0 }, "Güzel bir masal, güzel kuklalar. Motor istemez.", "Ejderha ATM'nin içinde mi yaşıyor?", "Kasada müşteri bekliyor, masal dinleyemem.", ["Bir varmış, bir yokmuş", "Masalın sonu yarın"]),
  uyandir: F("Çalar saat", "Uyandıran ATM", 1, [1, 1, 4], { ogrenci: 3, yolcu: 2, esnaf: 2, yasli: 1, cocuk: 0 }, "Saat dediğin şaşmaz. İşin çoğu tamir.", "İlk derse ilk kez zamanında gittim.", "Beni uykumdan uyandırdı. Ağladım.", ["Günaydın, geç kalma", "Horoz bugün erkenci"]),
  dondurma: F("Dondurma", "Dondurma veren ATM", 2, [3, 0, 3], { cocuk: 3, ogrenci: 2, yolcu: 2, esnaf: 1, yasli: 0 }, "Kolu iyi çevir, külahı iyi sar. Söze gerek yok.", "İki top koydu! Biri çilekli.", "Dişim sızladı. Bana sıcak bir şey lazım.", ["Külahını düz tut", "Bugün çilekli var"]),
  cicek: F("Çiçek", "Çiçek veren ATM", 2, [4, 1, 1], { yasli: 3, ogrenci: 2, cocuk: 1, yolcu: 1, esnaf: 0 }, "Bu iş el ister. Buketi güzel bağla.", "Bana en son çiçeği rahmetli eşim almıştı.", "Çiçeği nereye koyayım, tezgâhta yer yok.", ["Bu çiçek senin", "Suyunu her sabah değiştir"]),
  foto: F("Fotoğraf", "Fotoğraf çeken ATM", 3, [1, 1, 4], { yolcu: 3, ogrenci: 2, cocuk: 1, yasli: 1, esnaf: 0 }, "Körük, mercek, flaş: neredeyse hepsi tamir işi.", "Tatilin en güzel fotoğrafı ATM'den çıktı.", "Gözüm kapalı çıkmış. Bunu vitrine koyamam.", ["Gülümse, çekiyorum", "Bir tane de yandan"]),
  hava: F("Hava durumu", "Havayı bilen ATM", 3, [2, 1, 3], { yolcu: 3, esnaf: 2, yasli: 2, cocuk: 1, ogrenci: 0 }, "Rüzgâr gülü dönsün, horoz güzel dursun. Kısa konuşsun.", "\"Şemsiyeni al\" dedi, iyi ki almışım.", "Havaya pencereden de bakıyorum.", ["Şemsiyeni yanına al", "Öğleden sonra güneş var"]),
  atki: F("Atkı", "Atkı ören ATM", 4, [5, 0, 1], { cocuk: 3, yasli: 2, yolcu: 2, esnaf: 1, ogrenci: 0 }, "Örgü el işidir. Şişler dönsün yeter.", "Atkım kırmızı! Boynum hiç üşümüyor.", "Annem de örüyor, dolap atkı doldu.", ["Bir ilmek daha, bitiyor", "Boynunu sıcak tut"]),
  dert: F("Dert dinleme", "Dert dinleyen ATM", 4, [1, 5, 0], { yasli: 3, esnaf: 2, ogrenci: 2, yolcu: 1, cocuk: 0 }, "Doğru sözü bulmak zor. Bütün iş orada.", "Kaç yıldır kimse beni bu kadar dinlemedi.", "Benim derdim yok ki. Oyun yok mu?", ["Anlat, dinliyorum", "Geçer. Yarın yine gel"]),
};
// Havaya göre o gün çok tutan ve tutmayan icatlar. Akşam deftere yarının havası yazılır
export const HAVADA = {
  yagmur: { ne: "yağmur var", sever: ["cay", "hava", "dert"], sevmez: ["dondurma"], soz: "Yağmurdan kaçan ATM'nin altına giriyor." },
  kar: { ne: "kar var", sever: ["cay", "atki", "masal"], sevmez: ["dondurma", "cicek"], soz: "Karda herkesin eli üşüyor." },
  ruzgar: { ne: "rüzgâr var", sever: ["fikra", "sarki", "hava"], soz: "Rüzgâr sesi uzağa taşıyor." },
  sis: { ne: "sis var", sever: ["cay", "fal", "masal"], soz: "Siste kimse uzağa gitmiyor." },
  bulutlu: { ne: "hava kapalı", sever: ["fal", "dert"], soz: "Kapalı havada insanın canı sıkılıyor." },
  marti: { ne: "deniz güzel", sever: ["dondurma", "foto"], soz: "Deniz günü, herkes sahilde." },
  gokkusagi: { ne: "gökkuşağı var", sever: ["foto", "cicek"], soz: "Herkes sokağa çıkmış, gökyüzüne bakıyor." },
};
// Açılışta tabelayı kaldıranların sözü. Her puanın tek sebebi var, söz o sebebi söyler (en çok 60 harf)
export const JURI_SOZ = {
  iyiUyum: "Bunu bizim için yapmış, belli.", ehUyum: "Fena değil ama bana göre sayılmaz.", tekrar: "Bunun aynısını geçen gün de görmüştük.",
  tamIs: ["Ne eksik ne fazla, her şey yerinde.", "Eli yüzü düzgün iş olmuş."], az: ["El işi az kalmış, parçalar sallanıyor.", "Söz az kalmış, ne dediğini anlamadım.", "Tamir az kalmış, içinden ses geliyor."],
  emek: ["Yarım bırakılmış gibi duruyor.", "Biraz daha uğraşsa daha iyi olurdu.", "Çok uğraşmış, her yerinden belli."], puruz: ["Hiç takılmadı, saat gibi çalışıyor.", "İki kere denedim, birinde takıldı.", "Üç kere bozuldu, üç!"],
};
// Bölgenin tabela kaldıranları: ilki kime yaptıysan onlardan biridir, öbür üçü burada oturanlardır
export const JURI = [["bakkal", "berber", "firin", "asci", "okul", "park"], ["saatci", "cicekci", "terzi", "bufe", "lokanta"], ["iskele", "balikci", "dondurma", "plaj"], ["taksici", "otel", "dishat", "otopark", "ichat"], ["muhtar", "degirmen", "saglik", "kooperatif", "yayla"]];
export const KIMDEN = { ogrenci: { ad: "Öğrenci", ust: "#3f6f9c", pan: "#3a4350", sac: "#241a17", ten: "#d49a70", stil: "dik", canta: "#d5503b" }, esnaf: { ad: "Esnaf", ust: "#a83e32", pan: "#4a4038", sac: "#5b4636", ten: "#e3ab84", stil: "kisa", biyik: 1, gobek: 1 }, yasli: { ad: "Komşu teyze", ust: "#7d5a94", pan: "#4a4038", sac: "#ded8ce", ten: "#efc0a0", stil: "topuz", gozluk: 1, etek: "#5b3b73" }, cocuk: { ad: "Çocuk", ust: "#f2c14e", pan: "#3f6f9c", sac: "#7a4322", ten: "#edc0a0", stil: "cifte", toka: "#d5503b", en: .8 }, yolcu: { ad: "Yolcu", ust: "#4f8f6a", pan: "#5b5146", sac: "#3a2a22", ten: "#b97a52", stil: "kut", kirpik: 1, canta: "#8c4a2a" } };
// Meraklı sayısı büyüdükçe ATM'nin ünü
export const UNVAN = [[0, "Sıradan bir ATM"], [25, "Sokağın konuştuğu ATM"], [80, "Mahallenin gururu"], [180, "Şehrin merak ettiği ATM"], [400, "Gazeteye çıkan ATM"], [800, "Dünyanın en insan ATM'si"]];
// Banka da duyar: 1., 3., 5. ve 8. icattan sonra gelen faks. İlki yapılan icadı anlatır
const FAKS_ILK = { cay: ["ATM'den çay aldığını", "Bizim makinede çay yok."], fal: ["ATM'de falına baktırdığını", "Bizim makine fal bakmaz."], fikra: ["ATM'den fıkra dinlediğini", "Bizim makine fıkra bilmez."], sarki: ["ATM'den şarkı dinlediğini", "Bizim makine şarkı çalmaz."], masal: ["ATM'den masal dinlediğini", "Bizim makine masal bilmez."], uyandir: ["ATM'nin onu uyandırdığını", "Bizim makinede alarm yok."], dondurma: ["ATM'den dondurma aldığını", "Bizim makinede dondurma yok."], cicek: ["ATM'den çiçek aldığını", "Bizim makinede çiçek yok."], foto: ["ATM'de resim çektirdiğini", "Bizim makinede kamera yok."], hava: ["ATM'den havayı öğrendiğini", "Bizim makine havayı bilmez."], atki: ["ATM'den atkı aldığını", "Bizim makine örgü örmez."], dert: ["ATM'yle dertleştiğini", "Bizim makine dert dinlemez."] };
const FAKS = { 3: [["faks", "ATM'nin önünde kalabalık var ama para çeken yok. Sebebini yazın."], ["sen", "\"Arıza yok\" yazdım. Doğru, arıza yok."]], 5: [["faks", "Öbür şubeler de aynı makineden istiyor. Bu hangi model?"], ["sen", "O model benim. Bunu yazamam."]], 8: [["faks", "Yapay zekâmız kendi kendine huy edinmiş. Kim öğretti?"], ["sen", "Kimse öğretmedi, insan zaten böyle."]] };
export const faks = (n, fikir) => n === 1 ? [["faks", `Müşteri ${FAKS_ILK[fikir].join(" yazmış. ")}`], ["sen", "\"Yazım hatası olmuş\" diye cevap yazdım."]] : FAKS[n];
