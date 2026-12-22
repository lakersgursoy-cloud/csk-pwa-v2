#!/usr/bin/env python3
"""Kayıtları tek videoda birleştirir. Sayfalar arası geçiş "odak" geçişidir: giden bulanıklaşarak söner,
gelen bulanıktan netleşir (iki sayfanın yazıları üst üste binmez).

  python3 assemble.py <kurgu.json> --clips=<klip klasörü> --out=<video.mp4> [--strip=i:dosya.png]

kurgu: { fps, w, h, crf, preset, blur, fadeIn, fadeOut, items: [ { clip, from, to, x } ] }
  from/to: klibin kullanılacak aralığı (sn) · x: bir önceki klipten bu klibe geçiş süresi (sn; 0 = düz kesme)
  blur: geçişteki en büyük bulanıklık (px) · fadeIn/fadeOut: siyahtan açılış / siyaha kapanış (sn)
--strip=i:dosya.png  i. geçişin karelerini tek resimde gösterir (deneme; video yazılmaz).

Renk dönüşümü yapılmaz: kareler YUV düzlemleri olarak okunur, karıştırılır ve öyle yazılır.
Ses yoktur; uyumluluk için sessiz bir ses izi eklenir. Gerekenler: ffmpeg, numpy, Pillow."""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

def arg(k):
    return next((a[len(k) + 3:] for a in sys.argv[2:] if a.startswith(f'--{k}=')), None)

if len(sys.argv) < 2 or not arg('clips') or not (arg('out') or arg('strip')):
    sys.exit(__doc__)
plan = json.load(open(sys.argv[1], encoding='utf8'))
CLIPS, OUT, strip = arg('clips'), arg('out'), arg('strip')
fps, W, H = plan.get('fps', 30), plan.get('w', 1920), plan.get('h', 1080)
R = plan.get('blur', 24)
items = plan['items']
FS, YS, CS = W * H * 3 // 2, W * H, W * H // 4

def reader(it):
    a, b = round(it['from'] * fps), round(it['to'] * fps)
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-i', os.path.join(CLIPS, it['clip'] + '.mp4'),
                             '-vf', f'trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS',
                             '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)

def read(p):
    buf = p.stdout.read(FS)
    if len(buf) != FS:
        raise RuntimeError('kare okunamadı (klip beklenenden kısa ya da boyutu farklı)')
    return np.frombuffer(buf, np.uint8)

def planes(f):
    return f[:YS].reshape(H, W), f[YS:YS + CS].reshape(H // 2, W // 2), f[YS + CS:].reshape(H // 2, W // 2)

def soft(pl, r):
    if r < 0.4:
        return pl.astype(np.float32)
    return np.asarray(Image.fromarray(pl).filter(ImageFilter.GaussianBlur(r)), np.float32)

def smooth(p):
    return p * p * (3 - 2 * p)

def focus(fa, fb, p):
    """p: 0 → 1. Giden kare bulanıklaşarak söner, gelen kare bulanıktan netleşir."""
    w = smooth(p)
    ra, rb = R * math.sin(math.pi / 2 * p), R * math.cos(math.pi / 2 * p)
    out = np.empty(FS, np.uint8)
    o = 0
    for a, b, k in zip(planes(fa), planes(fb), (1, 0.5, 0.5)):  # renk düzlemleri yarı çözünürlükte
        m = soft(a, ra * k) * (1 - w) + soft(b, rb * k) * w
        out[o:o + m.size] = np.clip(np.rint(m), 0, 255).astype(np.uint8).ravel()
        o += m.size
    return out

def dim(f, g):
    """g: 1 = olduğu gibi, 0 = siyah."""
    if g >= 1:
        return f
    o = f.astype(np.float32)
    o[:YS] = 16 + (o[:YS] - 16) * g
    o[YS:] = 128 + (o[YS:] - 128) * g
    return np.clip(np.rint(o), 0, 255).astype(np.uint8)

n = [round(it['to'] * fps) - round(it['from'] * fps) for it in items]
xn = [0] + [round(it.get('x', 0) * fps) for it in items[1:]] + [0]
G = sum(n) - sum(xn)
total = G / fps
marks, at = [], 0
for i, it in enumerate(items):
    marks.append((it['clip'], round(at / fps, 3)))
    at += n[i] - xn[i + 1]
    assert n[i] >= xn[i] + xn[i + 1], f"{it['clip']}: klip, iki yanındaki geçişlerden kısa"

if strip:
    i, path = strip.split(':', 1)
    i = int(i)
    pa, pb = reader(items[i - 1]), reader(items[i])
    for _ in range(n[i - 1] - xn[i]):
        read(pa)
    tiles = []
    for k in range(xn[i]):
        y, u, v = planes(focus(read(pa), read(pb), (k + 1) / (xn[i] + 1)))
        img = Image.merge('YCbCr', (Image.fromarray(y), Image.fromarray(u).resize((W, H)), Image.fromarray(v).resize((W, H)))).convert('RGB')
        tiles.append(img.resize((W // 3, H // 3), Image.LANCZOS))
    cols = 4
    rows = -(-len(tiles) // cols)
    sh = Image.new('RGB', (cols * (W // 3 + 6), rows * (H // 3 + 6)), (12, 12, 12))
    for k, t in enumerate(tiles):
        sh.paste(t, ((k % cols) * (W // 3 + 6), (k // cols) * (H // 3 + 6)))
    sh.save(path)
    print(path, sh.size, xn[i], 'kare')
    pa.kill(); pb.kill()
    sys.exit(0)

fi, fo = round(plan.get('fadeIn', 0) * fps), round(plan.get('fadeOut', 0.7) * fps)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
enc = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                        '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-map', '0:v', '-map', '1:a', '-t', f'{total:.4f}',
                        '-c:v', 'libx264', '-preset', plan.get('preset', 'slow'), '-crf', str(plan.get('crf', 18)), '-profile:v', 'high',
                        '-pix_fmt', 'yuv420p', '-x264-params', 'aq-mode=3', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                        '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', OUT],
                       stdin=subprocess.PIPE)
g = 0

def emit(f):
    global g
    k = 1.0
    if g < fi:
        k = smooth((g + 1) / (fi + 1))
    elif g >= G - fo:
        k = smooth((G - g) / (fo + 1))
    enc.stdin.write(dim(f, k).tobytes())
    g += 1

cur = reader(items[0])
for i in range(len(items)):
    if i > 0:
        nxt = reader(items[i])
        for k in range(xn[i]):
            emit(focus(read(cur), read(nxt), (k + 1) / (xn[i] + 1)))
        cur.stdout.close(); cur.wait()
        cur = nxt
    for _ in range(n[i] - xn[i] - xn[i + 1]):
        emit(read(cur))
cur.stdout.close(); cur.wait()
enc.stdin.close()
rc = enc.wait()
print(f'toplam {total:.2f} sn, {G} kare, {len(items)} parça, çıkış kodu {rc}')
for name, t in marks:
    print(f'  {t:6.2f}  {name}')
sys.exit(rc)
