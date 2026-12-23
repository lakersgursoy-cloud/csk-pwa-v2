/* Hareket bulanıklığı (yalnızca canlı sahneli kartlar). capture.js, iş kaydında "bulanik" verilen kliplerde sayfaya ekler.
   Gerçek kamerada obtüratör açık kaldığı sürece ışık birikir; burada da bir kare, o sürede çizilen n ara karenin DOĞRUSAL
   ışıkta ortalamasıdır. n, ekrandaki en hızlı noktanın o sürede aldığı yola göre seçilir: ağır karede az, dalışta çok.
   Ara kareler piksel içinde de hafifçe kaydırılır; ince çizgilerin kenarları ayrıca yumuşar. Arma ve yazı bulanıklaşmaz:
   ortalama, sahnenin hemen üstündeki ikinci bir tuvale yazılır, HTML katmanları onun üstünde kalır. */
(() => {
  const LIN = new Float32Array(256), N = 16384, ENC = new Float32Array(N + 2);
  for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  for (let i = 0; i < N + 2; i++) { const c = i / N; ENC[i] = 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055); }
  let oku = null, ustu = null, x1 = null, x2 = null, top = null, cikti = null, kare = 0;
  const frac = (v) => v - Math.floor(v);
  // gölgelendiricinin ışık huzmesindeki ince deseni ekrana bağlıdır, ortalamayla silinmez: her ara kare birer tam piksel
  // kaydırılarak çizilir, toplanırken geri alınır; görüntü yerinde kalır, desen birbirini söndürür
  const TAM = [[0, 0], [1, 0], [1, -1], [-1, 1], [-1, -1], [0, -1], [0, 1], [1, 1], [-1, 0]];

  function kur(W, H) {
    const sahne = document.getElementById('sahne');
    oku = document.createElement('canvas');
    ustu = document.createElement('canvas');
    oku.width = ustu.width = W; oku.height = ustu.height = H;
    ustu.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    sahne.after(ustu);
    x1 = oku.getContext('2d', { willReadFrequently: true, alpha: false });
    x2 = ustu.getContext('2d', { willReadFrequently: true, alpha: false });
    x1.imageSmoothingQuality = 'high';
    top = new Float32Array(W * H * 3);
    cikti = x2.createImageData(W, H);
    cikti.data.fill(255);
  }

  /* t: kartın saniyesi · o: { fps, dpr, aci (obtüratör açısı, 180 = karenin yarısı), adim (ara kareler arası en çok piksel), en, cok }
     dpr kayıt listesinden gelir: sayfanın devicePixelRatio değeri ilk ekran görüntüsünden sonra 1'e düşer, ona güvenilmez */
  function ciz(t, o) {
    const K = window.__kart, sahne = document.getElementById('sahne'), dpr = o.dpr || window.devicePixelRatio;
    const W = Math.round(window.innerWidth * dpr), H = Math.round(window.innerHeight * dpr);
    if (!oku) kur(W, H);
    if (oku.width !== W || oku.height !== H) throw new Error(`ortalama tuvali kayıt sırasında değişti: ${oku.width}×${oku.height} → ${W}×${H}`);
    const h = (o.aci / 360) / o.fps;
    const n = Math.max(o.en, Math.min(o.cok, Math.ceil(K.yol(t, h) * dpr / o.adim)));
    // piksel içi kaydırmalar (düşük sapmalı dizi), ortalaması sıfır: n değişince görüntü yerinden oynamaz
    const ox = [], oy = [];
    for (let i = 0; i < n; i++) { ox.push(frac(0.5 + i * 0.7548776662466927)); oy.push(frac(0.5 + i * 0.5698402909980532)); }
    const mx = ox.reduce((a, b) => a + b, 0) / n, my = oy.reduce((a, b) => a + b, 0) / n;
    top.fill(0);
    for (let i = 0; i < n; i++) {
      const [tx, ty] = TAM[i % 9];
      K.kay = [(ox[i] - mx + tx) / dpr, (oy[i] - my + ty) / dpr];
      const f0 = K.frames;
      K.seek(t + ((i + 0.5) / n - 0.5) * h);
      window.__vt.tick(1000 / 30); // motorun bir karesi: adım, kare hızı sınırının üstünde olmalı; çizilen an seek ile bellidir
      if (K.frames === f0) throw new Error('ara kare çizilmedi: ' + t);
      x1.drawImage(sahne, 0, 0, W, H);
      if (tx || ty) x1.drawImage(sahne, -tx, ty, W, H); // kenarda açıkta kalan bir piksellik şeritte alttaki çizim görünür
      const d = x1.getImageData(0, 0, W, H).data;
      for (let p = 0, q = 0, L = top.length; q < L; p += 4, q += 3) { top[q] += LIN[d[p]]; top[q + 1] += LIN[d[p + 1]]; top[q + 2] += LIN[d[p + 2]]; }
    }
    // 8 bite inerken yarım basamaklık gürültü: koyu geçişlerde şerit oluşmaz (tohum kare numarasıdır, her kayıtta aynı)
    const out = cikti.data, k = N / n;
    let s = (0x9E3779B9 ^ Math.imul(++kare, 0x85EBCA6B)) >>> 0 || 1;
    for (let p = 0, q = 0, L = top.length; q < L; p += 4, q += 3) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      const g = (s >>> 0) / 4294967296 - 0.5; // ±½ basamak (dizi en yakın tam sayıya yuvarlar)
      for (let c = 0; c < 3; c++) { const v = top[q + c] * k, j = v | 0; out[p + c] = ENC[j] + (ENC[j + 1] - ENC[j]) * (v - j) + g; }
    }
    x2.putImageData(cikti, 0, 0);
    K.kay = [0, 0];
    K.seek(t); // arma ve yazılar karenin tam ortasındaki andadır
    return n;
  }
  window.__ortala = { ciz, get boy() { return oku ? `${oku.width}x${oku.height}` : ''; } };
})();
