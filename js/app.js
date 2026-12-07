import { BlendRenderer } from './renderer.js';
import { MODE_GROUPS, MODES, modeByKey } from './modes.js';
import { PRESETS, LIBRARY, loadLibrary, getPreset, getThumb, getPaperStock } from './textures.js';
import { stats, suggest } from './analyze.js';
import { initWelcome } from './welcome.js';
import { initShare } from './share.js';
import { initLayouts, LAYOUT_SOURCE_SIZE } from './layouts.js';
import { STYLES, styleDefaults, renderStyle, analysePhoto, visionLabelFields, partOptions, FRAMES, renderFrame } from './styles.js';
import { detectObjects, detectorReady } from './detect.js';
import { photoProfile, textureProfile, scoreTexture, recommend, describePhoto, notePicked } from './recommend.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const app = $('#app');

const SOURCES = [
  { name: 'Texturelabs', sub: 'Free photographic textures · see their licence', url: 'https://texturelabs.org/', c: '#e8c47c', t: 'TL' },
  { name: 'Library of Congress', sub: 'Free to Use & Reuse public-domain sets', url: 'https://www.loc.gov/free-to-use/', c: '#9ec5ff', t: 'LC' },
  { name: 'Bracken Design', sub: 'Search for their texture packs', url: 'https://duckduckgo.com/?q=Bracken+Design+textures', c: '#b6e3a8', t: 'BD' },
  { name: 'Smithsonian Open Access', sub: 'CC0 archive scans', url: 'https://www.si.edu/openaccess', c: '#f2a6a0', t: 'SI' },
];

// ---------------- state ----------------
const S = {
  base: null,          // { src, w, h, name }
  tex: null,           // { src, w, h, key, defScale, levels, stats, seamless }
  mode: 'overlay', opacity: 0.7, scaleMul: 1, rotation: 0, contrast: 0, brightness: 0,
  invert: false, flip: false, fill: 'pattern', offsetX: 0, offsetY: 0, neutral: true, compare: false,
  suggestion: null, format: 'jpeg', quality: 0.92,
  distress: null,
  look: 'off', view: null,
};

// ---------------- print simulation ----------------
const PAPERS = {
  white:     { label: 'Bright',    paper: [0.97, 0.97, 0.96], ink: [0.08, 0.08, 0.09] },
  ivory:     { label: 'Ivory',     paper: [0.96, 0.94, 0.89], ink: [0.10, 0.09, 0.09] },
  newsprint: { label: 'Newsprint', paper: [0.90, 0.89, 0.85], ink: [0.13, 0.13, 0.14] },
  kraft:     { label: 'Kraft',     paper: [0.80, 0.70, 0.56], ink: [0.17, 0.13, 0.10] },
};
const DISTRESS_OFF = { amount: 1, htOn: false, htStyle: 'dots', htSize: 0.006, htAngle: 45, gain: 0.15, rough: 0.25,
  paperAmt: 0, mottle: 0, wear: 0, wearScale: 0.4, grit: 0, edge: 0, misreg: 0, paper: 'ivory' };
const LOOKS = [
  { key: 'off',         label: 'Original',       d: {} },
  { key: 'archive',     label: 'Archival Print', d: { paperAmt: .7, mottle: .25, wear: .12, wearScale: .5, edge: .18, paper: 'ivory' } },
  { key: 'offset',      label: 'Offset Litho',   d: { htOn: true, htStyle: 'cmyk', htSize: .0065, htAngle: 15, gain: .12, rough: .15, paperAmt: .5, mottle: .15, misreg: .08, paper: 'white' } },
  { key: 'newsprint',   label: 'Newsprint',      d: { htOn: true, htStyle: 'dots', htSize: .009, htAngle: 45, gain: .3, rough: .45, paperAmt: .5, mottle: .3, wear: .12, grit: .3, paper: 'newsprint' } },
  { key: 'letterpress', label: 'Letterpress',    d: { paperAmt: .55, mottle: .55, wear: .3, wearScale: .65, grit: .2, paper: 'ivory' } },
  { key: 'screen',      label: 'Screen Print',   d: { htOn: true, htStyle: 'cmyk', htSize: .012, htAngle: 22, gain: .2, rough: .5, paperAmt: .6, mottle: .35, misreg: .35, paper: 'ivory' } },
  { key: 'engraving',   label: 'Line Engraving', d: { htOn: true, htStyle: 'lines', htSize: .0075, htAngle: 30, gain: .1, rough: .2, paperAmt: .7, paper: 'ivory' } },
  { key: 'weathered',   label: 'Weathered',      d: { paperAmt: .6, mottle: .3, wear: .55, wearScale: .45, edge: .45, grit: .35, paper: 'ivory' } },
];
S.distress = { ...DISTRESS_OFF };
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = matchMedia('(pointer: coarse)').matches;
function distressParams(d = S.distress) {
  const pp = PAPERS[d.paper] || PAPERS.ivory;
  return { ...d, paper: pp.paper, ink: pp.ink };
}

const view = $('#view');
const R = new BlendRenderer(view);
const thumbCanvas = document.createElement('canvas');
const TR = new BlendRenderer(thumbCanvas);
R.onRestore = () => requestRender();
TR.onRestore = () => { drawModeThumbs?.(); };

const params = (over = {}) => ({
  mode: modeByKey(S.mode).id, opacity: S.opacity, scale: (S.tex?.defScale || 1) * S.scaleMul, rotation: S.rotation,
  contrast: S.contrast, brightness: S.brightness, invert: S.invert, flip: S.flip, fill: S.fill,
  offsetX: S.offsetX, offsetY: S.offsetY, neutral: S.neutral, compare: S.compare, distress: distressParams(), view: S.view,
  style: S.styleComp ? { mode: modeByKey('normal').id, opacity: 1 } : null, ...over,
});

// ---------------- helpers ----------------
const scaledDimension = (dimension, ratio) => Math.max(1, Math.round(dimension * ratio));

function downscale(src, w, h, max) {
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = scaledDimension(w, k); c.height = scaledDimension(h, k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
// phones keep at most what they can export (exportScale's area cap): a 48 MP photo held at full size takes ~200 MB
const DECODE_AREA = isIOS ? 12e6 : isMobile ? 16.7e6 : 80e6;
async function shrinkBitmap(bmp) {
  const area = bmp.width * bmp.height; if (area <= DECODE_AREA) return bmp;
  const k = Math.sqrt(DECODE_AREA / area), out = await createImageBitmap(bmp, { resizeWidth: Math.round(bmp.width * k), resizeHeight: Math.round(bmp.height * k), resizeQuality: 'high' });
  bmp.close(); return out;
}
async function decode(file) {
  try { const bmp = await shrinkBitmap(await createImageBitmap(file, { imageOrientation: 'from-image' })); return { src: bmp, w: bmp.width, h: bmp.height }; }
  catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      return { src: img, w: img.naturalWidth, h: img.naturalHeight };
    } finally { URL.revokeObjectURL(url); }
  }
}
function texLevels(src, w, h) {
  const c = downscale(src, w, h, 128), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  const hist = new Uint32Array(256); let sum = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255; if (a < 0.05) continue;
    const l = Math.round(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]);
    hist[l]++; sum += l; n++;
  }
  const pct = p => { let acc = 0; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= n * p) return i / 255; } return 1; };
  return { levels: [pct(0.02), n ? sum / n / 255 : 0.5, pct(0.98)], stats: stats(d) };
}
function isSeamless(src, w, h) {
  const c = downscale(src, w, h, 256), W = c.width, H = c.height;
  const d = c.getContext('2d').getImageData(0, 0, W, H).data;
  const px = (x, y) => { const i = (y * W + x) * 4; return d[i] + d[i + 1] + d[i + 2]; };
  let edgeX = 0, inX = 0, edgeY = 0, inY = 0;
  for (let y = 0; y < H; y++) { edgeX += Math.abs(px(0, y) - px(W - 1, y)); inX += Math.abs(px(W >> 1, y) - px((W >> 1) + 1, y)); }
  for (let x = 0; x < W; x++) { edgeY += Math.abs(px(x, 0) - px(x, H - 1)); inY += Math.abs(px(x, H >> 1) - px(x, (H >> 1) + 1)); }
  return edgeX / H <= (inX / H) * 1.8 + 6 && edgeY / W <= (inY / W) * 1.8 + 6;
}

// ---------------- render ----------------
let raf = 0;
function requestRender() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }
function render() {
  if (!S.base) return;
  const wrap = $('#canvasWrap').getBoundingClientRect();
  if (!wrap.width || !wrap.height) return;
  const k = Math.min(wrap.width / S.base.w, wrap.height / S.base.h);
  const cssW = Math.max(1, Math.floor(S.base.w * k)), cssH = Math.max(1, Math.floor(S.base.h * k));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pw, ph;
  if (S.zoom) {
    const z = Math.max(1, Math.max(S.base.prev.width, S.base.prev.height) / (Math.max(cssW, cssH) * dpr));
    S.zoom.z = z;
    const hw = 0.5 / z;
    S.zoom.cx = Math.min(1 - hw, Math.max(hw, S.zoom.cx)); S.zoom.cy = Math.min(1 - hw, Math.max(hw, S.zoom.cy));
    S.view = [S.zoom.cx - hw, S.zoom.cy - hw, S.zoom.cx + hw, S.zoom.cy + hw];
    pw = Math.round(cssW * dpr); ph = Math.round(cssH * dpr);
  } else {
    S.view = null;
    const previewScale = Math.min(k * dpr, S.base.prev.width / S.base.w, S.base.prev.height / S.base.h);
    pw = scaledDimension(S.base.w, previewScale);
    ph = scaledDimension(S.base.h, previewScale);
  }
  view.style.width = cssW + 'px'; view.style.height = cssH + 'px';
  R.render(params(), pw, ph);
  syncFrameOverlay(cssW, cssH, dpr);
  renderLoupe();
}

// ---------------- print loupe ----------------
// Halftone dots, grit and paper fibre are often smaller than a screen pixel when the whole photo is fitted on screen,
// so the fitted preview can only show their average tone. The loupe renders a live crop at exactly the export's
// resolution (one exported pixel per screen pixel) so the print structure can be judged as it will be saved.
let LR = null;
const loupe = $('#loupe');
S.loupe = { x: 0.5, y: 0.5 };
const printOn = (d = S.distress) => d.amount > 0 && (d.htOn || d.paperAmt > 0 || d.mottle > 0 || d.wear > 0 || d.grit > 0 || d.edge > 0 || d.misreg > 0);
function loupeTexture() { return isMobile ? downscale(S.tex.src, S.tex.w, S.tex.h, 2048) : S.tex.up; }
function renderLoupe() {
  const show = !!S.base && !S.zoom && !S.compare && app.dataset.tab === 'distress' && toolsOpen() && printOn();
  loupe.classList.toggle('on', show);
  if (!show) return;
  if (!LR) {
    LR = new BlendRenderer($('#loupeCv'));
    if (stockImg) LR.setPaperStock(stockImg, stockMean);
    if (wearImg) LR.setWearSource(wearImg);
    LR.onRestore = requestRender;
  }
  if (LR.baseFor !== S.base.prev) { LR.setBase(S.base.prev, S.base.w, S.base.h); LR.baseFor = S.base.prev; }
  const sc = S.styleComp || null;
  if (LR.styleFor !== sc) { if (sc) LR.setStyle(sc); else LR.clearStyle(); LR.styleFor = sc; }
  if (LR.texFor !== S.tex) { if (S.tex) LR.setTexture(loupeTexture(), S.tex.w, S.tex.h, S.tex.levels); else LR.clearTexture(); LR.texFor = S.tex; }
  const dpr = Math.min(window.devicePixelRatio || 1, 2), L = Math.round(loupe.clientWidth * dpr);
  const { k } = exportScale();
  const fw = Math.min(1, L / (S.base.w * k)), fh = Math.min(1, L / (S.base.h * k));
  const x = Math.min(1 - fw / 2, Math.max(fw / 2, S.loupe.x)), y = Math.min(1 - fh / 2, Math.max(fh / 2, S.loupe.y));
  S.loupe.x = x; S.loupe.y = y; S.loupe.fw = fw; S.loupe.fh = fh;
  LR.render(params({ view: [x - fw / 2, y - fh / 2, x + fw / 2, y + fh / 2] }), L, L);
}
function bindLoupe() {
  let last = null;
  loupe.addEventListener('pointerdown', e => { last = { x: e.clientX, y: e.clientY }; loupe.setPointerCapture?.(e.pointerId); e.stopPropagation(); });
  loupe.addEventListener('pointermove', e => {
    if (!last) return;
    const css = loupe.clientWidth;
    S.loupe.x -= (e.clientX - last.x) / css * (S.loupe.fw || 0.1);
    S.loupe.y -= (e.clientY - last.y) / css * (S.loupe.fh || 0.1);
    last = { x: e.clientX, y: e.clientY }; requestRender();
  });
  ['pointerup', 'pointercancel'].forEach(ev => loupe.addEventListener(ev, () => last = null));
}
// Show the available source detail at one image pixel per rendered pixel.
function toggleZoom(clientX, clientY) {
  if (!S.base) return;
  if (S.zoom) { S.zoom = null; $('#zoomBadge').classList.remove('on'); requestRender(); return; }
  const r = view.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const maxUp = Math.min(exportScale().max, isMobile ? 4096 : 8192);
  if (maxUp <= Math.max(r.width, r.height) * dpr) { toast('Already showing every pixel of this photo'); return; }
  if (Math.max(S.base.prev.width, S.base.prev.height) < Math.round(maxUp)) {
    const hi = downscale(S.base.src, S.base.w, S.base.h, maxUp);
    R.setBase(hi, S.base.w, S.base.h);
    S.base.prev = hi;
  }
  S.zoom = { z: 1, cx: (clientX - r.left) / r.width, cy: (clientY - r.top) / r.height };
  $('#zoomBadge').textContent = '100%';
  $('#zoomBadge').classList.add('on');
  requestRender();
}

// ---------------- photo ----------------
let photoToken = 0;
async function loadPhoto(file, token = ++photoToken) {
  try {
    const { src, w, h } = await decode(file);
    if (token !== photoToken) { src.close?.(); return; }
    if (S.orig && S.orig.src !== S.base?.src) S.orig.src.close?.();
    S.orig = { src, w, h, name: (file.name || 'photo').replace(/\.[^.]+$/, '') }; resetEditState();
    setPhoto(src, w, h, S.orig.name);
  } catch { if (token === photoToken) toast('Couldn’t open this photo. Try a JPEG, PNG or WebP.'); }
}
async function loadDemo() {
  const d = LIBRARY?.demo; if (!d) return;
  const token = ++photoToken;
  const btn = $('#btnDemo'); btn.disabled = true;
  try { const blob = await (await fetch(d.file)).blob(); await loadPhoto(new File([blob], 'colorado-highsmith.webp', { type: blob.type }), token); }
  catch { if (token === photoToken) toast('Sample unavailable. Try again when online.'); }
  finally { btn.disabled = false; }
}
function setPhoto(src, w, h, name, editing = false) {
  S.zoom = null; $('#zoomBadge').classList.remove('on');
  const prev = downscale(src, w, h, Math.min(isMobile ? 2048 : 2560, R.maxSize));
  R.setBase(prev, w, h);
  const small = downscale(src, w, h, isMobile ? 768 : 1024);
  TR.setBase(small, w, h);
  if (S.base && S.base.src !== S.orig?.src) S.base.src.close?.();
  S.base = { src, w, h, prev, name };
  ++texSugToken; trLock = false; S.recs = null; $('#sugTexWrap').hidden = true; buildRail();
  $('#btnCompare').disabled = $('#btnExport').disabled = false;
  const s64 = downscale(src, w, h, 64);
  const d64 = s64.getContext('2d').getImageData(0, 0, s64.width, s64.height).data;
  S.base.stats = stats(d64);
  let warm = 0; for (let i = 0; i < d64.length; i += 4) warm += (d64[i] - d64[i + 2]) / 255;
  S.base.stats.warmth = warm / (d64.length / 4);
  S.base.thumbW = small.width; S.base.thumbH = small.height;
  if (!editing) switchTab('edit');
  app.dataset.state = S.tex ? 'ready' : 'photo';
  requestRender();
  refreshAnalysis(true);
  rebuildAllStyles();
  setTimeout(() => drawStyleThumbs(src, w, h), 700);
  setTimeout(suggestTextures, 250);
  setTimeout(drawLookThumbs, 400);
}

// ---------------- texture suggestions (for this photo) ----------------
// Measuring and scoring live in recommend.js; here each library texture is rendered over the photo once to find
// its best blend, then the engine picks a varied set. "More ideas" reshuffles without re-rendering.
const WHY = {
  grain: 'Fine silver-halide grain that suits almost any photo',
  dust: 'Scanned-film dust, best over darker tones',
  leak: 'Warm edge burn from a real light leak',
  'foxed-paper': 'Real aged paper, with fibre and foxing',
  stucco: 'Even mineral texture that adds tooth',
  'tabby-wall': 'Shell-lime wall with strong, organic breakup',
  stone: 'Coursed masonry with weight and relief',
  brick: 'Common-bond brick for graphic grit',
  'combed-crimson': 'Combed marbling with a rhythmic pattern',
  'wave-crimson': 'Wave marbling with flowing movement',
  'spanish-gold': 'Spanish marbling, soft and cloudy',
  'turkish-stone': 'Stone marbling, cellular and painterly',
  'gilt-vein': 'Veined marbling with fine linear detail',
};
let texSugToken = 0, trLock = false, sugShuffle = 0;
async function suggestTextures(reshuffle = false) {
  if (!S.base) return;
  const token = ++texSugToken;
  if (reshuffle === true) sugShuffle++; else { sugShuffle = 0; S.base.cands = null; }
  trLock = true;
  try { await rankTextures(token); } finally { if (token === texSugToken) trLock = false; }
}
function previewSize({ w, h }, longest) {
  const scale = longest / Math.max(w, h);
  return [scaledDimension(w, scale), scaledDimension(h, scale)];
}
const pixelsOf = (src, w, h, max) => { const c = downscale(src, w, h, max); return [c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height]; };
const texProfiles = new Map();
function texProfileFor(key, t) {
  if (!texProfiles.has(key)) texProfiles.set(key, textureProfile(...pixelsOf(t.src, t.w, t.h, 128), key));
  return texProfiles.get(key);
}
async function rankTextures(token) {
  const wrap = $('#sugTexWrap'), host = $('#sugTex');
  const base = S.base;
  if (!base.profile) base.profile = photoProfile(...pixelsOf(base.src, base.w, base.h, 192));
  const P = base.profile;
  if (!base.cands) {
    const [W, H] = previewSize(base, 96);
    const cands = [];
    for (const p of PRESETS) {
      await new Promise(r => setTimeout(r, 0));          // stay responsive
      if (token !== texSugToken) return;
      let t; try { t = await getThumb(p.key); } catch { continue; }
      if (token !== texSugToken) return;
      const { levels, stats: tst } = texCache(p.key, t);
      TR.setTexture(t.w === (t.src.naturalWidth || t.src.width) ? downscale(t.src, t.w, t.h, 384) : t.src, t.w, t.h, levels);
      const over = { fill: p.fill, scale: p.scale, offsetX: 0, offsetY: 0, rotation: 0, contrast: 0, brightness: 0, invert: false, flip: false, distress: null, view: null };
      TR.render(params({ ...over, compare: true }), W, H);
      const basePx = TR.readPixels(W, H), results = {};
      for (const m of MODES) { TR.render(params({ ...over, mode: m.id, opacity: 1, compare: false }), W, H); results[m.key] = compareCached(basePx, TR.readPixels(W, H)); }
      const best = suggest({ base: base.stats, tex: tst, results, neutral: S.neutral }).top[0];
      // card preview: the photo with this texture at its best blend
      const PW = 240, PH = 300, fraction = Math.min(1, (PW / PH) / (base.w / base.h));
      const height = Math.min(1, (base.w / base.h) / (PW / PH));
      const crop = [(1 - fraction) / 2, (1 - height) / 2, (1 + fraction) / 2, (1 + height) / 2];
      TR.render(params({ ...over, mode: modeByKey(best.key).id, opacity: best.opacity, compare: false, view: crop }), PW, PH);
      const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
      cv.getContext('2d').drawImage(thumbCanvas, 0, 0);
      const T = texProfileFor(p.key, t);
      const { score, reasons } = scoreTexture(P, T, best);
      cands.push({ key: p.key, p, group: p.group, T, best, cv, score, reasons });
    }
    if (S.tex) TR.setTexture(downscale(S.tex.src, S.tex.w, S.tex.h, 512), S.tex.w, S.tex.h, S.tex.levels); else TR.clearTexture();
    if (token !== texSugToken) return;
    base.cands = cands;
  }
  const picks = recommend(P, base.cands, { k: 5, shuffle: sugShuffle, previous: sugShuffle ? (S.recs || []).map(r => r.key) : [] });
  S.recs = picks;
  host.innerHTML = '';
  picks.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'sug-card'; b.dataset.key = s.key; b.style.animationDelay = `${i * 60}ms`;
    b.innerHTML = `<div class="sc-img"><span class="sc-badge"><span>${s.best.label}</span><em>${Math.round(s.best.opacity * 100)}%</em></span></div>
      <span class="sc-name">${s.p.label}</span><span class="sc-why">${whyFor(s)}</span>`;
    b.querySelector('.sc-img').prepend(s.cv);
    b.onclick = () => selectPreset(s.p);
    host.appendChild(b);
  });
  host.scrollLeft = 0;
  $('#sugDesc').textContent = describePhoto(P);
  wrap.hidden = false;
  buildRail();
  markActiveTexture();
}
const whyFor = s => s.reasons[0] || WHY[s.key] || '';

// ---------------- texture rail (phones) ----------------
function railThumb(key) {
  const src = document.querySelector(`#texGrid [data-key="${key}"] .tex-thumb, #myGrid [data-key="${key}"] .tex-thumb`);
  const img = src?.querySelector('img'), cv = src?.querySelector('canvas');
  if (img) return `<img src="${img.src}" alt="" draggable="false">`;
  if (cv) return `<img src="${cv.toDataURL('image/jpeg', 0.8)}" alt="" draggable="false">`;
  return '';
}
function buildRail() {
  const list = $('#railList'); if (!list) return;
  const recs = S.recs || [], recKeys = new Set(recs.map(r => r.key));
  const item = (key, label, onPick, rec) => {
    const b = document.createElement('button');
    b.className = 'rail-item' + (rec ? ' rec' : ''); b.dataset.key = key;
    b.innerHTML = `<span class="rt-thumb">${railThumb(key)}</span><span class="rt-label"></span>`;
    b.querySelector('.rt-label').textContent = label;
    b.onclick = () => { onPick(); if (rec) toast(`${label} · ${whyFor(rec)}`); };
    return b;
  };
  list.innerHTML = `<button class="rail-item rail-none" id="railNone"><span class="rt-thumb"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m6 18 12-12"/></svg></span><span class="rt-label">None</span></button>`;
  recs.forEach(r => list.appendChild(item(r.key, r.p.label, () => selectPreset(r.p), r)));
  if (recs.length) list.insertAdjacentHTML('beforeend', '<span class="rail-rule"></span>');
  PRESETS.filter(p => !recKeys.has(p.key)).forEach(p => list.appendChild(item(p.key, p.label, () => selectPreset(p))));
  const mine = [...document.querySelectorAll('#myGrid .tex:not(.tex-add)')];
  if (mine.length) list.insertAdjacentHTML('beforeend', '<span class="rail-rule"></span>');
  mine.forEach(t => list.appendChild(item(t.dataset.key, t.querySelector('.tex-label').textContent, () => t.click())));
  list.insertAdjacentHTML('beforeend', `<button class="rail-item rail-add" id="railMore" aria-label="Refresh texture suggestions">
    <span class="rt-thumb"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/></svg></span><span class="rt-label">Refresh</span></button>`);
  $('#railMore').onclick = () => suggestTextures(true);
  list.insertAdjacentHTML('beforeend', `<label class="rail-item rail-add" tabindex="0" for="fileTexture" role="button"><span class="rt-thumb">${PLUS}</span><span class="rt-label">Import</span></label>`);
  $('#railNone').onclick = clearTexture;
  list.scrollTop = 0;
  markActiveTexture();
}
const texStatCache = new Map();
function texCache(key, t) {
  if (!texStatCache.has(key)) texStatCache.set(key, texLevels(t.src, t.w, t.h));
  return texStatCache.get(key);
}
function markActiveTexture() {
  const k = S.tex?.key;
  $$('.tex[data-key], .sug-card, #railList button[data-key], #railNone').forEach(t => {
    const selected = t.id === 'railNone' ? !k : t.dataset.key === k;
    t.classList.toggle('on', selected);
    t.setAttribute('aria-pressed', String(selected));
  });
  $('#btnNoTexture').setAttribute('aria-pressed', String(!k));
}

// ---------------- texture ----------------
function setTexture(src, w, h, meta) {
  const max = Math.min(4096, R.maxSize);
  const up = Math.max(w, h) > max ? downscale(src, w, h, max) : src;
  const { levels, stats: st } = texLevels(src, w, h);
  R.setTexture(up, w, h, [levels[0], levels[1], levels[2]]);
  TR.setTexture(downscale(src, w, h, 512), w, h, [levels[0], levels[1], levels[2]]);
  S.tex = { src, w, h, up, levels, stats: st, ...meta };
  S.fill = meta.fill; S.scaleMul = 1; S.offsetX = S.offsetY = 0; S.rotation = 0;
  syncControls();
  if (S.base) app.dataset.state = 'ready';
  markActiveTexture();
  $('#seamBadge').hidden = !meta.seamless;
  requestRender();
  refreshAnalysis(true);
}
function clearTexture() {
  ++selectToken; S.suggestion = null; autoApplyNext = false;
  S.tex = null; R.clearTexture(); TR.clearTexture();
  markActiveTexture();
  $('#seamBadge').hidden = true;
  if (S.base) app.dataset.state = 'photo';
  renderSuggestion(null);
  requestRender(); drawModeThumbs();
}
let selectToken = 0;
async function selectPreset(p) {
  const tok = ++selectToken;
  notePicked(p.key);
  document.querySelector(`.tex[data-key="${p.key}"]`)?.classList.add('loading');
  let texture;
  try { texture = await getPreset(p.key); }
  catch { if (tok === selectToken) toast('Texture unavailable. Try again when online.'); return; }
  finally { document.querySelector(`.tex[data-key="${p.key}"]`)?.classList.remove('loading'); }
  const { src, w, h } = texture;
  if (tok !== selectToken) return;
  setTexture(src, w, h, { key: p.key, name: p.label, defScale: p.scale, fill: p.fill, seamless: p.fill === 'pattern' });
}

// ---------------- styles: graphic layers built from the photo (own tab, stackable) ----------------
// Each active style is a layer { key, seed, opacity, mode, canvas }. They stack in a fixed order and are
// flattened over the photo into one canvas, which the renderer mixes in under the texture.
S.styles = {};
S.styleComp = null;
const STACK = ['retro', 'comic', 'dither', 'cyber', 'vapor', 'cover', 'poster', 'vision', 'hyperbloom', 'blotch', 'micro', 'desktop'];   // whole-photo looks first, overlays on top
const WHOLE = ['cyber', 'retro', 'comic', 'dither', 'vapor', 'cover', 'poster'];   // each redraws the whole photo, so only one at a time            // bottom to top
const activeStyles = () => STACK.filter(k => S.styles[k]).map(k => S.styles[k]);
let styleEdit = null, stackHint = false;
const inactiveStyles = new Map();
const styleOpts = Object.fromEntries(STYLES.map(s => [s.key, styleDefaults(s.key)]));
const styleDef = key => STYLES.find(s => s.key === key);
const editLayer = () => S.styles[styleEdit] || null;
const styleSelection = () => activeStyles().map(l => styleDef(l.key).label).join(' + ');
const OFF_SVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m6 18 12-12"/></svg>';
const COMP = { screen: 'screen', multiply: 'multiply', overlay: 'overlay', softlight: 'soft-light', lighten: 'lighten', darken: 'darken' };

function buildStylesUI() {
  const cards = $('#styleCards'), rail = $('#styleRailList');
  [{ key: 'off', label: 'None' }, ...STYLES].forEach(s => {
    const b = document.createElement('button');
    b.className = 'look style-card'; b.dataset.key = s.key;
    b.innerHTML = `<div class="look-thumb">${s.key === 'off' ? `<span class="style-off">${OFF_SVG}</span>` : '<canvas width="1" height="1"></canvas>'}</div><span></span>`;
    b.querySelector('span:last-child').textContent = s.label;
    b.onclick = () => pickStyle(s.key);
    cards.appendChild(b);
    const r = document.createElement('button');
    r.className = 'rail-item' + (s.key === 'off' ? ' rail-none' : ''); r.dataset.key = s.key;
    r.innerHTML = `<span class="rt-thumb">${s.key === 'off' ? OFF_SVG : ''}</span><span class="rt-label"></span>`;
    r.querySelector('.rt-label').textContent = s.key === 'vision' ? 'Vision' : s.key === 'micro' ? 'Micro' : s.label;
    r.onclick = () => pickStyle(s.key);
    rail.appendChild(r);
  });
  $('#styleSettings').onclick = () => {
    if (!editLayer()) { toast('Pick a style first'); return; }
    app.classList.add('rail-settings'); $('#sheetTitle').textContent = 'Style Settings'; setSheet(true);
    $('#returnRail').focus({ preventScroll: true });
  };
  renderStyleControls(); markStyles();
}
const styleThumbURL = {};
function markStyles() {
  $$('.style-card, #styleRailList [data-key]').forEach(b => {
    const k = b.dataset.key, on = k === 'off' ? !activeStyles().length : !!S.styles[k];
    b.classList.toggle('on', on); b.classList.toggle('edit', k === styleEdit && on); b.setAttribute('aria-pressed', String(on));
  });
  if (app.dataset.tab === 'styles') $('#sheetSelection').textContent = styleSelection();
}
function rememberStyle(layer) {
  inactiveStyles.set(layer.key, { ...layer, canvas: null });
}

function clearStyles() {
  activeStyles().forEach(rememberStyle);
  S.styles = {}; styleEdit = null; S.styleComp = null; ++styleTok;
  R.clearStyle(); if (LR) { LR.clearStyle(); LR.styleFor = null; }
  markStyles(); renderStyleControls(); requestRender();
}
function pickStyle(key) {
  if (key === 'off') { if (activeStyles().length) clearStyles(); return; }
  if (!S.base) { toast('Add a photo first. Styles are built from it.'); return; }
  if (S.styles[key]) { styleEdit = key; markStyles(); renderStyleControls(); return; }   // Remove in the controls takes it off

  if (WHOLE.includes(key)) for (const k of WHOLE) if (k !== key && S.styles[k]) removeStyle(k);   // swap, don't bury one under another
  const def = styleDef(key);
  S.styles[key] = inactiveStyles.get(key) || {
    key, seed: (Math.random() * 1e9) | 0, opacity: def.opacity, mode: def.mode, canvas: null,
  };
  inactiveStyles.delete(key);
  styleEdit = key;
  markStyles(); renderStyleControls(); rebuildStyle(key, 0);
  if (!stackHint && activeStyles().length === 1) {
    stackHint = true;
    toast(`${def.label} added · tap another style to stack it`);
  } else toast(styleSelection());
}
function shuffleStyle() { const l = editLayer(); if (!l) return; l.seed++; rebuildStyle(l.key, 0); }
function removeStyle(key) {
  const layer = S.styles[key];
  if (!layer) return;
  rememberStyle(layer);
  delete S.styles[key];
  if (!activeStyles().length) { clearStyles(); return; }
  if (styleEdit === key) styleEdit = activeStyles().at(-1).key;
  markStyles(); renderStyleControls(); composeStyles();
}

// controls for the style being edited: intensity, then its own few settings
function renderStyleControls() {
  const host = $('#styleControls'); host.replaceChildren();
  const layer = editLayer();
  if (!layer) { host.innerHTML = '<p class="caption">Tap a style to add it. Tap it again to turn it off. Styles stack below your texture.</p>'; if (app.dataset.tab === 'styles') renderDock(); return; }
  const def = styleDef(layer.key), o = styleOpts[def.key];
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const actions = el('<div class="style-actions"><button class="btn ghost" type="button"></button><button class="btn ghost" type="button">Remove</button></div>');
  const [rerun, remove] = actions.querySelectorAll('button');
  rerun.textContent = def.key === 'vision' ? 'Recheck' : 'Shuffle';
  rerun.onclick = def.key === 'vision' ? recheckVision : shuffleStyle;
  if (def.key === 'vision') rerun.dataset.visionRecheck = '';
  remove.onclick = () => removeStyle(def.key);
  host.appendChild(actions);
  const n = activeStyles().length;
  host.appendChild(el(`<p class="caption style-blurb"></p>`)).textContent = (n > 1 ? `Editing ${def.label} · ${n} styles stacked. ` : '') + def.blurb;
  const range = (id, label, value, oninput, def0) => {
    const c = el(`<div class="control"><div class="control-head"><label for="st_${id}"></label><output id="st_${id}Val"></output></div><input type="range" id="st_${id}" min="0" max="100"></div>`);
    c.querySelector('label').textContent = label;
    const input = c.querySelector('input'), out = c.querySelector('output');
    input.value = value; input.dataset.def = def0 ?? value; out.textContent = value + '%'; setRangeFill(input);
    input.addEventListener('input', () => { out.textContent = input.value + '%'; setRangeFill(input); oninput(+input.value); });
    host.appendChild(c);
  };
  range('opacity', 'Intensity', Math.round(layer.opacity * 100), v => { layer.opacity = v / 100; composeSoon(); }, Math.round(def.opacity * 100));
  for (const ctl of def.controls) {
    if (ctl.looks && !ctl.looks.includes(o.look)) continue;
    if (ctl.type === 'range') {
      range(ctl.id, ctl.label, o[ctl.id], v => { o[ctl.id] = v; rebuildStyle(def.key, 160); }, ctl.def);
      $('#st_' + ctl.id).addEventListener('change', () => rebuildStyle(def.key, 0));
    }
    if (ctl.type === 'chips') {
      const c = el(`<div class="control"><div class="control-head"><label></label></div><div class="chips" role="radiogroup"></div></div>`);
      c.querySelector('label').textContent = ctl.label;
      const row = c.querySelector('.chips');
      ctl.options.forEach(([v, text]) => {
        const b = el(`<button type="button" role="radio"></button>`); b.textContent = text; b.dataset.v = v;
        const on = o[ctl.id] === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on));
        b.onclick = () => { if (o[ctl.id] === v) return; o[ctl.id] = v; if (ctl.sets?.[v]) Object.assign(o, ctl.sets[v]); renderStyleControls(); rebuildStyle(def.key, 0); };
        row.appendChild(b);
      });
      host.appendChild(c);
    }
    if (ctl.type === 'toggle') {
      const c = el(`<label class="row-toggle flat"><div><div class="row-title"></div></div><input type="checkbox" class="switch"></label>`);
      c.querySelector('.row-title').textContent = ctl.label;
      const input = c.querySelector('input'); input.checked = !!o[ctl.id];
      input.onchange = () => { o[ctl.id] = input.checked; rebuildStyle(def.key, 0); };
      host.appendChild(c);
    }
    if (ctl.type === 'labels') host.appendChild(el('<div class="vision-label-fields"></div>'));
    if (ctl.type === 'parts' && partOptions(ctl, o).length) {
      const c = el(`<div class="control"><div class="control-head"><label></label></div></div>`);
      c.querySelector('label').textContent = ctl.label;
      c.appendChild(partsChips(ctl, o.parts, v => { o.parts = v; renderStyleControls(); rebuildStyle(def.key, 0); }));
      host.appendChild(c);
    }
    if (ctl.type === 'text') {
      const c = el(`<div class="control"><div class="control-head"><label for="st_${ctl.id}"></label></div><input type="text" class="text-field" id="st_${ctl.id}" maxlength="160" autocomplete="off" spellcheck="false"></div>`);
      c.querySelector('label').textContent = ctl.label;
      const input = c.querySelector('input'); input.value = o[ctl.id]; input.placeholder = ctl.placeholder || '';
      input.addEventListener('input', () => { o[ctl.id] = input.value; rebuildStyle(def.key, 450); });
      host.appendChild(c);
    }
  }
  const reset = el('<button class="btn ghost wide" type="button">Reset Style</button>');
  reset.onclick = () => { styleOpts[def.key] = styleDefaults(def.key); layer.opacity = def.opacity; renderStyleControls(); rebuildStyle(def.key, 0); };
  host.appendChild(reset);
  if (def.key === 'vision') { syncVisionLabelFields(); syncVisionRecheck(); }
  if (app.dataset.tab === 'styles') renderDock();
}

let styleTok = 0, detectorToast = false, composeRaf = 0;
const styleTimers = {};
function rebuildStyle(key, delay = 150) { clearTimeout(styleTimers[key]); styleTimers[key] = setTimeout(() => buildStyle(key), delay); }
function syncVisionRecheck() {
  const busy = Boolean(S.base?.detectionTask);
  for (const button of $$('[data-vision-recheck], [data-action="recheck"]')) button.disabled = busy;
}

const liveDetections = base => base.detections && base.detections.filter(d => !base.hidden?.some(h => h.cls === d.cls && inter2(h, d) > 0.5));
const inter2 = (a, b) => { const i = Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)); return i / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)); };
function removeDetection(id) {
  const base = S.base; if (!base) return;
  const d = base.detections?.find(d => d.id === id); if (d) (base.hidden ||= []).push(d);
  syncVisionLabelFields(); rebuildStyle('vision', 0);
}
function visionBusy(on) {
  let b = $('#visionBusy');
  if (!b) { b = document.createElement('div'); b.id = 'visionBusy'; b.className = 'vision-busy'; b.innerHTML = '<i></i><span>Finding objects…</span>'; document.body.appendChild(b); }
  b.classList.toggle('on', on);
}
function syncVisionLabelFields() {
  const photo = S.base;
  const opts = styleOpts.vision;
  const fields = photo?.analysis && photo.detections
    ? visionLabelFields(photo.p1024, photo.analysis, liveDetections(photo), opts.look)
    : [];
  const signature = JSON.stringify(fields.map(({ id, label, auto, region }) => [id, label, auto, region?.id]));
  for (const host of $$('.vision-label-fields')) {
    if (host.dataset.fields !== signature) {
      host.dataset.fields = signature;
      const hint = document.createElement('p');
      hint.className = 'caption';
      hint.textContent = fields.length ? 'Leave a name blank to use Auto. × removes a wrong one. Recheck looks again more carefully.' : 'Checking for labels…';
      host.replaceChildren(hint);
      for (const field of fields) {
        const row = document.createElement('label');
        row.className = 'vision-label-field';
        const title = document.createElement('span');
        title.textContent = field.label;
        const input = document.createElement('input');
        input.type = 'text'; input.className = 'text-field'; input.maxLength = 40;
        input.dataset.labelKey = field.id;
        input.placeholder = field.auto;
        input.addEventListener('input', () => {
          const labels = styleOpts.vision.labels ||= {};
          if (input.value.trim()) labels[field.id] = input.value;
          else delete labels[field.id];
          syncVisionLabelFields();
          rebuildStyle('vision', 350);
        });
        input.addEventListener('change', () => rebuildStyle('vision', 0));
        row.append(title, input);
        if (field.region?.id != null) {
          const x = document.createElement('button'); x.type = 'button'; x.className = 'vision-remove'; x.textContent = '×';
          x.setAttribute('aria-label', 'Remove ' + field.auto);
          x.onclick = e => { e.preventDefault(); removeDetection(field.region.id); };
          row.append(x);
        }
        host.append(row);
      }
    }
    for (const input of host.querySelectorAll('[data-label-key]')) {
      if (input !== document.activeElement) input.value = opts.labels?.[input.dataset.labelKey] || '';
    }
  }
}

async function visionDetections(base, recheck = false) {
  if (base.detectionTask) return base.detectionTask;
  if (base.detections && !recheck) return base.detections;
  if (!detectorReady() && !detectorToast) { detectorToast = true; toast('Loading the on-device detector · one time, about 5 MB'); }
  visionBusy(true);
  // paint the spinner before the heavy work
  base.detectionTask = new Promise(r => setTimeout(r, 60)).then(() => detectObjects(recheck ? downscale(base.src, base.w, base.h, 1600) : base.p1024, recheck)).then(detections => {
    base.detections = detections;
    base.detectionFailed = false;
    return detections;
  }).catch(error => {
    console.warn(error);
    base.detectionFailed = true;
    if (S.base === base) toast(base.detections?.length ? 'Recheck failed. Keeping the previous labels.' : 'Detector unavailable · using a quick contrast check');
    return base.detections ||= [];
  }).finally(() => {
    base.detectionTask = null; visionBusy(false);
    if (S.base === base) { syncVisionRecheck(); syncVisionLabelFields(); }
  });
  syncVisionRecheck();
  return base.detectionTask;
}

async function recheckVision() {
  const base = S.base;
  if (!base || !S.styles.vision || base.detectionTask) return;
  base.p1024 ||= downscale(base.src, base.w, base.h, 1024);
  base.analysis ||= analysePhoto(base.p1024);
  const before = JSON.stringify((base.detections || []).map(d => d.cls));
  await visionDetections(base, true);
  if (base !== S.base || !S.styles.vision) return;
  rebuildStyle('vision', 0);
  const n = liveDetections(base).length;
  if (!base.detectionFailed) toast(JSON.stringify(base.detections.map(d => d.cls)) === before ? `Same ${n} object${n === 1 ? '' : 's'} found` : `Found ${n} object${n === 1 ? '' : 's'}`);
}
// render one style for a photo at a given longest side; null if the photo changed meanwhile
async function makeStyle(st, base, maxSide) {
  base.p1024 ||= downscale(base.src, base.w, base.h, 1024);
  base.analysis ||= analysePhoto(base.p1024);
  let detections = null;
  if (st.key === 'vision') { await visionDetections(base); detections = liveDetections(base); }
  else if (['comic', 'cover', 'poster'].includes(st.key)) {
    // the detector (5 MB, its own GPU context) only runs for these on a computer, and never holds the style up
    if (base.detections) detections = liveDetections(base);
    else if (!isMobile && !base.detectionTask && !base.detectionFailed) visionDetections(base).then(() => { if (S.base === base && S.styles[st.key]) rebuildStyle(st.key, 0); });
  }
  if (base !== S.base) return null;
  const L = Math.min(Math.max(base.w, base.h), maxSide), k = L / Math.max(base.w, base.h);
  return renderStyle(st.key, { photo: base.p1024, src: base.src, srcW: base.w, srcH: base.h, W: scaledDimension(base.w, k), H: scaledDimension(base.h, k),
    seed: st.seed, opts: styleOpts[st.key], analysis: base.analysis, detections, name: base.name });
}
// flatten the layers over the photo, bottom to top, each with its own blend and intensity
function flattenStyles(layers, src, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, W, H);
  for (const l of layers) { x.globalAlpha = l.opacity; x.globalCompositeOperation = COMP[l.mode] || 'source-over'; x.drawImage(l.canvas, 0, 0, W, H); }
  return c;
}
function composeStyles() {
  const layers = activeStyles().filter(l => l.canvas);
  if (!layers.length || !S.base) { S.styleComp = null; R.clearStyle(); requestRender(); return; }
  S.styleComp = flattenStyles(layers, S.base.src, layers[0].canvas.width, layers[0].canvas.height);
  R.setStyle(S.styleComp); requestRender();
}
function composeSoon() { cancelAnimationFrame(composeRaf); composeRaf = requestAnimationFrame(composeStyles); }
async function buildStyle(key) {
  const st = S.styles[key], base = S.base; if (!st || !base) return;
  const tok = st.tok = (st.tok || 0) + 1, gen = styleTok;
  const tiles = $$(`.style-card[data-key="${key}"], #styleRailList [data-key="${key}"]`);
  tiles.forEach(t => t.classList.add('loading'));
  await new Promise(r => setTimeout(r, 30));            // let the loading state paint
  try {
    const c = await makeStyle(st, base, isMobile ? 2048 : 3600);
    if (!c || tok !== st.tok || gen !== styleTok || S.styles[key] !== st || S.base !== base) return;
    st.canvas = c; composeStyles();
  } catch (e) { console.warn(e); toast('Couldn’t build this style. Try again.'); }
  finally { tiles.forEach(t => t.classList.remove('loading')); }
}
function rebuildAllStyles() {
  S.styleComp = null; R.clearStyle();
  activeStyles().forEach(l => { l.canvas = null; rebuildStyle(l.key, 0); });
}
function centreSquare(src, w, h, size) {
  const s = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  x.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size); return c;
}
let styleThumbTok = 0;
async function drawStyleThumbs(src, w, h) {
  const tok = ++styleThumbTok;
  const sq = centreSquare(src, w, h, 256), A = analysePhoto(sq);
  const comp = { screen: 'screen', multiply: 'multiply' };
  for (const p of STYLES) {
    await new Promise(r => (window.requestIdleCallback || setTimeout)(() => r()));
    if (tok !== styleThumbTok) return;
    const ov = await renderStyle(p.key, { photo: sq, W: 256, H: 256, seed: 11, thumb: true, analysis: A });
    const c = $(`.style-card[data-key="${p.key}"] canvas`); if (!c) continue;
    c.width = c.height = 256;
    const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(sq, 0, 0);
    x.globalAlpha = p.opacity; x.globalCompositeOperation = comp[p.mode] || 'source-over'; x.drawImage(ov, 0, 0);
    styleThumbURL[p.key] = c.toDataURL('image/jpeg', 0.8);
    $$(`#styleRailList [data-key="${p.key}"] .rt-thumb, #dock [data-key="${p.key}"] .dc-thumb`).forEach(rt => rt.innerHTML = `<img src="${styleThumbURL[p.key]}" alt="" draggable="false">`);
  }
}

// ---------------- analysis + thumbnails ----------------
let analysisTimer = 0, autoApplyNext = false;
function refreshAnalysis(autoApply = false) {
  if (autoApply) {
    autoApplyNext = true;
    $('#blendSuggestions').hidden = true;
  }
  clearTimeout(analysisTimer);
  $('#suggest').classList.add('thinking');
  analysisTimer = setTimeout(runAnalysis, 140);
}
function runAnalysis() {
  if (trLock) { analysisTimer = setTimeout(runAnalysis, 150); return; }
  $('#suggest').classList.remove('thinking');
  if (!S.base || !S.tex) { renderSuggestion(null); drawModeThumbs(); return; }
  const [W, H] = previewSize(S.base, 160);
  TR.render(params({ compare: true, distress: null, view: null }), W, H);
  const basePx = TR.readPixels(W, H);
  const results = {};
  for (const m of MODES) {
    TR.render(params({ mode: m.id, opacity: 1, compare: false, distress: null, view: null }), W, H);
    results[m.key] = compareCached(basePx, TR.readPixels(W, H));
  }
  const sug = suggest({ base: S.base.stats, tex: S.tex.stats, results, neutral: S.neutral });
  S.suggestion = sug;
  if (autoApplyNext) {
    autoApplyNext = false;
    const t = sug.top[0];
    S.mode = t.key; S.opacity = t.opacity; syncControls(); requestRender();
    toast(`Suggested ${t.label} · ${Math.round(t.opacity * 100)}%`);
  }
  renderSuggestion(sug);
  drawModeThumbs();
}
// small comparison: same as analyze.compare but local to avoid exporting internals
function compareCached(base, res) {
  const L = (r, g, b) => (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  const n = base.length / 4; let sb = 0, sr = 0, sbb = 0, srr = 0, sbr = 0, diff = 0, clip = 0;
  const per = new Float32Array(n);
  for (let i = 0, j = 0; i < base.length; i += 4, j++) {
    const b = L(base[i], base[i + 1], base[i + 2]), r = L(res[i], res[i + 1], res[i + 2]);
    sb += b; sr += r; sbb += b * b; srr += r * r; sbr += b * r;
    const d = Math.max(Math.abs(base[i] - res[i]), Math.abs(base[i + 1] - res[i + 1]), Math.abs(base[i + 2] - res[i + 2])) / 255;
    per[j] = d; diff += d;
    if (r < 0.02 || r > 0.98) clip++;
  }
  per.sort();
  const cov = sbr / n - (sb / n) * (sr / n), vb = sbb / n - (sb / n) ** 2, vr = srr / n - (sr / n) ** 2;
  return { corr: vb > 1e-6 && vr > 1e-6 ? cov / Math.sqrt(vb * vr) : 0, shift: (sr - sb) / n, diff: diff / n, peak: per[Math.floor(n * 0.97)], clip: clip / n };
}

let thumbTimer = 0;
function drawModeThumbs() {
  clearTimeout(thumbTimer);
  thumbTimer = setTimeout(() => {
    if (!S.base) return;
    if (trLock) return drawModeThumbs();
    const [W, H] = previewSize(S.base, 120);
    const topKeys = new Set((S.suggestion?.top || []).map(t => t.key));
    for (const m of MODES) {
      const cell = document.querySelector(`.mode[data-key="${m.key}"]`);
      const cv = cell.querySelector('canvas');
      TR.render(params({ mode: m.id, opacity: Math.max(S.opacity, 0.6), compare: false, distress: null, view: null }), W, H);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      cv.getContext('2d').drawImage(thumbCanvas, 0, 0);
      const rail = document.querySelector(`#blendRailList > [data-key="${m.key}"]`);
      const railCanvas = rail.querySelector('canvas');
      railCanvas.width = W; railCanvas.height = H;
      railCanvas.getContext('2d').drawImage(cv, 0, 0);
      rail.classList.toggle('rec', topKeys.has(m.key) && !!S.tex);
      const star = cell.querySelector('.mode-star');
      if (topKeys.has(m.key) && S.tex && !star) cell.querySelector('.mode-thumb').insertAdjacentHTML('beforeend', `<span class="mode-star">${STAR}</span>`);
      if ((!topKeys.has(m.key) || !S.tex) && star) star.remove();
    }
    for (const button of $$('#blendSuggestionItems button')) {
      const canvas = button.querySelector('canvas');
      TR.render(params({ mode: modeByKey(button.dataset.key).id, opacity: Number(button.dataset.op), compare: false, distress: null, view: null }), W, H);
      canvas.width = W; canvas.height = H;
      canvas.getContext('2d').drawImage(thumbCanvas, 0, 0);
    }
  }, 60);
}

function renderSuggestion(sug) {
  const railItems = $('#blendSuggestionItems');
  railItems.replaceChildren();
  $('#blendSuggestions').hidden = !sug?.top.length;
  for (const item of sug?.top || []) {
    const button = previewRailItem(item);
    button.dataset.op = item.opacity;
    button.title = item.reason;
    const opacity = document.createElement('small');
    opacity.textContent = `${Math.round(item.opacity * 100)}%`;
    button.append(opacity);
    button.onclick = () => applyBlendSuggestion(item.key, item.opacity);
    railItems.append(button);
  }
  if (!sug) {
    $('#sugMode').textContent = '—'; $('#sugMeta').textContent = '';
    $('#sugReason').textContent = S.base ? 'Pick a texture to get a suggestion.' : 'Add a photo and a texture to get a suggestion.';
    $('#sugAlts').innerHTML = ''; $('#sugAltsLabel').hidden = true; $('#sugApply').disabled = true; return;
  }
  const t = sug.top[0];
  $('#sugMode').textContent = t.label;
  $('#sugMeta').textContent = `${Math.round(t.opacity * 100)}% opacity`;
  $('#sugAltsLabel').hidden = sug.top.length < 2;
  $('#sugReason').textContent = t.reason;
  $('#sugAlts').innerHTML = sug.top.slice(1).map(a => `<button data-key="${a.key}" data-op="${a.opacity}">${a.label}<small>${Math.round(a.opacity * 100)}%</small></button>`).join('');
  $('#sugApply').disabled = false;
  updateApplied();
}
function updateApplied() {
  const t = S.suggestion?.top[0];
  const applied = t && t.key === S.mode && Math.abs(t.opacity - S.opacity) < 0.001;
  $('#suggest').classList.toggle('applied', !!applied);
  $('#sugApply').textContent = applied ? 'Applied' : 'Apply';
  for (const button of $$('#blendSuggestionItems button')) {
    const selected = button.dataset.key === S.mode && Math.abs(Number(button.dataset.op) - S.opacity) < 0.001;
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
}

function applyBlendSuggestion(key, opacity) {
  autoApplyNext = false;
  S.mode = key;
  S.opacity = opacity;
  syncControls();
  requestRender();
  drawModeThumbs();
}

// ---------------- UI build ----------------
const STAR = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
const XICO = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>';

function buildPresetGrid() {
  const host = $('#texGrid'); host.className = 'tex-groups'; host.innerHTML = '';
  const groups = [...new Set(PRESETS.map(p => p.group))];
  let n = 0;
  groups.forEach(g => {
    host.insertAdjacentHTML('beforeend', `<span class="group-title">${g}</span>`);
    const grid = document.createElement('div'); grid.className = 'tex-grid';
    PRESETS.filter(p => p.group === g).forEach(p => {
      const b = document.createElement('button');
      b.className = 'tex'; b.dataset.key = p.key; b.style.animationDelay = `${n++ * 25}ms`;
      b.innerHTML = `<div class="tex-thumb">${p.thumb ? `<img src="${p.thumb}" alt="" loading="lazy" decoding="async" draggable="false">` : ''}</div><span class="tex-label">${p.label}</span>`;
      b.onclick = () => selectPreset(p);
      grid.appendChild(b);
    });
    host.appendChild(grid);
  });
  // generated film textures: render their thumbnails when idle
  const gens = PRESETS.filter(p => p.gen);
  let i = 0;
  const next = async () => {
    if (i >= gens.length) return;
    const p = gens[i++], t = await getPreset(p.key);
    // grain and dust are shown as a crop near 1:1 so their detail is legible; the leak is shown whole
    const crop = p.key === 'grain' ? 256 : p.key === 'dust' ? 520 : 0;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high';
    if (p.key === 'dust') { cx.fillStyle = '#3a3a3d'; cx.fillRect(0, 0, 256, 256); cx.globalCompositeOperation = 'screen'; }
    if (crop) cx.drawImage(t.src, (t.w - crop) / 2, (t.h - crop) / 2, crop, crop, 0, 0, 256, 256);
    else { const k = Math.max(256 / t.w, 256 / t.h); cx.drawImage(t.src, (256 - t.w * k) / 2, (256 - t.h * k) / 2, t.w * k, t.h * k); }
    host.querySelector(`[data-key="${p.key}"] .tex-thumb`).appendChild(c);
    const rt = document.querySelector(`#railList [data-key="${p.key}"] .rt-thumb`); if (rt && !rt.firstChild) rt.innerHTML = railThumb(p.key);
    (window.requestIdleCallback || setTimeout)(next);
  };
  setTimeout(next, 120);
}
function buildCredits() {
  if (!LIBRARY) return;
  const rows = LIBRARY.textures.map(t => `<a class="credit" href="${t.page}" target="_blank" rel="noopener noreferrer">
      <img src="${t.thumb}" alt=""><div>${t.label}<span>${t.license} · ${t.group === 'Surfaces' ? 'Library of Congress, HABS' : t.key === 'foxed-paper' ? 'Wikimedia Commons' : 'Internet Archive Book Images'}</span></div></a>`).join('');
  const d = LIBRARY.demo;
  $('#credits').innerHTML = rows + `<a class="credit" href="${d.page}" target="_blank" rel="noopener noreferrer"><img src="${d.file}" alt=""><div><b>Sample photo</b><span>${d.author} · ${d.license} · Library of Congress</span></div></a>`;
}

function previewRailItem({ key, label }) {
  const button = document.createElement('button');
  button.className = 'rail-item';
  button.dataset.key = key;
  button.innerHTML = '<span class="rt-thumb"><canvas width="1" height="1"></canvas></span><span class="rt-label"></span>';
  button.querySelector('.rt-label').textContent = label;
  return button;
}

function buildModeGrid() {
  const host = $('#modeGroups');
  MODE_GROUPS.forEach(g => {
    host.insertAdjacentHTML('beforeend', `<span class="group-title">${g.name}</span>`);
    const grid = document.createElement('div'); grid.className = 'mode-grid';
    g.modes.forEach(m => {
      const b = document.createElement('button');
      b.className = 'mode'; b.dataset.key = m.key; b.title = m.label;
      b.innerHTML = `<div class="mode-thumb"><canvas></canvas></div><span class="mode-name">${m.label}</span>`;
      const rail = previewRailItem(m);
      if (m === g.modes[0]) $('#blendRailList').insertAdjacentHTML('beforeend', `<span class="rail-title">${g.name}</span>`);
      $('#blendRailList').appendChild(rail);
      b.onclick = rail.onclick = () => { autoApplyNext = false; S.mode = m.key; syncControls(); requestRender(); };
      grid.appendChild(b);
    });
    host.appendChild(grid);
  });
}

function buildSources() {
  $('#sources').innerHTML = SOURCES.map(s => `
    <a class="source" href="${s.url}" target="_blank" rel="noopener noreferrer">
      <span class="source-ico" style="background:${s.c}">${s.t}</span>
      <div><div class="source-name">${s.name}</div><div class="source-sub">${s.sub}</div></div>
      <svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>
    </a>`).join('');
}

// ---------------- My Textures (IndexedDB) ----------------
const DB = (() => {
  let p;
  const open = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('mottle', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('textures', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => {
    const t = db.transaction('textures', mode), st = t.objectStore('textures'); const out = fn(st);
    t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error); }); };
  return {
    all: () => tx('readonly', st => st.getAll()),
    put: rec => tx('readwrite', st => st.put(rec)),
    del: id => tx('readwrite', st => st.delete(id)),
  };
})();

const myTextures = new Map(); // id -> { rec, decoded }
function addMyTile(rec, prepend) {
  const grid = $('#myGrid');
  const b = document.createElement('button');
  b.className = 'tex'; b.dataset.key = 'my-' + rec.id;
  const url = URL.createObjectURL(rec.thumb || rec.blob);
  b.innerHTML = `<div class="tex-thumb"><img src="${url}" alt="" draggable="false">${rec.seamless ? '<span class="tex-seam">SEAMLESS</span>' : ''}</div>
    <span class="tex-label"></span><span class="tex-del" role="button" aria-label="Remove">${XICO}</span>`;
  b.querySelector('.tex-label').textContent = rec.name;
  b.onclick = async e => {
    if (e.target.closest('.tex-del')) {
      e.stopPropagation();
      await DB.del(rec.id); myTextures.delete(rec.id);
      b.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.8)' }], { duration: 260, easing: 'ease-in' }).onfinish = () => { b.remove(); buildRail(); URL.revokeObjectURL(url); };
      if (S.tex?.key === b.dataset.key) clearTexture();
      return;
    }
    const token = ++selectToken;
    const entry = myTextures.get(rec.id);
    if (!entry) return;
    try { entry.decoded ||= await decode(rec.blob); }
    catch { if (token === selectToken) toast('Couldn’t open this texture.'); return; }
    if (token !== selectToken || !myTextures.has(rec.id)) return;
    const { src, w, h } = entry.decoded;
    setTexture(src, w, h, { key: b.dataset.key, name: rec.name, defScale: rec.seamless ? 1 : 1, fill: rec.seamless ? 'pattern' : 'cover', seamless: rec.seamless });
  };
  myTextures.set(rec.id, { rec });
  const addBtn = grid.querySelector('.tex-add');
  prepend && addBtn ? addBtn.after(b) : grid.appendChild(b);
  return b;
}
async function importTextures(files) {
  let last;
  for (const f of files) {
    if (!f.type.startsWith('image/')) continue;
    try {
      const { src, w, h } = await decode(f);
      const seamless = isSeamless(src, w, h);
      const tc = downscale(src, w, h, 220);
      const thumb = await new Promise(r => tc.toBlob(r, 'image/jpeg', 0.85));
      const rec = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: f.name.replace(/\.[^.]+$/, ''), blob: f, thumb, seamless, created: Date.now() };
      await DB.put(rec);
      last = addMyTile(rec, true);
      myTextures.get(rec.id).decoded = { src, w, h };
    } catch (e) { console.warn(e); toast('Couldn’t read ' + f.name); }
  }
  if (last) { buildRail(); last.click(); switchTab('texture'); }
}
async function loadMyTextures() {
  const grid = $('#myGrid');
  const add = document.createElement('button');
  add.className = 'tex tex-add';
  add.innerHTML = `<div class="tex-thumb">${PLUS}</div><span class="tex-label">Import</span>`;
  add.onclick = () => $('#fileTexture').click();
  grid.appendChild(add);
  try { (await DB.all()).sort((a, b) => b.created - a.created).forEach(r => addMyTile(r)); } catch (e) { console.warn('IndexedDB unavailable', e); }
}

// ---------------- controls ----------------
function setRangeFill(el) {
  const p = (el.value - el.min) / (el.max - el.min) * 100;
  el.style.setProperty('--p', p + '%');
}
const scaleToSlider = m => Math.round(500 + Math.log2(m) / 3 * 500);
const sliderToScale = v => Math.pow(2, (v - 500) / 500 * 3);

let hudActiveControl = null;
let hudEditorMotion;
let hudRow;
const hudControlLabels = Object.fromEntries($$('.hud-controls button').map(button => [button.dataset.control, button.getAttribute('aria-label')]));
const looksActive = () => app.dataset.tab === 'distress';
const textureControlsActive = () => app.dataset.tab === 'texture' || app.dataset.tab === 'adjust';
const customHud = () => ['edit', 'styles', 'frame'].includes(app.dataset.tab);
const hudUsesIslands = () => looksActive() || textureControlsActive() || customHud();
const dummyRange = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 100, value: 0 });
const hudSource = id => customHud() ? ($(app.dataset.tab === 'edit' ? '#e_' + id : '#st_' + id) || dummyRange)
  : $(looksActive() && id !== 'opacity' ? '#d_' + id : '#' + id);

function syncHudScroll() {
  const indicator = $('#hudScroll');
  const parts = hudRow?.children.length || 0;
  const visible = Number(indicator.dataset.visible);
  indicator.hidden = !visible || visible >= parts;
  if (indicator.hidden) return;
  const overflow = hudRow.scrollWidth - hudRow.clientWidth;
  const progress = overflow > 0 ? Math.min(1, Math.max(0, hudRow.scrollLeft / overflow)) : 0;
  indicator.firstElementChild.style.width = `${100 * visible / parts}%`;
  indicator.firstElementChild.style.left = `${100 * (1 - visible / parts) * progress}%`;
}

function fitHudRow() {
  const hud = $('#hud');
  hudRow = hud.hidden ? null : hud.querySelector('.hud-controls:not([hidden])');
  const count = hudRow?.children.length || 0;
  const width = hud.clientWidth;
  const indicator = $('#hudScroll');
  const minimum = 44, maximum = 52, gap = 6;
  let visible = 0;
  if (count && width) {
    const fits = count * minimum + (count - 1) * gap <= width;
    const whole = Math.floor((width + gap) / (maximum + gap));
    visible = fits ? count : Math.min(count, Math.max(1, whole));
    const size = Math.max(minimum, Math.min(maximum, Math.floor((width - (visible - 1) * gap) / visible)));
    hudRow.style.setProperty('--hud-cell', `${size}px`);
    hudRow.style.setProperty('--hud-row-width', `${visible * size + (visible - 1) * gap}px`);
  }
  indicator.dataset.visible = visible;
  syncHudScroll();
}

function bindHudSizing() {
  const hud = $('#hud'), editor = $('#hudEditor');
  $$('.hud-controls').forEach(row => row.addEventListener('scroll', syncHudScroll, { passive: true }));
  const observer = new ResizeObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hud) fitHudRow();
      else app.style.setProperty('--hud-editor-height', `${editor.offsetHeight}px`);
    }
  });
  observer.observe(hud);
  observer.observe(editor);
}

function syncHudRange() {
  const id = hudActiveControl || 'opacity';
  const prop = customHud() ? customProps().find(p => p.id === id) : null;
  const label = prop?.label || hudControlLabels[id] || 'Opacity';
  const source = hudSource(id);
  const slider = $('#hudOpacity');
  slider.min = source.min;
  slider.max = source.max;
  slider.value = source.value;
  setRangeFill(slider);
  const progress = slider.style.getPropertyValue('--p');
  $('.hud-meter').style.setProperty('--hud-progress', progress);

  const unit = id === 'htSize' ? 'lpi' : id === 'htAngle' || id === 'rotation' ? '°' : id === 'scale' ? '×' : '%';
  const value = hudReadoutValue();
  $('#hudReadout').textContent = prop?.signed ? signed(Number(value)) : value + (unit === 'lpi' ? ' lpi' : unit);
  const spokenUnit = unit === 'lpi' ? 'lines per inch' : unit === '°' ? 'degrees' : unit === '×' ? 'times' : 'percent';
  slider.setAttribute('aria-valuetext', prop?.signed ? String(value) : `${value} ${spokenUnit}`);
  const hudLabel = $('#hudLabel');
  if (hudLabel.textContent !== label || hudLabel.dataset.min !== slider.min || hudLabel.dataset.max !== slider.max) {
    hudLabel.textContent = label;
    hudLabel.dataset.min = slider.min;
    hudLabel.dataset.max = slider.max;
    const min = Number(slider.min), max = Number(slider.max);
    $$('.hud-ticks span').forEach((tick, index) => {
      const value = min + (max - min) * index / 4;
      tick.textContent = id === 'htSize' ? Math.round(1 / (10 * htSizeFrom(value)))
        : id === 'scale' ? Number(sliderToScale(value).toFixed(2))
        : Math.round(value);
    });
  }
}

// each look shows the controls that shape it
const LOOK_CONTROLS = {
  archive: ['paperAmt', 'mottle', 'wear', 'edge'], offset: ['htSize', 'htAngle', 'gain', 'misreg', 'paperAmt'],
  newsprint: ['htSize', 'htAngle', 'gain', 'rough', 'grit'], letterpress: ['paperAmt', 'mottle', 'wear', 'grit'],
  screen: ['htSize', 'htAngle', 'rough', 'misreg', 'mottle'], engraving: ['htSize', 'htAngle', 'gain', 'rough'],
  weathered: ['wear', 'edge', 'grit', 'mottle'],
};
const lookControls = () => ['amount', ...(LOOK_CONTROLS[S.look] || (S.distress.htOn ? ['htSize', 'htAngle', 'gain', 'rough', 'paperAmt'] : ['paperAmt', 'mottle', 'wear', 'grit', 'edge']))];
function syncHud() {
  const looking = looksActive();
  const islands = hudUsesIslands();
  if (looking) {
    const show = lookControls();
    $$('#hudControls button').forEach(b => b.hidden = !show.includes(b.dataset.control));
    if (hudActiveControl && !show.includes(hudActiveControl)) hudActiveControl = 'amount';
  }
  syncHudRange();
  $('#hud').hidden = looking && !isDistressed();
  $('#hudControls').hidden = !looking;
  $('#textureHudControls').hidden = !textureControlsActive();
  $('#hud').classList.toggle('island-hud', islands);
  $('#hudMode').hidden = islands;
  $('#hudEditor').hidden = islands && !hudActiveControl;
  $('#hudSeparator').hidden = islands;
  $$('.hud-controls button').forEach(button =>
    button.setAttribute('aria-expanded', String(button.dataset.control === hudActiveControl)));

  const selection = looking ? (LOOKS.find(l => l.key === S.look)?.label || 'Custom') : modeByKey(S.mode).label;
  $('#hudModeName').textContent = selection;
  $('#railBlendName').textContent = $('#paneBlendName').textContent = modeByKey(S.mode).label;
  $('#sheetSelection').textContent = app.dataset.tab === 'adjust' ? (S.tex?.name || '')
    : app.dataset.tab === 'styles' ? styleSelection() : selection;
  syncCustomHud();
  fitHudRow();
}

function hudReadoutValue() {
  if (hudActiveControl === 'htSize') return Math.round(1 / S.distress.htSize / 10);
  if (hudActiveControl === 'scale') return Number(S.scaleMul.toFixed(S.scaleMul < 0.13 ? 3 : 2));
  return $('#hudOpacity').value;
}

function syncControls() {
  const set = (id, v, label) => { const el = $('#' + id); el.value = v; setRangeFill(el); if (label != null) $('#' + id + 'Val').textContent = label; };
  set('opacity', Math.round(S.opacity * 100), Math.round(S.opacity * 100) + '%');
  set('rotation', S.rotation, S.rotation + '°');
  set('contrast', Math.round(S.contrast * 100), fmtSigned(Math.round(S.contrast * 100)));
  set('brightness', Math.round(S.brightness * 100), fmtSigned(Math.round(S.brightness * 100)));
  set('scale', scaleToSlider(S.scaleMul), S.scaleMul.toFixed(2) + '×');
  syncHud();
  $('#tInvert').classList.toggle('on', S.invert);
  $('#tFlip').classList.toggle('on', S.flip);
  $('#neutral').checked = S.neutral;
  $$('.mode, #blendRailList > button').forEach(m => {
    const selected = m.dataset.key === S.mode;
    m.classList.toggle('on', selected);
    m.setAttribute('aria-pressed', String(selected));
  });
  segSelect($('#fillSeg'), S.fill);
  $('#fillCaption').textContent = { cover: 'Fills the frame with one copy, preserving its proportions.', pattern: 'Repeats the texture as a seamless pattern.', mirror: 'Repeats with mirrored tiles, hiding seams in any texture.' }[S.fill];
  updateApplied();
}
const fmtSigned = v => (v > 0 ? '+' : '') + v;

function segSelect(seg, v) {
  seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v || b.dataset.tab === v));
  layoutSeg(seg);
}
function layoutSeg(seg) {
  const on = seg.querySelector('button.on'), th = seg.querySelector('.seg-thumb');
  if (!on || !th) return;
  th.style.width = on.offsetWidth + 'px';
  th.style.transform = `translateX(${on.offsetLeft - 2}px)`;
}

const TAB_TITLES = { edit: 'Edit', texture: 'Texture', blend: 'Blend', distress: 'Looks', styles: 'Styles', frame: 'Frame', adjust: 'Texture Settings' };
// Phone browsing uses a right-hand rail. Detailed settings use the bottom sheet.
const phone = () => matchMedia('(max-width: 820px)').matches;
const railMode = () => phone() && (['texture', 'edit', 'styles', 'frame'].includes(app.dataset.tab) || (['blend', 'distress'].includes(app.dataset.tab) && !app.classList.contains('rail-settings')));
const selectedTool = () => ['adjust', 'blend'].includes(app.dataset.tab) ? 'texture' : app.dataset.tab;
const toolsOpen = () => !app.classList.contains('full');
function setSheet(open) {
  if (railMode()) { app.classList.add('sheet-collapsed'); app.classList.toggle('rail-open', open); }
  else { app.classList.toggle('sheet-collapsed', !open); app.classList.remove('rail-open'); }
  app.classList.toggle('full', !open);
  $('#inspector').inert = !open || railMode();
  for (const button of $$('#tabbar button')) {
    button.setAttribute('aria-pressed', String(open && button.dataset.tab === selectedTool()));
  }
  $('#viewToggle').setAttribute('aria-label', open ? 'Full view' : 'Show tools');
  requestAnimationFrame(requestRender);
}
function switchTab(name) {
  if (phone() && name === 'blend' && !S.tex) {
    switchTab('texture'); toast('Choose a texture to try blend modes'); return;
  }
  app.classList.toggle('rail-settings', name === 'adjust');
  $('#sheetTitle').textContent = TAB_TITLES[name];
  if (app.dataset.tab !== name) {
    hudEditorMotion?.cancel();
    hudActiveControl = name === 'distress' ? 'amount' : name === 'texture' || name === 'adjust' ? 'opacity' : null;
  }
  app.dataset.tab = name;
  setSheet(true);
  segSelect($('#tabs'), selectedTool());
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === selectedTool()));
  syncHud();
  if (name === 'distress') drawLookThumbs();
  $$('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === name));
  if (name === 'blend') drawModeThumbs();
  if (name === 'styles') markStyles();
  if (name === 'frame') renderFramePane();
  renderDock();
}

let toastTimer;
function toast(message) {
  const t = $('#toast'); t.textContent = message; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

function bind() {
  app.addEventListener('keydown', e => {
    const picker = e.target.closest('label[for][role=button]');
    if (picker && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault(); picker.click();
    }
  });
  $$('.settings-group').forEach(group => group.addEventListener('toggle', () => {
    if (group.open) group.querySelectorAll('.segmented').forEach(layoutSeg);
  }));
  $('#btnDemo').onclick = loadDemo;
  $('#zoomBadge').onclick = () => toggleZoom();
  $('#filePhoto').onchange = e => { const f = e.target.files[0]; if (f) loadPhoto(f); e.target.value = ''; };
  $('#fileTexture').onchange = e => { importTextures([...e.target.files]); e.target.value = ''; };
  $('#btnNoTexture').onclick = clearTexture;
  $('#sugMore').onclick = () => suggestTextures(true);

  $$('#tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
  $$('#tabbar button').forEach(b => b.onclick = () => {
    if (!S.base) { toast('Choose a photo first'); return; }
    if (b.classList.contains('on') && toolsOpen()) { setSheet(false); return; }
    switchTab(b.dataset.tab);
  });
  bindSheetDrag();
  bindLoupe();
  bindDistress();
  buildStylesUI();
  $$('#fillSeg button').forEach(b => b.onclick = () => { S.fill = b.dataset.v; syncControls(); requestRender(); refreshAnalysis(); });
  $$('#fmtSeg button').forEach(b => b.onclick = () => { S.format = b.dataset.v; segSelect($('#fmtSeg'), S.format); $('#qualityCtl').style.display = S.format === 'png' ? 'none' : ''; });

  const live = (id, fn) => $('#' + id).addEventListener('input', e => { setRangeFill(e.target); fn(+e.target.value); syncControls(); requestRender(); });
  live('opacity', v => S.opacity = v / 100);
  const changeLevel = value => {
    const control = hudSource(hudActiveControl || 'opacity');
    control.value = value;
    control.dispatchEvent(new Event('input'));
  };
  const ruler = $('#hudOpacity');
  ruler.addEventListener('input', e => {
    changeLevel(+e.target.value);
    if (customHud()) syncHudRange();
  });
  ruler.addEventListener('change', () => {
    if (customHud()) hudSource(hudActiveControl || 'opacity').dispatchEvent(new Event('change'));
    if (['scale', 'rotation', 'contrast', 'brightness'].includes(hudActiveControl)) refreshAnalysis();
  });

  // Bind touch to the visible scale so a tap and a drag work across the full ruler.
  let touchPointer = null, lastRulerTap = null;
  const moveRuler = e => {
    const track = ruler.parentElement.getBoundingClientRect();
    const position = Math.min(1, Math.max(0, (e.clientX - track.left) / track.width));
    const value = Math.round(Number(ruler.min) + (ruler.max - ruler.min) * position);
    if (ruler.valueAsNumber === value) return;
    ruler.value = value;
    ruler.dispatchEvent(new Event('input'));
  };
  ruler.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || touchPointer !== null) return;
    e.preventDefault();
    touchPointer = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    ruler.setPointerCapture(e.pointerId);
    moveRuler(e);
  });
  ruler.addEventListener('pointermove', e => {
    if (e.pointerId !== touchPointer?.id) return;
    if (Math.hypot(e.clientX - touchPointer.x, e.clientY - touchPointer.y) > 8) touchPointer.moved = true;
    moveRuler(e);
  });
  ruler.addEventListener('pointerup', e => {
    if (e.pointerId !== touchPointer?.id) return;
    const source = hudSource(hudActiveControl || 'opacity');
    const now = performance.now();
    if (touchPointer.moved) lastRulerTap = null;
    else if (lastRulerTap?.source === source && now - lastRulerTap.time < 350 && Math.abs(e.clientX - lastRulerTap.x) < 28) {
      lastRulerTap = null;
      resetRange(ruler);
      return;
    } else lastRulerTap = { source, time: now, x: e.clientX };
    moveRuler(e);
  });
  ruler.addEventListener('lostpointercapture', e => {
    if (e.pointerId !== touchPointer?.id) return;
    touchPointer = null;
    ruler.dispatchEvent(new Event('change'));
  });
  ruler.addEventListener('dblclick', e => {
    if (!e.sourceCapabilities?.firesTouchEvents) resetRange(ruler);
  });

  const editor = $('#hudEditor');
  $('#hud').addEventListener('click', e => {
    const button = e.target.closest('.hud-controls button[data-control]');
    if (!button || button.dataset.control === hudActiveControl) return;
    hudActiveControl = button.dataset.control;
    syncHud();
    hudEditorMotion?.cancel();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hudEditorMotion = editor.animate(
        [{ opacity: .5, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
        { duration: 240, easing: 'cubic-bezier(.2,.78,.25,1)' }
      );
    }
  });

  live('rotation', v => S.rotation = v);
  live('contrast', v => S.contrast = v / 100);
  live('brightness', v => S.brightness = v / 100);
  live('scale', v => S.scaleMul = sliderToScale(v));
  live('quality', v => { S.quality = v / 100; $('#qualityVal').textContent = v; });
  ['opacity', 'hudOpacity', 'contrast', 'brightness', 'rotation', 'scale'].forEach(id => $('#' + id).addEventListener('change', () => drawModeThumbs()));
  ['contrast', 'brightness', 'scale', 'rotation'].forEach(id => $('#' + id).addEventListener('change', () => refreshAnalysis()));
  // double-click a slider to reset it
  const defaults = { opacity: () => S.opacity = S.suggestion?.top[0].opacity ?? 0.7, rotation: () => S.rotation = 0, contrast: () => S.contrast = 0, brightness: () => S.brightness = 0, scale: () => S.scaleMul = 1 };
  Object.entries(defaults).forEach(([id, fn]) => { rangeResets[id] = () => { fn(); syncControls(); requestRender(); }; $('#' + id).addEventListener('dblclick', rangeResets[id]); });

  $$('.step').forEach(b => b.onclick = () => { S.scaleMul = clampScale(S.scaleMul * Math.pow(2, +b.dataset.step * 0.25)); syncControls(); requestRender(); drawModeThumbs(); });

  $('#tInvert').onclick = () => { S.invert = !S.invert; syncControls(); requestRender(); refreshAnalysis(); };
  $('#tFlip').onclick = () => { S.flip = !S.flip; syncControls(); requestRender(); drawModeThumbs(); };
  $('#tCenter').onclick = () => { S.offsetX = S.offsetY = 0; S.rotation = 0; syncControls(); requestRender(); drawModeThumbs(); };
  $('#btnReset').onclick = () => { Object.assign(S, { rotation: 0, contrast: 0, brightness: 0, invert: false, flip: false, offsetX: 0, offsetY: 0, scaleMul: 1 }); syncControls(); requestRender(); refreshAnalysis(); };
  $('#neutral').onchange = e => { S.neutral = e.target.checked; requestRender(); refreshAnalysis(); setTimeout(suggestTextures, 300); toast(S.neutral ? 'Texture neutralized · no tint' : 'Keeping texture colours'); };

  $('#sugApply').onclick = () => { const t = S.suggestion?.top[0]; if (t) applyBlendSuggestion(t.key, t.opacity); };
  $('#sugAlts').onclick = e => { const b = e.target.closest('button'); if (b) applyBlendSuggestion(b.dataset.key, Number(b.dataset.op)); };
  $('#textureSettings').onclick = () => {
    switchTab('adjust');
    $('#returnRail').focus({ preventScroll: true });
  };
  $('#desktopTextureSettings').onclick = () => switchTab('adjust');
  $('#desktopTextureBack').onclick = $('#desktopBlendBack').onclick = $('#blendBack').onclick = () => switchTab('texture');
  $('#desktopBlend').onclick = $('#textureBlend').onclick = () => switchTab('blend');
  bindEdit();
  $('#blendSettings').onclick = $('#printSettings').onclick = () => {
    app.classList.add('rail-settings');
    $('#sheetTitle').textContent = app.dataset.tab === 'blend' ? 'Blend Settings' : 'Look Settings';
    setSheet(true);
    $('#returnRail').focus({ preventScroll: true });
  };
  $('#returnRail').onclick = () => {
    const tab = app.dataset.tab === 'adjust' ? 'texture' : app.dataset.tab;
    switchTab(tab);
    const settingsButton = { texture: '#textureSettings', blend: '#blendSettings', distress: '#printSettings', styles: '#styleSettings' }[tab];
    $(settingsButton).focus({ preventScroll: true });
  };
  $('#hudMode').onclick = () => { switchTab('blend'); if (phone()) return; document.querySelector(`.mode[data-key="${S.mode}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };

  // compare
  const cmp = on => { if (!S.base || S.compare === on) return; S.compare = on; $('#canvasWrap').classList.toggle('comparing', on); requestRender(); };
  const bc = $('#btnCompare');
  bc.addEventListener('pointerdown', () => cmp(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bc.addEventListener(ev, () => cmp(false)));
  addEventListener('keydown', e => {
    if (!S.base || layouts.isOpen() || $('.ob.on, #exportPop.on') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.defaultPrevented) return;
    if (e.target.closest?.('button, label, input, a, summary, [contenteditable=true]') && e.target !== bc) return;
    if (e.code === 'Space') { e.preventDefault(); cmp(true); }
    if (e.shiftKey && (e.key === '+' || e.key === '=' || e.key === '_' || e.key === '-')) {
      const i = MODES.findIndex(m => m.key === S.mode), d = (e.key === '+' || e.key === '=') ? 1 : -1;
      S.mode = MODES[(i + d + MODES.length) % MODES.length].key; syncControls(); requestRender(); toast(modeByKey(S.mode).label);
    } else if (/^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && S.tex) {
      S.opacity = e.key === '0' ? 1 : +e.key / 10; syncControls(); requestRender();
    }
  });
  addEventListener('keyup', e => { if (e.code === 'Space') cmp(false); });

  addEventListener('blur', () => cmp(false));

  // export
  const pop = $('#exportPop'), bd = $('#exportBackdrop');
  const closePop = () => { pop.classList.remove('on'); bd.classList.remove('on'); resetExport(); };
  $('#btnExport').onclick = () => {
    if (!S.base) return;
    const { k } = exportScale();
    $('#exportInfo').textContent = `${scaledDimension(S.base.w, k)} × ${scaledDimension(S.base.h, k)} px · ${k === 1 ? 'full resolution' : 'device export limit'}`;
    pop.classList.add('on'); bd.classList.add('on'); layoutSeg($('#fmtSeg'));
    if (shareMode) prepare();
  };
  bd.onclick = closePop;
  addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
  const doBtn = $('#btnDoExport');
  // Phones open the share sheet only straight after a tap, so the file is rendered as soon as the Export panel
  // opens (and again when format or quality change). By the time you tap, it is ready: one tap, then Save Image.
  let ready = null, prepTok = 0, prepTimer = 0;
  const shareMode = isMobile && !!navigator.canShare?.({ files: [new File([''], 'x.jpg', { type: 'image/jpeg' })] });
  $('#exportHint').hidden = !shareMode;
  $('#exportHint').textContent = isIOS ? 'Opens the share sheet. Tap “Save Image” there to add it to Photos.' : 'Opens the share sheet, where you can save or send it.';
  const resetExport = () => { clearTimeout(prepTimer); prepTok++; ready = null; doBtn.disabled = false; doBtn.textContent = 'Save Image'; doBtn.classList.remove('ready'); };
  async function prepare() {
    const tok = ++prepTok; ready = null;
    doBtn.disabled = true; doBtn.classList.remove('ready'); doBtn.textContent = 'Preparing…';
    await exportIdle(); if (tok !== prepTok) return;                  // never stack full-size renders
    try {
      const f = await exportImage();
      if (tok !== prepTok) return;
      if (f instanceof File) { ready = f; doBtn.textContent = isIOS ? 'Save to Photos' : 'Save or Share'; doBtn.classList.add('ready'); }
    } catch (e) { console.warn(e); if (tok === prepTok) { toast('Export failed. Try a smaller size.'); doBtn.textContent = 'Try Again'; } }
    finally { if (tok === prepTok) doBtn.disabled = false; }
  }
  const settingsChanged = () => {
    resetExport();
    if (!shareMode) return;
    doBtn.disabled = true; doBtn.textContent = 'Preparing…';
    prepTimer = setTimeout(prepare, 350);
  };
  $('#fmtSeg').addEventListener('click', settingsChanged); $('#quality').addEventListener('input', settingsChanged);
  doBtn.onclick = async () => {
    if (ready) {
      try { await navigator.share({ files: [ready] }); closePop(); resetExport(); }
      catch (e) { if (e?.name !== 'AbortError') toast('Couldn’t open sharing. Try again.'); }
      return;
    }
    if (shareMode) { prepare(); return; }
    doBtn.disabled = true; doBtn.textContent = 'Preparing…';
    try { await exportImage(); closePop(); }
    catch (e) { console.warn(e); toast('Export failed. Try a smaller size.'); }
    finally { resetExport(); }
  };


  // drag & drop
  let depth = 0;
  const veil = $('#dropVeil');
  addEventListener('dragenter', e => { if (layouts.isOpen()) return; e.preventDefault(); depth++; $('#dropWhat').textContent = S.base ? 'texture' : 'photo'; veil.classList.add('on'); });
  addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; veil.classList.remove('on'); } });
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => {
    e.preventDefault(); depth = 0; veil.classList.remove('on');
    if (layouts.isOpen()) return;
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    if (!S.base) { loadPhoto(files[0]); if (files.length > 1) importTextures(files.slice(1)); }
    else importTextures(files);
  });

  // paste
  addEventListener('paste', e => {
    if (layouts.isOpen()) return;
    const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/'));
    if (f) S.base ? importTextures([f]) : loadPhoto(f);
  });

  bindStageGestures();
  addEventListener('resize', () => { $$('.segmented').forEach(layoutSeg); });
  new ResizeObserver(() => requestRender()).observe($('#canvasWrap'));
  new ResizeObserver(() => $$('.segmented').forEach(layoutSeg)).observe($('#inspector'));
}

const clampScale = v => Math.min(8, Math.max(0.125, v));

function bindStageGestures() {
  const wrap = $('#canvasWrap');
  const pts = new Map();
  let start = null;
  let lastTap = { t: 0, x: 0, y: 0 };
  wrap.addEventListener('pointerdown', e => {
    if (e.target !== view) return;
    if (!S.tex && !S.zoom) return;
    wrap.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    start = snapshot();
    wrap.classList.add('dragging');
  });
  const snapshot = () => {
    const arr = [...pts.values()];
    const c = arr.reduce((a, p) => ({ x: a.x + p.x / arr.length, y: a.y + p.y / arr.length }), { x: 0, y: 0 });
    const d = arr.length > 1 ? Math.hypot(arr[0].x - arr[1].x, arr[0].y - arr[1].y) : 0;
    return { c, d, ox: S.offsetX, oy: S.offsetY, s: S.scaleMul, n: arr.length, zx: S.zoom?.cx, zy: S.zoom?.cy };
  };
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = snapshot();
    if (now.n !== start.n) { start = now; return; }
    const r = view.getBoundingClientRect();
    if (S.zoom) {   // pan the 1:1 view
      S.zoom.cx = start.zx - (now.c.x - start.c.x) / r.width / S.zoom.z;
      S.zoom.cy = start.zy - (now.c.y - start.c.y) / r.height / S.zoom.z;
      requestRender(); return;
    }
    S.offsetX = start.ox + (now.c.x - start.c.x) / r.width;
    S.offsetY = start.oy + (now.c.y - start.c.y) / r.height;
    if (now.n > 1 && start.d > 0) S.scaleMul = clampScale(start.s * now.d / start.d);
    syncControls(); requestRender();
  });
  let down = null, tapTimer = 0, lastTouch = 0;
  wrap.addEventListener('pointerdown', e => {
    if (e.target !== view || e.pointerType === 'mouse') return;
    lastTouch = performance.now();
    clearTimeout(tapTimer);
    if (!e.isPrimary) { down = null; lastTap.t = 0; return; }
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
  }, true);
  wrap.addEventListener('pointerup', e => {
    if (down?.id !== e.pointerId) return;
    const now = performance.now();
    const still = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && now - down.t < 350;
    down = null;
    if (!still) { lastTap.t = 0; return; }
    if (lastTap.t && now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
      lastTap.t = 0;
      toggleZoom(e.clientX, e.clientY);
      return;
    }
    lastTap = { t: now, x: e.clientX, y: e.clientY };
    if (toolsOpen() && phone()) tapTimer = setTimeout(() => { if (!S.zoom) setSheet(false); }, 320);
  });
  wrap.addEventListener('pointercancel', () => { down = null; lastTap.t = 0; });
  const end = e => {
    if (!pts.delete(e.pointerId)) return;
    start = snapshot();
    if (!pts.size) { wrap.classList.remove('dragging'); drawModeThumbs(); }
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => wrap.addEventListener(ev, end));
  wrap.addEventListener('dblclick', e => {
    // touch double-taps are handled on pointerup; Safari has no sourceCapabilities, so also ignore
    // any dblclick that follows a recent touch, or the view would zoom in and straight back out
    if (e.target !== view || e.sourceCapabilities?.firesTouchEvents || performance.now() - lastTouch < 800) return;
    toggleZoom(e.clientX, e.clientY);
  });
  let wheelEnd;
  wrap.addEventListener('wheel', e => {
    if (!S.tex || S.zoom) return;
    e.preventDefault();
    S.scaleMul = clampScale(S.scaleMul * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
    syncControls(); requestRender();
    clearTimeout(wheelEnd); wheelEnd = setTimeout(drawModeThumbs, 200);
  }, { passive: false });
}

// ---------------- print simulation UI ----------------
const htSizeFrom = v => 0.002 * Math.pow(0.03 / 0.002, v / 1000);
const htSizeTo = s => Math.round(Math.log(s / 0.002) / Math.log(0.03 / 0.002) * 1000);
const PCT = ['amount', 'gain', 'rough', 'paperAmt', 'mottle', 'wear', 'wearScale', 'grit', 'edge', 'misreg'];
function syncDistress() {
  const d = S.distress;
  const set = (id, v, label) => { const el = $('#d_' + id); if (!el) return; el.value = v; setRangeFill(el); $('#d_' + id + 'Val').textContent = label; };
  $('#htOn').checked = d.htOn;
  $('#htBody').classList.toggle('closed', !d.htOn);
  $('#htBody').inert = !d.htOn;
  segSelect($('#htStyleSeg'), d.htStyle);
  // screen ruling expressed as lines per inch on a 10-inch-wide print
  set('htSize', htSizeTo(d.htSize), Math.round(1 / d.htSize / 10) + ' lpi');
  set('htAngle', d.htAngle, d.htAngle + '°');
  PCT.forEach(k => set(k, Math.round(d[k] * 100), Math.round(d[k] * 100) + (k === 'wearScale' ? '' : '%')));
  $$('.swatch').forEach(s => s.classList.toggle('on', s.dataset.paper === d.paper));
  $$('.look, #printRailList button').forEach(l => {
    const selected = l.dataset.key === S.look;
    l.classList.toggle('on', selected);
    l.setAttribute('aria-pressed', String(selected));
  });
  $('#lookAmount').classList.toggle('closed', S.look === 'off' && !isDistressed());
  syncHud();
}
const isDistressed = () => { const d = S.distress; return d.htOn || d.paperAmt || d.mottle || d.wear || d.grit || d.edge || d.misreg; };
function applyLook(look) {
  const amount = S.distress.amount;
  S.look = look.key;
  S.distress = { ...DISTRESS_OFF, ...look.d, amount: look.key === 'off' ? 1 : amount };
  syncDistress(); requestRender();
}
function bindDistress() {
  const looks = $('#looks');
  LOOKS.forEach(l => {
    const b = document.createElement('button');
    b.className = 'look'; b.dataset.key = l.key;
    b.innerHTML = `<div class="look-thumb"><canvas width="1" height="1"></canvas></div><span>${l.label}</span>`;
    const rail = previewRailItem(l);
    $('#printRailList').appendChild(rail);
    b.onclick = rail.onclick = () => applyLook(l);
    looks.appendChild(b);
  });
  $('#papers').innerHTML = Object.entries(PAPERS).map(([k, p]) =>
    `<button class="swatch" data-paper="${k}"><i style="background:rgb(${p.paper.map(v => v * 255 | 0)});--ink:rgb(${p.ink.map(v => v * 255 | 0)})"></i>${p.label}</button>`).join('');
  const custom = () => { if (S.look === 'off' || S.look === 'custom') S.look = isDistressed() ? 'custom' : 'off'; };   // tweaking a look keeps it selected
  $$('.swatch').forEach(s => s.onclick = () => { S.distress.paper = s.dataset.paper; custom(); syncDistress(); requestRender(); drawLookThumbs(); });
  $('#htOn').onchange = e => { S.distress.htOn = e.target.checked; custom(); syncDistress(); requestRender(); };
  $$('#htStyleSeg button').forEach(b => b.onclick = () => { S.distress.htStyle = b.dataset.v; custom(); syncDistress(); requestRender(); });
  const live = (id, fn) => $('#d_' + id).addEventListener('input', e => { fn(+e.target.value); if (id !== 'amount') custom(); syncDistress(); requestRender(); });
  live('htSize', v => S.distress.htSize = htSizeFrom(v));
  live('htAngle', v => S.distress.htAngle = v);
  PCT.forEach(k => live(k, v => S.distress[k] = v / 100));
  syncDistress();
}
let lookTimer = 0;
function drawLookThumbs() {
  clearTimeout(lookTimer);
  lookTimer = setTimeout(() => {
    if (!S.base) return;
    if (trLock) return drawLookThumbs();
    // a square crop from the centre of the photo, rendered at a size where the screen is visible
    const SZ = 168;
    // a loupe: ~1:1.5 detail crop from the centre, rendered with the look's real parameters
    const cropSize = Math.min(SZ * 1.6, S.base.w, S.base.h);
    const span = cropSize / S.base.w, spanY = cropSize / S.base.h;
    const viewSq = [0.5 - span / 2, 0.5 - spanY / 2, 0.5 + span / 2, 0.5 + spanY / 2];
    for (const l of LOOKS) {
      const cv = document.querySelector(`.look[data-key="${l.key}"] canvas`);
      const dp = distressParams({ ...DISTRESS_OFF, ...l.d });
      TR.render(params({ distress: l.key === 'off' ? null : dp, view: viewSq }), SZ, SZ);
      const rail = document.querySelector(`#printRailList [data-key="${l.key}"] canvas`);
      for (const target of [cv, rail]) {
        target.width = SZ; target.height = SZ;
        target.getContext('2d').drawImage(thumbCanvas, 0, 0);
      }
    }
  }, 80);
}

// ---------------- mobile sheet ----------------
function bindSheetDrag() {
  const g = $('.grabber');
  let y0 = null;
  const head = $('#sheetHead');
  head.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointerup', e => {
    if (y0 == null) return;
    const dy = e.clientY - y0; y0 = null;
    if (Math.abs(dy) < 6) setSheet(!toolsOpen());
    else setSheet(dy < 0);
  });
  $('#viewToggle').onclick = () => setSheet(!toolsOpen());
  addEventListener('resize', () => { if (app.dataset.tab) setSheet(toolsOpen()); });
}

// ---------------- frame: a finishing border drawn over the finished picture ----------------
S.frame = { type: 'none', edge: true, caption: '' };
let frameSig = '';
function syncFrameOverlay(cssW, cssH, dpr) {
  const fc = $('#frameOverlay'); if (!fc) return;
  const show = S.frame.type !== 'none' && !S.zoom;
  fc.hidden = !show; if (!show) return;
  Object.assign(fc.style, { width: cssW + 'px', height: cssH + 'px' });   // centred over the photo, like the photo in its frame
  const w = Math.round(cssW * dpr), h = Math.round(cssH * dpr), sig = [w, h, S.frame.type, S.frame.edge, S.frame.caption].join('|');
  if (sig === frameSig) return; frameSig = sig;
  fc.width = w; fc.height = h; fc.getContext('2d').drawImage(renderFrame(S.frame, w, h), 0, 0);
}
function setFrame(patch) { Object.assign(S.frame, patch); frameSig = ''; requestRender(); renderDock(); renderFramePane(); }
// desktop: the frame choices and their settings in the inspector pane
function renderFramePane() {
  const host = $('#framePane'); if (!host) return;
  const chips = document.createElement('div'); chips.className = 'chips';
  for (const [v, label] of FRAMES) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.classList.toggle('on', S.frame.type === v); b.onclick = () => setFrame({ type: v }); chips.appendChild(b); }
  host.replaceChildren(chips, ...frameProps().map(p => dockControl(p, S.frame[p.key], v => { S.frame[p.key] = v; frameSig = ''; requestRender(); })));
}

// ---------------- export ----------------
function exportScale(limit = 8192) {
  const max = Math.min(R.maxSize, limit);
  let k = Math.min(1, max / Math.max(S.base.w, S.base.h));
  const areaCap = isIOS ? 12e6 : isMobile ? 16.7e6 : 80e6;   // iOS kills the page well before its canvas limit   // iOS Safari canvas limit is ~16.7 MP
  const area = S.base.w * S.base.h * k * k;
  if (area > areaCap) k *= Math.sqrt(areaCap / area);
  return { k, max: Math.max(S.base.w, S.base.h) * k };
}
let exportChain = Promise.resolve();
const exportIdle = () => exportChain.catch(() => {});
function renderEditedPhoto(readCanvas, limit) { return exportChain = exportIdle().then(() => renderEditedPhotoNow(readCanvas, limit)); }
async function renderEditedPhotoNow(readCanvas, limit) {
  const { k, max } = exportScale(limit);
  const base = S.base, tex = S.tex, styleComp = S.styleComp;
  const layersToRender = activeStyles();
  const settings = params({ compare: false, view: null });
  const w = scaledDimension(base.w, k), h = scaledDimension(base.h, k);
  const c = document.createElement('canvas');
  const ER = new BlendRenderer(c), temp = [];
  const own = x => (temp.push(x), x);
  try {
    ER.setBase(k < 1 ? own(downscale(base.src, base.w, base.h, max)) : base.src, base.w, base.h);
    if (stockImg) ER.setPaperStock(stockImg, stockMean);
    if (wearImg) ER.setWearSource(wearImg);
    if (layersToRender.length) {
      const layers = [];
      for (const l of layersToRender) {
        const big = l.canvas && (isMobile || Math.max(l.canvas.width, l.canvas.height) >= Math.max(w, h) - 2);   // phones reuse the preview layers: rebuilding them at full size runs out of memory
        const layer = big ? null : await makeStyle(l, base, Math.max(w, h)).catch(() => null);
        if (layer) temp.push(layer);
        if (layer || l.canvas) layers.push({ ...l, canvas: layer || l.canvas });
      }
      if (layers.length) {
        ER.setStyle(own(flattenStyles(layers, base.src, w, h)));
        settings.style = { mode: modeByKey('normal').id, opacity: 1 };
      } else if (styleComp) ER.setStyle(styleComp);
    }
    if (tex) {
      const tmax = Math.min(8192, ER.maxSize);
      ER.setTexture(Math.max(tex.w, tex.h) > tmax ? downscale(tex.src, tex.w, tex.h, tmax) : tex.src, tex.w, tex.h, tex.levels);
    }
    ER.render(settings, w, h);
    if (S.frame.type === 'none') return await readCanvas(c);
    const fc = own(document.createElement('canvas')); fc.width = w; fc.height = h;
    const fx = fc.getContext('2d'); fx.drawImage(c, 0, 0); fx.drawImage(own(renderFrame(S.frame, w, h)), 0, 0);
    return await readCanvas(fc);
  } finally {
    ER.gl.getExtension('WEBGL_lose_context')?.loseContext();
    for (const t of temp) t.width = t.height = 0;
    c.width = c.height = 0;
  }
}

async function exportImage() {
  const type = S.format === 'png' ? 'image/png' : 'image/jpeg';
  const name = `${S.base.name}-mottle.${S.format === 'png' ? 'png' : 'jpg'}`;
  const quality = S.quality;
  const blob = await renderEditedPhoto(c => new Promise(r => c.toBlob(r, type, quality)));
  if (!blob) throw new Error('Image encoding failed');
  // hosted inside a Claude artifact: the sandboxed frame saves through the downloads capability
  if (window.claude?.use) {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); toast(`Saved ${name}`); }
      catch (e) { if (e?.code !== 'declined') toast('Couldn’t save here. Open the app in a browser to export.'); }
      return;
    }
  }
  const file = new File([blob], name, { type });
  // phones: returned to the Export panel, which shares it on the next tap
  if (isMobile && navigator.canShare?.({ files: [file] })) return file;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(`Saved ${name}`);
}

// seamless tile resampled to a power-of-two square (needed for mipmapped, repeating sampling in WebGL1)
function squareCrop(src, w, h, S) {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, S, S);   // whole seamless tile, resampled: stays seamless under REPEAT
  return c;
}
// Histogram-equalize a scanned surface into a uniform 0..1 mask, so "cover the top x%"
// thresholds in the shader map directly to how much of the print is affected.
function equalize(c) {
  const ctx = c.getContext('2d'), img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
  const hist = new Uint32Array(256), n = d.length / 4;
  const L = new Uint8Array(n);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) { L[j] = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) | 0; hist[L[j]]++; }
  const cdf = new Float32Array(256); let acc = 0;
  for (let i = 0; i < 256; i++) { acc += hist[i]; cdf[i] = acc / n; }
  for (let i = 0, j = 0; i < d.length; i += 4, j++) { const v = cdf[L[j]] * 255; d[i] = d[i + 1] = d[i + 2] = v; }
  ctx.putImageData(img, 0, 0);
  return c;
}

// ---------------- boot ----------------
let stockImg = null, stockMean = 0.85, wearImg = null;
async function loadPrintSources() {
  try {
    stockImg = await getPaperStock();
    stockMean = texLevels(stockImg, stockImg.naturalWidth, stockImg.naturalHeight).levels[1];
    [R, TR, LR].forEach(r => r?.setPaperStock(stockImg, stockMean));
    const w = await getPreset('stucco');               // real, isotropic scanned surface drives ink wear and grit
    wearImg = equalize(squareCrop(w.src, w.w, w.h, 1024));
    [R, TR, LR].forEach(r => r?.setWearSource(wearImg));
    requestRender(); drawLookThumbs(); buildHero();
  } catch (e) { console.warn('print sources unavailable', e); }
}

// Empty-state hero: the sample photo rendered by the real engine, before and after.
async function buildHero() {
  const fig = $('#hero'), d = LIBRARY?.demo;
  if (!fig || !d || S.base) return;
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = d.file; });
    const tex = await getPreset('foxed-paper');
    const W = 960, H = 720;                                   // 4:3 centre crop, matches the figure
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const base = document.createElement('canvas'); base.width = W; base.height = H;
    base.getContext('2d').drawImage(img, (W - img.naturalWidth * k) / 2, (H - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
    const glc = document.createElement('canvas'), HR = new BlendRenderer(glc);
    HR.setBase(base, W, H);
    HR.setTexture(downscale(tex.src, tex.w, tex.h, 1024), tex.w, tex.h, texLevels(tex.src, tex.w, tex.h).levels);
    if (stockImg) HR.setPaperStock(stockImg, stockMean);
    if (wearImg) HR.setWearSource(wearImg);
    const look = LOOKS.find(l => l.key === 'archive');
    const p = { mode: modeByKey('multiply').id, opacity: 0.85, scale: 1.6, rotation: 0, contrast: 0, brightness: 0, invert: false, flip: false,
      fill: 'pattern', offsetX: 0, offsetY: 0, neutral: true, compare: false, view: null, distress: distressParams({ ...DISTRESS_OFF, ...look.d }) };
    const paint = (id, over) => { HR.render({ ...p, ...over }, W, H); const c = $(id); c.width = W; c.height = H; c.getContext('2d').drawImage(glc, 0, 0); };
    paint('#heroBefore', { compare: true });
    paint('#heroAfter', {});
    HR.gl.getExtension('WEBGL_lose_context')?.loseContext();
    fig.classList.add('ready', 'intro');
    fig.addEventListener('animationend', () => fig.classList.remove('intro'), { once: true });
    const move = e => { const r = fig.getBoundingClientRect(); fig.classList.remove('intro');
      fig.style.setProperty('--x', `${Math.min(96, Math.max(4, (e.clientX - r.left) / r.width * 100))}%`); };
    fig.addEventListener('pointerdown', e => { move(e); fig.setPointerCapture(e.pointerId); fig.onpointermove = move; });
    fig.addEventListener('pointerup', () => { fig.onpointermove = null; });
    fig.addEventListener('pointercancel', () => { fig.onpointermove = null; });
    if (matchMedia('(hover: hover)').matches) fig.addEventListener('mousemove', e => { if (!fig.onpointermove) move(e); });
  } catch (e) { console.warn('hero unavailable', e); fig.hidden = true; }
}
// ---------------- edit: crop and basic edits, baked into the photo that textures, looks and styles build on ----------------
const EDIT0 = { aspect: 'orig', rot: 0, flip: false, zoom: 0, panx: 0, pany: 0, exp: 0, con: 0, sat: 0, warm: 0 };
S.edit = { ...EDIT0 };
const EDIT_SLIDERS = ['zoom', 'exp', 'con', 'sat', 'warm'];
function syncEditUI() {
  EDIT_SLIDERS.forEach(k => { const i = $('#e_' + k); i.value = S.edit[k]; $('#e_' + k + 'Val').textContent = S.edit[k]; setRangeFill(i); });
  $$('#cropAspect button').forEach(b => { const on = b.dataset.v === String(S.edit.aspect); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
  $('#cropFlip').classList.toggle('on', S.edit.flip);
  syncCropPosition();
}
function resetEditState() { S.edit = { ...EDIT0 }; clearTimeout(editTimer); syncEditUI(); }
let editTimer = 0;
function editSoon(delay = 140) { clearTimeout(editTimer); editTimer = setTimeout(applyEdit, delay); }
function bindEdit() {
  for (const key of EDIT_SLIDERS) {
    const slider = $('#e_' + key);
    slider.addEventListener('input', () => {
      S.edit[key] = slider.valueAsNumber;
      $('#e_' + key + 'Val').textContent = slider.value;
      setRangeFill(slider);
      if (key === 'zoom') syncCropPosition();
      editSoon();
    });
    slider.addEventListener('change', () => editSoon(0));
  }
  $$('#cropAspect button').forEach(b => b.onclick = () => { S.edit.aspect = b.dataset.v === 'orig' ? 'orig' : +b.dataset.v; S.edit.panx = S.edit.pany = 0; syncEditUI(); editSoon(0); });
  $('#cropRotate').onclick = () => { S.edit.rot = (S.edit.rot + 90) % 360; syncEditUI(); editSoon(0); };
  $('#cropFlip').onclick = () => { S.edit.flip = !S.edit.flip; syncEditUI(); editSoon(0); };
  $('#editReset').onclick = () => { resetEditState(); editSoon(0); };
  $('#cropAnchor').append(cropPositionControl(() => { syncEditUI(); editSoon(0); }));
  syncEditUI();
}
function editCrop() {
  const { w, h } = S.orig;
  const e = S.edit;
  const [RW, RH] = e.rot % 180 ? [h, w] : [w, h];
  const ratio = e.aspect === 'orig' ? RW / RH : e.aspect;
  const zoom = 1 - e.zoom / 100 * 0.7;
  const cw = Math.min(RW, RH * ratio) * zoom;
  return { RW, RH, cw, ch: cw / ratio };
}

function applyEdit() {
  const o = S.orig; if (!o) { toast('Add a photo first'); return; }
  const e = S.edit;
  const plain = e.aspect === 'orig' && !e.rot && !e.flip && !e.zoom && !e.exp && !e.con && !e.sat && !e.warm;
  if (plain) { if (S.base.src !== o.src) setPhoto(o.src, o.w, o.h, o.name, true); return; }
  const { RW, RH, cw, ch } = editCrop();
  const cx = RW / 2 + e.panx / 100 * (RW - cw) / 2, cy = RH / 2 + e.pany / 100 * (RH - ch) / 2;
  const k = Math.min(1, 4096 / Math.max(cw, ch)), W = scaledDimension(cw, k), H = scaledDimension(ch, k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
  x.scale(k, k); x.translate(-(cx - cw / 2), -(cy - ch / 2));
  x.translate(RW / 2, RH / 2); x.rotate(e.rot * Math.PI / 180); if (e.flip) x.scale(-1, 1);
  x.drawImage(o.src, -o.w / 2, -o.h / 2);
  if (e.exp || e.con || e.sat || e.warm) {
    const img = x.getImageData(0, 0, W, H), d = img.data, ex = 2 ** (e.exp / 100), ct = 1 + e.con / 100, wm = e.warm / 100 * 0.12, sa = 1 + e.sat / 100;
    const lut = m => Uint8ClampedArray.from({ length: 256 }, (_, v) => ((((v / 255) * ex * m - 0.5) * ct + 0.5) * 255));
    const LR = lut(1 + wm), LG = lut(1), LB = lut(1 - wm);
    for (let p = 0; p < d.length; p += 4) {
      let r = LR[d[p]], g = LG[d[p + 1]], b = LB[d[p + 2]];
      if (sa !== 1) { const l = 0.3 * r + 0.59 * g + 0.11 * b; r = l + (r - l) * sa; g = l + (g - l) * sa; b = l + (b - l) * sa; }
      d[p] = r; d[p + 1] = g; d[p + 2] = b;
    }
    x.putImageData(img, 0, 0);
  }
  setPhoto(c, W, H, o.name, true);
}

// ---------------- double tap any slider to put it back ----------------
const rangeResets = {};
function resetRange(el) {
  if (el.id === 'hudOpacity') { const src = hudSource(hudActiveControl || 'opacity'); if (src && src !== el) { resetRange(src); syncHud(); } return; }
  if (rangeResets[el.id]) { rangeResets[el.id](); return; }
  const def = el.dataset.def ?? el.getAttribute('value') ?? el.defaultValue;
  if (def == null || def === '' || String(el.value) === String(def)) return;
  el.value = def; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
}
{ let last = { el: null, t: 0, x: 0 };
  document.addEventListener('pointerup', e => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || el.type !== 'range' || el.id === 'hudOpacity') return;
    const now = performance.now();
    if (last.el === el && now - last.t < 350 && Math.abs(e.clientX - last.x) < 28) { last.el = null; resetRange(el); return; }
    last = { el, t: now, x: e.clientX };
  }, true);
}

// ---------------- phone dock: Edit and Styles as a strip of cards, the chosen card's control above ----------------
const dockSel = { edit: 'aspect', styles: 'opacity' };
const ICON = {
  aspect: '<path d="M7 3v12.5A1.5 1.5 0 0 0 8.5 17H21"/><path d="M3 7h12.5A1.5 1.5 0 0 1 17 8.5V21"/>',
  anchor: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5M10.5 8v5"/>',
  rot: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/>',
  flip: '<path d="M12 3v18"/><path d="M9 7 4 17h5zM15 7l5 10h-5z"/>',
  exp: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',
  con: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
  sat: '<path d="M12 3.5s6 6.6 6 10.5a6 6 0 0 1-12 0c0-3.9 6-10.5 6-10.5z"/>',
  warm: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
  reset: '<path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="m8 5-4 4 4 4"/>',
};
const signed = v => (v > 0 ? '+' : '') + v;
const ASPECTS = [['orig', 'Original'], ['1', '1:1'], ['0.8', '4:5'], ['1.5', '3:2'], ['1.7778', '16:9'], ['0.5625', '9:16']];
function anchorButtons(after) {
  const out = [];
  for (const y of [-100, 0, 100]) for (const x of [-100, 0, 100]) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.x = x; b.dataset.y = y;
    b.setAttribute('aria-label', `${['Top', 'Middle', 'Bottom'][(y + 100) / 100]} ${['left', 'centre', 'right'][(x + 100) / 100]}`);
    b.classList.toggle('on', S.edit.panx === x && S.edit.pany === y);
    b.onclick = () => { S.edit.panx = x; S.edit.pany = y; after(); };
    out.push(b);
  }
  return out;
}
function cropPositionControl(onChange) {
  const control = document.createElement('div');
  control.className = 'crop-position';
  const hint = document.createElement('p');
  hint.className = 'caption';
  const grid = document.createElement('div');
  grid.className = 'anchor-grid';
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Crop position');
  grid.append(...anchorButtons(onChange));
  control.append(hint, grid);
  return control;
}

function syncCropPosition() {
  const crop = S.orig ? editCrop() : null;
  const canMoveX = crop && crop.RW - crop.cw >= 1;
  const canMoveY = crop && crop.RH - crop.ch >= 1;
  for (const control of $$('.crop-position')) {
    const grid = control.querySelector('.anchor-grid');
    grid.hidden = !canMoveX && !canMoveY;
    control.querySelector('.caption').textContent = grid.hidden ? 'Zoom in or choose a crop to move the frame.' : 'Crop position';
    for (const button of grid.children) {
      const x = Number(button.dataset.x), y = Number(button.dataset.y);
      button.hidden = (!canMoveX && x !== 0) || (!canMoveY && y !== 0);
      const selected = x === (canMoveX ? S.edit.panx : 0) && y === (canMoveY ? S.edit.pany : 0);
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    grid.classList.toggle('one-column', !canMoveX);
  }
}

const EDIT_TOOLS = [
  { id: 'aspect', label: 'Crop', type: 'chips', options: ASPECTS, get: () => String(S.edit.aspect), set: v => { S.edit.aspect = v === 'orig' ? 'orig' : +v; S.edit.panx = S.edit.pany = 0; },
    show: () => ASPECTS.find(a => a[0] === String(S.edit.aspect))?.[1] || '' },
  { id: 'zoom', label: 'Zoom', type: 'range', min: 0, max: 100, def: 0, show: () => S.edit.zoom ? S.edit.zoom + '%' : '' },
  { id: 'anchor', label: 'Position', type: 'anchor', show: () => (S.edit.panx || S.edit.pany) ? 'Moved' : '' },
  { id: 'rot', label: 'Rotate', type: 'action', run: () => { S.edit.rot = (S.edit.rot + 90) % 360; }, show: () => S.edit.rot ? S.edit.rot + '°' : '' },
  { id: 'flip', label: 'Flip', type: 'action', run: () => { S.edit.flip = !S.edit.flip; }, show: () => S.edit.flip ? 'On' : '' },
  { id: 'exp', label: 'Exposure', type: 'range', min: -100, max: 100, def: 0 },
  { id: 'con', label: 'Contrast', type: 'range', min: -100, max: 100, def: 0 },
  { id: 'sat', label: 'Saturation', type: 'range', min: -100, max: 100, def: 0 },
  { id: 'warm', label: 'Warmth', type: 'range', min: -100, max: 100, def: 0 },
  { id: 'reset', label: 'Reset', type: 'action', run: () => resetEditState() },
];
// switch elements on and off one by one; value holds the ones turned off
function partsChips(c, value, set) {
  const row = document.createElement('div'); row.className = 'chips parts-chips'; row.setAttribute('aria-label', c.label);
  partOptions(c, styleOpts[styleEdit] || {}).forEach(([id, text]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    const enabled = !value?.[id]; b.classList.toggle('on', enabled); b.setAttribute('aria-pressed', String(enabled));
    b.onclick = () => set({ ...(value || {}), [id]: enabled });
    row.appendChild(b);
  });
  return row;
}
// one control: range, chips, toggle, text or the crop position grid
function dockControl(c, value, set) {
  const w = document.createElement('div'); w.className = 'dock-ctl';
  if (c.type === 'range') {
    w.innerHTML = '<div class="dock-head"><span></span><output></output></div><input type="range">';
    w.querySelector('span').textContent = c.label;
    const i = w.querySelector('input'), o = w.querySelector('output');
    i.min = c.min ?? 0; i.max = c.max ?? 100; i.value = value; i.dataset.def = c.def ?? 0; if ((c.min ?? 0) < 0) i.classList.add('centered');
    i.setAttribute('aria-label', c.label);
    const show = () => { o.textContent = c.fmt ? c.fmt(+i.value) : ((c.min ?? 0) < 0 ? signed(+i.value) : i.value + (c.pct ? '%' : '')); setRangeFill(i); };
    show(); i.addEventListener('input', () => { show(); set(+i.value, false); });
  } else if (c.type === 'chips') {
    const row = document.createElement('div'); row.className = 'chips'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', c.label);
    c.options.forEach(([v, text]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
      const selected = String(value) === v;
      b.classList.toggle('on', selected); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(selected));
      b.onclick = () => set(v, true); row.appendChild(b); });
    w.appendChild(row);
  } else if (c.type === 'toggle') {
    w.innerHTML = '<label class="row-toggle flat"><div><div class="row-title"></div></div><input type="checkbox" class="switch"></label>';
    w.querySelector('.row-title').textContent = c.label;
    const i = w.querySelector('input'); i.checked = !!value; i.onchange = () => set(i.checked, true);
  } else if (c.type === 'parts') {
    w.appendChild(partsChips(c, value, v => set(v, true)));
  } else if (c.type === 'labels') {
    const fields = document.createElement('div');
    fields.className = 'vision-label-fields';
    w.appendChild(fields);
  } else if (c.type === 'text') {
    const i = document.createElement('input'); i.type = 'text'; i.className = 'text-field'; i.maxLength = 160; i.autocomplete = 'off'; i.spellcheck = false;
    i.value = value || ''; i.placeholder = c.placeholder || c.label; i.addEventListener('input', () => set(i.value, false)); w.appendChild(i);
  } else if (c.type === 'anchor') {
    w.appendChild(cropPositionControl(() => set(null, true)));
  }
  return w;
}
function dockCard(id, label, icon, val, on) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'dock-card' + (on ? ' on' : ''); b.dataset.id = id;
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span></span><small></small>`;
  b.querySelector('span').textContent = label; b.querySelector('small').textContent = val || '';
  return b;
}
// Edit and Styles: presets on the right rail, their settings in the Looks control island
const HUD_ICON = {
  parts: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><path d="M14 16.5l2 2 4-4"/>',
  opacity: '<path d="M12 3C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-12Z"/><path d="M5 15h14"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5M10.5 8v5"/>',
  anchor: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>',
  exp: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  con: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none"/>',
  sat: '<path d="M12 3.5s6 6.6 6 10.5a6 6 0 0 1-12 0c0-3.9 6-10.5 6-10.5z"/><path d="M12 9v9"/>',
  warm: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
  bloom: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2 2.5"/>',
  soft: '<circle cx="12" cy="12" r="7" opacity=".45"/><circle cx="12" cy="12" r="4"/>',
  palette: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><circle cx="12" cy="16" r="3"/>',
  color: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><circle cx="12" cy="16" r="3"/>',
  density: '<path d="M5 5h3v3H5zM11 5h3v3h-3zM17 5h2v3h-2zM5 11h3v3H5zM11 11h3v3h-3zM5 17h3v2H5z"/>',
  ink: '<path d="M12 3C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-12Z"/>',
  grid: '<path d="M4 8h16M4 16h16M8 4v16M16 4v16"/>',
  amount: '<circle cx="8" cy="10" r="4"/><circle cx="16" cy="14" r="3"/><circle cx="15" cy="6" r="1.5"/>',
  bleed: '<path d="M6 4h12v6c0 2-2 2-2 4s1 3 1 5M10 10c0 2-1 3-1 6"/>',
  letters: '<path d="M5 19 10 5h1l5 14M7 14h7"/><path d="M17 15h3"/>',
  look: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',
  backdrop: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/>',
  closeups: '<rect x="3" y="3" width="11" height="11" rx="1"/><circle cx="16.5" cy="16.5" r="4"/><path d="m19.5 19.5 2 2"/>',
  labels: '<path d="M5 6h14M12 6v13M9 19h6"/>',
  title: '<path d="M5 6h14M12 6v13M9 19h6"/>',
  recheck: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5l1.8 1.8 3.3-3.5"/>',
  shuffle: '<path d="M4 7h3.5c2 0 3 1 4.2 2.8l1.6 2.4C14.5 15.5 17 17 18 17h2M4 17h3.5c1.3 0 2.2-.5 3-1.4M14 7.6c.8-.4 1.8-.6 4-.6h2M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
  remove: '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
};
const EDIT_PROPS = [
  { id: 'exp', label: 'Exposure', type: 'range', signed: true }, { id: 'con', label: 'Contrast', type: 'range', signed: true },
  { id: 'sat', label: 'Saturation', type: 'range', signed: true }, { id: 'warm', label: 'Warmth', type: 'range', signed: true },
  { id: 'zoom', label: 'Zoom', type: 'range' }, { id: 'anchor', label: 'Position', type: 'anchor' },
];
function customProps() {
  if (app.dataset.tab === 'edit') return EDIT_PROPS;
  if (app.dataset.tab === 'frame') return frameProps();
  return styleProps();
}
const frameProps = () => [
    ...(S.frame.type === 'film' ? [{ id: 'fedge', key: 'edge', frame: true, label: 'Edge print', type: 'toggle' }] : []),
    ...(S.frame.type === 'instant' ? [{ id: 'fcap', key: 'caption', frame: true, label: 'Caption', type: 'text', placeholder: 'Written on the print' }] : [])];
function styleProps() {
  const l = editLayer(); if (!l) return [];
  const def = styleDef(l.key);
  return [
    def.key === 'vision'
      ? { id: 'recheck', label: 'Recheck Vision', type: 'action', run: recheckVision }
      : { id: 'shuffle', label: `Shuffle ${def.label}`, type: 'action', run: shuffleStyle },
    { id: 'remove', label: `Remove ${def.label}`, type: 'action', run: () => removeStyle(def.key) },
    { id: 'opacity', label: 'Intensity', type: 'range' }, ...def.controls.filter(c => (!c.looks || c.looks.includes(styleOpts[def.key].look)) && (c.type !== 'parts' || partOptions(c, styleOpts[def.key]).length)),
  ];
}
function customValue(p) {
  if (p.frame) return S.frame[p.key];
  if (app.dataset.tab === 'edit') return null;
  return styleOpts[styleEdit][p.id];
}
function customSet(p, v, rebuild) {
  if (p.frame) { S.frame[p.key] = v; frameSig = ''; requestRender(); return; }
  if (app.dataset.tab === 'edit') { syncEditUI(); editSoon(0); return; }
  const o = styleOpts[styleEdit]; o[p.id] = v; if (p.sets?.[v]) Object.assign(o, p.sets[v]);
  rebuildStyle(styleEdit, p.type === 'text' ? 450 : 0);
  if (rebuild) { renderStyleControls(); syncCustomHud(true); }
}
function syncCustomHud(force = false) {
  const on = customHud(), box = $('#customHudControls'), alt = $('#hudAlt');
  box.hidden = !on;
  if (!on) { alt.hidden = true; $('.hud-slider').hidden = $('#hudReadout').hidden = false; return; }
  const props = customProps();
  const sig = app.dataset.tab + '|' + (styleEdit || '') + '|' + props.map(p => p.id).join();
  if (box.dataset.sig !== sig) {
    box.dataset.sig = sig; box.replaceChildren();
    box.scrollLeft = 0;
    for (const p of props) {
      const b = document.createElement('button'); b.type = 'button';
      if (p.type === 'action') { b.dataset.action = p.id; b.onclick = p.run; } else { b.dataset.control = p.id; b.setAttribute('aria-controls', 'hudEditor'); }
      b.setAttribute('aria-label', p.label); b.title = p.label;
      b.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">${HUD_ICON[p.id] || HUD_ICON.dot}</svg>`;
      box.appendChild(b);
    }
  }
  const p = props.find(p => p.id === hudActiveControl && p.type !== 'action') || props.find(p => p.type !== 'action');
  $('#hudEditor').hidden = !p;
  if (!p) return;
  if (p.id !== hudActiveControl) { hudActiveControl = p.id; syncHud(); return; }
  $$('#customHudControls button[data-control]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.control === p.id)));
  const isRange = p.type === 'range';
  $('.hud-slider').hidden = $('#hudReadout').hidden = !isRange; alt.hidden = isRange;
  syncVisionRecheck();
  if (!isRange) {
    const key = sig + '|' + p.id;
    if (force || alt.dataset.key !== key) {
      alt.dataset.key = key;
      const focused = alt.contains(document.activeElement) ? document.activeElement.textContent : '';
      alt.replaceChildren(dockControl(p, customValue(p), (v, rebuild) => customSet(p, v, rebuild)));
      if (focused) Array.from(alt.querySelectorAll('button')).find(b => b.textContent === focused)?.focus({ preventScroll: true });
    }
    if (p.type === 'labels') syncVisionLabelFields();
    if (p.type === 'anchor') syncCropPosition();
  }
}
function aspectThumb(v) {
  const r = v === 'orig' ? (S.orig ? S.orig.w / S.orig.h : 1.5) : +v, w = r >= 1 ? 26 : 26 * r, h = r >= 1 ? 26 / r : 26;
  return `<span class="rt-thumb aspect-thumb"><i style="width:${w | 0}px;height:${h | 0}px"></i></span>`;
}
function renderDock() {
  if (app.dataset.tab === 'edit') {
    const list = $('#editRailList'); list.replaceChildren();
    const item = (html, label, on, onclick) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rail-item edit-tool' + (on ? ' on' : '');
      b.innerHTML = html + '<span class="rt-label"></span>'; b.querySelector('.rt-label').textContent = label; b.onclick = onclick; list.appendChild(b); };
    for (const [v, label] of ASPECTS) item(aspectThumb(v), label, String(S.edit.aspect) === v, () => { S.edit.aspect = v === 'orig' ? 'orig' : +v; S.edit.panx = S.edit.pany = 0; syncEditUI(); editSoon(0); renderDock(); });
    const act = (id, label, on, run) => item(`<span class="rt-thumb"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg></span>`, label, on, () => { run(); syncEditUI(); editSoon(0); renderDock(); });
    act('rot', S.edit.rot ? `Rotate ${S.edit.rot}°` : 'Rotate', false, () => { S.edit.rot = (S.edit.rot + 90) % 360; });
    act('flip', 'Flip', S.edit.flip, () => { S.edit.flip = !S.edit.flip; });
    act('reset', 'Reset', false, () => resetEditState());
  }
  if (app.dataset.tab === 'frame') {
    const list = $('#editRailList'); list.replaceChildren();
    for (const [v, label] of FRAMES) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rail-item edit-tool' + (S.frame.type === v ? ' on' : '');
      b.innerHTML = `<span class="rt-thumb"><span class="frame-thumb ft-${v}"></span></span><span class="rt-label"></span>`;
      b.querySelector('.rt-label').textContent = label; b.onclick = () => setFrame({ type: v }); list.appendChild(b);
    }
  }
  syncHud();
}
addEventListener('resize', () => renderDock());

buildModeGrid();
buildSources();
loadMyTextures();
const layouts = initLayouts({
  decode, downscale,
  hasEdit: () => !!S.base,
  captureEdit: () => renderEditedPhoto(c => downscale(c, c.width, c.height, LAYOUT_SOURCE_SIZE), LAYOUT_SOURCE_SIZE),
});
bind();
bindHudSizing();
initWelcome();
initShare();
syncControls();
renderSuggestion(null);
requestAnimationFrame(() => $$('.segmented').forEach(layoutSeg));
$$('input[type=range]').forEach(setRangeFill);
loadLibrary().then(() => {
  buildPresetGrid(); buildCredits(); loadPrintSources();
  if (LIBRARY?.demo) { const i = new Image(); i.onload = () => { if (!S.base) drawStyleThumbs(i, i.naturalWidth, i.naturalHeight); }; i.src = LIBRARY.demo.file; }
  $('#btnDemo').hidden = !LIBRARY?.demo;
}, () => { $('#btnDemo').hidden = true; });

const isDev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !location.search.includes('sw=1');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  if (isDev) navigator.serviceWorker.getRegistrations().then(rs => rs.filter(r => r.scope === new URL('./', location.href).href).forEach(r => r.unregister()));
  else addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

