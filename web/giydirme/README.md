# Giydirme: canlı sayfalar aynı kalır, görünüm değişir

Kulübün bugünkü sitesinin üstüne giyilen görünüm. Adres, metin, fotoğraf, bağlantı, form ve randevu canlı sitenin kendisidir;
değişen yalnızca renk, yazı biçimi, düğme, kart ve sayfa başındaki havuz sahnesidir (Tema C, `../src/themes/c`).

**Durum: deneme.** Hiçbir siteye bağlı değil. Canlı siteye eklenmesi kulüp sahibinin açık onayına bağlıdır.

## Dosyalar

| Dosya | İş |
| --- | --- |
| `kaynak/su-wix.css` | Canlı sayfa yapısına göre stiller |
| `kaynak/su.js` | Öğeleri rolüne göre işaretler (`data-su`), sahne penceresini ekler. Metne dokunmaz. `__cskSu.kapat()` hepsini geri alır |
| `yap.mjs` | Tema C'nin renk ve sahne dosyalarıyla birleştirir: `node web/giydirme/yap.mjs` |
| `cikti/` | Üretilen `su.css` ve `su.js`; elle düzenlenmez |

## Bilinmesi gerekenler

- Wix özel kod parçası en çok 15.000 karakter alır. Bu iki dosya daha büyüktür: parça yalnızca küçük bir yükleyici olur, dosyalar ayrı bir adresten gelir.
- Ana sayfa, Kulüp, Çukurambar, Söğütözü, Oran ve iki blog yazısının gövdesi ikinci bir siteden çerçeve içinde gelir. Aynı görünüm orada da ayrıca yüklenmelidir.
- `/ders-bulucu`, `/yuzme-tempo-hesaplayici` ve `/performance-lab-araclari` sayfalarındaki araçlar kendi çerçevesindedir: açık renk kalır.
- Wix sayfa yapısını değiştirirse işaretleme kuralları gözden geçirilmelidir.
- Randevu, fiyat ve araç sayfalarında açılış kısadır (`csk-su-kisa`): ders adları ilk ekranda görünmelidir.
- Yavaş telefon taklidinde (işlemci 4 kat yavaş, sahne kapalı) açılıştaki işlem yükü iki sayfada %17 ve %25 arttı.
- Denenmedi: üye girişi penceresi, randevu takvimi, ödeme adımları, üye alanı, sayfa yenilenmeden yapılan geçişler, 241 blog yazısının ikisi dışında kalanlar.
