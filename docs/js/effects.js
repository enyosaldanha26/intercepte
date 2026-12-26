// Animações que todos os jogadores veem
import { playSfx as sound } from './sound.js?v=9a42b181';
import { cardImage } from './board.js?v=9a42b181';

let timers = [];
let nodes = [];

const later = (ms, fn) => timers.push(setTimeout(fn, ms));

export function cancelEffects() {
  timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  timers = [];
  nodes.forEach((n) => n.remove());
  nodes = [];
}

function add(className, parent = document.body) {
  const el = document.createElement('div');
  el.className = className;
  parent.appendChild(el);
  if (parent === document.body) nodes.push(el);
  return el;
}

// A letra sai de baixo, voa até a posição escolhida e recebe ✔ ou ✕. Devolve a duração em ms.
export function playTuneAnimation(rack, ev, renderRackSlots, playSfx) {
  const hits = ev.type === 'tune_success' ? ev.hits : [];
  const misses = ev.misses || [];
  const positions = [...hits, ...misses];

  const overlay = add('tune-overlay');
  const box = add('tune-box', overlay);
  const title = add('tune-title', box);
  title.textContent = `🎯 Sintonizar em ${rack.label}: letra ${ev.letter} na posição ${positions.map((p) => p + 1).join(' e ')}`;
  // suporte como estava antes da jogada
  const before = { ...rack, misses: (rack.misses || []).filter((m) => !(m.letter === ev.letter && misses.includes(m.pos))), slots: rack.slots.map((s, i) => (hits.includes(i) ? { type: 'hidden' } : s)) };
  const holder = renderRackSlots(before, { selectedPositions: positions });
  box.appendChild(holder);
  const result = add('tune-result', box);

  const tiles = holder.querySelectorAll('.rack-slot-tile');
  for (const pos of positions) {
    const target = tiles[pos].getBoundingClientRect();
    const card = document.createElement('img');
    card.className = 'tune-card';
    card.src = cardImage(ev.letter, ev.wild);
    card.alt = ev.letter;
    const w = 150;
    const h = w * (560 / 360);
    const x = window.innerWidth / 2 - w / 2;
    const y = window.innerHeight - h - 24;
    Object.assign(card.style, { left: `${x}px`, top: `${y}px`, width: `${w}px` });
    overlay.appendChild(card);
    const scale = target.width / w;
    card.animate(
      [
        { transform: 'translate(0, 0) scale(0.4)', opacity: 0 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.3 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0.45 },
        { transform: `translate(${target.left - x}px, ${target.top - y}px) scale(${scale})`, opacity: 1 }
      ],
      { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }
    );
    later(1500, () => card.remove());
  }

  later(1500, () => {
    for (const pos of positions) {
      const ok = hits.includes(pos);
      const tile = tiles[pos];
      tile.classList.remove('selected');
      tile.classList.add(ok ? 'tune-hit' : 'tune-miss');
      tile.innerHTML = ok
        ? `<img src="assets/mini/${ev.letter}.webp" alt="${ev.letter}" /><span class="tune-mark">✔</span>`
        : `<span class="tune-letter">${ev.letter}</span><span class="tune-mark">✕</span>`;
    }
    result.textContent = hits.length ? 'SINTONIZADO!' : 'NÃO É AQUI!';
    result.className = 'tune-result ' + (hits.length ? 'ok' : 'bad');
    if (hits.length) playSfx('success');
  });

  const duration = hits.length ? 3400 : 2800;
  // na falha o quadro continua atrás do letreiro "FALHA!"
  later(hits.length ? duration : duration + 2250, () => overlay.remove());
  return duration;
}

// Derrota: o monitor perde o sinal casa por casa, a onda fica reta e a tela apaga como uma TV antiga
export function playSignalLost(done) {
  cancelEffects();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = add('lost-overlay');
  overlay.innerHTML = `
    <div class="console lost-console" role="img" aria-label="Sinal perdido">
      <div class="crt"><div class="crt-screen">
        <div class="lost-picture">
          <div class="crt-top"><span>TRANSMISSÃO INTERCEPTADA</span><span>CANAL 06</span></div>
          <div class="lost-middle">
            <div class="crt-word">${[...'SINAL'].map((l) => `<b>${l}</b>`).join('')}</div>
            <div class="lost-title">SINAL<br />PERDIDO</div>
          </div>
          <div class="crt-trilha">${[3, 2, 1, 0].map((n) => `<i class="${n < 3 ? 'risco' : 'aqui'}">${n}</i>`).join('')}</div>
          <canvas class="lost-wave"></canvas>
          <div class="lost-status">RECEBENDO SINAL...</div>
        </div>
        <canvas class="lost-static" width="200" height="130"></canvas>
      </div></div>
      <div class="morse">${'..-.-..-.--..-.'.split('').map((c) => `<i class="${c === '-' ? 't' : ''}"></i>`).join('')}<i class="led"></i></div>
    </div>
    <span class="lost-skip">Toque para pular</span>`;

  const $ = (q) => overlay.querySelector(q);
  const status = $('.lost-status');
  const tiles = [...overlay.querySelectorAll('.crt-word b')];
  const steps = [...overlay.querySelectorAll('.crt-trilha i')];
  const lights = [...overlay.querySelectorAll('.morse i:not(.led)')];
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    cancelEffects();
    done();
  };
  overlay.addEventListener('click', close);

  const die = () => {
    overlay.classList.add('dead');
    steps.forEach((s, i) => s.classList.toggle('aqui', i === 3));
    status.textContent = 'TRANSMISSÃO ENCERRADA';
    $('.crt-top span').textContent = 'SEM SINAL';
  };
  if (calm) {
    die();
    later(2800, close);
    return;
  }

  // o marcador desce a trilha até o zero
  [900, 1700, 2500].forEach((ms, i) => later(ms, () => {
    steps.forEach((s, j) => s.classList.toggle('aqui', j === i + 1));
    sound('signal_drop');
  }));
  later(1300, () => {
    overlay.classList.add('dying');
    status.textContent = 'SINAL CAINDO...';
  });
  // cada letra se embaralha e some
  tiles.forEach((tile, i) => {
    for (let k = 0; k < 7; k++) later(1300 + i * 260 + k * 60, () => { tile.textContent = String.fromCharCode(65 + Math.floor(Math.random() * 26)); });
    later(1300 + i * 260 + 420, () => {
      tile.textContent = '_';
      tile.className = 'falta';
    });
  });
  lights.forEach((light, i) => later(1300 + (lights.length - i) * 110, () => light.classList.add('apagada')));
  later(3100, () => {
    die();
    sound('signal_dead');
  });
  later(5700, () => {
    overlay.classList.add('off');
    sound('power_off');
  });
  later(6900, close);

  // onda e chuvisco
  const wave = $('.lost-wave');
  const grain = $('.lost-static');
  const wctx = wave.getContext('2d');
  const gctx = grain.getContext('2d');
  const image = gctx.createImageData(grain.width, grain.height);
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  wave.width = Math.round(wave.clientWidth * ratio);
  wave.height = Math.round(wave.clientHeight * ratio);
  const start = performance.now();
  let lastGrain = 0;
  const draw = (now) => {
    if (!overlay.isConnected || overlay.classList.contains('off')) return;
    const t = (now - start) / 1000;
    const fall = Math.min(1, Math.max(0, (t - 1.3) / 1.8)); // 0 = sinal cheio, 1 = reto
    const { width: w, height: h } = wave;
    wctx.clearRect(0, 0, w, h);
    wctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const p = x / w;
      const beat = Math.pow(Math.abs(Math.sin(p * 9 - t * 3)), 7) * Math.sin(p * 90 - t * 14);
      const jitter = (Math.random() - 0.5) * fall * (1 - fall) * 2.6;
      const y = h / 2 + (beat * (1 - fall) + jitter) * h * 0.44;
      if (x) wctx.lineTo(x, y);
      else wctx.moveTo(x, y);
    }
    wctx.lineWidth = 2.2 * ratio;
    wctx.strokeStyle = fall >= 1 ? '#ff6a5c' : fall > 0.35 ? '#ffc25a' : '#cdf0cf';
    wctx.shadowColor = wctx.strokeStyle;
    wctx.shadowBlur = 9 * ratio;
    wctx.stroke();
    if (now - lastGrain > 55) {
      lastGrain = now;
      for (let i = 0; i < image.data.length; i += 4) {
        const v = Math.random() * 255;
        image.data[i] = v * 0.82;
        image.data[i + 1] = v;
        image.data[i + 2] = v * 0.84;
        image.data[i + 3] = 255;
      }
      gctx.putImageData(image, 0, 0);
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

// Vitória: o radar trava o sinal, o carimbo cai, as palavras aparecem e chove confete
export function playVictory(words, done) {
  cancelEffects();
  const overlay = add('win-overlay');
  const radar = add('win-radar', overlay);
  for (let i = 0; i < 3; i++) add('win-ring', radar).style.animationDelay = `${i * 0.6}s`;
  add('win-sweep', radar);

  const box = add('win-box', overlay);
  const bars = add('win-bars', box);
  for (let i = 0; i < 5; i++) {
    const bar = document.createElement('i');
    bar.style.cssText = `height:${12 + i * 9}px;animation-delay:${0.25 + i * 0.16}s`;
    bars.appendChild(bar);
  }
  add('win-title', box).textContent = 'MISSÃO CONCLUÍDA';
  const sub = add('win-sub', box);
  const message = 'SINAL INTERCEPTADO';
  [...message].forEach((ch, i) => later(1100 + i * 70, () => { sub.textContent = message.slice(0, i + 1); }));

  const list = add('win-words', box);
  words.forEach((w, row) => {
    const line = add('win-word', list);
    line.style.setProperty('--player', w.color);
    const name = document.createElement('span');
    name.textContent = w.name;
    line.appendChild(name);
    [...w.word].forEach((letter, i) => {
      const tile = document.createElement('b');
      tile.textContent = letter;
      tile.style.animationDelay = `${2.5 + row * 0.25 + i * 0.07}s`;
      line.appendChild(tile);
    });
  });

  const colors = [...new Set(words.map((w) => w.color)), '#cdf0cf', '#efebe1', '#ffc25a'];
  for (let i = 0; i < 140; i++) {
    const piece = document.createElement('i');
    piece.className = 'win-confetti';
    piece.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-delay:${1 + Math.random() * 3}s;animation-duration:${2.4 + Math.random() * 2}s;--drift:${Math.random() * 160 - 80}px`;
    overlay.appendChild(piece);
  }

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    cancelEffects();
    done();
  };
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'btn btn-primary win-next';
  next.textContent = 'Continuar';
  next.addEventListener('click', close);
  box.appendChild(next);
  later(12000, close);
}
