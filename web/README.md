# Çukurambar Spor Kulübü — web sitesi

Bağımlılığı olmayan, statik bir site. Tasarım: "B · Su". Kaynak `src/` içinde, üretilen site `site/` içinde.
Bu klasör depodaki diğer uygulamadan bağımsızdır.

## Nasıl üretilir?

Node 22 yeterli; `npm install` yok.

```
node web/build.mjs            # src/ → site/ üretir ve doğrular (önizleme: noindex)
node web/build.mjs --check    # yalnızca doğrular, dosya yazmaz; site/ kaynakla aynı değilse hata verir
node web/build.mjs --strict   # tanımlı her rotanın ve her yönlendirme hedefinin sayfası da üretilmiş olmalı
node web/build.mjs --index    # yayın: noindex kalkar, sitemap.xml ve açık robots.txt yazılır
node web/build.mjs --base=/alt-yol/   # 404 sayfasındaki bağlantıların ön eki (site alt klasörden sunuluyorsa)
```

`site/` elle düzenlenmez; her üretimde silinip yeniden yazılır.

Yerelde bakmak için: `cd web/site && python3 -m http.server 8080` → http://localhost:8080

Üretim şunları denetler, biri bile tutmazsa `site/` yazılmaz: her sayfada tek `<h1>`, benzersiz `<title>`
(canonical’ı başka sayfa olan yinelenen sayfa hariç),
her iç bağlantının bir sayfaya ve her görselin `src/assets/` içindeki bir dosyaya gitmesi, sayfa içi `#` hedefleri,
`alt` ve `width/height` taşımayan görsel, yinelenen `id`, ve yasak dizgeler (`{{`, `[ÜCRET`, `data-picture-slot`,
`undefined`, `[object Object]`, `NaN`).

Ayrıca `redirects.json` denetlenir (aşağıda "Yönlendirmeler").

`robots.txt` ve `sitemap.xml`: önizleme üretiminde `site/robots.txt` her şeyi kapatır (`Disallow: /`) ve sitemap
yazılmaz. `--index` ile `site/sitemap.xml` (dizine girebilen bütün sayfalar, canonical adresleriyle; 404 yok) ve
ona işaret eden açık bir `robots.txt` yazılır. Depoda duran `site/` önizleme üretimidir; `--index` çıktısını
depoya koyma, yayın sırasında üret.

`--check`, `site/` klasörünü kaynaktan üretilecek çıktıyla da karşılaştırır (üretimde kullanılan bayraklarla
çalıştır: yayın üretimi için `--check --index`). Fark varsa "site/ güncel değil" der.

## Yapı

```
web/
  build.mjs            üretim ve doğrulama
  src/
    data.mjs           bilgilerin TEK kaynağı: kulüp bilgisi, programlar, tesisler, adımlar, seviyeler, saatler, rotalar
    layout.mjs         sayfa kabuğu (head, üst bant, mobil menü, alt bant, alt eylem çubuğu) + esc/t/icon/waLink
    components.mjs     ortak parçalar (kartlar, söz paneli, dört adım, iletişim paneli, düğmeler…)
    pages/*.mjs        sayfa modülleri; her biri bir sayfa nesnesi ya da dizisi döndürür
    content/legal/     yasal metinler (canlı siteden birebir; elle düzenlenmez)
    content/blog/      blog yazıları (canlı siteden içe aktarıldı; elle düzenlenmez) — bkz. src/content/README.md
    content/blog-images.json   blog görsellerinin depodaki kopyaları (tools/fetch-blog-images.mjs yazar)
    css/               tokens.css → base.css → components.css → diğerleri (alfabetik) tek dosyada birleşir
    js/site.js         yalnızca mobil menü (site JS olmadan da çalışır)
    assets/            arma ve fotoğraflar; blog-*.jpg/png blog yazılarının görselleri
  redirects.json       canlı sitedeki adreslerin yeni sitedeki karşılığı (veri; yayında barındırmaya kurulur)
  tools/               içe aktarma betikleri (import-blog.mjs, fetch-blog-images.mjs); üretim bunları çalıştırmaz
  tools/video/         Tema C tanıtım videosunun kayıt ve birleştirme araçları (üretim bunları da çalıştırmaz)
  site/                üretilen çıktı
```

- Bilgiler (saat, süre, grup sayısı, adres, telefon, hangi program hangi tesiste) yalnızca `src/data.mjs` içindedir.
  Programların sayıları ve saatleri `RAW` listesindeki alanlarda (`groupMax`, `durationMin`, `schedule`, `venueIds`)
  bir kez yazılır; kartlardaki satırlar, "Kısaca" kartı, tesis listeleri, ana sayfa kartları ve açıklamalar bunlardan
  türetilir. Bir saati değiştirmek için yalnızca o alanı değiştir.
- Sayfa başlıkları, bölüm başlıkları ve giriş cümleleri (ör. "Yaz ya da ara.", "İlk derste ne olur?") ilgili
  `src/pages/*.mjs` dosyasındadır.
- "Dört adım" ve "Öğrenme sözü" bölümlerinin hangi program sayfasında görüneceğini `data.mjs` içindeki
  `teachesFromScratch` belirler. "Sıradaki program" bağlantıları `data.mjs`’teki program sırasını izler.
- Kaynakta bütün bağlantılar kök-mutlak yazılır (`/tesisler/or-an/`, `/assets/arma.png`); üretim bunları sayfanın
  derinliğine göre göreli yola çevirir. Böylece site herhangi bir alt klasörden de çalışır.
- Onaylanmamış bilgi eklenmez: kişi adı, ücret, yarış sonucu, sayı, yorum yok.

## Tema C — "Sürreal havuz" (ayrı çıktı)

Aynı içerik, başka bir görünüm: her sayfa aynı sürreal havuz dünyasının başka bir yerine açılır. Ortak site (`site/`)
bu temadan etkilenmez; tema `src/themes/c/` içinde durur ve `site-c/` klasörüne üretilir.

```
node web/build.mjs --theme=c            # src/ + src/themes/c/ → site-c/ üretir ve doğrular
node web/build.mjs --theme=c --check    # yalnızca doğrular; site-c/ kaynakla aynı değilse hata verir
node web/build.mjs --theme=c --explicit-index   # iç bağlantılar …/index.html ile biter (klasör adresi sunmayan barındırma için)
node web/build.mjs --theme=c --out=../klasor    # çıktıyı başka bir klasöre yazar (web/ ve src/ hedef olamaz)
```

```
src/themes/c/
  theme.mjs        tema tanımı: gövde sınıfı, sayfa başındaki pencere, ek betikler, ana sayfanın tema sürümü
  shots.mjs        her sayfanın penceresi: kamera, bakılan nokta, akşam saati, telefon için ayrı kadraj
  pages/home.mjs   ana sayfanın tema sürümü (kaydırdıkça gökten derine inen yolculuk + ortak sitedeki bölümler)
  css/NN-*.css     ortak CSS'ten sonra, dosya adı sırasıyla eklenir; her kural body.theme-c altındadır
  js/c-scene.js    WebGL sahnesi (tek tam ekran gölgelendirici; kütüphane yok) ve iç sayfa pencereleri
  js/c-journey.js  ana sayfa yolculuğunun sürücüsü
  js/c-site.js     küçük yardımcılar (kaydırınca üst bant, bölümlerin belirmesi)
```

- Ana sayfa dışındaki bütün sayfalar ortak `src/pages/` modüllerinden gelir; içerikleri ortak siteyle birebir aynıdır.
- Bir sayfanın penceresini değiştirmek için `shots.mjs` içindeki çekimi değiştir. İlk kare gelene kadar görünen CSS
  posteri `css/11-backdrop.css` içindedir ve çekimle aynı kadrajı izler; çekim değişirse posteri de güncelle.
- WebGL yoksa ya da "hareketi azalt" açıksa sahne yerine CSS posteri kalır, ana sayfa yolculuğu tek ekrana iner;
  içerik her durumda okunur.
- Arma yalnızca görsel olarak kullanılır (`assets/arma.png`), yeniden çizilmez.
- Tanıtım videosu bu çıktının gerçek ekran kaydından üretilir; araçlar ve adımlar `tools/video/README.md` içinde.
- Yalnızca Chromium'da, yazılım çizimiyle denendi. Gerçek telefonda akıcılık ve Safari/Firefox görünümü ölçülmedi;
  yayına almadan önce gerçek cihazda bakılmalı.

## Eksik fotoğraflar

Fotoğrafı olmayan TESİS KARTLARINDA yazısız, soluk armalı sakin bir panel görünür (ızgara hizası için).
Tek başına duran fotoğraf blokları (takım, antrenörler, program grupları, Hoşdere sayfasının üst görseli)
fotoğraf yokken hiç basılmaz; anahtar doldurulunca kendiliğinden görünür. Fotoğraf gelince dosyayı
`src/assets/` içine koy, `src/data.mjs` içindeki `photos` kaydında ilgili anahtarı doldur ve yeniden üret:

```js
hosdere: { src: '/assets/hosdere-havuz.webp', width: 1200, height: 900, alt: 'Hoşdere Portakal Çiçeği Rezidans havuzu' },
```

| Fotoğraf | Dosya adı (`src/assets/`) | Veri anahtarı | Nerede görünür | Şimdi ne görünüyor |
| --- | --- | --- | --- | --- |
| Hoşdere havuzu | `hosdere-havuz.webp` | `photos.hosdere` | /tesisler/hosdere/ üst görseli; ana sayfa, /tesisler/, /kulup/, /iletisim/, Minikler, Gelişim, yetişkin program sayfalarındaki Hoşdere kartı; diğer tesis sayfalarındaki "Diğer tesisler" kartı | Kartlarda armalı panel; Hoşdere sayfasında üst görsel yok, adres kartı tam genişlikte |
| Yarış takımı | `takim.webp` | `photos.takim` | /yaris-takimi/ ("Takımın yanında" kartlarının altı; geniş ekranda 21:9, telefonda 16:9 kırpılır; en az 1600 px) ve /kulup/ "Takım ve antrenörler" (3:2) | Bölüm yok |
| Antrenör kadrosu | `antrenorler.webp` | `photos.antrenorler` | /kulup/ "Takım ve antrenörler" (3:2; en az 1200 px) | Bölüm yok (iki fotoğraftan biri gelirse tek geniş kart çıkar) |
| Minikler grubu | `minikler-grup.webp` | `photos.minikler` | /programlar/minikler/ ücret kartının yanı (geniş ekranda 16:10, telefonda 4:3; en az 1200 px) | Blok yok; ücret ve "Sıradaki program" yan yana |
| Gelişim grubu | `gelisim-grup.webp` | `photos.gelisim` | /programlar/gelisim/ aynı yer | Blok yok |

Öneri: yatay, WebP. Kartlarda 4:3 oranına kırpılır. Fotoğraftaki kişilerin (özellikle çocukların velilerinin)
yazılı izni olmalı.

Düşük çözünürlük: `or-an-havuz.webp` (720×405) ve `sogutozu-havuz.webp` (720×540) tesis sayfasının üst
görselinde masaüstünde yaklaşık 730 px genişlikte gösteriliyor; yüksek yoğunluklu ekranlarda yumuşak görünür.
En az 1600 px genişlikte sürümleri gelirse aynı dosya adlarıyla değiştir ve `photos.orAn` / `photos.sogutozu`
içindeki `width`/`height` değerlerini güncelle.

<!-- Yeni eksik fotoğrafları bu tabloya ekleyin. -->

## Yasal metinler

İki sayfa var; ikisine de her sayfanın alt bandından gidilir (`data.mjs` → `legalNav`, `layout.mjs` → `siteFooter`):

| Sayfa | Metnin kaynağı (canlı site) | Dosya |
| --- | --- | --- |
| `/privacy-policy/` | `/privacy-policy` sayfası ("Gizlilik Politikası — Çukurambar SK", son güncelleme 15 Ekim 2026) | `src/content/legal/privacy-policy.json` |
| `/kvkk/` | `/kvkk` adresinin 301 ile gittiği blog yazısı ("… Web Sitesi Gizlilik ve KVKK Bilgilendirmesi") | `src/content/legal/kvkk.json` |

- Metinler canlı siteden 19 Aralık 2026’da **birebir** alındı: başlıklar, paragraflar, tablo, tarihler ve e-posta
  adresleri yayımlandığı gibi. `src/pages/legal.mjs` yalnızca dizer; sözcük eklemez, çıkarmaz. Metni ne JSON’da ne de
  sayfa modülünde elle düzeltme; kulüp metni değiştirirse kaynağından yeniden alınır.
- Tek biçim farkı: metindeki e-posta adresleri tıklanabilir (`mailto:`), görünen yazı aynı.
- KVKK yazısından alınmayanlar (yasal metnin parçası değil): yazar satırı, okuma süresi, kategori etiketi ve sondaki
  iki tanıtım bağlantısı (hedefleri yeni sitede yok). Bunlar `kvkk.json` → `omitted` içinde kayıtlı. Yayın ve
  güncelleme tarihi yazının kendi kaydından geliyor.
- Gizlilik politikasında bazı ara başlıklar ("Çocuk sporcular" gibi) kaynakta düz paragraf; burada da öyle bırakıldı.

Kulübün bilmesi gerekenler (metne dokunulmadı, karar kulübün):

- [ ] Gizlilik politikası **mobil uygulamayı** anlatıyor (üyelik, sporcu kayıtları, bildirimler); web sitesini
      anlatan metin KVKK sayfasında. İki metnin yeni sitede bu hâliyle kalması onaylandı mı?
- [ ] KVKK metni Wix’teki çevrim içi rezervasyon, üyelik ve blog hizmetlerinden söz ediyor. Yeni sitede rezervasyon
      ve üyelik yok; site Wix’ten taşınırsa bu bölüm gerçeği yansıtmaz. Metni kulüp (ya da hukukçusu) güncellemeli.
- [ ] İki metinde iki ayrı başvuru adresi var: gizlilik politikasında Gmail adresi, KVKK metninde eski alan adındaki
      `info@` adresi. Eski alan adındaki posta kutusu hâlâ okunuyor mu?
- [ ] KVKK metni kendi içinde "bir hukuk uzmanı tarafından henüz onaylandığı iddiasını taşımaz" diyor.
- [x] Aynı KVKK metni blogda yazı olarak da duruyor (`/post/…-gizlilik-ve-kvkk-bilgilendirmesi`). Yazı sayfası
      üretiliyor (adres korunur), canonical’ı `/kvkk/` ve site haritasına girmiyor (`src/pages/blog.mjs` →
      `CANONICAL_PAGE`). Yazı tümüyle kaldırılacaksa `redirects.json` içinde o satır 301 yapılır.
- [ ] Blogda "Gizlilik Politikası" adlı ayrı bir yazı var (`/post/gizlilik-politikası/`, "Son güncelleme: 21 Eylül
      2026"); metni `/privacy-policy/` sayfasındakinden farklı ve daha eski. İkisi birlikte yayında kalacak mı, kulüp
      karar vermeli. Sekme başlığı karışmasın diye yazının `<title>`ı "Gizlilik Politikası — Blog yazısı" oldu.

## Blog

Adresler canlı sitedekiyle aynıdır: `/blog/` (en yeni önce, sayfa başına 24 yazı; devamı `/blog/sayfa/2/` …),
`/blog/categories/<slug>/` (aynı liste, kategoriye süzülmüş; devamı `…/sayfa/2/`) ve `/post/<slug>/`. Slug’lar
canlıdaki yazımıyla durur; Türkçe harf içerenlerin klasör adı da öyledir (`site/post/gizlilik-politikası/`),
canonical ve sitemap içinde yüzde-kodlanır. Barındırma yüzde-kodlu isteği UTF-8 klasör adına çözmelidir
(GitHub Pages, Netlify, nginx, `python3 -m http.server` böyle yapar).

> **Blog içeriği depoda değil.** Yazılarda çocuk sporcuların adları ve fotoğrafları var; bu depo herkese açık.
> Bu yüzden `src/content/blog/`, `src/assets/blog-*` ve üretilen blog sayfaları `.gitignore` içinde. İçerik
> yokken derleme blogu tek bir bilgi sayfası (`/blog/` → canlı sitedeki blog) olarak üretir, ana sayfadaki
> "Son yazılar" bölümü kalkar ve `--strict` 268 yönlendirme hedefi üretilmediği için hata verir (beklenen).
> Yayın öncesi içerik aşağıdaki komutlarla yerelde getirilir. Depoya alınması kulübün yazılı veli onayına bağlı;
> onay gelmeden `.gitignore` satırlarını kaldırma ve `site/` klasörünü içerikli bir derlemeden commit etme.

- İçerik `src/content/blog/*.json` (bkz. `src/content/README.md`); sayfaları `src/pages/blog.mjs` dizer, görünüm
  `src/css/blog.css`. Modül metne dokunmaz. Yaptığı işaretleme dönüşümleri dosyanın başında yazılı.
- **Yeni yazı / güncelleme:** `node web/tools/import-blog.mjs --sitemap`, sonra
  `node web/tools/fetch-blog-images.mjs`, sonra `node web/build.mjs`. Görsel betiği yazılardaki görselleri
  `src/assets/blog-*` olarak indirir (site dış kaynaktan görsel yüklemez; Wix kapanınca adresler de kapanabilir).
  Görseli eksik bir yazı üretimi durdurur. İndirilen ham sayfalar önbellekte durur: varsayılan `web/.cache/import`
  (depoya girmez, `web/.gitignore`), başka bir klasör için `CSK_IMPORT_DIR=…`. Canlıda lastmod tarihi önbellekteki
  kopyadan yeni olan yazı kendiliğinden yeniden indirilir.
- **Güncel mi?** `node web/tools/import-blog.mjs --check` canlı site haritasını içe aktarılmış yazılarla karşılaştırır
  (yeni / kalkan / lastmod'u değişen yazı); fark varsa 1 ile çıkar. Yayından hemen önce çalıştırılmalı.
- **Gövdedeki iç bağlantılar** yeni siteye çevrilir: hedef üretilen bir sayfaysa ona, değilse `redirects.json`
  içindeki karşılığına gider (sorgu ve `#` atılır). Hiçbir karşılığı olmayan bağlantı kaldırılır, yazısı kalır.
  Bunları görmek için: `CSK_BLOG_LINKS=1 node web/build.mjs --check`. Şu an iki adres: `/api/performance-lab.json`
  (3 yazı) ve `/aska` (1 yazı).
- **Videolar** (11 YouTube, 4 Wix videosu) gömülmez; "Videoyu YouTube’da izle" / "Videoyu aç" bağlantısı olur.
  31 yazıdaki Wix "özel HTML" kutusunun içeriği canlı sayfanın HTML’inde olmadığı için aktarılamadı; yeri boş geçilir.
- **Sık sorulan sorular** yazıların gövdesinde zaten yazılı; ayrı bir bölüm olarak yinelenmez, yalnızca `FAQPage`
  yapılandırılmış verisi olarak eklenir. Her yazıda `Article` verisi var (gerçek tarihler; yazar adı yok).
- **Kapak:** canlı yazı sayfalarında kapak görseli yok; `cover` alanı paylaşım görselidir (og:image). Kartlarda
  yalnızca gerçek fotoğraf olan 15 yazıda gösterilir (8 yazıda og:image kulüp armasıdır; kapak sayılmaz). Yazı
  sayfasının başında yalnızca gövdede zaten geçmeyen 7 kapak durur.
- **Yönlenen yazı adresi:** canlı site haritasında olup canlıda başka bir yazıya 301 veren adres
  (`/post/ankara-cocuk-yuzme-kursu-csk` → uzun adresli eşi) içe aktarılmaz; aktarıcı onu `YÖNLENDİRME` satırı ve
  `src/content/blog/_redirected.json` olarak bildirir, `redirects.json` içinde 301 satırıdır. Site haritasındaki
  234 adresten 233 yazı üretilir.
- **Türkçe olmayan on iki yazı** (1 Arapça — sağdan sola, 1 Rusça, 10 İngilizce) `blog.mjs` → `LANGS` içinde
  yazılıdır; yeni bir yabancı dilde yazı gelirse oraya eklenmeli. Başka bir yazıyla aynı başlığı taşıyan yabancı
  dildeki yazının sekme başlığına dil adı eklenir ("— English").
- Özetler ve açıklamalar canlıdaki hâliyle durur (uzun olanlar sözcük sınırında "…" ile kesilir). Bir kısmında
  canlıdan gelen bitişik cümleler var ("…getirdi.Beş…"); düzeltmesi kaynağında yapılmalı.
- Ana sayfadaki "Son yazılar" bölümü en yeni üç yazıyı kendiliğinden gösterir (`src/pages/home.mjs`).
- Üst banda "Blog" eklenince altı menü öğesi ile telefon numarası tek satıra sığmadı; geniş ekranda üst banttaki
  telefon yuvarlak bir ikon düğmesi oldu (numara iletişim bloklarında ve İletişim sayfasında yazılı).

Yayından önce:

- [ ] Yazılardaki dış bağlantıların bir kısmı Wix’e bağlı adreslere gidiyor (`lakersgursoy.wixforms.com` formları,
      `…wix-site-host.com` uygulaması, `…usrfiles.com` dosyaları, `video.wixstatic.com` videoları). Wix kapatılırsa
      bunlar kırılır; kapatmadan önce taşınmalı ya da yazılardan çıkarılmalı.
- [ ] Yazılardaki fotoğraflarda ve metinlerde sporcu ve çocuk adları/yüzleri var (canlıda yayımlandığı gibi).
      Yeni sitede de yayımlanmaları için izinlerin geçerli olduğu kulüpçe doğrulandı.
- [ ] Ücret, takvim ve "çevrim içi randevu" anlatan yazılar yeni sitenin kararlarıyla (ücret rakamı yok, çevrim içi
      randevu yok) çelişebilir; kulüp bu yazıları gözden geçirdi.

## Araçlar (ÇSK Lab)

`/araclar/` sayfası (`src/pages/tools.mjs`, `src/css/tools.css`) iki şeyi gösterir:

- **ÇSK Performance Lab** — `src/assets/performance-lab.html`: canlıdaki Performance Lab sayfasının kopyası
  (18 araç, TR/EN; tek dosya, dış kaynak yüklemez; Wix site betiği çıkarıldı).
- **Blog yazılarındaki ÇSK Lab araçları** — `src/assets/arac-*.html`: canlı yazılardaki Wix "html" gömmelerinin
  kopyası (8 hesaplayıcı, 21 teknik soru, 1 rehber). Liste ve ilk yükseklikler `src/content/araclar.json`.
  Blog yazısı üretilirken aynı araç yazının içinde, gömmenin durduğu yerde gösterilir (`blog.mjs`).

Araçlar `sandbox` iframe içinde açılır; yüksekliklerini `postMessage({ cskEmbedHeight })` ile bildirirler,
`src/js/site.js` iframe'i o yüksekliğe getirir. Veri sunucuya gönderilmez. Kaynak: canlı site, 21 Aralık 2026;
canlıda bir araç değişirse dosyayı yeniden al (yazıyı tarayıcıda açıp gömmenin belgesini kaydetmek yeterli).

## Yönlendirmeler

`web/redirects.json`, canlı sitedeki (Wix) adreslerin yeni sitedeki karşılığını tutar. **Bu dosya veridir; kendi
başına hiçbir yönlendirme yapmaz ve `site/` içine yazılmaz.** Yayın günü buradaki `301` satırları barındırma
tarafında (sunucu kuralı, `_redirects`, Wix URL yönlendirme yöneticisi… hangisi kullanılıyorsa) kalıcı yönlendirme
olarak kurulmalıdır; kurulmazsa eski bağlantılar ve arama sonuçları 404’e düşer.

Her satır:

```json
{ "from": "/about", "kind": "301", "to": "/kulup/", "reason": "…", "source": "sitemap: pages",
  "liveTitle": "…", "liveH1": "…", "needsDecision": true, "lost": "…", "blog": true }
```

- `kind: "keep"` — aynı adres yeni sitede de var (yalnızca sondaki `/` eklenir); yönlendirme gerekmez.
- `kind: "301"` — `to` adresine kalıcı yönlendirme.
- `needsDecision: true` — içeriğin yeni sitede gerçek karşılığı yok; `lost` neyin kaybolacağını söyler. Kulüp her
  biri için karar vermeli: yönlendirmeyi kabul et, içeriği yeni siteye ekle ya da eski sayfayı koru.
- `blog: true` — hedef bir blog sayfası (`/blog/`, `/blog/categories/<slug>/`, `/post/<slug>/`).
- `liveTitle` / `liveH1` — karar verirken bakılan canlı sayfanın başlığı ve H1’i (19 Aralık 2026).
- `domains` — alan adı düzeyindeki kural (eski alan adı `cukurambaryuzmekulubu.com` → yeni alan, aynı yol).
- `unknown` — tabloda henüz olmayanlar.

Kapsam (21 Aralık 2026’da canlı site haritalarıyla karşılaştırıldı): site haritalarındaki bütün adresler (20 sayfa,
6 hizmet sayfası, 1 ücret planı, 1 üye/yazar profili, 8 blog kategorisi, 234 blog yazısı), canlıdaki blog sayfalaması
(`/blog/page/2` … `/blog/page/12`), `/kvkk` ve `/privacy-policy`, ve canlıda yönlendirme olduğu GET ile görülen
25 adres (`"source": "canlıdaki yönlendirme"`).
Blog aktarımı sırasında 11 satır eklendi: yazı gövdelerinde bağlantısı olan ve canlıda yönlendirme olduğu GET ile
doğrulanan adresler (`/ekip/yigit-gursoy`, `/ai`, `/veli-rehberi`, `/terms-conditions`, `/refund-policy`,
`/post/yigit-gursoy-yuzme-antrenoru`), gövdelerde geçen iki hatalı yazı adresi, canlıda 404 veren
`/masters-yuzme-grubu-ankara`, ve karar bekleyen iki adres (`/uygunluk`, `/booking-calendar/yetişkin-özel-yüzme-dersi`
→ `/iletisim/`). `/y-gürsoy` satırının hedefi `/post/yigit-gursoy/` oldu (canlıdaki zincirin son adımı).

Üretim tabloyu her çalışmada denetler: her `to` üretilen bir sayfa olmalı, `keep` satırı aynı adrese gitmeli,
sayfası olan bir adres `301` olamaz, `from` yinelenemez, `needsDecision` satırında `lost` yazmalı. Blog sayfaları
artık üretildiği için bütün hedefler karşılanıyor; ileride üretilmeyen bir blog hedefi kalırsa hata değil **bilgi
satırı** olur, `--strict` ile hatadır.

Yayından önce:

- [ ] `needsDecision` satırlarının her biri için kulüp kararı alındı (`grep -c needsDecision web/redirects.json`).
- [ ] Wix hesabındaki 88 yönlendirmenin tamamı dışa aktarılıp tabloya eklendi (tabloda canlıda görülmüş 25
      yönlendirme var; `redirects.json` → `unknown`).
- [ ] Yayından hemen önce `node web/tools/import-blog.mjs --check` temiz (canlıda yeni ya da değişmiş yazı yok);
      değilse yeniden aktarıldı ve yeni yazı/sayfa adresleri bu tabloya eklendi.
- [ ] Eski alan adının (`cukurambaryuzmekulubu.com`) bugün nereye gittiği doğrulandı ve yeni alana 301 kuruldu;
      e-posta (MX) kayıtlarına dokunulmadı.
- [ ] `301` satırları barındırmaya kuruldu; Türkçe harfli adreslerin yüzde-kodlu hâli de eşleniyor.
- [ ] `node web/build.mjs --strict` temiz (bütün yönlendirme hedefleri üretiliyor).
- [ ] Yayından sonra tablodaki her `from` adresi tek tek denendi (200 ya da tek adımda 301).

## Yayına almadan önce

- [ ] `node web/build.mjs --strict` hatasız geçiyor (bütün rotaların ve yönlendirme hedeflerinin sayfası var).
- [ ] "Yönlendirmeler" ve "Yasal metinler" bölümlerindeki açık maddeler kapandı.
- [ ] Yayın üretimi `--index` ile yapıldı (yoksa bütün sayfalar `noindex` kalır ve `robots.txt` siteyi kapatır).
- [ ] `data.mjs` → `site.baseUrl` gerçek alan adı (canonical, Open Graph ve sitemap bundan üretilir).
- [ ] Site alan adının kökünden sunulmuyorsa `--base=/alt-yol/` verildi (yalnızca 404 sayfası için gerekir).
- [ ] Barındırma `404.html` dosyasını bulunamayan adreslerde sunuyor.
- [ ] Telefon ve WhatsApp numarası, saatler ve üç adres kulüp tarafından son kez doğrulandı.
- [ ] Ücret alanı rakamsız kaldı: "Güncel ücret ve kontenjan için WhatsApp’tan sor."
- [ ] Eksik fotoğraflar tablosu gözden geçirildi; eklenen her fotoğraf için izin var.
- [ ] 390 px ve 1440 px genişlikte bütün sayfalara bakıldı; yana kayma yok, menü klavyeyle açılıp kapanıyor.
- [ ] Paylaşım görseli (`og:image`) şimdilik arma; istenirse 1200×630 bir görsel hazırlanıp `layout.mjs` içinde değiştirilir.
- [ ] Üç tesisin "Yol tarifi al" bağlantısı telefonda açıldı; Google Haritalar doğru binayı buluyor (`venues[].mapQuery`).
- [ ] Her tesisin program listesi kulüple doğrulandı (`venues[].programmeIds`): Or-An 6, Hoşdere 4, Söğütözü 1 program.

### Kulübün onaylaması gereken metinler

Bunlar onaylı tasarımdan ya da sayfa kurulurken yazılan bağlayıcı cümlelerden geliyor; bilgi listesinde birebir
yer almıyor. Yayından önce her biri için kulüpten "evet/hayır" al.

- [x] "Yüzmeyi öğretiriz. Sözümüz yazılı." (`data.promise.title`): söz gerçekten yazılı bir belge olarak veriliyor mu?
      Değilse "Sözümüz var." yap. — **Onaylandı (kulüp, 19 Aralık 2026: "evet").** Başlık "Sözümüz yazılı." olarak kalıyor.
- [x] Öğrenme sözü ve "Dört adım" Minikler, Gelişim ve Yetişkin bire bir sayfalarında gösteriliyor; Yetişkin teknik
      grup ve Masters sayfalarında bilerek yok (yüzme bilenlere yönelik). Söz hangi programlar için geçerli?
      (`data.mjs` → `teachesFromScratch`) — **Onaylandı (kulüp, 19 Aralık 2026: "evet").** Söz Minikler, Gelişim ve Yetişkin bire bir için
      geçerli.
- [x] "Ders saatini birlikte belirleriz; takım saatleri sabit." (/tesisler/ ve /tesisler/or-an/) ve "Ders saatini
      birlikte belirleriz." (Hoşdere, Söğütözü) — `src/pages/venues.mjs`. — **Onaylandı (kulüp, 19 Aralık 2026: "evet").** Onaylanan cümle:
      "Ders saatini birlikte belirleriz; takım saatleri sabit."; kısa hâli bu cümlenin ilk yarısı.
- [ ] Tesis sayfalarındaki program cümleleri: "Altısı da Or-An’da.", "Altı programdan dördü Hoşdere’de.",
      "Söğütözü’nde yalnızca 18 yaş üstü bire bir ders var." (program listesinden üretilir).
- [x] "Önce gelişim grubu, sonra altyapı. Takıma seçmeyle geçilir." ve üç aşamalı yol (/yaris-takimi/): Gelişim →
      Altyapı → takım sırası kulübün gerçek yolu mu? (`src/pages/team.mjs`) — **Onaylandı (kulüp, 19 Aralık 2026: "evet").** Yol: Gelişim → Altyapı →
      Yarış takımı.
- [ ] Altyapı saatleri /tesisler/or-an/ sayfasında Yarış takımı satırının içinde geçiyor; Altyapı antrenmanı
      Or-An’da mı? Değilse `data.mjs` → `buildProgramme` içindeki "Altyapı:" satırını kaldır.
- [ ] Minikler girişindeki "Küçük grup" (bilgi: en fazla 8 çocuk).
- [ ] "MoveOn’daki havuzumuz" (Or-An): tesis kulübün değilse "MoveOn’un havuzunda … veriyoruz" yap
      (Hoşdere ve Söğütözü cümleleri zaten böyle yazıldı; `data.mjs` → `venues[].lead`).
- [ ] "Kulüp saatleri" / "Saatler" kartı (Hafta içi 10.00–23.00 …): bunlar bize ulaşılabilen saatler mi, havuz
      saatleri mi? Ulaşım saatleriyse başlığı "Bize ulaşabileceğin saatler" yap (`components.mjs` → `hoursCard`
      varsayılanı ve `venues.mjs` içindeki `hoursTitle`).
- [ ] Söğütözü iletişim cümlesi "Seviyeni yaz; uygun saati biz önerelim." (`data.mjs` → `venues[].contactText`).
- [ ] İletişim sayfası başlığı "Yaz ya da ara." ve giriş cümlesi (tasarımda yoktu; `src/pages/contact.mjs`).
- [ ] Program sayfalarındaki "Nerede?" giriş cümleleri ("Minikler iki tesiste. Sana yakın olanı seç.") ve
      /programlar/ giriş cümlesi (`src/pages/programs.mjs`).
- [ ] Yarış takımı sayfası: seçme koşulları (yaş aralığı, seçme tarihi) sitede yazmıyor; yazılacaksa önce `data.mjs`
      içine eklenmeli.
- [ ] Yarış takımı sayfasının sonundaki büyük söz, alt banttaki "Non Frangor — Kırılmam." ile art arda gelmesin diye
      "Yüzme bir başlangıç. Gerisi karakter." yapıldı.
- [ ] Kulüp sayfası: tarihler (24 Temmuz 2022, 27 Şubat 2023) ve "Bu söz kulübümüzün mottosu." cümlesi.

## Bilinen sınırlar

- Mobil menü JavaScript olmadan da açılır (`<details>`), ama klavye odağı menüden çıkınca kendiliğinden kapanması
  JavaScript ister; JS kapalıyken açık menü sayfanın üstünü örter, menü düğmesiyle kapatılır.
- 404 sayfası her adresten sunulduğu için bağlantıları kök-mutlaktır; site alt klasörden sunuluyorsa `--base` gerekir.
  `file://` ile açıldığında biçimsiz görünür (yerel sunucuyla bak).
- Yazı boyutu tarayıcıdan %200’e çıkarıldığında (yalnızca metin büyütme) 320–390 px genişlikte birkaç piksellik yana
  kayma kalabilir; normal tarayıcı yakınlaştırmasında yok.

<!-- Yeni maddeleri bu listeye ekleyin. -->
