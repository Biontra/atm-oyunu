-- Deneme linkinden gelen isimsiz sayılar. Oturum numarası rastgeledir; isim, IP, tarayıcı bilgisi tutulmaz.
CREATE TABLE IF NOT EXISTS oturum (
  no TEXT PRIMARY KEY, grup TEXT NOT NULL, surum INTEGER NOT NULL, gun_yazildi TEXT NOT NULL,
  sn INTEGER NOT NULL, ilk_yukseltme INTEGER, oyun_gunu INTEGER NOT NULL, bolge INTEGER NOT NULL, islem INTEGER NOT NULL, yer TEXT NOT NULL, dar INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS gorus (no TEXT PRIMARY KEY, grup TEXT NOT NULL, surum INTEGER NOT NULL, eglence TEXT NOT NULL, birakma TEXT NOT NULL, hafta TEXT NOT NULL);
