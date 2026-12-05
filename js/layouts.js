import {
  MAX_VIDEO_SECONDS, VIDEO_SIZE, isVideoFile, openVideo, closeVideo,
  seekVideos, canRecordLayout, recordLayout,
} from './layout-video.js';

const LIMIT = 4;
export const LAYOUT_SOURCE_SIZE = 2048;
const EXPORT_SIZE = 2400;
const RATIOS = { portrait: 4 / 5, square: 1, story: 9 / 16, cinema: 16 / 9, landscape: 3 / 2 };
const TEMPLATES = [
  { key: 'portrait', name: 'Portrait', frames: [[.13, .11, .74, .78, 4 / 5, 12]] },
  { key: 'square', name: 'Square', frames: [[.09, .13, .82, .74, 1, 11]] },
  { key: 'circle', name: 'Circle', frames: [[.09, .13, .82, .74, 1, 50]] },
  { key: 'wide', name: 'Wide', frames: [[.08, .19, .84, .62, 3 / 2, 8]] },
  { key: 'duo', name: 'Duo', frames: [[.1, .08, .8, .4], [.1, .52, .8, .4]],
    wide: [[.05, .11, .43, .78], [.52, .11, .43, .78]] },
  { key: 'stack', name: 'Stack', frames: [[.09, .11, .66, .53], [.28, .37, .63, .52]] },
  { key: 'feature', name: 'Feature', frames: [[.08, .08, .84, .46], [.08, .58, .4, .34], [.52, .58, .4, .34]] },
  { key: 'triple', name: 'Triple', frames: [[.08, .06, .84, .27], [.08, .365, .84, .27], [.08, .67, .84, .27]],
    wide: [[.05, .11, .28, .78], [.36, .11, .28, .78], [.67, .11, .28, .78]] },
  { key: 'grid', name: 'Grid', frames: [[.08, .08, .4, .4], [.52, .08, .4, .4], [.08, .52, .4, .4], [.52, .52, .4, .4]] },
  { key: 'mosaic', name: 'Mosaic', frames: [[.08, .08, .84, .51], [.08, .63, .25, .29], [.375, .63, .25, .29], [.67, .63, .25, .29]],
    wide: [[.06, .08, .54, .84], [.64, .08, .3, .255], [.64, .3725, .3, .255], [.64, .665, .3, .255]] },
];
const framesFor = (template, ratio) => ratio >= 1.2 && template.wide ? template.wide : template.frames;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const rangeFill = input => {
  input.style.setProperty('--p', `${100 * (input.valueAsNumber - +input.min) / (+input.max - +input.min)}%`);
};
const timecode = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;

function frameBox(frame, ratio, photo) {
  const [left, top, width, height, shape, radius = 8] = frame;
  const w = Math.min(width, shape ? height * shape / ratio : width) * (photo?.scale ?? 1);
  const h = Math.min(height, shape ? width * ratio / shape : height) * (photo?.scale ?? 1);
  // Keep enough of a photo on the canvas to drag it back.
  const insetX = Math.min(w / 2, .12), insetY = Math.min(h / 2, .12);
  return {
    x: clamp(left + (width - w) / 2 + (photo?.dx ?? 0), insetX - w, 1 - insetX),
    y: clamp(top + (height - h) / 2 + (photo?.dy ?? 0), insetY - h, 1 - insetY),
    w, h, corners: (photo?.corners ?? radius) / 100,
  };
}

function drawCover(ctx, src, x, y, w, h, zoom = 1) {
  const srcW = src.videoWidth || src.width, srcH = src.videoHeight || src.height;
  if (!srcW || !srcH) return;
  if (src instanceof HTMLVideoElement && src.readyState < 2) return;
  const k = Math.max(w / srcW, h / srcH) * zoom;
  const sw = w / k, sh = h / k;
  ctx.drawImage(src, (srcW - sw) / 2, (srcH - sh) / 2, sw, sh, x, y, w, h);
}

function roundPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A small reusable alpha mask, calculated from the distance to the rounded frame.
// Only the photo is feathered, so it can fade onto the background or another photo.
function edgeMask(photo, w, h, corners) {
  const mw = Math.max(1, Math.round(w * 256 / Math.max(w, h)));
  const mh = Math.max(1, Math.round(h * 256 / Math.max(w, h)));
  const key = `${mw}:${mh}:${corners}`;
  if (photo.mask?.key === key) return photo.mask.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = mw; canvas.height = mh;
  const ctx = canvas.getContext('2d');
  const mask = ctx.createImageData(mw, mh);
  const shortest = Math.min(mw, mh), r = corners * shortest, fade = .1 * shortest;
  for (let y = 0; y < mh; y++) {
    const qy = Math.abs(y + .5 - mh / 2) - (mh / 2 - r);
    for (let x = 0; x < mw; x++) {
      const qx = Math.abs(x + .5 - mw / 2) - (mw / 2 - r);
      const distance = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      const t = clamp(-distance / fade, 0, 1);
      mask.data[(y * mw + x) * 4 + 3] = Math.round(255 * t * t * (3 - 2 * t));
    }
  }
  ctx.putImageData(mask, 0, 0);
  photo.mask = { key, canvas };
  return canvas;
}

function renderBoard(canvas, photos, template, ratio, background, scratch) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingQuality = 'high';
  if (background !== 'transparent') {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);
  }
  for (const photo of photos) {
    if (photo.video && photo.src.readyState < 2) continue;
    const box = frameBox(framesFor(template, ratio)[photo.slot], ratio, photo);
    const x = box.x * W, y = box.y * H, w = box.w * W, h = box.h * H;
    if (photo.edge === 'soft') {
      const sw = Math.max(1, Math.ceil(w)), sh = Math.max(1, Math.ceil(h));
      if (scratch.width !== sw) scratch.width = sw;
      if (scratch.height !== sh) scratch.height = sh;
      const pen = scratch.getContext('2d');
      pen.globalCompositeOperation = 'copy';
      pen.drawImage(edgeMask(photo, w, h, box.corners), 0, 0, sw, sh);
      pen.globalCompositeOperation = 'source-in';
      pen.imageSmoothingQuality = 'high';
      drawCover(pen, photo.src, 0, 0, sw, sh, photo.zoom);
      ctx.drawImage(scratch, x, y, w, h);
    } else {
      ctx.save();
      roundPath(ctx, x, y, w, h, Math.min(w, h) * box.corners);
      ctx.clip();
      drawCover(ctx, photo.src, x, y, w, h, photo.zoom);
      ctx.restore();
    }
  }
}

export function initLayouts({ decode, downscale, hasEdit, captureEdit }) {
  const $ = id => document.getElementById(id);
  const workspace = $('layoutWorkspace'), save = $('layoutSave'), fit = $('layoutFit'), board = $('layoutBoard');
  const preview = $('layoutPreview'), slots = $('layoutSlots'), photoTargets = $('layoutPhotos');
  const fileInput = $('layoutFiles'), add = $('layoutAdd'), fromEdit = $('layoutUseEdit'), exportBtn = $('layoutExport');
  const templates = $('layoutTemplates'), filmstrip = $('layoutFilmstrip'), props = $('layoutProperties');
  const backgrounds = $('layoutBackgrounds'), edges = $('layoutEdges'), ratios = $('layoutRatios');
  const widthInput = $('layoutRatioWidth'), heightInput = $('layoutRatioHeight');
  const sizeInput = $('layoutSize'), zoomInput = $('layoutZoom'), cornersInput = $('layoutCorners');
  const match = $('layoutMatch'), matchHint = $('layoutMatchHint');
  const front = $('layoutFront'), remove = $('layoutRemove'), download = $('layoutDownload');
  const formats = $('layoutFormats'), transport = $('layoutTransport'), play = $('layoutPlay'), seek = $('layoutSeek');
  const scratch = document.createElement('canvas');
  let template = TEMPLATES[0], canvasRatio = 'portrait', customRatio = RATIOS.portrait, background = 'black';
  let photos = [], stack = [], selected = null, serial = 0, firstOpen = true;
  let busy = false, raf = 0, drag = null, exportToken = 0, ready = null, capture = null;
  let motionTime = 0, motionStart = null, motionRaf = 0, motionToken = 0, seekTimer = 0;
  const ratio = () => RATIOS[canvasRatio] ?? customRatio;
  const photoTitle = photo => `${photo.video ? 'Video' : 'Photo'} ${photos.indexOf(photo) + 1}`;
  const videos = () => photos.filter(photo => photo.video).map(photo => photo.src);
  const duration = () => Math.min(MAX_VIDEO_SECONDS, Math.max(0, ...videos().map(video => video.duration)));
  const setPressed = (buttons, active) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(active(b)));
  };
  const switcher = $('layoutSwitcher');
  function showPane(pane) {
    workspace.dataset.pane = pane;
    setPressed(switcher.children, b => b.dataset.layoutPane === pane);
  }
  showPane('canvas');
  switcher.onclick = e => {
    const button = e.target.closest('[data-layout-pane]');
    if (button) showPane(button.dataset.layoutPane);
  };
  const propertyTabs = $('layoutPropertyTabs');
  function showProperty(property) {
    props.dataset.property = property;
    setPressed(propertyTabs.children, b => b.dataset.property === property);
  }
  showProperty('size');
  propertyTabs.onclick = e => {
    const button = e.target.closest('[data-property]');
    if (button) showProperty(button.dataset.property);
  };

  function place(el, box, W, H) {
    el.style.left = `${box.x * 100}%`; el.style.top = `${box.y * 100}%`;
    el.style.width = `${box.w * 100}%`; el.style.height = `${box.h * 100}%`;
    el.style.borderRadius = `${Math.min(box.w * W, box.h * H) * box.corners}px`;
  }

  for (const item of TEMPLATES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'layout-template';
    button.dataset.template = item.key;
    const icon = document.createElement('span');
    icon.className = 'layout-template-icon';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon, item.name);
    button.onclick = () => {
      if (template === item) return;
      applyTemplate(item);
      refresh();
    };
    templates.append(button);
  }

  function updateCanvasRatio() {
    const r = ratio(), iconRatio = clamp(r, .4, 2.5);
    const iconW = Math.min(34, 34 * iconRatio), iconH = Math.min(34, 34 / iconRatio);
    workspace.dataset.canvasRatio = canvasRatio;
    setPressed(ratios.children, b => b.dataset.ratio === canvasRatio);
    TEMPLATES.forEach((item, i) => {
      const icon = templates.children[i].firstElementChild;
      icon.style.width = `${iconW}px`; icon.style.height = `${iconH}px`;
      const shapes = framesFor(item, r).map(frame => {
        const shape = document.createElement('i');
        place(shape, frameBox(frame, iconRatio), iconW, iconH);
        return shape;
      });
      icon.replaceChildren(...shapes);
    });
    fitBoard();
  }

  function applyTemplate(next) {
    template = next;
    photos.forEach((photo, index) => {
      photo.slot = index;
      photo.dx = photo.dy = 0;
      photo.scale = 1;
      photo.corners = next.frames[index][5] ?? 8;
    });
    applyMatched();
    stack = photos.slice();
  }

  function status(message = '') {
    const el = $('layoutStatus');
    el.hidden = !message;
    el.textContent = message;
  }

  function paint(frameOnly = false) {
    if (!workspace.open || !board.clientWidth || !board.clientHeight) return;
    const dpr = Math.min(window.devicePixelRatio || 1, motionStart === null ? 2 : 1.25);
    const W = board.clientWidth, H = board.clientHeight, r = ratio();
    const pw = Math.max(1, Math.round(W * dpr)), ph = Math.max(1, Math.round(H * dpr));
    if (preview.width !== pw) preview.width = pw;
    if (preview.height !== ph) preview.height = ph;
    renderBoard(preview, stack, template, r, background, scratch);
    if (frameOnly) return;
    const frames = framesFor(template, r);
    for (const photo of photos) place(photo.target, frameBox(frames[photo.slot], r, photo), W, H);
    for (const slot of slots.children) place(slot, frameBox(frames[+slot.dataset.slot], r), W, H);
  }

  function queuePaint() {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
  }

  function fitBoard() {
    const r = ratio(), H = Math.min(fit.clientHeight, fit.clientWidth / r);
    board.style.width = `${Math.max(1, H * r)}px`;
    board.style.height = `${Math.max(1, H)}px`;
    queuePaint();
  }

  function syncTransport() {
    const length = duration(), playing = motionStart !== null;
    transport.hidden = !length;
    workspace.classList.toggle('has-video', Boolean(length));
    if (!length) return;
    const label = playing ? 'Pause preview' : 'Play preview';
    play.setAttribute('aria-label', label);
    play.title = label;
    play.children[0].toggleAttribute('hidden', playing);
    play.children[1].toggleAttribute('hidden', !playing);
    seek.max = length;
    seek.value = motionTime;
    rangeFill(seek);
    $('layoutTime').value = `${timecode(motionTime)} / ${timecode(length)}`;
  }

  function pausePreview() {
    motionToken++;
    motionStart = null;
    cancelAnimationFrame(motionRaf);
    clearTimeout(seekTimer);
    videos().forEach(video => video.pause());
    syncTransport();
    queuePaint();
  }

  play.onclick = async () => {
    if (motionStart !== null) { pausePreview(); return; }
    const length = duration(), sources = videos(), token = ++motionToken;
    try {
      if (motionTime >= length - .02) {
        motionTime = 0;
        await seekVideos(sources, 0);
      }
      if (token !== motionToken) return;
      await Promise.all(sources.filter(video => motionTime < video.duration - .02).map(video => video.play()));
      if (token !== motionToken) return;
      motionStart = performance.now() - motionTime * 1000;
      const tick = now => {
        motionTime = Math.min(length, (now - motionStart) / 1000);
        syncTransport();
        paint(true);
        if (motionTime < length) motionRaf = requestAnimationFrame(tick);
        else pausePreview();
      };
      syncTransport();
      motionRaf = requestAnimationFrame(tick);
    } catch {
      if (token === motionToken) { pausePreview(); status('Couldn’t play the video preview.'); }
    }
  };
  seek.oninput = () => {
    const time = seek.valueAsNumber;
    pausePreview();
    motionTime = time;
    syncTransport();
    seekTimer = setTimeout(() => {
      seekVideos(videos(), motionTime).then(queuePaint).catch(() => status('Couldn’t seek to this frame.'));
    }, 70);
  };

  function refreshSelection() {
    for (const photo of photos) {
      const name = photoTitle(photo);
      photo.thumb.setAttribute('aria-label', `Select ${name.toLowerCase()}`);
      photo.target.setAttribute('aria-label', `Move ${name.toLowerCase()}`);
      photo.thumb.setAttribute('aria-pressed', String(selected === photo));
      photo.target.setAttribute('aria-pressed', String(selected === photo));
      photo.target.style.zIndex = stack.indexOf(photo);
    }
    props.hidden = !selected;
    switcher.lastElementChild.disabled = !selected;
    if (!selected && workspace.dataset.pane === 'photo') showPane('templates');
    if (!selected) return;
    $('layoutPhotoTitle').textContent = photoTitle(selected);
    sizeInput.value = Math.round(selected.scale * 100);
    zoomInput.value = Math.round(selected.zoom * 100);
    cornersInput.value = selected.corners;
    for (const input of [sizeInput, zoomInput, cornersInput]) rangeFill(input);
    $('layoutSizeValue').value = `${sizeInput.value}%`;
    $('layoutZoomValue').value = `${zoomInput.value}%`;
    $('layoutCornersValue').value = `${cornersInput.value}%`;
    setPressed(edges.children, b => b.dataset.edge === selected.edge);
    match.hidden = selected === photos[0];
    match.textContent = `Match ${photoTitle(photos[0])}`;
    match.setAttribute('aria-pressed', String(selected.matched));
    matchHint.hidden = !selected.matched;
    matchHint.textContent = `Follows ${photoTitle(photos[0])}’s size, zoom, corners and edges.`;
    remove.textContent = selected.video ? 'Remove Video' : 'Remove Photo';
    sizeInput.disabled = zoomInput.disabled = cornersInput.disabled = selected.matched;
    for (const button of edges.children) button.disabled = selected.matched;
    front.disabled = stack.at(-1) === selected;
  }

  function refresh() {
    $('layoutCount').textContent = `${photos.length} / ${LIMIT}`;
    filmstrip.hidden = !photos.length;
    const atLimit = photos.length >= LIMIT;
    fileInput.disabled = atLimit || busy;
    add.setAttribute('aria-disabled', String(fileInput.disabled));
    add.tabIndex = fileInput.disabled ? -1 : 0;
    fromEdit.hidden = !hasEdit();
    fromEdit.disabled = atLimit || busy;
    exportBtn.disabled = !photos.length || busy;
    setPressed(templates.children, b => b.dataset.template === template.key);
    TEMPLATES.forEach((item, index) => { templates.children[index].disabled = busy || photos.length > item.frames.length; });
    setPressed(backgrounds.children, b => b.dataset.background === background);
    board.dataset.background = background;
    slots.replaceChildren();
    if (!busy && !atLimit) {
      template.frames.forEach((_, i) => {
        if (photos.some(p => p.slot === i)) return;
        const slot = document.createElement('label');
        slot.className = 'layout-slot';
        slot.htmlFor = fileInput.id;
        slot.dataset.slot = i;
        slot.title = 'Add media';
        slot.setAttribute('aria-hidden', 'true');
        slot.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
        slots.append(slot);
      });
    }
    refreshSelection();
    syncTransport();
    queuePaint();
  }

  function selectPhoto(photo, reveal = true) {
    selected = photo;
    if (reveal) showPane('photo');
    refreshSelection();
  }

  function movePhoto(photo, dx, dy) {
    const r = ratio(), frame = framesFor(template, r)[photo.slot];
    const start = frameBox(frame, r, { ...photo, dx: 0, dy: 0 });
    const box = frameBox(frame, r, { ...photo, dx, dy });
    photo.dx = box.x - start.x;
    photo.dy = box.y - start.y;
    queuePaint();
  }

  function applyMatched() {
    if (!photos.some(photo => photo.matched)) return;
    const { scale, zoom, corners, edge } = photos[0];
    for (const photo of photos) {
      if (!photo.matched) continue;
      photo.scale = scale;
      photo.zoom = zoom;
      photo.corners = corners;
      photo.edge = edge;
      movePhoto(photo, photo.dx, photo.dy);
    }
  }

  function addPhoto(src) {
    const slot = template.frames.findIndex((_, i) => !photos.some(p => p.slot === i));
    const photo = {
      src, slot, scale: 1, zoom: 1, dx: 0, dy: 0, video: src instanceof HTMLVideoElement,
      corners: template.frames[slot][5] ?? 8, edge: 'sharp', matched: false,
      thumb: document.createElement('button'), target: document.createElement('button'),
    };
    const { thumb, target } = photo;
    thumb.type = target.type = 'button';
    target.className = 'layout-photo-target';
    const image = document.createElement('canvas');
    image.width = image.height = 80;
    image.setAttribute('aria-hidden', 'true');
    drawCover(image.getContext('2d'), src, 0, 0, 80, 80);
    thumb.append(image);
    if (photo.video) thumb.classList.add('layout-video-thumb');
    let moved = false;
    thumb.onclick = () => selectPhoto(photo);
    target.onclick = e => { if (!e.detail || !moved) selectPhoto(photo); };
    target.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      moved = false;
      selectPhoto(photo, false);
      const r = board.getBoundingClientRect();
      drag = { pointer: e.pointerId, x: e.clientX, y: e.clientY, w: r.width, h: r.height, dx: photo.dx, dy: photo.dy };
      target.setPointerCapture(e.pointerId);
    };
    target.onpointermove = e => {
      if (e.pointerId !== drag?.pointer) return;
      if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
      moved = true;
      movePhoto(photo, drag.dx + (e.clientX - drag.x) / drag.w, drag.dy + (e.clientY - drag.y) / drag.h);
    };
    target.onlostpointercapture = () => { drag = null; };
    target.onkeydown = e => {
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!(e.key in directions)) return;
      e.preventDefault();
      const [x, y] = directions[e.key], step = e.shiftKey ? .04 : .01;
      selectPhoto(photo);
      movePhoto(photo, photo.dx + x * step, photo.dy + y * step);
    };
    photos.push(photo);
    stack.push(photo);
    filmstrip.append(thumb);
    photoTargets.append(target);
    selected = photo;
  }

  function appendPhotos(sources) {
    if (!sources.length) return;
    const count = photos.length + sources.length;
    if (count > template.frames.length) applyTemplate(TEMPLATES.find(item => item.frames.length === count));
    sources.forEach(addPhoto);
  }

  async function importMedia(files) {
    if (busy || !files.length || photos.length === LIMIT) return;
    const count = Math.min(LIMIT - photos.length, files.length);
    const batch = serial;
    const sources = [];
    busy = true;
    pausePreview();
    status('Opening media…');
    refresh();
    try {
      for (const file of files) {
        if (sources.length >= count || batch !== serial) break;
        try {
          if (isVideoFile(file)) { sources.push(await openVideo(file)); continue; }
          const { src, w, h } = await decode(file);
          try { sources.push(downscale(src, w, h, LAYOUT_SOURCE_SIZE)); }
          finally { src.close?.(); }
        } catch { /* Try the rest of the selected files. */ }
      }
      if (batch !== serial) return;
      appendPhotos(sources);
      if (sources.some(src => src instanceof HTMLVideoElement) && motionTime) {
        await seekVideos(videos(), motionTime).catch(() => {});
      }
      if (batch !== serial) return;
      status(!sources.length ? 'Couldn’t open this media. Try a photo or MP4 video.'
        : sources.length < count ? 'Some files couldn’t be opened.'
        : files.length > count ? 'This layout holds up to four items.' : '');
    } finally {
      for (const src of sources) if (src instanceof HTMLVideoElement && !photos.some(photo => photo.src === src)) closeVideo(src);
      if (batch === serial) { busy = false; refresh(); }
    }
  }

  async function useCurrentEdit() {
    if (!hasEdit() || busy || photos.length === LIMIT) return;
    const batch = serial;
    busy = true;
    status('Adding the current edit…');
    refresh();
    try {
      const source = await captureEdit();
      if (batch !== serial) return;
      appendPhotos([source]);
      status('');
    } catch {
      if (batch === serial) status('Couldn’t add the current edit. Try again.');
    } finally {
      if (batch === serial) { busy = false; refresh(); }
    }
  }

  $('btnLayouts').onclick = () => {
    workspace.showModal();
    refresh();
    updateCanvasRatio();
    if (firstOpen && hasEdit()) useCurrentEdit();
    firstOpen = false;
  };
  $('layoutClose').onclick = () => workspace.close();
  workspace.addEventListener('close', () => {
    if (workspace.open) return;
    serial++;
    pausePreview();
    busy = false;
    status('');
    scratch.width = scratch.height = 1;
  });
  fromEdit.onclick = useCurrentEdit;
  fileInput.onchange = () => {
    const files = Array.from(fileInput.files);
    fileInput.value = '';
    importMedia(files);
  };
  add.onkeydown = e => {
    if (!fileInput.disabled && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      fileInput.click();
    }
  };
  workspace.ondragover = e => e.preventDefault();
  workspace.ondrop = e => {
    e.preventDefault();
    importMedia(Array.from(e.dataTransfer.files).filter(f => !f.type || f.type.startsWith('image/') || isVideoFile(f)));
  };
  workspace.onpaste = e => {
    const files = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/') || isVideoFile(f));
    if (files.length) { e.preventDefault(); importMedia(files); }
  };

  backgrounds.onclick = e => {
    const button = e.target.closest('[data-background]');
    if (!button) return;
    background = button.dataset.background;
    board.dataset.background = background;
    setPressed(backgrounds.children, b => b === button);
    queuePaint();
  };
  ratios.onclick = e => {
    const button = e.target.closest('[data-ratio]');
    if (!button) return;
    canvasRatio = button.dataset.ratio;
    $('layoutCustomRatio').hidden = canvasRatio !== 'custom';
    updateCanvasRatio();
  };
  function updateRatio() {
    if (!widthInput.validity.valid || !heightInput.validity.valid) return;
    customRatio = widthInput.valueAsNumber / heightInput.valueAsNumber;
    if (canvasRatio === 'custom') updateCanvasRatio();
  }
  widthInput.oninput = heightInput.oninput = updateRatio;
  new ResizeObserver(fitBoard).observe(fit);

  sizeInput.oninput = () => {
    selected.scale = sizeInput.valueAsNumber / 100;
    movePhoto(selected, selected.dx, selected.dy);
    applyMatched();
    refreshSelection();
  };
  zoomInput.oninput = () => {
    selected.zoom = zoomInput.valueAsNumber / 100;
    applyMatched();
    refreshSelection();
    queuePaint();
  };
  cornersInput.oninput = () => {
    selected.corners = cornersInput.valueAsNumber;
    applyMatched();
    refreshSelection();
    queuePaint();
  };
  edges.onclick = e => {
    const button = e.target.closest('[data-edge]');
    if (!button || !selected) return;
    selected.edge = button.dataset.edge;
    applyMatched();
    refreshSelection();
    queuePaint();
  };
  match.onclick = () => {
    selected.matched = !selected.matched;
    applyMatched();
    refreshSelection();
  };
  front.onclick = () => {
    stack = stack.filter(photo => photo !== selected);
    stack.push(selected);
    refreshSelection();
    selected.thumb.focus({ preventScroll: true });
    queuePaint();
  };
  remove.onclick = () => {
    const index = photos.indexOf(selected);
    stack = stack.filter(photo => photo !== selected);
    photos.splice(index, 1);
    if (selected.video) {
      pausePreview();
      closeVideo(selected.src);
      motionTime = Math.min(motionTime, duration());
    }
    if (index === 0) photos.forEach(photo => { photo.matched = false; });
    selected.thumb.remove();
    selected.target.remove();
    selected = photos[Math.min(index, photos.length - 1)] ?? null;
    status('');
    refresh();
    (selected?.thumb ?? add).focus({ preventScroll: true });
  };

  function exportDimensions(r, video) {
    const size = video ? VIDEO_SIZE : EXPORT_SIZE, step = video ? 2 : 1;
    const pixels = n => Math.max(step, step * Math.round(size * n / step));
    return [pixels(Math.min(1, r)), pixels(Math.min(1, 1 / r))];
  }

  function selectFormat(format) {
    capture?.abort();
    capture = null;
    exportToken++;
    ready = null;
    setPressed(formats.children, b => b.dataset.format === format);
    const video = format === 'video';
    const [w, h] = exportDimensions(ratio(), video);
    $('layoutSaveInfo').textContent = video
      ? `${w} × ${h} px · ${timecode(duration())} · Silent${background === 'transparent' ? ' · Black background' : ''}`
      : `${w} × ${h} px · PNG${background === 'transparent' ? ' · Transparent' : ''}`;
    if (video && !canRecordLayout()) {
      $('layoutSaveInfo').textContent = 'This browser can export a PNG frame.';
      download.disabled = true;
      download.textContent = 'Video export unavailable';
    } else if (video) {
      download.disabled = false;
      download.textContent = 'Render Video';
    } else prepareExport(false);
  }

  async function prepareExport(video) {
    const token = ++exportToken, r = ratio(), time = motionTime, sources = videos();
    const [w, h] = exportDimensions(r, video);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const work = document.createElement('canvas');
    const controller = new AbortController();
    capture = controller;
    const info = $('layoutSaveInfo');
    const draw = () => renderBoard(canvas, stack, template, r, video && background === 'transparent' ? 'black' : background, work);
    download.disabled = true;
    download.textContent = video ? 'Rendering…' : 'Preparing PNG…';
    if (video) for (const button of formats.children) button.disabled = true;
    try {
      let blob;
      if (video) {
        let percent = -1;
        blob = await recordLayout(canvas, sources, duration(), draw, progress => {
          const next = Math.floor(progress * 100);
          if (next !== percent) { download.textContent = `Rendering ${next}%`; percent = next; }
        }, controller.signal);
      } else {
        await new Promise(resolve => setTimeout(resolve, 50));
        if (token !== exportToken || !save.open) return;
        if (sources.length) await seekVideos(sources, time);
        draw();
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      }
      if (token !== exportToken || !save.open) return;
      if (!blob) throw new Error('Image encoding failed');
      const type = blob.type.split(';')[0];
      const ext = video ? (type === 'video/mp4' ? 'mp4' : 'webm') : 'png';
      const file = new File([blob], `mottle-layout.${ext}`, { type });
      const share = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] });
      ready = { file, share };
      download.textContent = share ? 'Save or Share' : `Download ${ext.toUpperCase()}`;
      download.disabled = false;
    } catch {
      if (token === exportToken && save.open) {
        info.textContent = 'Couldn’t render the layout. Try again with this tab open.';
        download.disabled = !video;
        download.textContent = video ? 'Render Video' : 'PNG unavailable';
      }
    } finally {
      canvas.width = canvas.height = 1;
      work.width = work.height = 1;
      if (capture === controller) capture = null;
      if (video) {
        for (const button of formats.children) button.disabled = false;
        await seekVideos(sources.filter(v => videos().includes(v)), time).catch(() => {});
        queuePaint();
      }
    }
  }
  exportBtn.onclick = () => {
    if (!photos.length) return;
    pausePreview();
    formats.hidden = !duration();
    save.showModal();
    selectFormat(duration() && canRecordLayout() ? 'video' : 'png');
  };
  formats.onclick = e => {
    const button = e.target.closest('[data-format]');
    if (button && button.getAttribute('aria-pressed') !== 'true') selectFormat(button.dataset.format);
  };
  download.onclick = async () => {
    if (!ready) {
      if (formats.querySelector('[data-format="video"][aria-pressed="true"]')) prepareExport(true);
      return;
    }
    const { file, share } = ready;
    if (share) {
      try { await navigator.share({ files: [file] }); }
      catch (e) {
        if (e.name !== 'AbortError') {
          ready.share = false;
          download.textContent = 'Download File';
        }
        return;
      }
    } else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    }
    save.close();
  };
  save.addEventListener('close', () => {
    if (save.open) return;
    capture?.abort();
    exportToken++;
    ready = null;
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !workspace.open) return;
    if (save.open) capture?.abort();
    else pausePreview();
  });

  return { isOpen: () => workspace.open };
}
