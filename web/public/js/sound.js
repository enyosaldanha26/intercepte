let audioCtx = null;
let muted = localStorage.getItem('intercepte_muted') === '1';

function ensureCtx() {
  if (muted) return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

// o navegador só libera áudio depois de um toque; este destrava para o aviso de vez soar
document.addEventListener('pointerdown', () => ensureCtx(), { passive: true });

function sonar(delay, gainVal) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
  gain.connect(ctx.destination);
  for (const freq of [1568, 1580]) { // duas vozes quase iguais dão o tremor de água
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.93, now + 0.85);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.9);
  }
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  localStorage.setItem('intercepte_muted', muted ? '1' : '0');
  return muted;
}

export function playSfx(eventName) {
  if (muted) return;
  switch (eventName) {
    // sonar: um "piiing" longo que escorrega de tom, com dois ecos
    case 'myturn':
      [[0, 0.3], [0.5, 0.11], [0.95, 0.045]].forEach(([delay, gain]) => sonar(delay, gain));
      break;
    case 'scan':
      tone(520, 0.12, 'triangle', 0.08);
      tone(740, 0.14, 'triangle', 0.06, 0.07);
      break;
    case 'success':
      tone(523.25, 0.14, 'sine', 0.08);
      tone(659.25, 0.14, 'sine', 0.08, 0.08);
      tone(783.99, 0.22, 'sine', 0.09, 0.16);
      break;
    case 'fail':
      tone(220, 0.18, 'sawtooth', 0.06);
      tone(165, 0.28, 'sawtooth', 0.07, 0.12);
      break;
    case 'lamp':
      tone(880, 0.15, 'sine', 0.07);
      tone(1174, 0.25, 'sine', 0.07, 0.1);
      break;
    case 'emergency':
      tone(440, 0.16, 'square', 0.05);
      tone(587, 0.16, 'square', 0.05, 0.18);
      tone(440, 0.16, 'square', 0.05, 0.36);
      break;
    case 'victory':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.09, i * 0.11));
      break;
    case 'defeat':
      [300, 260, 210, 140].forEach((f, i) => tone(f, 0.32, 'sawtooth', 0.07, i * 0.16));
      break;
    case 'click':
      tone(680, 0.05, 'sine', 0.04);
      break;
    default:
      break;
  }
}
