// On-device object detection for the Computer Vision style.
// TensorFlow.js + COCO-SSD (lite MobileNet v2, weights quantised to uint8), both Apache-2.0, served
// from vendor/ and loaded only the first time the style is used. The photo never leaves the device.

let loading = null, model = null;
const script = src => new Promise((res, rej) => {
  const s = document.createElement('script'); s.src = src; s.async = false;
  s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
  document.head.appendChild(s);
});

export const detectorReady = () => !!model;

export function loadDetector() {
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('Detector timed out')), 40000));
  return loading ||= Promise.race([timeout, (async () => {
    for (const f of ['tf-core.min.js', 'tf-backend-cpu.min.js', 'tf-backend-webgl.min.js', 'tf-converter.min.js', 'coco-ssd.min.js']) await script('vendor/' + f);
    const tf = window.tf;
    await tf.setBackend('webgl');
    tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 0);           // free GPU memory right away: iOS kills the page otherwise
    await tf.ready();
    model = await window.cocoSsd.load({ base: 'lite_mobilenet_v2', modelUrl: 'vendor/coco-ssd/model.json' });
    return model;
  })()]).catch(e => { loading = null; throw e; });
}

const area = b => (b.x1 - b.x0) * (b.y1 - b.y0);
const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

// → [{ cls, score, x0, y0, x1, y1 }] in 0..1 frame coordinates, strongest first.
// SSD sees the frame at 300 px, so small people get lost: the whole frame plus four overlapping
// tiles are searched, then duplicates are merged.
const iouOf = (a, b) => { const i = inter(a, b); return i / (area(a) + area(b) - i); };
const sameThing = (k, o) => { const i = inter(k, o); return iouOf(k, o) > 0.4 || i / area(o) > 0.7 || i / area(k) > 0.7; };
const breathe = () => new Promise(r => setTimeout(r, 0));             // keep the spinner moving

// → [{ cls, score, x0, y0, x1, y1, votes }] in 0..1 frame coordinates, strongest first.
// SSD sees the frame at 300 px, so small things get lost: the frame is also searched in overlapping
// tiles. A recheck is a deeper pass on a sharper copy: the frame and its mirror, plus 2×2 and 3×3
// tile grids; a box only survives if several independent views agree on it (or one is very sure),
// which cuts the one-off guesses a single tile makes up.
export async function detectObjects(canvas, recheck = false) {
  const m = await loadDetector();
  const W = canvas.width, H = canvas.height, all = [];
  let pass = 0;
  const add = (found, ox, oy, k, flip = false) => { const id = pass++; found.forEach(r => {
    let x0 = (ox + r.bbox[0]) / W, x1 = (ox + r.bbox[0] + r.bbox[2]) / W;
    if (flip) [x0, x1] = [1 - x1, 1 - x0];
    all.push({ cls: r.class, score: r.score * k, pass: id, x0, y0: (oy + r.bbox[1]) / H, x1, y1: (oy + r.bbox[1] + r.bbox[3]) / H });
  }); };
  add(await m.detect(canvas, 20, 0.25), 0, 0, 1);
  const tile = document.createElement('canvas'), ctx = tile.getContext('2d');
  if (recheck) {
    tile.width = W; tile.height = H; ctx.setTransform(-1, 0, 0, 1, W, 0); ctx.drawImage(canvas, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0);
    add(await m.detect(tile, 20, 0.25), 0, 0, 1, true); await breathe();
  }
  const phone = matchMedia('(pointer: coarse)').matches;
  const grids = recheck ? [[0.6, [0, 0.4]], [0.5, [0, 0.25, 0.5]]] : phone ? [] : [[0.6, [0, 0.4]]];
  for (const [f, offsets] of grids) {
    const tw = Math.max(1, Math.round(W * f)), th = Math.max(1, Math.round(H * f));
    tile.width = tw; tile.height = th;
    for (const fy of offsets) for (const fx of offsets) {
      ctx.drawImage(canvas, fx * W, fy * H, tw, th, 0, 0, tw, th);
      add(await m.detect(tile, 20, 0.3), fx * W, fy * H, 0.95);
      await breathe();
    }
  }
  tile.width = tile.height = 0;
  all.sort((a, b) => b.score - a.score);
  // merge every view of the same thing; the strongest box stands for it and counts its views
  const groups = [];
  for (const o of all) {
    const g = groups.find(g => g.cls === o.cls && sameThing(g, o));
    if (g) g.views.add(o.pass); else groups.push({ ...o, views: new Set([o.pass]) });
  }
  const keep = [];
  for (const g of groups) {
    const votes = g.views.size;
    if (recheck ? !(votes >= 3 && g.score >= 0.4 || votes >= 2 && g.score >= 0.55 || g.score >= 0.8) : g.score < 0.35) continue;
    const clash = keep.some(k => k.cls !== g.cls && (iouOf(k, g) > 0.5 || (iouOf(k, g) > 0.3 && g.score < 0.6)))   // a weaker box of another class on the same thing
      || keep.some(k => k.cls === g.cls && sameThing(k, g))
      || keep.some(k => k.cls === g.cls && g.cls === 'person' && g.score < 0.6 && inter(k, g) / area(g) > 0.45);
    if (!clash) keep.push({ cls: g.cls, score: g.score, votes, x0: g.x0, y0: g.y0, x1: g.x1, y1: g.y1 });
  }
  return keep.slice(0, 12).map((o, i) => ({ ...o, id: i }));
}
