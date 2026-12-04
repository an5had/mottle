// Image-aware blend suggestions.
// 1) Characterise the photo and the texture.
// 2) Give each blend mode a prior from what kind of texture it is.
// 3) Score each candidate by actually rendering it over the photo and
//    measuring clipping, tonal shift and loss of structure.
import { MODES } from './modes.js';

const L = (r, g, b) => (0.3 * r + 0.59 * g + 0.11 * b) / 255;

export function stats(px) {
  const n = px.length / 4;
  let sum = 0, sum2 = 0, sat = 0, dark = 0, bright = 0, clip = 0;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2];
    const l = L(r, g, b);
    sum += l; sum2 += l * l;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    sat += mx ? (mx - mn) / mx : 0;
    if (l < 0.2) dark++;
    if (l > 0.8) bright++;
    if (l < 0.02 || l > 0.98) clip++;
  }
  const mean = sum / n;
  return {
    mean, std: Math.sqrt(Math.max(0, sum2 / n - mean * mean)), sat: sat / n,
    dark: dark / n, bright: bright / n, clip: clip / n,
  };
}

function compare(base, res) {
  const n = base.length / 4;
  let sb = 0, sr = 0, sbb = 0, srr = 0, sbr = 0, diff = 0, clip = 0;
  for (let i = 0; i < base.length; i += 4) {
    const b = L(base[i], base[i + 1], base[i + 2]);
    const r = L(res[i], res[i + 1], res[i + 2]);
    sb += b; sr += r; sbb += b * b; srr += r * r; sbr += b * r;
    diff += (Math.abs(base[i] - res[i]) + Math.abs(base[i + 1] - res[i + 1]) + Math.abs(base[i + 2] - res[i + 2])) / 765;
    if (r < 0.02 || r > 0.98) clip++;
  }
  const cov = sbr / n - (sb / n) * (sr / n);
  const vb = sbb / n - (sb / n) ** 2, vr = srr / n - (sr / n) ** 2;
  return {
    corr: vb > 1e-6 && vr > 1e-6 ? cov / Math.sqrt(vb * vr) : 0,
    shift: sr / n - sb / n, diff: diff / n, clip: clip / n,
  };
}

export function classifyTexture(t) {
  let kind;
  if (t.mean < 0.32 && t.dark > 0.45) kind = 'light-on-dark';
  else if (t.mean > 0.66 && t.bright > 0.3) kind = 'dark-on-light';
  else if (Math.abs(t.mean - 0.5) < 0.17) kind = 'neutral';
  else kind = t.mean < 0.5 ? 'light-on-dark' : 'dark-on-light';
  return { kind, colorful: t.sat > 0.28 };
}

const PRIORS = {
  'light-on-dark': { screen: 1, 'linear-dodge': .82, lighten: .72, 'color-dodge': .5, 'lighter-color': .45, 'soft-light': .3, overlay: .28 },
  'dark-on-light': { multiply: 1, 'linear-burn': .8, darken: .72, 'color-burn': .5, 'darker-color': .42, 'soft-light': .35, overlay: .3 },
  'neutral':       { overlay: 1, 'soft-light': .96, 'linear-light': .66, 'hard-light': .62, 'vivid-light': .38, 'pin-light': .3, luminosity: .25 },
};

export function suggest({ base, tex, results, neutral = true }) {
  const tc = classifyTexture(tex);
  const prior = {};
  MODES.forEach(m => prior[m.key] = 0.05);
  prior.normal = 0.12;
  if (neutral) { prior.color = prior.hue = prior.saturation = 0; }
  Object.assign(prior, PRIORS[tc.kind]);

  const lowKey = base.mean < 0.36, highKey = base.mean > 0.64;
  const contrasty = base.std > 0.27, mono = base.sat < 0.08;
  if (lowKey) { prior.multiply -= .25; prior['linear-burn'] -= .3; prior['color-burn'] -= .3; prior.screen += .08; prior['soft-light'] += .1; prior.overlay -= .08; }
  if (highKey) { prior.screen -= .2; prior['linear-dodge'] -= .3; prior['color-dodge'] -= .3; prior.multiply += .08; }
  if (contrasty) { prior['soft-light'] += .1; prior['hard-light'] -= .1; prior['vivid-light'] -= .1; prior['linear-light'] -= .08; }
  if (!neutral && tc.colorful && tc.kind !== 'light-on-dark') { prior.color += mono ? .55 : .2; prior.hue += mono ? .15 : .05; prior['soft-light'] += .05; }

  // how strongly the texture should read at its most visible points (97th percentile change)
  const targetPeak = { 'light-on-dark': 0.42, 'dark-on-light': 0.30, neutral: 0.12 }[tc.kind];
  const targetMean = { 'light-on-dark': 0.06, 'dark-on-light': 0.05, neutral: 0.035 }[tc.kind];
  const familyCap = { Contrast: 0.75, Normal: 0.35, Inversion: 0.5, Component: 0.8, Darken: 0.9, Lighten: 1 };

  const ranked = MODES.map(m => {
    const r = results[m.key];
    let score = prior[m.key];
    let opacity = 1;
    if (r) {
      const newClip = Math.max(0, r.clip - base.clip);
      score += -1.4 * newClip - 0.6 * Math.max(0, Math.abs(r.shift) - 0.12) + 0.3 * (r.corr - 0.8);
      // strength is limited by both the strongest marks (peak) and the overall change (mean),
      // so dense textures like plaster don't overwhelm the photo
      const peak = r.peak ?? r.diff * 3;
      const byPeak = peak > 0.002 ? targetPeak / peak : 1;
      const byMean = r.diff > 0.001 ? targetMean / r.diff : 1;
      opacity = Math.min(byPeak, byMean);
      opacity = Math.min(familyCap[m.group] ?? 1, Math.max(0.2, opacity));
      opacity = Math.round(opacity * 20) / 20;
    }
    return { key: m.key, label: m.label, score, opacity };
  }).sort((a, b) => b.score - a.score);

  const top = ranked.slice(0, 3).map(s => ({ ...s, reason: reasonFor(s.key, tc, { lowKey, highKey, contrasty, mono }) }));
  const tags = [
    lowKey ? 'Low-key photo' : highKey ? 'High-key photo' : 'Balanced exposure',
    contrasty ? 'high contrast' : base.std < 0.14 ? 'flat tones' : null,
    mono ? 'monochrome' : null,
  ].filter(Boolean).join(' · ');
  const texTag = { 'light-on-dark': 'Light detail on black', 'dark-on-light': 'Dark detail on white', neutral: 'Mid-grey texture' }[tc.kind] + (tc.colorful ? ', colourful' : '');
  return { top, ranked, kind: tc.kind, photoTag: tags, texTag };
}

function reasonFor(key, tc, f) {
  const base = {
    screen: 'Black falls away and only the light parts of the texture remain.',
    'linear-dodge': 'Adds the texture’s brightness for punchy, glowing highlights.',
    lighten: 'Only texture pixels brighter than your photo show through.',
    'color-dodge': 'Intense, saturated glow where the texture is bright.',
    'lighter-color': 'Keeps whichever colour is brighter — clean, no colour mixing.',
    multiply: 'White falls away and only the dark marks of the texture remain.',
    'linear-burn': 'Deeper, richer darkening than Multiply for a worn look.',
    darken: 'Only texture pixels darker than your photo show through.',
    'color-burn': 'Dark, saturated burn into the midtones.',
    'darker-color': 'Keeps whichever colour is darker — crisp marks, no mixing.',
    overlay: 'Mid-grey is invisible; texture adds contrast and bite to midtones.',
    'soft-light': 'A gentler Overlay — adds texture without crushing tones.',
    'hard-light': 'Strong, gritty texture driven by the texture’s own tones.',
    'vivid-light': 'Very strong contrast texture; use at low opacity.',
    'linear-light': 'Sharp, crunchy texture — great for grain at low opacity.',
    'pin-light': 'Replaces tones selectively for a stylised, graphic effect.',
    color: 'Tints your photo with the texture’s colours while keeping its detail.',
    hue: 'Shifts hues toward the texture while keeping saturation and tone.',
    luminosity: 'Uses only the texture’s tones, ignoring its colour.',
    normal: 'Simple overlay — the texture sits on top at reduced opacity.',
  }[key] || 'An experimental look for this combination.';
  let ctx = '';
  if (f.lowKey && ['screen', 'soft-light', 'lighten'].includes(key)) ctx = ' Your photo is low-key, so this protects the shadows.';
  else if (f.highKey && ['multiply', 'darken', 'linear-burn'].includes(key)) ctx = ' Your photo is bright, so it keeps the highlights from blowing out.';
  else if (f.contrasty && key === 'soft-light') ctx = ' Your photo already has strong contrast, so the softer mode suits it.';
  else if (f.mono && key === 'color') ctx = ' Your photo is near-monochrome, so it takes the tint cleanly.';
  return base + ctx;
}
