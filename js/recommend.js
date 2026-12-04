// Texture recommendations for a photo.
//
// The photo and every texture are measured (tone, colour, detail, direction, content cues). Each texture is
// then scored on several independent criteria — how it renders over the photo, tonal fit, whether it adds
// detail the photo lacks, colour harmony, style affinity, direction — and the final set is diversified so the
// cards offer real alternatives rather than one family. A per-photo seed, a "More ideas" reshuffle and a
// small memory of what you pick or skip keep the suggestions from repeating.

const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function hueOf(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return 0;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return ((h * 60) + 360) % 360;
}
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

function lumaPlane(px, w, h) {
  const Lp = new Float32Array(w * h);
  for (let i = 0, p = 0; i < Lp.length; i++, p += 4) Lp[i] = lum(px[p], px[p + 1], px[p + 2]);
  return Lp;
}
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < w) { s += src[y * w + xx]; n++; } } tmp[y * w + x] = s / n;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < h) { s += tmp[yy * w + x]; n++; } } out[y * w + x] = s / n;
  }
  return out;
}
const sd = a => { let m = 0; for (const v of a) m += v; m /= a.length; let q = 0; for (const v of a) q += (v - m) ** 2; return Math.sqrt(q / a.length); };

// gradient statistics: edge density, mean detail, how much of the edge energy is horizontal/vertical,
// and how coherent (directional) the whole image is
function gradients(Lp, w, h) {
  let edges = 0, mag = 0, hv = 0, strong = 0, jxx = 0, jyy = 0, jxy = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const gx = (Lp[i - w + 1] + 2 * Lp[i + 1] + Lp[i + w + 1]) - (Lp[i - w - 1] + 2 * Lp[i - 1] + Lp[i + w - 1]);
    const gy = (Lp[i + w - 1] + 2 * Lp[i + w] + Lp[i + w + 1]) - (Lp[i - w - 1] + 2 * Lp[i - w] + Lp[i - w + 1]);
    const m = Math.hypot(gx, gy) / 4;
    mag += m; n++;
    jxx += gx * gx; jyy += gy * gy; jxy += gx * gy;
    if (m > 0.08) {
      edges++;
      if (m > 0.14) { strong++; const a = Math.abs(Math.atan2(gy, gx)) % (Math.PI / 2); if (a < 0.17 || a > Math.PI / 2 - 0.17) hv++; }
    }
  }
  const coherence = (jxx + jyy) > 1e-9 ? Math.sqrt((jxx - jyy) ** 2 + 4 * jxy * jxy) / (jxx + jyy) : 0;
  return { edgeDensity: edges / Math.max(1, n), detail: mag / Math.max(1, n), hv: strong ? hv / strong : 0, coherence };
}

// ---------------- photo ----------------
export function photoProfile(px, w, h) {
  const n = w * h, Lp = lumaPlane(px, w, h);
  const sorted = Float32Array.from(Lp).sort();
  const pct = q => sorted[Math.min(n - 1, Math.floor(q * n))];
  let sum = 0, sum2 = 0, sat = 0, warm = 0, tint = 0, skin = 0, green = 0, blueTop = 0, topN = 0;
  let rgS = 0, ybS = 0, rg2 = 0, yb2 = 0, hx = 0, hy = 0, chromaSum = 0;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const r = px[p], g = px[p + 1], b = px[p + 2], l = Lp[i];
    sum += l; sum2 += l * l;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    sat += mx ? c / mx : 0;
    warm += (r - b) / 255; tint += (g - (r + b) / 2) / 255;
    const rg = r - g, yb = (r + g) / 2 - b; rgS += rg; ybS += yb; rg2 += rg * rg; yb2 += yb * yb;
    if (c > 18) { const a = hueOf(r, g, b) * Math.PI / 180; hx += Math.cos(a) * c; hy += Math.sin(a) * c; chromaSum += c; }
    // skin: YCbCr window, excluding very dark/bright pixels
    const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
    if (l > 0.2 && l < 0.92 && cb > 77 && cb < 127 && cr > 136 && cr < 173) skin++;
    if (g > r * 1.02 && g > b * 1.05 && c > 20) green++;
    if (i < n * 0.3) { topN++; if (b > r + 8 && l > 0.35) blueTop++; }
  }
  const mean = sum / n, std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  const mrg = rgS / n, myb = ybS / n;
  const colourfulness = (Math.sqrt(Math.max(0, rg2 / n - mrg * mrg) + Math.max(0, yb2 / n - myb * myb)) + 0.3 * Math.hypot(mrg, myb)) / 255;
  const g = gradients(Lp, w, h);

  // flat area and noise, from 8×8 blocks
  const B = 8; let blocks = 0, flat = 0, noise = 0, noiseN = 0, topFlat = 0, topBlocks = 0;
  for (let by = 0; by + B <= h; by += B) for (let bx = 0; bx + B <= w; bx += B) {
    let s = 0, s2 = 0, lap = 0;
    for (let y = by; y < by + B; y++) for (let x = bx; x < bx + B; x++) { const v = Lp[y * w + x]; s += v; s2 += v * v; }
    const m = s / (B * B), v = Math.sqrt(Math.max(0, s2 / (B * B) - m * m));
    blocks++; const isFlat = v < 0.035; if (isFlat) flat++;
    if (by < h * 0.3) { topBlocks++; if (isFlat) topFlat++; }
    if (isFlat) {
      for (let y = by + 1; y < by + B - 1; y++) for (let x = bx + 1; x < bx + B - 1; x++) {
        const i = y * w + x; lap += Math.abs(4 * Lp[i] - Lp[i - 1] - Lp[i + 1] - Lp[i - w] - Lp[i + w]);
      }
      noise += lap / ((B - 2) * (B - 2)); noiseN++;
    }
  }
  const flatFrac = blocks ? flat / blocks : 0;
  const sky = topBlocks ? clamp01((topFlat / topBlocks) * 0.6 + (blueTop / Math.max(1, topN)) * 0.8) : 0;

  const P = {
    mean, std, p05: pct(0.05), p50: pct(0.5), p95: pct(0.95),
    sat: sat / n, warmth: warm / n, tint: tint / n, colourfulness,
    hue: chromaSum ? (Math.atan2(hy, hx) * 180 / Math.PI + 360) % 360 : null, hueStrength: chromaSum ? Math.hypot(hx, hy) / chromaSum : 0,
    skin: skin / n, green: green / n, sky, flatFrac, noise: noiseN ? noise / noiseN : 0, ...g,
    aspect: w / h,
  };
  let dark = 0, bright = 0; for (const v of Lp) { if (v < 0.2) dark++; else if (v > 0.8) bright++; }
  P.shadows = dark / n; P.highlights = bright / n;

  // soft style memberships (0..1) — several can be true at once
  const openSky = (blueTop / Math.max(1, topN)) * (topFlat / Math.max(1, topBlocks));
  const portrait = smooth(0.05, 0.2, P.skin) * (1 - smooth(0.18, 0.65, openSky));
  P.style = {
    lowKey: smooth(0.42, 0.28, mean),
    highKey: smooth(0.58, 0.72, mean),
    mono: smooth(0.12, 0.05, P.sat),
    portrait,
    landscape: clamp01(P.sky * 0.7 + smooth(0.05, 0.25, P.green) * 0.5) * (1 - portrait),
    architecture: smooth(0.32, 0.6, P.hv) * smooth(0.04, 0.12, P.edgeDensity),
    night: smooth(0.28, 0.16, mean) * smooth(0.6, 0.85, P.p95),
    minimal: smooth(0.45, 0.75, flatFrac) * smooth(0.06, 0.02, P.detail),
    busy: smooth(0.12, 0.25, P.edgeDensity),
    artwork: smooth(0.35, 0.6, colourfulness) * smooth(0.35, 0.6, flatFrac),
    golden: smooth(0.06, 0.16, P.warmth) * (1 - smooth(0.12, 0.05, P.sat)),
    cool: smooth(-0.03, -0.12, P.warmth),
    flat: smooth(0.2, 0.12, std),
    contrasty: smooth(0.24, 0.32, std),
    noisy: smooth(0.035, 0.07, P.noise),
  };
  return P;
}

// ---------------- texture ----------------
const CHARACTER = {   // what each library texture is, for style affinity
  grain: 'grain', dust: 'artifact', leak: 'light', 'foxed-paper': 'paper',
  stucco: 'mineral', 'tabby-wall': 'mineral', stone: 'mineral', brick: 'masonry',
  'combed-crimson': 'marbled', 'wave-crimson': 'marbled', 'spanish-gold': 'marbled', 'turkish-stone': 'marbled', 'gilt-vein': 'marbled',
};
export function textureProfile(px, w, h, key) {
  const n = w * h, Lp = lumaPlane(px, w, h);
  let sum = 0, sat = 0, hx = 0, hy = 0, cs = 0, rgS = 0, ybS = 0, rg2 = 0, yb2 = 0;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    const r = px[p], g = px[p + 1], b = px[p + 2]; sum += Lp[i];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; sat += mx ? c / mx : 0;
    const rg = r - g, yb = (r + g) / 2 - b; rgS += rg; ybS += yb; rg2 += rg * rg; yb2 += yb * yb;
    if (c > 18) { const a = hueOf(r, g, b) * Math.PI / 180; hx += Math.cos(a) * c; hy += Math.sin(a) * c; cs += c; }
  }
  const mean = sum / n, mrg = rgS / n, myb = ybS / n;
  const sorted = Float32Array.from(Lp).sort(), med = sorted[n >> 1];
  let cover = 0; for (const v of Lp) if (Math.abs(v - med) > 0.15) cover++;
  const s0 = sd(Lp) || 1e-3, s1 = sd(boxBlur(Lp, w, h, 3));
  const g = gradients(Lp, w, h);
  const T = {
    key, mean, std: s0, sat: sat / n,
    colourfulness: (Math.sqrt(Math.max(0, rg2 / n - mrg * mrg) + Math.max(0, yb2 / n - myb * myb)) + 0.3 * Math.hypot(mrg, myb)) / 255,
    hue: cs ? (Math.atan2(hy, hx) * 180 / Math.PI + 360) % 360 : null,
    fine: clamp01(1 - s1 / s0),          // 1 = all fine detail (grain), 0 = broad shapes
    coverage: cover / n,                 // how much of the frame carries visible marks
    directional: g.coherence,
    polarity: mean < 0.36 ? 'light-on-dark' : mean > 0.64 ? 'dark-on-light' : 'neutral',
  };
  T.character = CHARACTER[key] || (T.colourfulness > 0.3 ? 'colour' : T.fine > 0.6 ? 'grain' : 'mineral');
  return T;
}

// style × character affinity: how naturally each kind of texture sits with each kind of image
const AFFINITY = {
  portrait:     { grain: .35, artifact: .05, light: .2, paper: .25, mineral: -.15, masonry: -.35, marbled: -.3, colour: -.2 },
  landscape:    { grain: .2, artifact: .05, light: .15, paper: .2, mineral: .25, masonry: -.1, marbled: .0, colour: .0 },
  architecture: { grain: .15, artifact: .05, light: -.05, paper: .1, mineral: .25, masonry: .35, marbled: -.15, colour: -.1 },
  night:        { grain: .3, artifact: .3, light: .3, paper: -.25, mineral: -.1, masonry: -.15, marbled: -.2, colour: -.1 },
  minimal:      { grain: .15, artifact: .1, light: .05, paper: .35, mineral: .3, masonry: .05, marbled: .1, colour: .05 },
  mono:         { grain: .35, artifact: .3, light: -.35, paper: .25, mineral: .15, masonry: .1, marbled: -.2, colour: -.25 },
  artwork:      { grain: .0, artifact: -.1, light: .0, paper: .3, mineral: .1, masonry: -.05, marbled: .4, colour: .3 },
  golden:       { grain: .1, artifact: .0, light: .35, paper: .2, mineral: .05, masonry: .0, marbled: .1, colour: .05 },
  noisy:        { grain: -.2, artifact: .05, light: .1, paper: .05, mineral: .0, masonry: .0, marbled: .0, colour: .0 },
};

// ---------------- memory (this device only) ----------------
const MEM_KEY = 'mottle.recs.v1';
function memory() { try { return JSON.parse(localStorage.getItem(MEM_KEY)) || { shown: {}, picked: {} }; } catch { return { shown: {}, picked: {} }; } }
function saveMemory(m) { try { localStorage.setItem(MEM_KEY, JSON.stringify(m)); } catch { /* private mode */ } }
export function notePicked(key) { const m = memory(); m.picked[key] = (m.picked[key] || 0) + 1; saveMemory(m); }
function noteShown(keys) { const m = memory(); keys.forEach(k => m.shown[k] = (m.shown[k] || 0) + 1); saveMemory(m); }

function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function photoSeed(P) { return Math.floor((P.mean * 997 + P.std * 7919 + P.warmth * 3571 + P.detail * 104729 + P.sat * 1299709) * 1e4) | 0; }

// ---------------- scoring ----------------
// P photo profile, T texture profile, R rendered suggestion ({ score, opacity, key, label } from suggest())
export function scoreTexture(P, T, R) {
  const s = P.style, parts = [];
  const add = (v, why) => parts.push({ v, why });

  // 1. how well the best blend actually renders over this photo (clipping, tonal shift, structure kept)
  add(0.35 * (R.score - 0.6), null);

  // 2. tonal fit: marks must have something to read against
  if (T.polarity === 'light-on-dark') add(0.35 * s.lowKey + 0.25 * s.night - 0.35 * s.highKey,
    s.lowKey > 0.5 || s.night > 0.4 ? 'Light marks read clearly against your deep shadows' : null);
  if (T.polarity === 'dark-on-light') add(0.3 * s.highKey + 0.12 * (1 - s.lowKey) - 0.3 * s.lowKey,
    s.highKey > 0.5 ? 'Dark marks show cleanly over your bright tones' : null);
  if (T.polarity === 'neutral') add(0.12 + 0.1 * s.flat - 0.08 * s.contrasty, null);

  // 3. detail complement: add tooth where the photo is smooth, stay fine where it is already busy
  const flatNeed = smooth(0.25, 0.65, P.flatFrac);
  add(0.3 * flatNeed * (1 - Math.abs(T.fine - 0.55)) + 0.1 * flatNeed * T.coverage,
    flatNeed > 0.5 && T.coverage > 0.3 ? (P.sky > 0.45 ? 'Gives the smooth sky some tooth' : 'Adds tooth to the large smooth areas') : null);
  add(-0.35 * s.busy * (1 - T.fine) * T.coverage, null);
  if (s.busy > 0.5 && T.fine > 0.6) add(0.12, 'Fine enough not to clutter a detailed scene');
  // already-grainy photos don't need more grain
  if (T.character === 'grain') add(-0.3 * s.noisy, null);

  // 4. colour: neutral textures are always safe; coloured ones should harmonise with the photo
  if (T.colourfulness > 0.18 && T.hue != null) {
    const cf = smooth(0.18, 0.4, T.colourfulness);
    if (s.mono > 0.5) add(-0.25 * cf, null);
    else if (P.hue != null && P.hueStrength > 0.15) {
      const d = hueDist(T.hue, P.hue);
      const harmony = d < 40 ? 1 : d > 150 ? 0.35 : d > 100 ? -0.4 : -0.1;   // analogous ≫ complementary ≫ clashing
      add(0.25 * cf * harmony, harmony === 1 ? 'Its colour echoes the dominant tones of your photo' : harmony === 0.35 ? 'A complementary colour that sets off your photo' : null);
    }
    add(-0.25 * cf * s.portrait, null);
  } else if (s.mono > 0.5) add(0.12, 'A colourless texture that keeps your monochrome pure');

  // 5. style affinity (soft, so several styles can contribute)
  const aff = [];
  for (const [style, table] of Object.entries(AFFINITY)) {
    const w = s[style] || 0; if (w < 0.15) continue;
    const v = (table[T.character] ?? 0) * w; aff.push({ style, v });
  }
  const affSum = aff.reduce((a, b) => a + b.v, 0);
  const lead = aff.sort((a, b) => b.v - a.v)[0];
  const STYLE_WHY = { portrait: 'Keeps detail subtle across warm midtones', landscape: 'Natural surface that suits an open landscape',
    architecture: 'Echoes the lines and materials of the architecture', night: 'Suits the mood of a night scene', minimal: 'Gives a minimal frame a physical surface',
    mono: 'Classic match for black-and-white', artwork: 'A printmaker’s surface for graphic artwork', golden: 'Warm light that suits the golden tones', noisy: null };
  add(0.6 * affSum, lead && lead.v > 0.08 ? STYLE_WHY[lead.style] : null);

  // 6. direction: strongly directional textures need a reason (lines in the photo), otherwise they distract
  add(T.directional > 0.25 ? (0.25 * s.architecture - 0.15 * (1 - s.architecture)) * smooth(0.25, 0.6, T.directional) : 0, null);

  const score = parts.reduce((a, p) => a + p.v, 0);
  const reasons = parts.filter(p => p.why && p.v > 0.05).sort((a, b) => b.v - a.v).map(p => p.why);
  return { score, reasons };
}

// Pick k cards that are good *and* different from each other (maximal marginal relevance).
export function recommend(P, candidates, { k = 5, shuffle = 0, previous = [] } = {}) {
  const mem = memory();
  const rand = rng(photoSeed(P) + shuffle * 7919);
  const pool = candidates.map(c => {
    const shown = mem.shown[c.key] || 0, picked = mem.picked[c.key] || 0;
    // learn gently: textures you pick rise; ones shown often but never picked fade; reshuffles explore more
    const memAdj = 0.06 * Math.min(3, picked) - 0.015 * Math.min(10, Math.max(0, shown - 3 * picked));
    const jitter = (rand() - 0.5) * (0.12 + 0.22 * Math.min(shuffle, 3));
    return { ...c, total: c.score + memAdj + jitter };
  });
  const out = [];
  const sim = (a, b) => (a.T.character === b.T.character ? 0.45 : 0) + (a.group === b.group ? 0.2 : 0) + (a.T.polarity === b.T.polarity ? 0.05 : 0);
  while (out.length < k && pool.length) {
    const fresh = pool.filter(c => !previous.includes(c.key));
    const eligible = fresh.length ? fresh : pool;
    let best, bv = -Infinity;
    eligible.forEach(c => {
      const pen = out.length ? Math.max(...out.map(o => sim(c, o))) : 0;
      const v = c.total - 0.55 * pen;
      if (v > bv) { bv = v; best = c; }
    });
    out.push(pool.splice(pool.indexOf(best), 1)[0]);
  }
  noteShown(out.map(o => o.key));
  return out;
}

// One short line describing the photo, shown above the cards
export function describePhoto(P) {
  const s = P.style, bits = [];
  const kinds = [['portrait', 'portrait'], ['night', 'night scene'], ['architecture', 'architecture'], ['landscape', 'landscape'], ['artwork', 'graphic artwork'], ['minimal', 'minimal frame']];
  const kind = kinds.filter(([k]) => s[k] > 0.45).sort((a, b) => s[b[0]] - s[a[0]])[0];
  bits.push(s.lowKey > 0.5 ? 'Low-key' : s.highKey > 0.5 ? 'High-key' : 'Balanced');
  if (s.mono > 0.5) bits.push('monochrome'); else if (s.golden > 0.5) bits.push('warm'); else if (s.cool > 0.5) bits.push('cool');
  bits.push(kind ? kind[1] : (s.busy > 0.5 ? 'detailed scene' : 'photo'));
  return bits.join(' ');
}
