# src/content — içe aktarılan içerik

Bu klasördeki JSON dosyaları **elle yazılmadı**; canlı (Wix) siteden `tools/import-blog.mjs` ile içe aktarıldı.
Elle düzeltme yapma: bir sonraki içe aktarmada üzerine yazılır. Metin canlı sitedekiyle aynıdır; yalnızca
işaretleme sadeleştirilmiştir. Bir yazıyı değiştirmek gerekiyorsa önce kaynağında düzelt, sonra yeniden aktar
(ya da Wix kapandıktan sonra bu dosyaları kaynak kabul edip bu notu güncelle).

## Yeniden çalıştırma

Node 22 ve `curl` yeterli; `npm install` yok.

```
node web/tools/import-blog.mjs               # eksik sayfaları indirir, hepsini dönüştürür, dosyaları yazar
node web/tools/import-blog.mjs --offline     # ağa çıkmaz; önbellekteki HTML'i yeniden dönüştürür
node web/tools/import-blog.mjs --refresh     # önbelleği yok sayar, bütün sayfaları yeniden indirir (~3–4 dk)
node web/tools/import-blog.mjs --sitemap     # yazı listesini de canlı siteden yeniler (yeni yazılar için)
node web/tools/import-blog.mjs --only=<slug> # tek yazı; _index.json ve _categories.json yazılmaz
node web/tools/import-blog.mjs --dry         # dosya yazmaz, yalnızca özet (eksik/bayat sayfaları yine indirir)
node web/tools/import-blog.mjs --check       # yalnızca okur: canlı site haritası ile içe aktarılmış yazılar aynı mı
```

- Önbellek klasörü `CSK_IMPORT_DIR` ile verilir (varsayılan `web/.cache/import`). İçinde
  `sitemaps/blog-posts.xml` (yazı listesi) ve `posts/<slug>.html` (ham sayfalar, toplam ~500 MB) durur.
  Önbellek depoya girmez (`web/.gitignore`). Site haritasındaki lastmod önbellekteki kopyadan yeniyse sayfa yeniden
  indirilir (yalnızca gün yazan lastmod o günün sonu sayılır).
- Canlıda başka bir yazıya 301 veren adres (önbellekteki sayfanın canonical'ı başka bir slug) yazı olarak alınmaz;
  `YÖNLENDİRME` satırı basılır ve `blog/_redirected.json` içine yazılır. `redirects.json`'a 301 satırı eklenmeli.
- Canlı siteye yalnızca GET atılır; aynı anda tek istek, istekler arası ~300 ms, 4 deneme. `HTTPS_PROXY`
  tanımlıysa `curl` kullanır.
- Betik sonunda özet basar. `HATA` satırı içe aktarılamayan yazıdır (çıkış kodu 1); `UYARI` satırı bilgi
  içindir ("kategori yok": yazının canlıda kategorisi yok; "metin farkı": dönüştürülen gövdenin görünür metni
  canlı gövdeyle aynı değil — bu görülürse dosyayı kullanmadan önce bak).
- Çıktı kararlıdır: aynı önbellekle iki kez çalıştırınca dosyalar bayt bayt aynı çıkar. Listede artık olmayan
  yazının JSON dosyası silinir.

## blog/

```
blog/
  <slug>.json        her yazı için bir dosya (dosya adı = canlı adresteki slug; Türkçe harf içerebilir, NFC)
  _index.json        liste: en yeni önce
  _categories.json   kategoriler: yazı sayısına göre
  _redirected.json   site haritasında olup canlıda başka yazıya yönlenen adresler: [{ "slug", "to" }]
```

### `<slug>.json`

```jsonc
{
  "slug": "ornek-yazi",                  // canlı adresteki yazımıyla (/post/<slug>), çözülmüş (yüzde kodsuz)
  "url": "/post/ornek-yazi",             // canlıdaki yol; yönlendirme tablosu için
  "title": "…",                          // sayfadaki <h1>, olduğu gibi
  "published": "2026-12-17T03:32:11.928Z", // article:published_time (ISO, UTC)
  "modified": "2026-12-17T03:53:53.238Z",  // article:modified_time
  "description": "…",                    // <meta name="description">, olduğu gibi (500 karaktere kadar çıkabilir)
  "excerpt": "…",                        // og:description, olduğu gibi (çoğunda description ile aynı)
  "categories": [{ "slug": "kurumsal-güven", "name": "Kurumsal Güven" }], // boş olabilir
  "tags": [{ "slug": "çocuk-yüzme", "name": "çocuk yüzme" }],             // çoğunda boş
  "cover": null,                         // ya da aşağıdaki nesne
  // "cover": { "src": "https://static.wixstatic.com/media/…", "width": 1320, "height": 875,
  //            "alt": "", "source": "og:image", "inBody": true }
  "readingMinutes": 2,                   // canlıdaki "2 dakikada okunur" değerinden; yoksa null
  "body": "<p>…</p><h2>…</h2>…",         // temiz HTML, tek satır (aşağıya bak)
  "faq": [{ "question": "…", "answer": "…" }],     // FAQPage JSON-LD; düz metin, cevapta "\n" olabilir
  "howTo": [{ "name": "…", "steps": [{ "name": "…", "text": "…" }] }], // HowTo JSON-LD; çoğunda boş
  "embeds": [{ "type": "youtube", "id": "…", "src": "https://www.youtube.com/embed/…" }],
  "stats": { "words": 310, "images": 0, "tables": 0, "headings": 6 },
  "internalLinks": ["/linkler", "/post/…"],        // gövdedeki iç bağlantılar (tekil, sıralı)
  "source": { "url": "https://www.cukurambarsporkulubu.com/post/…", "sitemapLastmod": "2026-12-17" }
}
```

**`body`** yalnızca şu öğeleri içerir, hiçbirinde `class`, `style`, `data-*`, `id` yoktur:
`p, h2, h3, h4, ul, ol, li, a[href][rel], strong, em, blockquote, figure, img[src][alt][width][height],
figcaption, table, thead, tbody, tr, th[scope], td, hr, br` ve yer tutucu yorum `<!--embed:N-->`.

- Tablolar: Wix'te başlık hücresi yoktur, başlık yalnızca kalın yazıdır. İlk satırın bütün dolu hücreleri yalnızca
  kalın yazıysa (ve altındaki satırların hepsi öyle değilse) o satır `<thead>` içinde `<th scope="col">` olur;
  gövdedeki her satırın ilk hücresi yalnızca kalın yazıysa o hücre `<th scope="row">` olur. Sarmalayan `<strong>`
  kalkar, metin aynı kalır. Kalın işaretlenmemiş başlık satırı tanınmaz (`<td>` kalır).

- Gövdede `<h1>` yoktur; canlıda gövde içinde `h1` varsa `h2` olur. Başlık `title` alanındadır, gövdede yinelenmez.
- Bağlantılar: kulübün kendi alan adlarına (`www.cukurambarsporkulubu.com`, eski `cukurambaryuzmekulubu.com`)
  gidenler kök-mutlak yola çevrilir (`/post/…`, `/linkler`; sorgu ve `#` korunur, yol çözülmüş yazılır).
  Dış bağlantılar `href`'ini korur ve `rel="noopener"` alır. `mailto:`/`tel:` olduğu gibi kalır.
  Wix'in "#39" gibi yazılara kendiliğinden eklediği `/blog/hashtags/…` bağlantıları kaldırılır, metin kalır.
- Görseller `static.wixstatic.com/media/<dosya>` adresini (dönüştürme eki olmadan, özgün dosya) ve özgün
  `width`/`height` değerlerini taşır; `alt` canlıdaki metindir (boş olabilir). Her görsel bir `<figure>` içindedir.
- Canlıdaki düğmeler (`button` bloğu) tek bağlantılı paragraf olur: `<p><a href="…">metin</a></p>`.
- Boş satır paragrafları ve Wix sarmalayıcıları atılır. Altı çizili/renkli yazı düz metne iner.
- `<!--embed:N-->` gövdede gömülü içeriğin durduğu yeri gösterir; `embeds[N]` ne olduğunu söyler:
  - `{ "type": "youtube", "id", "src" }` — YouTube videosu
  - `{ "type": "video", "src" }` — Wix'te barınan MP4 (`video.wixstatic.com`)
  - `{ "type": "iframe", "src" }` — başka bir iframe
  - `{ "type": "html", "src": null }` — Wix "HTML gömme" bloğu; içeriği sayfa HTML'inde yok (tarayıcıda sonradan
    yükleniyor), bu yüzden içe aktarılamadı. Şablonda atlanmalı.

**`cover`**: Canlı yazı sayfalarında görünür bir kapak görseli yok; bu alan sayfanın paylaşım görselidir
(`og:image`). `src` ve ölçüler kaynağın verdiği gibidir (Wix dönüştürme ekiyle). `inBody: true` ise aynı görsel
gövdede de vardır (`alt` oradan alınır); `false` ise `alt` boştur.

### `_index.json`

```jsonc
[{ "slug": "…", "title": "…", "date": "2026-12-17T12:45:57.110Z", "modified": "…",
   "categories": ["yüzme-rehberi", "kurumsal-güven"],   // kategori slug'ları
   "excerpt": "…", "cover": null, "readingMinutes": 2 }]
```

Sıra: `date` (yayın tarihi) azalan; eşitlikte slug.

### `_categories.json`

```jsonc
[{ "slug": "yüzme-rehberi", "name": "Yüzme Rehberi", "url": "/blog/categories/yüzme-rehberi",
   "count": 133, "posts": ["…slug…"] }]                 // posts: en yeni önce
```

`slug` canlı adresteki yazımıyladır (bazıları Türkçe harfli: `kurumsal-güven`, `resmî-başarılar`,
`yüzme-rehberi`, `kulüp-tarihi`; bazıları değil: `cocuk-yuzme-akademisi`). Bir yazı birden çok kategoride
olabilir; kategorisiz yazılar hiçbir listede yer almaz.
