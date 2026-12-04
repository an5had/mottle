// Onboarding (first visit in a browser tab), install help, and the About screen.

const $ = s => document.querySelector(s);
const SEEN = 'mottle.onboarded.v1';
const standalone = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(navigator.userAgent);
const remember = () => { try { localStorage.setItem(SEEN, '1'); } catch { /* private mode */ } };
const seen = () => { try { return !!localStorage.getItem(SEEN); } catch { return false; } };

// Chromium offers a real install prompt; keep it for the Install button
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; syncInstall(); });
addEventListener('appinstalled', () => { deferred = null; closeOnboarding(); });

function installHow() {
  if (standalone()) return '<p class="ob-note">You’re already running the installed app. Look at you, an early adopter of a technology from 2015.</p>';
  if (deferred) return '';
  if (isIOS) return `<ol class="ob-steps">
      <li>Tap <b>Share</b> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M6 12v7a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-7"/></svg> in Safari’s toolbar</li>
      <li>Scroll down, tap <b>Add to Home Screen</b></li>
      <li>Tap <b>Add</b>. That’s it. No App Store, no password you forgot in 2019.</li></ol>`;
  if (isAndroid) return `<ol class="ob-steps"><li>Open the browser menu <b>⋮</b></li><li>Tap <b>Install app</b> or <b>Add to Home screen</b></li></ol>`;
  return `<ol class="ob-steps"><li>Look for the install icon at the right end of the address bar</li><li>Or open the browser menu and choose <b>Install Mottle</b></li></ol>`;
}
function syncInstall() {
  const how = $('#obHow'), btn = $('#obInstall');
  if (!how) return;
  how.innerHTML = installHow();
  btn.hidden = !deferred;
}

let slide = 0;
function show(i) {
  const slides = [...document.querySelectorAll('.ob-slide')];
  slide = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((s, k) => s.classList.toggle('on', k === slide));
  document.querySelectorAll('.ob-dots i').forEach((d, k) => d.classList.toggle('on', k === slide));
  const last = slide === slides.length - 1;
  $('#obNext').textContent = last ? 'Start making things' : ['Show me how', 'Sounds good', 'How do I add it?'][slide];
  $('#obSkip').textContent = last ? 'Maybe later (we’ll pretend we’re fine)' : 'Skip intro';
  if (last) syncInstall();
}
export function openOnboarding() {
  closeAbout();
  show(0);
  $('#onboard').classList.add('on');
}
function closeOnboarding() { $('#onboard').classList.remove('on'); remember(); }

export function openAbout() { $('#about').classList.add('on'); }
function closeAbout() { $('#about').classList.remove('on'); }

export function initWelcome() {
  $('#obNext').onclick = () => { if (slide === document.querySelectorAll('.ob-slide').length - 1) closeOnboarding(); else show(slide + 1); };
  $('#obSkip').onclick = closeOnboarding;
  $('#obInstall').onclick = async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice.catch(() => ({}));
    deferred = null; syncInstall();
    if (outcome === 'accepted') closeOnboarding();
  };
  // swipe between slides
  let x0 = null;
  const card = $('#onboard .ob-card');
  card.addEventListener('pointerdown', e => { x0 = e.clientX; });
  card.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(slide + (dx < 0 ? 1 : -1)); });

  $('#brandBtn').onclick = openAbout;
  $('#aboutClose').onclick = closeAbout;
  $('#about').addEventListener('click', e => { if (e.target.id === 'about') closeAbout(); });
  $('#aboutIntro').onclick = openOnboarding;
  $('#aboutInstall').hidden = standalone();
  $('#aboutInstall').onclick = () => { openOnboarding(); show(document.querySelectorAll('.ob-slide').length - 1); };
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeAbout(); if ($('#onboard').classList.contains('on')) closeOnboarding(); } });

  if (!standalone() && !seen()) setTimeout(openOnboarding, 500);
}
