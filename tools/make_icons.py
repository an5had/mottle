"""Mottle mark: a lowercase "m" printed as a halftone screen that wears away toward the lower right,
followed by a solid vermilion full stop. Writes icons/icon.svg and the PNG app icons."""
import math, os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'icons')
PAPER, INK, RED = '#efe2c6', '#17130d', '#d2462c'

# the letter, in 0..1 icon space: three stems joined by two round arches
T = 0.125                       # stroke
STEMS = (0.215, 0.455, 0.695)  # stem centre lines
TOP, BASE = 0.45, 0.75          # arch centre height, baseline
R = (STEMS[1] - STEMS[0]) / 2   # arch radius (to stroke centre)

def inside(x, y):
    for sx in STEMS:
        if abs(x - sx) <= T / 2 and TOP <= y <= BASE: return True
    if abs(x - STEMS[0]) <= T / 2 and TOP - R - T / 2 + 0.02 <= y <= BASE: return True   # first stem rises to the x-height
    for cx in ((STEMS[0] + STEMS[1]) / 2, (STEMS[1] + STEMS[2]) / 2):
        if y <= TOP and abs(math.hypot(x - cx, y - TOP) - R) <= T / 2: return True
    return False

N = 18                          # screen cells across
cell = 1 / N
dots = []
for j in range(N):
    for i in range(N):
        cx, cy = (i + 0.5) * cell, (j + 0.5) * cell
        ss = 6
        cov = sum(inside(cx + ((a + 0.5) / ss - 0.5) * cell, cy + ((b + 0.5) / ss - 0.5) * cell) for a in range(ss) for b in range(ss)) / ss ** 2
        if cov <= 0: continue
        wear = (cx + cy - 0.6) / 1.0                       # 0 at upper left of the letter, ~1 at lower right
        fade = 1 - 0.5 * max(0, min(1, wear)) ** 1.4
        r = cell * 0.5 * math.sqrt(cov) * 1.12 * fade
        if r > cell * 0.07: dots.append((cx, cy, r))

REG = (0.855, 0.715, 0.05)      # a vermilion full stop: "m."

def svg():
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">', f'<rect width="100" height="100" rx="23" fill="{PAPER}"/>', f'<g fill="{INK}">']
    s += [f'<circle cx="{x*100:.2f}" cy="{y*100:.2f}" r="{r*100:.2f}"/>' for x, y, r in dots]
    s += ['</g>', f'<circle cx="{REG[0]*100}" cy="{REG[1]*100}" r="{REG[2]*100}" fill="{RED}"/>', '</svg>']
    return ''.join(s)

def png(size, pad=0.0, radius=0.23, name=None):
    k = 4; S = size * k
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if radius: d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * radius), fill=PAPER)
    else: d.rectangle((0, 0, S, S), fill=PAPER)
    inner = S * (1 - 2 * pad); off = S * pad
    for x, y, r in dots + []:
        d.ellipse((off + (x - r) * inner, off + (y - r) * inner, off + (x + r) * inner, off + (y + r) * inner), fill=INK)
    x, y, r = REG
    d.ellipse((off + (x - r) * inner, off + (y - r) * inner, off + (x + r) * inner, off + (y + r) * inner), fill=RED)
    im = im.resize((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, name))

open(os.path.join(OUT, 'icon.svg'), 'w').write(svg())
png(192, name='icon-192.png')
png(512, name='icon-512.png')
png(512, pad=0.12, radius=0, name='maskable-512.png')
png(180, radius=0, name='apple-touch-icon.png')      # iOS rounds the corners itself
print(len(dots), 'dots')
