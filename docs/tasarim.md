# ATM'nin İçindeki Adam

> Kısa molada telefonunda oynayan biri için, dışarıdan kullanılan ATM simülatörleri yerine, makinenin içinde banknotu elle denkleştirme sayesinde "tam tutturdum" hissi veren oyun.

**Tema:** Mahalle ATM'si kendi kendine çalışmıyor, içinde minik bir çalışan var. Müşteri 180 yazıyor, sen 100 + 50 + 20 + 10 verip yuvadan itiyorsun. Banka ve para birimi (Lopa) uydurma.

**Görünüş:** 3 boyutlu, telefonda dik ekran, sabit kamera. Tarayıcıda çalışır (three.js, MIT lisansı), bütün modeller kodla çizilir, hazır model kullanılmaz.

![Oyun ekranı](oyun-ekrani.jpg)

## Çekirdek döngü

![Çalış, bankaya götür, güçlen, devret, yeni bölge](dongu.svg)

**Gündüz** gişede çalışırsın. **Akşam** parayı hırsızlara kaptırmadan bankaya götürür, mahalleye çıkarsın. **Sabah** genelgede yeni bir iş ya da kural gelir. Bir gün Mahalle'de 45 saniye (ilk gün 30), sonraki bölgelerde 47-50 saniye. Gişe kapanınca içeride kalanlara da bakılır, robotla ölçünce bir gün gerçekte 60-75 saniye tutuyor.

**Acelesi olana:** Akşam hesabındaki **Sonraki gün** haritayı, yolu ve konuşmaları atlayıp ertesi günün gişesini açar. Çantayı kurye götürür ve onda birini alır, paran yetiyorsa kira kendiliğinden ödenir. Atlanan sahneler kaybolmaz, haritaya çıkınca oynar. Kapaktaki **Hızlı tur** 60 saniyelik ayrı bir oyundur: yalnız para verirsin, tutarlar gitgide zorlaşır, her doğru bir saniye ekler (en çok 30). Kendi rekoru vardır, asıl kayda dokunmaz ([hizli-tur.js](../hizli-tur.js)).

**İlerleme:** Her bölgede 5 ATM kurarsın, Meydan'dan sonra en az dört alet de gerekir, sonra otobüs gelir: Mahalle, Meydan, Sahil, Havalimanı, Köy. Kurduğun ATM'ler sensiz çalışır, parası her gün borudan düşer. Köy de bitince müdür olur, kendi bankanı açarsın. Açtığın bölgelere akşamları otobüsle dönebilirsin: ATM'leri ve aletleri bıraktığın gibi durur, gün ilerlemez.

**Bir gün:** gündüz gişe, akşam sokak (kira, yemek, alışveriş, ziyaret), gece ya bir iş ya uyku. Çalışmak ve gece işi enerjini yer, yemek ve uyku geri verir. Yorgun adam yavaşlar, oyun hiç kilitlenmez.

## Gişedeki işler

| Müşteri | Sen ne yapıyorsun | Ne zaman gelir |
|---|---|---|
| **Para çekiyor** | Tutarı banknotlarla denkleştirip VER'e basıyorsun | 1. gün |
| **Para yatırıyor** | Paralar tek tek önüne geliyor. Gerçeği kasaya koyuyor, sahteyi parçalıyorsun. Büyüteç ve mor ışık gizli sahteyi gösteriyor | 1. gün |
| **Kart ve şifre** | Yazdığı şifreyi ve bakiyesini bankadakiyle karşılaştırıyorsun. Tutmuyorsa satıra dokunup kartı geri veriyorsun | 2. gün |
| **Borç ödüyor** | Verdiği paradan borcu çıkarıp para üstünü veriyorsun | 4. gün |
| **IBAN'a havale** | IBAN, alıcı adı ve bakiye tutuyorsa gönderiyorsun | 6. gün |
| **Kontör yüklüyor** | Telefon numarası ve bakiye tutuyorsa yüklüyorsun | 7. gün |
| **Şifre değiştiriyor** | Eski şifre bankadakiyle, yeni şifre tekrarıyla aynı olmalı | 8. gün |
| **Bakiye soruyor** | Şifresi tutuyorsa fiş veriyorsun | kartla birlikte |
| **Çocuk** | Rastgele tuşlara basıyor. Para verilmez, avucundaki harçlık alınmaz, eve gönderilir | 2. gün |
| **Döviz bozduruyor** | Günün kuruyla çarpıp Lopa veriyorsun | Havalimanı |
| **Bölgenin kendi işi** | Küçük avans, para bozma, makine taklidi, yutulan kart, bozukluk sayma | Her bölgede biri |

**Yanlış yaparsan** gün içindeki ilk ihtar bedava, sonrakiler maaşından kesilir. Hata ekranı neyi kaçırdığını gösterir.

**Hile:** Eksik verip farkı cebine atabilir, yakaladığın sahteyi saklayıp başkasına verebilirsin. Müşterinin hâline bakarsın: uyuklayan ve telefona dalan zor fark eder, büyüteçli hep yakalar. Sahteyi zulana atarken de görebilir, görürse ihtar gelir. Üç kez şüphe çekersen müfettiş gelir, cebini alır. Dürüst günün de ayrı primi var.

**Bankaya yol:** Çanta 80 Lopa'yı geçince yolu yürürsün. Yanaşan hırsıza dokunursun, kaçar. Masuma dokunursan özür parası ödersin. Kaptırmadıkça hırsızlar hızlanır ve kurnazlaşır: kimi gazeteyle saklanır, kimi başına tencere takar, iki kez dokunmak gerekir. Çok kaptırırsan kolaylaşır.

**OTO düğmesi:** Çalışanın ya da dedektörün varsa duvarda durur. Kapalıyken öndeki müşteri hep senindir, istersen cebe de atarsın; çalışan arkadakilere bakar. Açıkken öndekini de çalışan ve makineler alır, ama payın onda üçe iner ve düğmede yazar: kendin yapmak daha kârlıdır. Paraya dokunduğun müşteri senin kalır.

## Mahalle: akşamki ana ekran

Masanın üstünde duran küçük bir şehir maketi: evler bahçe içinde ve birbirinden ayrı, aralarda ağaç, bank, patika var. ATM kurmadığın adalarda binalar soluktur, kurunca renklenir. Her ATM'nin önünde sıra, içinde bir çalışan vardır. Her bölgenin planı ayrıdır.

**Haritada gezme:** Tek parmak şehri kaydırır, iki parmak ya da fare tekerleği büyütür ve küçültür. Sağ alttaki harita düğmesi bütün şehri gösterir, adam düğmesi kamerayı adama döndürür. Ekranda en çok iki yazılı etiket durur, uzaklaşınca yalnız simgeler kalır.

**Yerdeki para:** Her akşam şehrin üç köşesine birkaç Lopa düşer. Gezen bulur, bulmayan bir şey kaybetmez. Üçünün toplamı sıradaki ATM fiyatının onda birini geçmez, yani gişenin yerini tutmaz.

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
| **Çelik kasa** | Kadranı çevir, ibre yeşile gelince dur. 3 kilit, 36 saniye, ustalaştıkça kısalır | Lopa ve altın |

Üçü de kolay başlar. İyi oynadıkça seviye artar, takılırsan düşer; yani zorluk oyuncuya göredir. Jetonsuz oynamak serbest, ama yalnız rekor yazılır. Salon gişeden daha çok kazandırmasın diye ödüller küçük.

## İcat: makineye gizlice insan işi takmak

Oyunun en özgün parçası. Akşam bir fikir (Çay, Fal, Şarkı...) ve kime yapacağını seçer, altı parça emeği el işi, söz ve tamir arasında bölersin. Ertesi gün gişedeki her doğru işlem icada emek katar, her hata bir pürüz bırakır. Akşam dört komşu tek tek puan tabelası kaldırır.

- **Gizli kural yok.** Dört puanın dördünün de tek nedeni var ve ekranda yazar: kime yaptın, emeği doğru işe mi verdin, ne kadar uğraştın, pürüz kaldı mı.
- **Denediğin deftere geçer.** "Çay + Yaşlılar: iyi gider" yazar, ezberlemek gerekmez.
- **Sonucu günlerce sürer.** Tutan icat meraklı getirir ve beş akşam azalarak kazandırır. Aynı fikri tekrarlarsan komşular "bunu görmüştük" der.

Kararın sonradan puana dönüşmesi fikrini Game Dev Tycoon'un oynanış videolarını izleyerek aldık. Bizde fark: puanı gişedeki el işin belirliyor.

## Gişeyi bozan anlar

| Ne | Nasıl |
|---|---|
| **Sürprizler** | Kart çekişmesi, elektrik kesintisi, sıkışan kaset, hapşırık tutma, "makine misin" sınavı. İlki 2. günde |
| **Sabah kararı** | Gazeteci, komşunun kopyası, ruhsat gibi olaylar. Seçtiğinin sonucu günler sonra döner |
| **Söz** | Esnaf "yarın hepsi yirmilik olsun" der. Ertesi gün tekrar söylemez, hatırlarsan bahşiş ve dostluk var, unutana ceza yok |
| **Fişe not** | Üzgün müşterinin fişine bir cümle yazarsın. Akşam sokakta o kişiyle karşılaşırsın, sen olduğunu bilmez |
| **Dekont** | Kedi. Destelerin üstüne yatar, okşayınca kalkar |
| **Hava** | Yağmurda ve sıcakta müşterinin sayısı, kıyafeti ve isteği değişir |

## Hikâye

Herkes ATM'yi yapay zekâ sanıyor. İçinde insan var, onu da ilan "veznedar" diye işe almış. Beş bölgenin beş ayrı hikâyesi ve beş ayrı gündüz işi var:

| Bölge | Gündüz işi |
|---|---|
| Mahalle | Banknot denkleştirme, küçük avans: hesap geçmişine bak, kime vereceğine karar ver |
| Meydan | Para bozma: "beşlik verme, dokuz kâğıt olsun" |
| Sahil | Makine taklidi: müşteri konuşur, makine gibi cevap verirsin |
| Havalimanı | Döviz, yutulan kart: kimliğe bak, doğru kartı sahibine ver, çalıntıyı parçala |
| Köy | Kumbara: tepsiden düğmeyi, kapağı ayıkla, bozukluğu say, kâğıt parayla öde |

Seçimler üç sayaçta birikir: seni sevenler, sırrını bilenler, kirli işler. Müdür olunca kendi bankanı açarsın. Kredi masasına oturursun, bölümler gerçek saatle açılır, 48. saatte levhanın altına ne yazılacağını seçersin: dört son. Bankanı dört aşamada büyütürsün (tabela, yan kanat, saat kulesi, genel merkez); haritadaki bina da değişir.

## Paranı neye harcarsın

| Yer | Ne alınır | Kalıcı mı |
|---|---|---|
| **Yeni ATM** | Her gün gelir getirir, beşi bitince bölge biter | Evet |
| **ATM'yi geliştir** | Her bölgede 5-6 basamak, çoğunda iki karttan birini seçersin. Meydan'dan başlayarak sonraki bölge için en az dördü şart. Biri hep stajyer | O bölgede |
| **Gardırop** | 15 eşya: şapka, gözlük, kıyafet, ayakkabı ve yanındaki (radyo, kitap, kedi). Üç ayrı mağazada satılır, altı özelliğe puan verir | Evet |
| **Kendi bankan** | Dört büyüme aşaması, 2.500 - 24.000 Lopa. Her akşam 60 - 650 Lopa getirir. Oyunun sonunda biriken para buraya gider | Evet |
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

**Kontrol:** Adam kendi yürür, oyuncu dokunur. Eldeki paraya bir dokunuş geri koyar, iki dokunuş verir. İncelenen banknot sürüklenip parçalayıcıya ya da kasetlere bırakılabilir. Aynı işlerin düğmeleri de durur, ikisi de çalışır.

**İlk açılış:** Yükleniyor ekranı (ATM para verir, çubuk dolar) kapanınca çaycı Hasan ATM'nin önünde sekiz cümleyle anlatır: burası ne, sen kimsin, ekran, raf, para deliği, alt kattaki ev. Cümleler dokununca ilerler. Ardından gişede ilk üç müşteriyle dokuna dokuna eğitim başlar: yalnız gösterilen yer açıktır, sahte ve gerçek para ters yere konmaz, takılan oyuncuya başka yol gösterilir. İkisi de atlanmaz ve bir kez çıkar; "Baştan başla" ikisini de yeniden açar. Gişe, Hasan konuşurken parça parça arkada kurulur.

**Giriş filmi:** Dönen oyuncu kapaktaki "Hikâyeyi izle" ile 21 saniyelik filmi açar: herkes ATM'yi yapay zekâ sanıyor, kapak düşüyor, içinde sen varsın. Dokununca sıradaki kareye geçer, "Geç" bitirir.

## İlk 5 dakika

| Süre | Ne oluyor | Oyuncu ne öğreniyor |
|---|---|---|
| 0:00 | İlk müşteri 50 istiyor, 50'lik destenin üstünde ok beliriyor | Dokun, VER'e bas |
| 0:15 | İkinci müşteri 130 istiyor | Banknotları birleştirmek |
| 0:25 civarı | Üçüncü müşteri para yatırıyor, içinden biri sahte | Tek tek bak: kasaya ya da parçala |
| 1:15 civarı | İlk akşam mahalleye çıkıyor: ilk alet ya da ilk yeni ATM | Kazandığını harcamak |
| 1:30 civarı | 2. gün genelgesi: kart ve şifre, çocuk müşteri | Karşılaştırıp karar vermek |
| 3:00 civarı | İlk kez bankaya yol, ardından gardırop ve oyun salonu | Parayı korumak, kendine harcamak |
| 5:00 civarı | Beşinci ATM tamam, Meydan açılıyor | Bölge bitirmek |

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
| Sahil | 270, 350, 440, 530 | 225 - 580 | 6 - 9 |
| Havalimanı | 540, 650, 770, 900 | 470 - 920 | 11 - 15 |
| Köy | 830, 1000, 1180, 1360 | 710 - 1180 | 12 - 18 |

Evler 180, 650, 1600 ve 4200 Lopa. Üç akşam üst üste hiçbir şeye parası yetmeyene fiyatlar dörtte bir iner.

### Hedeflere kaç dakika?

![Dört oyuncu tipi beş bölgeyi kaçıncı dakikada bitiriyor](ekonomi-grafik.svg)

| Oyuncu | İlk satın alma | 3. yükseltme | Mahalle biter | Meydan | Sahil | Havalimanı | Köy, müdür olur |
|---|---|---|---|---|---|---|---|
| Hiç dokunmayan | 2,6 dk | 9,3 dk | 21 dk | 41 dk | 69 dk | 104 dk | **136 dk** |
| OTO'ya bırakan | 1,1 dk | 1,2 dk | 7 dk | 14 dk | 28 dk | 45 dk | **64 dk** |
| Makul oynayan | 1,1 dk | 1,2 dk | 5 dk | 13 dk | 26 dk | 43 dk | **63 dk** |
| Optimum oynayan | 0,8 dk | 0,8 dk | 4 dk | 9 dk | 17 dk | 28 dk | **44 dk** |

25 Aralık'ta tempo hızlandı: dakikalar dörtte bir kısaldı, bitirme günü aynı kaldı (makul oynayan yine 34. günde, OTO'ya bırakan 37. günde müdür oluyor). Hiç dokunmayan bile takılıp kalmıyor. **Zayıf yer:** Elle oynayan ilk on günde OTO'ya bırakandan günde yalnız yüzde 5 fazla kazanıyor (368 ve 351 Lopa) ve ikisi aynı dakikada bitiriyor, çünkü OTO okumakla vakit harcamıyor. Fark gün sayısında: üç gün. Tempo hızlanmadan önce OTO'nun payını 0,3'ten 0,2'ye, icada kattığı emeği yarımdan çeyreğe indirmeyi ayrı ayrı denedik (16'şar oyun): bitiş en çok 2-3 dakika oynadı, ölçümün kendi oynaması kadar. Bu yüzden sayılara dokunmadık. "Hiç dokunmayan" ilk dersteki üç müşteriye bakar, sonra gişeye elini sürmez, yalnız akşam alışverişini yapar. "OTO'ya bırakan" makinenin bilmediği işleri kendi yapar.

[strateji.js](../araclar/strateji.js) ile 24'er oyunun ortancası, oyunun gerçek kurallarıyla. Yalnız gişe, yol, icat ve kısa akşam duraklamaları sayılır: gece işi, konuşma, mini oyun, ev ve gezme dahil değil. Bu bölge sürelerine bankanı büyütmek girmez, o Köy'den sonra. **Oyuncunun okuma ve dokunma hızı varsayım, gerçek oyuncuyla ölçülmedi.** Ardından kendi bankasının dokuz bölümü gerçek saatle 32-48 saate yayılır.

### Önce ve sonra

| Sorun | Önce | Sonra |
|---|---|---|
| İlk hedef uzaktı, "varılmıyor" geri bildirimi geldi | Makul oyuncu ilk hedefe 5. günde, 7,3 dk | 3. günde, 5,5 dk |
| Yeni başlayan daha da geç kalıyordu | 6. gün, 9,1 dk | 3. gün, 6,7 dk |
| Araçlar çok kolay alınıyordu | İlk akşam 6 alışveriş | İlk akşam 3 alışveriş, araç fiyatları iki üç kat |
| Makineler oyuncunun önüne atlıyordu | Dedektör alınca sahte zulaya atılamıyordu | OTO kapalıyken karışmaz, açınca hepsini yapar |
| Hiç oynamamak oynamak kadar kazandırıyordu | 3. gün 223 ve 273 Lopa | 213 ve 282 Lopa |
| OTO'ya bırakmak oynamaktan hızlıydı | Beş bölge OTO ile 88 dk, makul oynayarak 89 dk | Düzeltince 98 ve 89 dk, son sürümde 64 ve 63 dk. Nedeni bir kural hatasıydı: makinenin yaptığı iş tam prim alıyordu. [Denge ajanı](../ajan/README.md) ölçerken çıktı |
| Oyunun sonunda para işe yaramıyordu | Robot oyuncu 96. günde 113 bin Lopa ile geziyordu | Kendi bankasını büyütmek 44.500 Lopa istiyor, karşılığını her akşam veriyor |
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
