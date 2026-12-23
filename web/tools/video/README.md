# Tanıtım videosu araçları

Tema C sitesinin sayfa açılışlarını **sitenin gerçek ekran kaydıyla** videoya çevirir. Üretilmiş (yapay) görüntü yoktur:
her kare, tarayıcıda açılan sayfanın kendisidir. Üretim (`build.mjs`) bu klasörü kullanmaz.

## Gerekenler

Node 22, Playwright ve Chromium, ffmpeg, Python 3 (numpy ve Pillow ile). Yazı tipleri siteyle aynı yerden (Google Fonts)
yüklendiği için kayıt sırasında ağ erişimi gerekir.

## Adımlar

```
node web/build.mjs --theme=c                                   # 1. siteyi üret (web/site-c)

node web/tools/video/capture.js web/tools/video/masaustu.is.json \
     --site=web/site-c --out=/tmp/csk-video                    # 2. kaydet → /tmp/csk-video/clips/*.mp4

python3 web/tools/video/assemble.py web/tools/video/masaustu.kurgu.json \
     --clips=/tmp/csk-video/clips --out=/tmp/csk-video/csk-yeni-site-tanitim.mp4   # 3. birleştir
```

- Kayıt yavaştır: yazılım çizimiyle kare başına yaklaşık 1,2 saniye (bir dakikalık video için ~45 dakika). `--only=home,kulup`
  ile yalnızca seçilen klipler kaydedilir; klipleri birkaç süreçte paralel kaydetmek için listeyi `--only` ile böl.
- `--quick` yarı çözünürlükte hızlı deneme kaydı yapar (`ad.quick.mp4`).
- Her klibin yanında bir `.json` durur (kare sayısı, konsol hataları, sahnenin canlanıp canlanmadığı). `samples` ile istenen
  kareler `frames/` klasörüne yazılır; `sheet.py` bunları tek tabloda toplar:
  `python3 web/tools/video/sheet.py tablo.png 3 800 /tmp/csk-video/frames/*.png`
- Geçişi denemek için: `python3 web/tools/video/assemble.py … --strip=4:/tmp/gecis.png` (4. geçişin kareleri; video yazılmaz).

## Dosyalar

```
capture.js            sayfaları kare kare kaydeder (kendi küçük dosya sunucusunu açar)
clock.js              sanal saat: sayfaya her kareden önce eklenir
ortala.js             hareket bulanıklığı: hızlı karelerde ara kareleri çizip ışıklarını ortalar (kanal kartları)
assemble.py           klipleri birleştirir; sayfalar arası "odak" geçişi, sonda siyaha kapanış, sessiz ses izi
sheet.py              kareleri tek bir kontrol tablosunda toplar
cards/                açılış ve kapanış kartları (intro.html, outro.html, kart.css)
                      kanal kartları: acilis.html, kapanis.html, kanal.css, kanal.js, kanal-kavramlar.js
kare.js               kanal kartlarından tek kareler alır (kavram denemeleri, kontrol tabloları)
kanal.is.json         kanal kartlarının kayıt listesi (kavram × açılış/kapanış × yatay/dikey)
masaustu.is.json      masaüstü (1280×720 görünüm × 1,5 = 1920×1080) kayıt listesi: hangi sayfa, ne kadar, nasıl kaydırılır
masaustu.kurgu.json   masaüstü kurgusu: kliplerin sırası, kullanılan aralıkları ve geçiş süreleri
```

## Kanal kartları: canlı havuzlu açılış ve kapanış

Kanalın her videosunda kullanılacak açılış (3 sn) ve kapanış (5 sn) ekranları; yatay (1920×1080) ve dikey (1080×1920).
Arka plan sitenin kendi canlı havuz sahnesidir, üstünde arma (yalnızca görsel olarak) ve imza durur.

```
node web/tools/video/kare.js --site=web/site-c --out=/tmp/kare --kart=acilis,kapanis --k=a,b,c \
     --bicim=yatay,dikey --t=0,1,2,2.9                         # tek kareler (deneme: --hizli)

node web/tools/video/capture.js web/tools/video/kanal.is.json \
     --site=web/site-c --out=/tmp/kanal --only=acilis-b-yatay  # klip → /tmp/kanal/clips/acilis-b-yatay.mp4
```

- Üç kavram vardır (kamera yolu, yerleşim, süreler `cards/kanal-kavramlar.js` içinde; alanları dosyanın başında anlatılır):
  **a · Dalış** havuzun üstünden portala iner, yüzeyi geçer · **b · Katedral** suyun altında, ışık kemerlerinin arasında ·
  **c · Portal** havuza yukarıdan bakar, arma sudaki halkanın ortasındadır.
- Adres parametreleri: `k` kavram · `alt` imzanın altına kısa satır (ör. dizinin adı, en çok 40 karakter) · `yazi=0`
  yalnızca sahne (yazı ve grafik ekranlarının arkası için) · `t` kartı o saniyede dondurur.
- Kayıt listesinde kartlar `"sahne": true` ve `"warm": 0` ile verilir: `capture.js` sahnenin döngüsü başlayana dek bekler,
  sonra kartın çizelgesini yeniden kurar; ilk kare tam t = 0'dır. Kapanışın süresi (`dur`) 10 saniyeye dek uzatılabilir
  (ör. YouTube bitiş ekranı için): kamera 12. saniyeye dek yol alır, hareket durmaz.
- **Hareket bulanıklığı** (`"bulanik": true`, `ortala.js`): hızlı karelerde sahne, obtüratör açıkken geçen sürede birkaç
  ara anda çizilir ve ışıkları ortalanır; dalış kesik kesik değil akıcı görünür. Ara kare sayısı hıza göre seçilir (en çok
  32), arma ve yazı bulanıklaşmaz. Tam çözünürlükte bir ara kare yaklaşık bir saniyede çizilir: bir açılış 10 dakika kadar
  sürer. `--quick` denemelerinde bulanıklık kapalıdır.
- Sahnenin saati de t = 0'da hep aynı değerden başlar; aynı kart her kayıtta aynı sonucu verir. `kare.js` kareleri klibin
  o andaki karesidir (bulanıklıksız hâliyle).
- Kayıttan sonra klibin `.json` dosyasında `"cls":"c-gl"` ve `"errs":[]`, bulanıklıkta ayrıca `"tuval"` klibin çözünürlüğü
  (ör. `1920x1080`) olmalıdır. Yarım kalan kaydın `.json` dosyası yoktur.
- Kenarları daha yumuşak istersen kayıt listesinde `"scale": 2.25` (kare.js'te `--olcek=2.25`); çizim iki kattan uzun sürer.
- WebGL olmayan bir tarayıcıda (ya da bağlam yolda kaybolursa) kart yine oynar: sahnenin yerini marka yeşili bir zemin alır.
  Cihazda "hareketi azalt" açıksa kart oynamaz, son hâliyle durur. Bilinmeyen bir `k` ilk kavramı açar ve konsola hata yazar.

## Nasıl çalışır?

- **Sanal saat.** Yazılım çizimi gerçek zamanlı değildir; bu yüzden sayfanın bütün zamanı (`requestAnimationFrame`,
  zamanlayıcılar, `performance.now`, `Date`, CSS geçişleri ve animasyonları) durdurulur ve her karede tam 1/30 saniye
  ilerletilir. Böylece video, sahne ne kadar yavaş çizilirse çizilsin, gerçek cihazdaki akışla aynı hızda oynar ve
  her kayıt aynı sonucu verir.
- **Sahne ayarı.** Sayfalar `?scale=1.5&q=1&akis=1` ile açılır: çözünürlük ve kalite sabitlenir, `akis=1` yumuşak
  geçişlerin (su küreleri, arma, kamera) sürmesini sağlar. Bu parametreler `src/themes/c/js/c-scene.js` içindedir.
- **Kaydırma.** Ana sayfa yolculuğu, ilerleme değerleri (`{"p": 0…1}`) arasında yumuşak bir eğriyle kaydırılır. İç
  sayfalardaki süzülme kare başına TAM piksel hızla yapılır; tarayıcı kesirli kaydırmayı yuvarladığı için başka türlü
  titreme olur.
- **Kartlar.** Açılış ve kapanış kartları kanalın kuralını izler: arma (yalnızca görsel olarak, `assets/arma.png`),
  "Çukurambar Spor Kulübü – Yiğit Gürsoy" imzası, koyu yeşil ve beyaz; kapanışta abone ol çağrısı. Kartlar dikey
  görünümde de çalışır.
- **Renk.** Klipler bt709 olarak yazılır; birleştirme renk dönüşümü yapmadan YUV düzlemlerinde çalışır.

## Bilinen sınırlar

- Videoda sahneler tam çözünürlükte çizilir. Gerçek cihazlar, özellikle telefonlar, akıcılık için sahneyi daha düşük
  çözünürlükte çizer; video sitenin en iyi hâlini gösterir.
- Video sessizdir (uyumluluk için boş bir ses izi vardır). Müzik ya da seslendirme ayrıca eklenir.
- Motor değişir ve `akis` parametresi kalkarsa geçişler kayıtta aniden olur; `capture.js` içindeki adres satırına bak.
