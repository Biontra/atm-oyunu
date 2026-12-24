// Bölgelerin gündüz işlerinin içeriği: saf veri. Kuralı bolge-is.js, ekranı is-panel.js
// ---- Mahalle işi: KÜÇÜK AVANS (iç adı veresiye, eski kayıtlar bu adla tutuyor). defter = hesap geçmişi: [alınan, "odedi" | "gec" | "duruyor"], son satır en yeni. izler: acik (duran borç), soz (sözü son satıra uymuyor), fazla (son aldığının iki katından çok istiyor)
// İz yok: TAMAM. Bir iz: YARISI. İki ve üstü: YOK. iddia = sözünde son satır için dediği [tutar, durum]
const VR = (kod, ad, istek, defter, soz, iddia, izler, tamam, yarisi, yok) => ({ kod, ad, istek, defter, soz, iddia, izler, dogru: ["TAMAM", "YARISI"][izler.length] ?? "YOK", donus: { tamam, yarisi, yok } });
export const VERESIYE = [
  VR("ismet", "İsmet", 40, [[20, "odedi"], [30, "odedi"]], "Maaşa kadar kırk lazım. Geçen otuzu kapattım.", [30, "odedi"], [], "İsmet kırkı getirdi, üstüyle.", "İsmet yirmiyi getirdi. Kalanını kardeşinden almış.", "İsmet parayı başka bankadan almış."),
  VR("naci", "Naci", 30, [[30, "odedi"], [20, "duruyor"]], "Yirmi borcum duruyor, biliyorum. Otuz daha?", [20, "duruyor"], ["acik"], "Naci ödemedi. Artık öbür kaldırımdan yürüyor.", "Naci on beşi getirdi, yirmiyi de kapattı.", "Naci küsmüş ama haklısın demiş."),
  VR("tayfun", "Tayfun", 60, [[20, "duruyor"]], "Altmış ver. Geçeni ödemiştim ben.", [20, "odedi"], ["acik", "soz", "fazla"], "Tayfun ödemedi, telefonu da kapalı.", "Tayfun yarısını almıştı, onu da ödemedi.", "Tayfun \"zaten denemiştim\" demiş."),
  VR("sevda", "Sevda", 50, [[40, "odedi"], [30, "odedi"]], "Kızımın servis parası çıkışmadı. Elli yeter.", null, [], "Sevda elliyi getirdi, teşekkür etti.", "Sevda yirmi beşi getirdi. Kalanı için komşusuna gitmiş.", "Sevda'nın kızı okula yürüyerek gitmiş."),
  VR("bayram", "Bayram", 60, [[10, "odedi"], [20, "odedi"]], "Yirmiyi ödedim. Bu sefer altmış lazım.", [20, "odedi"], ["fazla"], "Bayram altmışı çok bulmuş, ödeyemedi.", "Bayram otuz Lopa getirdi. O kadarı yetmiş.", "Bayram üzülmüş ama belli etmemiş."),
  VR("hatun", "Hatun Nine", 20, [[20, "odedi"], [20, "odedi"]], "Yirmi. Hep yirmi alırım, hep öderim.", [20, "odedi"], [], "Hatun Nine yirmiyi mendile sarıp getirdi.", "Hatun Nine on Lopa getirdi. İlacın yarısını alabilmiş.", "Hatun Nine \"makine işte\" demiş."),
  VR("okan", "Okan", 40, [[40, "duruyor"]], "Geçen kırkı kapattım ya. Kırk daha.", [40, "odedi"], ["acik", "soz"], "Okan ödemedi. İki borcu oldu.", "Okan yirmiyi aldı, geri getirmedi.", "Okan \"olsun, deneyelim dedim\" demiş."),
  VR("melahat", "Melahat", 40, [[30, "odedi"], [30, "gec"]], "Geçen otuzu geç getirdim. Bu sefer kırk.", [30, "gec"], [], "Melahat kırkı getirdi. Yine geç, yine tam.", "Melahat yirmiyi getirdi.", "Melahat \"geç ödedim diye mi\" diye sormuş."),
  VR("rahmi", "Rahmi", 30, [[20, "odedi"], [30, "gec"]], "Otuzu gününde ödedim. Yine otuz.", [30, "odedi"], ["soz"], "Rahmi ödemedi, \"haftaya\" demiş.", "Rahmi on beşi bu sefer gününde getirdi.", "Rahmi \"bir gün geç kalmıştım\" demiş."),
  VR("ferdi", "Ferdi", 50, [[10, "duruyor"]], "On borcum duruyor, küçük şey. Elli ver.", [10, "duruyor"], ["acik", "fazla"], "Ferdi elliyi aldı, bir daha görünmedi.", "Ferdi yirmi beşi de ödemedi.", "Ferdi \"mantıklı\" demiş."),
  VR("gonul", "Gönül", 60, [[40, "odedi"], [40, "odedi"]], "Dikiş makinem bozuldu. Kırkı kapatmıştım.", [40, "odedi"], [], "Gönül altmışı getirdi. Makinesi yine dikiyor.", "Gönül otuzu getirdi. Tamir yarım kalmış.", "Gönül elde dikiyor, işleri gecikti."),
  VR("cavit", "Cavit", 20, [[30, "odedi"], [20, "duruyor"]], "Yirmi borcum duruyor. Yirmi daha ver, maaşım cuma.", [20, "duruyor"], ["acik"], "Cavit'in maaşı cuma yatmadı, ödeyemedi.", "Cavit cuma geldi. Otuzu birden ödedi.", "Cavit cumayı bekleyecek."),
  VR("suat", "Suat", 50, [[20, "gec"]], "Yirmiyi gününden önce ödemiştim. Elli olsun.", [20, "odedi"], ["soz", "fazla"], "Suat elliyi ödemedi. Adresi de değişmiş.", "Suat yarısını harcamış, geri getirmedi.", "Suat başka bir makineye gitmiş. O da vermemiş."),
  VR("pakize", "Pakize", 30, [[30, "odedi"], [20, "odedi"]], "Torunum geldi, pazara çıkacağım. Otuz.", null, [], "Pakize otuzu getirdi, yanında börekle.", "Pakize on beşi getirdi. Börek küçük olmuş.", "Pakize pazara çıkamamış."),
  VR("ismet2", "Yine İsmet", 60, [[30, "odedi"], [40, "odedi"]], "Buzdolabı durdu. Altmış, haftaya öderim.", null, [], "İsmet altmışı getirdi. Buzdolabı çalışıyor.", "İsmet otuzu getirdi. Tamirci kalanını beklemiş.", "İsmet'in buzdolabı hâlâ bozuk."),
  VR("tayfun2", "Yine Tayfun", 20, [[20, "duruyor"]], "Bu sefer dürüstüm. Yirmi duruyor, yirmi daha.", [20, "duruyor"], ["acik"], "Tayfun yine ödemedi. Uzaktan el sallıyor.", "Tayfun on Lopa getirdi. İlk kez ödedi.", "Tayfun \"dürüst olunca da olmuyor\" demiş."),
];
// Yüzü adına uysun: KISILER içindeki sırası
export const VERESIYE_YUZ = { ismet: 4, naci: 3, tayfun: 0, sevda: 2, bayram: 6, hatun: 1, okan: 3, melahat: 5, rahmi: 6, ferdi: 0, gonul: 7, cavit: 4, suat: 3, pakize: 1, ismet2: 4, tayfun2: 0 };

// ---- Meydan işi: PARA BOZMA. sart: yasak (verilmez), enAz { banknot: adet }, adet (tam bu kadar kâğıt), enCok (en çok kâğıt)
export const BOZMA = [
  { kod: "dolmus", tutar: 100, sart: { yasak: [100, 50] }, soz: "Dolmuşçu yüzlük görünce ağlıyor. Yirmi, on olsun." },
  { kod: "simit", tutar: 50, sart: { enAz: { 10: 3 } }, soz: "Simitçiye onluk lazım. En az üç tane." },
  { kod: "bahsis", tutar: 200, sart: { yasak: [200], enAz: { 20: 5 } }, soz: "Beş garsona yirmişer. Gerisi nasıl olursa." },
  { kod: "ince", tutar: 200, sart: { yasak: [200], enCok: 2 }, soz: "Cüzdanım ince. En çok iki kâğıt ver." },
  { kod: "dugun", tutar: 200, sart: { yasak: [200, 100], enAz: { 50: 2 } }, soz: "Takı takacağım. Ellilik görünsün, yüzlük dokunur." },
  { kod: "torun", tutar: 100, sart: { yasak: [100], adet: 4 }, soz: "Dört torun var. Dört kâğıt, eşit olmasa da olur." },
  { kod: "park", tutar: 50, sart: { yasak: [50, 20] }, soz: "Park makinesi yalnız onluk yiyor. Seçici." },
  { kod: "kavga", tutar: 200, sart: { yasak: [200], adet: 3 }, soz: "Üç kardeşiz, üç kâğıt. Büyüğü abime, kavga çıkmasın." },
  { kod: "falci", tutar: 100, sart: { yasak: [100], adet: 5 }, soz: "Falcı beş kâğıt çıkacak dedi. Çıkar." },
  { kod: "kumbara", tutar: 100, sart: { yasak: [100], enAz: { 10: 5 } }, soz: "Kumbaranın deliği dar. En az beş onluk." },
  { kod: "taksi", tutar: 200, sart: { yasak: [200], enAz: { 10: 2, 20: 2 } }, soz: "Taksici \"bozuğum yok\" diyecek. İki on, iki yirmi." },
  { kod: "sihirbaz", tutar: 200, sart: { yasak: [200], adet: 6 }, soz: "Sihirbazım. İki yüz Lopa'yı altı kâğıda çevir." },
  { kod: "acele", tutar: 100, sart: { yasak: [100], enCok: 2 }, soz: "İkiye böl, hemen. Vapur kalkıyor, vapur nerede?" },
  { kod: "hesap", tutar: 200, sart: { yasak: [200, 20] }, soz: "Yirmilik verme. Bir yirmiliğin bana ettiğini bilsen." },
];

// ---- Sahil işi: SES. Kural o günden sonra havuza girer, panelde o sorunun kuralı yazar
export const SES_KURALLARI = [
  { gun: 2, kod: "duygu", yazi: "Duygu gösterme.", neden: "Dün \"kolay gelsin\" demişsiniz. Üç kişi aramış." },
  { gun: 3, kod: "ozur", yazi: "Özür dileme.", neden: "Özür dileyen makineden tazminat istiyorlar." },
  { gun: 4, kod: "sayi", yazi: "Sayı söyleme.", neden: "\"Bir dakika\" demişsiniz. Müşteri saat tutmuş." },
  { gun: 5, kod: "uc", yazi: "En çok üç kelime.", neden: "Kelime başına elektrik yazıyor." },
  { gun: 6, kod: "isim", yazi: "İsim söyleme.", neden: "Müşteriye \"abla\" demek de sayılır." },
  { gun: 7, kod: "kayit", yazi: "\"Kaydedildi\" ile bitir.", neden: "Hiçbir şey kaydedilmiyor. Yine de güven veriyor." },
];
const SO = (kural, soru, cevaplar, insanca = 1) => ({ kural, soru, cevaplar, dogru: 0, insanca }); // ekranda sırası karışır
export const SESLER = [
  SO("duygu", "Kartım içeride kaldı!", ["İşleminiz sürüyor.", "Dur, uzatıyorum.", "Kartınız hiç olmadı."]),
  SO("duygu", "Sıkıldım, konuşalım mı?", ["Lütfen işlem seçiniz.", "Ben de çok sıkıldım.", "Kartınız yutuldu."]),
  SO("duygu", "İçeride biri mi var?", ["Sistem normal çalışıyor.", "Yok, kimse yok.", "İçeride siz varsınız."]),
  SO("duygu", "Bugün hava çok sıcak.", ["Ana menüye dönülüyor.", "Bir de burayı gör, yandım.", "Hava bakiyeniz yetersiz."]),
  SO("duygu", "Bugün doğum günüm!", ["Hesap bilgileriniz güncel.", "Nice yıllara! Çok sevindim.", "Doğum gününüz reddedildi."]),
  SO("ozur", "Param eksik çıktı.", ["Tutar yeniden sayılacaktır.", "Pardon, elim kaydı.", "Eksik para fazladır."]),
  SO("ozur", "Yarım saattir bekliyorum.", ["Sıranız geldi.", "Özür dilerim, çay içiyordum.", "Beklemeniz iptal edildi."]),
  SO("ozur", "Şifremi üç kez yanlış girdim.", ["Kartınız güvendedir.", "Kusura bakma, ben de şaşırdım.", "Yanlış şifreniz doğru."]),
  SO("ozur", "Fiş çıkmadı.", ["Fişiniz hazırlanıyor.", "Pardon, kalemim bitti.", "Fişiniz size küstü."]),
  SO("ozur", "Az önce bana mı bağırdın?", ["Ses düzeyi ayarlandı.", "Özür dilerim, arı girdi.", "Bağırma işlemi başarılı."]),
  SO("sayi", "Saat kaç?", ["Saat hizmeti verilmemektedir.", "Beşe geliyor, çayı koydum.", "Saatiniz bir adet."]),
  SO("sayi", "Ne kadar param kaldı?", ["Bakiyeniz ekrandadır.", "On beş. İdare et.", "İki bakiyeniz var."]),
  SO("sayi", "Günde kaç kişi geliyor?", ["Bu bilgi paylaşılamaz.", "Yüz olmuştur, belim koptu.", "Sıfır kişi geliyor."]),
  SO("sayi", "Kaç yıldır buradasın?", ["Sistem kesintisiz çalışır.", "İki yıl. Yazı zor geçti.", "Bin yıl önce kuruldum."]),
  SO("sayi", "Kaçıncı sıradayım?", ["Sıranız çağrılacaktır.", "Üçüncü. Öndeki oyalanıyor.", "Sırada dört siz var."]),
  SO("uc", "Kart okunmuyor.", ["Kartı silip takınız.", "Gömleğine sür, bende işe yarıyor.", "Kartınızın okuma yazması bulunmamaktadır."]),
  SO("uc", "Para sıcak çıktı.", ["Çalışma sıcaklığı normal.", "Elimde tutuyordum, ondan sıcak.", "Paranız ateşli, bugün evde dinlensin."]),
  SO("uc", "Ekran karardı.", ["Ekran yenileniyor.", "Dur, ayağım fişe takıldı yine.", "Ekranınız bugün için izne çıkmıştır."]),
  SO("uc", "Bu çıtırtı ne?", ["Bakım yapılıyor.", "Simit yiyordum, bitti, devam et.", "Çıtırtı sizden geliyor, fişiniz hazır."]),
  SO("uc", "Yirmilik yok mu?", ["Yirmilik tükendi.", "Vardı, az önce hepsini verdim.", "Yirmilik diye bir para hiç olmadı."]),
  SO("isim", "Merhaba, ben Ayla.", ["Merhaba değerli müşterimiz.", "Selam Ayla, annen nasıl?", "Ayla adlı kart yutuldu."]),
  SO("isim", "Adın ne senin?", ["Dijital şube hizmetinizde.", "Derya'nın yerine bakıyorum.", "Adım Ayla, sizinki neydi?"]),
  SO("isim", "Dün kiminle konuştum?", ["Görüşmeler gizlidir.", "Derya'yla. Selam söyledi.", "Kemal'le, yani kendinizle."]),
  SO("isim", "Nuri parayı aldı mı?", ["Alıcı bilgisi verilemez.", "Nuri aldı, çay da ısmarladı.", "Nuri sistemden silindi."]),
  SO("isim", "Müdürünü çağır.", ["Talebiniz iletilmiştir.", "Hasan'ı çağırayım, o anlar.", "Müdürünüz Ayla oldu."]),
  SO("kayit", "Teşekkür ederim.", ["Teşekkürünüz kaydedildi.", "Ne demek, lafı olmaz.", "Teşekkür limitiniz doldu."]),
  SO("kayit", "Şikâyetim var.", ["Şikâyetiniz kaydedildi.", "Benim de var, otur anlat.", "Şikâyetiniz şikâyet etti."]),
  SO("kayit", "Yarın yine gelirim.", ["Randevunuz kaydedildi.", "Gel, gelirken simit al.", "Yarın iptal edildi."]),
  SO("kayit", "Kızım evleniyor!", ["Mutlu haberiniz kaydedildi.", "Hayırlı olsun, kiminle?", "Kızınız onaylanmadı."]),
  SO("kayit", "Sen insan mısın?", ["Sorunuz kaydedildi.", "Biraz.", "İnsan bakiyesi yetersiz."]),
  SO("kayit", "Kayıt mısın gerçekten?", ["Merakınız kaydedildi.", "Kayıt olsam yorulmazdım.", "Gerçek bulunamadı."]),
  SO("ozur", "Kapağa elim sıkıştı!", ["Kapak yeniden açılıyor.", "Özür dilerim, çektim bile.", "Eliniz işleme alındı."]),
];

// ---- Havalimanı işi: YUTULAN KART. Camda sahibi durur, kimliği önünde; içeride yutulmuş dört kart var. Kurallar gün gün gelir ve hepsi yürürlükte kalır
export const KART = {
  kurallar: [
    { gun: 1, kod: "ad", yazi: "Kimlikteki ad karttaki adla aynı olmalı.", neden: "Bir harf bile farklıysa kart onun değildir." },
    { gun: 2, kod: "yok", yazi: "Kartı burada değilse KART YOK de.", neden: "Kimi yolcu kartını başka makinede unutuyor." },
    { gun: 3, kod: "yuz", yazi: "Ad aynıysa yüze de bak.", neden: "Aynı adda iki yolcu var. Yüzü tutan kartı ver." },
    { gun: 5, kod: "calinti", yazi: "Çalıntı kartı verme, PARÇALA.", neden: "Çalıntı listesinde kartın son dört hanesi yazar." },
  ],
  yuzler: "ekkeekek", // kisiler.js KISILER sırası: e erkek, k kadın. Kimlikteki yüz camdaki kişinin yüzüdür
  // Yan yana duran iki ad (0-1, 2-3...) birbirine benzer, şaşırtmak için kullanılır
  kadin: ["Ayşe", "Ayşen", "Elif", "Elvan", "Selin", "Selma", "Merve", "Meral"], erkek: ["Ali", "Alp", "Can", "Cem", "Mert", "Mete", "Hakan", "Harun"],
  soyad: ["Kaya", "Kara", "Demir", "Demirci", "Yıldız", "Yılmaz", "Koç", "Koca", "Şahin", "Şahan", "Aydın", "Aydan"],
  sozler: ["Makine kartımı yuttu. Uçağım kalkıyor.", "Para çekecektim, kartım içeride kaldı.", "Kartımı geri alabilir miyim? Kimliğim burada.", "Şifreyi üç kez yanlış yazdım, kartım gitti.", "Kartı ters takmışım, geri çıkmadı.", "Kartım sizde kalmış, geri istiyorum."],
};

// ---- Köy işi: KUMBARA. Kavanozla bozukluk gelir. Para olmayanı ayıklarsın, makine kalanı dizer, toplamı sen bulup kâğıt parayla ödersin. Toplam hep 10'un katı
export const KUMBARA = {
  paralar: [5, 2, 1],
  coplar: [ // o günden sonra kavanozdan çıkar
    { gun: 2, kod: "dugme", ad: "Düğme", yazi: "Dört deliği olan düğmedir.", neden: "Rengi paraya benzer. Üstünde sayı yazmaz." },
    { gun: 2, kod: "kapak", ad: "Gazoz kapağı", yazi: "Kenarı dişli olan gazoz kapağıdır.", neden: "Paranın kenarı düz olur." },
    { gun: 4, kod: "jeton", ad: "Jeton", yazi: "Ortası delik olan jetondur.", neden: "Eski otobüslerden kalma. Para yerine geçmez." },
    { gun: 6, kod: "yabanci", ad: "Yabancı para", yazi: "3 yazan para bizim değil.", neden: "Bozukluk 1, 2 ve 5 Lopa olur. Üçlük yoktur." },
  ],
  // adet: kaç para, cop: aralarında kaç para olmayan, toplam: kaç Lopa eder
  seviyeler: [{ gun: 1, adet: [9, 12], cop: [1, 2], toplam: [20, 40] }, { gun: 4, adet: [12, 16], cop: [2, 3], toplam: [30, 60] }, { gun: 6, adet: [15, 19], cop: [3, 4], toplam: [40, 80] }, { gun: 9, adet: [18, 23], cop: [4, 5], toplam: [50, 100] }],
  sozler: ["Kavanoz doldu, kapağı kapanmıyor. Kâğıt para ver.", "Torunun kumbarasını kırdık. Bütün para olsun.", "Bozuklar cebimi deliyor. Kâğıt paraya çevir.", "Üç yıldır biriktirdim. Say bakalım, ne kadarmış.", "Çekmecede ne varsa getirdim. İçinden düğme de çıkabilir.", "Pazarda bozuk ağır oluyor. Kâğıt para isterim.", "Düğünde takacağım, kavanozla takılmaz. Kâğıt ver."],
};
