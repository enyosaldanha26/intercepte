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

// uma batida na mesa: corpo grave que cai de tom mais um estalo curto
function knock(delay) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const now = ctx.currentTime + 0.03 + delay;
  const hit = (type, freq, endFreq, duration, gainVal, attack) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  };
  hit('sine', 190, 120, 0.11, 0.4, 0.002);
  hit('triangle', 900, 900, 0.025, 0.08, 0.001);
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
    // toc-toc: duas batidas discretas, como na mesa
    case 'myturn':
      [0, 0.17, 0.55, 0.72].forEach((delay) => knock(delay));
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
    // derrota: um bipe por casa perdida, o apito do sinal reto e a TV desligando
    case 'signal_drop':
      tone(330, 0.16, 'square', 0.04);
      tone(247, 0.2, 'square', 0.04, 0.12);
      break;
    case 'signal_dead':
      tone(196, 1.9, 'triangle', 0.09);
      tone(98, 1.9, 'sawtooth', 0.035);
      break;
    case 'power_off':
      [1400, 900, 500, 240, 110].forEach((f, i) => tone(f, 0.09, 'sine', 0.05, i * 0.05));
      break;
    case 'click':
      tone(680, 0.05, 'sine', 0.04);
      break;
    default:
      break;
  }
}
