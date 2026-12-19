# Çukurambar Spor Kulübü — web sitesi

Bağımlılığı olmayan, statik bir site. Tasarım: "B · Su". Kaynak `src/` içinde, üretilen site `site/` içinde.
Bu klasör depodaki diğer uygulamadan bağımsızdır.

## Nasıl üretilir?

Node 22 yeterli; `npm install` yok.

```
node web/build.mjs            # src/ → site/ üretir ve doğrular (önizleme: noindex)
node web/build.mjs --check    # yalnızca doğrular, dosya yazmaz; site/ kaynakla aynı değilse hata verir
node web/build.mjs --strict   # tanımlı her rotanın sayfası da üretilmiş olmalı
node web/build.mjs --index    # yayın: noindex kalkar, sitemap.xml ve açık robots.txt yazılır
node web/build.mjs --base=/alt-yol/   # 404 sayfasındaki bağlantıların ön eki (site alt klasörden sunuluyorsa)
```

`site/` elle düzenlenmez; her üretimde silinip yeniden yazılır.

Yerelde bakmak için: `cd web/site && python3 -m http.server 8080` → http://localhost:8080

Üretim şunları denetler, biri bile tutmazsa `site/` yazılmaz: her sayfada tek `<h1>`, benzersiz `<title>`,
her iç bağlantının bir sayfaya ve her görselin `src/assets/` içindeki bir dosyaya gitmesi, sayfa içi `#` hedefleri,
`alt` ve `width/height` taşımayan görsel, yinelenen `id`, ve yasak dizgeler (`{{`, `[ÜCRET`, `data-picture-slot`,
`undefined`, `[object Object]`, `NaN`).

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
    css/               tokens.css → base.css → components.css → diğerleri (alfabetik) tek dosyada birleşir
    js/site.js         yalnızca mobil menü (site JS olmadan da çalışır)
    assets/            arma ve fotoğraflar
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

## Yayına almadan önce

- [ ] `node web/build.mjs --strict` hatasız geçiyor (bütün rotaların sayfası var).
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

- [ ] "Yüzmeyi öğretiriz. Sözümüz yazılı." (`data.promise.title`): söz gerçekten yazılı bir belge olarak veriliyor mu?
      Değilse "Sözümüz var." yap.
- [ ] Öğrenme sözü ve "Dört adım" Minikler, Gelişim ve Yetişkin bire bir sayfalarında gösteriliyor; Yetişkin teknik
      grup ve Masters sayfalarında bilerek yok (yüzme bilenlere yönelik). Söz hangi programlar için geçerli?
      (`data.mjs` → `teachesFromScratch`)
- [ ] "Ders saatini birlikte belirleriz; takım saatleri sabit." (/tesisler/ ve /tesisler/or-an/) ve "Ders saatini
      birlikte belirleriz." (Hoşdere, Söğütözü) — `src/pages/venues.mjs`.
- [ ] Tesis sayfalarındaki program cümleleri: "Altısı da Or-An’da.", "Altı programdan dördü Hoşdere’de.",
      "Söğütözü’nde yalnızca 18 yaş üstü bire bir ders var." (program listesinden üretilir).
- [ ] "Önce gelişim grubu, sonra altyapı. Takıma seçmeyle geçilir." ve üç aşamalı yol (/yaris-takimi/): Gelişim →
      Altyapı → takım sırası kulübün gerçek yolu mu? (`src/pages/team.mjs`)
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
