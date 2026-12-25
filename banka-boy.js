// Kendi bankanı büyütmek: son perdede paranın gideceği yer. Her basamakta haritadaki bina değişir, akşam gelirin artar, köyden biri uğrar. Fiyatı ve geliri ekonomi.json "banka_boyu" bölümünde
export const BOYLAR = [
  { ad: "Eski şube" },
  { ad: "Işıklı tabela", ne: "Adın yayladan bile okunur", sahne: [["yayla", "Tabelanı yayladan gördüm, keçiler yıldız sandı."], ["sen", "Ampulleri tek tek ben taktım."], ["yayla", "Biri göz kırpıyor, sana benziyor."]] },
  { ad: "Yan kanat", ne: "İkinci vezne açılır, kapıda kuyruk kalmaz", sahne: [["zeliha", "İkinci vezne benim, sandalyemi evden getirdim."], ["sen", "Sandalye almıştım sana."], ["zeliha", "O dönüyor! Para sayarken midem bulanır."]] },
  { ad: "Saat kulesi", ne: "Köy saati senden öğrenir", sahne: [["saatci", "Meydan'dan geldim, bu kulenin saati benden."], ["sen", "Beş dakika ileri mi kurdun?"], ["saatci", "Bankaya geç kalan olmasın diye."]] },
  { ad: "Genel merkez", ne: "Çatıya altından bir heykelin dikilir", sahne: [["cayci", "Kutudan çatıya çıkmışsın, boyun da uzamış."], ["sen", "Heykel o Hasan Abi, ben hâlâ buradayım."], ["cayci", "İyi, ona çay ısmarlayamam. Otur."]] },
];
export const EN_BUYUK = BOYLAR.length - 1;
export const boy = s => s.banka?.boy ?? 0;
export const siradaki = (E, s) => { const n = boy(s) + 1; return s.banka && BOYLAR[n] ? { ...BOYLAR[n], ...E.banka_boyu[n] } : null; };
export const gelir = (E, s) => s.banka ? E.banka_boyu[boy(s)].gelir : 0; // her akşam
export const eksik = (E, s) => { const x = siradaki(E, s); return x ? Math.max(0, Math.ceil(x.fiyat - s.para)) : 0; };
export function buyut(E, s) { const x = siradaki(E, s); if (s.evre !== "aksam" || s.canta || !x || s.para < x.fiyat) return []; s.para -= x.fiyat; s.banka.boy = boy(s) + 1; return [{ tur: "banka_buyudu", boy: s.banka.boy, ad: x.ad, gelir: x.gelir }]; }
export const boySaglam = x => Number.isInteger(x) && x >= 0 && x <= EN_BUYUK ? x : 0;
