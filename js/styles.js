// Styles: graphic layers generated on the device from the photo itself.
// Each returns a canvas the size of the output frame. The app blends it over the photo (under any
// texture) with the style's own mode and intensity. Nothing leaves the device.

// Controls stay few and plain: a couple of sliders, one colour choice, one switch.
export const STYLES = [
  { key: 'cyber', label: 'Cybercore', mode: 'normal', opacity: 1,
    blurb: 'Y2K retro-futurism in five kinds: glowing interface, rave flyer, liquid chrome, motion-blur CD cover and blue-flash digicam. Each has its own grade and elements.',
    controls: [
      { id: 'look', label: 'Kind', type: 'chips', def: 'interface', options: [['interface', 'Interface'], ['rave', 'Rave flyer'], ['liquid', 'Liquid chrome'], ['blur', 'Y2K blur'], ['digicam', 'Digicam']] },
      { id: 'tint', label: 'Colour', type: 'chips', def: 'ice', looks: ['interface', 'blur'], options: [['ice', 'Ice blue'], ['uv', 'Ultraviolet'], ['chrome', 'Chrome'], ['acid', 'Acid']] },
      { id: 'glow', label: 'Glow', type: 'range', def: 55 },
      { id: 'title', label: 'Title', type: 'text', def: '', placeholder: 'CYBER' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['title', 'Title'], ['glow', 'Bloom'], ['aberr', 'Colour split'], ['grain', 'Grain']],
        byLook: {
          interface: [['stars', 'Sparkles'], ['orbit', 'Orbit rings'], ['ui', 'Interface'], ['eq', 'Equaliser'], ['scan', 'Scanlines']],
          rave: [['orbit', 'Logo ring'], ['shards', 'Chrome shards'], ['text', 'Fine print'], ['eq', 'Pixel bars'], ['stars', 'Sparkles']],
          liquid: [['band', 'Colour block'], ['burst', 'Starburst'], ['sticker', 'Barcode sticker'], ['text', 'Fine print'], ['stars', 'Sparkles']],
          blur: [['orbit', 'Swoosh'], ['tracks', 'Tracklist'], ['text', 'Fine print'], ['scan', 'Scanlines']],
          digicam: [['hud', 'Camera screen'], ['focus', 'Focus box'], ['stars', 'Sparkles']],
        } },
    ] },
  { key: 'retro', label: 'Retro', mode: 'normal', opacity: 1,
    blurb: 'Pop-culture camera looks: VHS tape, Y2K digicam, disposable flash, glitch, 3D glasses, pixel dither and film strip.',
    controls: [
      { id: 'type', label: 'Type', type: 'chips', def: 'vhs', options: [['vhs', 'VHS'], ['digicam', 'Digicam'], ['disposable', 'Disposable'], ['glitch', 'Glitch'], ['anaglyph', '3D']] },
      { id: 'amount', label: 'Amount', type: 'range', def: 50 },
      { id: 'stamp', label: 'Date stamp', type: 'toggle', def: true },
    ] },
  { key: 'comic', label: 'Comic', mode: 'normal', opacity: 1,
    blurb: 'Pop-art comic: flat colours, Ben-Day dots and ink outlines. Computer Vision finds your subject so the speech bubble points at them and the caption and burst stay clear. Shuffle moves them.',
    controls: [
      { id: 'look', label: 'Look', type: 'chips', def: 'auto', options: [['auto', 'Shuffle'], ['pop', 'Pop'], ['vintage', 'Vintage'], ['noir', 'Noir'], ['duotone', 'Duotone']] },
      { id: 'amount', label: 'Dots & ink', type: 'range', def: 50 },
      { id: 'speech', label: 'Speech', type: 'text', def: '', placeholder: 'What they say' },
      { id: 'word', label: 'Burst', type: 'chips', def: 'auto', options: [['auto', 'Random'], ['POW!', 'POW!'], ['ZAP!', 'ZAP!'], ['WHAM!', 'WHAM!'], ['BOOM!', 'BOOM!'], ['KAPOW!', 'KAPOW!']] },
      { id: 'caption', label: 'Caption', type: 'text', def: '', placeholder: 'MEANWHILE…' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['dots', 'Dots'], ['ink', 'Ink lines'], ['caption', 'Caption box'], ['burst', 'Burst'], ['bubble', 'Speech bubble']] },
    ] },
  { key: 'vapor', label: 'Vaporwave', mode: 'normal', opacity: 1,
    blurb: 'Vaporwave in four kinds: the classic pink-to-cyan grade, an outrun night drive, a soft pastel mall and a worn VHS tape. The photo is levelled and relit first.',
    controls: [
      { id: 'look', label: 'Kind', type: 'chips', def: 'classic', options: [['classic', 'Classic'], ['outrun', 'Outrun'], ['pastel', 'Pastel'], ['vhs', 'VHS tape']] },
      { id: 'amount', label: 'Colour', type: 'range', def: 70 },
      { id: 'title', label: 'Title', type: 'text', def: '', placeholder: 'AESTHETIC' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['title', 'Title'], ['glitch', 'Glitch bands'], ['scan', 'Scanlines']],
        byLook: { classic: [['sun', 'Sunset sun'], ['grid', 'Neon grid']], outrun: [['sun', 'Horizon sun'], ['grid', 'Laser grid']], pastel: [['sun', 'Soft sun'], ['grid', 'Grid floor']], vhs: [['osd', 'Tape display'], ['tracking', 'Tracking lines']] } },
    ] },
  { key: 'cover', label: 'Magazine', mode: 'normal', opacity: 1,
    blurb: 'A magazine cover that reads the photo first: it levels and relights it, softens the background behind your subject, picks the accent from the photo and writes cover lines to match what it sees.',
    controls: [
      { id: 'look', label: 'Kind', type: 'chips', def: 'fashion', options: [['fashion', 'Fashion'], ['bold', 'Tabloid'], ['minimal', 'Minimal'], ['noir', 'Noir'], ['indie', 'Indie zine'], ['news', 'News weekly']] },
      { id: 'title', label: 'Masthead', type: 'text', def: '', placeholder: 'MOTTLE' },
      { id: 'headline', label: 'Headline', type: 'text', def: '', placeholder: 'THE NEW ERA' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['masthead', 'Masthead'], ['issue', 'Issue line'], ['lines', 'Cover lines'], ['headline', 'Headline'], ['badge', 'Badge'], ['barcode', 'Barcode']],
        byLook: { news: [['border', 'Border']] } },
    ] },
  { key: 'poster', label: 'Movie poster', mode: 'normal', opacity: 1,
    blurb: 'A film poster graded for its genre: the photo is levelled and relit around your subject, then given the genre\'s colour, title type, tagline, laurels and credits.',
    controls: [
      { id: 'look', label: 'Kind', type: 'chips', def: 'blockbuster', options: [['blockbuster', 'Blockbuster'], ['indie', 'Indie'], ['horror', 'Horror'], ['thriller', 'Thriller'], ['scifi', 'Sci-fi'], ['romance', 'Romance'], ['arthouse', 'Arthouse']] },
      { id: 'title', label: 'Title', type: 'text', def: '', placeholder: 'THE LONG SUMMER' },
      { id: 'tagline', label: 'Tagline', type: 'text', def: '', placeholder: 'Some summers never end' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['title', 'Title'], ['tagline', 'Tagline'], ['cast', 'Cast names'], ['laurels', 'Laurels'], ['date', 'Release date'], ['credits', 'Credits'], ['vignette', 'Vignette']],
        byLook: { scifi: [['flare', 'Lens flare']], arthouse: [['frame', 'Paper border']] } },
    ] },
  { key: 'dither', label: 'Dither', mode: 'normal', opacity: 1,
    blurb: 'Ordered-dither pixels in a small palette, like early computer and handheld screens.',
    controls: [
      { id: 'palette', label: 'Colours', type: 'chips', def: 'mono', options: [['mono', 'Mono'], ['pocket', 'Pocket'], ['amber', 'Amber'], ['cga', 'Neon']] },
      { id: 'size', label: 'Pixel size', type: 'range', def: 45 },
      { id: 'amount', label: 'Contrast', type: 'range', def: 50 },
    ] },
  { key: 'hyperbloom', label: 'Hyperbloom', mode: 'screen', opacity: 0.85,
    blurb: 'Your photo’s own colours pushed into a hazy, vivid bloom.',
    controls: [
      { id: 'bloom', label: 'Bloom', type: 'range', def: 60 },
      { id: 'soft', label: 'Softness', type: 'range', def: 50 },
      { id: 'palette', label: 'Colour', type: 'chips', def: 'photo', options: [['photo', 'Photo'], ['candy', 'Candy'], ['acid', 'Acid'], ['dusk', 'Dusk']] },
    ] },
  { key: 'blotch', label: 'Blotch', mode: 'multiply', opacity: 0.9,
    blurb: 'Wet ink bleeding into the paper, pooling in the shadows.',
    controls: [
      { id: 'type', label: 'Type', type: 'chips', def: 'ink', options: [['ink', 'Ink'], ['splatter', 'Splatter'], ['water', 'Watercolour'], ['rings', 'Rings'], ['drips', 'Drips']] },
      { id: 'amount', label: 'Amount', type: 'range', def: 50 },
      { id: 'bleed', label: 'Bleed', type: 'range', def: 50 },
      { id: 'ink', label: 'Ink', type: 'chips', def: 'photo', options: [['photo', 'Photo'], ['black', 'Black'], ['blue', 'Blue'], ['red', 'Red'], ['green', 'Green']] },
      { id: 'letters', label: 'Letterforms', type: 'toggle', def: true },
    ] },
  { key: 'micro', label: 'Micrographics', mode: 'normal', opacity: 0.9,
    blurb: 'Hairline grids, title lockups, tiny icons and technical labels, kept off your subject.',
    controls: [
      { id: 'look', label: 'Look', type: 'chips', def: 'mix', options: [['mix', 'Mix'], ['lockup', 'Lockups'], ['spec', 'Spec sheet'], ['hud', 'HUD'], ['label', 'Label']] },
      { id: 'density', label: 'Density', type: 'range', def: 50 },
      { id: 'ink', label: 'Ink', type: 'chips', def: 'auto', options: [['auto', 'Auto'], ['adaptive', 'Per area'], ['black', 'Black'], ['white', 'White'], ['signal', 'Signal']] },
      { id: 'title', label: 'Title', type: 'text', def: '', placeholder: 'Your name, brand or title' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['frame', 'Trim frame'], ['grid', 'Grid'], ['rulers', 'Rulers'], ['marks', 'Reg marks'],
        ['title', 'Title bar'], ['studio', '© Mark'], ['caution', 'Caution plate'], ['sector', 'Sector tag'], ['pill', 'Pill tag'], ['symbols', 'Symbols'],
        ['spec', 'Spec block'], ['notes', 'Notes'], ['swatches', 'Swatches'], ['icons', 'Icons']],
        byLook: { hud: [['reticle', 'Reticle'], ['dims', 'Dimensions']], label: [['barcode', 'Barcode']] } },
    ] },
  { key: 'vision', label: 'Computer Vision', mode: 'normal', opacity: 1,
    blurb: 'Finds people and objects on this device and frames them like detection software.',
    controls: [
      { id: 'look', label: 'Look', type: 'chips', def: 'detect', options: [['detect', 'Detect'], ['editorial', 'Editorial'], ['cctv', 'CCTV'], ['focus', 'Focus'], ['segment', 'Segment'], ['target', 'Target'], ['thermal', 'Thermal'], ['mesh', 'Tracking']],
        sets: { detect: { backdrop: 'mono', closeups: false }, editorial: { backdrop: 'original', closeups: false }, cctv: { backdrop: 'original', closeups: true }, focus: { backdrop: 'blur', closeups: false },
          segment: { backdrop: 'mono', closeups: false }, target: { backdrop: 'original', closeups: false, boxStyle: 'corners' }, thermal: { backdrop: 'thermal', closeups: false }, mesh: { backdrop: 'mono', closeups: false } } },
      { id: 'backdrop', label: 'Photo', type: 'chips', def: 'mono', options: [['original', 'Original'], ['mono', 'Mono'], ['blur', 'Blur'], ['thermal', 'Thermal'], ['night', 'Night vision']] },
      { id: 'boxStyle', label: 'Boxes', type: 'chips', def: 'full', options: [['full', 'Solid'], ['corners', 'Corners'], ['dashed', 'Dashed']] },
      { id: 'weight', label: 'Line weight', type: 'range', def: 50 },
      { id: 'scores', label: 'Confidence', type: 'toggle', def: true },
      { id: 'color', label: 'Colour', type: 'chips', def: 'auto', options: [['auto', 'Auto'], ['green', 'Green'], ['blue', 'Blue'], ['lime', 'Lime'], ['white', 'White']] },
      { id: 'closeups', label: 'Close-ups', type: 'toggle', def: false },
      { id: 'labels', label: 'Labels', type: 'labels', def: null },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, byLook: { cctv: [['frame', 'Frame'], ['header', 'Header'], ['scan', 'Scanlines'], ['boxes', 'Boxes'], ['icons', 'Icons'], ['cursor', 'Cursor'], ['footer', 'Footer']] } },
    ] },
  { key: 'desktop', label: 'Retro desktop', mode: 'normal', opacity: 1,
    blurb: 'Your photo inside an old computer window: title bar, menus, a popup message, desktop icons, a taskbar and the arrow cursor.',
    controls: [
      { id: 'look', label: 'Kind', type: 'chips', def: 'classic', options: [['classic', 'Grey'], ['mono', 'Mono'], ['aqua', 'Aqua']] },
      { id: 'title', label: 'Window title', type: 'text', def: '', placeholder: 'untitled.jpg' },
      { id: 'message', label: 'Popup', type: 'text', def: '', placeholder: 'Do you want to keep this day?' },
      { id: 'parts', label: 'Elements', type: 'parts', def: null, options: [['window', 'Window'], ['menu', 'Menu bar'], ['dialog', 'Popup'], ['icons', 'Icons'], ['taskbar', 'Taskbar'], ['cursor', 'Cursor']] },
    ] },
];
// elements a style can switch off one by one; o.parts holds the ones turned off
export const partOptions = (c, o) => [...(c.options || []), ...(c.byLook?.[o.look] || [])];
const on = (o, id) => !o.parts?.[id];
// a switched-off element still runs, drawn into an empty clip: its random choices and the space it
// reserves stay the same, so switching one element never moves the others
function ghost(x, off, fn) { if (!off) return fn(); x.save(); x.beginPath(); x.rect(0, 0, 0, 0); x.clip(); try { return fn(); } finally { x.restore(); } }
export const styleDefaults = key => Object.fromEntries(STYLES.find(s => s.key === key).controls.map(c => [c.id, c.def]));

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
const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;   // phones get smaller working sizes: the pixel loops are what freeze them
const WORK = PHONE ? 900 : 1400;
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
const PALETTES = { candy: [0.93, 0.98, 0.07, 0.8], acid: [0.2, 0.48, 0.84, 0.13], dusk: [0.03, 0.1, 0.76, 0.62] };
function palHue(pal, t) {           // walk a looped list of hues, taking the short way round the wheel
  const n = pal.length, f = ((t % 1) + 1) % 1 * n, i = f | 0, k = f - i;
  let a = pal[i], b = pal[(i + 1) % n]; if (b - a > 0.5) b -= 1; if (a - b > 0.5) b += 1;
  return a + (b - a) * (k * k * (3 - 2 * k));
}
function hyperbloom({ photo, W, H, rand, o }) {
  const src = fit(photo, 240), w = src.width, h = src.height, x = ctx2d(src);
  const img = x.getImageData(0, 0, w, h), d = img.data;
  const bloom = o.bloom / 100, pal = PALETTES[o.palette];
  const shift = (rand() - 0.5) * 0.16, haze = rand(), drift = rand();
  for (let p = 0, i = 0; p < d.length; p += 4, i++) {
    const [hh, s, l] = rgb2hsl(d[p] / 255, d[p + 1] / 255, d[p + 2] / 255);
    const glow = smooth(0.4 - 0.34 * bloom, 0.92, l);
    const hue = pal ? palHue(pal, l * 0.9 + (i % w) / w * 0.35 + drift) : hh + 0.07 + shift * (1 - s);   // nudged toward violet and coral
    const sat = pal ? 1 : clamp(s * 2.4 + 0.55), light = 0.5 + 0.2 * l;
    const [r, g, b] = hsl2rgb(hue, sat, light);
    const [pr, pg, pb] = hsl2rgb(pal ? palHue(pal, haze) : haze + l * 0.25, 0.9, 0.78);   // pastel haze lifts the shadows
    const k = glow * (0.85 + 0.6 * bloom), m = 0.1 + 0.12 * (1 - glow);
    d[p] = clamp(r * k + pr * m) * 255; d[p + 1] = clamp(g * k + pg * m) * 255; d[p + 2] = clamp(b * k + pb * m) * 255; d[p + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // colour fields and large soft blooms, in hues from the photo or the chosen palette
  const fx = src.getContext('2d'); fx.globalCompositeOperation = 'lighter';
  const hues = []; for (let i = 0; i < 6; i++) { const p = ((rand() * w) | 0) * 4 + ((rand() * h) | 0) * w * 4; hues.push(pal ? palHue(pal, i / 6 + drift) : rgb2hsl(d[p] / 255, d[p + 1] / 255, d[p + 2] / 255)[0]); }
  for (let i = 0; i < 3; i++) {
    const cx = rand() * w, cy = rand() * h, r = (0.45 + rand() * 0.5) * Math.max(w, h);
    const [R, G, B] = hsl2rgb(pal ? hues[i * 2] : hues[0] + i * 0.29 + 0.06 * (rand() - 0.5), 1, 0.6);
    const gr = fx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(${R * 255 | 0},${G * 255 | 0},${B * 255 | 0},${0.3 + 0.35 * bloom})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = gr; fx.fillRect(0, 0, w, h);
  }
  for (let i = 0; i < 10; i++) {
    const cx = rand() * w, cy = rand() * h; if (lumAtCanvas(d, w, h, cx, cy) < 0.5) continue;
    const r = (0.08 + rand() * 0.12) * Math.max(w, h);
    const [R, G, B] = hsl2rgb(hues[i % hues.length] + (pal ? 0 : 0.1), 1, 0.6);
    const gr = fx.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, `rgba(${R * 255 | 0},${G * 255 | 0},${B * 255 | 0},${0.25 + 0.35 * bloom})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = gr; fx.beginPath(); fx.ellipse(cx, cy, r, r * (0.6 + rand() * 0.4), rand() * 3, 0, 6.3); fx.fill();
  }
  return softBlur(src, W, H, [4, 8, 16, 32][Math.round(o.soft / 100 * 3)]);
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

// ---- lockups: title bars, badges and marks in the manner of streetwear and studio branding ----
const SYM = {
  globe(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, 6.29); x.moveTo(cx + r * .45, cy); x.ellipse(cx, cy, r * .45, r, 0, 0, 6.29);
    x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy);
    const k = r * .62; x.moveTo(cx - r * .8, cy - k); x.lineTo(cx + r * .8, cy - k); x.moveTo(cx - r * .8, cy + k); x.lineTo(cx + r * .8, cy + k); x.stroke(); },
  sparkle(x, cx, cy, r) { x.beginPath(); x.moveTo(cx, cy - r);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) x.quadraticCurveTo(cx, cy, cx + dx * r, cy + dy * r);
    x.fill(); },
  flower(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; x.moveTo(cx + Math.cos(a) * r * .55 + r * .38, cy + Math.sin(a) * r * .55); x.arc(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .38, 0, 6.29); } x.fill(); },
  target(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r * .6, 0, 6.29); x.moveTo(cx - r, cy); x.lineTo(cx - r * .3, cy); x.moveTo(cx + r * .3, cy); x.lineTo(cx + r, cy);
    x.moveTo(cx, cy - r); x.lineTo(cx, cy - r * .3); x.moveTo(cx, cy + r * .3); x.lineTo(cx, cy + r); x.stroke(); },
  orbit(x, cx, cy, r) { x.beginPath(); x.ellipse(cx, cy, r, r * .42, -0.5, 0, 6.29); x.moveTo(cx + r * .5, cy); x.arc(cx, cy, r * .5, 0, 6.29); x.stroke(); },
  cross(x, cx, cy, r) { const k = r * .32; x.beginPath(); x.moveTo(cx - k, cy - r); x.lineTo(cx + k, cy - r); x.lineTo(cx + k, cy - k); x.lineTo(cx + r, cy - k); x.lineTo(cx + r, cy + k);
    x.lineTo(cx + k, cy + k); x.lineTo(cx + k, cy + r); x.lineTo(cx - k, cy + r); x.lineTo(cx - k, cy + k); x.lineTo(cx - r, cy + k); x.lineTo(cx - r, cy - k); x.lineTo(cx - k, cy - k); x.closePath(); x.fill(); },
};
const LOCK_WORDS = ['ALGORITHMICALLY GENERATED', 'ARCHITECTS OF THE UNSEEN', 'BEYOND THE SURFACE', 'BUILT FROM LIGHT', 'ONE OF ONE', 'PRINTED MATTER', 'FIELD NOTES', 'STAND CLEAR FROM THIS AREA'];
const LOCK_TAGS = ['TXT2IMG', 'RAW', 'V2.3', 'ARCHIVE', 'FILM', 'PHOTO', '1 OF 1', 'SD 1.2'];
function lockups(x, { u, lw, rand, W, H, title, year, id }) {
  const SANSB = n => `700 ${n}px ${SANS}`, mono = n => `${n}px ${MONO}`;
  const pickOf = a => a[(rand() * a.length) | 0];
  const fit = (s, L) => ({ x0: clamp(s.x, u * 3, Math.max(u * 3, W - L - u * 3)), y0: clamp(s.y, u * 3, H - u * 12) });
  const hatch = (x0, y0, L, h, gap) => { x.save(); x.beginPath(); x.rect(x0, y0, L, h); x.clip(); x.beginPath();
    for (let p = x0 - h; p < x0 + L; p += gap) { x.moveTo(p, y0 + h); x.lineTo(p + h, y0); } x.lineWidth = gap * .45; x.stroke(); x.restore(); };
  const knock = (fn) => { x.save(); x.globalCompositeOperation = 'destination-out'; fn(); x.restore(); };
  return [
    (s, ink) => {                      // title bar: a filled cell with a globe, the title, a hatched tail
      const h = u * 3.4, L = s.w, { x0, y0 } = fit(s, L);
      x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = lw * 1.6; x.strokeRect(x0, y0, L, h);
      x.fillRect(x0, y0, h, h); knock(() => { x.lineWidth = lw * 1.4; SYM.globe(x, x0 + h / 2, y0 + h / 2, h * .32); });
      x.font = SANSB(u * 1.5); x.textBaseline = 'middle'; x.fillText(`${title} × ${year}`.slice(0, 26), x0 + h + u * .9, y0 + h / 2 + u * .05);
      hatch(x0 + L * .74, y0 + u * .6, L * .26 - u * .6, h - u * 1.2, u * .7); x.textBaseline = 'top';
    },
    (s, ink) => {                      // studio mark: big © title, a mono stack, a row of dots
      const L = s.w, { x0, y0 } = fit(s, L);
      x.fillStyle = ink; x.strokeStyle = ink; x.font = SANSB(u * 3); x.fillText(`©${title}`.slice(0, 16), x0, y0);
      x.font = mono(u * .95); [pickOf(LOCK_WORDS), `NO.${id} · V2.${(rand() * 9) | 0}`, `[ Y ${year} ]`].forEach((t, i) => x.fillText(t, x0 + u * .2, y0 + u * 3.9 + i * u * 1.3));
      for (let i = 0, px = x0 + u * .4; i < 7; i++) { const r = u * (.55 - Math.abs(i - 3) * .09); x.beginPath(); x.ellipse(px + r, y0 + u * 8.6, r * (i % 3 ? 1 : .55), r * 1.2, 0, 0, 6.29); x.fill(); px += r * 2 + u * .55; }
    },
    (s, ink) => {                      // caution plate: a big number, hazard stripes and a mono caption
      const L = s.w * .8, { x0, y0 } = fit(s, L);
      x.fillStyle = ink; x.strokeStyle = ink; x.font = SANSB(u * 5); x.fillText(String(1 + (rand() * 98 | 0)).padStart(2, '0'), x0 - u * .3, y0);
      const hy = y0 + u * 5.6; hatch(x0, hy, L, u * 2.4, u * 1.3);
      x.font = mono(u * .9); x.fillText(pickOf(LOCK_WORDS), x0, hy + u * 3);
    },
    (s, ink) => {                      // bracketed sector tag with a tiny barcode
      const L = s.w * .7, h = u * 4.4, { x0, y0 } = fit(s, L), k = u * 1.3;
      x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = lw * 2; x.beginPath();
      for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x0 + L, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + L, y0 + h, -1, -1]]) { x.moveTo(cx + dx * k, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + dy * k); }
      x.stroke(); x.font = SANSB(u * 1.9); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(`SECTOR ${String(1 + (rand() * 9 | 0)).padStart(2, '0')}`, x0 + L / 2, y0 + h / 2 + u * .1); x.textAlign = 'left'; x.textBaseline = 'top';
      for (let px = x0, i = 0; px < x0 + L * .45; i++) { const bw = u * (.1 + (rand() * 3 | 0) * .1); if (rand() > .35) x.fillRect(px, y0 - u * 1.6, bw, u * 1); px += bw + u * .1; }
    },
    (s, ink) => {                      // pill tag, an arrow and a sparkle
      const L = s.w * .85, h = u * 2.6, { x0, y0 } = fit(s, L), tag = pickOf(LOCK_TAGS);
      x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = lw * 1.6; x.font = SANSB(u * 1.25);
      const tw = x.measureText(tag).width + u * 2.2;
      x.beginPath(); x.roundRect(x0, y0, tw, h, h / 2); x.stroke(); x.textBaseline = 'middle'; x.fillText(tag, x0 + u * 1.1, y0 + h / 2 + u * .05);
      x.font = mono(u * 1); x.fillText(`${title} / ${year}`.slice(0, 22), x0 + tw + u * 1, y0 + h / 2); x.textBaseline = 'top';
      const ay = y0 + h + u * 1.8; x.beginPath(); x.moveTo(x0, ay); x.lineTo(x0 + L * .8, ay); x.moveTo(x0 + L * .8 - u, ay - u * .8); x.lineTo(x0 + L * .8, ay); x.lineTo(x0 + L * .8 - u, ay + u * .8); x.stroke();
      SYM.sparkle(x, x0 + L * .8 + u * 2.4, ay, u * 1.3);
    },
    (s, ink) => {                      // a short row of marks
      const { x0, y0 } = fit(s, u * 18), keys = Object.keys(SYM).sort(() => rand() - .5).slice(0, 4);
      x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = lw * 1.6;
      keys.forEach((k, i) => SYM[k](x, x0 + u * 1.6 + i * u * 4.2, y0 + u * 1.6, u * 1.5));
      x.font = mono(u * .9); x.fillText(`×× ${id} ××`, x0, y0 + u * 4);
    },
  ];
}
const MICRO_INK = { black: '#111214', white: '#f3f0e8', signal: '#e8452c' };
function micrographics({ W, H, rand, A, name, srcW, srcH, thumb, o }) {
  const c = canvas(W, H), x = c.getContext('2d'), S = Math.min(W, H), u = S / 100 * (thumb ? 2 : 1);
  const lw = Math.max(1, u * 0.08), dens = o.density / 100;
  const dark = '#111214', light = '#f3f0e8', RED = '#e8452c', fixed = MICRO_INK[o.ink];
  const inkAt = (fx, fy) => fixed || (o.ink === 'adaptive' ? (lumAt(A, fx, fy) > 0.5 ? dark : light) : globalInk);
  const globalInk = fixed || (A.meanLum > 0.5 ? dark : light);
  x.lineCap = 'butt'; x.lineJoin = 'miter'; x.textBaseline = 'top';

  // a trim frame with printer's marks outside it gives the sheet its structure; the rest lines up inside
  const frame = on(o, 'frame'), m = u * 7.5;
  ghost(x, !frame, () => {
    const fi = globalInk, fs = u * 0.9, title = ((o.title || '').trim() || (name || 'Untitled').replace(/\.[a-z0-9]+$/i, '')).toUpperCase().slice(0, 24);
    x.strokeStyle = fi; x.fillStyle = fi; x.lineWidth = lw; x.strokeRect(m, m, W - 2 * m, H - 2 * m);
    x.beginPath();
    for (const [cx, cy, sx, sy] of [[m, m, -1, -1], [W - m, m, 1, -1], [m, H - m, -1, 1], [W - m, H - m, 1, 1]]) {
      x.moveTo(cx + sx * u * 0.8, cy); x.lineTo(cx + sx * u * 2.6, cy); x.moveTo(cx, cy + sy * u * 0.8); x.lineTo(cx, cy + sy * u * 2.6);
    }
    x.stroke();
    x.font = `600 ${fs}px ${MONO}`; x.fillText(title, m, m - u * 1.9);
    x.font = `${fs}px ${MONO}`;
    x.textAlign = 'right'; x.fillText(`${srcW || W} × ${srcH || H} · ${new Date().toISOString().slice(0, 10)}`, W - m, m - u * 1.9);
    x.fillText('SHEET 01 / 01', W - m - u * 3, H - m + u * 0.9);
    x.textAlign = 'left'; x.fillText('MOTTLE · MICROGRAPHICS', m + u * 3, H - m + u * 0.9);
  });
  ghost(x, !on(o, 'grid'), () => {     // hairline grid with crosses on the intersections
    const cell = u * (11 - dens * 5) * (0.9 + rand() * 0.4);
    x.strokeStyle = globalInk; x.globalAlpha = 0.16; x.lineWidth = lw; x.beginPath();
    for (let gx = (W % cell) / 2; gx < W; gx += cell) { x.moveTo(gx, 0); x.lineTo(gx, H); }
    for (let gy = (H % cell) / 2; gy < H; gy += cell) { x.moveTo(0, gy); x.lineTo(W, gy); }
    x.stroke(); x.globalAlpha = 0.55; x.beginPath();
    for (let gx = (W % cell) / 2 + cell; gx < W - cell / 2; gx += cell * 2) for (let gy = (H % cell) / 2 + cell; gy < H - cell / 2; gy += cell * 2) {
      if (salAt(A, gx / W, gy / H) > 0.55) continue;
      x.moveTo(gx - u * .7, gy); x.lineTo(gx + u * .7, gy); x.moveTo(gx, gy - u * .7); x.lineTo(gx, gy + u * .7);
    }
    x.stroke(); x.globalAlpha = 1;
  });
  const ruler = horizontal => {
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
  const look = o.look || 'mix';
  if (look !== 'lockup' && on(o, 'rulers')) { ruler(true); ruler(false); }
  const reg = (cx, cy) => { x.strokeStyle = inkAt(cx / W, cy / H); x.lineWidth = lw * 1.5; x.beginPath(); x.arc(cx, cy, u * 1.4, 0, 6.29); x.moveTo(cx - u * 2.4, cy); x.lineTo(cx + u * 2.4, cy); x.moveTo(cx, cy - u * 2.4); x.lineTo(cx, cy + u * 2.4); x.stroke(); };
  if (on(o, 'marks')) { reg(W - u * 5, u * 5); reg(W - u * 5, H - u * 5); reg(u * 6, H - u * 5); }
  const ox = m, iw = W - 2 * m, ih = H - 2 * m, pad = u * 2;

  // free slots: a coarse layout grid, quietest cells first, never on the subject
  const cols = W > H ? 6 : 4, rows = W > H ? 4 : 6, slots = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = i / cols, y0 = j / rows, s = meanIn(A, x0, y0, x0 + 1 / cols, y0 + 1 / rows, salAt);
    slots.push({ x: ox + x0 * iw + pad, y: ox + y0 * ih + pad + u * 0.2, w: iw / cols - u * 4, h: ih / rows - u * 4, s: s + rand() * 0.08, fx: x0 + 0.5 / cols, fy: y0 + 0.5 / rows });
  }
  slots.sort((a, b) => a.s - b.s);
  const budget = Math.round(3 + dens * (slots.length * 0.55 - 3));    // how many slots may be used
  slots.length = Math.min(slots.length, budget);
  const take = () => slots.shift();

  const id = (rand() * 0xffff | 0).toString(16).toUpperCase().padStart(4, '0');
  const block = (s, lines, accent) => {
    if (!s) return;
    const ink = inkAt(s.fx, s.fy), fs = u * 1.05;
    x.fillStyle = ink; x.strokeStyle = ink; x.lineWidth = lw * 1.5;
    x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x + Math.min(s.w, u * 16), s.y); x.stroke();
    if (accent) { x.fillStyle = RED; x.fillRect(s.x, s.y - u * .5, u * 2.4, u * .5); x.fillStyle = ink; }
    x.font = `600 ${fs}px ${MONO}`; x.fillText(lines[0], s.x, s.y + u * .7);
    x.font = `${fs}px ${MONO}`; lines.slice(1).forEach((t, i) => x.fillText(t, s.x, s.y + u * .7 + (i + 1) * fs * 1.35));
  };
  const nm = (name || 'UNTITLED').toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 18);
  if (look === 'mix' || look === 'lockup') {
    const title = ((o.title || '').trim() || (name || 'Mottle').replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ')).toUpperCase().slice(0, 16);
    const LOCK_IDS = ['title', 'studio', 'caution', 'sector', 'pill', 'symbols'];
    const kit = lockups(x, { u, lw, rand, W, H, title, year: new Date().getFullYear(), id }), order = kit.map((_, i) => i).sort(() => rand() - 0.5);
    const n = Math.min(order.length, look === 'lockup' ? 2 + Math.round(dens * 4) : 1 + Math.round(dens * 1.5));
    // lockups get a coarser grid of their own, quietest cells first; other marks keep out of their space
    const lc = W > H ? 3 : 2, lr = W > H ? 4 : 6, cells = [];
    for (let j = 0; j < lr; j++) for (let i = 0; i < lc; i++) {
      const x0 = i / lc, y0 = j / lr;
      cells.push({ x: ox + x0 * iw + pad + u, y: ox + y0 * ih + pad + u, w: iw / lc - u * 8, h: ih / lr - u * 5, s: meanIn(A, x0, y0, x0 + 1 / lc, y0 + 1 / lr, salAt) + rand() * 0.08, fx: x0 + 0.5 / lc, fy: y0 + 0.5 / lr });
    }
    cells.sort((a, b) => a.s - b.s);
    const used = [];
    for (let i = 0; i < n && i < cells.length; i++) { const sl = cells[i]; x.save(); ghost(x, !on(o, LOCK_IDS[order[i]]), () => kit[order[i]](sl, inkAt(sl.fx, sl.fy))); x.restore(); used.push(sl); }
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (let i = slots.length - 1; i >= 0; i--) if (used.some(c => hit(slots[i], c))) slots.splice(i, 1);
    if (look === 'lockup') return c;
  }
  // HUD: a measuring reticle and dimension lines around the subject
  const subj = A.regions?.[0] || { x0: 0.35, y0: 0.25, x1: 0.65, y1: 0.8 };
  if (look === 'hud') {
    const b = { x0: subj.x0 * W, y0: subj.y0 * H, x1: subj.x1 * W, y1: subj.y1 * H }, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    x.strokeStyle = globalInk; x.fillStyle = globalInk; x.lineWidth = lw * 1.4;
    if (on(o, 'reticle')) {
      const R = Math.min(b.x1 - b.x0, b.y1 - b.y0) * 0.5 + u * 2;
      x.beginPath(); x.arc(cx, cy, R, 0, 6.29);
      for (let k = 0; k < 72; k++) { const a = k / 72 * 6.283, l = k % 18 === 0 ? u * 2.2 : k % 6 === 0 ? u * 1.1 : u * 0.5; x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * (R - l), cy + Math.sin(a) * (R - l)); }
      x.stroke(); x.font = `${u * 0.9}px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      ['000', '090', '180', '270'].forEach((t, k) => { const a = k * Math.PI / 2 - Math.PI / 2; x.fillText(t, cx + Math.cos(a) * (R + u * 1.6), cy + Math.sin(a) * (R + u * 1.6)); });
      x.textAlign = 'left'; x.textBaseline = 'top';
    }
    if (on(o, 'dims')) {
      const dy = Math.min(H - m - u * 4, b.y1 + u * 3), dx = Math.max(m + u * 4, b.x0 - u * 3);
      x.beginPath(); x.moveTo(b.x0, dy); x.lineTo(b.x1, dy); x.moveTo(b.x0, dy - u); x.lineTo(b.x0, dy + u); x.moveTo(b.x1, dy - u); x.lineTo(b.x1, dy + u);
      x.moveTo(dx, b.y0); x.lineTo(dx, b.y1); x.moveTo(dx - u, b.y0); x.lineTo(dx + u, b.y0); x.moveTo(dx - u, b.y1); x.lineTo(dx + u, b.y1); x.stroke();
      x.font = `600 ${u * 0.95}px ${MONO}`; x.textAlign = 'center';
      x.fillText(`${Math.round((subj.x1 - subj.x0) * (srcW || W))} PX`, cx, dy + u * 1.2);
      x.save(); x.translate(dx - u * 2.4, cy); x.rotate(-Math.PI / 2); x.fillText(`${Math.round((subj.y1 - subj.y0) * (srcH || H))} PX`, 0, 0); x.restore();
      x.textAlign = 'left'; x.font = `${u * 0.85}px ${MONO}`; x.fillText(`X ${subj.x0.toFixed(3)}  Y ${subj.y0.toFixed(3)}`, b.x0, b.y0 - u * 1.6);
    }
  }
  // Label: a product / shipping label with a barcode, a big code and hazard marks
  if (look === 'label') ghost(x, !on(o, 'barcode'), () => {
    const s = take(); if (s) {
      const ink = inkAt(s.fx, s.fy), bh = u * 5, bw = Math.min(s.w, u * 20); let px = s.x;
      x.fillStyle = ink; x.strokeStyle = ink;
      while (px < s.x + bw) { const wd = lw * (1 + (rand() * 3 | 0)); if (rand() < 0.62) x.fillRect(px, s.y, wd, bh); px += wd + lw * (1 + (rand() * 2 | 0)); }
      x.font = `700 ${u * 2.6}px ${SANS}`; x.fillText(`${id}-${rand() * 900 + 100 | 0}`, s.x, s.y + bh + u * 0.6);
      x.font = `${u * 0.85}px ${MONO}`; x.fillText(`LOT ${new Date().getFullYear()}/${String(rand() * 99 | 0).padStart(2, '0')} · ${nm}`, s.x, s.y + bh + u * 3.6);
      for (let k = 0; k < 3; k++) {
        const dcx = s.x + u * 1.6 + k * u * 3.6, dcy = s.y + bh + u * 7;
        x.save(); x.translate(dcx, dcy); x.rotate(Math.PI / 4); x.lineWidth = lw * 1.5; x.strokeRect(-u * 1.1, -u * 1.1, u * 2.2, u * 2.2); x.restore();
        x.font = `700 ${u}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(k + 1), dcx, dcy); x.textAlign = 'left'; x.textBaseline = 'top';
      }
    }
  });
  ghost(x, !on(o, 'spec'), () => block(take(), [`MOTTLE / SPEC ${id}`, nm, `${srcW || W} × ${srcH || H} PX`, `LUM ${A.meanLum.toFixed(2)} · SAT ${A.meanSat.toFixed(2)}`], true));
  const phrases = [...PHRASES].sort(() => rand() - 0.5);
  const nBlocks = Math.round(1 + dens * 3);
  ghost(x, !on(o, 'notes'), () => { for (let k = 0; k < nBlocks; k++) block(take(), phrases[k], false); });
  ghost(x, !on(o, 'swatches'), () => { const sw = take(); if (sw) {
    const ink = inkAt(sw.fx, sw.fy), size = u * 2.6;
    A.palette.slice(0, 5).forEach((p, i) => {
      const px = sw.x + i * (size + u * .5);
      x.fillStyle = `rgb(${p[0] | 0},${p[1] | 0},${p[2] | 0})`; x.fillRect(px, sw.y, size, size);
      x.strokeStyle = ink; x.lineWidth = lw; x.strokeRect(px, sw.y, size, size);
      x.fillStyle = ink; x.font = `${u * .72}px ${MONO}`; x.fillText(hex(...p).slice(1), px + u * .2, sw.y + size + u * .4);
    });
  } });
  ghost(x, !on(o, 'icons'), () => { const ir = take(); if (ir) {
    const keys = Object.keys(ICONS).sort(() => rand() - 0.5).slice(0, 3 + Math.round(dens * 4)), s = u * 1.3;
    x.strokeStyle = inkAt(ir.fx, ir.fy); x.lineWidth = lw * 1.6; x.lineCap = 'round'; x.lineJoin = 'round';
    keys.forEach((k, i) => { x.save(); x.translate(ir.x + s + i * s * 3, ir.y + s); x.beginPath(); ICONS[k](x, s); x.stroke(); x.restore(); });
    x.lineCap = 'butt'; x.lineJoin = 'miter';
  } });
  const bc = take(); if (bc) {
    const ink = inkAt(bc.fx, bc.fy); let px = bc.x; const bh = u * 4.5, end = bc.x + Math.min(bc.w, u * 18);
    x.fillStyle = ink;
    while (px < end) { const bw = u * (0.12 + (rand() * 3 | 0) * 0.14); if (rand() > 0.4) x.fillRect(px, bc.y, bw, bh); px += bw + u * 0.12; }
    x.font = `${u * .9}px ${MONO}`; x.fillText(Array.from({ length: 12 }, () => rand() * 10 | 0).join(''), bc.x, bc.y + bh + u * .4);
  }
  A.regions.slice(0, 1 + Math.round(dens * 2)).forEach((r, i) => {     // callouts to the salient regions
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
  const big = take(); if (big) {
    x.fillStyle = inkAt(big.fx, big.fy); x.font = `700 ${u * 7}px ${SANS}`;
    x.fillText(String(1 + (rand() * 98 | 0)).padStart(2, '0'), big.x - u * .4, big.y + u * .2);
    x.fillStyle = RED; x.fillRect(big.x, big.y + u * 8, u * 5, u * .6);
  }
  return c;
}

// ---------------- 3. Blotch ----------------
const INKS = [[24, 40, 112], [92, 20, 30], [20, 20, 24], [12, 68, 74], [70, 34, 96]];
const BLOTCH_INK = { black: [20, 20, 24], blue: [24, 40, 120], red: [126, 22, 32], green: [14, 74, 58] };
function inkFrom(A, rand) {
  // the photo's own deepest colour, if it has one, otherwise a real ink
  let best = null, bs = 0;
  for (const p of A.palette) { const [h, s, l] = rgb2hsl(p[0] / 255, p[1] / 255, p[2] / 255); const sc = s * (1 - l); if (l < 0.55 && sc > bs) { bs = sc; best = [h, s]; } }
  if (best && bs > 0.12) { const [r, g, b] = hsl2rgb(best[0], clamp(best[1] * 1.3 + 0.2, 0, 0.85), 0.17); return [r * 255, g * 255, b * 255]; }
  return INKS[(rand() * INKS.length) | 0];
}
function blotch({ photo, W, H, rand, A, thumb, o }) {
  const k = Math.min(1, (thumb ? 256 : PHONE ? 720 : 1100) / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k), n = w * h, S = Math.min(w, h);
  const amt = o.amount / 100, bleed = o.bleed / 100;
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
  const type = o.type || 'ink', R = r => S * r * (0.65 + amt * 0.7);
  if (type === 'splatter') {          // flicked ink: a few hits, each a spray of droplets and streaks
    for (let c0 = 0; c0 < 2 + Math.round(amt * 3); c0++) {
      const cx = rand() * w, cy = rand() * h, spread = S * (0.08 + rand() * 0.18);
      blot(cx, cy, R(0.02 + rand() * 0.03));
      for (let i = 0; i < 80 + amt * 160; i++) { const a = rand() * 6.28, d = spread * Math.pow(rand(), 0.6), s = S * (0.002 + Math.pow(rand(), 3) * 0.016); mx.beginPath(); mx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, 0, 6.29); mx.fill(); }
      for (let i = 0; i < 4; i++) { const a = rand() * 6.28, d0 = spread * 0.4, d1 = spread * (1 + rand() * 0.6); mx.lineWidth = S * 0.004; mx.beginPath(); mx.moveTo(cx + Math.cos(a) * d0, cy + Math.sin(a) * d0); mx.lineTo(cx + Math.cos(a) * d1, cy + Math.sin(a) * d1); mx.stroke(); }
    }
  } else if (type === 'rings') {      // cup rings: broken circles where a wet base sat
    for (let i = 0; i < 2 + Math.round(amt * 3); i++) {
      const cx = rand() * w, cy = rand() * h, r = S * (0.08 + rand() * 0.12), a0 = rand() * 6.28, span = 4.5 + rand() * 1.8;
      mx.lineWidth = r * (0.04 + rand() * 0.05); mx.beginPath(); mx.arc(cx, cy, r, a0, a0 + span); mx.stroke();
      if (rand() < 0.5) { mx.lineWidth *= 0.6; mx.beginPath(); mx.arc(cx + r * 0.15, cy - r * 0.1, r * 0.93, a0 + 1, a0 + 1 + span * 0.7); mx.stroke(); }
    }
    for (let i = 0; i < 1 + Math.round(amt * 2); i++) blot(rand() * w, rand() * h, R(0.02 + rand() * 0.03));
  } else if (type === 'drips') {      // ink loaded at the top running down the sheet
    for (let i = 0; i < 3 + Math.round(amt * 6); i++) {
      const cx = rand() * w, r = R(0.02 + rand() * 0.05), cy = rand() < 0.7 ? r * 0.3 : rand() * h * 0.4;
      blot(cx, cy, r);
      for (let k = 0; k < 1 + (rand() * 3 | 0); k++) {
        const dx = cx + (rand() - 0.5) * r * 1.4, len = h * (0.1 + rand() * 0.6 * (0.3 + amt));
        mx.lineWidth = r * (0.12 + rand() * 0.18); mx.beginPath(); mx.moveTo(dx, cy);
        mx.bezierCurveTo(dx + (rand() - 0.5) * r * 0.3, cy + len * 0.4, dx + (rand() - 0.5) * r * 0.3, cy + len * 0.7, dx, cy + len); mx.stroke();
        mx.beginPath(); mx.arc(dx, cy + len, mx.lineWidth * 0.85, 0, 6.29); mx.fill();
      }
    }
  } else {                            // ink blots, or broad soft watercolour washes
    const big = type === 'water' ? 1.8 : 1, nb = 2 + Math.round(amt * (type === 'water' ? 4 : 7) + rand() * 2);
    for (let i = 0; i < nb; i++) {
      const edge = rand() < 0.6, cx = edge ? (rand() < 0.5 ? rand() * 0.25 : 0.75 + rand() * 0.25) * w : rand() * w, cy = rand() * h;
      blot(cx, cy, S * (0.035 + Math.pow(rand(), 1.6) * 0.15) * (0.65 + amt * 0.7) * big);
    }
  }
  if (o.letters) {
    const glyphs = 'aegRsQ&mo';
    for (let i = 0; i < 1 + (rand() < 0.5 ? 1 : 0); i++) {
      mx.save(); mx.translate((rand() < 0.5 ? 0.12 : 0.88) * w + (rand() - .5) * w * .1, (0.3 + rand() * 0.6) * h); mx.rotate((rand() - 0.5) * 0.5);
      mx.globalAlpha = 0.85; mx.font = `700 ${S * (0.45 + rand() * 0.25)}px ${SERIF}`; mx.textAlign = 'center'; mx.textBaseline = 'middle';
      mx.fillText(glyphs[(rand() * glyphs.length) | 0], 0, 0); mx.restore();
    }
  }
  const md = mx.getImageData(0, 0, w, h).data, F = new Float32Array(n);
  for (let i = 0; i < n; i++) F[i] = md[i * 4] / 255;
  // ink also pools in the photo's deepest shadows
  const ph = fit(photo, Math.max(w, h)), pd = ctx2d(ph).getImageData(0, 0, ph.width, ph.height).data;
  const lumArr = new Float32Array(n), sorted = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (Math.min(ph.height - 1, (y * ph.height / h) | 0) * ph.width + Math.min(ph.width - 1, (x * ph.width / w) | 0)) * 4;
    const l = (pd[p] * 0.299 + pd[p + 1] * 0.587 + pd[p + 2] * 0.114) / 255; lumArr[y * w + x] = l; if ((x + y) % 7 === 0) sorted.push(l);
  }
  sorted.sort((a, b) => a - b); const p12 = sorted[Math.floor(sorted.length * (0.05 + amt * 0.12))] ?? 0.1;
  if (type === 'ink' || type === 'water') for (let i = 0; i < n; i++) F[i] = Math.max(F[i], smooth(p12 + 0.05, p12 - 0.05, lumArr[i]) * (0.35 + amt * 0.4));
  blur3(F, w, h, S * (0.006 + bleed * 0.014) * (type === 'water' ? 2.4 : 1));
  const wash = type === 'water' ? 0.55 : 1, rimK = type === 'water' ? 0.75 : 0.38;
  const N = fbm(w, h, S * 0.08, 4, rand), fine = valueNoise(w, h, Math.max(1.5, S * 0.004), rand), cap = fbm(w, h, S * 0.02, 3, rand);
  const stain = new Float32Array(n);
  for (let i = 0; i < 1 + Math.round(amt * 2 + rand()); i++) {
    const cx = rand() * w, cy = rand() * h, r = S * (0.12 + rand() * 0.22);
    for (let y = Math.max(0, cy - r * 1.3 | 0); y < Math.min(h, cy + r * 1.3); y++) for (let x = Math.max(0, cx - r * 1.3 | 0); x < Math.min(w, cx + r * 1.3); x++) {
      const i2 = y * w + x, d = Math.hypot(x - cx, y - cy) / r + (N[i2] - 0.5) * 0.5;
      stain[i2] = Math.max(stain[i2], d < 1 ? 0.025 + 0.11 * Math.exp(-(((1 - d) / 0.04) ** 2)) : 0);
    }
  }
  const ink = BLOTCH_INK[o.ink] || inkFrom(A, rand), out = canvas(w, h), oc = out.getContext('2d'), img = oc.createImageData(w, h), d = img.data;
  const t = 0.42, na = 0.2 + bleed * 0.2, ca = 0.12 + bleed * 0.2;
  for (let i = 0; i < n; i++) {
    const e = F[i] + (N[i] - 0.5) * na + (cap[i] - 0.5) * ca * smooth(0.15, 0.45, F[i]);   // capillary edge
    const core = smooth(t - 0.02, t + 0.1, e);
    const rim = e > t ? Math.exp(-(((e - t - 0.04) / 0.045) ** 2)) : 0;    // wet ink dries darker at its edge
    const halo = smooth(t - 0.22, t, e) * (1 - core) * (0.08 + bleed * 0.14); // the paper soaking up the carrier
    const pool = 0.5 + 0.3 * smooth(t + 0.05, t + 0.45, e);               // thicker where it pooled deepest
    const dens = clamp((core * (pool + (fine[i] - 0.5) * (type === 'water' ? 0.6 : 0.28) + (N[i] - 0.5) * 0.25) + rim * rimK + halo) * wash + stain[i], 0, 0.97);
    const p = i * 4;
    d[p] = 255 - dens * (255 - ink[0]); d[p + 1] = 255 - dens * (255 - ink[1]); d[p + 2] = 255 - dens * (255 - ink[2]); d[p + 3] = 255;
  }
  oc.putImageData(img, 0, 0);
  if (w === W && h === H) return out;
  const big = canvas(W, H), bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(out, 0, 0, W, H); return big;
}

// ---------------- 4. Computer Vision ----------------
// Four looks after detection software and the editorial work that borrows from it:
// Detect (labelled boxes), Editorial (blue tags with leader lines), CCTV (framed feed with close-ups),
// Focus (blurred frame with sharp windows). Boxes come from the on-device detector when it is
// available, otherwise from the saliency regions.
const CV_COLOR = { green: '#2bd94f', blue: '#2234ff', lime: '#c8f53c', white: '#ffffff' };
const DETECT_MIX = ['#a23be8', '#2bd94f', '#c8f53c', '#ff3d6e', '#36c5ff', '#2bd94f'];
const textOn = col => ['#2234ff', '#a23be8', '#2a35ff'].includes(col) ? '#ffffff' : '#0b0b0b';
const PIX = {
  cursor: ['#.........', '##........', '#w#.......', '#ww#......', '#www#.....', '#wwww#....', '#wwwww#...', '#wwwwww#..', '#wwww####.', '#w#ww#....', '##.#ww#...', '#...#ww#..', '.....##...'],
  folder: ['.####.......', '#yyyy#######', '#yyyyyyyyyy#', '############', '#yyyyyyyyyy#', '#yyyyyyyyyy#', '#yyyyyyyyyy#', '#yyyyyyyyyy#', '############'],
  warn: ['.....#.....', '....#y#....', '...#yyy#...', '...#y#y#...', '..#yy#yy#..', '..#yy#yy#..', '.#yyyyyyy#.', '.#yyy#yyy#.', '#yyyyyyyyy#', '###########'],
};
const PIX_COL = { '#': '#1a1a12', y: '#f3e27a', w: '#ffffff' };
function pixelIcon(x, name, px, py, s, yellow = '#f3e27a') {
  PIX[name].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = ch === 'y' ? yellow : PIX_COL[ch]; x.fillRect(px + i * s, py + j * s, Math.ceil(s), Math.ceil(s)); }));
  return { x0: px, y0: py, x1: px + PIX[name][0].length * s, y1: py + PIX[name].length * s };
}
const toPx = (b, W, H) => ({ x0: b.x0 * W, y0: b.y0 * H, x1: b.x1 * W, y1: b.y1 * H });
const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const upper = s => s.toUpperCase();
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

function objectsFor(dets, A) {
  let objs = (dets || []).map(d => ({ ...d }));
  if (!objs.length) objs = A.regions.slice(0, 4).map((r, i) => ({ cls: i ? r.cls.toLowerCase() : 'subject', score: r.conf, x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 }));
  if (!objs.length) objs = [{ cls: 'subject', score: 0.5, x0: 0.3, y0: 0.25, x1: 0.7, y1: 0.8 }];
  const ar = o => (o.x1 - o.x0) * (o.y1 - o.y0);
  const people = objs.filter(o => o.cls === 'person');
  const main = (people.length ? people : objs).reduce((a, b) => ar(b) * b.score > ar(a) * a.score ? b : a);
  return [main, ...objs.filter(o => o !== main)].slice(0, 8);
}
// head and feet of an upright person; the head is centred on skin tones in the top band when there are any
function partsOf(o, photo) {
  if (o.cls !== 'person') return null;
  const pw = photo.width, ph = photo.height, bw = (o.x1 - o.x0) * pw, bh = (o.y1 - o.y0) * ph;
  if (bh < bw * 1.15 || bh < 24) return null;
  let cx = (o.x0 + o.x1) / 2;
  const band = { x: Math.round(o.x0 * pw), y: Math.round(o.y0 * ph), w: Math.max(1, Math.round(bw)), h: Math.max(1, Math.round(bh * 0.2)) };
  const d = ctx2d(photo).getImageData(band.x, band.y, band.w, band.h).data;
  let sx = 0, n = 0;
  for (let i = 0, p = 0; p < d.length; i++, p += 4) {
    const r = d[p], g = d[p + 1], b = d[p + 2];
    const cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b;
    if (r > 60 && cr > 135 && cr < 180 && cb > 85 && cb < 135) { sx += i % band.w; n++; }
  }
  if (n > band.w * band.h * 0.03) cx = (band.x + sx / n) / pw;
  const hs = Math.min(bw * 0.55, bh * 0.15) / pw, hh = hs * pw / ph * 1.25;
  const head = { x0: clamp(cx - hs * 0.6), y0: o.y0, x1: clamp(cx + hs * 0.6), y1: o.y0 + hh };
  const feet = { x0: o.x0, y0: o.y1 - (o.y1 - o.y0) * 0.13, x1: o.x1, y1: o.y1 };
  return { head, feet };
}
const IRON = [[0, [12, 4, 48]], [0.3, [110, 0, 150]], [0.55, [225, 60, 30]], [0.8, [255, 185, 0]], [1, [255, 255, 225]]];
function ironbow(l) {
  for (let i = 1; i < IRON.length; i++) if (l <= IRON[i][0]) { const [a, ca] = IRON[i - 1], [b, cb] = IRON[i], t = (l - a) / (b - a); return ca.map((v, k) => v + (cb[k] - v) * t); }
  return IRON.at(-1)[1];
}
function backdropLayer(src, sw, sh, W, H, kind) {
  if (kind === 'original') return null;
  const c = canvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  if (kind === 'blur') {
    const small = canvas(Math.max(8, W / 12), Math.max(8, H / 12)); const sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(src, 0, 0, sw, sh, 0, 0, small.width, small.height);
    x.drawImage(softBlur(small, W, H, 4), 0, 0);
    return c;
  }
  if (kind === 'thermal') {          // heat blurs: read the photo small, then scale it up soft
    const small = canvas(Math.max(8, W / 10), Math.max(8, H / 10)), sx = small.getContext('2d'); sx.imageSmoothingQuality = 'high';
    sx.drawImage(src, 0, 0, sw, sh, 0, 0, small.width, small.height); x.drawImage(small, 0, 0, W, H);
  } else x.drawImage(src, 0, 0, sw, sh, 0, 0, W, H);
  const img = x.getImageData(0, 0, W, H), d = img.data;
  for (let p = 0; p < d.length; p += 4) {
    let l = (d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114) / 255;
    if (kind === 'thermal') { const c = ironbow(l); d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; continue; }
    if (kind === 'night') { l = clamp((l - 0.5) * 1.5 + 0.55 + (Math.random() - 0.5) * 0.08); d[p] = l * 60; d[p + 1] = l * 255; d[p + 2] = l * 90; continue; }
    l = clamp((l - 0.5) * 1.25 + 0.5); l = l * l * (3 - 2 * l) * 0.35 + l * 0.65;     // a firmer, newsprint-like grey
    d[p] = d[p + 1] = d[p + 2] = l * 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}
// draw a region of the source (0..1 box) into a destination rectangle, cropped to its aspect
function drawCrop(x, src, sw, sh, b, dx, dy, dw, dh, mono) {
  let rw = (b.x1 - b.x0) * sw, rh = (b.y1 - b.y0) * sh;
  const cx = (b.x0 + b.x1) / 2 * sw, cy = (b.y0 + b.y1) / 2 * sh, want = dw / dh;
  if (rw / rh > want) rh = rw / want; else rw = rh * want;
  const k = Math.min(1, sw / rw, sh / rh); rw *= k; rh *= k;
  const x0 = clamp(cx - rw / 2, 0, sw - rw), y0 = clamp(cy - rh / 2, 0, sh - rh);
  if (!mono) { x.drawImage(src, x0, y0, rw, rh, dx, dy, dw, dh); return; }
  const t = canvas(dw, dh), tx = t.getContext('2d', { willReadFrequently: true }); tx.imageSmoothingQuality = 'high';
  tx.drawImage(src, x0, y0, rw, rh, 0, 0, t.width, t.height);
  const img = tx.getImageData(0, 0, t.width, t.height), d = img.data;
  for (let p = 0; p < d.length; p += 4) { const l = clamp(((d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114) / 255 - 0.5) * 1.2 + 0.5) * 255; d[p] = d[p + 1] = d[p + 2] = l; }
  tx.putImageData(img, 0, 0); x.drawImage(t, dx, dy);
}
// a filled label; returns its rectangle
function tag(x, text, px, py, { bg, fg, size, font, pad = 0.55, sub, subSize }) {
  x.font = `${font} ${size}px ${font.includes('mono') ? MONO : SANS}`.replace(' mono', '');
  const tw = x.measureText(text).width;
  let sw = 0; if (sub) { x.font = `500 ${subSize}px ${MONO}`; sw = x.measureText(sub).width + size * 0.4; }
  const w = tw + sw + size * pad * 2, h = size * 1.45;
  x.fillStyle = bg; x.fillRect(px, py, w, h);
  x.fillStyle = fg; x.textBaseline = 'middle';
  x.font = `${font} ${size}px ${font.includes('mono') ? MONO : SANS}`.replace(' mono', ''); x.fillText(text, px + size * pad, py + h / 2 + size * 0.04);
  if (sub) { x.globalAlpha = 0.75; x.font = `500 ${subSize}px ${MONO}`; x.fillText(sub, px + size * pad + tw + size * 0.4, py + h / 2 + size * 0.06); x.globalAlpha = 1; }
  return { x0: px, y0: py, x1: px + w, y1: py + h };
}
// choose a free spot of size w×h beside a target rectangle
function placeBeside(t, w, h, taken, W, H, m, gap) {
  const cy = (t.y0 + t.y1) / 2, cands = [];
  for (const side of [1, -1]) for (const dy of [0, -0.7, 0.7, -1.4, 1.4]) {
    const x0 = side > 0 ? t.x1 + gap : t.x0 - gap - w, y0 = cy - h / 2 + dy * h;
    const cx0 = clamp(x0, m, W - m - w), cy0 = clamp(y0, m, H - m - h);
    const r = { x0: cx0, y0: cy0, x1: cx0 + w, y1: cy0 + h };
    const cost = taken.reduce((s, o) => s + overlap(r, o), 0) + Math.abs(cx0 - x0) * h * 2 + Math.abs(cy0 - y0) * w * 0.5 + Math.abs(dy) * w * h * 0.05;
    cands.push({ r, cost, side });
  }
  cands.sort((a, b) => a.cost - b.cost);
  return cands[0];
}
function leader(x, from, to, col, lw) {    // elbow line from a label edge to a box edge
  x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
  const right = from.x0 > to.x1, left = from.x1 < to.x0;
  const fy = (from.y0 + from.y1) / 2, fx = right ? from.x0 : left ? from.x1 : (from.x0 + from.x1) / 2;
  const tx = right ? to.x1 : left ? to.x0 : (to.x0 + to.x1) / 2;
  const ty = clamp(fy, to.y0, to.y1);
  x.moveTo(fx, fy); x.lineTo(tx, fy); if (ty !== fy) x.lineTo(tx, ty);
  x.stroke();
}
function inset(x, src, sw, sh, target, t, W, H, taken, { size, mono, col, lw, m, label, labelSize }) {
  const a = clamp(((target.x1 - target.x0) * sw) / ((target.y1 - target.y0) * sh), 0.75, 1.5);
  const w = size * Math.sqrt(a), h = size / Math.sqrt(a);
  const spot = placeBeside(t, w, h, taken, W, H, m, size * 0.35), r = spot.r;
  drawCrop(x, src, sw, sh, target, r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0, mono);
  x.strokeStyle = col; x.lineWidth = lw; x.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
  x.beginPath();     // two lines tie the close-up back to what it shows
  if (r.x0 >= t.x1) { x.moveTo(r.x0, r.y0); x.lineTo(t.x1, t.y0); x.moveTo(r.x0, r.y1); x.lineTo(t.x1, t.y1); }
  else { x.moveTo(r.x1, r.y0); x.lineTo(t.x0, t.y0); x.moveTo(r.x1, r.y1); x.lineTo(t.x0, t.y1); }
  x.stroke();
  if (label) { x.fillStyle = '#ffffff'; x.font = `500 ${labelSize}px ${MONO}`; x.textBaseline = 'bottom'; x.fillText(label, r.x0, r.y0 - labelSize * 0.3); }
  taken.push(r);
  return r;
}

function visionTargets(photo, analysis, detections, look) {
  const objs = objectsFor(detections, analysis), main = objs[0], parts = partsOf(main, photo);
  const slot = (id, label, auto, region) => ({ id: look + '-' + id, label, auto, region });
  const other = (start, end) => objs.slice(start, end).map((object, i) =>
    slot('object-' + (start + i), 'Object ' + (start + i + 1), object.cls, object));

  let fields;
  if (['detect', 'segment', 'target', 'thermal', 'mesh'].includes(look)) {
    fields = objs.slice(0, 7).sort((a, b) => a.x0 - b.x0).map((ob, i) =>
      slot('object-' + i, 'Object ' + (i + 1), ob.cls, ob));
  } else if (look === 'editorial') {
    const head = parts && { x0: parts.head.x0 - 0.02, y0: Math.max(0, parts.head.y0 - 0.01), x1: parts.head.x1 + 0.02, y1: parts.head.y1 + 0.01 };
    fields = [slot('subject', 'Main subject', main.cls === 'person' ? 'Subject 01' : main.cls, main),
      ...(head ? [slot('closeup', 'Close-up', 'In focus', head)] : []), ...other(1, 4)];
  } else if (look === 'cctv') {
    fields = [slot('caption', 'Caption', 'Subject in view'),
      ...(parts ? [slot('subject', 'Subject', 'Subject', parts.head), slot('under', 'Lower detail', 'Under', parts.feet)]
        : [slot('subject', 'Subject', main.cls, main)]),
      ...other(1, 4), slot('footer', 'Footer', 'Mottle vision')];
  } else {
    fields = [slot('subject', 'Subject', cap1(main.cls), parts?.head || main)];
  }
  return { objs, main, parts, fields };
}

export function visionLabelFields(photo, analysis, detections, look) {
  return visionTargets(photo, analysis, detections, look).fields;
}

function vision({ photo, src, srcW, srcH, W, H, rand, A, thumb, o, detections }) {
  const c = canvas(W, H), x = c.getContext('2d'), S = Math.min(W, H), u = S / 100 * (thumb ? 1.5 : 1);
  const look = o.look;
  const sw = srcW || src.width, sh = srcH || src.height;
  const bd = backdropLayer(src, sw, sh, W, H, o.backdrop);
  if (bd) x.drawImage(bd, 0, 0);
  const { objs, main, parts, fields } = visionTargets(photo, A, detections, look);
  const textFor = field => o.labels?.[field.id]?.trim() || field.auto;
  const pick = (i, fallback) => o.color !== 'auto' ? CV_COLOR[o.color] : fallback(i);
  const hexId = () => '#' + (rand() * 0xffffff | 0).toString(36).toUpperCase().padStart(6, '0').slice(-6);
  const m = u * 3, taken = [];
  const now = new Date();
  x.lineJoin = 'miter';
  const lwK = 0.4 + (o.weight ?? 50) / 50;
  const drawBox = (b, col, lw) => {
    x.strokeStyle = col; x.lineWidth = lw * lwK;
    if (o.boxStyle === 'corners') {
      const L = Math.min(b.x1 - b.x0, b.y1 - b.y0) * 0.22; x.beginPath();
      for (const [cx, cy, sx, sy] of [[b.x0, b.y0, 1, 1], [b.x1, b.y0, -1, 1], [b.x0, b.y1, 1, -1], [b.x1, b.y1, -1, -1]]) { x.moveTo(cx + sx * L, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * L); }
      x.stroke();
    } else { if (o.boxStyle === 'dashed') x.setLineDash([lw * 4, lw * 3]); x.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); x.setLineDash([]); }
  };
  const tracked = objs.slice(0, 7), nameOf = ob => { const f = fields.find(f => f.region === ob); return f ? textFor(f) : ob.cls; };

  if (look === 'detect') {
    objs.slice(0, 7).forEach((ob, i) => {
      const field = fields.find(f => f.region === ob);
      const b = toPx(ob, W, H), col = pick(i, j => DETECT_MIX[j % DETECT_MIX.length]);
      drawBox(b, col, Math.max(1, u * 0.34));
      const size = u * 2.3, th = size * 1.45;
      const ty = b.y0 - th >= 0 ? b.y0 - th : b.y0;
      taken.push(b, tag(x, textFor(field), b.x0 - Math.max(1, u * 0.17), ty, { bg: col, fg: textOn(col), size, font: '500 mono', sub: o.scores ? ob.score.toFixed(2) : null, subSize: size * 0.6 }));
    });
    if (o.closeups && parts) {
      const t = toPx(parts.head, W, H);
      inset(x, src, sw, sh, parts.head, t, W, H, taken, { size: S * 0.2, mono: o.backdrop === 'mono', col: pick(0, () => DETECT_MIX[0]), lw: Math.max(1, u * 0.3), m, label: hexId(), labelSize: u * 1.6 });
    }
  }

  if (look === 'editorial') {
    const col = pick(0, () => '#2234ff'), lw = Math.max(1, u * 0.22);
    const boxes = fields.map(field => toPx(field.region, W, H));
    x.strokeStyle = col; x.lineWidth = lw;
    boxes.forEach(b => x.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0));
    taken.push(...boxes);
    const size = u * 1.55;
    fields.forEach((field, i) => {
      const text = textFor(field), target = boxes[i];
      x.font = `700 ${size}px ${SANS}`;
      const w = x.measureText(upper(text)).width + size * 1.1, h = size * 1.5;
      const spot = placeBeside(target, w, h, taken, W, H, m, u * 4);
      const r = tag(x, upper(text), spot.r.x0, spot.r.y0, { bg: col, fg: textOn(col), size, font: '700' });
      leader(x, r, target, col, lw);
      taken.push(r);
    });
  }

  if (look === 'cctv') {
    const col = pick(0, () => '#2a35ff'), lw = Math.max(1, u * 0.28), white = '#ffffff';
    if (on(o, 'scan')) { x.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < H; y += Math.max(2, u * 0.4)) x.fillRect(0, y, W, Math.max(1, u * 0.12)); }
    const f = { x0: m * 1.2, y0: m * 1.2, x1: W - m * 1.2, y1: H - m * 1.2 };
    if (on(o, 'frame')) {
      x.strokeStyle = white; x.lineWidth = Math.max(1, u * 0.3); x.strokeRect(f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0);
      x.beginPath(); for (const fx of [0.43, 0.6]) { x.moveTo(W * fx, f.y0 - u * 1.2); x.lineTo(W * fx, f.y0 + u * 1.2); } x.stroke();
    }
    const hs = u * 2.8; x.fillStyle = white; x.textBaseline = 'top';
    ghost(x, !on(o, 'header'), () => {
    x.font = `600 ${hs}px ${MONO}`; x.fillText('CCTV 01', f.x0 + u * 3, f.y0 + u * 2.5);
    x.fillText(upper(textFor(fields[0])).slice(0, 22), f.x0 + u * 3, f.y0 + u * 2.5 + hs * 1.3);
    x.textAlign = 'right';
    x.fillText(now.toTimeString().slice(0, 8).split(':').join(' : '), f.x1 - u * 3, f.y0 + u * 2.5);
    x.fillText(`SCENE ${String(1 + (rand() * 19 | 0)).padStart(2, '0')}/20`, f.x1 - u * 3, f.y0 + u * 2.5 + hs * 1.3);
    x.textAlign = 'left';
    taken.push({ x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y0 + u * 2.5 + hs * 2.6 });
    });
    const ts = u * 1.6;
    ghost(x, !on(o, 'boxes'), () => fields.filter(field => field.region).forEach(field => {
      const b = toPx(field.region, W, H), label = textFor(field);
      drawBox(b, col, lw);
      x.font = `700 ${ts}px ${SANS}`; const tw = x.measureText(upper(label)).width + ts * 1.1;
      tag(x, upper(label), b.x1 - tw, b.y0 - ts * 1.45, { bg: col, fg: textOn(col), size: ts, font: '700' });
      taken.push(b);
    }));
    if (o.closeups) {
      const targets = parts ? [parts.head, parts.feet] : [main];
      targets.forEach(tg => inset(x, src, sw, sh, tg, toPx(tg, W, H), W, H, taken, { size: S * 0.24, mono: true, col, lw, m: m * 1.6, label: hexId(), labelSize: u * 1.5 }));
    }
    // a few desktop-era pixel icons in the quiet areas
    const ps = Math.max(1, u * 0.55);
    const free = (w, h) => { for (let tries = 0; tries < 40; tries++) { const px = f.x0 + u * 3 + rand() * (f.x1 - f.x0 - w - u * 6), py = f.y0 + u * 12 + rand() * (f.y1 - f.y0 - h - u * 24); const r = { x0: px, y0: py, x1: px + w, y1: py + h }; if (!taken.some(t => overlap(r, t) > 0) && salAt(A, px / W, py / H) < 0.6) return r; } return null; };
    const icons = ['warn', 'folder', 'folder'];
    ghost(x, !on(o, 'icons'), () => icons.forEach(name => { const w = PIX[name][0].length * ps, h = PIX[name].length * ps, r = free(w, h); if (r) taken.push(pixelIcon(x, name, r.x0, r.y0, ps)); }));
    if (on(o, 'cursor') && (parts || main)) { const hb = toPx(parts ? parts.head : main, W, H); pixelIcon(x, 'cursor', (hb.x0 + hb.x1) / 2 + u * 2, hb.y1 - u * 1, ps); }
    if (on(o, 'footer')) {
    x.fillStyle = white; x.font = `600 ${u * 1.5}px ${MONO}`; x.textBaseline = 'alphabetic';
    const date = `${now.getDate()} ${now.toLocaleString('en', { month: 'long' }).toUpperCase()}`;
    ['DATA UPDATE', upper(textFor(fields.at(-1))), date].forEach((t, i) => x.fillText(t, f.x0 + u * 3, f.y1 - u * 3 - (2 - i) * u * 1.9));
    x.textAlign = 'right'; x.fillText('DETECTED ON DEVICE', f.x1 - u * 3, f.y1 - u * 3 - u * 1.9); x.fillText(`${objs.length} OBJECT${objs.length === 1 ? '' : 'S'}`, f.x1 - u * 3, f.y1 - u * 3); x.textAlign = 'left';
    }
  }

  if (look === 'focus') {
    const col = pick(0, () => '#ffffff'), lw = Math.max(1, u * 0.22);
    const windows = [];
    windows.push([fields[0].region, textFor(fields[0])]);
    if (parts) windows.push([parts.feet, null]);
    objs.slice(1).filter(ob => ob.cls !== 'person' || (ob.x1 - ob.x0) * (ob.y1 - ob.y0) < 0.06).slice(0, 2).forEach(ob => windows.push([ob, null]));
    windows.forEach(([b, label], i) => {
      const r = toPx(b, W, H), pad = u * 0.8; r.x0 -= pad; r.y0 -= pad; r.x1 += pad; r.y1 += pad;
      const nb = { x0: r.x0 / W, y0: r.y0 / H, x1: r.x1 / W, y1: r.y1 / H };
      x.drawImage(src, nb.x0 * sw, nb.y0 * sh, (nb.x1 - nb.x0) * sw, (nb.y1 - nb.y0) * sh, r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
      x.strokeStyle = col; x.lineWidth = lw; x.strokeRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
      taken.push(r);
      if (label) { x.fillStyle = col; x.font = `500 ${u * 2.2}px ${SANS}`; x.textBaseline = 'middle'; const lx = r.x1 + u * 2.5; x.fillText(label, lx + x.measureText(label).width > W - m ? r.x0 - u * 2.5 - x.measureText(label).width : lx, (r.y0 + r.y1) / 2); }
    });
    if (o.closeups && windows[0]) inset(x, src, sw, sh, windows[0][0], toPx(windows[0][0], W, H), W, H, taken, { size: S * 0.22, mono: false, col, lw, m, label: null });
    // a short caption block, bottom left
    const cs = u * 1.75, maxW = W * 0.42;
    const counts = {}; objs.forEach(ob => counts[ob.cls] = (counts[ob.cls] || 0) + 1);
    const summary = 'Detected ' + Object.entries(counts).map(([k, v]) => `${v} ${v > 1 ? (k === 'person' ? 'people' : k + 's') : k}`).join(', ') + '. Found on this device, nothing uploaded.';
    const head = now.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const body = custom.length > 1 ? custom.slice(1).join(' · ') : summary;
    x.font = `500 ${cs}px ${SANS}`; const lines = [head]; let line = '';
    for (const word of body.split(' ')) { const t = line ? line + ' ' + word : word; if (x.measureText(t).width > maxW && line) { lines.push(line); line = word; } else line = t; }
    if (line) lines.push(line);
    x.fillStyle = col; x.textBaseline = 'alphabetic';
    const y0 = H - m * 2 - (lines.length - 1) * cs * 1.3;
    lines.forEach((t, i) => { x.font = `${i ? 400 : 600} ${cs}px ${SANS}`; x.fillText(t, m * 1.6, y0 + i * cs * 1.3); });
  }

  if (look === 'segment') {          // instance masks: a tinted shape over each object, labelled with its class
    tracked.forEach((ob, i) => {
      const b = toPx(ob, W, H), col = pick(i, j => DETECT_MIX[j % DETECT_MIX.length]);
      const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, rx = (b.x1 - b.x0) / 2, ry = (b.y1 - b.y0) / 2;
      x.beginPath();
      for (let k = 0; k <= 64; k++) { const a = k / 64 * 6.283, ca = Math.cos(a), sa = Math.sin(a); const px = cx + Math.sign(ca) * Math.abs(ca) ** 0.6 * rx * 0.96, py = cy + Math.sign(sa) * Math.abs(sa) ** 0.6 * ry * 0.96; k ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.closePath(); x.globalAlpha = 0.4; x.fillStyle = col; x.fill(); x.globalAlpha = 1;
      x.strokeStyle = col; x.lineWidth = Math.max(1, u * 0.3) * lwK; x.stroke();
      if (o.boxStyle !== 'full') drawBox(b, col, Math.max(1, u * 0.2));
      const size = u * 2;
      tag(x, nameOf(ob) + (o.scores ? `  ${Math.round(ob.score * 100)}%` : ''), b.x0, Math.max(0, b.y0 - size * 1.5), { bg: col, fg: textOn(col), size, font: '600' });
    });
  }

  if (look === 'target') {           // lock-on: brackets on everything, a reticle on the main subject
    const col = pick(0, () => '#c8f53c'), red = o.color === 'auto' ? '#ff3d3d' : col, lw = Math.max(1, u * 0.28);
    tracked.forEach((ob, i) => {
      const b = toPx(ob, W, H), c0 = ob === main ? red : col; drawBox(b, c0, lw);
      tag(x, upper(nameOf(ob)) + (o.scores ? ` ${ob.score.toFixed(2)}` : ''), b.x0, b.y1 + u * 0.6, { bg: c0, fg: textOn(c0), size: u * 1.6, font: '600 mono' });
    });
    const b = toPx(main, W, H), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, R = Math.min(b.x1 - b.x0, b.y1 - b.y0) * 0.3 + u * 3;
    x.strokeStyle = red; x.lineWidth = lw * lwK; x.beginPath(); x.arc(cx, cy, R, 0, 6.29);
    for (let k = 0; k < 36; k++) { const a = k / 36 * 6.283, l = k % 9 === 0 ? u * 2 : u * 0.8; x.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.lineTo(cx + Math.cos(a) * (R + l), cy + Math.sin(a) * (R + l)); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { x.moveTo(cx + dx * R * 0.15, cy + dy * R * 0.15); x.lineTo(cx + dx * R * 0.55, cy + dy * R * 0.55); }
    x.stroke();
    tag(x, 'LOCK', Math.min(W - u * 8, cx + R + u * 1.5), Math.max(0, cy - R), { bg: red, fg: textOn(red), size: u * 2, font: '700' });
    x.fillStyle = col; x.font = `500 ${u * 1.5}px ${MONO}`; x.textBaseline = 'top';
    [`TRK ${String(tracked.length).padStart(2, '0')}`, `BRG ${String(cx / W * 360 | 0).padStart(3, '0')}°`, `RNG ${(20 + rand() * 80).toFixed(1)} M`, `CONF ${(main.score || 0.5).toFixed(2)}`]
      .forEach((t, k) => x.fillText(t, m * 1.6, m * 1.6 + k * u * 2));
    x.strokeStyle = col; x.lineWidth = lw; x.beginPath();
    for (let k = 1; k < 20; k++) { const py = H * k / 20, l = k % 5 ? u : u * 2.4; x.moveTo(W - m, py); x.lineTo(W - m - l, py); }
    x.stroke();
  }

  if (look === 'thermal') {          // infrared camera: heat palette, temperature tags, a scale bar
    const col = pick(0, () => '#ffffff'), lw = Math.max(1, u * 0.25);
    if (o.backdrop === 'thermal') tracked.filter(ob => ob.cls === 'person' || ob.cls === 'dog' || ob.cls === 'cat').forEach(ob => {   // bodies run hot
      const b = toPx(ob, W, H), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, rx = (b.x1 - b.x0) / 2, ry = (b.y1 - b.y0) / 2;
      x.save(); x.translate(cx, cy); x.scale(rx / ry, 1); x.globalCompositeOperation = 'screen';
      const g = x.createRadialGradient(0, 0, 0, 0, 0, ry); g.addColorStop(0, 'rgba(255,230,120,.95)'); g.addColorStop(0.55, 'rgba(255,120,0,.75)'); g.addColorStop(1, 'rgba(160,0,90,0)');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, ry, 0, 6.29); x.fill(); x.restore();
    });
    tracked.forEach(ob => {
      const b = toPx(ob, W, H); drawBox(b, col, lw);
      const t = (ob.cls === 'person' ? 36 + rand() * 1.5 : 16 + rand() * 14).toFixed(1);
      tag(x, `${upper(nameOf(ob))}  ${t}°C`, b.x0, Math.max(0, b.y0 - u * 2.9), { bg: 'rgba(0,0,0,.55)', fg: '#ffffff', size: u * 1.8, font: '600 mono' });
    });
    const bx = W - m * 2.4, by0 = H * 0.2, by1 = H * 0.8, bw = u * 1.4, g = x.createLinearGradient(0, by1, 0, by0);
    IRON.forEach(([s, c0]) => g.addColorStop(s, `rgb(${c0})`)); x.fillStyle = g; x.fillRect(bx, by0, bw, by1 - by0);
    x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.strokeRect(bx, by0, bw, by1 - by0);
    x.fillStyle = '#ffffff'; x.font = `500 ${u * 1.4}px ${MONO}`; x.textAlign = 'right'; x.textBaseline = 'middle';
    x.fillText('38.0°', bx - u, by0); x.fillText('12.0°', bx - u, by1); x.textAlign = 'left';
    x.textBaseline = 'top'; x.font = `600 ${u * 1.6}px ${MONO}`; x.fillText('IR · ' + now.toTimeString().slice(0, 8), m * 1.6, m * 1.6);
    const b = toPx(main, W, H), cx = (b.x0 + b.x1) / 2, cy = b.y0 + (b.y1 - b.y0) * 0.25;
    x.strokeStyle = '#ffffff'; x.lineWidth = lw; x.beginPath(); x.moveTo(cx - u * 2, cy); x.lineTo(cx + u * 2, cy); x.moveTo(cx, cy - u * 2); x.lineTo(cx, cy + u * 2); x.stroke();
  }

  if (look === 'mesh') {             // feature tracking: points on the photo's edges, linked into a mesh
    const col = pick(0, () => '#36c5ff'), pw = photo.width, ph = photo.height, pd = ctx2d(photo).getImageData(0, 0, pw, ph).data;
    const L = (px, py) => { const p = (py * pw + px) * 4; return pd[p] * 0.3 + pd[p + 1] * 0.59 + pd[p + 2] * 0.11; };
    const st = Math.max(3, Math.round(pw / 80)), pts = [];
    for (let py = st; py < ph - st; py += st) for (let px = st; px < pw - st; px += st) {
      const jx = Math.min(pw - 2, px + (rand() * st | 0)), jy = Math.min(ph - 2, py + (rand() * st | 0));
      const gr = Math.abs(L(jx + 1, jy) - L(jx - 1, jy)) + Math.abs(L(jx, jy + 1) - L(jx, jy - 1)), fx = jx / pw, fy = jy / ph;
      const inObj = tracked.some(ob => fx > ob.x0 && fx < ob.x1 && fy > ob.y0 && fy < ob.y1);
      pts.push({ x: fx * W, y: fy * H, s: gr * (inObj ? 2 : 0.6) });
    }
    pts.sort((a, b) => b.s - a.s); pts.length = Math.min(pts.length, thumb ? 120 : 320);
    x.strokeStyle = col; x.globalAlpha = 0.45; x.lineWidth = Math.max(1, u * 0.12) * lwK; x.beginPath();
    const reach = (S * 0.12) ** 2;
    pts.forEach(p => pts.map(q => [q, (q.x - p.x) ** 2 + (q.y - p.y) ** 2]).filter(([q]) => q !== p).sort((a, b) => a[1] - b[1]).slice(0, 2)
      .forEach(([q, dd]) => { if (dd < reach) { x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); } }));
    x.stroke(); x.globalAlpha = 1; x.fillStyle = col;
    pts.forEach(p => x.fillRect(p.x - u * 0.3, p.y - u * 0.3, u * 0.6, u * 0.6));
    tracked.forEach(ob => {
      const b = toPx(ob, W, H); drawBox(b, col, Math.max(1, u * 0.2));
      tag(x, upper(nameOf(ob)) + (o.scores ? ` ${ob.score.toFixed(2)}` : ''), b.x0, Math.max(0, b.y0 - u * 2.6), { bg: col, fg: textOn(col), size: u * 1.6, font: '500 mono' });
    });
    x.fillStyle = col; x.font = `500 ${u * 1.5}px ${MONO}`; x.textBaseline = 'top'; x.fillText(`${pts.length} FEATURES · ${tracked.length} TRACKS`, m * 1.6, m * 1.6);
  }
  return c;
}


// ---------------- 5. Retro ----------------
// Pop-culture camera looks redrawn from the photo: VHS tape, Y2K digicam, disposable flash, glitch,
// red/cyan 3D, ordered-dither pixels and a 35 mm film strip. Each is a full frame, laid under the other styles.
const DITHER = { mono: [[18, 18, 18], [238, 234, 222]], pocket: [[15, 56, 15], [48, 98, 48], [139, 172, 15], [196, 214, 120]],
  amber: [[22, 10, 0], [120, 58, 0], [255, 176, 0]], cga: [[10, 10, 20], [255, 60, 170], [60, 230, 255], [250, 250, 250]] };
function retro({ src, srcW, srcH, W, H, rand, thumb, o, A }) {
  const type = o.type || 'vhs', amt = o.amount / 100, sw = srcW || src.width, sh = srcH || src.height;
  const lim = type === 'dither' ? (thumb ? 140 : Math.round(900 - (o.size ?? 45) / 100 * 740)) : type === 'digicam' || type === 'vhs' ? (thumb ? 200 : 760) : type === 'comic' ? (thumb ? 256 : 900) : (thumb ? 256 : WORK);
  const k = Math.min(1, lim / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
  const wc = canvas(w, h), wx = ctx2d(wc); wx.imageSmoothingQuality = 'high'; wx.drawImage(src, 0, 0, sw, sh, 0, 0, w, h);
  const img = wx.getImageData(0, 0, w, h), d = img.data, s = new Uint8ClampedArray(d);
  const L = p => s[p] * 0.299 + s[p + 1] * 0.587 + s[p + 2] * 0.114;
  const cl = v => v < 0 ? 0 : v >= w ? w - 1 : v;
  const cx = w / 2, cy = h / 2, rmax = Math.hypot(cx, cy);

  if (type === 'vhs') {               // chroma bleeds sideways, scanlines, a torn tracking band, muted tape colour
    const shift = Math.max(1, Math.round(w * (0.003 + amt * 0.008))), bandY = h * (0.72 + rand() * 0.22), bandH = h * (0.015 + amt * 0.035);
    for (let y = 0; y < h; y++) {
      const band = Math.abs(y - bandY) < bandH, jit = band ? Math.round((rand() - 0.5) * w * 0.05 * (0.5 + amt)) : rand() < 0.03 * amt ? Math.round((rand() - 0.5) * 4) : 0;
      for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4, row = y * w;
        let r = s[(row + cl(x + jit + shift)) * 4], g = s[(row + cl(x + jit)) * 4 + 1], b = s[(row + cl(x + jit - shift)) * 4 + 2];
        const l = r * 0.3 + g * 0.59 + b * 0.11; r = l + (r - l) * 0.75 + 8; g = l + (g - l) * 0.68; b = l + (b - l) * 0.85 + 6;
        const scan = y % 2 ? 0.86 : 1, sn = band ? 90 * rand() * amt : (rand() - 0.5) * 18 * amt;
        d[p] = r * scan + sn; d[p + 1] = g * scan + sn; d[p + 2] = b * scan + sn;
      }
    }
  } else if (type === 'digicam' || type === 'disposable') {   // on-camera flash, a hot centre falling off at the edges
    const disp = type === 'disposable', lx = rand() < 0.5 ? 0 : w, ly = rand() * h;
    for (let i = 0; i < w * h; i++) {
      const p = i * 4, x = i % w, y = i / w | 0, rr = Math.hypot(x - cx, y - cy) / rmax;
      const flash = 1 + amt * (disp ? 0.25 : 0.38) * (1 - rr * rr * 1.5);
      let r = s[p] * flash, g = s[p + 1] * flash, b = s[p + 2] * flash;
      if (disp) {                   // warm, faded, lifted blacks, an orange light leak from one side
        r = 22 + (r * 1.06) * 0.86; g = 16 + g * 0.86; b = 18 + (b * 0.86) * 0.84;
        const lk = Math.max(0, 1 - Math.hypot(x - lx, y - ly) / (w * 0.6)) ** 2 * amt;
        r += 210 * lk; g += 80 * lk; b += 10 * lk;
      } else {                      // a cool, slightly green CCD with crunchy contrast
        r = (r * 0.95 - 128) * 1.14 + 134; g = (g - 128) * 1.14 + 132; b = (b * 1.06 - 128) * 1.14 + 136;
      }
      const n = (rand() - 0.5) * (disp ? 34 : 16) * (0.4 + amt);
      d[p] = r + n; d[p + 1] = g + n; d[p + 2] = b + n * (disp ? 1 : 1.5);
    }
  } else if (type === 'glitch') {     // pixel-sorted bands, then slipped blocks and split channels
    d.set(s);
    const bands = 3 + Math.round(amt * 8);
    for (let b0 = 0; b0 < bands; b0++) {
      const y0 = rand() * h | 0, bh = Math.max(1, rand() * h * 0.08 * (0.4 + amt) | 0), thr = 80 + rand() * 70;
      for (let y = y0; y < Math.min(h, y0 + bh); y++) {
        let x = 0;
        while (x < w) {
          while (x < w && L((y * w + x) * 4) < thr) x++;
          const x0 = x; while (x < w && L((y * w + x) * 4) >= thr) x++;
          if (x - x0 > 2) {
            const run = []; for (let q = x0; q < x; q++) { const p = (y * w + q) * 4; run.push([s[p], s[p + 1], s[p + 2]]); }
            run.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
            run.forEach((c0, i) => { const p = (y * w + x0 + i) * 4; d[p] = c0[0]; d[p + 1] = c0[1]; d[p + 2] = c0[2]; });
          }
        }
      }
    }
    const t = new Uint8ClampedArray(d);
    for (let b0 = 0; b0 < 4 + Math.round(amt * 14); b0++) {
      const by = rand() * h | 0, bh = Math.max(2, rand() * h * 0.05 | 0), dx = Math.round((rand() - 0.5) * w * 0.16 * (0.3 + amt)), ch = rand() * 3 | 0, all = b0 % 3 === 0;
      for (let y = by; y < Math.min(h, by + bh); y++) for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4, q = (y * w + cl(x + dx)) * 4;
        if (all) { d[p] = t[q]; d[p + 1] = t[q + 1]; d[p + 2] = t[q + 2]; } else d[p + ch] = t[q + ch];
      }
    }
  } else if (type === 'anaglyph') {   // red/cyan 3D: the left eye in red, the right eye in cyan
    const off = Math.max(1, Math.round(w * (0.005 + amt * 0.014)));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4, pl = (y * w + cl(x - off)) * 4, pr = (y * w + cl(x + off)) * 4, lr = L(pr);
      d[p] = L(pl); d[p + 1] = s[pr + 1] * 0.55 + lr * 0.45; d[p + 2] = s[pr + 2] * 0.55 + lr * 0.45;
    }
  } else if (type === 'dither') {     // ordered (Bayer) dither into a small palette, kept crisp when scaled up
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], pal = DITHER[o.palette] || DITHER.mono, n = pal.length;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4, l = clamp((L(p) / 255 - 0.5) * (1 + amt) + 0.5), t = (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
      const c0 = pal[Math.round(clamp(l + t / (n - 1)) * (n - 1))]; d[p] = c0[0]; d[p + 1] = c0[1]; d[p + 2] = c0[2];
    }
  } else if (type === 'comic') {      // flat, punchy poster colours; dots and ink go on at full size below
    for (let i = 0; i < w * h; i++) {
      const p = i * 4, l = L(p), q = v => Math.round(clamp(v / 255) * 3) / 3 * 255;
      d[p] = q(l + (s[p] - l) * 1.6); d[p + 1] = q(l + (s[p + 1] - l) * 1.6); d[p + 2] = q(l + (s[p + 2] - l) * 1.6);
    }
  } else {                            // film: warm print colour and grain, framed as a strip below
    for (let i = 0; i < w * h; i++) {
      const p = i * 4, n = (rand() - 0.5) * 26 * (0.3 + amt);
      d[p] = s[p] * 1.03 + 6 + n; d[p + 1] = s[p + 1] + 3 + n; d[p + 2] = s[p + 2] * 0.92 + 10 + n;
    }
  }
  wx.putImageData(img, 0, 0);

  const out = canvas(W, H), x = out.getContext('2d'), u = Math.min(W, H) / 100;
  x.imageSmoothingEnabled = type !== 'dither'; x.imageSmoothingQuality = 'high';
  const now = new Date();
  x.drawImage(wc, 0, 0, W, H);
  if (type === 'comic') {
    // Ben-Day dots: a darker dot of each area's own colour, bigger in the shadows, none in pure light or dark
    const gs = Math.max(3, u * (1.5 - amt * 0.7));
    if (on(o, 'dots')) for (let yy = gs / 2, row = 0; yy < H; yy += gs, row++) for (let xx = (row % 2) * gs / 2 + gs / 2; xx < W; xx += gs) {
      const p = (Math.min(h - 1, yy / H * h | 0) * w + Math.min(w - 1, xx / W * w | 0)) * 4, l = L(p) / 255;
      if (l > 0.9 || l < 0.1) continue;
      const r0 = gs * 0.5 * clamp((0.92 - l) * 1.3); if (r0 < 0.5) continue;
      x.fillStyle = `rgb(${d[p] * 0.45 | 0},${d[p + 1] * 0.45 | 0},${d[p + 2] * 0.45 | 0})`; x.beginPath(); x.arc(xx, yy, r0, 0, 6.29); x.fill();
    }
    // ink outlines traced from the photo's edges
    const e = canvas(w, h), ex = e.getContext('2d'), ei = ex.createImageData(w, h), ed = ei.data, thr = 55 - amt * 25;
    for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) {
      const p = (yy * w + xx) * 4, gm = Math.hypot(L(p + 4) - L(p - 4), L(p + w * 4) - L(p - w * 4));
      if (gm > thr) ed[p + 3] = Math.min(255, (gm - thr) * 6);
    }
    ex.putImageData(ei, 0, 0); if (on(o, 'ink')) { x.drawImage(e, 0, 0, W, H); x.drawImage(e, u * 0.08, u * 0.08, W, H); }
    // a caption box and a sound-effect burst in the quietest bottom corner
    const cap = ((o.caption || '').trim() || 'MEANWHILE…').toUpperCase().slice(0, 40); x.font = `italic 800 ${u * 3.2}px ${SANS}`;
    const tw = x.measureText(cap).width; x.strokeStyle = '#111'; x.lineWidth = u * 0.4;
    if (on(o, 'caption')) {
      x.fillStyle = '#ffe14a'; x.fillRect(u * 3, u * 3, tw + u * 3, u * 5.4); x.strokeRect(u * 3, u * 3, tw + u * 3, u * 5.4);
      x.fillStyle = '#111'; x.textBaseline = 'middle'; x.fillText(cap, u * 4.5, u * 5.7);
    }
    if (!on(o, 'burst')) return out;
    const words = ['POW!', 'ZAP!', 'WHAM!', 'BOOM!', 'KAPOW!'], pickW = words[rand() * words.length | 0], word = o.word && o.word !== 'auto' ? o.word : pickW, R = u * 10;
    const left = A ? salAt(A, 0.15, 0.85) < salAt(A, 0.85, 0.85) : false, bx = left ? u * 17 : W - u * 17, by = H - u * 14;
    x.beginPath();
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, rr = k % 2 ? R * 0.62 : R * (0.95 + rand() * 0.2); x.lineTo(bx + Math.cos(a) * rr * 1.3, by + Math.sin(a) * rr); }
    x.closePath(); x.fillStyle = '#ff3b2f'; x.fill(); x.lineWidth = u * 0.5; x.stroke();
    x.font = `italic 900 ${u * 4.6}px ${SANS}`; x.textAlign = 'center'; x.fillStyle = '#ffe14a'; x.lineWidth = u * 0.7; x.lineJoin = 'round';
    x.strokeText(word, bx, by); x.fillText(word, bx, by); x.textAlign = 'left';
    return out;
  }
  if (!o.stamp) return out;
  if (type === 'vhs') {               // the camcorder's on-screen display
    x.font = `700 ${u * 3.4}px ${MONO}`; x.fillStyle = '#ffffff'; x.textBaseline = 'top';
    x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowOffsetX = x.shadowOffsetY = u * 0.3;
    const m = u * 5, mon = now.toLocaleString('en', { month: 'short' }).toUpperCase();
    x.fillText('PLAY ▶', m, m); x.textAlign = 'right'; x.fillText('SP', W - m, m);
    x.textBaseline = 'bottom'; x.fillText(`${mon} ${String(now.getDate()).padStart(2, '0')} ${now.getFullYear()}`, W - m, H - m - u * 4.4);
    x.fillText(now.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), W - m, H - m);
    x.textAlign = 'left';
  } else if (type === 'digicam' || type === 'disposable') {   // the orange date imprint
    const yy = String(now.getFullYear()).slice(2), mm = String(now.getMonth() + 1).padStart(2, '0'), dd = String(now.getDate()).padStart(2, '0');
    x.font = `700 ${u * 3.6}px ${MONO}`; x.fillStyle = '#ff9a2e'; x.textAlign = 'right'; x.textBaseline = 'bottom';
    x.shadowColor = '#ff5a00'; x.shadowBlur = u * 1.2;
    x.fillText(`'${yy}  ${mm}  ${dd}`, W - u * 6, H - u * 5);
  }
  return out;
}

// ---------------- 6. Cybercore ----------------
// Late-90s / Y2K retro-futurism in one go: an icy split-tone grade with blooming highlights and a colour
// split, a chrome title, four-point sparkles, thin interface chrome, orbit rings and equaliser bars.
const CYBER_TINT = {
  ice: { sh: [2, 14, 70], hi: [176, 216, 255], sat: 0.6, ui: '#e4f6ff', glow: '#7fd4ff' },
  uv: { sh: [26, 4, 72], hi: [214, 190, 255], sat: 0.55, ui: '#f1e6ff', glow: '#b48cff' },
  chrome: { sh: [16, 20, 30], hi: [236, 241, 247], sat: 0.15, ui: '#f2f6fa', glow: '#cfe3ff' },
  acid: { sh: [8, 38, 30], hi: [228, 255, 196], sat: 0.6, ui: '#eaffd0', glow: '#c8f53c' },
};
function sparkle(x, cx, cy, r, fill) {        // a four-point star with concave sides
  x.beginPath();
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 - Math.PI / 2, b = a + Math.PI / 4;
    x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    x.quadraticCurveTo(cx + Math.cos(b) * r * 0.12, cy + Math.sin(b) * r * 0.12, cx + Math.cos(a + Math.PI / 2) * r, cy + Math.sin(a + Math.PI / 2) * r);
  }
  x.closePath(); x.fillStyle = fill; x.fill();
}
function chromeFill(x, y0, y1) {
  const g = x.createLinearGradient(0, y0, 0, y1);
  [[0, '#ffffff'], [0.32, '#b4cbea'], [0.5, '#1b2c58'], [0.56, '#4d6d9e'], [0.8, '#eef6ff'], [1, '#8ba7cd']].forEach(([s, c]) => g.addColorStop(s, c));
  return g;
}
const CY_WORDS = ['DREAM', 'SIGNAL', 'NEON', 'ORBIT', 'PULSE', 'ECHO', 'VAPOR', 'SPRAY', 'SURGE', 'LIQUID', 'STATIC', 'HALO', 'NOVA', 'DRIFT'];
function raveFill(x, y0, y1) {                 // the rave-flyer chrome: hot top, white horizon, deep blue base
  const g = x.createLinearGradient(0, y0, 0, y1);
  [[0, '#fff2c4'], [0.25, '#ff5a2e'], [0.47, '#ffffff'], [0.53, '#1d2f9e'], [0.8, '#4d8cff'], [1, '#d6ecff']].forEach(([s, c]) => g.addColorStop(s, c));
  return g;
}
function shard(x, cx, cy, R, n, rand, fill) {  // a spiky chrome burst of long thin blades
  for (let i = 0; i < n; i++) {
    const a = rand() * 6.283, len = R * (0.35 + rand() * 0.65), wd = R * (0.03 + rand() * 0.05), px = -Math.sin(a) * wd, py = Math.cos(a) * wd;
    x.beginPath(); x.moveTo(cx + px, cy + py); x.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); x.lineTo(cx - px, cy - py); x.closePath();
    x.fillStyle = fill(cy + Math.sin(a) * len); x.fill(); x.strokeStyle = 'rgba(10,20,60,.55)'; x.lineWidth = Math.max(1, R * 0.006); x.stroke();
  }
}
function cyber({ src, srcW, srcH, W, H, rand, thumb, o, A, name }) {
  const look = o.look || 'interface', T = CYBER_TINT[o.tint] || CYBER_TINT.ice, sw = srcW || src.width, sh = srcH || src.height, glowAmt = o.glow / 100;
  const k = Math.min(1, (thumb ? 256 : WORK) / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
  const wc = canvas(w, h), wx = ctx2d(wc); wx.imageSmoothingQuality = 'high'; wx.drawImage(src, 0, 0, sw, sh, 0, 0, w, h);
  const img = wx.getImageData(0, 0, w, h), d = img.data, s = new Uint8ClampedArray(d);
  const split = on(o, 'aberr') ? Math.max(1, Math.round(w * (look === 'blur' ? 0.008 : 0.0025))) : 0, cl = v => v < 0 ? 0 : v >= w ? w - 1 : v;
  const hl = canvas(w, h), hx = hl.getContext('2d'), hi = hx.createImageData(w, h), hd = hi.data;
  const glowCol = look === 'rave' ? [255, 236, 214] : look === 'liquid' ? [200, 225, 255] : look === 'digicam' ? [225, 238, 255] : T.hi;
  const mix = (a0, b0, t) => a0 + (b0 - a0) * t;
  for (let y = 0; y < h; y++) for (let x0 = 0; x0 < w; x0++) {
    const p = (y * w + x0) * 4, pr = (y * w + cl(x0 + split)) * 4, pb = (y * w + cl(x0 - split)) * 4;
    const rgb = [s[pr], s[p + 1], s[pb + 2]], L = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114, l = clamp((L / 255 - 0.5) * 1.5 + 0.5), gr = on(o, 'grain') ? (Math.random() - 0.5) * 22 : 0;
    for (let c = 0; c < 3; c++) {
      let v;
      if (look === 'rave') v = 34 + (L + (rgb[c] - L) * 1.3) * 0.86, v = v * 0.86 + [246, 238, 222][c] * 0.14;
      else if (look === 'liquid') { const lo = [8, 26, 128], md = [36, 104, 236], hi2 = [236, 246, 255]; const tone = l < 0.5 ? mix(lo[c], md[c], l * 2) : mix(md[c], hi2[c], l * 2 - 1); v = tone * 0.7 + (L + (rgb[c] - L) * 1.2) * 0.3; }
      else if (look === 'blur') v = (l * 255 + (rgb[c] - L) * 1.4) * 0.86 + T.sh[c] * 0.14 + T.hi[c] * 0.1 * l;
      else if (look === 'digicam') v = (L + (rgb[c] - L) * 0.9) * 1.1 + 20 + [-10, 2, 18][c] * (0.4 + l);
      else { const tone = T.sh[c] + (T.hi[c] - T.sh[c]) * l, own = l * 255 + (rgb[c] - L) * T.sat; v = tone * 0.58 + own * 0.42; }
      d[p + c] = v + gr;
    }
    const bloom = clamp((l - (look === 'digicam' ? 0.65 : 0.75)) / 0.25);
    hd[p] = glowCol[0]; hd[p + 1] = glowCol[1]; hd[p + 2] = glowCol[2]; hd[p + 3] = bloom * 255;
  }
  wx.putImageData(img, 0, 0); hx.putImageData(hi, 0, 0);
  const out = canvas(W, H), x = out.getContext('2d'), u = Math.min(W, H) / 100;
  x.imageSmoothingQuality = 'high'; x.drawImage(wc, 0, 0, W, H);
  if (look === 'blur') {                          // a sideways motion smear over a sharp core
    x.save(); x.globalAlpha = 0.14; for (let i = 1; i <= 5; i++) { x.drawImage(wc, i * u * 0.7, 0, W, H); x.drawImage(wc, -i * u * 0.7, 0, W, H); } x.restore();
    const sb = A?.regions?.[0] || { x0: 0.3, y0: 0.25, x1: 0.7, y1: 0.8 }, core = canvas(W, H), cx2 = core.getContext('2d');
    cx2.drawImage(wc, 0, 0, W, H); cx2.globalCompositeOperation = 'destination-in';
    const cxm = (sb.x0 + sb.x1) / 2 * W, cym = (sb.y0 + sb.y1) / 2 * H, cr = Math.max((sb.x1 - sb.x0) * W, (sb.y1 - sb.y0) * H) * 0.7;
    const rg = cx2.createRadialGradient(cxm, cym, cr * 0.35, cxm, cym, cr); rg.addColorStop(0, '#000'); rg.addColorStop(1, 'rgba(0,0,0,0)'); cx2.fillStyle = rg; cx2.fillRect(0, 0, W, H);
    x.drawImage(core, 0, 0);
  }
  if (on(o, 'glow') && glowAmt > 0) {
    const sm = canvas(Math.max(4, w / 14), Math.max(4, h / 14)), smx = sm.getContext('2d'); smx.imageSmoothingQuality = 'high'; smx.drawImage(hl, 0, 0, sm.width, sm.height);
    x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = 0.2 + glowAmt * 0.5; x.drawImage(sm, 0, 0, W, H); x.globalAlpha = glowAmt * 0.3; x.drawImage(hl, 0, 0, W, H); x.restore();
  }
  if (look === 'digicam') {                       // on-camera flash: bright centre, falling off to the corners
    const g = x.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H / 2, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,40,.42)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  if (look === 'interface' || look === 'blur') ghost(x, !on(o, 'scan'), () => { x.fillStyle = 'rgba(0,10,40,.10)'; for (let y = 0; y < H; y += Math.max(3, u * 0.5)) x.fillRect(0, y, W, Math.max(1, u * 0.14)); });

  const ui = look === 'digicam' ? '#f4f8ff' : T.ui, lw = Math.max(1, u * 0.16), m = u * 4, now = new Date();
  const topQuiet = !A || salAt(A, 0.5, 0.14) <= salAt(A, 0.5, 0.86);
  const title = ((o.title || '').trim() || 'CYBER').toUpperCase().slice(0, 14);
  const ty = topQuiet ? H * 0.17 : H * 0.83, pick = a0 => a0[rand() * a0.length | 0];
  const subj = A?.regions?.[0] || { x0: 0.35, y0: 0.25, x1: 0.65, y1: 0.8 };
  const yy = String(now.getFullYear()).slice(2), mo = String(now.getMonth() + 1).padStart(2, '0'), dd = String(now.getDate()).padStart(2, '0');
  const code = (rand() * 0xffff | 0).toString(16).toUpperCase().padStart(4, '0');
  x.lineJoin = 'round';
  const fitFont = (txt, fs, maxW, style) => { x.font = `${style} ${fs}px ${SANS}`; const tw = x.measureText(txt).width; if (tw > maxW) { fs *= maxW / tw; x.font = `${style} ${fs}px ${SANS}`; } return fs; };
  const finePrint = (x0, y0, align) => {        // tiny event-flyer type: a presenter line, a dated headline, columns of small words
    x.fillStyle = look === 'rave' ? '#1d2f9e' : look === 'liquid' ? '#ffffff' : ui; x.textAlign = align; x.textBaseline = 'top';
    x.font = `600 ${u * 1.4}px ${MONO}`; x.fillText(`${pick(CY_WORDS)} ${pick(CY_WORDS)} PRESENTS`, x0, y0);
    x.font = `800 ${u * 3}px ${SANS}`; x.fillText(`${title} ${1 + (rand() * 3 | 0)} : ${mo}.${dd}.${yy}`, x0, y0 + u * 2);
    x.font = `500 ${u * 1.15}px ${MONO}`;
    for (let i = 0; i < 4; i++) x.fillText(Array.from({ length: 5 }, () => pick(CY_WORDS)).join(' · '), x0, y0 + u * (6 + i * 1.6));
    x.textAlign = 'left';
  };
  const eqBars = pixel => {
    const n = 48, bw = (W - m * 2) / n, base = H - m - u * 1.5;
    x.globalAlpha = 0.85;
    for (let i = 0; i < n; i++) {
      const hgt = u * (0.6 + Math.abs(Math.sin(i * 0.37 + rand() * 0.9)) * 3.4 * rand());
      for (let y2 = 0, j = 0; y2 < hgt; y2 += u * 0.55, j++) { x.fillStyle = pixel ? `hsl(${235 - j * 9},85%,${48 + j * 5}%)` : ui; x.fillRect(m + i * bw + bw * 0.15, base - y2, bw * 0.7, u * 0.35); }
    }
    x.globalAlpha = 1;
  };

  if (look === 'interface') {
    ghost(x, !on(o, 'orbit'), () => {
      x.strokeStyle = ui; x.lineWidth = lw * 1.4; x.shadowColor = T.glow; x.shadowBlur = u * 1.2;
      for (let k2 = 0; k2 < 2; k2++) { x.beginPath(); x.ellipse(W / 2 + (rand() - 0.5) * u * 6, ty, W * (0.38 + k2 * 0.06), H * (0.06 + k2 * 0.02), -0.12 + rand() * 0.08, 0, 6.29); x.stroke(); }
      x.shadowBlur = 0;
    });
    ghost(x, !on(o, 'title'), () => {
      const fs = fitFont(title, u * 18, W * 0.86, 'italic 900');
      x.save(); x.translate(W / 2, ty); x.transform(1, 0, -0.12, 1, 0, 0); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = T.glow; x.shadowBlur = u * 2.5; x.lineWidth = fs * 0.09; x.strokeStyle = '#0a1540'; x.strokeText(title, 0, 0); x.shadowBlur = 0;
      x.fillStyle = chromeFill(x, -fs * 0.45, fs * 0.45); x.fillText(title, 0, 0);
      x.lineWidth = Math.max(1, fs * 0.012); x.strokeStyle = 'rgba(255,255,255,.85)'; x.strokeText(title, 0, 0); x.restore();
    });
    ghost(x, !on(o, 'stars'), () => {
      sparkle(x, W / 2 + W * 0.36 * (rand() < 0.5 ? -1 : 1), ty - u * 7, u * 6, chromeFill(x, ty - u * 13, ty - u));
      for (let n = 0; n < 7; n++) for (let t = 0; t < 30; t++) {
        const fx = 0.06 + rand() * 0.88, fy = 0.06 + rand() * 0.88; if (A && salAt(A, fx, fy) > 0.5) continue;
        const r = u * (1 + rand() * 3); x.shadowColor = T.glow; x.shadowBlur = r; sparkle(x, fx * W, fy * H, r, '#ffffff'); x.shadowBlur = 0; break;
      }
    });
    ghost(x, !on(o, 'ui'), () => {
      x.strokeStyle = ui; x.fillStyle = ui; x.lineWidth = lw; x.font = `500 ${u * 1.3}px ${MONO}`; x.textBaseline = 'top';
      const L2 = u * 4; x.beginPath();
      for (const [cx, cy, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { x.moveTo(cx + sx * L2, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * L2); }
      x.stroke();
      x.fillText(`SYS.${code} // ONLINE`, m + u * 1.5, m + u * 1.2);
      x.textAlign = 'right'; x.fillText(`V${(1 + rand() * 8).toFixed(1)} · ©${now.getFullYear()}`, W - m - u * 1.5, m + u * 1.2); x.textAlign = 'left';
      const side = topQuiet ? H - m - u * 9 : m + u * 4;
      ['LINK', 'SYNC', 'DREAM'].forEach((t, i) => { const px = m + u * 1.5 + i * u * 9; x.beginPath(); x.roundRect(px, side, u * 8, u * 2.6, u * 1.3); x.stroke(); x.textAlign = 'center'; x.fillText(t, px + u * 4, side + u * 0.6); x.textAlign = 'left'; });
      let bx = W - m - u * 14; const by = side; while (bx < W - m - u * 1.5) { const bw = lw * (1 + (rand() * 3 | 0)); if (rand() < 0.6) x.fillRect(bx, by, bw, u * 2.6); bx += bw + lw * 1.5; }
      x.beginPath(); x.arc(W - m - u * 2, H / 2, u * 1.6, 0, 6.29); x.moveTo(W - m - u * 4.5, H / 2); x.lineTo(W - m + u * 0.5, H / 2); x.moveTo(W - m - u * 2, H / 2 - u * 2.5); x.lineTo(W - m - u * 2, H / 2 + u * 2.5); x.stroke();
    });
    ghost(x, !on(o, 'eq'), () => eqBars(false));
  }

  if (look === 'rave') {                          // Y2K rave flyer: fine print up top, a huge hot-chrome logo, shards, pixel bars
    const ly = topQuiet ? H * 0.3 : H * 0.66, left = (subj.x0 + subj.x1) / 2 > 0.5;
    ghost(x, !on(o, 'shards'), () => { shard(x, left ? W * 0.08 : W * 0.92, ly + u * 4, u * 26, 26, rand, y => raveFill(x, y - u * 20, y + u * 20)); shard(x, left ? W * 0.95 : W * 0.05, topQuiet ? H * 0.9 : H * 0.1, u * 18, 16, rand, y => chromeFill(x, y - u * 12, y + u * 12)); });
    ghost(x, !on(o, 'text'), () => finePrint(m, m, 'left'));
    ghost(x, !on(o, 'orbit'), () => { x.lineWidth = u * 1.4; x.strokeStyle = raveFill(x, ly - u * 8, ly + u * 8); x.beginPath(); x.ellipse(W * 0.5, ly, W * 0.44, u * 9, -0.08, 0, 6.29); x.stroke(); x.lineWidth = lw; x.strokeStyle = '#0a1540'; x.stroke(); });
    ghost(x, !on(o, 'title'), () => {
      const fs = fitFont(title, u * 22, W * 0.9, 'italic 900');
      x.save(); x.translate(W / 2, ly); x.transform(1, 0, -0.18, 1, 0, 0); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = fs * 0.14; x.strokeStyle = '#0a1540'; x.strokeText(title, 0, 0);
      x.fillStyle = raveFill(x, -fs * 0.45, fs * 0.45); x.fillText(title, 0, 0);
      x.lineWidth = Math.max(1, fs * 0.015); x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeText(title, 0, 0); x.restore();
    });
    ghost(x, !on(o, 'eq'), () => eqBars(true));
    ghost(x, !on(o, 'stars'), () => { for (let n = 0; n < 4; n++) { const r = u * (2 + rand() * 4); sparkle(x, (0.1 + rand() * 0.8) * W, (0.1 + rand() * 0.8) * H, r, chromeFill(x, 0, H)); } });
  }

  if (look === 'liquid') {                        // liquid chrome: deep blue, a yellow block, bubbly chrome lettering, a barcode sticker
    const ly = topQuiet ? H * 0.22 : H * 0.78, fsz = Math.min(u * 20, W * 0.9 / Math.max(3, title.length * 0.62));
    ghost(x, !on(o, 'band'), () => { x.fillStyle = '#f6d70e'; x.fillRect(m * 1.4, ly - fsz * 0.62, W - m * 2.8, fsz * 1.24); x.fillStyle = '#0b1a66'; x.font = `600 ${u * 1.2}px ${MONO}`; x.textBaseline = 'top'; x.fillText(`${pick(CY_WORDS)}  ·  ${pick(CY_WORDS)}  ·  ${mo}/${dd}`, m * 1.4 + u, ly + fsz * 0.62 + u * 0.6); });
    ghost(x, !on(o, 'burst'), () => {
      x.font = `900 ${fsz}px ${SANS}`; const half = x.measureText(title.toLowerCase()).width / 2;
      const bx = W / 2 + (rand() < 0.5 ? -1 : 1) * Math.min(half + fsz * 0.1, W / 2 - m * 2), by = ly - fsz * 0.45, R = u * 8; x.beginPath();
      for (let k2 = 0; k2 < 22; k2++) { const a0 = k2 / 22 * 6.283, rr = k2 % 2 ? R * 0.45 : R * (0.8 + rand() * 0.4); x.lineTo(bx + Math.cos(a0) * rr, by + Math.sin(a0) * rr); }
      x.closePath(); x.fillStyle = '#ffffff'; x.fill();
    });
    ghost(x, !on(o, 'title'), () => {
      const t = title.toLowerCase(); x.font = `900 ${fsz}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = fsz * 0.34; x.strokeStyle = '#0a1a5c'; x.strokeText(t, W / 2, ly + fsz * 0.03);
      x.lineWidth = fsz * 0.26; x.strokeStyle = chromeFill(x, ly - fsz * 0.6, ly + fsz * 0.6); x.strokeText(t, W / 2, ly);
      x.fillStyle = chromeFill(x, ly - fsz * 0.5, ly + fsz * 0.5); x.fillText(t, W / 2, ly);
      x.lineWidth = Math.max(1, fsz * 0.03); x.strokeStyle = 'rgba(255,255,255,.95)'; x.strokeText(t, W / 2 - fsz * 0.02, ly - fsz * 0.04); x.textAlign = 'left';
    });
    ghost(x, !on(o, 'text'), () => finePrint(W - m, topQuiet ? H - m - u * 13 : m, 'right'));
    ghost(x, !on(o, 'sticker'), () => {
      const sw2 = u * 24, sh2 = u * 9, sx = (subj.x0 + subj.x1) / 2 > 0.5 ? m : W - m - sw2, sy = topQuiet ? H - m - sh2 - u * 15 : H - m - sh2;
      x.save(); x.translate(sx + sw2 / 2, sy + sh2 / 2); x.rotate((rand() - 0.5) * 0.08); x.fillStyle = '#f6d70e'; x.fillRect(-sw2 / 2, -sh2 / 2, sw2, sh2);
      x.fillStyle = '#111'; let bx = -sw2 / 2 + u; while (bx < -u) { const bw = u * (0.15 + rand() * 0.4); if (rand() < 0.65) x.fillRect(bx, -sh2 / 2 + u, bw, sh2 - u * 3); bx += bw + u * 0.2; }
      x.font = `700 ${u * 1.6}px ${MONO}`; x.textBaseline = 'top'; x.fillText(`No.${code}`, u * 0.5, -sh2 / 2 + u); x.font = `500 ${u * 1.1}px ${MONO}`;
      x.fillText(`${pick(CY_WORDS)} ${yy}`, u * 0.5, -sh2 / 2 + u * 3.6); x.fillText('©' + now.getFullYear(), -sw2 / 2 + u, sh2 / 2 - u * 1.7); x.restore();
    });
    ghost(x, !on(o, 'stars'), () => { for (let n = 0; n < 5; n++) { const r = u * (1 + rand() * 2.5); sparkle(x, (0.08 + rand() * 0.84) * W, (0.08 + rand() * 0.84) * H, r, '#ffffff'); } });
  }

  if (look === 'blur') {                          // Y2K CD cover: a swoosh lozenge logo, a tracklist with pill tags
    const ly = topQuiet ? H * 0.3 : H * 0.62, lx = W * (0.36 + rand() * 0.1), rx = Math.min(W * 0.34, u * 34), ry = u * 9;
    ghost(x, !on(o, 'orbit'), () => {
      x.save(); x.translate(lx, ly); x.rotate(-0.14);
      const g = x.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, '#e8f6ff'); g.addColorStop(0.5, '#7cc4ff'); g.addColorStop(1, '#2b6fd8');
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 6.29); x.fill(); x.lineWidth = u * 0.5; x.strokeStyle = '#ffffff'; x.stroke();
      x.lineWidth = u * 1.1; x.beginPath(); x.ellipse(rx * 0.08, ry * 0.25, rx * 1.08, ry * 1.25, 0, 3.6, 6.0); x.stroke(); x.restore();
    });
    ghost(x, !on(o, 'title'), () => {
      const fs = fitFont(title, u * 12, rx * 1.6, 'italic 900');
      x.save(); x.translate(lx, ly); x.rotate(-0.14); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.lineWidth = fs * 0.12; x.strokeStyle = '#123a8c'; x.strokeText(title, 0, 0); x.fillStyle = '#ffffff'; x.fillText(title, 0, 0); x.restore();
    });
    ghost(x, !on(o, 'tracks'), () => {
      const x0 = W * 0.56, y0 = ly + ry + u * 3; x.font = `600 ${u * 1.5}px ${MONO}`; x.textBaseline = 'middle';
      for (let i = 0; i < 3; i++) {
        const yy2 = y0 + i * u * 3.4; x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(x0, yy2 - u * 1.2, u * 7, u * 2.4, u * 1.2); x.fill();
        x.fillStyle = '#123a8c'; x.textAlign = 'center'; x.fillText(`D1.0${i + 1}`, x0 + u * 3.5, yy2); x.textAlign = 'left';
        x.fillStyle = '#ffffff'; x.fillText(`${pick(CY_WORDS)}  ✕  ${pick(CY_WORDS)}`, x0 + u * 8.5, yy2);
      }
    });
    ghost(x, !on(o, 'text'), () => { x.fillStyle = ui; x.font = `600 ${u * 1.3}px ${MONO}`; x.textBaseline = 'top'; x.textAlign = 'right'; x.fillText(`● 20${yy}`, W - m, m); x.fillText(`${1 + (rand() * 4 | 0)}/4`, W - m, m + u * 2); x.textAlign = 'left'; });
  }

  if (look === 'digicam') {                       // early digital camera: the LCD screen overlay, a focus box on the subject, a chrome sticker
    ghost(x, !on(o, 'hud'), () => {
      x.fillStyle = ui; x.strokeStyle = ui; x.lineWidth = lw; x.font = `600 ${u * 2}px ${MONO}`; x.textBaseline = 'middle';
      x.strokeRect(m, m, u * 5, u * 2.4); x.fillRect(m + u * 5, m + u * 0.7, u * 0.5, u * 1); x.fillRect(m + u * 0.4, m + u * 0.4, u * (1.2 + rand() * 3), u * 1.6);
      x.textAlign = 'right'; x.fillText(`[ ${10 + (rand() * 80 | 0)} ]  3M`, W - m, m + u * 1.2);
      x.fillStyle = '#ff9a2e'; x.fillText(`20${yy}.${mo}.${dd}  ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, W - m, H - m - u);
      x.fillStyle = ui; x.textAlign = 'left'; x.fillText('ISO 400  ⚡AUTO', m, H - m - u);
    });
    ghost(x, !on(o, 'focus'), () => {
      const fx0 = subj.x0 * W, fy0 = subj.y0 * H, fx1 = subj.x1 * W, fy1 = Math.min(subj.y1, subj.y0 + (subj.y1 - subj.y0) * 0.5) * H, c0 = u * 3;
      x.strokeStyle = '#7dff8a'; x.lineWidth = lw * 1.6; x.beginPath();
      for (const [cx, cy, sx, sy] of [[fx0, fy0, 1, 1], [fx1, fy0, -1, 1], [fx0, fy1, 1, -1], [fx1, fy1, -1, -1]]) { x.moveTo(cx + sx * c0, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + sy * c0); }
      x.stroke();
    });
    ghost(x, !on(o, 'title'), () => {
      const fs = u * 3.2; x.font = `italic 900 ${fs}px ${SANS}`; const tw = x.measureText(title).width + u * 4, px = m, py = H - m - u * 8;
      x.fillStyle = chromeFill(x, py, py + fs * 1.6); x.beginPath(); x.roundRect(px, py, tw, fs * 1.6, fs * 0.8); x.fill(); x.strokeStyle = '#0a1540'; x.lineWidth = lw; x.stroke();
      x.fillStyle = '#0a1540'; x.textBaseline = 'middle'; x.fillText(title, px + u * 2, py + fs * 0.82);
    });
    ghost(x, !on(o, 'stars'), () => { for (let n = 0; n < 4; n++) { const r = u * (1 + rand() * 2); x.shadowColor = '#cfe3ff'; x.shadowBlur = r; sparkle(x, (0.1 + rand() * 0.8) * W, (0.1 + rand() * 0.8) * H, r, '#ffffff'); x.shadowBlur = 0; } });
  }
  return out;
}

// ---------------- 7. Dither and Frame ----------------
const COMIC_DUO = [[[22, 30, 110], [255, 92, 140]], [[140, 12, 30], [255, 210, 60]], [[12, 58, 70], [110, 232, 205]], [[44, 20, 92], [255, 168, 60]]];
const SPEECH = ['WAIT… WHAT?!', 'I KNEW IT!', 'HERE WE GO!', 'NOT AGAIN…', 'THIS IS IT.', 'LOOK!', 'SO IT BEGINS.'];
function comic({ photo, src, srcW, srcH, W, H, rand, thumb, o, A, detections }) {
  const pick = a => a[rand() * a.length | 0];
  // every random choice is made first, so switching an element off never rearranges the rest
  const look = !o.look || o.look === 'auto' ? pick(['pop', 'pop', 'vintage', 'noir', 'duotone']) : o.look;
  const duo = pick(COMIC_DUO), word = o.word && o.word !== 'auto' ? o.word : pick(['POW!', 'ZAP!', 'WHAM!', 'BOOM!', 'KAPOW!']);
  const line = (o.speech || '').trim() || pick(SPEECH);
  // placement: a little randomness per shuffle, steered by the photo below
  const jit = Array.from({ length: 64 }, () => rand()), bubbleShape = pick(['oval', 'round', 'cloud']), capTilt = (rand() - 0.5) * 0.06;
  const burstPts = 14 + (rand() * 8 | 0) * 2, burstRot = rand() * 6.28, burstScale = 0.85 + rand() * 0.4, capScale = 0.9 + rand() * 0.25;
  const amt = o.amount / 100, sw = srcW || src.width, sh = srcH || src.height, u = Math.min(W, H) / 100;
  const k = Math.min(1, (thumb ? 256 : 900) / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
  const wc = canvas(w, h), wx = ctx2d(wc); wx.imageSmoothingQuality = 'high'; wx.drawImage(src, 0, 0, sw, sh, 0, 0, w, h);
  const img = wx.getImageData(0, 0, w, h), d = img.data, s0 = new Uint8ClampedArray(d);
  const L = p => s0[p] * 0.299 + s0[p + 1] * 0.587 + s0[p + 2] * 0.114, q = v => Math.round(clamp(v / 255) * 3) / 3 * 255;
  const paper = look === 'vintage' ? [238, 224, 192] : [250, 248, 240];
  for (let i = 0; i < w * h; i++) {
    const p = i * 4, l = L(p), t = l / 255;
    let r, g, b;
    if (look === 'noir') { r = g = b = t > 0.48 ? 240 : t > 0.2 ? 150 : 14; }
    else if (look === 'duotone') { const c0 = t < 0.38 ? duo[0] : t < 0.7 ? duo[1] : paper; [r, g, b] = c0; }
    else {
      const sat = look === 'vintage' ? 1.25 : 1.6;
      r = q(l + (s0[p] - l) * sat); g = q(l + (s0[p + 1] - l) * sat); b = q(l + (s0[p + 2] - l) * sat);
      if (look === 'vintage') { r = r * 0.72 + paper[0] * 0.28 + 4; g = g * 0.72 + paper[1] * 0.28; b = b * 0.72 + paper[2] * 0.28 - 8; if (t < 0.2) { r = 46; g = 34; b = 34; } }
    }
    d[p] = r; d[p + 1] = g; d[p + 2] = b;
  }
  wx.putImageData(img, 0, 0);
  // the artwork at full size: flat colour, then dots (or hatching for noir), then ink
  const art = canvas(W, H), x = art.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(wc, 0, 0, W, H);
  const gs = Math.max(3, u * (1.5 - amt * 0.7));
  if (on(o, 'dots')) for (let yy = gs / 2, row = 0; yy < H; yy += gs, row++) for (let xx = (row % 2) * gs / 2 + gs / 2; xx < W; xx += gs) {
    const p = (Math.min(h - 1, yy / H * h | 0) * w + Math.min(w - 1, xx / W * w | 0)) * 4, l = L(p) / 255;
    if (l > 0.9 || l < 0.1) continue;
    const r0 = gs * 0.5 * clamp((0.92 - l) * 1.3); if (r0 < 0.5) continue;
    const dk = look === 'vintage' ? 0.55 : 0.45;
    x.fillStyle = `rgb(${d[p] * dk | 0},${d[p + 1] * dk | 0},${d[p + 2] * dk | 0})`;
    if (look === 'noir') { x.strokeStyle = x.fillStyle; x.lineWidth = r0 * 0.7; x.beginPath(); x.moveTo(xx - gs * 0.45, yy + gs * 0.45); x.lineTo(xx + gs * 0.45, yy - gs * 0.45); x.stroke(); }
    else { x.beginPath(); x.arc(xx, yy, r0, 0, 6.29); x.fill(); }
  }
  if (on(o, 'ink')) {
    const e = canvas(w, h), ex = e.getContext('2d'), ei = ex.createImageData(w, h), ed = ei.data, thr = 55 - amt * 25;
    for (let yy = 1; yy < h - 1; yy++) for (let xx = 1; xx < w - 1; xx++) {
      const p = (yy * w + xx) * 4, gm = Math.hypot(L(p + 4) - L(p - 4), L(p + w * 4) - L(p - w * 4));
      if (gm > thr) { ed[p] = ed[p + 1] = ed[p + 2] = look === 'vintage' ? 40 : 10; ed[p + 3] = Math.min(255, (gm - thr) * 6); }
    }
    ex.putImageData(ei, 0, 0); x.drawImage(e, 0, 0, W, H); x.drawImage(e, u * 0.08, u * 0.08, W, H);
  }
  // one picture, no panels: the caption, burst and bubble are placed by the photo itself,
  // in its quietest areas and clear of the subject and of each other (shuffle changes the pick)
  const out = canvas(W, H), c = out.getContext('2d'); c.drawImage(art, 0, 0);
  // the subject comes from Computer Vision (people first), so the bubble speaks for it and nothing covers it
  const objs = objectsFor(detections, A), subj = objs[0], head = photo && partsOf(subj, photo)?.head;
  const scx = head ? (head.x0 + head.x1) / 2 : (subj.x0 + subj.x1) / 2, topY = head ? head.y0 : subj.y0;
  const taken = objs.filter(b => (b.x1 - b.x0) * (b.y1 - b.y0) < 0.6 || b === subj).slice(0, 5).map(b => ({ x0: b.x0 * W, y0: b.y0 * H, x1: b.x1 * W, y1: b.y1 * H }));
  const hit = (r, q) => Math.max(0, Math.min(r.x1, q.x1) - Math.max(r.x0, q.x0)) * Math.max(0, Math.min(r.y1, q.y1) - Math.max(r.y0, q.y0));
  const busy = r => { let t = 0; for (let i = 0; i < 9; i++) t += A ? salAt(A, (r.x0 + (r.x1 - r.x0) * ((i % 3 + 0.5) / 3)) / W, (r.y0 + (r.y1 - r.y0) * ((i / 3 | 0) + 0.5) / 3) / H) : 0.3; return t / 9; };
  let ji = 0;
  const place = (bw, bh, spots) => {     // spots: [cx, cy] centres in 0..1; returns the least busy free box
    let best = null, bs = 1e9;
    for (const [fx, fy] of spots) {
      const x0 = clamp(fx * W - bw / 2, u, W - bw - u), y0 = clamp(fy * H - bh / 2, u, H - bh - u), r = { x0, y0, x1: x0 + bw, y1: y0 + bh };
      const over = taken.reduce((t, q) => t + hit(r, q), 0) / (bw * bh);
      const sc = busy(r) + over * 2 + jit[ji++ % 64] * 0.35;
      if (sc < bs) { bs = sc; best = r; }
    }
    taken.push(best); return best;
  };
  const edges = [[0.2, 0.08], [0.5, 0.08], [0.8, 0.08], [0.2, 0.92], [0.5, 0.92], [0.8, 0.92]];
  const field = []; for (let gy = 0.15; gy < 0.9; gy += 0.175) for (let gx = 0.15; gx < 0.9; gx += 0.175) field.push([gx, gy]);
  // the bubble sits beside or above the subject's head
  c.font = `800 ${u * 2.6}px ${SANS}`;
  const btw = Math.min(c.measureText(line).width, W * 0.42), brx = btw / 2 + u * 3.2, bry = u * 4.4;
  const hx = scx * W, hy = topY * H, headSpots = [-1, 1].flatMap(sd => [[(hx + sd * (brx + u * 6)) / W, (hy - bry - u * 4) / H], [(hx + sd * (brx + u * 9)) / W, (hy + u * 2) / H]]).concat([[hx / W, (hy - bry * 2 - u * 4) / H]]);
  const bub = place(brx * 2, bry * 2, headSpots);
  const cap = ((o.caption || '').trim() || 'MEANWHILE…').toUpperCase().slice(0, 40);
  c.font = `italic 800 ${u * 3 * capScale}px ${SANS}`;
  const ctw = c.measureText(cap).width + u * 3, cth = u * 5 * capScale, capBox = place(ctw, cth, edges);
  const R = u * 10 * burstScale, burstBox = place(R * 2.7, R * 2.1, field.concat(edges));
  if (on(o, 'bubble')) {
    const bx = (bub.x0 + bub.x1) / 2, by = (bub.y0 + bub.y1) / 2, tx = clamp(hx, bub.x0 - u * 6, bub.x1 + u * 6), ty = by < hy ? hy - u : hy;
    c.fillStyle = '#ffffff'; c.strokeStyle = '#111'; c.lineWidth = u * 0.4;
    if (bubbleShape === 'cloud') {           // thought bubble: lumpy cloud and a trail of little circles
      for (let i = 1; i <= 3; i++) { const t = i / 4, r0 = u * (0.6 + (3 - i) * 0.35); c.beginPath(); c.arc(bx + (tx - bx) * (0.55 + t * 0.45), by + (ty - by) * (0.55 + t * 0.45), r0, 0, 6.29); c.fill(); c.stroke(); }
      for (let k = 0; k < 10; k++) { const a0 = k / 10 * 6.283; c.beginPath(); c.ellipse(bx + Math.cos(a0) * brx * 0.78, by + Math.sin(a0) * bry * 0.7, brx * 0.34, bry * 0.42, 0, 0, 6.29); c.fill(); c.stroke(); }
      c.beginPath(); c.ellipse(bx, by, brx * 0.9, bry * 0.8, 0, 0, 6.29); c.fill();
    } else {
      c.beginPath(); c.moveTo(bx - brx * 0.18, by + bry * 0.6); c.lineTo(tx, ty); c.lineTo(bx + brx * 0.18, by + bry * 0.7); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); if (bubbleShape === 'round') c.roundRect(bx - brx, by - bry, brx * 2, bry * 2, bry * 0.9); else c.ellipse(bx, by, brx, bry, 0, 0, 6.29); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(bx - brx * 0.17, by + bry * 0.55); c.lineTo(bx + brx * 0.17, by + bry * 0.55); c.lineWidth = u * 0.6; c.strokeStyle = '#fff'; c.stroke();
    }
    c.font = `800 ${u * 2.6}px ${SANS}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(line, bx, by, brx * 1.7); c.textAlign = 'left';
  }
  if (on(o, 'caption')) {
    c.save(); c.translate(capBox.x0 + ctw / 2, capBox.y0 + cth / 2); c.rotate(capTilt);
    c.fillStyle = look === 'noir' ? '#f2f2f2' : '#ffe14a'; c.strokeStyle = '#111'; c.lineWidth = u * 0.4; c.fillRect(-ctw / 2, -cth / 2, ctw, cth); c.strokeRect(-ctw / 2, -cth / 2, ctw, cth);
    c.font = `italic 800 ${u * 3 * capScale}px ${SANS}`; c.fillStyle = '#111'; c.textBaseline = 'middle'; c.fillText(cap, -ctw / 2 + u * 1.5, 0); c.restore();
  }
  if (on(o, 'burst')) {
    const bx = (burstBox.x0 + burstBox.x1) / 2, by = (burstBox.y0 + burstBox.y1) / 2;
    c.beginPath();
    for (let k2 = 0; k2 < burstPts; k2++) { const a = burstRot + k2 / burstPts * 6.283, rr = k2 % 2 ? R * 0.62 : R * (0.95 + jit[k2 % 64] * 0.25); c.lineTo(bx + Math.cos(a) * rr * 1.3, by + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = look === 'noir' ? '#111' : look === 'duotone' ? `rgb(${duo[1]})` : '#ff3b2f'; c.fill(); c.strokeStyle = '#111'; c.lineWidth = u * 0.5; c.stroke();
    c.font = `italic 900 ${R * 0.46}px ${SANS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = look === 'noir' ? '#ffffff' : '#ffe14a'; c.lineWidth = R * 0.07; c.lineJoin = 'round';
    c.save(); c.translate(bx, by); c.rotate(capTilt * -2); c.strokeText(word, 0, 0); c.fillText(word, 0, 0); c.restore(); c.textAlign = 'left';
  }
  return out;
}
function dither(args) { return retro({ ...args, o: { ...args.o, type: 'dither' } }); }
// drawn over everything else: only the border is painted, the picture shows through the middle
export const FRAMES = [['none', 'No frame'], ['film', 'Film strip'], ['instant', 'Instant print'], ['gallery', 'Gallery mat'], ['black', 'Black border']];
export const renderFrame = (o, W, H) => frame({ W, H, rand: rng(7), o });
function frame({ W, H, rand, o }) {
  const out = canvas(W, H), x = out.getContext('2d'), u = Math.min(W, H) / 100;
  if (o.type === 'gallery' || o.type === 'black') {   // a plain mat with a fine keyline, or a solid black border
    const b = u * (o.type === 'gallery' ? 6 : 3.5);
    x.fillStyle = o.type === 'gallery' ? '#f6f4ef' : '#0b0b0c'; x.beginPath(); x.rect(0, 0, W, H); x.rect(b, b, W - b * 2, H - b * 2); x.fill('evenodd');
    if (o.type === 'gallery') { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = Math.max(1, u * 0.12); x.strokeRect(b - u * 0.9, b - u * 0.9, W - b * 2 + u * 1.8, H - b * 2 + u * 1.8); }
    return out;
  }
  if (o.type === 'instant') {
    const sd = u * 5, top = u * 5, bot = u * 19;
    x.fillStyle = '#f3f0e8'; x.beginPath(); x.rect(0, 0, W, H); x.rect(sd, top, W - sd * 2, H - top - bot); x.fill('evenodd');
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = Math.max(1, u * 0.2); x.strokeRect(sd, top, W - sd * 2, H - top - bot);
    const cap = (o.caption || '').trim();
    if (cap) { x.fillStyle = '#2a2a33'; x.font = `italic 500 ${u * 4.2}px ${SERIF}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(cap.slice(0, 40), W / 2, H - bot / 2); }
    return out;
  }
  const bw = u * 9;
  x.fillStyle = '#0e0c0a'; x.fillRect(0, 0, W, bw); x.fillRect(0, H - bw, W, bw); x.fillRect(0, 0, u * 1.6, H); x.fillRect(W - u * 1.6, 0, u * 1.6, H);
  x.fillStyle = '#d8d0bd';
  const hw = u * 2.4, hh = u * 3.4, gap = u * 5.6;
  for (let px = gap / 2; px < W - hw; px += gap) for (const py of [bw * 0.14, H - bw * 0.14 - hh]) { x.beginPath(); x.roundRect(px, py, hw, hh, u * 0.5); x.fill(); }
  if (o.edge) {
    x.fillStyle = '#e8892c'; x.font = `600 ${u * 1.8}px ${MONO}`; x.textBaseline = 'middle';
    const f0 = 1 + (rand() * 34 | 0);
    for (let px = u * 3, i = 0; px < W - u * 20; px += u * 34, i++) {
      x.fillText(i % 2 ? `${f0 + i}  ▸  ${f0 + i}A` : 'ISO 400 · SAFETY FILM', px, bw * 0.78);
      x.fillText(i % 2 ? 'ISO 400 · SAFETY FILM' : `${f0 + i}  ▸  ${f0 + i}A`, px, H - bw * 0.78);
    }
  }
  return out;
}

// ---------------- 8. Pop-culture: Vaporwave, Magazine, Movie poster, Retro desktop ----------------
function graded({ src, srcW, srcH, W, H, thumb }, fn) {   // the photo, recoloured pixel by pixel, at output size
  const sw = srcW || src.width, sh = srcH || src.height, k = Math.min(1, (thumb ? 256 : WORK) / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
  const c = canvas(w, h), cx = ctx2d(c); cx.imageSmoothingQuality = 'high'; cx.drawImage(src, 0, 0, sw, sh, 0, 0, w, h);
  const img = cx.getImageData(0, 0, w, h), d = img.data, px = [0, 0, 0];
  for (let i = 0, n = 0; i < d.length; i += 4, n++) {
    fn(d[i], d[i + 1], d[i + 2], (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255, (n % w) / w, (n / w | 0) / h, px);
    d[i] = px[0]; d[i + 1] = px[1]; d[i + 2] = px[2];
  }
  cx.putImageData(img, 0, 0);
  const out = canvas(W, H), x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H);
  return { out, x, u: Math.min(W, H) / 100 };
}
function spaced(x, t, cx, y, sp, stroke) {      // text with letter spacing, centred on cx
  const ws = [...t].map(ch => x.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let px = cx - tot / 2; const al = x.textAlign; x.textAlign = 'left';
  [...t].forEach((ch, i) => { if (stroke) x.strokeText(ch, px, y); x.fillText(ch, px, y); px += ws[i] + sp; });
  x.textAlign = al; return tot;
}
function areaLum(src, x0, y0, w, h) {           // mean brightness of a box of a canvas, 0..1
  const t = canvas(6, 6), tx = ctx2d(t); tx.drawImage(src, Math.max(0, x0), Math.max(0, y0), Math.max(1, w), Math.max(1, h), 0, 0, 6, 6);
  const d = tx.getImageData(0, 0, 6, 6).data; let s0 = 0; for (let i = 0; i < d.length; i += 4) s0 += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114; return s0 / 36 / 255;
}
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

// a quick read of the photo: black and white points, colour cast, brightness and its strongest hue
function readPhoto(src, sw, sh) {
  const n = 48, c = canvas(n, n), cx = ctx2d(c); cx.drawImage(src, 0, 0, sw, sh, 0, 0, n, n);
  const d = cx.getImageData(0, 0, n, n).data, hist = new Uint32Array(256), hues = new Float32Array(12), N = n * n; let sr = 0, sg = 0, sb = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
    hist[(r * 0.299 + g * 0.587 + b * 0.114) | 0]++; sr += r; sg += g; sb += b;
    if (s > 0.25 && mx > 50) hues[((((mx === r ? (g - b) / (mx - mn) : mx === g ? 2 + (b - r) / (mx - mn) : 4 + (r - g) / (mx - mn)) * 60) + 360) % 360) / 30 | 0] += s * mx / 255;
  }
  const pct = p => { for (let v = 0, a = 0; v < 256; v++) { a += hist[v]; if (a >= N * p) return v / 255; } return 1; }, m = (sr + sg + sb) / 3, hb = hues.indexOf(Math.max(...hues));
  return { lo: pct(0.01), hi: pct(0.99), mean: (sr * 0.299 + sg * 0.587 + sb * 0.114) / N / 255, cast: [m / (sr || 1), m / (sg || 1), m / (sb || 1)], hue: hues[hb] > N * 0.03 ? hb * 30 + 15 : -1 };
}
const curveS = (v, k) => v + k * (v * v * (3 - 2 * v) - v);
const hueCol = (R, s, l, fb) => R.hue < 0 ? fb : `hsl(${R.hue},${s}%,${l}%)`;
// the retouch every pop style starts from: levels, a partial white balance, exposure toward mid-grey,
// light on the subject and a touch less at the edges, vibrance and a tone curve; then the look's own grade
function develop(args, opt, fn) {
  const { src, srcW, srcH, A, detections } = args, R = readPhoto(src, srcW || src.width, srcH || src.height);
  const objs = A ? objectsFor(detections, A) : [], s = objs[0] || { cls: 'subject', x0: 0.3, y0: 0.25, x1: 0.7, y1: 0.8 };
  const scx = (s.x0 + s.x1) / 2, scy = (s.y0 + s.y1) / 2, rx = Math.max(0.16, (s.x1 - s.x0) * 0.6), ry = Math.max(0.16, (s.y1 - s.y0) * 0.6);
  const lo = Math.min(R.lo * 0.85, 0.14), hi = Math.max(R.hi + (1 - R.hi) * 0.15, 0.78), span = 1 / (hi - lo), wb = opt.wb ?? 0.5;
  const cast = R.cast.map(k => 1 + (clamp(k, 0.82, 1.22) - 1) * wb), ex = clamp(0.47 - R.mean, -0.1, 0.16) * (opt.expose ?? 1), vib = opt.vib ?? 0.3, rel = opt.relight ?? 0.12, ck = opt.curve ?? 0.25;
  const G = graded(args, (r, g, b, L0, fx, fy, px) => {
    const dx = (fx - scx) / rx, dy = (fy - scy) / ry, lift = (1 + ex + rel * (Math.exp(-(dx * dx + dy * dy) * 0.7) - 0.4)) * span;
    const q0 = clamp((r * cast[0] / 255 - lo) * lift), q1 = clamp((g * cast[1] / 255 - lo) * lift), q2 = clamp((b * cast[2] / 255 - lo) * lift);
    const l = q0 * 0.299 + q1 * 0.587 + q2 * 0.114, mx = Math.max(q0, q1, q2), k = 1 + vib * (1 - (mx > 0 ? (mx - Math.min(q0, q1, q2)) / mx : 0)), lc = curveS(l, ck), sc = l > 0.002 ? lc / l : 1;
    fn(clamp((l + (q0 - l) * k) * sc) * 255, clamp((l + (q1 - l) * k) * sc) * 255, clamp((l + (q2 - l) * k) * sc) * 255, lc, fx, fy, px);
  });
  return { ...G, R, subj: s, scx, scy, rx, ry, person: s.cls === 'person', night: R.mean < 0.28 };
}
function soften(G, amt) {     // background a little out of focus, subject kept sharp
  if (!(amt > 0)) return; const { out, x, scx, scy, rx, ry } = G, W = out.width, H = out.height;
  const sm = canvas(Math.max(4, W / 12 | 0), Math.max(4, H / 12 | 0)); ctx2d(sm).drawImage(out, 0, 0, sm.width, sm.height);
  const bl = canvas(W, H), bx = bl.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, W, H);
  bx.globalCompositeOperation = 'destination-out'; bx.translate(scx * W, scy * H); bx.scale(rx * W * 1.3, ry * H * 1.3);
  const gr = bx.createRadialGradient(0, 0, 0, 0, 0, 1.3); gr.addColorStop(0.45, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); bx.fillStyle = gr; bx.fillRect(-30, -30, 60, 60);
  x.globalAlpha = amt; x.drawImage(bl, 0, 0); x.globalAlpha = 1;
}
function bloom(G, amt) {      // highlights glow
  if (!(amt > 0)) return; const { out, x } = G, W = out.width, H = out.height, sm = canvas(Math.max(4, W / 16 | 0), Math.max(4, H / 16 | 0)), sx = ctx2d(sm);
  sx.drawImage(out, 0, 0, sm.width, sm.height); const cp = canvas(sm.width, sm.height); ctx2d(cp).drawImage(sm, 0, 0);
  sx.globalCompositeOperation = 'multiply'; sx.drawImage(cp, 0, 0); sx.drawImage(cp, 0, 0);
  x.save(); x.globalCompositeOperation = 'screen'; x.globalAlpha = amt; x.imageSmoothingQuality = 'high'; x.drawImage(sm, 0, 0, W, H); x.restore();
}
function grain(G, rand, amt) {
  if (!(amt > 0)) return; const { x, out } = G, t = canvas(128, 128), tx = ctx2d(t), im = tx.createImageData(128, 128);
  for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 128 + (rand() - 0.5) * 255; im.data[i + 3] = 255; }
  tx.putImageData(im, 0, 0); x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = amt; x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, out.width, out.height); x.restore();
}
const scaleFont = (x, fam, fs, t, sp, max) => {   // shrink a spaced line until it fits
  x.font = fam(fs); const est = [...t].reduce((a, ch) => a + x.measureText(ch).width + sp * fs, 0);
  if (est > max) { fs *= max / est; x.font = fam(fs); } return fs;
};

const VAPOR_RAMP = { classic: [[40, 8, 90], [255, 72, 170], [112, 236, 255]], outrun: [[14, 4, 40], [190, 24, 130], [255, 176, 84]], pastel: [[150, 140, 210], [255, 182, 214], [180, 250, 236]] };
function vapor(args) {
  const { W, H, rand, o, A } = args, look = VAPOR_RAMP[o.look] || o.look === 'vhs' ? o.look || 'classic' : 'classic', amt = o.amount / 100, ramp = VAPOR_RAMP[look];
  const G = develop(args, { relight: 0.08, vib: look === 'vhs' ? -0.3 : 0.15, curve: look === 'outrun' ? 0.55 : look === 'pastel' ? -0.25 : 0.2 }, (r, g, b, L, fx, fy, px) => {
    const c0 = [r, g, b];
    if (look === 'vhs') { const w = [26 + r * 0.84, 20 + g * 0.8, 34 + b * 0.74]; for (let c = 0; c < 3; c++) px[c] = w[c] * amt + c0[c] * (1 - amt); return; }
    const t = clamp((L - 0.5) * (look === 'pastel' ? 0.7 : 1.3) + 0.5), lo = t < 0.5 ? ramp[0] : ramp[1], hi = t < 0.5 ? ramp[1] : ramp[2], f = t < 0.5 ? t * 2 : t * 2 - 1;
    for (let c = 0; c < 3; c++) px[c] = (lo[c] + (hi[c] - lo[c]) * f) * amt + c0[c] * (1 - amt);
  });
  const { out, x, u } = G, outrun = look === 'outrun', pastel = look === 'pastel';
  if (pastel) bloom(G, 0.35);
  if (look === 'vhs') {        // colour bleed: the red channel slips sideways
    const rc = canvas(W, H), rx2 = rc.getContext('2d'); rx2.drawImage(out, 0, 0); rx2.globalCompositeOperation = 'multiply'; rx2.fillStyle = '#ff0000'; rx2.fillRect(0, 0, W, H);
    x.save(); x.globalCompositeOperation = 'lighten'; x.globalAlpha = 0.8; x.drawImage(rc, u * 0.7, 0); x.restore();
  }
  const T0 = ((o.title || '').trim() || { classic: 'AESTHETIC', outrun: 'NIGHTDRIVE', pastel: 'aesthetic', vhs: 'MEMORIES' }[look]).slice(0, 16), T = pastel ? T0.toLowerCase() : T0.toUpperCase();
  const horizon = H * (outrun ? 0.62 : 0.72), R = u * (outrun ? 24 : pastel ? 16 : 15), spots = [0.22, 0.5, 0.78];
  const sx = outrun ? W / 2 : spots.reduce((a, b) => (A ? salAt(A, b, 0.25) : 0) < (A ? salAt(A, a, 0.25) : 0) ? b : a) * W, sy = outrun ? horizon - R * 0.45 : H * 0.3;
  const glitchY = Array.from({ length: 5 }, () => [rand() * H, u * (0.6 + rand() * 2.5), (rand() - 0.5) * u * 8]);
  const yr = 1989 + (rand() * 11 | 0), mo = MONTHS[rand() * 12 | 0].slice(0, 3), day = 1 + (rand() * 28 | 0), hh = 1 + (rand() * 12 | 0), mm = rand() * 60 | 0, ampm = rand() < 0.5 ? 'AM' : 'PM';
  const trackY = H * (0.78 + rand() * 0.1), trk = [rand(), rand(), rand()].map(v => (v - 0.5) * u * 4), noise = Array.from({ length: 50 }, () => [rand(), rand(), rand()]);
  ghost(x, !on(o, 'sun') || look === 'vhs', () => {
    const t = canvas(R * 2 + 4 | 0, R * 2 + 4 | 0), tx = t.getContext('2d'), g = tx.createLinearGradient(0, 0, 0, R * 2);
    if (pastel) { g.addColorStop(0, '#fff6c2'); g.addColorStop(1, '#ffb0dc'); } else { g.addColorStop(0, '#ffe96b'); g.addColorStop(0.5, '#ff8a3d'); g.addColorStop(1, '#ff2e97'); }
    tx.fillStyle = g; tx.beginPath(); tx.arc(R + 2, R + 2, R, 0, 6.29); tx.fill();
    if (!pastel) { tx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) tx.fillRect(0, R * (1.05 + i * 0.16), R * 2 + 4, R * (0.03 + i * 0.022)); }
    x.save(); if (outrun) { x.beginPath(); x.rect(0, 0, W, horizon); x.clip(); }
    x.shadowColor = pastel ? '#ffd1ec' : '#ff4fa8'; x.shadowBlur = u * (outrun ? 8 : 4); x.globalAlpha = pastel ? 0.9 : 1; x.drawImage(t, sx - R - 2, sy - R - 2); x.restore();
  });
  ghost(x, !on(o, 'grid') || look === 'vhs', () => {
    x.save();
    if (outrun) { const fl = x.createLinearGradient(0, horizon, 0, H); fl.addColorStop(0, 'rgba(10,0,30,.25)'); fl.addColorStop(1, 'rgba(10,0,30,.78)'); x.fillStyle = fl; x.fillRect(0, horizon, W, H - horizon); }
    const col = outrun ? '#ff3cac' : pastel ? '#ffffff' : '#ff4fd8', vcol = outrun ? '#3cf0ff' : col;
    x.lineWidth = Math.max(1, u * (outrun ? 0.3 : 0.22)); x.shadowBlur = pastel ? 0 : u; x.strokeStyle = col; x.shadowColor = col;
    for (let i = 1; i <= 12; i++) { const f = (i / 12) ** 2, y = horizon + (H - horizon) * f; x.globalAlpha = (0.25 + f * 0.65) * (pastel ? 0.7 : 1); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    x.strokeStyle = vcol; x.shadowColor = vcol; x.globalAlpha = pastel ? 0.5 : 0.7;
    for (let i = -14; i <= 14; i++) { x.beginPath(); x.moveTo(W / 2 + i * W * 0.02, horizon); x.lineTo(W / 2 + i * W * 0.14, H); x.stroke(); }
    if (outrun) { x.globalAlpha = 1; x.strokeStyle = '#ff9ad5'; x.shadowColor = '#ff2e97'; x.lineWidth = Math.max(1, u * 0.4); x.beginPath(); x.moveTo(0, horizon); x.lineTo(W, horizon); x.stroke(); }
    x.restore();
  });
  ghost(x, !on(o, 'title'), () => {
    x.save(); x.textBaseline = 'middle';
    if (look === 'vhs') { x.font = `700 ${u * 4.2}px ${MONO}`; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = u * 0.6; x.fillText(T, u * 6, H - u * 9, W * 0.55); x.restore(); return; }
    const fam = fs => outrun ? `italic 900 ${fs}px ${SANS}` : pastel ? `400 ${fs}px ${SERIF}` : `800 ${fs}px ${SANS}`, spk = outrun ? 0.06 : 0.5;
    const fs = scaleFont(x, fam, u * (outrun ? 10 : 7), T, spk, W * 0.9), sp = fs * spk;
    if (outrun) {
      const ty = Math.min(H - fs, horizon + u * 10), g = x.createLinearGradient(0, ty - fs / 2, 0, ty + fs / 2);
      [[0, '#f4fbff'], [0.46, '#6fd3ff'], [0.5, '#2a0b45'], [0.56, '#ff6ec7'], [1, '#ffe3f4']].forEach(s => g.addColorStop(...s));
      x.fillStyle = g; x.strokeStyle = '#ff2e97'; x.lineWidth = fs * 0.05; x.shadowColor = '#ff2e97'; x.shadowBlur = u * 3; spaced(x, T, W / 2, ty, sp, true); x.shadowBlur = 0; spaced(x, T, W / 2, ty, sp);
    } else {
      const tw = [...T].reduce((a, ch) => a + x.measureText(ch).width + sp, -sp), ty = Math.min(H * 0.62, sy + R + u * 8), tx0 = clamp(sx, tw / 2 + u * 3, W - tw / 2 - u * 3);
      if (pastel) { x.shadowColor = '#ff4fa8'; x.shadowBlur = u * 1.5; x.fillStyle = '#ffffff'; x.strokeStyle = '#ff7cc0'; x.lineWidth = fs * 0.05; spaced(x, T, tx0, ty, sp, true); }
      else { x.fillStyle = '#ff2e97'; spaced(x, T, tx0 + u * 0.6, ty + u * 0.5, sp); x.fillStyle = '#35f0ff'; spaced(x, T, tx0 - u * 0.6, ty - u * 0.5, sp); x.fillStyle = '#ffffff'; spaced(x, T, tx0, ty, sp); }
    }
    x.restore();
  });
  ghost(x, !on(o, 'tracking') || look !== 'vhs', () => {
    const snap = canvas(W, H); snap.getContext('2d').drawImage(out, 0, 0); const bh = u * 1.4;
    trk.forEach((dx, i) => { const y = trackY + i * bh * 1.6; x.drawImage(snap, 0, y, W, bh, dx, y, W, bh); });
    x.save(); x.fillStyle = '#ffffff'; for (const [a, b, c] of noise) { x.globalAlpha = 0.3 + c * 0.5; x.fillRect(a * W, trackY + b * bh * 4.5, u * (0.5 + c * 5), Math.max(1, u * 0.22)); } x.restore();
  });
  ghost(x, !on(o, 'osd') || look !== 'vhs', () => {
    x.save(); x.font = `700 ${u * 3.6}px ${MONO}`; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = u * 0.5; x.textBaseline = 'top';
    x.fillText('PLAY ▶', u * 6, u * 6); x.textAlign = 'right'; x.fillText('SP', W - u * 6, u * 6); x.textBaseline = 'alphabetic';
    x.fillText(`${ampm} ${hh}:${String(mm).padStart(2, '0')}`, W - u * 6, H - u * 12); x.fillText(`${mo}. ${String(day).padStart(2, '0')} ${yr}`, W - u * 6, H - u * 6.5); x.restore();
  });
  ghost(x, !on(o, 'glitch'), () => {
    const snap = canvas(W, H); snap.getContext('2d').drawImage(out, 0, 0);
    for (const [gy, gh, dx] of glitchY) x.drawImage(snap, 0, gy, W, gh, dx, gy, W, gh);
  });
  ghost(x, !on(o, 'scan'), () => { x.fillStyle = 'rgba(20,0,40,.12)'; for (let y = 0; y < H; y += Math.max(3, u * 0.5)) x.fillRect(0, y, W, Math.max(1, u * 0.15)); });
  return out;
}

const COVER_KICK = ['EXCLUSIVE', 'INSIDE', 'THE ISSUE', 'NEW', 'SPECIAL', 'PLUS'];
const COVER_BIG = {
  people: ['BOLD MOVES', 'RAW TALENT', 'FUTURE NOW', 'STREET STYLE', 'NEW WAVE', 'THE COMEBACK', 'FACE TIME', 'IN FOCUS'],
  place: ['WILD PLACES', 'THE ROAD ISSUE', 'FAR & AWAY', 'SLOW TRAVEL', 'OPEN SKIES', 'LAND & LIGHT', 'OFF THE MAP', 'GOLDEN HOUR'],
  night: ['AFTER DARK', 'NIGHT SHIFT', 'CITY LIGHTS', 'LATE HOURS', 'NEON DREAMS', 'LIGHT & SHADOW'],
};
const COVER_SUB = {
  people: ['How it all came together', 'The stories behind the shots', 'Everything you need this season', 'A conversation on craft', '50 ideas to steal now'],
  place: ['The places worth the long drive', 'Where the light goes at dusk', 'A field guide to getting lost', '25 trips to take this year', 'Notes from the edge of the map'],
  night: ['What happens when the lights go out', 'The city, after midnight', 'Inside the after-hours scene', 'A guide to the long night'],
};
const COVER_DEV = {
  fashion: { relight: 0.16, vib: 0.15, curve: 0.3, soft: 0.55, grain: 0.05 },
  bold: { relight: 0.1, vib: 0.55, curve: 0.55 },
  minimal: { relight: 0.1, vib: -0.3, curve: 0.1, expose: 1.6, soft: 0.35, grain: 0.04 },
  noir: { relight: 0.3, vib: 0, curve: 0.7, expose: 0.6, soft: 0.3, grain: 0.18 },
  indie: { relight: 0.08, vib: -0.1, curve: 0.2, grain: 0.3 },
  news: { relight: 0.14, vib: 0.2, curve: 0.4, soft: 0.25 },
};
// masthead: weight, family, letter spacing, size
const COVER_TYPE = { fashion: ['400', SERIF, -0.02, 22], bold: ['900', SANS, 0, 22], minimal: ['300', SANS, 0.6, 10], noir: ['700', SERIF, 0.08, 18], indie: ['italic 400', SERIF, 0, 20], news: ['900', SANS, 0.02, 17] };
function cover(args) {
  const { W, H, rand, o } = args, look = COVER_DEV[o.look] ? o.look : 'fashion', pick = a => a[rand() * a.length | 0], D = COVER_DEV[look];
  const G = develop(args, D, (r, g, b, L, fx, fy, px) => {
    if (look === 'noir') { px[0] = px[1] = px[2] = r * 0.35 + g * 0.5 + b * 0.15; return; }
    const c0 = [r, g, b];
    for (let c = 0; c < 3; c++) { const v = c0[c]; px[c] = look === 'fashion' ? 6 + v * 0.95 + [7, 2, -5][c] * L : look === 'minimal' ? 20 + v * 0.9 : look === 'indie' ? 26 + v * 0.8 + [4, 9, -3][c] * (1 - L) : v; }
  });
  const { out, x, u, R } = G; soften(G, D.soft);
  const scene = G.night ? 'night' : G.person ? 'people' : 'place', bw = look === 'news' ? u * 2.6 : 0, m = u * 4.5 + bw, now = new Date(), leftCol = G.scx > 0.5;
  const accent = { fashion: hueCol(R, 70, 52, '#e0242b'), bold: '#ffd400', minimal: '#111111', noir: '#e0242b', indie: hueCol(R, 45, 62, '#d9a441'), news: hueCol(R, 85, 46, '#e0242b') }[look];
  const nm0 = ((o.title || '').trim() || 'MOTTLE').slice(0, 12), name = look === 'indie' ? nm0.toLowerCase() : nm0.toUpperCase();
  const bigs = COVER_BIG[scene].map(v => [rand(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const lines = [0, 1, 2].map(i => [pick(COVER_KICK), bigs[i + 1], pick(COVER_SUB[scene])]), badge = pick([['NEW', 'ISSUE'], ['100', 'IDEAS'], ['SPECIAL', 'EDITION'], ['ONLY', 'HERE']]);
  const issue = 1 + (rand() * 60 | 0), price = (6 + rand() * 6).toFixed(2), head = ((o.headline || '').trim() || bigs[0]).toUpperCase().slice(0, 24);
  grain(G, rand, D.grain);
  const topLight = areaLum(out, 0, 0, W, H * 0.2) > 0.55, ink = topLight ? '#111111' : '#ffffff', serif = look === 'fashion' || look === 'noir', [mw, mf, msp, msz] = COVER_TYPE[look];
  let mastH = u * 18 + bw;
  ghost(x, !on(o, 'border') || look !== 'news', () => { x.save(); x.strokeStyle = accent; x.lineWidth = bw * 2; x.strokeRect(0, 0, W, H); x.restore(); });
  ghost(x, !on(o, 'masthead'), () => {
    x.save(); const fs = scaleFont(x, f => `${mw} ${f}px ${mf}`, u * msz, name, msp, W - m * 2);
    x.textBaseline = 'alphabetic'; mastH = fs * 0.82 + m;
    x.fillStyle = look === 'bold' ? '#e0242b' : look === 'news' ? '#ffffff' : ink;
    if (look === 'bold') { x.strokeStyle = '#111'; x.lineWidth = fs * 0.04; }
    if (look === 'news' || look === 'noir') { x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = u * 1.5; }
    spaced(x, name, W / 2, m + fs * 0.78, fs * msp, look === 'bold'); x.restore();
  });
  ghost(x, !on(o, 'issue'), () => {
    x.font = `600 ${u * 1.5}px ${look === 'indie' ? MONO : SANS}`; x.fillStyle = look === 'news' ? '#ffffff' : ink; x.textBaseline = 'top'; x.textAlign = 'right';
    x.fillText(`ISSUE ${String(issue).padStart(2, '0')}  ·  ${MONTHS[now.getMonth()]} ${now.getFullYear()}  ·  $${price}`, W - m, mastH + u * 0.6); x.textAlign = 'left';
  });
  ghost(x, !on(o, 'lines'), () => {
    const x0 = leftCol ? m : W - m, colLight = areaLum(out, leftCol ? 0 : W * 0.65, H * 0.3, W * 0.35, H * 0.45) > 0.55, txt = colLight ? '#111' : '#fff';
    const bigF = { fashion: `italic 700 ${u * 4}px ${SERIF}`, bold: `900 ${u * 3.8}px ${SANS}`, minimal: `300 ${u * 3.6}px ${SANS}`, noir: `700 ${u * 3.8}px ${SERIF}`, indie: `400 ${u * 3.2}px ${MONO}`, news: `900 ${u * 3.6}px ${SANS}` }[look];
    x.save(); x.textAlign = leftCol ? 'left' : 'right'; x.textBaseline = 'top'; x.shadowColor = colLight ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.45)'; x.shadowBlur = u; let y = H * 0.34;
    for (const [k1, big, sub] of lines) {
      x.font = `800 ${u * 1.6}px ${look === 'indie' ? MONO : SANS}`; x.fillStyle = look === 'minimal' ? txt : accent; x.fillText(k1, x0, y);
      x.font = bigF; x.fillStyle = txt; x.fillText(big, x0, y + u * 2.2, W * 0.4);
      x.font = `${look === 'fashion' ? 'italic ' : ''}400 ${u * 1.6}px ${serif ? SERIF : look === 'indie' ? MONO : SANS}`; x.fillText(sub, x0, y + u * 6.6, W * 0.4); y += u * 11;
    }
    x.restore();
  });
  ghost(x, !on(o, 'headline'), () => {
    const lightB = areaLum(out, 0, H * 0.8, W, H * 0.2) > 0.55, fam = fs => `900 ${fs}px ${serif ? SERIF : look === 'indie' ? MONO : SANS}`;
    x.save(); x.font = fam(u * 8); let fs = u * 8; const tw = x.measureText(head).width; if (tw > W - m * 2) { fs *= (W - m * 2) / tw; x.font = fam(fs); }
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = look === 'minimal' ? (lightB ? '#111' : '#fff') : ['noir', 'indie', 'news'].includes(look) ? '#fff' : accent;
    if (look === 'bold') { x.strokeStyle = '#111'; x.lineWidth = fs * 0.06; x.strokeText(head, W / 2, H - m - u * 2); } else { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = u * 1.5; }
    x.fillText(head, W / 2, H - m - u * 2); x.restore();
  });
  ghost(x, !on(o, 'badge'), () => {
    const bx = leftCol ? W - m - u * 8 : m + u * 8, by = mastH + u * 12, r = u * 7;
    x.fillStyle = look === 'minimal' ? '#ffffff' : accent; x.beginPath(); x.arc(bx, by, r, 0, 6.29); x.fill();
    x.save(); x.translate(bx, by); x.rotate(-0.2); x.fillStyle = look === 'bold' || look === 'minimal' ? '#111' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `900 ${u * 2.8}px ${SANS}`; x.fillText(badge[0], 0, -u * 1.2, r * 1.6); x.font = `700 ${u * 1.5}px ${SANS}`; x.fillText(badge[1], 0, u * 1.8, r * 1.6); x.restore();
  });
  ghost(x, !on(o, 'barcode'), () => {
    const bw2 = u * 11, bh = u * 7, bx = leftCol ? W - m - bw2 : m, by = H - m - bh - u * 10;
    x.fillStyle = '#fff'; x.fillRect(bx, by, bw2, bh); x.fillStyle = '#111'; let px2 = bx + u * 0.8;
    while (px2 < bx + bw2 - u * 0.8) { const w2 = u * (0.12 + rand() * 0.35); if (rand() < 0.62) x.fillRect(px2, by + u * 0.6, w2, bh - u * 2.4); px2 += w2 + u * 0.15; }
    x.font = `500 ${u * 1.1}px ${MONO}`; x.textBaseline = 'bottom'; x.fillText(`0 ${(rand() * 1e5 | 0).toString().padStart(5, '0')} ${(rand() * 1e5 | 0).toString().padStart(5, '0')} ${issue}`, bx + u * 0.6, by + bh - u * 0.3, bw2 - u * 1.2);
  });
  return out;
}

const CAST = ['ARI LANE', 'NOAH VALE', 'MIRA OKAFOR', 'JUNE ADLER', 'THEO MARSH', 'LENA KIRA', 'SOL REYES', 'IDA NORTH'];
const TAGS = {
  people: ['Some summers never end', 'Nothing stays hidden forever', 'Every journey has a price', 'The last light is the brightest', 'You can never go back', 'It was only ever us'],
  place: ['The world is wider than you think', 'Some places remember you', 'Beyond the last road', 'Where the map ends, it begins', 'The land was here first'],
  night: ['The night has eyes', 'Nobody sleeps tonight', 'Not every light is safe', 'Some doors only open after dark'],
};
const POSTER_TITLE = { people: 'THE LONG SUMMER', place: 'THE FAR COUNTRY', night: 'AFTER MIDNIGHT' };
const POSTER_DEV = {
  blockbuster: { relight: 0.22, vib: 0.2, curve: 0.45, bloom: 0.22, vig: 0.7 },
  indie: { relight: 0.08, vib: -0.15, curve: 0.15, grain: 0.22, vig: 0.35 },
  horror: { relight: 0.25, vib: 0, curve: 0.6, expose: 0.3, grain: 0.25, vig: 0.85 },
  thriller: { relight: 0.25, vib: -0.4, curve: 0.65, expose: 0.3, grain: 0.1, vig: 0.75 },
  scifi: { relight: 0.18, vib: 0.1, curve: 0.5, bloom: 0.35, vig: 0.65 },
  romance: { relight: 0.15, vib: 0.05, curve: 0.1, bloom: 0.45, soft: 0.6, vig: 0.3 },
  arthouse: { relight: 0.06, vib: -0.25, curve: 0.2, grain: 0.35, vig: 0.25 },
};
// title: weight, family, letter spacing, size, case, glow
const POSTER_TYPE = {
  blockbuster: ['800', SANS, 0.12, 11, 'up', 'rgba(255,170,90,.6)'], indie: ['300', SERIF, 0.05, 7, 'low', ''], horror: ['700', SERIF, 0.02, 11, 'up', ''],
  thriller: ['300', SANS, 0.35, 7, 'up', ''], scifi: ['200', SANS, 0.5, 8, 'up', 'rgba(94,231,255,.8)'], romance: ['italic 400', SERIF, 0.01, 9, 'title', 'rgba(255,170,200,.8)'], arthouse: ['400', SERIF, 0.12, 4.5, 'up', ''],
};
function poster(args) {
  const { W, H, rand, o } = args, look = POSTER_DEV[o.look] ? o.look : 'blockbuster', pick = a => a[rand() * a.length | 0], D = POSTER_DEV[look];
  const SH = [12, 46, 58], HI = [255, 196, 140], NV = [8, 22, 44], CY = [196, 240, 255];
  const G = develop(args, D, (r, g, b, L, fx, fy, px) => {
    if (look === 'horror') { const v = clamp((L - 0.5) * 1.35 + 0.42) * 255; px[0] = v * 0.9 + r * 0.06; px[1] = v * 0.98 + g * 0.04; px[2] = v * 0.9 + b * 0.05; return; }
    const c0 = [r, g, b], l = L * 255, T = clamp((L - 0.5) * 1.2 + 0.5);
    for (let c = 0; c < 3; c++) {
      const v = c0[c];
      px[c] = look === 'indie' ? 26 + (l + (v - l) * 0.7) * 0.86 + [10, 4, -6][c]
        : look === 'thriller' ? l * 0.75 + v * 0.25 + [-6, 2, 18][c] * (1 - L)
        : look === 'scifi' ? (NV[c] + (CY[c] - NV[c]) * L) * 0.6 + v * 0.4
        : look === 'romance' ? 14 + v * 0.92 + [16, 3, 8][c] * L
        : look === 'arthouse' ? 22 + (l + (v - l) * 0.6) * 0.84 + [6, 4, 0][c]
        : (SH[c] + (HI[c] - SH[c]) * T) * 0.45 + (v - l + T * 255) * 0.55;
    }
  });
  const { out, x, u } = G; soften(G, D.soft); bloom(G, D.bloom);
  const scene = G.night ? 'night' : G.person ? 'people' : 'place', m = u * 5, now = new Date(), top = G.scy > 0.5;
  const tRaw = ((o.title || '').trim() || POSTER_TITLE[scene]).slice(0, 28), tag = (o.tagline || '').trim() || pick(TAGS[scene]);
  const cast = CAST.map(n => [rand(), n]).sort((p0, p1) => p0[0] - p1[0]).slice(0, 3).map(p0 => p0[1]), studio = pick(['NORTHLIGHT', 'PALE FIRE', 'SILVER HOUR', 'LOW TIDE']);
  const day = 1 + (rand() * 28 | 0), mon = MONTHS[(now.getMonth() + 1 + (rand() * 4 | 0)) % 12], soon = rand() < 0.35, crew = ['DIRECTED BY', 'WRITTEN BY', 'MUSIC BY', 'EDITED BY', 'PRODUCED BY', 'CASTING BY'].map(rl => `${rl} ${pick(CAST)}`).join('   ');
  ghost(x, !on(o, 'vignette'), () => { const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.6); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${D.vig})`); x.fillStyle = g; x.fillRect(0, 0, W, H); });
  grain(G, rand, D.grain);
  const [tw, tf, tsp, tsz, tcase, glow] = POSTER_TYPE[look], titleY = top ? H * 0.2 : H * 0.74, ink = look === 'horror' ? '#d7d2c8' : '#ffffff';
  const title = tcase === 'low' ? tRaw.toLowerCase() : tcase === 'title' ? tRaw.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()) : tRaw.toUpperCase();
  ghost(x, !on(o, 'frame') || look !== 'arthouse', () => { const f = u * 3; x.save(); x.fillStyle = '#f2eee6'; x.beginPath(); x.rect(0, 0, W, H); x.rect(f, f, W - f * 2, H - f * 2); x.fill('evenodd'); x.restore(); });
  ghost(x, !on(o, 'cast'), () => { x.font = `600 ${u * 1.7}px ${SANS}`; x.fillStyle = ink; x.textBaseline = 'top'; spaced(x, cast.join('    '), W / 2, m, u * 0.35); });
  ghost(x, !on(o, 'tagline'), () => {
    const it = look === 'indie' || look === 'romance' || look === 'arthouse';
    x.font = it ? `italic 400 ${u * 2.2}px ${SERIF}` : `500 ${u * 1.6}px ${SANS}`; x.fillStyle = ink; x.textBaseline = 'middle';
    spaced(x, it ? tag : tag.toUpperCase(), W / 2, top ? titleY - u * 9 : titleY - u * 10, it ? 0 : u * 0.5);
  });
  ghost(x, !on(o, 'flare') || look !== 'scifi', () => {
    const fy = titleY, g = x.createLinearGradient(0, 0, W, 0); [[0, 'rgba(60,200,255,0)'], [0.5, 'rgba(210,248,255,.9)'], [1, 'rgba(60,200,255,0)']].forEach(s => g.addColorStop(...s));
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, fy - u * 0.3, W, u * 0.6);
    const rg = x.createRadialGradient(W / 2, fy, 0, W / 2, fy, u * 7); rg.addColorStop(0, 'rgba(220,250,255,.8)'); rg.addColorStop(1, 'rgba(60,200,255,0)'); x.fillStyle = rg; x.fillRect(W / 2 - u * 7, fy - u * 7, u * 14, u * 14); x.restore();
  });
  ghost(x, !on(o, 'title'), () => {
    x.save(); const fs = scaleFont(x, f => `${tw} ${f}px ${tf}`, u * tsz, title, tsp, W - m * 2);
    x.textBaseline = 'middle'; x.fillStyle = look === 'horror' ? '#c1121f' : ink; if (glow) { x.shadowColor = glow; x.shadowBlur = u * 3; }
    spaced(x, title, W / 2, titleY, fs * tsp); x.restore();
  });
  ghost(x, !on(o, 'laurels'), () => {
    const ly = top ? titleY + u * 12 : titleY - u * 22, lx = W / 2;
    x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = Math.max(1, u * 0.2);
    for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { x.save(); x.translate(lx + sd * (u * 10.5 - Math.abs(3 - i) * u * 0.9), ly - (i - 3) * u * 1.7); x.rotate(sd * (0.9 - i * 0.18)); x.beginPath(); x.ellipse(0, 0, u * 0.75, u * 1.8, 0, 0, 6.29); x.fill(); x.restore(); }
    x.font = `700 ${u * 1.2}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('OFFICIAL SELECTION', lx, ly - u * 1.2); x.font = `500 ${u * 1}px ${SANS}`; x.fillText(`FILM FESTIVAL ${now.getFullYear()}`, lx, ly + u * 0.8); x.textAlign = 'left';
  });
  ghost(x, !on(o, 'credits'), () => {
    const y0 = H - m - u * 6.5;
    x.save(); x.translate(W / 2, y0); x.scale(0.72, 1); x.fillStyle = ink; x.globalAlpha = 0.85; x.textAlign = 'center'; x.textBaseline = 'top'; x.font = `500 ${u * 1.25}px ${SANS}`;
    x.fillText(`${studio} PICTURES PRESENTS  A ${studio} PRODUCTION  ${cast.join('  ')}`, 0, 0, (W - m * 2) / 0.72); x.fillText(crew, 0, u * 1.6, (W - m * 2) / 0.72); x.restore();
  });
  ghost(x, !on(o, 'date'), () => { x.font = `700 ${u * 2}px ${SANS}`; x.fillStyle = look === 'horror' ? '#c1121f' : ink; x.textBaseline = 'middle'; spaced(x, soon ? 'COMING SOON' : `${mon} ${day}`, W / 2, H - m - u * 9, u * 0.6); });
  return out;
}

const DESK_MSG = ['Do you want to keep this day?', 'This moment cannot be saved.', 'Memory almost full.', 'Are you sure you want to leave?', 'Feelings.exe has stopped responding.'];
function desktop({ W, H, rand, o, A }) {
  const out = canvas(W, H), x = out.getContext('2d'), u = Math.min(W, H) / 100, look = o.look || 'classic', pick = a => a[rand() * a.length | 0];
  const P = look === 'mono' ? { face: '#ffffff', bar: '#ffffff', text: '#000000', barText: '#000000', hi: '#ffffff', lo: '#000000' }
    : look === 'aqua' ? { face: '#e8eef6', bar: '#5a9ae8', text: '#111111', barText: '#ffffff', hi: '#ffffff', lo: '#7d8ea6' }
    : { face: '#c0c0c0', bar: '#000080', text: '#000000', barText: '#ffffff', hi: '#ffffff', lo: '#808080' };
  const B = Math.max(2, u * 0.9), tb = u * 4.6, title = (o.title || '').trim() || 'untitled.jpg', msg = (o.message || '').trim() || pick(DESK_MSG);
  const now = new Date(), clock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const bevel = (x0, y0, w, h, inset) => { x.lineWidth = Math.max(1, u * 0.2); x.strokeStyle = inset ? P.lo : P.hi; x.beginPath(); x.moveTo(x0, y0 + h); x.lineTo(x0, y0); x.lineTo(x0 + w, y0); x.stroke(); x.strokeStyle = inset ? P.hi : P.lo; x.beginPath(); x.moveTo(x0 + w, y0); x.lineTo(x0 + w, y0 + h); x.lineTo(x0, y0 + h); x.stroke(); };
  const titleBar = (x0, y0, w, h, label) => {
    if (look === 'mono') { x.fillStyle = '#fff'; x.fillRect(x0, y0, w, h); x.fillStyle = '#000'; for (let yy = y0 + h * 0.2; yy < y0 + h * 0.85; yy += h * 0.14) x.fillRect(x0 + u, yy, w - u * 2, Math.max(1, h * 0.05)); x.font = `700 ${h * 0.5}px ${SANS}`; const tw = x.measureText(label).width + u * 2; x.fillStyle = '#fff'; x.fillRect(x0 + w / 2 - tw / 2, y0, tw, h); x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, x0 + w / 2, y0 + h / 2); x.textAlign = 'left'; return; }
    const g = x.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, P.bar); g.addColorStop(1, look === 'aqua' ? '#9cc8ff' : '#1084d0'); x.fillStyle = g; x.fillRect(x0, y0, w, h);
    x.fillStyle = P.barText; x.font = `700 ${h * 0.5}px ${SANS}`; x.textBaseline = 'middle'; x.fillText(label, x0 + u * 1.2, y0 + h / 2, w * 0.6);
    for (let i = 0; i < 3; i++) {
      const bs = h * 0.72, bx = x0 + w - (3 - i) * (bs + u * 0.4) - u * 0.4, by = y0 + (h - bs) / 2;
      if (look === 'aqua') { x.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][2 - i]; x.beginPath(); x.arc(bx + bs / 2, by + bs / 2, bs * 0.4, 0, 6.29); x.fill(); continue; }
      x.fillStyle = P.face; x.fillRect(bx, by, bs, bs); bevel(bx, by, bs, bs); x.fillStyle = '#000'; x.font = `700 ${bs * 0.7}px ${SANS}`; x.textAlign = 'center'; x.fillText(['_', '□', '×'][i], bx + bs / 2, by + bs / 2); x.textAlign = 'left';
    }
  };
  const taskH = u * 5, quiet = (fx, fy) => (A ? salAt(A, fx, fy) : 0);
  const dSpots = [[0.3, 0.3], [0.7, 0.3], [0.3, 0.65], [0.7, 0.65], [0.5, 0.4]], ds = dSpots.reduce((a, b) => quiet(...b) + rand() * 0.15 < quiet(...a) ? b : a);
  ghost(x, !on(o, 'window'), () => {
    x.fillStyle = P.face; x.beginPath(); x.rect(0, 0, W, H); x.rect(B, tb + B, W - B * 2, H - tb - B * 2 - (on(o, 'taskbar') ? taskH : 0)); x.fill('evenodd');
    bevel(0.5, 0.5, W - 1, H - 1); titleBar(B, B, W - B * 2, tb - B, title);
    if (look === 'mono') { x.strokeStyle = '#000'; x.lineWidth = Math.max(1, u * 0.25); x.strokeRect(B, tb + B, W - B * 2, H - tb - B * 2 - (on(o, 'taskbar') ? taskH : 0)); }
  });
  ghost(x, !on(o, 'menu'), () => {
    const mh = u * 3.2; x.fillStyle = P.face; x.fillRect(B, tb + B, W - B * 2, mh); x.fillStyle = P.text; x.font = `400 ${mh * 0.6}px ${SANS}`; x.textBaseline = 'middle';
    let px = B + u * 1.2; for (const t of ['File', 'Edit', 'View', 'Image', 'Help']) { x.fillText(t, px, tb + B + mh / 2); px += x.measureText(t).width + u * 2.2; }
    x.fillStyle = P.lo; x.fillRect(B, tb + B + mh - 1, W - B * 2, 1);
  });
  ghost(x, !on(o, 'icons'), () => {
    const names = ['memories', 'summer_final', 'Trash'], ix = W - B - u * 9;
    names.forEach((nm, i) => {
      const iy = tb + u * 8 + i * u * 11; x.fillStyle = i === 2 ? '#d8d8d8' : '#f5c84c'; x.strokeStyle = '#000'; x.lineWidth = Math.max(1, u * 0.15);
      if (i === 2) { x.fillRect(ix + u * 2, iy, u * 4, u * 5); x.strokeRect(ix + u * 2, iy, u * 4, u * 5); } else { x.fillRect(ix + u * 1, iy + u, u * 6, u * 4); x.strokeRect(ix + u * 1, iy + u, u * 6, u * 4); x.fillRect(ix + u * 1, iy + u * 0.3, u * 2.5, u * 0.8); }
      x.font = `500 ${u * 1.3}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'top'; x.lineWidth = u * 0.35; x.strokeStyle = 'rgba(0,0,0,.7)'; x.strokeText(nm, ix + u * 4, iy + u * 5.6); x.fillStyle = '#fff'; x.fillText(nm, ix + u * 4, iy + u * 5.6); x.textAlign = 'left';
    });
  });
  let okX = W / 2, okY = H / 2;
  ghost(x, !on(o, 'dialog'), () => {
    x.font = `400 ${u * 1.7}px ${SANS}`; const dw = Math.max(u * 34, x.measureText(msg).width + u * 14), dh = u * 15, dx = clamp(ds[0] * W - dw / 2, u * 3, W - dw - u * 3), dy = clamp(ds[1] * H - dh / 2, tb + u * 6, H - dh - u * 8);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(dx + u * 0.8, dy + u * 0.8, dw, dh);
    x.fillStyle = P.face; x.fillRect(dx, dy, dw, dh); bevel(dx, dy, dw, dh); if (look === 'mono') { x.strokeStyle = '#000'; x.lineWidth = Math.max(1, u * 0.25); x.strokeRect(dx, dy, dw, dh); }
    titleBar(dx + u * 0.4, dy + u * 0.4, dw - u * 0.8, u * 3.4, look === 'mono' ? 'Alert' : 'System');
    x.fillStyle = look === 'mono' ? '#000' : '#f5c84c'; x.beginPath(); x.moveTo(dx + u * 4.5, dy + u * 5.5); x.lineTo(dx + u * 7.5, dy + u * 10.5); x.lineTo(dx + u * 1.5, dy + u * 10.5); x.closePath(); x.fill(); x.strokeStyle = '#000'; x.lineWidth = Math.max(1, u * 0.15); x.stroke();
    x.fillStyle = look === 'mono' ? '#fff' : '#000'; x.font = `900 ${u * 2.6}px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', dx + u * 4.5, dy + u * 9); x.textAlign = 'left';
    x.fillStyle = P.text; x.font = `400 ${u * 1.7}px ${SANS}`; x.fillText(msg, dx + u * 10, dy + u * 7.8);
    ['OK', 'Cancel'].forEach((t, i) => { const bw = u * 9, bh = u * 3, bx = dx + dw - (2 - i) * (bw + u * 1.2) - u * 0.2, by = dy + dh - bh - u * 1.4; x.fillStyle = P.face; x.fillRect(bx, by, bw, bh); bevel(bx, by, bw, bh); x.strokeStyle = '#000'; if (look !== 'classic') { x.lineWidth = Math.max(1, u * 0.2); x.strokeRect(bx, by, bw, bh); } x.fillStyle = P.text; x.textAlign = 'center'; x.fillText(t, bx + bw / 2, by + bh / 2); x.textAlign = 'left'; if (!i) { okX = bx + bw * 0.7; okY = by + bh * 0.8; } });
  });
  ghost(x, !on(o, 'taskbar'), () => {
    const y0 = H - B - taskH; x.fillStyle = P.face; x.fillRect(B, y0, W - B * 2, taskH); x.fillStyle = P.hi; x.fillRect(B, y0, W - B * 2, Math.max(1, u * 0.2));
    const sw2 = u * 10; bevel(B + u * 0.6, y0 + u * 0.7, sw2, taskH - u * 1.4); x.fillStyle = P.text; x.font = `700 ${u * 1.8}px ${SANS}`; x.textBaseline = 'middle'; x.fillText('▦ Menu', B + u * 1.4, y0 + taskH / 2);
    const tw = u * 22; bevel(B + u * 12, y0 + u * 0.7, tw, taskH - u * 1.4, true); x.font = `400 ${u * 1.6}px ${SANS}`; x.fillText(title, B + u * 13, y0 + taskH / 2, tw - u * 2);
    const cw = u * 9; bevel(W - B - cw - u * 0.6, y0 + u * 0.7, cw, taskH - u * 1.4, true); x.textAlign = 'center'; x.fillText(clock, W - B - cw / 2 - u * 0.6, y0 + taskH / 2); x.textAlign = 'left';
  });
  ghost(x, !on(o, 'cursor'), () => {
    const s0 = u * 0.32, cx = okX, cy = okY, pts = [[0, 0], [0, 16], [4, 12], [7, 18], [9, 17], [6, 11], [11, 11]];
    x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](cx + a * s0, cy + b * s0)); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#000'; x.lineWidth = Math.max(1, u * 0.18); x.stroke();
  });
  return out;
}

const GEN = { hyperbloom, micro: micrographics, blotch, vision, retro, cyber, dither, comic, vapor, cover, poster, desktop };
// photo: a canvas of the photo (≤ ~1024). src: the full-resolution source (Computer Vision draws from it).
// W, H: output size, same aspect as the photo.
export async function renderStyle(key, { photo, src, srcW, srcH, W, H, seed = 1, opts, name, thumb = false, analysis, detections }) {
  const A = analysis || analysePhoto(photo);
  const o = { ...styleDefaults(key), ...(opts || {}) };
  return GEN[key]({ photo, src: src || photo, srcW, srcH, W: Math.round(W), H: Math.round(H), rand: rng(seed), A, name, thumb, o, detections });
}
