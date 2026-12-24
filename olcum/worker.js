// Deneme linkinin ölçümü: iki adres, yalnız yazar. Okumak için: npx wrangler d1 execute atm-olcum-db --remote --command "SELECT * FROM oturum"
import { oturum, gorus } from "./dogrula.js";
const IZINLI = ["https://biontra.github.io", "http://localhost:8862"], TAVAN = 3000;
export default {
  async fetch(istek, env) {
    const kaynak = istek.headers.get("origin") ?? "", yol = new URL(istek.url).pathname, bas = { "access-control-allow-origin": IZINLI.includes(kaynak) ? kaynak : IZINLI[0], vary: "origin", "cache-control": "no-store" }, yanit = kod => new Response(null, { status: kod, headers: bas });
    if (istek.method !== "POST" || !IZINLI.includes(kaynak)) return yanit(istek.method === "POST" ? 403 : 404); const ham = await istek.text(); if (ham.length > 1200) return yanit(413); let b; try { b = JSON.parse(ham); } catch { return yanit(400); }
    const tablo = yol === "/oturum" ? "oturum" : yol === "/gorus" ? "gorus" : null; if (!tablo) return yanit(404); const k = tablo === "oturum" ? oturum(b) : gorus(b); if (!k) return yanit(400);
    const { n } = await env.DB.prepare(`SELECT COUNT(*) n FROM ${tablo}`).first(); if (n >= TAVAN) return yanit(429);
    if (tablo === "oturum") await env.DB.prepare("INSERT INTO oturum (no, grup, gun_yazildi, sn, ilk_yukseltme, oyun_gunu, bolge, islem, yer, dar, surum) VALUES (?1, ?2, date('now'), ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10) ON CONFLICT(no) DO UPDATE SET sn = excluded.sn, ilk_yukseltme = COALESCE(oturum.ilk_yukseltme, excluded.ilk_yukseltme), oyun_gunu = excluded.oyun_gunu, bolge = excluded.bolge, islem = excluded.islem, yer = excluded.yer WHERE excluded.sn >= oturum.sn").bind(k.no, k.grup, k.sn, k.ilk, k.gun, k.bolge, k.islem, k.yer, k.dar, k.surum).run();
    else await env.DB.prepare("INSERT INTO gorus (no, grup, eglence, birakma, hafta, surum) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(no) DO UPDATE SET eglence = excluded.eglence, birakma = excluded.birakma, hafta = excluded.hafta").bind(k.no, k.grup, k.eglence, k.birakma, k.hafta, k.surum).run();
    return yanit(204);
  },
};
