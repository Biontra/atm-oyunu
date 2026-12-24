# Ekran görüntüsünden arayüz analizi (T8b)

30 ekran görüntüsü bir görüntü modeline (claude-sonnet-5-6) verildi. Model her kare için bir JSON yazdı: ekrandaki bilgi öğeleri, düğmelerin yeri ve sayısı, ana düğme, yazı yoğunluğu. Sonuç elle yazılmış doğrularla karşılaştırıldı.

```
node goruntu/calistir.js KLASÖR market    kareleri okutur, sonuc/market.json yazar
node goruntu/olc.js --ayrinti             doğrularla karşılaştırır, yanlışları tek tek yazar
```

Claude Code'un resmi komutuyla (abonelik) çalışır, API anahtarı yok. Görev metni ve JSON şeması [calistir.js](calistir.js) içinde. Hazır tarif kodu kullanılmadı.

**Kareler nereden:** Supermarket Tycoon Empire, Viral Streamer ve Bi Çay? için onar kare, YouTube'daki oynanış videolarından. Oyunları kendimiz oynarken çekmedik. Başkasının görüntüsü olduğu için kareler repoda yok, yalnız çıkan JSON var.

## Doğruluk

| Soru | Doğru |
|---|---|
| Bilgi öğeleri (para, seviye, görev...) | 28/30 |
| Düğme sayısı | 28/30 |
| Ana düğmenin yeri | 30/30 |
| Yazı yoğunluğu (az, orta, çok) | 28/30 |
| **Dördü birden doğru** | **24/30, yüzde 80** |

Tek tek sorularda ortalama yüzde 95. Bu sayı iyimser: bazı karelerde iki cevap da kabul edildi (soluk düğme sayılır mı, sayılmaz mı gibi). Yalnız tek cevabı olan karelere bakınca düğme sayısı 22/23, ana düğme 17/17, yazı 26/28, bilgi öğeleri 9/11.

**Doğruları kim yazdı:** [dogru.json](dogru.json) model cevabı görülmeden önce, karelere bakılarak Claude tarafından yazıldı. İnsan kontrolünden geçmedi.

## Yanıldığı yerler, elle düzeltilmiş hâliyle

| Kare | Modelin cevabı | Doğrusu | Neden yanıldı |
|---|---|---|---|
| market/013 | 5 düğme | 2 düğme | Açık pencerenin arkasında kararmış sekmeleri de saydı |
| market/019, 046 | İlerleme çubuğu yok | Var | Çubuk seviye rozetinin içinde, ince |
| market/079 | 7 düğme | 4-5 düğme | Ödül simgelerini düğme sandı |
| yayinci/021, 055 | Yazı "çok" (49 ve 40 kelime) | "Orta" | Perdenin arkasındaki sohbet yazılarını da saydı |

Altı yanlışın dördü aynı sebepten: model, öndeki pencere ile arkada kararan ekranı ayırmakta zorlanıyor. Görevde "koyu perdenin arkasındakiler sayılmaz" yazması yetmedi.

## Üç oyun ve bizimki

| | Supermarket Tycoon Empire | Viral Streamer | Bi Çay? | Bizim oyun |
|---|---|---|---|---|
| Ekran başına düğme (ortalama) | 3,5 | 8,1 | 3,7 | 4,2 |
| Ekrandaki kelime (ortanca) | 14,5 | 37,5 | 27 | **41** |

Bizim oyundan 5 kare alındı, ötekilerden 10. Küçük örnek, yön gösterir, kesin sonuç değildir.

## Oyuna iki karar

1. **Gişede daha az yazı.** Dört oyun içinde en çok kelime bizde çıktı. Kasetlerin altındaki "6 adet" yazısı "x6" oldu.
2. **Biri konuşurken harita susuyor.** Konuşma kutusu açıkken haritada 9 düğme birden duruyordu. Artık konuşma sürerken etiketler soluyor, göz konuşana gidiyor.

Bu iki değişiklikten sonra kareler yeniden okutulmadı, etkisi ölçülmedi.
