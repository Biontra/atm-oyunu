# Oyuncu testi (T6)

**Durum, 24 Aralık 2026: henüz kimse denemedi.** Ölçüm hazır ve denendi, linkler gönderilecek. Aşağıya oyuncu gelmeden sayı yazılmaz.

## Nasıl ölçülüyor

| Ne | Nasıl |
|---|---|
| Oturum süresi | Yalnız oyun ekranda ve oynanırken sayılır. Açılışta çıkan 0 saniye yazılır, ortancaya katılmaz |
| İlk yükseltmeye kadar süre | İlk alet ya da ikinci ATM alındığı an |
| Çıkış noktası | Son görülen ekran: açılış, gişe, yol, mahalle, dükkân gibi |
| Üç soru | Akşam ekranındaki "Bırakıyor musun? 3 kısa soru" |

İsim, IP, telefon modeli kaydedilmez. Oturum numarası rastgele. Oyuncu açılışta "Sayma" derse hiçbir şey gitmez. Normal linkte ölçüm dosyası hiç yüklenmez.

- Ekip 2: `https://biontra.github.io/atm-oyunu/?deneme=ekip2`
- Dışarıdan: `https://biontra.github.io/atm-oyunu/?deneme=disari`
- Okuma: `node olcum/oku.js`

## Zincirin denemesi

24 Aralık'ta deneme linki tarayıcıda baştan sona oynandı: açılıştaki bilgi satırı, ilk yükseltmede giden kayıt, üç soru ve teşekkür ekranı görüldü. Aynı biçimde tek bir kayıt sunucuya "kontrol" etiketiyle yazıldı ve geri okundu. Bozuk kayıt 400, yabancı siteden gelen istek 403 aldı. Kontrol kaydı sonuçlara katılmıyor.

## Sonuç

Hedef en az 5 Ekip 2 üyesi ve 5 dışarıdan kişi.

| | Ekip 2 | Dışarıdan |
|---|---|---|
| Oyuncu | 0 | 0 |

## Değiştirilecek tek şey

İlk 10 oyuncudan sonra en çok bırakılan yere bakılıp **bir** şey değiştirilecek, sonra `olcum.js` içindeki `SURUM` bir artırılacak. Böylece önce ve sonra ayrı okunur. On kişi kesin sonuç değildir, ipucudur.
