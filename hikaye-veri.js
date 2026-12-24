// Oyunun bütün yazılı içeriği: saf veri, kural bilmez. Hikâyenin denetimi test/hikaye-veri.test.js. Baştan sona okumak için: node araclar/hikaye-oku.js
export * from "./is-veri.js";
// Kira sahibinin kodu = haritadaki yer anahtarı = ekonomi.json atmler[].sahip. "cayci" hem mahalledeki kahvenin hem sahildeki çay bahçesinin sahibi Hasan.
export const KISILER = {
  sen: "Sen", faks: "Banka, faks", sahip: "Yeni sahip, faks", cayci: "Çaycı Hasan", derya: "Derya", riza: "Pilot Rıza", anne: "Annen Hatice", mudur: "Genel Müdür", mufettis: "Müfettiş", yeni: "Yeni gelen",
  tolga: "Tolga", selim: "Selim", ece: "Ece", nermin: "Nermin", zeliha: "Zeliha",
  talip: "Talip", cetin: "Çetin", tuncer: "Tuncer", kutucu: "Takım elbiseli adam",
  bakkal: "Bakkal Nuri", okul: "Kantinci Sevim", firin: "Fırıncı Zehra", park: "Bekçi Cemal", berber: "Berber Kemal", asci: "Aşçı Bahri", tezgah: "Tezgâhçı Şerif", emlakci: "Emlakçı Sedat",
  saatci: "Saatçi Vahit", cicekci: "Çiçekçi Nazlı", lokanta: "Lokantacı Mesut", belediye: "Memur Fahri", terzi: "Terzi Nihat", bufe: "Büfeci Şenol", kuafor: "Kuaför Levent", magaza: "Mağazacı Suna",
  iskele: "Kaptan Yusuf", balikci: "Balıkçı İdris", dondurma: "Dondurmacı Perihan", plaj: "Cankurtaran Cem",
  ichat: "Güvenlik Sami", taksici: "Taksici Orhan", otopark: "Otoparkçı Turgut", otel: "Otelci Mualla", dishat: "Gümrükçü Meral", bufeci: "Büfeci Kadir", butik: "Butikçi Handan",
  muhtar: "Muhtar Satılmış", degirmen: "Değirmenci Hamdi", saglik: "Ebe Hacer", kooperatif: "Emine Hala", yayla: "Çoban Durmuş", kahveci: "Kahveci Rasim",
  postaci: "Postacı Şükrü", muzeyyen: "Müzeyyen Teyze", calgici: "Çalgıcı Rüştü", gulbahar: "Temizlikçi Gülbahar", gazeteci: "Gazeteci Aslı", yonetmen: "Yönetmen Suat", dekont: "Kedi",
};
// Kapıyı kim açar: kira sahibi olmayan yerler ve anahtarı kişisinden farklı olanlar. Burada yoksa kapının anahtarı kişinin kodudur
export const KAPIDA = {
  mahalle: { kahve: "cayci", lokanta: "asci", dolap: "tezgah", ev: "emlakci" },
  meydan: { kahve: "cayci", berber: "kuafor", dolap: "magaza", ev: "emlakci" },
  sahil: { dolap: "magaza", ev: "emlakci" },
  hava: { bufe: "bufeci", dolap: "butik" },
  koy: { kahve: "kahveci", dolap: "tezgah", ev: "emlakci" },
};
export const GORUNUS = {
  // Kredi masasına gelip başka yerde görünmeyenler
  talip: { ust: "#3f8f86", pan: "#3a4350", sac: "#8c3f22", ten: "#e3ab84", stil: "kivircik", sakal: 1 }, cetin: { ust: "#8a63a8", pan: "#3a4350", sac: "#241a17", ten: "#b97a52", stil: "dik" }, tuncer: { ust: "#5b8c4a", pan: "#4a4038", sac: "#6e3f22", ten: "#d49a70", stil: "kisa", sakal: 1, sapka: "#a08355" }, kutucu: { ust: "#26323a", pan: "#26323a", sac: "#1d1714", ten: "#efc0a0", stil: "kisa", gozluk: 1 },
  selim: { ust: "#d98a2b", pan: "#3a4350", sac: "#241a17", ten: "#b97a52", stil: "dik", sakal: 2 },
  zeliha: { ust: "#5b8c4a", pan: "#4a4038", sac: "#3a2419", ten: "#c98a62", stil: "kivircik", kirpik: 1, goz: "#6b4a2c", ruj: "#a8483f", burun: "genis" },
  anne: { ust: "#a8547a", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "topuz", kirpik: 1, gozluk: 1, etek: "#5b3b73", gobek: .5 },
  riza: { ust: "#fbf3e2", pan: "#26323a", sac: "#5b4636", ten: "#d49a70", stil: "kisa", sakal: 2, kiris: 1, sapka: "#26323a" },
  bakkal: { ust: "#2f7d5b", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "kel", biyik: 1, gobek: 1, gozluk: 1 },
  okul: { ust: "#c76a8a", pan: "#44506b", sac: "#4a2c20", ten: "#edc0a0", stil: "kut", kirpik: 1, gozluk: 1 },
  firin: { ust: "#fbf3e2", pan: "#8c4a2a", sac: "#b5562b", ten: "#edc0a0", stil: "topuz", kirpik: 1, etek: "#c67a2c", gobek: .5 },
  park: { ust: "#4b6b3a", pan: "#39312b", sac: "#2b201c", ten: "#c98a62", stil: "kisa", biyik: 1, sapka: "#38522b" },
  berber: { ust: "#8fb7c9", pan: "#26323a", sac: "#1d1714", ten: "#d49a70", stil: "dik", biyik: 1, kalin: 1 },
  asci: { ust: "#fbf3e2", pan: "#5b5146", sac: "#3a2a22", ten: "#e6b08c", stil: "kisa", gobek: 1, sapka: "#fbf3e2" },
  tezgah: { ust: "#7d5a94", pan: "#2f3a44", sac: "#241a17", ten: "#a9683f", stil: "kivircik", canta: "#c9a13b" },
  emlakci: { ust: "#c9a13b", pan: "#4b3a2e", sac: "#2b201c", ten: "#e3ab84", stil: "kisa", biyik: 1, gozluk: 1 },
  saatci: { ust: "#5b4636", pan: "#3a3a3a", sac: "#ded8ce", ten: "#efc0a0", stil: "kisa", biyik: 1, gozluk: 1, kiris: 1 },
  cicekci: { ust: "#e87fa0", pan: "#4f7f74", sac: "#6e3f22", ten: "#d49a70", stil: "uzun", kirpik: 1, etek: "#4f7f74" },
  lokanta: { ust: "#a83e32", pan: "#2f3a44", sac: "#241a17", ten: "#c98a62", stil: "kel", sakal: 1, gobek: 1 },
  belediye: { ust: "#9aa7b0", pan: "#3a4350", sac: "#7a4322", ten: "#edc0a0", stil: "kisa", gozluk: 1, canta: "#4b3a2e" },
  terzi: { ust: "#5b3b73", pan: "#26323a", sac: "#8d8880", ten: "#e6b08c", stil: "kivircik", biyik: 1, atki: "#f2c14e" },
  bufe: { ust: "#d5503b", pan: "#4a4038", sac: "#3a2a22", ten: "#d9a27c", stil: "dik", gobek: .5 },
  kuafor: { ust: "#26323a", pan: "#26323a", sac: "#f0d9a8", ten: "#efc0a0", stil: "dik", kupe: "#f2c14e" },
  magaza: { ust: "#2f9e8f", pan: "#2f3a44", sac: "#241a17", ten: "#c98a62", stil: "kut", kirpik: 1, ruj: "#a33a52" },
  iskele: { ust: "#1f3f63", pan: "#fbf3e2", sac: "#ded8ce", ten: "#c98a62", stil: "kisa", sakal: 1, sapka: "#26323a" },
  balikci: { ust: "#e9c65a", pan: "#3f6f9c", sac: "#5b4636", ten: "#b97a52", stil: "kisa", sakal: 2, bere: "#2f4f6b", kenar: "#223b52" },
  dondurma: { ust: "#f2b8b0", pan: "#c76a8a", sac: "#b5562b", ten: "#edc0a0", stil: "kivircik", kirpik: 1, etek: "#e87fa0" },
  plaj: { ust: "#d5503b", pan: "#d5503b", sac: "#c9a13b", ten: "#b97a52", stil: "uzun", en: 1.1 },
  ichat: { ust: "#26323a", pan: "#26323a", sac: "#1d1714", ten: "#d9a27c", stil: "kisa", kalin: 1, en: 1.14 },
  taksici: { ust: "#f2c14e", pan: "#3a3a3a", sac: "#8d8880", ten: "#d49a70", stil: "kisa", biyik: 1, gobek: 1, sapka: "#5b4636" },
  otopark: { ust: "#d98a2b", pan: "#3a4350", sac: "#2b201c", ten: "#e3ab84", stil: "kel", sakal: 2 },
  otel: { ust: "#8c2f2a", pan: "#26323a", sac: "#ded8ce", ten: "#efc0a0", stil: "topuz", kirpik: 1, kupe: "#fbf3e2", etek: "#26323a" },
  dishat: { ust: "#3b655c", pan: "#26323a", sac: "#3a2a22", ten: "#e8b795", stil: "at", kirpik: 1, gozluk: 1 },
  bufeci: { ust: "#4f8fa8", pan: "#4a4038", sac: "#5b4636", ten: "#e6b08c", stil: "kivircik", biyik: 1 },
  butik: { ust: "#26323a", pan: "#26323a", sac: "#8d8880", ten: "#edc0a0", stil: "kut", kirpik: 1, ruj: "#a83a48", kupe: "#f2c14e", atki: "#c9a13b" },
  muhtar: { ust: "#a08355", pan: "#4b3a2e", sac: "#ded8ce", ten: "#c98a62", stil: "kisa", biyik: 1, gobek: 1, sapka: "#4b3a2e" },
  degirmen: { ust: "#fbf3e2", pan: "#a08355", sac: "#ded8ce", ten: "#e8b795", stil: "dik", biyik: 1, en: 1.12 },
  saglik: { ust: "#fbf3e2", pan: "#4f8fa8", sac: "#7a4322", ten: "#d49a70", stil: "topuz", kirpik: 1, canta: "#d5503b" },
  kooperatif: { ust: "#7d5a94", pan: "#4a4038", sac: "#8d8880", ten: "#e3ab84", stil: "topuz", gozluk: 1, etek: "#5b3b73", gobek: .5 },
  yayla: { ust: "#8c6a45", pan: "#5b5146", sac: "#4a3126", ten: "#b97a52", stil: "kivircik", sakal: 1, bere: "#a83e32", kenar: "#7a2f28" },
  kahveci: { ust: "#4f7f74", pan: "#3a3a3a", sac: "#3a2a22", ten: "#d9a27c", stil: "kel", biyik: 1 },
  postaci: { ust: "#3f6f9c", pan: "#1f3f63", sac: "#8d8880", ten: "#e6b08c", stil: "kisa", biyik: 1, sapka: "#1f3f63", canta: "#8c4a2a" },
  muzeyyen: { ust: "#8a63a8", pan: "#3a4350", sac: "#fbf3e2", ten: "#efc0a0", stil: "topuz", gozluk: 1, etek: "#7a5568", kiris: 1 },
  calgici: { ust: "#a83e32", pan: "#2b201c", sac: "#241a17", ten: "#a9683f", stil: "uzun", biyik: 1, atki: "#f2c14e" },
  yeni: { ust: "#c9a13b", pan: "#3a4350", sac: "#7a4322", ten: "#e8b48f", stil: "dik", canta: "#8c4a2a" },
  yonetmen: { ust: "#26323a", pan: "#5b4636", sac: "#8d8a86", ten: "#d9a27c", stil: "uzun", sakal: 1, gozluk: 1, sapka: "#a83e32" },
  gazeteci: { ust: "#c9a13b", pan: "#26323a", sac: "#241a17", ten: "#d9a27c", stil: "kut", kirpik: 1, gozluk: 1, ruj: "#a83a48", canta: "#8c4a2a" },
  gulbahar: { ust: "#2f9e8f", pan: "#2f6f68", sac: "#2b201c", ten: "#c98a62", stil: "at", kirpik: 1, bere: "#f2c14e", kenar: "#c9a13b" },
};

// ---- Hikâye tek çizgi: banka "makinelerimiz yapay zekâ" der, hepsinin içinde insan saklıdır. Her yerde böyle bir kişiyle tanışırsın; ya yardım edersin ya bankanın dediğini yaparsın
// Karar bayrağı "yardim_kişi" ya da "zarar_kişi". soz: "Şimdiye kadar" sayfasındaki tek cümle; baris: önce zarar verip kendi bankanda gönlünü aldıysan, yok: karar vermeden geçtiysen
export const TEMEL = "Banka \"makinelerimiz yapay zekâ\" diyor. İçlerinde insan var, biri de sensin.";
export const BOLUMLER = [
  { ad: "Kutudaki adam", bolge: "mahalle", kisi: "cayci", soz: { yardim: "Hasan'ın listesini vermedin, eski borçlar silindi gitti.", zarar: "Hasan'ın listesini verdin, banka kapı kapı borç topladı.", baris: "Hasan'ın listesini verdin, sonra gönlünü aldın.", yok: "Hasan'ın listesini istediler, cevap vermeden gittin." } },
  { ad: "Kuledeki saatçi", bolge: "meydan", kisi: "saatci", soz: { yardim: "\"Saat doğru\" yazdın, Vahit kulede kaldı.", zarar: "\"Geri kalıyor\" yazdın, Vahit'i kuleden indirdiler.", baris: "Vahit'i işinden ettin, sonra gönlünü aldın.", yok: "Vahit'i kuleden indireceklerdi, cevap vermeden gittin." } },
  { ad: "Makinenin sesi", bolge: "sahil", kisi: "derya", soz: { yardim: "Derya'nın sesini vermedin, işinde kaldı.", zarar: "Derya'nın sesini yolladın, işten çıkardılar.", baris: "Derya'nın sesini yolladın, sonra gönlünü aldın.", yok: "Derya'nın sesini istediler, cevap vermeden gittin." } },
  { ad: "Uyumayan pilot", bolge: "hava", kisi: "riza", soz: { yardim: "Pilot Rıza'ya otel parası verdin, sonunda uyudu.", zarar: "Rıza'ya otel parası vermedin, uçağı yanlış şehre indirdi.", baris: "Rıza'yı uykusuz uçurdun, sonra yatak aldın.", yok: "Pilot Rıza uykusuzdu, cevap vermeden gittin." }, ek: "Banka da gerçek yapay zekâ alacağını duyurdu." },
  { ad: "Annemin köyü", bolge: "koy", kisi: "anne", soz: { yardim: "Yalan raporu yazmadın, köy şubesi açık kaldı.", zarar: "Yalan rapor yazdın, köy şubesi kapandı.", baris: "Köy şubesini kapattırdın, sonra köyden özür diledin.", yok: "Köy şubesi raporuna cevap vermeden gittin." } },
  { ad: "Faksları yazan", soz: "Faksları Genel Müdür yazıyormuş. Banka satıldı, kovuldunuz, köy şubesi sana kaldı." },
  { ad: "Kapağı olmayan banka", soz: "Köy'de kapaksız bankanı açtın." },
];
// kapi varsa o binada ünlem durur, yoksa kendiliğinden açılır. "sabah": yeni yere varınca genelgeden önce. Harita sahneleri buradaki sırayla, akşam başına bir tane gelir
const SN = (ad, bolge, yer, kosul, satirlar, ek) => ({ ad, bolge, yer, kosul, satirlar, ...ek });
const KARAR = (kim, ...x) => ({ sonra: x, yok: ["yardim_" + kim, "zarar_" + kim] });
export const SAHNELER = [
  // 1. Kutudaki adam: Çaycı Hasan
  SN("ilk", "mahalle", "acilis", {}, [["faks", "Müşteri tutarı yazar, parayı sen ver. Sesin duyulmasın. Öksürük dâhil."], ["sen", "Anlaşıldı. Yani, bip."]]),
  SN("cayci", "mahalle", "harita", {}, [["cayci", "Ben Hasan, çaycı. Senden önce o ATM'de on bir yıl ben oturdum."], ["cayci", "Banka sokağa beş ATM istiyor, her birine bir adam. Paran oldukça kur."]], { etki: { sir: 1 } }),
  SN("m_karar", "mahalle", "harita", { atm: 2, ...KARAR("cayci", "cayci") }, [["faks", "Hasan'ın sildiği borçların listesini bul, yolla."], ["cayci", "Komşuların borcunu sildim, kovdular. Yollarsan kapılarına dayanırlar."]], { kapi: "kahve", secim: [
    { yazi: "Listeyi yolla (+60)", satirlar: [["cayci", "Bakkal Nuri de o listede. Yüzüne nasıl bakacağım şimdi?"]], etki: { para: 60, kir: 1, bayrak: "zarar_cayci" } },
    { yazi: "\"Liste yok\" yaz", satirlar: [["faks", "Liste yoksa alacak da yok."], ["cayci", "Hay yaşa evladım! Çaylar benden."]], etki: { hatir: 1, bayrak: "yardim_cayci", dost: { cayci: 2 } } }] }),
  SN("m_sonuc_a", "mahalle", "harita", { atm: 3, sonra: ["cayci"], bayrak: ["zarar_cayci"] }, [["cayci", "Kapı kapı dolaşıp borçları topladılar."], ["cayci", "Herkes benden biliyor, bugün topu topu iki çay sattım."]], { kapi: "kahve" }),
  SN("m_sonuc_b", "mahalle", "harita", { atm: 3, sonra: ["cayci"], bayrak: ["yardim_cayci"] }, [["cayci", "Listeyi bulamadılar, çay da vermedim."], ["cayci", "Sana var ama. Otur, soğumasın."]], { kapi: "kahve" }),
  SN("m_veda", "mahalle", "harita", { atm: 5, acik: 0, sonra: ["cayci"], yok: ["zarar_cayci"] }, [["cayci", "Beş ATM tamam, sırada Meydan var."], ["cayci", "Saat kulesinde Vahit var, dört çay borcunu hatırlat."]], { kapi: "kahve" }),
  SN("m_veda_z", "mahalle", "harita", { atm: 5, acik: 0, sonra: ["cayci"], bayrak: ["zarar_cayci"] }, [["cayci", "Beş ATM'yi kurmuşsun, Meydan'a gidiyormuşsun."], ["cayci", "Saat kulesinde Vahit var, onu yakma bari."]], { kapi: "kahve" }),

  // 2. Kuledeki saatçi: Vahit
  SN("d_varis", "meydan", "sabah", { subeGun: 1, acik: 1 }, [["faks", "Buraya da beş ATM. Saat kulesi de bizim, otomatik."], ["sen", "Tabii. Ben de yapay zekâyım."]]),
  SN("d_vahit", "meydan", "harita", {}, [["saatci", "Ben Vahit. Kule otomatik diyorlar ya, o benim."], ["saatci", "Kırk yıldır yelkovanı elimle itiyorum. Grip oldum, yine ittim."], ["sen", "Ben de ATM'yim. Memnun oldum."]], { kapi: "saatci", etki: { sir: 1 } }),
  SN("d_karar", "meydan", "harita", { atm: 2, ...KARAR("saatci", "d_vahit") }, [["faks", "Vahit yaşlandı. \"Geri kalıyor\" yaz, akıllı saat takalım."], ["saatci", "Geri filan kalmıyor! Öyle yazarsan beni kovarlar."]], { kapi: "saatci", secim: [
    { yazi: "\"Geri kalıyor\" yaz (+120)", satirlar: [["faks", "120 Lopa yattı."], ["saatci", "Bir dakika şaşmadı bu. Çaydanlığımı alayım."]], etki: { para: 120, kir: 1, bayrak: "zarar_saatci" } },
    { yazi: "\"Saat doğru\" yaz", satirlar: [["faks", "Yarın bakmaya birini yolluyoruz. Otobüsle."], ["saatci", "Gelsin baksın, şaşmaz bu."]], etki: { hatir: 1, bayrak: "yardim_saatci", dost: { saatci: 2 } } }] }),
  SN("d_sonuc_a", "meydan", "harita", { atm: 3, sonra: ["d_vahit"], bayrak: ["zarar_saatci"] }, [["saatci", "Beni indirip akıllı saat taktılar, ilk gün dondu."], ["saatci", "Saati yine bana soruyorlar."]], { kapi: "saatci" }),
  SN("d_sonuc_b", "meydan", "harita", { atm: 3, sonra: ["d_vahit"], bayrak: ["yardim_saatci"] }, [["saatci", "Bankanın adamı bir koluna baktı, bir kuleye."], ["saatci", "Kendininki geriymiş, kurdu gitti."]], { kapi: "saatci" }),
  SN("d_veda", "meydan", "harita", { atm: 5, acik: 1, sonra: ["d_vahit"], yok: ["zarar_saatci"] }, [["saatci", "Sahil'de ATM'lerin sesi Derya'dır, selam söyle."], ["saatci", "Hasan'a da de, dört çay borcumu unutmadım."]], { kapi: "saatci" }),
  SN("d_veda_z", "meydan", "harita", { atm: 5, acik: 1, sonra: ["d_vahit"], bayrak: ["zarar_saatci"] }, [["saatci", "Dükkâna indim, pil değiştiriyorum."], ["saatci", "Sahil'de ATM'lerin sesi Derya'dır, onu işinden etme."]], { kapi: "saatci" }),

  // 3. Makinenin sesi: Derya
  SN("s_varis", "sahil", "sabah", { subeGun: 1, acik: 2 }, [["faks", "Sahil'de ATM'ler konuşur. Yapay zekâ, öyle bilinsin."], ["sen", "\"Kartınızı alınız\" derken esnedi ama."]]),
  SN("s_derya", "sahil", "harita", {}, [["derya", "Ben Derya. \"Kartınızı alınız\" var ya, o benim."], ["derya", "Sekiz yıldır bir teşekkür eden çıkmadı."]], { kapi: "cayci", etki: { sir: 1 } }),
  SN("s_karar", "sahil", "harita", { atm: 2, para: 80, ...KARAR("derya", "s_derya") }, [["faks", "Cihaz yolladık, Derya'nın sesini kaydet. 300 Lopa, maaşından ucuz."], ["derya", "Kaydı alınca beni çıkarırlar, biliyorsun."]], { kapi: "cayci", secim: [
    { yazi: "Sesini kaydet (+300)", satirlar: [["faks", "300 Lopa yattı. Arkada martı var."], ["derya", "Sondaki \"iyi günler\" sana değildi."]], etki: { para: 300, kir: 1, bayrak: "zarar_derya" } },
    { yazi: "\"Cihaz bozuk\" yaz (-80)", satirlar: [["faks", "Cihaz sağlamdı. 80 Lopa ceza."], ["derya", "Sağlamdı tabii! Cezayı duydum, sağ ol."]], etki: { para: -80, hatir: 1, bayrak: "yardim_derya", dost: { derya: 2 } } }] }),
  SN("s_sonuc_a", "sahil", "harita", { atm: 3, sonra: ["s_derya"], bayrak: ["zarar_derya"] }, [["derya", "Beni çıkardılar, ATM'lerde kaydım konuşuyor. Martısıyla."], ["derya", "Para çektim, kendi sesim \"iyi günler\" dedi."]], { kapi: "cayci" }),
  SN("s_sonuc_b", "sahil", "harita", { atm: 3, sonra: ["s_derya"], bayrak: ["yardim_derya"] }, [["derya", "Yeni cihaza para vermediler, işim duruyor."], ["derya", "Biri ATM'ye teşekkür etti! Az kalsın \"ne demek\" diyordum."]], { kapi: "cayci" }),
  SN("s_veda", "sahil", "harita", { atm: 5, acik: 2, sonra: ["s_derya"], yok: ["zarar_derya"] }, [["derya", "Havalimanı'nda otomatik pilot var, adı Rıza."], ["derya", "Selam söyle, uyukluyorsa dürt."]], { kapi: "cayci" }),
  SN("s_veda_z", "sahil", "harita", { atm: 5, acik: 2, sonra: ["s_derya"], bayrak: ["zarar_derya"] }, [["derya", "Havalimanı'nda otomatik pilot var, adı Rıza."], ["derya", "Onu da satma bari."]], { kapi: "cayci" }),

  // 4. Uyumayan pilot: Rıza. Büyük haber burada gelir
  SN("h_varis", "hava", "sabah", { subeGun: 1, acik: 3 }, [["faks", "Paramız uçakla gider, uçağı otomatik pilot uçurur."], ["faks", "Uyumaz, yemez. Hesaplı."]]),
  SN("h_tanis", "hava", "harita", {}, [["riza", "Ben Rıza. Otomatik pilot... Ne diyordum? Ha, o benim."], ["riza", "İki gündür uyutmuyorlar, makine uyumazmış."]], { kapi: "otel", etki: { sir: 1 } }),
  SN("h_karar", "hava", "harita", { atm: 2, para: 200, ...KARAR("riza", "h_tanis") }, [["riza", "Yine uçuracaklar. Otelde oda 200 Lopa, bende yok."], ["faks", "Pilota karışmayın. Kalkış 23.40."]], { kapi: "otel", secim: [
    { yazi: "Otel parasını ver (-200)", satirlar: [["riza", "Sağ ol. Öğlenden önce kapıyı çalanı ısırırım."]], etki: { para: -200, hatir: 1, bayrak: "yardim_riza", dost: { riza: 2 } } },
    { yazi: "Para verme", satirlar: [["riza", "Canın sağ olsun, on ikinci kahveyi içeyim."]], etki: { bayrak: "zarar_riza" } }] }),
  SN("h_sonuc_a", "hava", "harita", { atm: 3, sonra: ["h_tanis"], bayrak: ["zarar_riza"] }, [["riza", "Uçağı yanlış şehre indirdim, üstüne \"hoş geldiniz\" dedim."], ["riza", "Herkes sağ salim, bir benim maaş gitti."]], { kapi: "otel" }),
  SN("h_sonuc_b", "hava", "harita", { atm: 3, sonra: ["h_tanis"], bayrak: ["yardim_riza"] }, [["riza", "On iki saat uyumuşum, yanağımda yastık izi."], ["riza", "Bir günlük maaşımı kestiler, keşke iki gün uyusaymışım."]], { kapi: "otel" }),
  SN("h_haber", "hava", "harita", { atm: 4, sonra: ["h_tanis"] }, [["faks", "Yapay zekâ ucuzladı, gerçeğini alıyoruz. İçeridekiler işten çıkacak."], ["riza", "İçeridekiler biz miyiz? Uykum açıldı."]], { kapi: "otel" }),
  SN("h_veda", "hava", "harita", { atm: 5, acik: 3, sonra: ["h_tanis"], yok: ["zarar_riza"] }, [["riza", "Hepimizi atıyorlar, sen hâlâ ATM kuruyorsun."], ["sen", "Son yer bizim köy, annemi göreceğim."]], { kapi: "otel" }),
  SN("h_veda_z", "hava", "harita", { atm: 5, acik: 3, sonra: ["h_tanis"], bayrak: ["zarar_riza"] }, [["riza", "Sıra senin köydeymiş. Onlara da mı para yok?"], ["sen", "Orada annem var."]], { kapi: "otel" }),

  // 5. Annemin köyü: Hatice
  SN("k_varis", "koy", "sabah", { subeGun: 1, acik: 4 }, [["faks", "Son yer Köy. Beş ATM de oraya."], ["sen", "Bizim köy! Annem beni müdür sanıyor."]]),
  SN("k_anne", "koy", "harita", {}, [["anne", "Oğlum! Müdür geliyor diye bütün köye söyledim."], ["sen", "Anne, ben ATM'nin içinde oturuyorum."], ["anne", "Cereyan yapar orası, yelek öreyim."]], { kapi: "kooperatif", etki: { sir: 1 } }),
  SN("k_karar", "koy", "harita", { atm: 2, ...KARAR("anne", "k_anne") }, [["faks", "\"Köy şubesine kimse gelmiyor\" yaz, kapatalım. 500 Lopa."], ["anne", "Nasıl gelmiyor? Her sabah sıra var! Öbür şube altmış kilometre."]], { kapi: "kooperatif", secim: [
    { yazi: "Raporu yaz (+500)", satirlar: [["faks", "500 Lopa yattı."], ["anne", "Yazdın demek. Yemeğin ocakta, ısıtırsın."]], etki: { para: 500, kir: 1, bayrak: "zarar_anne" } },
    { yazi: "\"Her gün sıra var\" yaz", satirlar: [["faks", "Şube açık kalsın. Para yok."], ["anne", "Aslan oğlum! Dur, Emine Hala'ya söyleyeyim."]], etki: { hatir: 1, bayrak: "yardim_anne", dost: { anne: 2 } } }] }),
  SN("k_sonuc_a", "koy", "harita", { atm: 3, sonra: ["k_anne"], bayrak: ["zarar_anne"] }, [["anne", "Şubeyi kapattılar, tabelayı da söktüler."], ["anne", "Raporu kim yazdı diyorlar, bilmem diyorum."]], { kapi: "kooperatif" }),
  SN("k_sonuc_b", "koy", "harita", { atm: 3, sonra: ["k_anne"], bayrak: ["yardim_anne"] }, [["anne", "Şube duruyor! Muhtar çuvalla un yolladı."], ["anne", "ATM'ye sığmaz dedim, dinlemedi."]], { kapi: "kooperatif" }),
  SN("k_veda", "koy", "harita", { atm: 5, sonra: ["k_anne"] }, [["faks", "Beş yer tamam. Genel Müdürlüğe gel."], ["anne", "Yeleğini giy de git, klimalıdır oralar."]], { kapi: "kooperatif" }),

  // 6. Faksları yazan: Genel Müdür. İkisi peş peşe. Bundan sonraki faksları bankayı satın alan yeni sahip yazar
  SN("son", "her", "final", { mudur: true }, [["sen", "On iki katlı binada tek adam var, o da faksın başında."], ["mudur", "Genel Müdür benim, faksları ben yazıyorum, makine sanıyorlar."], ["sen", "Hasan'ı kovan da siz misiniz?"], ["mudur", "Benim. Yerime geçsene, yirmi beş yıldır eve gitmedim."]]),
  SN("kutu", "her", "final", { mudur: true, sonra: ["son"] }, [["sahip", "Bankayı aldım. Hepiniz çıkıyorsunuz, yapay zekâ geliyor."], ["mudur", "Bu faksı ben yazmadım!"], ["sahip", "Tazminat 800 Lopa. Köy şubesiyle ATM'ler hurda, sende kalsın."], ["sen", "İyi, orada kendi bankamı açarım. Kapak yok, saklanmak yok."]], { etki: { para: 800, bayrak: "banka_acik" } }),
];

// ---- Dükkânda kısa konuşma, hikâye taşımaz. İlk dördü hep, { dost } olanlar o dostluktan sonra
export const LAFLAR = {
  cayci: ["Otur evladım, dem yeni.", "Menteşeyi yağla, gıcırtın buraya geliyor.", "Şeker bitti. Karıştır, alışırsın.", "Yüzün solmuş, bir şey ye.", { dost: 2, soz: "Bu bardak senin, çizik attım." }, { dost: 3, soz: "Tabure topal, altına karton koy." }, { dost: 5, soz: "Bana bir Bakkal Nuri selam verirdi." }, { dost: 7, soz: "Sıkışırsan kapağa üç kere vur." }, { dost: 9, soz: "Oğluma da böyle demli koyardım, olsa." }],
  bakkal: ["Ekmek taze.", "Süt akşama. Hep akşama.", "Poşet parayla.", "Bozuk var mı sende?", { dost: 3, soz: "Geçen para üstü diye sakız verdim, helal et." }, { dost: 7, soz: "Yazarım deftere, maaşta verirsin." }],
  okul: ["Zil çalacak, kaç!", "Tost bitti, öğretmenler yedi.", "ATM'ye karne sokmuşlar, hepsi zayıf.", "Sınav var, çikolata kalmadı.", { dost: 3, soz: "Sana gazoz sakladım." }],
  firin: ["Poğaça sıcak, üfle.", "Dörtten beri ayaktayım.", "Akşam ekmeği çıktı!", "Simitler bakkala gitti.", { dost: 3, soz: "İki poğaça ayırdım. Şşt." }],
  park: ["Çimlere basma!", "Düdük bozuldu, bağırıyorum artık.", "Uyuyakalmışım. Bekçiyim bir de.", "Salıncaktan inmiyor koca adam!", { dost: 3, soz: "Gece ıslık çal, kovalamayayım." }],
  berber: ["Otur, enseni alayım.", "Yanlardan alalım mı?", "Maç kaç kaç? Söyleme!", "Kolonya dökeyim, uzat elini.", { dost: 3, soz: "Sana sıra yok, geç." }],
  asci: ["Çorba sıcak, dilini yakma.", "Pilav bitiyor, çabuk!", "Kuru var, turşu benden.", "Ver tabağı, doldurayım.", { dost: 3, soz: "Pilavın altına köfte sakladım." }],
  tezgah: ["Elle bak, yeni.", "Şapka tam senlik. Biraz dar.", "Pazarlık olur. Az.", "Akşam indirimi! Akşam oldu say.", { dost: 3, soz: "İyisi arkada. Gel." }],
  emlakci: ["Metroya beş dakika. Koşarsan.", "Güneş alıyor. Yarım saat.", "Tavan alçak. Alışıyorsun.", "Bugün üç kişi sordu.", { dost: 3, soz: "Sana komisyon yok. Duymasınlar." }],
  saatci: ["Saatin geri, ver bakayım.", "Yelkovandan oldu bu kol.", "Bozuk saati atma, getir.", "Pilli o. Sok cebine.", { dost: 3, soz: "Sana saat ayırdım. Kur ama." }],
  cicekci: ["Papatya taze, sarayım mı?", "Bu solmaz. Plastik.", "Özür mü, kutlama mı?", "Suyunu değiştir, her sabah.", { dost: 3, soz: "Sana kaktüs. Sulamayı unutursun." }],
  lokanta: ["Mercimek var, kuru var.", "Garson da benim, aşçı da.", "Köşe masa boşaldı.", "Öğlen kıyametti, yeni oturdum.", { dost: 3, soz: "Senin masaya örtü serdim." }],
  belediye: ["İmza eksik. Üçüncü kat.", "Öğle arasındayım.", "Numara aldın mı?", "Mühür kurumuş, üflüyorum.", { dost: 3, soz: "Sen sıraya girme, tıklat." }],
  terzi: ["Kolunu kaldır. Öbürünü.", "Dur, iğne ağzımda.", "Paça yarım saat.", "On yıl giyersin. Kilo alma.", { dost: 3, soz: "Ceketine gizli cep diktim." }],
  bufe: ["Sucuk bitti, kaşarlı yapıyorum.", "Simit taze, çıtır çıtır.", "Bulmacayı çözdüm, kusura bakma.", "Bozuk ver, yürüsün sıra!", { dost: 3, soz: "Seninkine iki peynir koydum." }],
  kuafor: ["Modeli göster.", "Saçın yorulmuş senin.", "Dağınık moda. Şanslısın.", "Aynaya bakma. Daha değil!", { dost: 3, soz: "Sana özel fiyat. Şşt." }],
  magaza: ["Tam oldu üstüne!", "İndirim yarın bitiyor. Hep yarın.", "Kabin boş, dene.", "Bu renk açtı seni.", { dost: 3, soz: "Etiketi koparma, değiştiririz." }],
  iskele: ["Deniz çarşaf gibi.", "Vapur kaçtı. Sabah altı kırk.", "Martıya simit atma, eve gelir.", "Köşkte çay var.", { dost: 3, soz: "Düdüğü sen çal. Kısa!" }],
  balikci: ["Sabah tuttum, gözüne bak.", "Lüfer yok, istavrit var.", "Kedi yine nöbette.", "Balık ekmek yapayım mı?", { dost: 3, soz: "En irisi senin. Kedi duymasın." }],
  dondurma: ["Limonlu bitti, çilekli var.", "Üç top mu? Akıyor, ye.", "İtişmeyin, hepinize var!", "Külahı bu sabah yaptım.", { dost: 3, soz: "Külahın dibine çikolata koydum." }],
  plaj: ["Bayrak yeşil, gir.", "Kumdaki adam hâlâ uyuyor.", "Düdük çalıyorum, el sallıyorlar.", "Krem sür, akşam ağlarsın.", { dost: 3, soz: "Yorulursan kuleye çık, gölge." }],
  ichat: ["Kemer tepsiye.", "Cepte bozuk var. Ötecek.", "Su geçmez, iç gel.", "Uçak rötarlı, bana bağırıyorlar.", { dost: 3, soz: "Sen geç, tanıyorum." }],
  taksici: ["Nereye abi?", "Trafik yok, on dakika.", "Bagaj boş, at bavulu.", "Adam uçağa yetişti, bavulu bende.", { dost: 3, soz: "Taksimetreyi açmıyorum, bin." }],
  otopark: ["Nereye koymuştunuz arabayı?", "İlk beş dakika bedava.", "Fişi kaybetme, yenisi yok.", "Şu kırmızı üç yıldır duruyor.", { dost: 3, soz: "Duba koydum, orası senin." }],
  otel: ["Manzaralı oda var. Otoparka bakıyor.", "Kahvaltı dokuzda biter. Dokuz!", "Yastık sert mi, yumuşak mı?", "Son odayı verdim.", { dost: 3, soz: "Lobideki koltuk senin, uzan." }],
  dishat: ["Bildireceğin bir şey var mı?", "Peynir geçmez.", "Damgayı ters basmışım. Ver.", "Dört dilde \"hayır\" dedim.", { dost: 3, soz: "Vardiya bitince kahve içelim." }],
  bufeci: ["Dürüm otuz iki. Uçakta elli.", "Az önce sardım.", "Rötar var, herkes burada.", "Son çağrı! Paketledim, koş.", { dost: 3, soz: "Sana çalışan fiyatı." }],
  butik: ["Ellemeden bakalım lütfen.", "Bu renk yalnız bizde.", "Fiyatı mı? Önce otur.", "El yapımı. Dikişine bak.", { dost: 3, soz: "Sana indirim. Yüzde iki." }],
  muhtar: ["Nüfus yüz kırk iki. Seninle kırk üç.", "Yol bu yıl bitecek. Her yıl.", "Mühür evde kaldı.", "Tek adaydım, zor kazandım.", { dost: 3, soz: "Annenin tarhanası başka. Bizimki duymasın." }],
  degirmen: ["Yaşlanmadım, un bu.", "Rüzgâr yok, taş dönmüyor.", "Buğday iyi bu yıl.", "Akşama öğütürüm.", { dost: 3, soz: "İçerisi serin, sıcakta gel." }],
  saglik: ["Bir şeyin yok, su iç.", "Köyün yarısını ben doğurttum.", "Tansiyonun iyi, benimki yüksek.", "Muhtar iğneden korkar, benden duymadın.", { dost: 3, soz: "Gözünün altı mor, uyu biraz." }],
  kooperatif: ["Yemek yemedin sen, belli.", "Bal var, kaşık orada.", "Annen çorap bıraktı.", "Peynir bu sabahın.", { dost: 3, soz: "Saklambaçta bizim dolaba girerdin." }],
  yayla: ["Keçilerim geçti mi buradan?", "Yukarıda telefon çekmez. Oh!", "Sütü sıcak iç.", "Isırmaz o. Paşa, bırak adamı!", { dost: 3, soz: "Oğlağa senin adını koydum." }],
  kahveci: ["Dördüncü lazım, oturur musun?", "Çay yeni.", "Çekil ekranın önünden, maç var.", "Köyün yarısı burada.", { dost: 3, soz: "Çatlak bardak senin. Karışmaz." }],
};
// Durum sözleri: yorgunluk, uyku, ödenmeyen kira. Yavaşlığın sebebini oyuncu bunlardan anlar
export const SOZLER = {
  yorgun: ["Makine esnedi mi az önce?", "Bu ATM pek ağır.", "İçeriden horultu mu geliyor?", "Parayı uzattı, geri çekti!", "Yorulmuş bu makine."],
  halsiz: ["Ekranda \"beş dakika daha\" yazıyor.", "Uyudu bu makine.", "Yarım saattir para bekliyorum!"],
  gece_yok: ["Kapıda uyuyakaldın. Yarına kaldı.", "Gözlerin kapanıyor. Ye ya da uyu."],
  kira_bir: ["Dünkü kira kaldı. Yarın verirsin.", "Kirayı unuttun galiba.", "Kirayı yazdım deftere."],
  kira_iki: ["Kira iki akşam oldu, verelim.", "\"Yarın\" demiştin. Yarın oldu."],
  kira_kapali: ["Kira gelmedi, çektim fişi.", "Ver kirayı, takayım fişi."],
  tekrar_acildi: ["Fişi taktım, çalışıyor.", "Ödeştik, açtım ATM'yi."],
  dalga: ["Vapur boşaldı, hepsi buraya geliyor!", "Öğle arası! Herkes çıktı!", "Düğün var, takıya bozuk lazım!", "Yağmur bastırdı, saçağa doluştular!", "Maç bitti, meydan doldu!"],
};

// ---- Gece işleri: gece başına bir tane, kapıda baloncuk. once: ne oldu, ne yapacaksın. veri = motorun basla() verisi, sure ve zorluk seviyeden gelir
const GR = (kod, veren, bolge, kapi, kosul, ad, oyun, seviye, veri, once, kazandi, kaybetti, odul) => ({ kod, veren, bolge, kapi, kosul, ad, oyun, seviye, veri, once, kazandi, kaybetti, odul });
export const GOREVLER = [
  GR("posta1", "postaci", "mahalle", "park", { gun: 2 }, "Çantadan uçanlar", "kacis", 0, { topla: "mektup", hedef: 18, kovalayan: "kopek", boy: 300, varis: "POSTANE", gece: true },
    [["postaci", "Çantam yırtıldı! Mektupları topla, postaneye koş. Köpek var."]], [["postaci", "Hepsi tamam, birini köpek ısırmış."]], [["postaci", "Çoğu faturaydı zaten, yarın yine."]], { para: 20 }),
  GR("posta2", "postaci", "mahalle", "park", { gun: 3, gorev: ["posta1"] }, "Hangi apartman", "daire", 1, { ipucuSayisi: 2, ara: "gözlük", sakin: false, gorevli: "Postacı Şükrü" },
    [["postaci", "Gözlüğüm bir dairede kaldı, tarif edeyim de getir."]], [["postaci", "Gözlüğüm! Aa, sen gençmişsin."]], [["postaci", "Bu gece koklayarak dağıtırım, yarın yine."]], { para: 25 }),
  GR("posta3", "postaci", "mahalle", "park", { gorev: ["posta2"] }, "Son mektup", "saklan", 1, { polis: 1, boy: 48, esya: "çanta", varis: "BEKÇİ" },
    [["postaci", "Bekçi Cemal'in mektubu çantamda kalmış. On iki yıl!"], ["postaci", "Yüzüne bakamam, kapısına bırak da devriye görmesin."]], [["park", "Annemden mektup! On iki yıl önce yazmış."], ["park", "\"Üstüne kalın giy\" diyor."]], [["postaci", "Devriye gördüyse bir gün daha beklesin."]], { para: 30, altin: 1, hatir: 1, bayrak: "posta_tamam" }),
  GR("teyze1", "muzeyyen", "mahalle", "firin", { gun: 2 }, "Kayıp dişler", "daire", 2, { ipucuSayisi: 2, ara: "takma diş", sakin: false, gorevli: "Müzeyyen Teyze" },
    [["muzeyyen", "Dişlerim komşuda kalmış, tarif edeyim, getir yavrum."]], [["muzeyyen", "Dişlerim! Ver şuradan bir simit."]], [["muzeyyen", "Bu gece çorba içerim, yarın yine ara."]], { para: 20 }),
  GR("teyze2", "muzeyyen", "mahalle", "firin", { gorev: ["teyze1"] }, "Düğme kutusu", "eslestir", 1, { tur: "esya", hedef: [{ cesit: "dugme", adet: 20 }, { cesit: "makara", adet: 14 }], hamle: 20, kilit: 2 },
    [["muzeyyen", "Torun dikiş kutumu devirdi, düğmelerle makaraları toplayıver."]], [["muzeyyen", "Eline sağlık, yatağına da bir şey diktim."]], [["muzeyyen", "Kalsın, basan bağırır zaten."]], { para: 25, hatir: 1, dekor: { yer: "yatak", no: 1 }, bayrak: "teyze_tamam" }),
  GR("calgi1", "calgici", "meydan", "cicekci", {}, "Şapkadaki paralar", "kacis", 2, { topla: "banknot", hedef: 26, kovalayan: "zabita", boy: 380, varis: "PASAJ", gece: true },
    [["calgici", "Rüzgâr paramı uçurdu! Topla, pasaja getir. Zabıta var."]], [["calgici", "Tamam hepsi! Sen koşarken arkadan çaldım."]], [["calgici", "Uçtu gitti! Yarın şapkaya taş koyarım."]], { para: 60 }),
  GR("calgi2", "calgici", "meydan", "cicekci", { gorev: ["calgi1"] }, "Akordeon içeride", "saklan", 2, { polis: 1, boy: 54, esya: "çanta", varis: "DEPO ARKASI" },
    [["calgici", "Akordeonum zabıtanın deposunda. Arkaya getir, ışığa yakalanma."]], [["calgici", "Akordeonum! Ne çalayım? Söyleme, bir tane biliyorum."]], [["calgici", "Bu gece ıslık çalarım, yarın yine."]], { para: 65, kir: 1 }),
  GR("calgi3", "calgici", "meydan", "cicekci", { atm: 3, gorev: ["calgi2"] }, "Gecenin kazancı", "eslestir", 3, { tur: "banknot", hedef: [{ cesit: "50", adet: 20 }, { cesit: "20", adet: 20 }, { cesit: "10", adet: 14 }], hamle: 24, kilit: 3 },
    [["calgici", "Şapka taştı! Ellilik, yirmilik, onluk, ayır şunları."]], [["calgici", "Hesap tamam! Sana beste yaptım, adı \"Bip\"."]], [["calgici", "Karışık kalsın, yarın yine."]], { para: 70, altin: 1, hatir: 1, bayrak: "calgi_tamam" }),
  GR("terzi1", "terzi", "meydan", "terzi", { atm: 2 }, "Düğün sabaha", "eslestir", 2, { tur: "esya", hedef: [{ cesit: "kumas", adet: 22 }, { cesit: "dugme", adet: 18 }], hamle: 21, kilit: 3 },
    [["terzi", "Damatlık sabaha! Kumaşla düğme birbirine girdi, ayır."]], [["terzi", "Yetişti! İğnenin birini içinde unuttum galiba."]], [["terzi", "Yetişmedi, damat eşofmanla çıkacak."]], { para: 65 }),
  GR("terzi2", "terzi", "meydan", "terzi", { atm: 3, gorev: ["terzi1"] }, "Ölçü defteri", "daire", 4, { ipucuSayisi: 3, ara: "defter", sakin: true, gorevli: "Terzi Nihat" },
    [["terzi", "Ölçü defterim müşteride kaldı, kimseyi uyandırmadan getir."]], [["terzi", "Defterim! Meydanın bütün göbekleri bunda yazılı."]], [["terzi", "Göz kararı keserim, yarın gece yine."]], { para: 75, hatir: 1, bayrak: "terzi_tamam" }),
  GR("kaptan1", "iskele", "sahil", "iskele", {}, "Vapur büfesi", "eslestir", 3, { tur: "esya", hedef: [{ cesit: "cay", adet: 24 }, { cesit: "simit", adet: 22 }], hamle: 22, kilit: 3 },
    [["iskele", "Dalga büfeyi dağıttı! Çayla simidi topla, vapur kalkıyor."]], [["iskele", "Altı kırkta kalktık, ilk çayı ben içtim."]], [["iskele", "Yolcu çaysız gitti. Suratları görecektin!"]], { para: 90 }),
  GR("kaptan2", "iskele", "sahil", "iskele", { gorev: ["kaptan1"] }, "Hasan'ın çaydanlığı", "saklan", 4, { polis: 2, boy: 58, esya: "çaydanlık", varis: "İSKELE" },
    [["iskele", "Çaydanlık delindi, Hasan'ınkini ödünç alıyoruz. Haberi yok."], ["iskele", "İskeleye getir, iki devriyeye görünme."]], [["cayci", "Evladım, çaydanlık niye vapurda? Söyleseydiniz getirirdim."]], [["iskele", "Bugün oralet içsinler, yarın gece yine."]], { para: 100, kir: 1 }),
  GR("kaptan3", "iskele", "sahil", "iskele", { atm: 3, gorev: ["kaptan2"] }, "Martı grevi", "kacis", 4, { topla: "simit", hedef: 44, kovalayan: null, boy: 430, varis: "VAPUR", gece: false },
    [["iskele", "Simit bitti, martılar küstü! Yoldakileri topla, vapura getir."]], [["iskele", "Martılar döndü, bir turistin şapkası gitti."]], [["iskele", "Martısız kalktık, yarın yine."]], { para: 110, altin: 1, hatir: 1, bayrak: "kaptan_tamam" }),
  GR("temiz1", "gulbahar", "hava", "ichat", {}, "Kayıp eşya dolabı", "eslestir", 4, { tur: "esya", hedef: [{ cesit: "kumas", adet: 22 }, { cesit: "makara", adet: 20 }, { cesit: "dugme", adet: 16 }], hamle: 25, kilit: 4 },
    [["gulbahar", "Kayıp eşya dolabı devrildi, sabaha denetim! Ayır şunları."]], [["gulbahar", "Geçtik! Denetçi kendi şemsiyesini buldu dolapta."]], [["gulbahar", "Dolabı sırtımla tutuyorum, yarın gelmezsen yandım."]], { para: 140 }),
  GR("temiz2", "gulbahar", "hava", "ichat", { atm: 2, gorev: ["temiz1"] }, "Pilotun anahtarı", "daire", 5, { ipucuSayisi: 3, ara: "anahtar", sakin: true, gorevli: "Temizlikçi Gülbahar" },
    [["gulbahar", "Pilot Rıza'nın dolap anahtarı lojmanda, kimseyi uyandırmadan getir."]], [["riza", "Açıldı! Üniformam... bir de geçen yılki sandviçim."]], [["gulbahar", "Rıza bu gece pijamayla uçacak."]], { para: 150 }),
  GR("temiz3", "gulbahar", "hava", "ichat", { atm: 3, gorev: ["temiz2"] }, "Bahşiş kutusu", "kacis", 4, { topla: "banknot", hedef: 36, kovalayan: "hirsiz", boy: 500, varis: "TERMİNAL", gece: true },
    [["gulbahar", "Bahşiş kutumuz devrildi! Topla, terminale getir. Hırsız var."]], [["gulbahar", "Kuruşu kuruşuna! Gel, sana çay koydular."]], [["gulbahar", "Yarısı yok bunun! Yarın gece bir daha."]], { para: 160, altin: 1, hatir: 1, bayrak: "temiz_tamam" }),
  GR("coban1", "yayla", "koy", "yayla", {}, "Paşa sizi sevdi", "kacis", 4, { topla: "simit", hedef: 38, kovalayan: "kopek", boy: 540, varis: "AĞIL", gece: true },
    [["yayla", "Keçilerin simidi döküldü! Topla, ağıla koş. Köpeğim Paşa kovalar."]], [["yayla", "Keçiler doydu, Paşa hâlâ yolunu gözlüyor."]], [["yayla", "Keçiler bana küstü, yarın yine."]], { para: 190 }),
  GR("coban2", "yayla", "koy", "yayla", { atm: 2, gorev: ["coban1"] }, "Yayla çayı", "saklan", 5, { polis: 2, boy: 62, esya: "çaydanlık", varis: "YAYLA EVİ" },
    [["yayla", "Çobanlar çaysız! Çaydanlığı yayla evine götür, devriyeye görünme."]], [["yayla", "Devriye de geldi, iki bardak içti."]], [["yayla", "Çevirmişler seni ha, yarın gece yine."]], { para: 200, hatir: 1, bayrak: "coban_tamam" }),
  GR("ebe1", "saglik", "koy", "saglik", {}, "Ebenin gözlüğü", "daire", 6, { ipucuSayisi: 3, ara: "gözlük", sakin: true, gorevli: "Ebe Hacer" },
    [["saglik", "Doğum var, gözlüğüm lojmanda! Kimseyi uyandırmadan getir."]], [["saglik", "Kız oldu! Az kalsın oğlan diyordum."]], [["saglik", "Eski gözlükle hallettim, yarın yine."]], { para: 190 }),
  GR("ebe2", "saglik", "koy", "saglik", { atm: 3, gorev: ["ebe1"] }, "Bebek yolda", "kacis", 6, { topla: "cay", hedef: 60, kovalayan: null, boy: 560, varis: "DOĞUM", gece: true },
    [["saglik", "Bebek geliyor, bütün köy kapıda! Çay yola saçılmış, topla getir."]], [["saglik", "Oğlan! Babası boş bardağı karıştırıyor hâlâ."]], [["saglik", "Bebek geldi, çay gelmedi."]], { para: 220, altin: 1, hatir: 1, bayrak: "ebe_tamam" }),
];

// ---- Kendi bankanın işi: KREDİ MASASI, bölüm başına iki kişi. Hikâyedeki beş kişi masaya gelmez, onların sözü bölüm sahnesinde. Yük = (tutar + borc) / gelir. 3'e kadar ver, 6'ya kadar az, üstü olmaz. Sözü deftere uymuyorsa (yalan) bir basamak düşer
// etki: karara göre sayaç. Dönüş parası BANKA.oranlar'dan, sonucu sonraki bölümde kapıdan gelir
const KR = (kod, bolum, ad, tutar, gelir, borc, istek, not, soz, yalan, ver, az, olmaz, etki = {}) => ({ kod, bolum, ad, kim: GORUNUS[kod.replace(/\d$/, "")] || KISILER[kod.replace(/\d$/, "")] ? kod.replace(/\d$/, "") : null, tutar, gelir, borc, istek, not, soz, yalan, donus: { ver, az, olmaz }, etki });
export const KREDILER = [
  KR("degirmen", 0, "Değirmenci Hamdi", 200, 100, 0, "Değirmene kayış alacak.", "İki kez borç almış, ödemiş.", "Kayış koptu, kimseye un yok.", false, "Değirmen dönüyor, köy una bulandı.", "Ucuz kayış aldı, gıcırdıyor.", "Alamadı, köy unsuz kaldı."),
  KR("talip", 0, "Talip", 400, 50, 0, "Köye kayak merkezi açacak.", "Köye dokuz yıldır kar yağmamış.", "Bir yağsın, ikimiz de zenginiz!", false, "Kar yağmadı, göğe bakıyor.", "Kayak aldı, duvarda asılı.", "Parayı karşıdaki şubeden almış. Kar yine yok."),
  KR("berber", 1, "Berber Kemal", 300, 120, 0, "Köye ikinci dükkânını açacak.", "Mahalle'de dükkânı var, hep ödemiş.", "Köyde berber yok. Muhtara bak!", false, "Kapıda on kişi bekliyor.", "Tek koltukla açtı, boş kalmıyor.", "Açamadı, Mahalle'ye döndü."),
  KR("cetin", 1, "Çetin", 200, 100, 0, "Köye dükkân açacak.", "İki dükkân açıp kapatmış.", "Bu benim ilk dükkânım.", true, "Bu da kapandı.", "Tezgâh açtı, iyi gidiyor.", "Açamadı, sana selam vermiyor."),
  KR("dondurma", 2, "Dondurmacı Perihan", 200, 80, 40, "Köye dondurma arabası getirecek.", "40 Lopa borcu var, gününde ödüyor.", "Köyde yok, kapışırlar.", false, "Bütün köy sırada.", "Küçük araba aldı, öğlene bitiyor.", "Araba gelmedi, çocuklar yola bakıyor."),
  KR("tezgah", 2, "Tezgâhçı Şerif", 300, 90, 30, "Toptan ayakkabı alacak.", "30 Lopa borcu duruyor.", "Bu sefer tutacak, bak gör.", false, "Elinde kaldı. Hepsi 45 numara.", "Yirmi çift aldı, hepsini sattı.", "Alamadı, eski malı satıyor."),
  KR("cicekci", 3, "Çiçekçi Nazlı", 200, 110, 0, "Köye sera kuracak.", "Beş yıldır gününde ödemiş.", "Kışın da çiçek satarım.", false, "İlk çiçeği sana getirdi.", "Küçük sera kurdu.", "Kuramadı, kışın plastik satacak."),
  KR("emlakci", 3, "Emlakçı Sedat", 500, 100, 0, "Dere kenarına ev yapacak.", "Arsayı her bahar su basıyor.", "Dere manzarası! Para eder.", false, "Evi su bastı.", "Kulübe yaptı, kiraya verdi.", "Yapılmadı, arsayı yine su bastı."),
  KR("okul", 4, "Kantinci Sevim", 200, 100, 50, "Köy okuluna kantin açacak.", "50 Lopa borcu var, düzenli ödüyor.", "On bir öğrenci, hepsi aç geliyor.", false, "Kantinde tost kuyruğu var.", "Tost makinesi aldı, ekmek yetişmiyor.", "Açılmadı, çocuklar yine aç.", { ver: { hatir: 1 } }),
  KR("tuncer", 4, "Tuncer", 300, 90, 0, "Traktörünü tamir ettirecek.", "Üstüne kayıtlı traktör yok.", "Traktör tarlada kaldı!", true, "Traktör yokmuş. Çoğunu ödemedi.", "Traktör yokmuş. Kendisi de yok.", "Traktör yokmuş, kendi söyledi."),
  KR("otopark", 5, "Otoparkçı Turgut", 600, 150, 0, "Köye otopark yapacak.", "Köyde dört araba var.", "Yol yapılsın, herkes gelir.", false, "Koca otopark bomboş.", "Dört arabalık yaptı, dolu.", "Yapılmadı, arabalar yolda."),
  KR("kutucu", 5, "Takım elbiseli adam", 500, 60, 200, "Parayı ne yapacağını söylemiyor.", "Karşıdaki şubede çalışıyor.", "Karşıdaki şube mi? Hiç duymadım.", true, "Karşının adamıymış, paranın çoğu gitti.", "Karşının adamıymış, biraz para gitti.", "Karşının adamıymış."),
  KR("kooperatif", 6, "Emine Hala", 500, 130, 100, "Kooperatife soğuk depo yaptıracak.", "100 Lopa borcu duruyor.", "Peynirler yazın kokuyor.", false, "Depo pahalı geldi.", "Buzdolabı aldı, peynir kurtuldu.", "Alamadı, peynir yine koktu.", { az: { hatir: 1 } }),
  KR("talip2", 6, "Yine Talip", 300, 80, 200, "Kayak merkezine kar makinesi alacak.", "Karşıdaki şubeye 200 Lopa borcu var.", "Hiç borcum yok.", true, "Makine çalışmadı.", "Kar yaptı, eridi.", "Vazgeçti, keçi bakıyor."),
  KR("mudur", 7, "Eski Genel Müdür", 300, 90, 30, "Küçük bir ev alacak.", "Emekli maaşı az ama düzenli.", "Yirmi beş yıl ofiste yattım. Yeter.", false, "Ev pahalı geldi.", "Bir göz oda aldı, perde seçiyor.", "Alamadı, bütün gün kahvede.", { az: { hatir: 1 } }),
  KR("kutu", 7, "Karşıdaki yapay zekâ", 800, 100, 400, "Tekerlekli ekran. Şubesinin zararını kapatacak.", "Sormadan 214 kişiye borç vermiş.", "Zararım yok. Param bitti.", true, "Çoğunu batırdı. Dört saniyede teşekkür etti.", "Bir kısmını batırdı. Şube yine kapalı.", "Karşıdaki şubenin ışıkları söndü."),
];

// ---- Kendi bankan: gerçek saatle açılan dokuz bölüm. kisi varsa bölüm ona ait: yardım ettiysen "iyi" sahnesi, etmediysen kendi sahnesi oynar
const OZUR = (kim, yazi, soz) => ({ yazi, satirlar: [[kim, soz]], etki: { para: -150, hatir: 1, bayrak: "yardim_" + kim } });
// Sır: ATM'lerin içinde insan olduğu. Her anlatışta bir kişi daha öğrenir, adı cevapta geçer
const BILSIN = (kim, yazi, soz) => ({ yazi, satirlar: [[kim, soz]], etki: { sir: 1 } });
export const BANKA = {
  adlar: ["Köy Sandığı", "Tabure Bankası", "Açık Kapak Bankası", "Çaylı Banka"],
  oranlar: { ver: { ver: .2, az: .08, olmaz: 0 }, az: { ver: -.3, az: .15, olmaz: 0 }, olmaz: { ver: -.6, az: -.25, olmaz: 0 } }, // [doğru karar][verilen karar]: verilen paranın bu oranı kazanç ya da zarar
  gunKisaltir: .5, gunTavan: 2, // biten her normal gün sıradaki bölümü yarım saat öne çeker, bölüm başına en çok iki saat: 48 saat en az 32 olur
  atmPayi: .1, tavanSaat: 8, // saatte bütün ATM'lerin günlük gelirinin onda biri, en çok sekiz saatlik birikir
  isabet: 20, // doğru karar başına masa ücreti
  bolumler: [
    { saat: 0, ad: "1. hafta: Açılış", satirlar: [["anne", "Ayakkabını sil, yeni paspasladım!"], ["sahip", "Karşına yapay zekâlı şube açıyorum."], ["anne", "Köylü \"içeride kim var\" diyor. Ne diyelim?"]], secim: [
      { yazi: "Köye çay ısmarla (-150)", satirlar: [["anne", "Muhtar yedi çay içti, hesap açtırdı."]], etki: { para: -150, hatir: 1, bayrak: "acilis_cay" } },
      { yazi: "Cama \"insan var\" yaz", satirlar: [["anne", "Muhtar okudu, \"ATM'dekiler de mi?\" dedi."]], etki: { sir: 1, bayrak: "acilis_yazi" } },
      { yazi: "Perdeleri kapat", satirlar: [["anne", "Perdeyi çektin, millet camı tıklatıyor."]], etki: { kir: 1, bayrak: "acilis_cam" } }] },
    { saat: 3, ad: "2. hafta: Karşıdaki şube", satirlar: [["sahip", "Bizimki dört saniyede borç veriyor, sormadan."], ["anne", "Sıra uzadı oğlum, karşıya bakıyorlar."]], secim: [
      { yazi: "Sandalye al (-200)", satirlar: [["anne", "Bir oturdular, kalkan yok."]], etki: { para: -200, hatir: 1, bayrak: "sandalye" } },
      { yazi: "Kapıda karşıla", satirlar: [["anne", "Değirmenci Hamdi elini sıkınca \"ATM'deki el bu\" dedi."]], etki: { sir: 1, bayrak: "karsiladin" } },
      { yazi: "Onların fişini çek", satirlar: [["anne", "Karşısı karanlıkta kaldı. Sen yapmadın, değil mi?"]], etki: { kir: 1, bayrak: "fis_cekildi" } }] },
    { saat: 7, ad: "3. hafta: Hasan geldi", kisi: "cayci", zarar: "Listeyi sen verdin evladım.", satirlar: [["cayci", "Listeyi aldılar, kapı kapı dolaştılar."], ["cayci", "Kırgınım ama iş lazım. Gelene ATM'lerde insan olduğunu da anlatırım."]], secim: [
      OZUR("cayci", "Özür dile, işe al (-150)", "Geçti gitti evladım. Kaç şeker?"), BILSIN("cayci", "Sırrı anlatsın (+1 kişi)", "Berber Kemal'e anlattım, koşup kapağı tıklattı."),
      { yazi: "Geri gönder", satirlar: [["cayci", "E peki. Otobüs altıda zaten."]], etki: {} }],
      iyi: { satirlar: [["cayci", "Listeyi vermedin ya, unutmam evladım."], ["cayci", "Çay ocağı kursam? Gelene ATM'lerde insan olduğunu da anlatırım."]], secim: [
        { yazi: "Çay ocağı kur (-100)", satirlar: [["cayci", "\"Hasan, iki çay\" diyorlar. Adımı biliyorlar evladım!"]], etki: { para: -100, hatir: 1 } }, BILSIN("cayci", "Sırrı anlatsın (+1 kişi)", "Berber Kemal'e anlattım, koşup kapağı tıklattı.")] } },
    { saat: 12, ad: "4. hafta: Vahit geldi", kisi: "saatci", zarar: "\"Geri kalıyor\" yazdın, beni kuleden indirdiler.", satirlar: [["saatci", "Beni kuleden indirdiler, hiç ses etmedin."], ["saatci", "Kırk yıllık saatçiyim. Burada iş var mı?"]], secim: [
      OZUR("saatci", "Özür dile, işe al (-150)", "Duvardaki saati kurdum bile. Barıştık."), BILSIN("saatci", "Sırrını anlatsın (+1 kişi)", "Postacı Şükrü'ye anlattım, meğer kuleye el sallarmış."),
      { yazi: "\"İş yok\" de", satirlar: [["saatci", "Peki. Duvardaki saatin beş dakika geri."]], etki: {} }],
      iyi: { satirlar: [["saatci", "Sen kolladın ama yeni sahip kuleyi kapattı."], ["saatci", "Köyün saati yok. Ufak bir kule yapsak?"]], secim: [
        { yazi: "Kule yaptır (-150)", satirlar: [["saatci", "Ufak oldu ama bunun kapısı var."]], etki: { para: -150, hatir: 1 } }, BILSIN("saatci", "Sırrını anlatsın (+1 kişi)", "Postacı Şükrü'ye anlattım, meğer kuleye el sallarmış.")] } },
    { saat: 18, ad: "5. hafta: Derya geldi", kisi: "derya", zarar: "Sesimi yolladın, ben işsiz kaldım.", satirlar: [["derya", "Sesimi kaydedip beni çıkardılar, sen öylece baktın."], ["derya", "Karşıdaki şube benim sesimle konuşuyor."]], secim: [
      OZUR("derya", "Özür dile, işe al (-150)", "Barıştık. Ama kayıt yok, canlı konuşurum."), BILSIN("derya", "Sırrını anlatsın (+1 kişi)", "Kantinci Sevim ancak \"kartınızı alınız\" deyince inandı."),
      { yazi: "Duymazdan gel", satirlar: [["derya", "İyi günler. Bu kayıt değildi."]], etki: {} }],
      iyi: { satirlar: [["derya", "Sesimi vermedin ama yeni sahip beni çıkardı."], ["derya", "Karşıdaki makine ezberden konuşuyor. Burada ben konuşsam?"]], secim: [
        { yazi: "Mikrofon al (-150)", satirlar: [["derya", "Sabah herkese adıyla günaydın dedim. Keçilere de."]], etki: { para: -150, hatir: 1 } }, BILSIN("derya", "Sırrını anlatsın (+1 kişi)", "Kantinci Sevim ancak \"kartınızı alınız\" deyince inandı.")] } },
    { saat: 24, ad: "6. hafta: Rıza geldi", kisi: "riza", satirlar: [["riza", "Uykusuz uçtuğumu biliyordun, sustun."], ["riza", "İşten de çıkardılar, yatacak yerim yok."]], secim: [
      OZUR("riza", "Özür dile, yatak al (-150)", "On iki saat uyumuşum. Neredeyim ben?"), BILSIN("riza", "Sırrını anlatsın (+1 kişi)", "Çoban Durmuş'a anlattım, geçen uçağa \"kolay gelsin\" diyor."),
      { yazi: "\"Yer yok\" de", satirlar: [["riza", "Durakta uyurum. Bank var, değil mi?"]], etki: {} }],
      iyi: { satirlar: [["riza", "Otel paramı vermiştin, öylesini bir daha uyumadım."], ["riza", "Uzak köylerden gelemeyen çok. Minibüsle taşısam?"]], secim: [
        { yazi: "Minibüs kirala (-200)", satirlar: [["riza", "Günde iki sefer. Arada mola var, mola!"]], etki: { para: -200, hatir: 1 } }, BILSIN("riza", "Sırrını anlatsın (+1 kişi)", "Çoban Durmuş'a anlattım, geçen uçağa \"kolay gelsin\" diyor.")] } },
    { saat: 32, ad: "7. hafta: Annen sırada", kisi: "anne", zarar: "Raporu senin yazdığını duydular, selam vermiyorlar.", satirlar: [["anne", "Şube kapanırken sustun, köylü kırgın."], ["anne", "Ben değilim. Ben annenim."]], secim: [
      OZUR("anne", "Köyden özür dile (-150)", "Kazanı kurduk, barıştınız. Muhtar ikinci tabakta."), BILSIN("anne", "Sırrımı anlatsın (+1 kişi)", "Emine Hala \"küçükken de dolaba saklanırdı\" dedi."),
      { yazi: "\"Geçer\" de", satirlar: [["anne", "Kendi kendine geçmez oğlum."]], etki: {} }],
      iyi: { satirlar: [["anne", "O raporu yazmadın ya, kapıma süt bırakıyorlar."], ["anne", "Köye yemek yapacağım, kazan lazım."]], secim: [
        { yazi: "Kazan parası ver (-150)", satirlar: [["anne", "Kazanın dibini gördüler, sana zor ayırdım."]], etki: { para: -150, hatir: 1 } }, BILSIN("anne", "Sırrımı anlatsın (+1 kişi)", "Emine Hala \"küçükken de dolaba saklanırdı\" dedi.")] } },
    { saat: 40, ad: "8. hafta: Müfettiş", satirlar: [["mufettis", "Müfettiş. Karşıyı kapattım, önüne gelene borç vermiş."], ["mufettis", "Burada yapay zekâ yok. Hesabı kim tutuyor?"]], secim: [
      { yazi: "\"Hesabı biz tutuyoruz\" de", satirlar: [["mufettis", "İnsan yani. İlk doğru cevap."]], etki: { sir: 1, bayrak: "denetim_dogru" } },
      { yazi: "Defterleri aç, çay ver", satirlar: [["mufettis", "Hesap temiz. Çay da güzeldi, onu yazmıyorum."]], etki: { hatir: 1, bayrak: "denetim_defter" } },
      { yazi: "\"Yapay zekâ tutuyor\" de", satirlar: [["mufettis", "Hani nerede? Yazdım bunu, yine geleceğim."]], etki: { kir: 1, bayrak: "denetim_yalan" } }] },
    { saat: 48, ad: "9. hafta: Son karar", satirlar: [["sahip", "Karşıdaki şubem battı. Bankanı bana sat."], ["sahip", "Karşılığı Genel Müdürlük. Koltuk deri."]], secim: null },
  ],
};
// Birden çok tutarsa oyuncu seçer. koltuk hep açık. eksik'teki {n} o anki sayıdır
export const SONLAR = [
  { kod: "koltuk", ad: "Bankayı sat", oldu: "Sonunda bankayı satıp Genel Müdür oldun.", kosul: {}, satirlar: [["sen", "Sattım, müdür oldum, ATM'lere yine adam oturttum."], ["sen", "İlk faksım: \"Sesin duyulmasın. Öksürük dâhil.\""], ["yeni", "Ama ben yapay zekâ değilim."], ["sen", "Biliyorum. Müşteri bilmesin."]] },
  { kod: "kapak", ad: "Sırrı herkese anlat", oldu: "Sonunda kapakları açıp sırrı herkese anlattın.", kosul: { sir: 9 }, eksik: "ATM'de insan olduğunu en az 9 kişi bilmeli. Şimdi {n}.", satirlar: [["sen", "Satmadım, bütün ATM'lerin kapağını birden açtık."], ["anne", "Hepsinden insan çıktı, gözleri kamaşmış."], ["sen", "Üstlerine de yazdık: \"İçinde insan var.\""]] },
  { kod: "sandik", ad: "Bankayı köyle paylaş", oldu: "Sonunda bankayı köyle paylaştın.", kosul: { yardim: 4 }, eksik: "Beş kişiden dördüne yardım etmelisin. Şimdi {n}.", satirlar: [["anne", "Köylü \"satma, ortak olalım\" diyor. Kimi parasını mendile sarmış."], ["sen", "Satmıyorum. Banka hepimizin olsun."], ["anne", "Anahtar sende kalsın da sabah erken aç."]] },
  { kod: "tekne", ad: "Parayı al, kaç", oldu: "Sonunda parayı alıp kaçtın, yakalandın.", kosul: { kir: 5 }, eksik: "En az 5 kirli iş lazım. Şimdi {n}.", satirlar: [["sen", "Parayı bavula doldurdum, sabah teknesine atladım."], ["mufettis", "Günaydın. Ben de bu teknedeyim."], ["sen", "O defterde ne yazıyor?"], ["mufettis", "Hepsi. Kıyıda polis bekliyor."]] },
];

// Son ekrandaki "sen ne yaptın" listesi: beş kişiyle ilgili kararlar BOLUMLER'den, bankandaki kararlar buradan
export const KARARLAR = {
  acilis_cay: "Açılışta köye çay ısmarladın.", acilis_yazi: "Cama \"insan var\" yazdın.", acilis_cam: "Bankanın perdelerini kapattın.",
  sandalye: "Bekleyenlere sandalye aldın.", karsiladin: "Müşteriyi kapıda karşıladın.", fis_cekildi: "Karşıdaki şubenin fişini çektin.",
  denetim_dogru: "Müfettişe doğruyu söyledin.", denetim_defter: "Müfettişe defterleri açtın.", denetim_yalan: "Müfettişe yalan söyledin.",
};

// Gündüz işlerinden bütün oyun boyunca en çok bu kadar sayaç gelir; gerisi seçimlerden. Son şartları buna göre ayarlı
export const GUNDUZ_TAVANI = { hatir: 4, sir: 3, kir: 4 };

// ---- Gizli sürprizler: haritadaki küçük eşya (kroki.js gizli[].ad)
export const GIZLILER = [
  { ad: "gizli-mahalle-0", bolge: "mahalle", yer: "kedi", satirlar: [["sen", "Kutudaki kediyi sevdim, yanındaki altını da aldım."]], odul: { altin: 1 } },
  { ad: "gizli-mahalle-1", bolge: "mahalle", yer: "rögar kapağı", satirlar: [["sen", "Rögardan 15 Lopa çıkarana kadar tırnağım gitti."]], odul: { para: 15 } },
  { ad: "gizli-meydan-0", bolge: "meydan", yer: "güvercin", satirlar: [["sen", "Güvercin altının üstüne oturmuş, simide kalktı."]], odul: { altin: 1 } },
  { ad: "gizli-meydan-1", bolge: "meydan", yer: "cüzdan", satirlar: [["sen", "Cüzdanı sahibine yetiştirdim, 25 Lopa verdi."]], odul: { para: 25 } },
  { ad: "gizli-sahil-0", bolge: "sahil", yer: "şişe", satirlar: [["sen", "Şişeden mektup bekliyordum, 40 Lopa çıktı!"]], odul: { para: 40 } },
  { ad: "gizli-sahil-1", bolge: "sahil", yer: "kumdan kale", satirlar: [["sen", "Yıkılan kumdan kaleyi yeniden yaptık, garajlı."]], odul: { hatir: 1 } },
  { ad: "gizli-hava-0", bolge: "hava", yer: "bavul", satirlar: [["sen", "Biri bavulunu unutmuş, arkasından koştum, 60 Lopa verdi."]], odul: { para: 60 } },
  { ad: "gizli-hava-1", bolge: "hava", yer: "kâğıt uçak", satirlar: [["sen", "Kâğıt uçağı açtım, içinden altın düştü!"]], odul: { altin: 1 } },
  { ad: "gizli-koy-0", bolge: "koy", yer: "korkuluk", satirlar: [["sen", "Korkuluğun şapkası düşmüş, geri taktım."], ["degirmen", "Sağ ol! Kargalar onu ben sanıyor."]], odul: { hatir: 1 } },
  { ad: "gizli-koy-1", bolge: "koy", yer: "uçurtma", satirlar: [["sen", "Çocuğun uçurtmasını ağaçtan indirdim, dedesi 90 Lopa verdi."]], odul: { para: 90 } },
];
