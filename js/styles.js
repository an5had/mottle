// Styles: graphic layers generated on the device from the photo itself.
// Each returns a canvas the size of the output frame, used as a "cover" texture with its own
// blend preset and its own colour (Neutralize does not apply). Nothing leaves the device.

export const STYLES = [
  { key: 'hyperbloom', label: 'Hyperbloom',      mode: 'screen',   opacity: 0.85, why: 'Pushes the photo’s own colours into a vivid, hazy bloom' },
  { key: 'micro',      label: 'Micrographics',   mode: 'normal',   opacity: 0.9,  why: 'Hairline grids and technical labels set around your subject' },
  { key: 'blotch',     label: 'Blotch',          mode: 'multiply', opacity: 0.9,  why: 'Wet ink bleeding out of the shadows into the paper' },
  { key: 'vision',     label: 'Computer Vision', mode: 'normal',   opacity: 1,    why: 'Finds the subject and frames it like detection software' },
].map(s => ({ ...s, group: 'Styles', photo: true, fill: 'cover', scale: 1 }));

// ---------------- small helpers ----------------
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
const ctx2d = c => c.getContext('2d', { willReadFrequently: true });
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
const SANS = '"Helvetica Neue", Helvetica, Arial, system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", Times, serif';
const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(clamp(v / 255) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();

function fit(src, max) {
  const w = src.width, h = src.height, k = Math.min(1, max / Math.max(w, h));
  const c = canvas(w * k, h * k), x = ctx2d(c); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); return c;
}
// soft blur without ctx.filter (older iOS ignores it): shrink in steps, then grow back
function softBlur(src, W, H, factor) {
  let c = src;
  for (let k = 2; k <= factor; k *= 2) { const n = canvas(src.width / k, src.height / k), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; }
  while (c.width * 2 < W) { const n = canvas(c.width * 2, c.height * 2), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; }
  const out = canvas(W, H), x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); return out;
}
function valueNoise(W, H, cell, rand) {
  const gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const fy = y / cell, iy = fy | 0; let ty = fy - iy; ty = ty * ty * (3 - 2 * ty);
    const r0 = iy * gw, r1 = r0 + gw;
    for (let x = 0; x < W; x++) {
      const fx = x / cell, ix = fx | 0; let tx = fx - ix; tx = tx * tx * (3 - 2 * tx);
      const a = g[r0 + ix] + (g[r0 + ix + 1] - g[r0 + ix]) * tx, b = g[r1 + ix] + (g[r1 + ix + 1] - g[r1 + ix]) * tx;
      out[y * W + x] = a + (b - a) * ty;
    }
  }
  return out;
}
function fbm(W, H, cell, oct, rand) {
  const out = new Float32Array(W * H); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) { const n = valueNoise(W, H, Math.max(1.5, cell / 2 ** o), rand); for (let i = 0; i < n.length; i++) out[i] += n[i] * amp; sum += amp; amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
function boxBlur(f, W, H, r) {
  r = Math.max(1, Math.round(r));
  const tmp = new Float32Array(W * H), d = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    let s = 0; const o = y * W;
    for (let i = -r; i <= r; i++) s += f[o + clamp(i, 0, W - 1)];
    for (let x = 0; x < W; x++) { tmp[o + x] = s / d; s += f[o + Math.min(W - 1, x + r + 1)] - f[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let i = -r; i <= r; i++) s += tmp[clamp(i, 0, H - 1) * W + x];
    for (let y = 0; y < H; y++) { f[y * W + x] = s / d; s += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x]; }
  }
  return f;
}
const blur3 = (f, W, H, r) => boxBlur(boxBlur(boxBlur(f, W, H, r), W, H, r), W, H, r);

function rgb2hsl(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 1) + 1) % 1;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}

// ---------------- photo analysis: saliency, palette, subject boxes ----------------
// A quick, classical check: colour contrast against the whole frame, local edge energy and a mild
// centre prior, then connected regions. No model download, no network.
export function analysePhoto(photo) {
  const small = fit(photo, 128), w = small.width, h = small.height, n = w * h;
  const px = ctx2d(small).getImageData(0, 0, w, h).data;
  const L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n);
  let mL = 0, mA = 0, mB = 0;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const r = px[p] / 255, g = px[p + 1] / 255, b = px[p + 2] / 255;
    L[i] = 0.299 * r + 0.587 * g + 0.114 * b; A[i] = r - g; B[i] = (r + g) / 2 - b;
    mL += L[i]; mA += A[i]; mB += B[i];
  }
  mL /= n; mA /= n; mB /= n;
  const Lb = blur3(Float32Array.from(L), w, h, 1), Ab = blur3(Float32Array.from(A), w, h, 1), Bb = blur3(Float32Array.from(B), w, h, 1);
  // surround: a wide blur; centre-surround difference finds things that stand out locally
  const Ls = blur3(Float32Array.from(L), w, h, 7), As = blur3(Float32Array.from(A), w, h, 7), Bs = blur3(Float32Array.from(B), w, h, 7);
  const sal = new Float32Array(n), edge = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    edge[i] = Math.hypot(Lb[i + 1] - Lb[i - 1], Lb[i + w] - Lb[i - w]);
  }
  blur3(edge, w, h, 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, dx = x / w - 0.5, dy = y / h - 0.5;
    const local = Math.hypot(Lb[i] - Ls[i], (Ab[i] - As[i]) * 1.5, (Bb[i] - Bs[i]) * 1.5);
    const global = Math.hypot(Lb[i] - mL, (Ab[i] - mA) * 1.5, (Bb[i] - mB) * 1.5);
    const centre = 0.7 + 0.3 * Math.exp(-(dx * dx + dy * dy) / 0.1);
    sal[i] = (local * 2.2 + global * 0.5 + edge[i] * 2.5) * centre;
  }
  blur3(sal, w, h, 2);
  let lo = Infinity, hi = 0; for (const v of sal) { if (v < lo) lo = v; if (v > hi) hi = v; }
  let mean = 0, sd = 0;
  for (let i = 0; i < n; i++) { sal[i] = (sal[i] - lo) / (hi - lo || 1); mean += sal[i]; }
  mean /= n; for (const v of sal) sd += (v - mean) ** 2; sd = Math.sqrt(sd / n);

  // regions: threshold, connected components, trimmed extents
  const regionsAt = t => {
    const lab = new Uint8Array(n), out = [];
    for (let s0 = 0; s0 < n; s0++) {
      if (lab[s0] || sal[s0] < t) continue;
      const stack = [s0]; lab[s0] = 1;
      let wsum = 0, sx = 0, sy = 0, cnt = 0, r = 0, g = 0, b = 0;
      const xs = [], ys = [];
      while (stack.length) {
        const i = stack.pop(), x = i % w, y = (i / w) | 0, v = sal[i];
        wsum += v; sx += x * v; sy += y * v; cnt++; xs.push(x); ys.push(y);
        r += px[i * 4]; g += px[i * 4 + 1]; b += px[i * 4 + 2];
        if (x > 0 && !lab[i - 1] && sal[i - 1] >= t) { lab[i - 1] = 1; stack.push(i - 1); }
        if (x < w - 1 && !lab[i + 1] && sal[i + 1] >= t) { lab[i + 1] = 1; stack.push(i + 1); }
        if (y > 0 && !lab[i - w] && sal[i - w] >= t) { lab[i - w] = 1; stack.push(i - w); }
        if (y < h - 1 && !lab[i + w] && sal[i + w] >= t) { lab[i + w] = 1; stack.push(i + w); }
      }
      if (cnt < n * 0.004) continue;
      xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
      const q = (arr, f) => arr[Math.min(arr.length - 1, Math.floor(arr.length * f))];
      out.push({ x0: q(xs, 0.04) / w, y0: q(ys, 0.04) / h, x1: (q(xs, 0.96) + 1) / w, y1: (q(ys, 0.96) + 1) / h,
        cx: sx / wsum / w, cy: sy / wsum / h, score: wsum, area: cnt / n, rgb: [r / cnt, g / cnt, b / cnt] });
    }
    return out.sort((a, b) => b.score - a.score);
  };
  const regions = regionsAt(clamp(mean + sd * 1.0, 0.3, 0.8));
  // hot spots: a stricter pass adds the tighter, distinct details as secondary detections
  for (const r of regionsAt(clamp(mean + sd * 2.0, 0.5, 0.92))) {
    if (regions.length >= 5) break;
    const dup = regions.some(o => Math.abs(o.cx - r.cx) < 0.08 && Math.abs(o.cy - r.cy) < 0.08);
    if (!dup && r.area < 0.2) regions.push({ ...r, score: r.score * 0.6 });
  }
  // still sparse: local saliency peaks away from what we have, as small secondary targets
  if (regions.length < 4) {
    const peaks = [];
    for (let y = 2; y < h - 2; y += 2) for (let x = 2; x < w - 2; x += 2) peaks.push([sal[y * w + x], x / w, y / h]);
    peaks.sort((a, b) => b[0] - a[0]);
    for (const [v, px0, py0] of peaks) {
      if (regions.length >= 4 || v < mean + sd * 0.5) break;
      if (regions.some(o => (px0 > o.x0 - 0.04 && px0 < o.x1 + 0.04 && py0 > o.y0 - 0.04 && py0 < o.y1 + 0.04) || Math.hypot(o.cx - px0, o.cy - py0) < 0.15)) continue;
      const k = 0.05 + 0.06 * v, ky = k * w / h, i = (py0 * h | 0) * w + (px0 * w | 0);
      regions.push({ x0: clamp(px0 - k), y0: clamp(py0 - ky), x1: clamp(px0 + k), y1: clamp(py0 + ky), cx: px0, cy: py0,
        score: v * n * 0.01, area: 4 * k * ky, rgb: [px[i * 4], px[i * 4 + 1], px[i * 4 + 2]] });
    }
  }
  const top = regions.slice(0, 5);
  const best = top[0]?.score || 1;
  top.forEach(r => { r.conf = clamp(0.62 + 0.36 * Math.sqrt(r.score / best) - (r.area > 0.6 ? 0.1 : 0), 0.5, 0.99); r.cls = classify(r); });

  // palette: coarse colour bins, most common distinct colours
  const bins = new Map();
  for (let p = 0; p < px.length; p += 4) {
    const k = (px[p] >> 5) << 6 | (px[p + 1] >> 5) << 3 | (px[p + 2] >> 5);
    const e = bins.get(k) || bins.set(k, [0, 0, 0, 0]).get(k); e[0] += px[p]; e[1] += px[p + 1]; e[2] += px[p + 2]; e[3]++;
  }
  const palette = [];
  for (const e of [...bins.values()].sort((a, b) => b[3] - a[3])) {
    const c = [e[0] / e[3], e[1] / e[3], e[2] / e[3]];
    if (palette.every(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) > 48)) palette.push(c);
    if (palette.length === 6) break;
  }
  const hist = new Array(32).fill(0); for (const v of L) hist[Math.min(31, (v * 32) | 0)]++;
  let sat = 0; for (let p = 0; p < px.length; p += 4) { const m = Math.max(px[p], px[p + 1], px[p + 2]), q = Math.min(px[p], px[p + 1], px[p + 2]); sat += m ? (m - q) / m : 0; }
  return { w, h, sal, lum: L, regions: top, palette, hist, meanLum: mL, meanSat: sat / n, salMean: mean };
}
function classify(r) {
  const [R, G, B] = r.rgb, [, s, l] = rgb2hsl(R / 255, G / 255, B / 255);
  if (B > R + 16 && B > G && r.cy < 0.38) return 'SKY';
  if (B > R + 16 && B > G && r.cy > 0.6) return 'WATER';
  if (G > R + 6 && G > B + 6) return 'FOLIAGE';
  if (R > G + 14 && G > B + 4 && s > 0.18 && s < 0.65 && l > 0.3 && l < 0.8 && r.area < 0.25) return 'SKIN TONE';
  if (l > 0.82) return 'HIGHLIGHT';
  if (l < 0.18) return 'SHADOW';
  return r.area > 0.25 ? 'TERRAIN' : 'OBJECT';
}
// sample the saliency map at a frame position (0..1)
const salAt = (a, x, y) => a.sal[clamp(Math.floor(y * a.h), 0, a.h - 1) * a.w + clamp(Math.floor(x * a.w), 0, a.w - 1)];
const lumAt = (a, x, y) => a.lum[clamp(Math.floor(y * a.h), 0, a.h - 1) * a.w + clamp(Math.floor(x * a.w), 0, a.w - 1)];
function meanIn(a, x0, y0, x1, y1, get) {
  let s = 0, n = 0;
  for (let y = y0; y <= y1; y += (y1 - y0) / 4 || 1) for (let x = x0; x <= x1; x += (x1 - x0) / 4 || 1) { s += get(a, x, y); n++; }
  return s / (n || 1);
}

// ---------------- 1. Hyperbloom ----------------
function hyperbloom({ photo, W, H, rand }) {
  const src = fit(photo, 240), w = src.width, h = src.height, x = ctx2d(src);
  const img = x.getImageData(0, 0, w, h), d = img.data;
  const shift = (rand() - 0.5) * 0.16, haze = rgb2hsl(...hsl2rgb(rand(), 1, 0.5))[0];
  for (let p = 0; p < d.length; p += 4) {
    const [hh, s, l] = rgb2hsl(d[p] / 255, d[p + 1] / 255, d[p + 2] / 255);
    const glow = smooth(0.18, 0.95, l);
    const sat = clamp(s * 2.4 + 0.5), light = 0.42 + 0.2 * l;
    const [r, g, b] = hsl2rgb(hh + shift * (1 - s), sat, light);
    const [pr, pg, pb] = hsl2rgb(haze + l * 0.25, 0.9, 0.78);        // pastel haze lifts the shadows
    const k = glow, m = 0.05 + 0.05 * (1 - glow);
    d[p] = (r * k + pr * m) * 255; d[p + 1] = (g * k + pg * m) * 255; d[p + 2] = (b * k + pb * m) * 255; d[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // colour fields and soft "petal" bokeh, in hues taken from the photo
  const fx = src.getContext('2d'); fx.globalCompositeOperation = 'lighter';
  const pal = []; for (let i = 0; i < 6; i++) { const p = ((rand() * w) | 0) * 4 + ((rand() * h) | 0) * w * 4; pal.push(rgb2hsl(d[p] / 255, d[p + 1] / 255, d[p + 2] / 255)[0]); }
  for (let i = 0; i < 3; i++) {
    const cx = rand() * w, cy = rand() * h, r = (0.45 + rand() * 0.5) * Math.max(w, h);
    const [R, G, B] = hsl2rgb(pal[0] + i * 0.29 + 0.06 * (rand() - 0.5), 1, 0.6);
    const gr = fx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(${R * 255 | 0},${G * 255 | 0},${B * 255 | 0},.3)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = gr; fx.fillRect(0, 0, w, h);
  }
  // large, very soft blooms only where the photo is already bright
  for (let i = 0; i < 10; i++) {
    const cx = rand() * w, cy = rand() * h; if (lumAtCanvas(d, w, h, cx, cy) < 0.5) continue;
    const r = (0.08 + rand() * 0.12) * Math.max(w, h);
    const [R, G, B] = hsl2rgb(pal[i % pal.length] + 0.1, 1, 0.6);
    const gr = fx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(${R * 255 | 0},${G * 255 | 0},${B * 255 | 0},.28)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = gr; fx.beginPath(); fx.ellipse(cx, cy, r, r * (0.6 + rand() * 0.4), rand() * 3, 0, 6.3); fx.fill();
  }
  return softBlur(src, W, H, 8);
}
function lumAtCanvas(d, w, h, x, y) { const p = (clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)) * 4; return (d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11) / 255; }

// ---------------- 2. Micrographics ----------------
const ICONS = {
  up(c, s) { c.moveTo(-s * .5, s * .5); c.lineTo(-s * .5, -s * .3); c.moveTo(-s * .8, 0); c.lineTo(-s * .5, -s * .5); c.lineTo(-s * .2, 0); c.moveTo(s * .5, s * .5); c.lineTo(s * .5, -s * .3); c.moveTo(s * .2, 0); c.lineTo(s * .5, -s * .5); c.lineTo(s * .8, 0); },
  umbrella(c, s) { c.moveTo(-s * .8, 0); c.quadraticCurveTo(0, -s * 1.1, s * .8, 0); c.closePath(); c.moveTo(0, 0); c.lineTo(0, s * .6); c.quadraticCurveTo(0, s * .8, -s * .2, s * .7); },
  glass(c, s) { c.moveTo(-s * .45, -s * .7); c.lineTo(s * .45, -s * .7); c.quadraticCurveTo(s * .45, 0, 0, s * .05); c.quadraticCurveTo(-s * .45, 0, -s * .45, -s * .7); c.moveTo(0, s * .05); c.lineTo(0, s * .6); c.moveTo(-s * .3, s * .6); c.lineTo(s * .3, s * .6); },
  ground(c, s) { c.moveTo(0, -s * .7); c.lineTo(0, 0); c.moveTo(-s * .7, 0); c.lineTo(s * .7, 0); c.moveTo(-s * .45, s * .25); c.lineTo(s * .45, s * .25); c.moveTo(-s * .2, s * .5); c.lineTo(s * .2, s * .5); },
  resistor(c, s) { c.moveTo(-s, 0); c.lineTo(-s * .6, 0); for (let i = 0; i < 6; i++) c.lineTo(-s * .6 + (i + .5) * s * .2, (i % 2 ? 1 : -1) * s * .3); c.lineTo(s * .6, 0); c.lineTo(s, 0); },
  cap(c, s) { c.moveTo(-s, 0); c.lineTo(-s * .15, 0); c.moveTo(-s * .15, -s * .5); c.lineTo(-s * .15, s * .5); c.moveTo(s * .15, -s * .5); c.lineTo(s * .15, s * .5); c.moveTo(s * .15, 0); c.lineTo(s, 0); },
  diode(c, s) { c.moveTo(-s, 0); c.lineTo(s, 0); c.moveTo(-s * .35, -s * .45); c.lineTo(-s * .35, s * .45); c.lineTo(s * .3, 0); c.closePath(); c.moveTo(s * .3, -s * .45); c.lineTo(s * .3, s * .45); },
  target(c, s) { c.moveTo(s * .6, 0); c.arc(0, 0, s * .6, 0, 6.29); c.moveTo(-s, 0); c.lineTo(s, 0); c.moveTo(0, -s); c.lineTo(0, s); },
  warn(c, s) { c.moveTo(0, -s * .75); c.lineTo(s * .8, s * .6); c.lineTo(-s * .8, s * .6); c.closePath(); c.moveTo(0, -s * .2); c.lineTo(0, s * .2); c.moveTo(0, s * .36); c.lineTo(0, s * .4); },
  sun(c, s) { c.moveTo(s * .35, 0); c.arc(0, 0, s * .35, 0, 6.29); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(Math.cos(a) * s * .55, Math.sin(a) * s * .55); c.lineTo(Math.cos(a) * s * .85, Math.sin(a) * s * .85); } },
  wave(c, s) { c.moveTo(-s, 0); for (let i = 0; i <= 16; i++) c.lineTo(-s + i * s / 8, Math.sin(i / 16 * Math.PI * 4) * s * .3); },
};
const PHRASES = [
  ['HANDLE WITH CARE', 'KEEP DRY', 'THIS SIDE UP'], ['PHOTOGRAPHIC SURFACE', 'NOT FOR RESALE'], ['TOL. ±0.05 MM', 'REV. C', 'SHEET 2 OF 7'],
  ['PROCESS CMYK', '80 L/CM · 0°/15°/45°/75°'], ['NET WT 0.00 G', 'BEST BEFORE —'], ['FIG. 04', 'SCALE 1:1', 'DO NOT SCALE DRAWING'],
  ['STORE BELOW 25 °C', 'AVOID DIRECT LIGHT'], ['INPUT 5V ⎓ 2A', 'GND · VCC · SIG'], ['BATCH 0427', 'QC PASSED'],
];
function micrographics({ photo, W, H, rand, A, name, srcW, srcH, thumb }) {
  const c = canvas(W, H), x = c.getContext('2d'), S = Math.min(W, H), u = S / 100 * (thumb ? 2 : 1);
  const lw = Math.max(1, u * 0.08);
  const dark = '#111214', light = '#f3f0e8', RED = '#e8452c';
  const inkAt = (fx, fy) => lumAt(A, fx, fy) > 0.5 ? dark : light;
  const globalInk = A.meanLum > 0.5 ? dark : light;
  x.lineCap = 'butt'; x.lineJoin = 'miter'; x.textBaseline = 'top';

  // hairline grid with crosses on the intersections
  const cell = u * 8 * (0.9 + rand() * 0.4);
  x.strokeStyle = globalInk; x.globalAlpha = 0.16; x.lineWidth = lw; x.beginPath();
  for (let gx = (W % cell) / 2; gx < W; gx += cell) { x.moveTo(gx, 0); x.lineTo(gx, H); }
  for (let gy = (H % cell) / 2; gy < H; gy += cell) { x.moveTo(0, gy); x.lineTo(W, gy); }
  x.stroke(); x.globalAlpha = 0.55; x.beginPath();
  for (let gx = (W % cell) / 2 + cell; gx < W - cell / 2; gx += cell * 2) for (let gy = (H % cell) / 2 + cell; gy < H - cell / 2; gy += cell * 2) {
    if (salAt(A, gx / W, gy / H) > 0.55) continue;
    x.moveTo(gx - u * .7, gy); x.lineTo(gx + u * .7, gy); x.moveTo(gx, gy - u * .7); x.lineTo(gx, gy + u * .7);
  }
  x.stroke(); x.globalAlpha = 1;

  // edge rulers
  const ruler = (horizontal) => {
    const len = horizontal ? W : H, step = u;
    x.strokeStyle = globalInk; x.fillStyle = globalInk; x.lineWidth = lw; x.beginPath();
    for (let i = 0, p = 0; p < len; i++, p += step) {
      const l = i % 10 === 0 ? u * 1.8 : i % 5 === 0 ? u * 1.1 : u * 0.6;
      if (horizontal) { x.moveTo(p, 0); x.lineTo(p, l); } else { x.moveTo(0, p); x.lineTo(l, p); }
    }
    x.stroke();
    x.font = `${u * 0.9}px ${MONO}`;
    for (let i = 10, p = step * 10; p < len - u * 4; i += 10, p += step * 10) horizontal ? x.fillText(String(i), p + u * .3, u * 1.9) : x.fillText(String(i), u * 2.1, p + u * .2);
  };
  ruler(true); ruler(false);

  // registration marks in the corners
  const reg = (cx, cy) => { x.strokeStyle = inkAt(cx / W, cy / H); x.lineWidth = lw * 1.5; x.beginPath(); x.arc(cx, cy, u * 1.4, 0, 6.29); x.moveTo(cx - u * 2.4, cy); x.lineTo(cx + u * 2.4, cy); x.moveTo(cx, cy - u * 2.4); x.lineTo(cx, cy + u * 2.4); x.stroke(); };
  reg(W - u * 5, u * 5); reg(W - u * 5, H - u * 5); reg(u * 6, H - u * 5);

  // free slots: a coarse layout grid, quietest cells first, never on the subject
  const cols = W > H ? 6 : 4, rows = W > H ? 4 : 6, slots = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = i / cols, y0 = j / rows, s = meanIn(A, x0, y0, x0 + 1 / cols, y0 + 1 / rows, salAt);
    slots.push({ x: x0 * W + u * 3, y: y0 * H + u * 3.2, w: W / cols - u * 4, h: H / rows - u * 4, s: s + rand() * 0.08, fx: x0 + 0.5 / cols, fy: y0 + 0.5 / rows });
  }
  slots.sort((a, b) => a.s - b.s);
  const take = () => slots.shift();

  const id = (rand() * 0xffff | 0).toString(16).toUpperCase().padStart(4, '0');
  const block = (s, lines, accent) => {
    const ink = inkAt(s.fx, s.fy), fs = u * 1.05;
    x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = lw * 1.5;
    x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x + Math.min(s.w, u * 16), s.y); x.stroke();
    if (accent) { x.fillStyle = RED; x.fillRect(s.x, s.y - u * .5, u * 2.4, u * .5); x.fillStyle = ink; }
    x.font = `600 ${fs}px ${MONO}`; x.fillText(lines[0], s.x, s.y + u * .7);
    x.font = `${fs}px ${MONO}`; lines.slice(1).forEach((t, i) => x.fillText(t, s.x, s.y + u * .7 + (i + 1) * fs * 1.35));
  };
  const n0 = (srcW || W), n1 = (srcH || H);
  const nm = (name || 'UNTITLED').toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 18);
  block(take(), [`MOTTLE / SPEC ${id}`, nm, `${n0} × ${n1} PX`, `LUM ${A.meanLum.toFixed(2)} · SAT ${A.meanSat.toFixed(2)}`], true);
  const phrases = [...PHRASES].sort(() => rand() - 0.5);
  for (let k = 0; k < 2 + (rand() * 2 | 0); k++) block(take(), phrases[k], false);

  // colour bar from the photo's palette
  const sw = take(); if (sw) {
    const ink = inkAt(sw.fx, sw.fy), size = u * 2.6;
    A.palette.slice(0, 5).forEach((p, i) => {
      const px = sw.x + i * (size + u * .5);
      x.fillStyle = `rgb(${p[0] | 0},${p[1] | 0},${p[2] | 0})`; x.fillRect(px, sw.y, size, size);
      x.strokeStyle = ink; x.lineWidth = lw; x.strokeRect(px, sw.y, size, size);
      x.fillStyle = ink; x.font = `${u * .72}px ${MONO}`; x.save(); x.translate(px + u * .2, sw.y + size + u * .4); x.fillText(hex(...p).slice(1), 0, 0); x.restore();
    });
  }
  // icon row
  const ir = take(); if (ir) {
    const keys = Object.keys(ICONS).sort(() => rand() - 0.5).slice(0, 4 + (rand() * 3 | 0)), s = u * 1.3;
    x.strokeStyle = inkAt(ir.fx, ir.fy); x.lineWidth = lw * 1.6; x.lineCap = 'round'; x.lineJoin = 'round';
    keys.forEach((k, i) => { x.save(); x.translate(ir.x + s + i * s * 3, ir.y + s); x.beginPath(); ICONS[k](x, s); x.stroke(); x.restore(); });
    x.lineCap = 'butt'; x.lineJoin = 'miter';
  }
  // barcode
  const bc = take(); if (bc) {
    const ink = inkAt(bc.fx, bc.fy); let px = bc.x; const bh = u * 4.5, end = bc.x + Math.min(bc.w, u * 18);
    x.fillStyle = ink;
    while (px < end) { const bw = u * (0.12 + (rand() * 3 | 0) * 0.14); if (rand() > 0.4) x.fillRect(px, bc.y, bw, bh); px += bw + u * 0.12; }
    x.font = `${u * .9}px ${MONO}`; x.fillText(Array.from({ length: 12 }, () => rand() * 10 | 0).join(''), bc.x, bc.y + bh + u * .4);
  }
  // callouts: leader lines from quiet space to the salient regions
  A.regions.slice(0, 3).forEach((r, i) => {
    const s = take(); if (!s) return;
    const tx = r.cx * W, ty = r.cy * H, ink = inkAt(s.fx, s.fy);
    x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = lw * 1.2;
    const sx = s.x + u * 1.2, sy = s.y + u * 1.2;
    x.beginPath(); x.moveTo(sx + u * 1.2, sy); x.lineTo(tx, sy); x.lineTo(tx, ty); x.stroke();
    x.beginPath(); x.arc(tx, ty, u * .45, 0, 6.29); x.fill();
    x.beginPath(); x.arc(sx, sy, u * 1.1, 0, 6.29); x.stroke();
    x.font = `600 ${u * 1.1}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), sx, sy + u * .05);
    x.textAlign = 'left'; x.textBaseline = 'top';
    x.font = `${u * .9}px ${MONO}`; x.fillText(`${r.cls} · ${(r.cx * 100).toFixed(1)}/${(r.cy * 100).toFixed(1)}`, sx - u * 1.1, sy + u * 1.6);
  });
  // a Swiss index numeral
  const big = take(); if (big) {
    x.fillStyle = inkAt(big.fx, big.fy); x.font = `700 ${u * 7}px ${SANS}`;
    x.fillText(String(1 + (rand() * 98 | 0)).padStart(2, '0'), big.x - u * .4, big.y + u * .2);
    x.fillStyle = RED; x.fillRect(big.x, big.y + u * 8, u * 5, u * .6);
  }
  return c;
}

// ---------------- 3. Blotch ----------------
const INKS = [[24, 40, 112], [92, 20, 30], [20, 20, 24], [12, 68, 74], [70, 34, 96]];
function inkFrom(A, rand) {
  // the photo's own deepest colour, if it has one, otherwise a real ink
  let best = null, bs = 0;
  for (const p of A.palette) { const [h, s, l] = rgb2hsl(p[0] / 255, p[1] / 255, p[2] / 255); const sc = s * (1 - l); if (l < 0.55 && sc > bs) { bs = sc; best = [h, s]; } }
  if (best && bs > 0.12) { const [r, g, b] = hsl2rgb(best[0], clamp(best[1] * 1.3 + 0.2, 0, 0.85), 0.17); return [r * 255, g * 255, b * 255]; }
  return INKS[(rand() * INKS.length) | 0];
}
function blotch({ photo, W, H, rand, A, thumb }) {
  const k = Math.min(1, (thumb ? 256 : 1100) / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k), n = w * h, S = Math.min(w, h);
  // shapes: blots, satellites, drips and a couple of oversized letterforms, drawn as a mask
  const m = canvas(w, h), mx = m.getContext('2d');
  mx.fillStyle = '#000'; mx.fillRect(0, 0, w, h); mx.fillStyle = '#fff'; mx.strokeStyle = '#fff'; mx.lineCap = 'round';
  const blot = (cx, cy, r) => {
    const harm = Array.from({ length: 5 }, (_, i) => [(rand() - 0.5) * 0.5 / (i + 1), rand() * 6.28]);
    mx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = i / 72 * 6.283; let rr = 1; harm.forEach(([amp, ph], j) => rr += amp * Math.sin(a * (j + 2) + ph));
      const px = cx + Math.cos(a) * r * rr, py = cy + Math.sin(a) * r * rr; i ? mx.lineTo(px, py) : mx.moveTo(px, py);
    }
    mx.fill();
    for (let i = 0; i < 6 + rand() * 10; i++) { const a = rand() * 6.28, d = r * (1.1 + rand() * 0.9), s = r * (0.02 + rand() * 0.08); mx.beginPath(); mx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, 0, 6.29); mx.fill(); }
    if (rand() < 0.45) { const dx = cx + (rand() - 0.5) * r, len = r * (1 + rand() * 2.5); mx.lineWidth = r * (0.08 + rand() * 0.1); mx.beginPath(); mx.moveTo(dx, cy); mx.lineTo(dx + (rand() - .5) * r * .2, cy + len); mx.stroke(); mx.beginPath(); mx.arc(dx, cy + len, mx.lineWidth * 0.9, 0, 6.29); mx.fill(); }
  };
  const nb = 4 + (rand() * 4 | 0);
  for (let i = 0; i < nb; i++) {
    const edge = rand() < 0.6, cx = edge ? (rand() < 0.5 ? rand() * 0.25 : 0.75 + rand() * 0.25) * w : rand() * w, cy = rand() * h;
    blot(cx, cy, S * (0.035 + Math.pow(rand(), 1.6) * 0.15));
  }
  const glyphs = 'aegRsQ&mo';
  for (let i = 0; i < 1 + (rand() < 0.5 ? 1 : 0); i++) {
    mx.save(); mx.translate((rand() < 0.5 ? 0.12 : 0.88) * w + (rand() - .5) * w * .1, (0.3 + rand() * 0.6) * h); mx.rotate((rand() - 0.5) * 0.5);
    mx.globalAlpha = 0.85; mx.font = `700 ${S * (0.45 + rand() * 0.25)}px ${SERIF}`; mx.textAlign = 'center'; mx.textBaseline = 'middle';
    mx.fillText(glyphs[(rand() * glyphs.length) | 0], 0, 0); mx.restore();
  }
  const md = mx.getImageData(0, 0, w, h).data, F = new Float32Array(n);
  for (let i = 0; i < n; i++) F[i] = md[i * 4] / 255;
  // ink also pools in the photo's deepest shadows
  const ph = fit(photo, Math.max(w, h)), pd = ctx2d(ph).getImageData(0, 0, ph.width, ph.height).data;
  const lumArr = new Float32Array(n); const sorted = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (Math.min(ph.height - 1, (y * ph.height / h) | 0) * ph.width + Math.min(ph.width - 1, (x * ph.width / w) | 0)) * 4;
    const l = (pd[p] * 0.299 + pd[p + 1] * 0.587 + pd[p + 2] * 0.114) / 255; lumArr[y * w + x] = l; if ((x + y) % 7 === 0) sorted.push(l);
  }
  sorted.sort((a, b) => a - b); const p12 = sorted[Math.floor(sorted.length * 0.12)] ?? 0.1;
  for (let i = 0; i < n; i++) F[i] = Math.max(F[i], smooth(p12 + 0.05, p12 - 0.05, lumArr[i]) * 0.6);
  // bleed: blur, then a noisy threshold gives feathered, irregular edges
  blur3(F, w, h, S * 0.012);
  const N = fbm(w, h, S * 0.08, 4, rand), fine = valueNoise(w, h, Math.max(1.5, S * 0.004), rand), cap = fbm(w, h, S * 0.02, 3, rand);
  // big soft water stains, very light, with a dried rim
  const stain = new Float32Array(n);
  for (let i = 0; i < 2 + (rand() * 2 | 0); i++) {
    const cx = rand() * w, cy = rand() * h, r = S * (0.12 + rand() * 0.22);
    for (let y = Math.max(0, cy - r * 1.3 | 0); y < Math.min(h, cy + r * 1.3); y++) for (let x = Math.max(0, cx - r * 1.3 | 0); x < Math.min(w, cx + r * 1.3); x++) {
      const i2 = y * w + x, d = Math.hypot(x - cx, y - cy) / r + (N[i2] - 0.5) * 0.5;
      stain[i2] = Math.max(stain[i2], d < 1 ? 0.025 + 0.11 * Math.exp(-(((1 - d) / 0.04) ** 2)) : 0);
    }
  }
  const ink = inkFrom(A, rand), out = canvas(w, h), oc = out.getContext('2d'), img = oc.createImageData(w, h), d = img.data;
  const t = 0.42;
  for (let i = 0; i < n; i++) {
    const e = F[i] + (N[i] - 0.5) * 0.3 + (cap[i] - 0.5) * 0.22 * smooth(0.15, 0.45, F[i]);  // capillary edge
    const core = smooth(t - 0.02, t + 0.1, e);
    const rim = e > t ? Math.exp(-(((e - t - 0.04) / 0.045) ** 2)) : 0;    // wet ink dries darker at its edge
    const halo = smooth(t - 0.22, t, e) * (1 - core) * 0.16;              // the paper soaking up the carrier
    const pool = 0.5 + 0.3 * smooth(t + 0.05, t + 0.45, e);               // thicker where it pooled deepest
    let dens = core * (pool + (fine[i] - 0.5) * 0.28 + (N[i] - 0.5) * 0.25) + rim * 0.38 + halo + stain[i];
    dens = clamp(dens, 0, 0.97);
    const p = i * 4;
    d[p] = 255 - dens * (255 - ink[0]); d[p + 1] = 255 - dens * (255 - ink[1]); d[p + 2] = 255 - dens * (255 - ink[2]); d[p + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  if (w === W && h === H) return out;
  const big = canvas(W, H), bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(out, 0, 0, W, H); return big;
}

// ---------------- 4. Computer Vision ----------------
async function faces(photo) {
  if (!('FaceDetector' in window)) return [];
  try {
    const fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 6 });
    const list = await Promise.race([fd.detect(photo), new Promise(r => setTimeout(() => r([]), 1500))]);
    return list.map(f => ({ x0: f.boundingBox.x / photo.width, y0: f.boundingBox.y / photo.height, x1: (f.boundingBox.x + f.boundingBox.width) / photo.width, y1: (f.boundingBox.y + f.boundingBox.height) / photo.height,
      marks: (f.landmarks || []).flatMap(l => l.locations.map(p => [p.x / photo.width, p.y / photo.height])) }));
  } catch { return []; }
}
async function vision({ photo, W, H, rand, A, thumb }) {
  const c = canvas(W, H), x = c.getContext('2d'), S = Math.min(W, H), u = S / 100 * (thumb ? 1.8 : 1.25);
  const lw = Math.max(1, u * 0.18), G = '#3dff8b', AMB = '#ffb21f', CY = '#5fd6ff', RED = '#ff3b30';
  x.textBaseline = 'middle';
  const face = thumb ? [] : await faces(photo);
  // scanlines
  x.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < H; y += Math.max(2, u * .35)) x.fillRect(0, y, W, Math.max(1, u * .12));
  const tab = (tx, ty, text, col, below) => {
    x.font = `600 ${u * 1.25}px ${MONO}`; const tw = x.measureText(text).width + u * 1.2, th = u * 2.1;
    const yy = below ? ty : ty - th; x.fillStyle = col; x.fillRect(tx, yy, tw, th); x.fillStyle = '#071008'; x.fillText(text, tx + u * .6, yy + th / 2 + u * .05);
  };
  const brackets = (x0, y0, x1, y1, col, wgt) => {
    const l = Math.min(x1 - x0, y1 - y0) * 0.18 + u;
    x.strokeStyle = col; x.lineWidth = wgt; x.beginPath();
    [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(([px, py, sx, sy]) => { x.moveTo(px + sx * l, py); x.lineTo(px, py); x.lineTo(px, py + sy * l); });
    x.stroke();
    x.globalAlpha = 0.45; x.lineWidth = Math.max(1, wgt * 0.35); x.strokeRect(x0, y0, x1 - x0, y1 - y0); x.globalAlpha = 1;
  };
  const tid = () => (rand() * 0xffff | 0).toString(16).toUpperCase().padStart(4, '0');

  let main = A.regions[0];
  const boxes = face.length ? face.map((f, i) => ({ ...f, cls: 'FACE', conf: 0.9 + rand() * 0.09, face: true, cx: (f.x0 + f.x1) / 2, cy: (f.y0 + f.y1) / 2 })) : [];
  if (!boxes.length && main) boxes.push({ ...main, cls: 'SUBJECT' });
  if (!boxes.length) boxes.push({ x0: 0.3, y0: 0.3, x1: 0.7, y1: 0.7, cx: 0.5, cy: 0.5, conf: 0.51, cls: 'SUBJECT' });
  main = boxes[0];
  const pad = (b, k) => ({ x0: clamp(b.x0 - k), y0: clamp(b.y0 - k), x1: clamp(b.x1 + k), y1: clamp(b.y1 + k) });

  // secondary detections
  A.regions.slice(face.length ? 0 : 1, 4).forEach((r, i) => {
    const b = pad(r, 0.01), col = i % 2 ? CY : AMB;
    const X0 = b.x0 * W, Y0 = b.y0 * H, X1 = b.x1 * W, Y1 = b.y1 * H;
    if ((X1 - X0) * (Y1 - Y0) > W * H * 0.7) return;
    x.setLineDash([u * .8, u * .6]); x.strokeStyle = col; x.lineWidth = Math.max(1, lw * .6); x.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); x.setLineDash([]);
    tab(X0, Y1, `${r.cls} ${r.conf.toFixed(2)}`, col, true);
  });

  // main target: pixel grid, brackets, crosshair, label
  boxes.forEach((b0, bi) => {
    const b = pad(b0, 0.015), X0 = b.x0 * W, Y0 = b.y0 * H, X1 = b.x1 * W, Y1 = b.y1 * H, gs = Math.max(u * 1.6, (X1 - X0) / 24);
    x.strokeStyle = G; x.globalAlpha = 0.16; x.lineWidth = Math.max(1, u * .06); x.beginPath();
    for (let gx = X0; gx <= X1; gx += gs) { x.moveTo(gx, Y0); x.lineTo(gx, Y1); }
    for (let gy = Y0; gy <= Y1; gy += gs) { x.moveTo(X0, gy); x.lineTo(X1, gy); }
    x.stroke();
    // sampled cells along the subject's edges
    x.fillStyle = G;
    for (let gy = Y0; gy < Y1; gy += gs) for (let gx = X0; gx < X1; gx += gs) {
      const s = salAt(A, (gx + gs / 2) / W, (gy + gs / 2) / H), sr = salAt(A, (gx + gs * 1.5) / W, (gy + gs / 2) / H);
      if (Math.abs(s - sr) > 0.12 && rand() < 0.7) { x.globalAlpha = 0.22; x.fillRect(gx + 1, gy + 1, gs - 2, gs - 2); }
    }
    x.globalAlpha = 1;
    brackets(X0, Y0, X1, Y1, G, lw * 1.6);
    if (b0.face && b0.marks?.length) {   // landmark mesh
      x.strokeStyle = G; x.fillStyle = G; x.lineWidth = Math.max(1, u * .1); x.globalAlpha = 0.8; x.beginPath();
      b0.marks.forEach((p, i) => { const px = p[0] * W, py = p[1] * H; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      b0.marks.forEach(p => { x.beginPath(); x.arc(p[0] * W, p[1] * H, u * .35, 0, 6.29); x.fill(); }); x.globalAlpha = 1;
    }
    const cx = b0.cx * W, cy = b0.cy * H;
    if (bi === 0) {
      x.strokeStyle = G; x.globalAlpha = 0.35; x.lineWidth = Math.max(1, u * .08); x.setLineDash([u * .5, u * .9]);
      x.beginPath(); x.moveTo(0, cy); x.lineTo(X0, cy); x.moveTo(X1, cy); x.lineTo(W, cy); x.moveTo(cx, 0); x.lineTo(cx, Y0); x.moveTo(cx, Y1); x.lineTo(cx, H); x.stroke();
      x.setLineDash([]); x.globalAlpha = 1;
    }
    x.strokeStyle = G; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, u * 1.6, 0, 6.29);
    x.moveTo(cx - u * 2.8, cy); x.lineTo(cx - u * .8, cy); x.moveTo(cx + u * .8, cy); x.lineTo(cx + u * 2.8, cy);
    x.moveTo(cx, cy - u * 2.8); x.lineTo(cx, cy - u * .8); x.moveTo(cx, cy + u * .8); x.lineTo(cx, cy + u * 2.8); x.stroke();
    tab(X0, Y0, `${b0.cls}_${String(bi + 1).padStart(2, '0')}  ${b0.conf.toFixed(2)}`, G, false);
    x.font = `${u * 1.05}px ${MONO}`; x.fillStyle = G;
    x.fillText(`ID ${tid()} · TRACKING · ${Math.round(X1 - X0)}×${Math.round(Y1 - Y0)}`, X0, Y1 + u * 1.4);
    x.fillText(`X ${Math.round(cx)}  Y ${Math.round(cy)}`, cx + u * 2.2, cy - u * 2.2);
  });

  // HUD panel, top-left: real numbers from this photo
  const px0 = u * 3, py0 = u * 3;
  x.fillStyle = 'rgba(4,10,6,.55)'; x.fillRect(px0, py0, u * 24, u * 17);
  x.strokeStyle = G; x.lineWidth = Math.max(1, u * .1); x.strokeRect(px0, py0, u * 24, u * 17);
  x.fillStyle = G; x.font = `700 ${u * 1.3}px ${MONO}`; x.fillText('MOTTLE//VISION 1.0', px0 + u, py0 + u * 1.8);
  x.fillStyle = RED; x.beginPath(); x.arc(px0 + u * 21.2, py0 + u * 1.8, u * .55, 0, 6.29); x.fill();
  x.fillStyle = G; x.font = `${u * 1.05}px ${MONO}`;
  const now = new Date(), ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${now.toTimeString().slice(0, 8)}`;
  [ts, `OBJ ${boxes.length + Math.min(3, A.regions.length - (face.length ? 0 : 1))} · ${face.length ? 'FACE LOCK' : 'NO FACE · SCANNING'}`,
   `LUM ${A.meanLum.toFixed(2)}  SAT ${A.meanSat.toFixed(2)}`, `CONF ${main.conf.toFixed(2)}  LAT ${(8 + rand() * 30).toFixed(1)}MS`]
    .forEach((t, i) => x.fillText(t, px0 + u, py0 + u * (4 + i * 1.7)));
  // luminance histogram, from the photo
  const hx = px0 + u, hy = py0 + u * 15.8, hw = u * 22, mxh = Math.max(...A.hist);
  x.globalAlpha = 0.85;
  A.hist.forEach((v, i) => { const bh = v / mxh * u * 4.2; x.fillRect(hx + i * hw / 32, hy - bh, hw / 32 - Math.max(1, u * .1), bh); });
  x.globalAlpha = 1;
  // frame corners and a bottom ruler
  const fc = u * 4; x.strokeStyle = G; x.lineWidth = lw; x.beginPath();
  [[u, u, 1, 1], [W - u, u, -1, 1], [u, H - u, 1, -1], [W - u, H - u, -1, -1]].forEach(([px, py, sx, sy]) => { x.moveTo(px + sx * fc, py); x.lineTo(px, py); x.lineTo(px, py + sy * fc); });
  x.stroke();
  x.globalAlpha = 0.7; x.beginPath();
  for (let i = 0, p = W * 0.3; p < W * 0.7; i++, p += u) { const l = i % 5 ? u * .6 : u * 1.2; x.moveTo(p, H - u * 2); x.lineTo(p, H - u * 2 - l); }
  x.stroke(); x.globalAlpha = 1;
  x.font = `${u * 1.05}px ${MONO}`; x.textAlign = 'right'; x.fillText(`FRAME ${String(rand() * 99999 | 0).padStart(5, '0')} · REC`, W - u * 3, H - u * 3.2); x.textAlign = 'left';
  return c;
}

const GEN = { hyperbloom, micro: micrographics, blotch, vision };
// photo: a canvas of the photo (any size ≤ ~1024); W, H: output size, same aspect as the photo
export async function renderStyle(key, { photo, W, H, seed = 1, name, srcW, srcH, thumb = false, analysis }) {
  const A = analysis || analysePhoto(photo);
  return GEN[key]({ photo, W: Math.round(W), H: Math.round(H), rand: rng(seed), A, name, srcW, srcH, thumb });
}
