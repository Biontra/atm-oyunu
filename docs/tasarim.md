# ATM'nin İçindeki Adam (çalışma adı)

> Kısa molada telefonunda oynayan biri için, dışarıdan kullanılan ATM simülatörleri yerine, makinenin içinde banknotu elle denkleştirme sayesinde "tam tutturdum" hissi veren oyun.

**Tema:** Mahalle ATM'si kendi kendine çalışmıyor, içinde minik bir çalışan var. Müşteri 180 yazıyor, sen 100 + 50 + 20 + 10 verip yuvadan itiyorsun. Banka ve para birimi (Lopa) uydurma.

**Görünüş:** 3 boyutlu, telefonda dik ekran, sabit kamera. Tarayıcıda çalışır (three.js, MIT lisansı), bütün modeller kodla çizilir, hazır model kullanılmaz.

![Oyun ekranı](oyun-ekrani.jpg)

## Çekirdek döngü

![Çalış, bankaya götür, güçlen, devret, yeni bölge](dongu.svg)

**Gündüz** gişede çalışırsın. **Akşam** parayı hırsızlara kaptırmadan bankaya götürür, mahalleye çıkarsın. **Sabah** genelgede yeni bir iş ya da kural gelir. Bir gün 75 saniye, ilk gün 45 saniye.

**İlerleme:** Her bölgede 5 ATM kurar, en az dört alet alırsın, sonra otobüs gelir: Mahalle, Meydan, Sahil, Havalimanı, Köy. Kurduğun ATM'ler sensiz çalışır, parası her gün borudan düşer. Köy de bitince müdür olur, kendi bankanı açarsın. Açtığın bölgelere akşamları otobüsle dönebilirsin: ATM'leri ve aletleri bıraktığın gibi durur, gün ilerlemez.

**Bir gün:** gündüz gişe, akşam sokak (kira, yemek, alışveriş, ziyaret), gece ya bir iş ya uyku. Çalışmak ve gece işi enerjini yer, yemek ve uyku geri verir. Yorgun adam yavaşlar, oyun hiç kilitlenmez.

## Gişedeki işler

| Müşteri | Sen ne yapıyorsun | Ne zaman gelir |
|---|---|---|
| **Para çekiyor** | Tutarı banknotlarla denkleştirip VER'e basıyorsun | 1. gün |
| **Para yatırıyor** | Paralar tek tek önüne geliyor. Gerçeği kasaya koyuyor, sahteyi parçalıyorsun. Büyüteç ve mor ışık gizli sahteyi gösteriyor | 1. gün |
| **Kart ve şifre** | Yazdığı şifreyi ve bakiyesini bankadakiyle karşılaştırıyorsun. Tutmuyorsa satıra dokunup kartı geri veriyorsun | 2. gün |
| **Borç ödüyor** | Verdiği paradan borcu çıkarıp para üstünü veriyorsun | 3. gün |
| **IBAN'a havale** | IBAN, alıcı adı ve bakiye tutuyorsa gönderiyorsun | 4. gün |
| **Kontör yüklüyor** | Telefon numarası ve bakiye tutuyorsa yüklüyorsun | 5. iş |
| **Şifre değiştiriyor** | Eski şifre bankadakiyle, yeni şifre tekrarıyla aynı olmalı | 6. iş |
| **Bakiye soruyor** | Şifresi tutuyorsa fiş veriyorsun | kartla birlikte |
| **Çocuk** | Rastgele tuşlara basıyor. Para verilmez, avucundaki harçlık alınmaz, eve gönderilir | 2. gün |
| **Döviz bozduruyor** | Günün kuruyla çarpıp Lopa veriyorsun | Havalimanı |
| **Bölgenin kendi işi** | Küçük avans, para bozma, makine taklidi, yutulan kart, bozukluk sayma | Her bölgede biri |

**Yanlış yaparsan** gün içindeki ilk ihtar bedava, sonrakiler maaşından kesilir. Hata ekranı neyi kaçırdığını gösterir.

**Hile:** Eksik verip farkı cebine atabilir, yakaladığın sahteyi saklayıp başkasına verebilirsin. Müşterinin hâline bakarsın: uyuklayan ve telefona dalan zor fark eder, büyüteçli hep yakalar. Sahteyi zulana atarken de görebilir, görürse ihtar gelir. Üç kez şüphe çekersen müfettiş gelir, cebini alır. Dürüst günün de ayrı primi var.

**Bankaya yol:** Çanta 80 Lopa'yı geçince yolu yürürsün. Yanaşan hırsıza dokunursun, kaçar. Masuma dokunursan özür parası ödersin. Kaptırmadıkça hırsızlar hızlanır ve kurnazlaşır: kimi gazeteyle saklanır, kimi başına tencere takar, iki kez dokunmak gerekir. Çok kaptırırsan kolaylaşır.

**OTO düğmesi:** Çalışanın ya da dedektörün varsa duvarda durur. Kapalıyken öndeki müşteri hep senindir, istersen cebe de atarsın; çalışan arkadakilere bakar. Açıkken öndekini de çalışan ve makineler alır, ama payın onda üçe iner ve düğmede yazar: kendin yapmak daha kârlıdır. Paraya dokunduğun müşteri senin kalır.

## Mahalle: akşamki ana ekran

Masanın üstüne serilmiş bir kroki: sokak adları yazılı, binalar kâğıdın üstünde durur. ATM kurmadığın adalar soluk maket gibidir, kurunca renklenir. Her ATM'nin önünde sıra, içinde bir çalışan vardır. Her bölgenin krokisi ayrıdır.

Sokağa basınca adam ATM'den çıkar ve oraya yürür. İnsanlar laf atar, arabalar durup korna çalar. Binaya basarsan kapısından içeri girer: her dükkânın kendi odası, tezgâhın arkasında sahibi, üstünde satılanlar vardır. Ürüne ya da alttaki satıra basınca aynı şey olur, kapıya basınca çıkılır. Aceleci olan etiketlere basıp yürümeden de açabilir.

| Yer | Ne var |
|---|---|
| **Boş arsa** | Yeni ATM kurarsın |
| **Esnaf** | ATM'nin durduğu dükkânın kirasını akşam kapıda ödersin. Hal hatır sorar, gece işi verir |
| **Bakkal, büfe, lokanta** | Yemek. Aç ve uykusuz adam gişede yavaşlar |
| **Ev** | Uyursun, eşyasını değiştirirsin. Beş ev var, ilki ATM'nin içi |
| **Berber** | Saç, bıyık, renk |
| **Giyimci** | Pazar tezgâhı, kılık mağazası, lüks butik: her bölgede biri |
| **Dükkân** | ATM aletleri, altınla alınan sigorta ve reklamsız |
| **Oyun salonu** | Üç mini oyun, günde bir jeton |
| **Reklam panosu** | Günde bir ödüllü, uydurma reklam |
| **Otobüs** | Bölge bitince sonrakine götürür, sonra bölgeler arası gidip gelir |

**Çaycı Hasan** yol gösterir: "Hasan'a sor" deyince sıradaki işi söyler, okla yerini gösterir, akşam gününe yorum yapar.

**Gece** ya bir işe çıkarsın ya uyursun. Sekiz kişinin 20 işi var, dört ayrı oyunla: sokakta kaçış, apartmanda daire bulma, zabıtadan saklanma, eşleştirme.

| Mini oyun | Ne yapıyorsun | Ödülü |
|---|---|---|
| **Para yağmuru** | Patlayan borudan düşen parayı kasayla yakala, damgalı sahteden kaç. 20 saniye | Lopa |
| **Deste kulesi** | Sallanan desteyi tam üste bırak, taşan kesilir | Yarının ilk işlerine çift prim |
| **Çelik kasa** | Kadranı çevir, ibre yeşile gelince dur. 3 kilit, 30 saniye | Lopa ve altın |

Üçü de kolay başlar. İyi oynadıkça seviye artar, takılırsan düşer; yani zorluk oyuncuya göredir. Jetonsuz oynamak serbest, ama yalnız rekor yazılır. Salon gişeden daha çok kazandırmasın diye ödüller küçük.

## Hikâye

Herkes ATM'yi yapay zekâ sanıyor. İçinde insan var, onu da ilan "veznedar" diye işe almış. Beş bölgenin beş ayrı hikâyesi ve beş ayrı gündüz işi var:

| Bölge | Gündüz işi |
|---|---|
| Mahalle | Banknot denkleştirme, küçük avans: hesap geçmişine bak, kime vereceğine karar ver |
| Meydan | Para bozma: "beşlik verme, dokuz kâğıt olsun" |
| Sahil | Makine taklidi: müşteri konuşur, makine gibi cevap verirsin |
| Havalimanı | Döviz, yutulan kart: kimliğe bak, doğru kartı sahibine ver, çalıntıyı parçala |
| Köy | Kumbara: tepsiden düğmeyi, kapağı ayıkla, bozukluğu say, kâğıt parayla öde |

Seçimler üç sayaçta birikir: seni sevenler, sırrını bilenler, kirli işler. Müdür olunca kendi bankanı açarsın. Kredi masasına oturursun, bölümler gerçek saatle açılır, 48. saatte levhanın altına ne yazılacağını seçersin: dört son.

## Paranı neye harcarsın

| Yer | Ne alınır | Kalıcı mı |
|---|---|---|
| **Yeni ATM** | Her gün gelir getirir, beşi bitince bölge biter | Evet |
| **ATM'yi geliştir** | Her bölgede 5-6 basamak, çoğunda iki karttan birini seçersin. Sonraki bölge için en az dördü şart. Biri hep stajyer | O bölgede |
| **Gardırop** | 15 eşya: şapka, gözlük, kıyafet, ayakkabı ve yanındaki (radyo, kitap, kedi). Üç ayrı mağazada satılır, altı özelliğe puan verir | Evet |
| **Altın rafı** | Çanta sigortası, reklamsız. Oyunda kazanılan altınla | Evet |

| Özellik | Ne işe yarar |
|---|---|
| **Hız** | Yuvaya ve bankaya daha çabuk varırsın |
| **Zekâ** | Hilede yakalanma ve ceza azalır, 2 puandan sonra yakalanma ihtimali yazar |
| **Güç** | Hırsız çantadan daha az kapar |
| **Karizma** | Müşteri daha sabırlı, bahşiş daha büyük |
| **Şans** | Müşteri arada "üstü kalsın" der, 10 Lopa |
| **Dikkat** | Sahte banknot ve tutmayan satır bir süre sonra kendini belli eder |

**Reklam:** Günde bir kez, 5 saniye, uydurma marka. Süre ve ödül düğmede yazıyor, istenirse vazgeçiliyor. Çalınan parayı geri getirir ya da primin yarısı kadar ek para verir. Gerçek reklam ağı ve gerçek ödeme yok.

**Kontrol:** Oyuncu yalnız dokunur, adam kendi yürür. Parayı parmakla sürüklemek konuşuldu, dokunmalı kalması seçildi (23 Aralık).

## İlk 5 dakika

| Süre | Ne oluyor | Oyuncu ne öğreniyor |
|---|---|---|
| 0:00 | İlk müşteri 50 istiyor, 50'lik destenin üstünde ok beliriyor | Dokun, VER'e bas |
| 0:15 | İkinci müşteri 130 istiyor | Banknotları birleştirmek |
| 0:25 civarı | Üçüncü müşteri para yatırıyor, içinden biri sahte | Tek tek bak: kasaya ya da parçala |
| 1:15 civarı | İlk akşam mahalleye çıkıyor: ilk alet ya da ilk yeni ATM | Kazandığını harcamak |
| 1:30 civarı | 2. gün genelgesi: kart ve şifre, yeni bir sahte | Karşılaştırıp karar vermek |
| 3:00 civarı | İlk kez bankaya yol, ardından gardırop ve oyun salonu | Parayı korumak, kendine harcamak |
| 8:00 civarı | Beşinci ATM ve dört alet tamam, Meydan açılıyor | Bölge bitirmek |

**İyi hissettiren an:** Tutar tam denk gelince banknotlar sesle fırlar, altınlar dökülür, çalışan zıplar.

## Ekonomi

Bütün sayılar [ekonomi.json](../ekonomi.json) dosyasında.

| Gelir | Miktar |
|---|---|
| Para çekme | tutarın %10'u |
| Para yatırma | tutarın %4'ü, yakalanan sahte başına 5 Lopa |
| Borç, havale | borcun %8'i, havalenin %5'i |
| Şifre, kontör, bakiye | 7, 7 ve 5 Lopa |
| Sorunlu kartı geri çevirme | 6 Lopa |
| Döviz | tutarın %15'i |
| Üst üste 5 doğru | 10 Lopa bahşiş |
| Mesai | dakikada 20 Lopa |
| Stajyerin işi | primin dörtte üçü |
| OTO'nun yaptığı iş | primin onda üçü, bahşiş serisi ilerlemez |
| Oyun kapalıyken | saatte 100 Lopa, en çok 2 saat |

| Bölge | Yeni ATM fiyatları | Alet fiyatları | Kira (dükkân başına, her akşam) |
|---|---|---|---|
| Mahalle | 30, 45, 60, 80 | 35 - 85 | 3 - 5 |
| Meydan | 90, 130, 180, 240 | 80 - 300 | 5 - 7 |
| Sahil | 240, 310, 390, 470 | 200 - 520 | 6 - 9 |
| Havalimanı | 480, 580, 690, 800 | 420 - 820 | 11 - 15 |
| Köy | 700, 850, 1000, 1150 | 600 - 1000 | 12 - 18 |

Evler 180, 650, 1600 ve 4200 Lopa. Üç akşam üst üste hiçbir şeye parası yetmeyene fiyatlar dörtte bir iner.

### Hedeflere kaç dakika?

![Dört oyuncu tipi beş bölgeyi kaçıncı dakikada bitiriyor](ekonomi-grafik.svg)

| Oyuncu | İlk satın alma | 3. yükseltme | Mahalle biter | Meydan | Sahil | Havalimanı | Köy, müdür olur |
|---|---|---|---|---|---|---|---|
| Hiç dokunmayan | 1,7 dk | 7,7 dk | 21 dk | 47 dk | 84 dk | 133 dk | **175 dk** |
| OTO'ya bırakan | 1,2 dk | 3,3 dk | 8 dk | 20 dk | 39 dk | 66 dk | **98 dk** |
| Makul oynayan | 1,2 dk | 3,3 dk | 8 dk | 17 dk | 35 dk | 60 dk | **89 dk** |
| Optimum oynayan | 1,1 dk | 1,1 dk | 6 dk | 12 dk | 26 dk | 44 dk | **69 dk** |

Hiç dokunmayan bile takılıp kalmıyor, hiçbir yol iki dakikada bitmiyor. "Hiç dokunmayan" ilk dersteki üç müşteriye bakar, sonra gişeye elini sürmez, yalnız akşam alışverişini yapar. "OTO'ya bırakan" makinenin bilmediği işleri kendi yapar.

[strateji.js](../araclar/strateji.js) ile 24'er oyunun ortancası, oyunun gerçek kurallarıyla. Yalnız gişe, yol ve kısa akşam duraklamaları sayılır: gece işi, konuşma, mini oyun, ev ve gezme dahil değil. **Oyuncunun okuma ve dokunma hızı varsayım, gerçek oyuncuyla ölçülmedi.** Ardından kendi bankasının dokuz bölümü gerçek saatle 32-48 saate yayılır.

### Önce ve sonra

| Sorun | Önce | Sonra |
|---|---|---|
| İlk hedef uzaktı, "varılmıyor" geri bildirimi geldi | Makul oyuncu ilk hedefe 5. günde, 7,3 dk | 3. günde, 5,5 dk |
| Yeni başlayan daha da geç kalıyordu | 6. gün, 9,1 dk | 3. gün, 6,7 dk |
| Araçlar çok kolay alınıyordu | İlk akşam 6 alışveriş | İlk akşam 3 alışveriş, araç fiyatları iki üç kat |
| Makineler oyuncunun önüne atlıyordu | Dedektör alınca sahte zulaya atılamıyordu | OTO kapalıyken karışmaz, açınca hepsini yapar |
| Hiç oynamamak oynamak kadar kazandırıyordu | 3. gün 223 ve 273 Lopa | 213 ve 282 Lopa |
| OTO'ya bırakmak oynamaktan hızlıydı | Beş bölge OTO ile 88 dk, makul oynayarak 89 dk | 98 ve 89 dk. Nedeni bir kural hatasıydı: makinenin yaptığı iş tam prim alıyordu. [Denge ajanı](../ajan/README.md) ölçerken çıktı |
| Kıyafete para harcamak zarardı | Hızına harcayan ortalama 14,2 dk, harcamayan 12,9 dk | 12,8 ve 12,9 dk |
| Çocuklar gelince oyun uzadı | Makul oyuncu 14,1 dk | 12,9 dk (daha seyrek geliyorlar, göndermenin ödülü 2 yerine 6 Lopa) |
| Büyüteç her yeni parada yüzün üstünde açılıyordu | Her parada yeniden sürüklemek gerekiyordu | Köşede bekliyor, küçük yazıda bırakılırsa sıradaki parada da orada kalıyor. Sahteye oyuncu karar veriyor |
| Sahte yazı okununca ipucu değişmiyordu | Büyüteç kayınca yine "sürükle" diyordu | Bir kez okunan yazı o para için geçerli, ipucu "Parçala"ya geçiyor |
| Reklam habersiz açılıyordu | Düğmede yalnız "+13" yazıyordu, vazgeçilmiyordu | "Reklam izle (5 sn) +13 Lopa", reklamda "Vazgeç, ödül alma" |
| "Geliştir"e ilk dokunuşta dükkân yerine konuşma çıkıyordu | Dokunuş kayboluyordu | Konuşma bitince dükkân kendiliğinden açılıyor |
| Turistte tutar doğruyken VER yanmıyordu | İpucu "VER'e bas" derken düğme gri | İpucu tutarı söylüyorsa ve eldeki tamsa yeşil |

## Vazgeçilen 2 fikir

- **Gökyüzü memuru:** Kasabanın çelişen hava isteklerini yönetmek. İlginçti ama kuralı anlatmak uzun sürüyor, bir günde dengelemek zor.
- **Otomatın içindeki adam:** ATM'nin ilk haliydi. Raftan ürün atmak tek hareketti, para denkleştirmek her müşteride küçük bir bulmaca çıkarıyor.
