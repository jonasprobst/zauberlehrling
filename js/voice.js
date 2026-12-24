import { audio } from './sound.js';
import { analyse, isVoice, vowelPart, FRAME } from './ear.js';
import { db } from './store.js';

const ua = navigator.userAgent;
const mobile = /Android|iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// On phones and tablets, browser recognition takes the microphone away from the
// game (or the other way round), so there the built-in ear works alone.
export const onlineAvailable = !!SR && !mobile;

export const mic = { state: 'off' }; // off | on | denied
let stream, node, buf, floor = 0.004, mutedUntil = 0, opening;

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
 * min/full: ms of voice needed / at which the spell fires by itself; pause: silence that ends it.
 * onLevel(progress 0..1, loudness 0..1) runs on every slice.
 * Resolves { frames, heard } or null if `signal` aborts. With `short`, a voice
 * that stops too early resolves as { short: true } instead of being forgotten.
 */
export function listen({ min = 170, full = 900, pause = 260, onLevel = () => {}, signal, online = false, short = false }) {
  return new Promise(resolve => {
    let frames = [], voiced = 0, silent = 0, last = performance.now();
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
      if (!node || now < mutedUntil) { frames = []; voiced = silent = 0; onLevel(0, 0); return; }
      node.an.getFloatTimeDomainData(buf);
      const f = analyse(buf, node.an.context.sampleRate);
      if (isVoice(f, floor)) { voiced += dt; silent = 0; frames.push(f); }
      else {
        silent += dt;
        floor += (Math.min(f.rms, 0.05) - floor) * (f.rms < floor ? 0.3 : 0.03);
      }
      onLevel(Math.min(1, voiced / full), Math.min(1, f.rms * 6));
      if (voiced >= full || (voiced >= min && silent > pause)) end({ frames, heard });
      else if (short && voiced > 200 && silent > pause * 1.4) end({ frames, heard, short: true });
      else if (silent > pause * 2) { frames = []; voiced = 0; }
    }, 25);
    if (signal?.aborted) stop(); else signal?.addEventListener('abort', stop);
  });
}
export const learnVowel = frames => vowelPart(frames, 0.1);

// ── the game speaks ──
let german;
const findVoice = () => { const v = speechSynthesis.getVoices().filter(v => v.lang.startsWith('de')); german = v.find(x => /Anna|Petra|Google|Katja|natural/i.test(x.name)) || v[0]; };
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
export const canSpeak = () => !!window.speechSynthesis && !!german;

/** iOS only lets a page talk if the first words come straight from a tap. */
export const prime = () => window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));

/** Speaks and keeps the ear shut meanwhile, so the game can't cast spells itself. */
export function speak(text, { rate = 0.9, pitch = 1.1 } = {}) {
  if (!canSpeak() || !db.sound) return Promise.resolve();
  return new Promise(done => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), guess = 900 + text.length * 95;
    u.voice = german; u.lang = 'de-DE'; u.rate = rate; u.pitch = pitch;
    hush(guess);
    let over = false;
    const fin = () => { if (over) return; over = true; clearTimeout(t); mutedUntil = performance.now() + 250; done(); };
    const t = setTimeout(fin, guess + 1500); // some browsers never report the end
    u.onend = u.onerror = fin;
    speechSynthesis.speak(u);
  });
}
export const quiet = () => window.speechSynthesis?.cancel();
