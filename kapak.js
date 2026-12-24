// ATM'nin ön kapağı: üstünde "YAPAY ZEKÂ, İÇİNDE KİMSE YOK" yazan robot yüzü. Düşünce içerideki adam görünür. Giriş filmi ve Hasan'ın anlattığı bölüm kullanır
import * as T from "three";
import * as P from "./parca.js";
const { koy, kutu: yk, silindir, sekil, tuval } = P, PI = Math.PI, YAZI = "'Lopa',Helvetica,Arial", bx = (w, h, d, m) => sekil(new T.BoxGeometry(w, h, d), m), levha = (w, h, m) => new T.Mesh(new T.PlaneGeometry(w, h), m), nokta = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export function kapakYap({ M, EN, UST, ON, ORTA }) {
  const kapak = new T.Group(), W = EN + .3, H = UST - .06; koy(kapak, ORTA, .2, ON + .12); 
  kapak.add(koy(yk(W, H, .09, M("#2f7d5b"), .04), 0, H / 2, 0), koy(bx(W - .12, H - .12, .02, M("#a9763f")), 0, H / 2, -.05)); for (const x of [-1, 1]) for (const y of [.14, H - .14]) kapak.add(koy(silindir(.05, .05, .03, M("#d9a04a", { metalness: .5, roughness: .32 }), 14), x * (W / 2 - .13), y, .05, PI / 2));
  const yuz = levha(W - .34, H - .34, new T.MeshStandardMaterial({ roughness: .7, map: tuval(760, 868, (c, w, h) => { c.fillStyle = "#256a4c"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d9a04a"; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = "#1a2326"; c.beginPath(); c.roundRect(120, 92, w - 240, 372, 56); c.fill(); c.strokeStyle = "#d9a04a"; c.lineWidth = 12; c.stroke(); c.fillStyle = "#d9a04a"; c.fillRect(w / 2 - 7, 44, 14, 50); nokta(c, w / 2, 44, 20); c.textAlign = "center"; c.fillStyle = "#fff1cf"; c.font = `800 158px ${YAZI}`; c.fillText("YAPAY ZEKÂ", w / 2, 632, w - 90); c.font = `700 74px ${YAZI}`; c.fillStyle = "#f2c14e"; c.fillText("İÇİNDE KİMSE YOK", w / 2, 738, w - 120); }) })); kapak.add(koy(yuz, 0, H / 2, .052));
  const isikli = new T.MeshBasicMaterial({ color: "#8ff0b0" }), px = (W - .34) / 760, gozler = [-1, 1].map(x => { const q = new T.Mesh(new T.CircleGeometry(.24, 30), isikli); kapak.add(koy(q, x * .43, H / 2 + (434 - 232) * px, .06)); return q; }), agiz = [-2, -1, 0, 1, 2].map(i => { const q = levha(.14, .1, isikli); kapak.add(koy(q, i * .19, H / 2 + (434 - 384) * px, .06)); return q; });
  return { g: kapak,
    // u: 0 kapalı, 1 yerde. titre: yana titreme, konusur: ağız ışıkları oynar
    guncelle(u, t, titre = 0, konusur = false) { koy(kapak, ORTA + titre, .2, ON + .12, u * (PI / 2 - .015), 0, 0); const kirp = t % 1.9 < .12; gozler.forEach(q => q.scale.set(1, kirp ? .12 : 1, 1)); agiz.forEach((q, i) => q.scale.y = konusur ? .5 + 1.5 * Math.abs(Math.sin(t * 11 + i * 1.3)) : .5); isikli.color.set(u > .1 ? "#3a4f45" : "#8ff0b0"); },
    birak() { yuz.material.map.dispose(); yuz.material.dispose(); isikli.dispose(); } };
}
// "SEN": adamın tepesinde, onu gösteren etiket
export function senYap() {
  const sen = new T.Sprite(new T.SpriteMaterial({ alphaTest: .5, map: tuval(256, 200, (c, w) => { c.fillStyle = "#23262a"; c.beginPath(); c.roundRect(14, 10, w - 28, 130, 16); c.fill(); c.beginPath(); c.moveTo(88, 138); c.lineTo(168, 138); c.lineTo(128, 194); c.fill(); c.fillStyle = "#fff6e4"; c.beginPath(); c.roundRect(24, 20, w - 48, 110, 10); c.fill(); c.beginPath(); c.moveTo(102, 128); c.lineTo(154, 128); c.lineTo(128, 178); c.fill(); c.fillStyle = "#a83e32"; c.textAlign = "center"; c.font = `800 104px ${YAZI}`; c.fillText("SEN", w / 2, 112); }) })); sen.renderOrder = 9;
  return { g: sen, guncelle(k, t, x, KAT, ON) { sen.visible = k > .01; if (!sen.visible) return; const b = k * (1 + Math.sin(PI * k) * .35); sen.scale.set(.66 * b, .52 * b, 1); sen.position.set(x - .44, KAT + 1.56 + Math.abs(Math.sin(t * 4)) * .05, ON + .62); /* derinliğe de yazar: arkadaki kenar çizgisi yazının üstünden geçmesin */ }, birak() { sen.material.map.dispose(); sen.material.dispose(); } };
}
