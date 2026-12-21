# ÇSK PWA V2

Bağımsız Çukurambar Spor Kulübü uygulaması.

Aç: `index.html` (veya GitHub Pages açıldıktan sonra canlı adres)

## Demo hesaplar (herhangi bir şifre gerekmez)
- `yigit@cukurambar.com` — yönetici
- `sedanur@cukurambar.com` — antrenör / Kulvar
- `nil@cukurambar.com` — sporcu / kAnka
- `pinar@cukurambar.com` — Dalga
- `veli.ada@cukurambar.com` — veli

## Ekranlar
- Ana (rol bazlı karşılama + maskot)
- Antrenman (sıradaki dersler)
- Takım (kadro)
- Play (maskotlar + Teknik Lab bağlantısı)

## Anka'nın Yükselişi
`anka.js` üretilmiş bir dosyadır; elle düzenlenmez. Oyunun tek kaynağı native uygulamadaki
`ukurambar-y/mobile/csk-native/anka/` klasörüdür (motor, Anka illüstrasyonu, dünyalar, HUD, kayıtlar).
Güncellemek için o depoda:

```sh
cd mobile/csk-native && node scripts/build-anka.mjs --pwa ../../../csk-pwa-v2/anka.js
```

Oyun tam ekran, aynı kökenli bir iframe'de açılır; uygulama gezinmesi gizlenir, çıkışta Play ekranına dönülür.
Kayıtlar (`cskAnka`, `cskAnkaStats`) aynı localStorage'da kalır; eski rekor yeni lobide "İleri" rekoru olarak görünür.

## Phoenix Talent Radar (deneme modu)
Yalnızca yönetici hesabının ana ekranında görünür. 5–6 yaş için ilk iki derste öğrenme hızı, kalıcılık ve
aktarım; 4, 8 ve 12. derste gelişim gözlemi. **Kayıt alınmaz, isim sorulmaz:** gözlemler yalnızca açık sayfanın
belleğinde durur, sayfa kapanınca ya da çıkışta silinir. Bu PWA'da giriş şifresiz demo olduğu için çocuk verisi
burada saklanmamalıdır; gerçek kayıt native uygulamadaki başkana özel, sunucu doğrulamalı sürümün işidir.

`talent-core.js` üretilmiş bir dosyadır; elle düzenlenmez. Karar kurallarının tek kaynağı
`ukurambar-y/src/backend/cskTalentCore.js` dosyasıdır. Güncellemek için o dosyadaki `export ` sözcüklerini
satır başından çıkarıp buraya kopyala:

```sh
sed 's/^export //' ../ukurambar-y/src/backend/cskTalentCore.js > talent-core.js
```

Ekran: `talent.js`.

## Teknik Lab
Koç ödev ve bildirim sistemi: `teknik-lab/` klasörü.

Canlı grok.me sitesine yazılmadı.
