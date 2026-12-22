#!/usr/bin/env python3
"""Kareleri tek bir kontrol tablosunda toplar: python3 sheet.py çıktı.png sütun genişlik kare1 kare2 …"""
import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = []
for f in files:
    im = Image.open(f).convert('RGB')
    h = round(im.height * w / im.width)
    ims.append((f, im.resize((w, h), Image.LANCZOS)))
rows = (len(ims) + cols - 1) // cols
ch = max(i.height for _, i in ims) + 18
sheet = Image.new('RGB', (cols * (w + 6) + 6, rows * (ch + 6) + 6), (16, 16, 16))
d = ImageDraw.Draw(sheet)
for k, (f, im) in enumerate(ims):
    x, y = 6 + (k % cols) * (w + 6), 6 + (k // cols) * (ch + 6)
    sheet.paste(im, (x, y))
    d.text((x + 2, y + im.height + 3), f.split('/')[-1][:44], fill=(210, 210, 210))
sheet.save(out)
print(out, sheet.size)
