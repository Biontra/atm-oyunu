// Kendi bankanı büyütmek: son perdede paranın gideceği yer. Her basamakta haritadaki bina değişir, akşam gelirin artar, köyden biri uğrar.
export const BOYLAR = [
  { ad: "Eski şube", fiyat: 0, gelir: 0 },
  { ad: "Işıklı tabela", fiyat: 2500, gelir: 60, ne: "Adın yayladan bile okunur", sahne: [["yayla", "Tabelanı yayladan gördüm. Koyunlar yıldız sandı."], ["sen", "Ampulleri tek tek ben taktım."], ["yayla", "Biri göz kırpıyor. O da sana benziyor."]] },
  { ad: "Yan kanat", fiyat: 6000, gelir: 150, ne: "İkinci vezne açılır, kapıda kuyruk kalmaz", sahne: [["zeliha", "İkinci vezne benim. Sandalyemi evden getirdim."], ["sen", "Sandalye almıştım sana."], ["zeliha", "O dönüyor. Para sayarken dönülmez."]] },
  { ad: "Saat kulesi", fiyat: 12000, gelir: 320, ne: "Köy saati senden öğrenir", sahne: [["saatci", "Meydandan geldim. Bu kulenin saati benden olsun."], ["sen", "Beş dakika ileri mi kurdun?"], ["saatci", "Bankaya geç kalan olmasın diye."]] },
  { ad: "Genel merkez", fiyat: 24000, gelir: 650, ne: "Çatıya altından bir heykelin dikilir", sahne: [["cayci", "Kutunun içinden çatının üstüne. Boyun da uzamış."], ["sen", "Heykel o Hasan Abi, ben hâlâ buradayım."], ["cayci", "İyi. Ona çay ısmarlayamam, sana ısmarlarım."]] },
];
export const EN_BUYUK = BOYLAR.length - 1;
export const boy = s => s.banka?.boy ?? 0;
export const siradaki = s => s.banka && BOYLAR[boy(s) + 1] || null;
export const gelir = s => s.banka ? BOYLAR[boy(s)].gelir : 0; // her akşam
export const eksik = s => { const x = siradaki(s); return x ? Math.max(0, Math.ceil(x.fiyat - s.para)) : 0; };
export function buyut(s) { const x = siradaki(s); if (s.evre !== "aksam" || s.canta || !x || s.para < x.fiyat) return []; s.para -= x.fiyat; s.banka.boy = boy(s) + 1; return [{ tur: "banka_buyudu", boy: s.banka.boy, ad: x.ad, gelir: x.gelir }]; }
export const boySaglam = x => Number.isInteger(x) && x >= 0 && x <= EN_BUYUK ? x : 0;
