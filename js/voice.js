import { audio, clip, playClip } from './sound.js';
import { analyse, isVoice, vowelPart, FRAME } from './ear.js';
import { db } from './store.js';

const ua = navigator.userAgent;
const mobile = /Android|iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// On phones and tablets, browser recognition takes the microphone away from the
// game (or the other way round), so there the built-in ear works alone.
export const onlineAvailable = !!SR && !mobile;

export const mic = { state: 'off' }; // off | on | denied
let stream, node, buf, floor = 0.004, mutedUntil = 0, talkUntil = 0, opening;

export function hush(ms) { mutedUntil = Math.max(mutedUntil, performance.now() + ms); }

export function openMic() {
  if (mic.state === 'on' && stream.getAudioTracks()[0].readyState === 'live') { audio(); return Promise.resolve(true); }
  return opening ??= (async () => {
    try {
      const ctx = audio();
      if (navigator.audioSession) try { navigator.audioSession.type = 'play-and-record'; } catch { /* older iOS */ }
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } });
      node?.src.disconnect();
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
      an.fftSize = FRAME; src.connect(an); node = { src, an }; buf = new Float32Array(FRAME);
      mic.state = 'on';
    } catch { mic.state = 'denied'; }
    return mic.state === 'on';
  })().finally(() => { opening = null; });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && mic.state === 'on') openMic(); });

/**
 * Wait until somebody has spoken.
 * One syllable: `min` ms of voice are needed, `full` fires by itself, `pause` ms of silence end it.
 * A spell of several (`count`): pauses between the syllables are fine. It ends when enough was
 * said and then silence follows, never in the middle of a word.
 * onLevel(progress 0..1, loudness 0..1) runs on every slice.
 * Resolves { frames, heard } or null if `signal` aborts. A spell that stays far too
 * short resolves as { short: true }.
 */
export function listen({ min = 170, full = 900, pause = 260, count = 0, onLevel = () => {}, signal, online = false }) {
  return new Promise(resolve => {
    let frames = [], voiced = 0, silent = 0, parts = 0, run = 0, last = performance.now();
    const reset = () => { frames = []; voiced = silent = parts = run = 0; };
    const heard = []; let sr;
    if (online && db.online && onlineAvailable) {
      try {
        sr = new SR(); sr.lang = 'de-DE'; sr.interimResults = true; sr.maxAlternatives = 6; sr.continuous = true;
        sr.onresult = e => { for (const r of e.results) for (const a of r) heard.push(a.transcript); };
        sr.onerror = () => {}; sr.start();
      } catch { sr = null; }
    }
    const end = v => {
      clearInterval(timer); signal?.removeEventListener('abort', stop); onLevel(0, 0);
      // leave recognition a moment to deliver what it already heard
      if (sr) { try { sr.stop(); } catch { /* already stopped */ } }
      resolve(v);
    };
    const stop = () => end(null);
    const timer = setInterval(() => {
      const now = performance.now(), dt = Math.min(80, now - last); last = now;
      if (!node || now < mutedUntil || now < talkUntil) { reset(); onLevel(0, 0); return; }
      node.an.getFloatTimeDomainData(buf);
      const f = analyse(buf, node.an.context.sampleRate);
      if (isVoice(f, floor)) {
        voiced += dt; run += dt; frames.push(f);
        if (run >= 90 && run - dt < 90) parts++; // another piece of speech
        if (!count || run >= 90) silent = 0; else silent += dt;
      } else {
        silent += dt; if (silent > 120) run = 0;
        floor += (Math.min(f.rms, 0.05) - floor) * (f.rms < floor ? 0.3 : 0.03);
      }
      if (count) {
        onLevel(Math.min(1, Math.max(voiced / (count * 420), Math.min(parts, count) * .999 / count)), Math.min(1, f.rms * 6));
        const enough = voiced >= count * (parts >= count ? 110 : 160);
        if (enough && silent > (parts >= count ? 750 : 1300)) end({ frames, heard });
        else if (voiced > count * 2500) end({ frames, heard });
        else if (silent > 4000 && voiced > 200) end({ frames, heard, short: true });
        else if (silent > 1500 && voiced <= 200) reset();
        return;
      }
      onLevel(Math.min(1, voiced / full), Math.min(1, f.rms * 6));
      if (voiced >= full || (voiced >= min && silent > pause)) end({ frames, heard });
      else if (silent > pause * 2) reset();
    }, 25);
    if (signal?.aborted) stop(); else signal?.addEventListener('abort', stop);
  });
}
export const learnVowel = frames => vowelPart(frames, 0.1);

// ── the game speaks: only recordings, so every device sounds the same ──
let talk = null;
export const preload = names => names.forEach(clip);
export function quiet() { talk?.(); }
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

/**
 * Say one or more recordings, one after the other: 's/ma' is a syllable, 'v/lies' a line.
 * The ear stays shut meanwhile, so the game can't cast spells itself. Whoever speaks
 * next, or quiet(), cuts it short.
 */
export async function speak(...names) {
  quiet(); if (!db.sound) return;
  let src = null, over = false, stop; const stopped = new Promise(r => { stop = r; });
  const me = talk = () => { if (over) return; over = true; talkUntil = 0; hush(120); try { src?.stop(); } catch { /* not started */ } if (talk === me) talk = null; stop(); };
  talkUntil = Infinity;
  const bufs = await Promise.race([Promise.all(names.map(n => within(clip(n), 2500))), stopped]);
  for (const b of bufs || []) {
    if (over) return; if (!b) continue;
    src = playClip(b); await Promise.race([stopped, new Promise(r => setTimeout(r, b.duration * 1000 + 60))]);
  }
  me();
}
