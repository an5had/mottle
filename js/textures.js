// Texture library.
// Film textures are generated on-device (grain, dust, light leak); everything else is a
// cleaned, public-domain scan listed in textures/library.json with its source and licence.
// Styles (js/styles.js) are built from the photo itself, so they have no file and no gen().
import { STYLES } from './styles.js';

function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussField(n, rand) {
  const f = new Float32Array(n);
  for (let i = 0; i < n; i += 2) {
    const u = Math.max(rand(), 1e-9), v = rand(), r = Math.sqrt(-2 * Math.log(u));
    f[i] = r * Math.cos(6.2831853 * v); if (i + 1 < n) f[i + 1] = r * Math.sin(6.2831853 * v);
  }
  return f;
}
// separable gaussian blur with wrap-around, keeps the field seamless
function blurWrap(src, S, sigma) {
  const rad = Math.ceil(sigma * 3), k = [];
  let sum = 0;
  for (let i = -rad; i <= rad; i++) { const w = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(w); sum += w; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(S * S), out = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let a = 0; for (let i = -rad; i <= rad; i++) a += src[y * S + ((x + i + S) % S)] * k[i + rad]; tmp[y * S + x] = a;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let a = 0; for (let i = -rad; i <= rad; i++) a += tmp[((y + i + S) % S) * S + x] * k[i + rad]; out[y * S + x] = a;
  }
  return out;
}
function std(f) { let m = 0, v = 0; for (const x of f) m += x; m /= f.length; for (const x of f) v += (x - m) ** 2; return Math.sqrt(v / f.length) || 1; }
function canvasOf(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Photographic grain: fine grain plus larger clumps, gaussian distribution, seamless.
function filmGrain() {
  const S = 1024, rand = rng(7);
  const fine = blurWrap(gaussField(S * S, rand), S, 0.55);
  const clump = blurWrap(gaussField(S * S, rand), S, 1.6);
  const sf = std(fine), sc = std(clump);
  const c = canvasOf(S), ctx = c.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
  for (let i = 0, p = 0; i < S * S; i++, p += 4) {
    const n = (fine[i] / sf) * 0.8 + (clump[i] / sc) * 0.45;
    const v = Math.max(0, Math.min(255, 128 + n * 30));
    d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Scanned-film dust: mostly tiny soft specks, a few fine fibres, faint vertical scratches.
function dust() {
  const W = 2400, H = 1600, c = canvasOf(W, H), ctx = c.getContext('2d'), rand = rng(31);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.filter = 'blur(0.6px)';
  for (let i = 0; i < 1100; i++) {
    const r = 0.45 + Math.pow(rand(), 6) * 3.2, x = rand() * W, y = rand() * H;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
    ctx.beginPath();
    // irregular speck: a few overlapping ellipses
    for (let k = 0; k < 1 + (r > 1.5 ? 2 : 0); k++) ctx.ellipse(x + (rand() - .5) * r, y + (rand() - .5) * r, r * (0.6 + rand() * 0.5), r * (0.4 + rand() * 0.5), rand() * 3, 0, 6.3);
    ctx.fill();
  }
  ctx.filter = 'blur(0.35px)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {           // fibres: thin, gently curved
    let x = rand() * W, y = rand() * H, a = rand() * 6.28;
    const len = 40 + rand() * 120, steps = 24, curl = (rand() - 0.5) * 0.06;
    ctx.strokeStyle = `rgba(255,255,255,${0.45 + rand() * 0.35})`; ctx.lineWidth = 0.7 + rand() * 0.5;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < steps; k++) { a += curl + (rand() - 0.5) * 0.08; x += Math.cos(a) * len / steps; y += Math.sin(a) * len / steps; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.filter = 'none';
  for (let i = 0; i < 4; i++) {           // scratches: faint, long, fading along their length
    const x = rand() * W, y0 = rand() * H * 0.4, y1 = y0 + H * (0.4 + rand() * 0.6), drift = (rand() - 0.5) * 10;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    const a = 0.12 + rand() * 0.18;
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.2, `rgba(255,255,255,${a})`); g.addColorStop(0.8, `rgba(255,255,255,${a * 0.7})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 0.6 + rand() * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.bezierCurveTo(x + drift * 0.3, y0 + (y1 - y0) * 0.33, x + drift * 0.7, y0 + (y1 - y0) * 0.66, x + drift, y1); ctx.stroke();
  }
  return c;
}

// Film light leak: one smooth burn entering from the frame edge.
function lightLeak() {
  const W = 1800, H = 1200, c = canvasOf(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  ctx.filter = 'blur(60px)';
  const edge = ctx.createLinearGradient(0, 0, W * 0.55, 0);
  edge.addColorStop(0, 'rgba(255,214,150,0.95)'); edge.addColorStop(0.18, 'rgba(255,128,48,0.75)');
  edge.addColorStop(0.45, 'rgba(210,40,24,0.32)'); edge.addColorStop(1, 'rgba(120,0,20,0)');
  ctx.fillStyle = edge;
  ctx.beginPath(); ctx.moveTo(0, -100); ctx.bezierCurveTo(W * 0.45, H * 0.1, W * 0.3, H * 0.75, W * 0.5, H + 100); ctx.lineTo(0, H + 100); ctx.closePath(); ctx.fill();
  const glow = ctx.createRadialGradient(0, H * 0.38, 0, 0, H * 0.38, H * 0.75);
  glow.addColorStop(0, 'rgba(255,236,200,0.85)'); glow.addColorStop(0.4, 'rgba(255,150,60,0.35)'); glow.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.filter = 'blur(120px)';
  ctx.fillStyle = 'rgba(255,60,40,0.18)'; ctx.fillRect(W * 0.7, -200, W * 0.5, H + 400);
  return c;
}

const GENERATED = [
  { key: 'grain', label: 'Film Grain',       group: 'Film', gen: filmGrain, fill: 'pattern', scale: 0.12 },
  { key: 'dust',  label: 'Dust & Scratches', group: 'Film', gen: dust,      fill: 'cover',   scale: 1 },
  { key: 'leak',  label: 'Light Leak',       group: 'Film', gen: lightLeak, fill: 'cover',   scale: 1 },
];
const DEFAULT_SCALE = { pattern: 1, mirror: 1, cover: 1 };

export let PRESETS = [...GENERATED, ...STYLES];
export let LIBRARY = null;   // { textures: [...], demo: {...} }

export async function loadLibrary() {
  try {
    LIBRARY = await (await fetch('textures/library.json')).json();
    PRESETS = [...GENERATED, ...STYLES, ...LIBRARY.textures.map(t => ({ ...t, scale: t.key === 'foxed-paper' ? 1.6 : t.key === 'stucco' ? 0.7 : DEFAULT_SCALE[t.fill] }))];
  } catch (e) { console.warn('library unavailable', e); }
  return PRESETS;
}

function loadImg(url) {
  return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = url; });
}
const full = new Map(), thumbs = new Map();
// Full-resolution source for a preset → { src, w, h }
export function getPreset(key) {
  if (!full.has(key)) {
    const p = PRESETS.find(p => p.key === key);
    full.set(key, p.gen ? Promise.resolve(p.gen()).then(c => ({ src: c, w: c.width, h: c.height }))
                       : loadImg(p.file).then(i => ({ src: i, w: i.naturalWidth, h: i.naturalHeight })));
    full.get(key).catch(() => full.delete(key));
  }
  return full.get(key);
}
// Small source for thumbnails / ranking → { src, w, h } where w,h are the FULL dimensions
export function getThumb(key) {
  if (!thumbs.has(key)) {
    const p = PRESETS.find(p => p.key === key);
    thumbs.set(key, p.gen ? getPreset(key)
                         : loadImg(p.thumb).then(i => ({ src: i, w: p.size[0], h: p.size[1] })));
    thumbs.get(key).catch(() => thumbs.delete(key));
  }
  return thumbs.get(key);
}
let paperStock;
export function getPaperStock() { return paperStock ||= loadImg('textures/paper-stock.webp'); }
