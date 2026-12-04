// "Share Mottle": a designed story card (1080×1920) plus quick links.
// Instagram has no web share link, so the card goes through the system share sheet, where Instagram
// (Stories, Feed, DMs) appears as a target. On desktop the card downloads instead.

const $ = s => document.querySelector(s);
const URL_ = 'https://an5had.github.io/mottle/';
const TEXT = 'Mottle gives your photos real film grain, old paper and halftone ink. Free, no account, works in your browser.';
const LINES = [
  'For friends whose photos are suspiciously clean.',
  'Tell a friend. Or an enemy with very clean photos.',
  'Spread the grain.',
  'Good things come to those who share.',
];
const canShareFiles = () => !!navigator.canShare?.({ files: [new File([''], 'x.png', { type: 'image/png' })] });
const isMobile = matchMedia('(pointer: coarse)').matches;

let cardBlob = null, cardFile = null;

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function grain(ctx, w, h, a) {
  const g = document.createElement('canvas'); g.width = g.height = 256;
  const gx = g.getContext('2d'), d = gx.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  gx.putImageData(d, 0, 0);
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(g, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

async function drawCard() {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const F = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Inter, system-ui, sans-serif';
  // background: warm black with a soft cream glow
  ctx.fillStyle = '#0b0b0c'; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.38, 40, W * 0.5, H * 0.38, W * 0.95);
  glow.addColorStop(0, 'rgba(239,226,198,.16)'); glow.addColorStop(1, 'rgba(239,226,198,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  // header: icon + wordmark
  const icon = await loadImg('icons/icon-192.png');
  if (icon) { ctx.save(); rr(ctx, 96, 120, 96, 96, 24); ctx.clip(); ctx.drawImage(icon, 96, 120, 96, 96); ctx.restore(); }
  ctx.fillStyle = '#f5f0e6'; ctx.font = `700 64px ${F}`; ctx.textBaseline = 'middle'; ctx.fillText('Mottle', 216, 170);

  // the photo: before | after, as a tilted print with a cream border
  const before = $('#heroBefore'), after = $('#heroAfter');
  const pw = 820, ph = 615, px = (W - pw) / 2, py = 360;
  ctx.save();
  ctx.translate(W / 2, py + ph / 2); ctx.rotate(-0.035); ctx.translate(-W / 2, -(py + ph / 2));
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 40;
  ctx.fillStyle = '#efe2c6'; rr(ctx, px - 26, py - 26, pw + 52, ph + 52 + 90, 10); ctx.fill();
  ctx.shadowColor = 'transparent';
  const hasProof = $('#hero').classList.contains('ready');
  if (hasProof) {
    ctx.drawImage(after, px, py, pw, ph);
    ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw * 0.42, ph); ctx.clip(); ctx.drawImage(before, px, py, pw, ph); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(px + pw * 0.42 - 2, py, 4, ph);
  } else {
    const sample = await loadImg('demo/colorado.webp');
    if (sample) {
      const k = Math.max(pw / sample.naturalWidth, ph / sample.naturalHeight);
      const w = pw / k, h = ph / k;
      ctx.drawImage(sample, (sample.naturalWidth - w) / 2, (sample.naturalHeight - h) / 2, w, h, px, py, pw, ph);
    }
  }
  ctx.fillStyle = '#17130d'; ctx.font = `500 30px ${F}`; ctx.textBaseline = 'middle';
  ctx.fillText(hasProof ? 'before' : 'Colorado', px + 6, py + ph + 48);
  ctx.textAlign = 'right'; ctx.fillText(hasProof ? 'after · foxed paper, archival print' : 'Photograph · Carol M. Highsmith', px + pw - 6, py + ph + 48); ctx.textAlign = 'left';
  ctx.restore();

  // headline
  ctx.fillStyle = '#f5f0e6'; ctx.textBaseline = 'alphabetic'; ctx.font = `750 92px ${F}`;
  ['Give your photos', 'a surface.'].forEach((t, i) => ctx.fillText(t, 96, 1270 + i * 104));
  ctx.fillStyle = 'rgba(235,235,245,.62)'; ctx.font = `400 40px ${F}`;
  ['Real film grain, old paper and halftone', 'ink. Free, private, right in your browser.'].forEach((t, i) => ctx.fillText(t, 96, 1440 + i * 56));

  // link pill
  ctx.fillStyle = '#efe2c6'; rr(ctx, 96, 1600, 640, 96, 48); ctx.fill();
  ctx.fillStyle = '#17130d'; ctx.font = `650 38px ${F}`; ctx.textBaseline = 'middle'; ctx.fillText('an5had.github.io/mottle', 140, 1649);
  ctx.fillStyle = 'rgba(235,235,245,.36)'; ctx.font = `400 30px ${F}`; ctx.fillText('A web app. Yes, those still exist.', 96, 1790);

  grain(ctx, W, H, 0.07);
  cardBlob = await new Promise(r => c.toBlob(r, 'image/png'));
  cardFile = new File([cardBlob], 'mottle-story.png', { type: 'image/png' });
  return c;
}

async function shareStory() {
  if (!cardFile) await drawCard();
  if (canShareFiles() && isMobile) {
    try { await navigator.share({ files: [cardFile], text: `${TEXT} ${URL_}` }); } catch { /* cancelled */ }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(cardBlob); a.download = 'mottle-story.png'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  flash('Card saved. Post it to your Story and tag @an5had.');
}
function flash(msg) { const n = $('#shareNote'); n.textContent = msg; n.classList.add('on'); clearTimeout(flash.t); flash.t = setTimeout(() => n.classList.remove('on'), 2600); }

export async function openShare() {
  $('#about')?.classList.remove('on');
  $('#shareLine').textContent = LINES[Math.floor(Math.random() * LINES.length)];
  $('#share').classList.add('on');
  const prev = $('#sharePreview');
  if (!prev.firstChild) { prev.appendChild(await drawCard()); }
}
function closeShare() { $('#share').classList.remove('on'); }

export function initShare() {
  $('#shareClose').onclick = closeShare;
  $('#share').addEventListener('click', e => { if (e.target.id === 'share') closeShare(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeShare(); });
  $('#shStory').onclick = shareStory;
  if (!isMobile || !canShareFiles()) $('#shStory span').textContent = 'Save Story card';
  $('#shWhatsapp').href = `https://wa.me/?text=${encodeURIComponent(`${TEXT} ${URL_}`)}`;
  $('#shX').href = `https://x.com/intent/post?text=${encodeURIComponent(TEXT)}&url=${encodeURIComponent(URL_)}`;
  $('#shCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(URL_); flash('Link copied. Go forth and paste.'); }
    catch { flash(URL_); }
  };
  const more = $('#shMore');
  if (navigator.share) more.onclick = () => navigator.share({ title: 'Mottle', text: TEXT, url: URL_ }).catch(() => {});
  else more.hidden = true;
  document.querySelectorAll('[data-open-share]').forEach(b => b.onclick = openShare);
}
