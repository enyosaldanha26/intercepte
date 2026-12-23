// Animações que todos os jogadores veem
let timers = [];
let nodes = [];

const later = (ms, fn) => timers.push(setTimeout(fn, ms));

export function cancelEffects() {
  timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  timers = [];
  nodes.forEach((n) => n.remove());
  nodes = [];
  document.body.classList.remove('signal-lost');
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
    card.src = `assets/cards/${ev.letter}.png?v=sonar`;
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
        ? `<img src="assets/mini/${ev.letter}.png" alt="${ev.letter}" /><span class="tune-mark">✔</span>`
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

// Derrota: a tela se desfaz como um sinal de computador caindo
export function playSignalLost(done) {
  cancelEffects();
  document.body.classList.add('signal-lost');

  const overlay = add('lost-overlay');
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 135;
  overlay.appendChild(canvas);
  const bars = add('lost-bars', overlay);
  for (let i = 0; i < 9; i++) {
    const bar = document.createElement('i');
    bar.style.cssText = `top:${Math.random() * 100}%;height:${3 + Math.random() * 30}px;animation-delay:${Math.random() * -0.6}s`;
    bars.appendChild(bar);
  }
  const text = add('lost-text', overlay);
  text.textContent = 'SINAL PERDIDO';
  text.dataset.text = 'SINAL PERDIDO';

  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(canvas.width, canvas.height);
  const noise = () => {
    for (let i = 0; i < image.data.length; i += 4) {
      const v = Math.random() * 255;
      image.data[i] = v * 0.7;
      image.data[i + 1] = v;
      image.data[i + 2] = v * 0.8;
      image.data[i + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  };
  noise();
  timers.push(setInterval(noise, 70));

  later(4200, () => overlay.classList.add('collapse'));
  later(5200, () => {
    cancelEffects();
    done();
  });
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

  const colors = [...new Set(words.map((w) => w.color)), '#34d399', '#f8fafc', '#fbbf24'];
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
