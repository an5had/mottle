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
export async function detectObjects(canvas, recheck = false) {
  const m = await loadDetector();
  const W = canvas.width, H = canvas.height, all = [];
  const add = (found, ox, oy, k) => found.forEach(r => all.push({ cls: r.class, score: r.score * k,
    x0: (ox + r.bbox[0]) / W, y0: (oy + r.bbox[1]) / H, x1: (ox + r.bbox[0] + r.bbox[2]) / W, y1: (oy + r.bbox[1] + r.bbox[3]) / H }));
  add(await m.detect(canvas, 20, 0.25), 0, 0, 1);
  const tileFraction = 0.6, offsets = [0, 0.4], floor = recheck ? 0.55 : 0.35;
  const tw = Math.max(1, Math.round(W * tileFraction)), th = Math.max(1, Math.round(H * tileFraction));
  const tile = document.createElement('canvas'); tile.width = tw; tile.height = th;
  const ctx = tile.getContext('2d');
  for (const fy of offsets) for (const fx of offsets) {
    ctx.drawImage(canvas, fx * W, fy * H, tw, th, 0, 0, tw, th);
    add(await m.detect(tile, 20, 0.3), fx * W, fy * H, 0.95);
    await new Promise(r => setTimeout(r, 0));                          // let the spinner breathe
  }
  tile.width = tile.height = 0;
  all.sort((a, b) => b.score - a.score);
  const keep = [];
  for (const o of all) {
    if (o.score < floor) continue;
    const clash = keep.some(k => {
      const i = inter(k, o), iou = i / (area(k) + area(o) - i);
      if (k.cls === o.cls) return iou > 0.4 || i / area(o) > 0.7 || i / area(k) > 0.7;
      return iou > 0.5 || (iou > 0.3 && o.score < 0.6);                 // a weaker box of another class on the same thing
    }) || keep.some(k => k.cls === o.cls && o.cls === 'person' && o.score < 0.6 && inter(k, o) / area(o) > 0.45);
    if (!clash) keep.push(o);
  }
  return keep.slice(0, 12).map((o, i) => ({ ...o, id: i }));
}
