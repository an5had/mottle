import { BlendRenderer } from './renderer.js';
import { MODE_GROUPS, MODES, modeByKey } from './modes.js';
import { PRESETS, LIBRARY, loadLibrary, getPreset, getThumb, getPaperStock } from './textures.js';
import { stats, suggest } from './analyze.js';
import { initWelcome } from './welcome.js';
import { initShare } from './share.js';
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
  offsetX: S.offsetX, offsetY: S.offsetY, neutral: S.neutral, compare: S.compare, distress: distressParams(), view: S.view, ...over,
});

// ---------------- helpers ----------------
function downscale(src, w, h, max) {
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
async function decode(file) {
  try { const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); return { src: bmp, w: bmp.width, h: bmp.height }; }
  catch {
    const url = URL.createObjectURL(file);
    const img = new Image(); img.src = url; await img.decode();
    return { src: img, w: img.naturalWidth, h: img.naturalHeight };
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
  const k = Math.min(wrap.width / S.base.w, wrap.height / S.base.h);
  const cssW = Math.max(1, Math.floor(S.base.w * k)), cssH = Math.max(1, Math.floor(S.base.h * k));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pw, ph;
  if (S.zoom) {
    const z = S.zoom.z, hw = 0.5 / z;
    S.zoom.cx = Math.min(1 - hw, Math.max(hw, S.zoom.cx)); S.zoom.cy = Math.min(1 - hw, Math.max(hw, S.zoom.cy));
    S.view = [S.zoom.cx - hw, S.zoom.cy - hw, S.zoom.cx + hw, S.zoom.cy + hw];
    pw = Math.round(cssW * dpr); ph = Math.round(cssH * dpr);
  } else {
    S.view = null;
    pw = Math.min(S.base.pw, Math.round(cssW * dpr)); ph = Math.round(pw * S.base.h / S.base.w);
  }
  view.style.width = cssW + 'px'; view.style.height = cssH + 'px';
  R.render(params(), pw, ph);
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
function cssFit() {
  const wrap = $('#canvasWrap').getBoundingClientRect();
  return Math.min(wrap.width / S.base.w, wrap.height / S.base.h) * S.base.w;
}
// Toggle a true 1:1 view (one image pixel per screen pixel) at the tapped point.
function toggleZoom(clientX, clientY) {
  if (!S.base) return;
  if (S.zoom) { S.zoom = null; $('#zoomBadge').classList.remove('on'); requestRender(); return; }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const z = Math.max(2, S.base.w / (cssFit() * dpr));
  const r = view.getBoundingClientRect();
  // make sure the preview has real pixels to show
  const maxUp = Math.min(R.maxSize, isMobile ? 4096 : 8192);
  if (S.base.pw < Math.min(S.base.w, maxUp)) {
    const hi = downscale(S.base.src, S.base.w, S.base.h, maxUp);
    R.setBase(hi, S.base.w, S.base.h); S.base.pw = hi.width; S.base.prev = hi;
  }
  S.zoom = { z, cx: (clientX - r.left) / r.width, cy: (clientY - r.top) / r.height };
  $('#zoomBadge').textContent = Math.round(z * dpr * cssFit() / S.base.w * 100) + '%';
  $('#zoomBadge').classList.add('on');
  requestRender();
}

// ---------------- photo ----------------
async function loadPhoto(file) {
  const { src, w, h } = await decode(file);
  setPhoto(src, w, h, (file.name || 'photo').replace(/\.[^.]+$/, ''));
}
async function loadDemo() {
  const d = LIBRARY?.demo; if (!d) return;
  const btn = $('#btnDemo'); btn.disabled = true;
  try { const blob = await (await fetch(d.file)).blob(); await loadPhoto(new File([blob], 'colorado-highsmith.webp', { type: blob.type })); }
  finally { btn.disabled = false; }
}
function setPhoto(src, w, h, name) {
  S.zoom = null; $('#zoomBadge').classList.remove('on');
  const prev = downscale(src, w, h, Math.min(isMobile ? 2048 : 2560, R.maxSize));
  R.setBase(prev, w, h);
  const small = downscale(src, w, h, isMobile ? 768 : 1024);
  TR.setBase(small, w, h);
  S.base = { src, w, h, pw: prev.width, prev, name };
  S.recs = null; buildRail();
  const s64 = downscale(src, w, h, 64);
  const d64 = s64.getContext('2d').getImageData(0, 0, s64.width, s64.height).data;
  S.base.stats = stats(d64);
  let warm = 0; for (let i = 0; i < d64.length; i += 4) warm += (d64[i] - d64[i + 2]) / 255;
  S.base.stats.warmth = warm / (d64.length / 4);
  S.base.thumbW = small.width; S.base.thumbH = small.height;
  app.dataset.state = S.tex ? 'ready' : 'photo';
  if (!S.tex) { switchTab('texture'); toast('Now pick a texture'); }
  requestRender();
  refreshAnalysis(true);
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
    const W = 96, H = Math.max(8, Math.round(96 * base.h / base.w));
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
      const PW = 240, PH = 300, sw = Math.round(PH * base.w / base.h);
      TR.render(params({ ...over, mode: modeByKey(best.key).id, opacity: best.opacity, compare: false }), sw, PH);
      const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
      cv.getContext('2d').drawImage(thumbCanvas, (PW - sw) / 2, 0);
      const T = texProfileFor(p.key, t);
      const { score, reasons } = scoreTexture(P, T, best);
      cands.push({ key: p.key, p, group: p.group, T, best, cv, score, reasons });
    }
    if (S.tex) TR.setTexture(downscale(S.tex.src, S.tex.w, S.tex.h, 512), S.tex.w, S.tex.h, S.tex.levels); else TR.clearTexture();
    if (token !== texSugToken) return;
    base.cands = cands;
  }
  const picks = recommend(P, base.cands, { k: 5, shuffle: sugShuffle });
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
    b.innerHTML = `<span class="rt-thumb">${railThumb(key)}</span><span class="rt-label">${label}</span>`;
    b.onclick = () => { onPick(); if (rec) toast(`<b>${label}</b> · ${whyFor(rec)}`); };
    return b;
  };
  list.innerHTML = '';
  if (recs.length) list.insertAdjacentHTML('beforeend', '<span class="rail-title">For you</span>');
  recs.forEach(r => list.appendChild(item(r.key, r.p.label, () => selectPreset(r.p), r)));
  if (recs.length) list.insertAdjacentHTML('beforeend', '<span class="rail-rule"></span>');
  PRESETS.filter(p => !recKeys.has(p.key)).forEach(p => list.appendChild(item(p.key, p.label, () => selectPreset(p))));
  const mine = [...document.querySelectorAll('#myGrid .tex:not(.tex-add)')];
  if (mine.length) list.insertAdjacentHTML('beforeend', '<span class="rail-rule"></span>');
  mine.forEach(t => list.appendChild(item(t.dataset.key, t.querySelector('.tex-label').textContent, () => t.click())));
  list.insertAdjacentHTML('beforeend', `<label class="rail-item rail-add" for="fileTexture" role="button"><span class="rt-thumb">${PLUS}</span><span class="rt-label">Import</span></label>
    <button class="rail-item rail-none" id="railNone"><span class="rt-thumb">${XICO}</span><span class="rt-label">None</span></button>`);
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
  $$('.tex, .sug-card, .rail-item').forEach(t => t.classList.toggle('on', !!k && t.dataset.key === k));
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
  const { src, w, h } = await getPreset(p.key);
  document.querySelector(`.tex[data-key="${p.key}"]`)?.classList.remove('loading');
  if (tok !== selectToken) return;
  setTexture(src, w, h, { key: p.key, name: p.label, defScale: p.scale, fill: p.fill, seamless: p.fill === 'pattern' });
}

// ---------------- analysis + thumbnails ----------------
let analysisTimer = 0, autoApplyNext = false;
function refreshAnalysis(autoApply = false) {
  if (autoApply) autoApplyNext = true;
  clearTimeout(analysisTimer);
  $('#suggest').classList.add('thinking');
  analysisTimer = setTimeout(runAnalysis, 140);
}
function runAnalysis() {
  if (trLock) { analysisTimer = setTimeout(runAnalysis, 150); return; }
  $('#suggest').classList.remove('thinking');
  if (!S.base || !S.tex) { renderSuggestion(null); drawModeThumbs(); return; }
  const W = 160, H = Math.max(8, Math.round(160 * S.base.h / S.base.w));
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
    toast(`Suggested <b>${t.label}</b> · ${Math.round(t.opacity * 100)}%`);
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
    const W = 120, H = Math.round(120 * S.base.h / S.base.w);
    const topKeys = new Set((S.suggestion?.top || []).map(t => t.key));
    for (const m of MODES) {
      const cell = document.querySelector(`.mode[data-key="${m.key}"]`);
      const cv = cell.querySelector('canvas');
      TR.render(params({ mode: m.id, opacity: Math.max(S.opacity, 0.6), compare: false, distress: null, view: null }), W, H);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      cv.getContext('2d').drawImage(thumbCanvas, 0, 0);
      const star = cell.querySelector('.mode-star');
      if (topKeys.has(m.key) && S.tex && !star) cell.querySelector('.mode-thumb').insertAdjacentHTML('beforeend', `<span class="mode-star">${STAR}</span>`);
      if ((!topKeys.has(m.key) || !S.tex) && star) star.remove();
    }
  }, 60);
}

function renderSuggestion(sug) {
  const card = $('#suggest');
  if (!sug) {
    $('#sugMode').textContent = '—'; $('#sugMeta').textContent = '';
    $('#sugReason').textContent = S.base ? 'Pick a texture to get a suggestion.' : 'Add a photo and a texture to get a suggestion.';
    $('#sugTags').innerHTML = ''; $('#sugAlts').innerHTML = ''; $('#sugAltsLabel').hidden = true; $('#sugApply').disabled = true; return;
  }
  const t = sug.top[0];
  $('#sugMode').textContent = t.label;
  $('#sugMeta').textContent = `${Math.round(t.opacity * 100)}% opacity`;
  $('#sugAltsLabel').hidden = sug.top.length < 2;
  $('#sugReason').textContent = t.reason;
  $('#sugTags').innerHTML = [sug.photoTag, sug.texTag].map(x => `<span>${x}</span>`).join('');
  $('#sugAlts').innerHTML = sug.top.slice(1).map(a => `<button data-key="${a.key}" data-op="${a.opacity}">${a.label}<small>${Math.round(a.opacity * 100)}%</small></button>`).join('');
  $('#sugApply').disabled = false;
  updateApplied();
  card.animate([{ opacity: .4, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.32,.72,0,1)' });
}
function updateApplied() {
  const t = S.suggestion?.top[0];
  const applied = t && t.key === S.mode && Math.abs(t.opacity - S.opacity) < 0.001;
  $('#suggest').classList.toggle('applied', !!applied);
  $('#sugApply').textContent = applied ? 'Applied' : 'Apply';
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
      <img src="${t.thumb}" alt=""><div><b>${t.label}</b><span>${t.license} · ${t.group === 'Surfaces' ? 'Library of Congress, HABS' : t.key === 'foxed-paper' ? 'Wikimedia Commons' : 'Internet Archive Book Images'}</span></div></a>`).join('');
  const d = LIBRARY.demo;
  $('#credits').innerHTML = rows + `<a class="credit" href="${d.page}" target="_blank" rel="noopener noreferrer"><img src="${d.file}" alt=""><div><b>Sample photo</b><span>${d.author} · ${d.license} · Library of Congress</span></div></a>`;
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
      b.onclick = () => { S.mode = m.key; syncControls(); requestRender(); };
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
    <span class="tex-label">${rec.name}</span><span class="tex-del" role="button" aria-label="Remove">${XICO}</span>`;
  b.onclick = async e => {
    if (e.target.closest('.tex-del')) {
      e.stopPropagation();
      await DB.del(rec.id); myTextures.delete(rec.id);
      b.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.8)' }], { duration: 260, easing: 'ease-in' }).onfinish = () => b.remove();
      if (S.tex?.key === b.dataset.key) clearTexture();
      return;
    }
    let entry = myTextures.get(rec.id);
    if (!entry.decoded) entry.decoded = await decode(rec.blob);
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

function syncControls() {
  const set = (id, v, label) => { const el = $('#' + id); el.value = v; setRangeFill(el); if (label != null) $('#' + id + 'Val').textContent = label; };
  set('opacity', Math.round(S.opacity * 100), Math.round(S.opacity * 100) + '%');
  set('hudOpacity', Math.round(S.opacity * 100)); $('#hudOpacityVal').textContent = Math.round(S.opacity * 100) + '%';
  set('rotation', S.rotation, S.rotation + '°');
  set('contrast', Math.round(S.contrast * 100), fmtSigned(Math.round(S.contrast * 100)));
  set('brightness', Math.round(S.brightness * 100), fmtSigned(Math.round(S.brightness * 100)));
  set('scale', scaleToSlider(S.scaleMul), S.scaleMul.toFixed(2) + '×');
  $('#tInvert').classList.toggle('on', S.invert);
  $('#tFlip').classList.toggle('on', S.flip);
  $('#neutral').checked = S.neutral;
  $('#hudModeName').textContent = modeByKey(S.mode).label;
  $$('.mode').forEach(m => m.classList.toggle('on', m.dataset.key === S.mode));
  segSelect($('#fillSeg'), S.fill);
  $('#fillCaption').textContent = { cover: 'Stretches one copy of the texture to fill the frame.', pattern: 'Repeats the texture as a seamless pattern.', mirror: 'Repeats with mirrored tiles, hiding seams in any texture.' }[S.fill];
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

const TAB_TITLES = { texture: 'Texture', blend: 'Blend', distress: 'Print', adjust: 'Adjust' };
// phones: the Texture tab is a rail of textures on the right edge of the photo (thumb reach); the other tabs are a bottom sheet
const phone = () => matchMedia('(max-width: 820px)').matches;
const railMode = () => phone() && app.dataset.tab === 'texture';
const toolsOpen = () => !app.classList.contains('full');
function setSheet(open) {
  if (railMode()) { app.classList.add('sheet-collapsed'); app.classList.toggle('rail-open', open); }
  else { app.classList.toggle('sheet-collapsed', !open); app.classList.remove('rail-open'); }
  app.classList.toggle('full', !open);
  $('#viewToggle').setAttribute('aria-label', open ? 'Full view' : 'Show tools');
  requestAnimationFrame(requestRender);
}
function switchTab(name) {
  $('#sheetTitle').textContent = TAB_TITLES[name];
  segSelect($('#tabs'), name);
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
  app.dataset.tab = name;
  setSheet(true);
  if (name === 'distress') drawLookThumbs();
  $$('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === name));
  if (name === 'blend') drawModeThumbs();
}

let toastTimer;
function toast(html) {
  const t = $('#toast'); t.innerHTML = html; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
}

function bind() {
  $('#btnDemo').onclick = loadDemo;
  $('#zoomBadge').onclick = () => toggleZoom();
  $('#filePhoto').onchange = e => { const f = e.target.files[0]; if (f) loadPhoto(f); e.target.value = ''; };
  $('#fileTexture').onchange = e => { importTextures([...e.target.files]); e.target.value = ''; };
  $('#btnNoTexture').onclick = clearTexture;
  $('#railMore').onclick = $('#sugMore').onclick = () => suggestTextures(true);

  $$('#tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
  $$('#tabbar button').forEach(b => b.onclick = () => {
    if (!S.base) { toast('Choose a photo first'); return; }
    if (b.classList.contains('on') && toolsOpen()) { setSheet(false); return; }
    switchTab(b.dataset.tab);
  });
  bindSheetDrag();
  bindLoupe();
  bindDistress();
  $$('#fillSeg button').forEach(b => b.onclick = () => { S.fill = b.dataset.v; syncControls(); requestRender(); refreshAnalysis(); });
  $$('#fmtSeg button').forEach(b => b.onclick = () => { S.format = b.dataset.v; segSelect($('#fmtSeg'), S.format); $('#qualityCtl').style.display = S.format === 'png' ? 'none' : ''; });

  const live = (id, fn) => $('#' + id).addEventListener('input', e => { setRangeFill(e.target); fn(+e.target.value); syncControls(); requestRender(); });
  live('opacity', v => S.opacity = v / 100);
  live('hudOpacity', v => S.opacity = v / 100);
  live('rotation', v => S.rotation = v);
  live('contrast', v => S.contrast = v / 100);
  live('brightness', v => S.brightness = v / 100);
  live('scale', v => S.scaleMul = sliderToScale(v));
  live('quality', v => { S.quality = v / 100; $('#qualityVal').textContent = v; });
  ['opacity', 'hudOpacity', 'contrast', 'brightness', 'rotation', 'scale'].forEach(id => $('#' + id).addEventListener('change', () => drawModeThumbs()));
  ['contrast', 'brightness', 'scale', 'rotation'].forEach(id => $('#' + id).addEventListener('change', () => refreshAnalysis()));
  // double-click a slider to reset it
  const defaults = { opacity: () => S.opacity = S.suggestion?.top[0].opacity ?? 0.7, rotation: () => S.rotation = 0, contrast: () => S.contrast = 0, brightness: () => S.brightness = 0, scale: () => S.scaleMul = 1 };
  Object.entries(defaults).forEach(([id, fn]) => $('#' + id).addEventListener('dblclick', () => { fn(); syncControls(); requestRender(); }));

  $$('.step').forEach(b => b.onclick = () => { S.scaleMul = clampScale(S.scaleMul * Math.pow(2, +b.dataset.step * 0.25)); syncControls(); requestRender(); drawModeThumbs(); });

  $('#tInvert').onclick = () => { S.invert = !S.invert; syncControls(); requestRender(); refreshAnalysis(); };
  $('#tFlip').onclick = () => { S.flip = !S.flip; syncControls(); requestRender(); drawModeThumbs(); };
  $('#tCenter').onclick = () => { S.offsetX = S.offsetY = 0; S.rotation = 0; syncControls(); requestRender(); drawModeThumbs(); };
  $('#btnReset').onclick = () => { Object.assign(S, { rotation: 0, contrast: 0, brightness: 0, invert: false, flip: false, offsetX: 0, offsetY: 0, scaleMul: 1 }); syncControls(); requestRender(); refreshAnalysis(); };
  $('#neutral').onchange = e => { S.neutral = e.target.checked; requestRender(); refreshAnalysis(); setTimeout(suggestTextures, 300); toast(S.neutral ? 'Texture neutralized · <b>no tint</b>' : 'Keeping texture colours'); };

  $('#sugApply').onclick = () => { const t = S.suggestion?.top[0]; if (!t) return; S.mode = t.key; S.opacity = t.opacity; syncControls(); requestRender(); drawModeThumbs(); };
  $('#sugAlts').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.mode = b.dataset.key; S.opacity = +b.dataset.op; syncControls(); requestRender(); drawModeThumbs(); };
  $('#hudMode').onclick = () => { switchTab('blend'); document.querySelector(`.mode[data-key="${S.mode}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };

  // compare
  const cmp = on => { if (!S.base || S.compare === on) return; S.compare = on; $('#canvasWrap').classList.toggle('comparing', on); requestRender(); };
  const bc = $('#btnCompare');
  bc.addEventListener('pointerdown', () => cmp(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bc.addEventListener(ev, () => cmp(false)));
  addEventListener('keydown', e => {
    if (e.target.matches('input:not([type=range])')) return;
    if (e.code === 'Space') { e.preventDefault(); cmp(true); }
    if (e.shiftKey && (e.key === '+' || e.key === '=' || e.key === '_' || e.key === '-')) {
      const i = MODES.findIndex(m => m.key === S.mode), d = (e.key === '+' || e.key === '=') ? 1 : -1;
      S.mode = MODES[(i + d + MODES.length) % MODES.length].key; syncControls(); requestRender(); toast(modeByKey(S.mode).label);
    } else if (/^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && S.tex) {
      S.opacity = e.key === '0' ? 1 : +e.key / 10; syncControls(); requestRender();
    }
  });
  addEventListener('keyup', e => { if (e.code === 'Space') cmp(false); });

  // export
  const pop = $('#exportPop'), bd = $('#exportBackdrop');
  const closePop = () => { pop.classList.remove('on'); bd.classList.remove('on'); resetExport(); };
  $('#btnExport').onclick = () => {
    if (!S.base) return;
    const { k } = exportScale();
    $('#exportInfo').textContent = `${Math.round(S.base.w * k)} × ${Math.round(S.base.h * k)} px · full resolution`;
    pop.classList.add('on'); bd.classList.add('on'); layoutSeg($('#fmtSeg'));
    if (shareMode) prepare();
  };
  bd.onclick = () => { closePop(); resetExport?.(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });
  const doBtn = $('#btnDoExport');
  // Phones open the share sheet only straight after a tap, so the file is rendered as soon as the Export panel
  // opens (and again when format or quality change). By the time you tap, it is ready: one tap, then Save Image.
  let ready = null, prepTok = 0, prepTimer = 0;
  const shareMode = isMobile && !!navigator.canShare?.({ files: [new File([''], 'x.jpg', { type: 'image/jpeg' })] });
  $('#exportHint').hidden = !shareMode;
  $('#exportHint').textContent = isIOS ? 'Opens the share sheet. Tap “Save Image” there to add it to Photos.' : 'Opens the share sheet, where you can save or send it.';
  const resetExport = () => { prepTok++; ready = null; doBtn.disabled = false; doBtn.textContent = 'Save Image'; doBtn.classList.remove('ready'); };
  async function prepare() {
    const tok = ++prepTok; ready = null;
    doBtn.disabled = true; doBtn.classList.remove('ready'); doBtn.textContent = 'Preparing…';
    try {
      const f = await exportImage();
      if (tok !== prepTok) return;
      if (f instanceof File) { ready = f; doBtn.textContent = isIOS ? 'Save to Photos' : 'Save or Share'; doBtn.classList.add('ready'); }
    } catch (e) { console.warn(e); if (tok === prepTok) { toast('Export failed. Try a smaller size.'); doBtn.textContent = 'Try Again'; } }
    finally { if (tok === prepTok) doBtn.disabled = false; }
  }
  const settingsChanged = () => { if (!shareMode) return resetExport(); clearTimeout(prepTimer); prepTimer = setTimeout(prepare, 350); };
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
  addEventListener('dragenter', e => { e.preventDefault(); depth++; $('#dropWhat').textContent = S.base ? 'texture' : 'photo'; veil.classList.add('on'); });
  addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; veil.classList.remove('on'); } });
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => {
    e.preventDefault(); depth = 0; veil.classList.remove('on');
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    if (!S.base) { loadPhoto(files[0]); if (files.length > 1) importTextures(files.slice(1)); }
    else importTextures(files);
  });

  // paste
  addEventListener('paste', e => {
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
    if (e.pointerType !== 'mouse') {
      const now = performance.now();
      if (now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { toggleZoom(e.clientX, e.clientY); lastTap.t = 0; return; }
      lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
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
  let down = null, tapTimer = 0;
  wrap.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; clearTimeout(tapTimer); }, true);
  wrap.addEventListener('pointerup', e => {
    if (!down || e.pointerType === 'mouse') return;
    const still = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 350;
    down = null;
    if (still && toolsOpen() && phone())
      tapTimer = setTimeout(() => { if (!S.zoom) setSheet(false); }, 320);   // waits out a double-tap
  });
  const end = e => {
    if (!pts.delete(e.pointerId)) return;
    start = snapshot();
    if (!pts.size) { wrap.classList.remove('dragging'); drawModeThumbs(); }
  };
  ['pointerup', 'pointercancel'].forEach(ev => wrap.addEventListener(ev, end));
  wrap.addEventListener('dblclick', e => toggleZoom(e.clientX, e.clientY));
  let wheelEnd;
  $('#stage').addEventListener('wheel', e => {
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
  segSelect($('#htStyleSeg'), d.htStyle);
  // screen ruling expressed as lines per inch on a 10-inch-wide print
  set('htSize', htSizeTo(d.htSize), Math.round(1 / d.htSize / 10) + ' lpi');
  set('htAngle', d.htAngle, d.htAngle + '°');
  PCT.forEach(k => set(k, Math.round(d[k] * 100), Math.round(d[k] * 100) + (k === 'wearScale' ? '' : '%')));
  $$('.swatch').forEach(s => s.classList.toggle('on', s.dataset.paper === d.paper));
  $$('.look').forEach(l => l.classList.toggle('on', l.dataset.key === S.look));
  $('#lookAmount').classList.toggle('closed', S.look === 'off' && !isDistressed());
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
    b.onclick = () => applyLook(l);
    looks.appendChild(b);
  });
  $('#papers').innerHTML = Object.entries(PAPERS).map(([k, p]) =>
    `<button class="swatch" data-paper="${k}"><i style="background:rgb(${p.paper.map(v => v * 255 | 0)});--ink:rgb(${p.ink.map(v => v * 255 | 0)})"></i>${p.label}</button>`).join('');
  const custom = () => { if (S.look !== 'off') S.look = 'custom'; };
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
    const span = Math.min(1, SZ * 1.6 / S.base.w), spanY = span * S.base.w / S.base.h;
    const viewSq = [0.5 - span / 2, 0.5 - spanY / 2, 0.5 + span / 2, 0.5 + spanY / 2];
    for (const l of LOOKS) {
      const cv = document.querySelector(`.look[data-key="${l.key}"] canvas`);
      const dp = distressParams({ ...DISTRESS_OFF, ...l.d });
      TR.render(params({ distress: l.key === 'off' ? null : dp, view: viewSq }), SZ, SZ);
      cv.width = SZ; cv.height = SZ;
      cv.getContext('2d').drawImage(thumbCanvas, 0, 0);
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

// ---------------- export ----------------
function exportScale() {
  const max = Math.min(R.maxSize, 8192);
  let k = Math.min(1, max / Math.max(S.base.w, S.base.h));
  const areaCap = isIOS ? 16.7e6 : isMobile ? 33e6 : 80e6;   // iOS Safari canvas limit is ~16.7 MP
  const area = S.base.w * S.base.h * k * k;
  if (area > areaCap) k *= Math.sqrt(areaCap / area);
  return { k, max: Math.max(S.base.w, S.base.h) * k };
}
async function exportImage() {
  const { k, max } = exportScale();
  const w = Math.round(S.base.w * k), h = Math.round(S.base.h * k);
  const c = document.createElement('canvas');
  const ER = new BlendRenderer(c);
  ER.setBase(k < 1 ? downscale(S.base.src, S.base.w, S.base.h, max) : S.base.src, S.base.w, S.base.h);
  if (stockImg) ER.setPaperStock(stockImg, stockMean);
  if (wearImg) ER.setWearSource(wearImg);
  if (S.tex) {
    const tmax = Math.min(8192, ER.maxSize);
    ER.setTexture(Math.max(S.tex.w, S.tex.h) > tmax ? downscale(S.tex.src, S.tex.w, S.tex.h, tmax) : S.tex.src, S.tex.w, S.tex.h, S.tex.levels);
  }
  ER.render(params({ compare: false, view: null }), w, h);
  const type = S.format === 'png' ? 'image/png' : 'image/jpeg';
  const blob = await new Promise(r => c.toBlob(r, type, S.quality));
  ER.gl.getExtension('WEBGL_lose_context')?.loseContext();
  const name = `${S.base.name}-mottle.${S.format === 'png' ? 'png' : 'jpg'}`;
  // hosted inside a Claude artifact: the sandboxed frame saves through the downloads capability
  if (window.claude?.use) {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); toast(`Saved <b>${name}</b>`); }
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
  toast(`Saved <b>${name}</b>`);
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
buildModeGrid();
buildSources();
loadMyTextures();
bind();
initWelcome();
initShare();
syncControls();
renderSuggestion(null);
requestAnimationFrame(() => $$('.segmented').forEach(layoutSeg));
$$('input[type=range]').forEach(setRangeFill);
loadLibrary().then(() => {
  buildPresetGrid(); buildCredits(); loadPrintSources();
  if (LIBRARY?.demo) $('#btnDemo').hidden = false;
});

const isDev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !location.search.includes('sw=1');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  if (isDev) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
  else addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
