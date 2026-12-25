# Giydirme: canlı sayfalar aynı kalır, görünüm değişir

Kulübün bugünkü sitesinin üstüne giyilen görünüm. Adres, metin, fotoğraf, bağlantı, form ve randevu canlı sitenin kendisidir;
değişen yalnızca renk, yazı biçimi, düğme, kart ve sayfa başındaki havuz sahnesidir (Tema C, `../src/themes/c`).

**Durum: 25 Aralık 2026’dan beri kulübün canlı Wix sitesinde gizli denemede. Yalnızca adrese `?su=1` yazan görür; ziyaretçiler bugünkü siteyi görür. Sabitlenen kayıt: `1008dd5`.**

## Dosyalar

| Dosya | İş |
| --- | --- |
| `kaynak/su-wix.css` | Canlı sayfa yapısına göre stiller |
| `kaynak/su.js` | Öğeleri rolüne göre işaretler (`data-su`), sahne penceresini ekler. Metne dokunmaz. `__cskSu.kapat()` hepsini geri alır |
| `kaynak/yukleyici.html` | Canlı siteye konan tek parça. Adresinde `?su=1` olmayan kimsede hiçbir şey yapmaz |
| `yap.mjs` | Tema C'nin renk ve sahne dosyalarıyla birleştirir: `node web/giydirme/yap.mjs` |
| `cikti/` | Üretilen `su.css`, `su.js` ve doldurulmuş `yukleyici.html`; elle düzenlenmez |

## Gizli deneme

- Adresin sonuna `?su=1` yazan kişi yeni görünümü yalnızca o sekmede görür; başka sayfaya geçince de sürer. `?su=0` ya da sekmeyi kapatmak bitirir.
- Dosyalar bu depodan, tek bir kayda (commit) sabitlenmiş adresten ve parmak iziyle alınır. Dosya değişirse tarayıcı açmaz, sayfa bugünkü hâliyle görünür. **Kaydın bulunduğu dal silinmemelidir**; silinirse deneme açılmaz, site yine bugünkü gibi çalışır.
- Dosyalar 5 saniyede gelmezse sayfa bugünkü gibi açılır ve 10 dakika yeniden denenmez (adrese yeniden `?su=1` yazmak hemen dener).
- `raw.githubusercontent.com` yalnızca deneme içindir. Görünüm herkese açılacaksa dosyalar kalıcı bir adrese taşınmalıdır.
- Yeni sürüm: `node web/giydirme/yap.mjs`, kaydet ve gönder, sonra `node web/giydirme/yap.mjs --yukleyici <kayıt>` ve çıkan metin Wix'teki parçanın yerine konur.
- Kod eklendikten ya da değiştikten sonra Wix, bir sayfanın bekleyen eski kopyasını bir kez daha verebilir. Yeni görünüm gelmezse sayfayı bir kez yenilemek yeter.
- Kapatmak: Wix yönetim paneli → Ayarlar → Özel Kod → "ÇSK · Yeni görünüm · gizli deneme (?su=1)" → kapat ya da sil. Başka ayar gerekmez.

## Bilinmesi gerekenler

- Wix özel kod parçası en çok 15.000 karakter alır. Stil ve betik daha büyüktür: parça yalnızca küçük bir yükleyicidir.
- Ana sayfa, Kulüp, Çukurambar, Söğütözü, Oran ve iki blog yazısının gövdesi ikinci bir siteden çerçeve içinde gelir. Deneme açıkken bu yedi sayfa bugünkü gibi kalır; aynı görünüm orada ayrıca yüklenmelidir.
- `/ders-bulucu`, `/yuzme-tempo-hesaplayici` ve `/performance-lab-araclari` sayfalarındaki araçlar kendi çerçevesindedir: açık renk kalır.
- Randevu takviminde seçili, açık ve kapalı günler Wix'in kendi durum özniteliklerinden okunur; masaüstünde gün `td[data-selected]`, telefonda `button[aria-selected]` ile bellidir.
- Kapak başlığı (`#cs-cover`) olmayan sayfada içerik doğrudan sahnenin üstündedir; `csk-su-yalin` sınıfı altına koyu tül koyar.
- Randevu, fiyat ve araç sayfalarında açılış kısadır (`csk-su-kisa`): ders adları ilk ekranda görünmelidir.
- Wix sayfa yapısını değiştirirse işaretleme kuralları gözden geçirilmelidir.
- Yavaş telefon taklidinde (işlemci 4 kat yavaş, sahne kapalı) açılıştaki işlem yükü iki sayfada %17 ve %25 arttı.
- Denendi: 50 sayfa, bilgisayar ve telefon ekranında (Chromium): metin, bağlantı ve form karşılaştırması, okunmayan yazı, yatay taşma, kesilen yazı. Takvimde gün ve saat seçimi, form hataları, filtre ve giriş pencereleri. Yükleyicide geç, eksik ve hatalı dosya, geri düğmesi, önceden açılan sayfa ve kapatma. Canlıya eklendikten sonra ziyaretçi görünümü, kod çıkarılmış hâliyle karşılaştırıldı: fark yok.
- Denenmedi: gerçek üye girişi, gerçek randevu gönderimi, dolu sepet ve ödeme, üye alanı, Safari ve Firefox.
