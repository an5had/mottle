export const MAX_VIDEO_SECONDS = 30;
export const VIDEO_SIZE = 1920;

export function isVideoFile(file) {
  return file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm|ogv)$/i.test(file.name);
}

function waitForMedia(video, event, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const done = error => {
      clearTimeout(timer);
      video.removeEventListener(event, success);
      video.removeEventListener('error', fail);
      if (error) reject(error); else resolve();
    };
    const success = () => done();
    const fail = () => done(new Error('Couldn’t read the video'));
    const timer = setTimeout(fail, timeout);
    video.addEventListener(event, success, { once: true });
    video.addEventListener('error', fail, { once: true });
  });
}

export async function openVideo(file) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  try {
    const loaded = waitForMedia(video, 'loadeddata');
    video.src = URL.createObjectURL(file);
    await loaded;
    if (!Number.isFinite(video.duration) || video.duration <= 0) throw new Error('Unknown video duration');
    return video;
  } catch (error) {
    closeVideo(video);
    throw error;
  }
}

export function closeVideo(video) {
  video.pause();
  URL.revokeObjectURL(video.src);
  video.removeAttribute('src');
  video.load();
}

export async function seekVideos(videos, time) {
  await Promise.all(videos.map(async video => {
    const target = Math.max(0, Math.min(time, video.duration - .02));
    if (Math.abs(video.currentTime - target) < .015 && !video.seeking) return;
    const seeked = waitForMedia(video, 'seeked', 5000);
    video.currentTime = target;
    await seeked;
  }));
}

export const canRecordLayout = () => Boolean(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);

export async function recordLayout(canvas, videos, duration, paint, progress, signal) {
  await seekVideos(videos, 0);
  signal.throwIfAborted();
  paint();
  const stream = canvas.captureStream(24);
  try {
    const types = ['video/mp4;codecs=avc1.420028', 'video/mp4', 'video/webm;codecs=vp8', 'video/webm'];
    const mimeType = types.find(type => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5000000 });
    const chunks = [];
    return await new Promise((resolve, reject) => {
      let raf = 0, settled = false;
      const finish = (error, blob) => {
        if (settled) return;
        settled = true;
        cancelAnimationFrame(raf);
        signal.removeEventListener('abort', abort);
        if (recorder.state !== 'inactive') recorder.stop();
        if (error) reject(error); else resolve(blob);
      };
      const abort = () => finish(signal.reason);
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: chunks[0]?.type || recorder.mimeType });
        finish(blob.size ? null : new Error('No video frames recorded'), blob);
      };
      recorder.onerror = e => finish(e.error || new Error('Video encoder failed'));
      signal.addEventListener('abort', abort, { once: true });
      try { recorder.start(); }
      catch (error) { finish(error); return; }
      let started;
      const step = now => {
        const elapsed = Math.min(duration, (now - started) / 1000);
        try {
          paint();
          progress(elapsed / duration);
          if (elapsed < duration) raf = requestAnimationFrame(step);
          else recorder.stop();
        } catch (error) { finish(error); }
      };
      Promise.all(videos.map(video => video.play())).then(() => {
        started = performance.now();
        if (!settled) raf = requestAnimationFrame(step);
      }).catch(finish);
    });
  } finally {
    videos.forEach(video => video.pause());
    stream.getTracks().forEach(track => track.stop());
  }
}
