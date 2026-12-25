# Kendi oyunumuzu kırma denemesi (T7)

24 Aralık 2026'da, oyuncunun hile yapabileceği yollar gerçekten denendi. Aynı gün güncel kodla yeniden denendi, sonuç aynı. Her bulgu kararıyla birlikte bir issue: [kayıt](https://github.com/Biontra/atm-oyunu/issues/1), [çevrimdışı kazanç](https://github.com/Biontra/atm-oyunu/issues/2), [banka saati](https://github.com/Biontra/atm-oyunu/issues/3), [ölçüm sunucusu](https://github.com/Biontra/atm-oyunu/issues/4), [bozuk kayıt, düzeltildi](https://github.com/Biontra/atm-oyunu/issues/5).

Sedat'ın oyunu üstünde deneme **henüz yapılmadı**: 24 Aralık'ta oyununun linki ve reposu elimizde yoktu. Listesi en altta.

## Kayıt dosyası

| Deneme | Ne oldu | Karar |
|---|---|---|
| Parayı 1 milyar yapmak | **Geçti**, oyun kabul ediyor | Tek oyunculu, bilerek kabul. Kimsenin sırasını almıyor |
| Günü 9999 yapmak | **Geçti** | Aynı |
| Para eksi, harf ya da sonsuz | Reddedildi, oyun yedek kayıttan ya da baştan açılıyor | Sağlam |
| Yarıda kesilmiş kayıt | Reddedildi | Sağlam |
| İki sekmede açıp eskisini kapatmak | Eski sekme yeni ilerlemeyi siliyordu | Düzeltildi: yalnız son başlanan sekme yazar, öbürü kapağa döner |
| Tarayıcının deposu doluyken oynamak | Sayfa arkada kalınca eski kayda dönüyordu | Düzeltildi: bellekteki oyun sürer |
| 4.000 rastgele bozulmuş kayıt | Çökme yok ([karistir.js](../araclar/karistir.js)) | Bulunan 2 açık düzeltildi |

## Saat

| Deneme | Ne oldu | Karar |
|---|---|---|
| Saati 1 gün ya da 1 yıl ileri almak | Çevrimdışı kazanç 2 saatlik tavanda kalıyor: öbür ATM'lerin bir günlük gelirinin yarısı | Sağlam |
| Her seferinde bir gün ileri alıp 10 kez açmak | 2.000 Lopa kazandırıyordu | 26 Aralık'ta düzeltildi: 2 saatlik tavan bir oyun gününün toplamı, yeni güne kadar tekrar açmak para vermiyor |
| Saati geri almak | Kazanç 0, banka bölümünün sayacı geri gitmiyor | Sağlam |
| Saati ileri alıp banka bölümlerini açmak | **Açılıyor** | Bilerek kabul, aynı neden |

## Sunucu (yalnız deneme linkinde çalışan ölçüm)

| Deneme | Ne oldu | Karar |
|---|---|---|
| Aynı isteği 3 kez yollamak | Tek satır kalıyor | Sağlam |
| Süreyi geriye almak | Eski süre korunuyor | Sağlam |
| 10 yıllık süre, olmayan ekran adı | Reddedildi (400) | Sağlam |
| Başka siteden yollamak | Reddedildi (403) | Tarayıcıyı durdurur |
| Site adını taklit eden bir betik | **Uydurma oturum yazabilir**, tablo 3.000 satırda duruyor | Bilerek kabul. Kişisel veri yok, 10 kişilik bir deneme |

## Neyin sunucuda doğrulanması gerekirdi

Tarayıcıdaki her şey oyuncunun elinde: para, gün, saat. Bu oyunda sorun değil, çünkü sıralama, takas ve gerçek para yok. Bunlardan biri eklenirse para hareketleri ve saat sunucuda tutulmalı, tarayıcı yalnız "şunu yapmak istiyorum" demeli.

## Sedat'ın oyununda denenecekler

- Kaydı aç, parayı ve seviyeyi değiştir, sayfayı yenile.
- Paraya eksi sayı, harf ve çok büyük sayı yaz: oyun açılıyor mu?
- Telefonun saatini 1 gün ileri al, sonra geri al: çevrimdışı kazanç ne oluyor?
- Alışveriş düğmesine çok hızlı arka arkaya bas: para bir kez mi düşüyor?
- İki sekmede aynı anda aç: hangi kayıt kalıyor?
- Sunucusu varsa aynı isteği tekrar yolla.
