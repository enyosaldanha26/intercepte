const SLOT_LEFTS = [3.495, 19.395, 35.296, 51.196, 67.097, 82.997];

const SIGNAL_X = {
  8: 41.667,
  7: 47.245,
  6: 52.823,
  5: 58.401,
  4: 63.978,
  3: 69.556,
  2: 75.134,
  1: 80.712,
  0: 90.692
};

const LAMP_X = {
  6: 52.823,
  4: 63.978,
  3: 69.556,
  2: 75.134
};

const BAND_Y = {
  azul: 75.24,
  amarela: 82.06,
  rosa: 88.87
};

const BAND_HEX = {
  azul: '#2563eb',
  amarela: '#eab308',
  rosa: '#ec4899'
};

function signalTokenSvg() {
  return `<svg viewBox="0 0 100 100" aria-label="Marcador de Sinal">
    <circle cx="50" cy="50" r="46" fill="#111827" stroke="#000" stroke-width="2"/>
    <circle cx="50" cy="50" r="39" fill="#f8fafc"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="#111827" stroke-width="8"/>
    <circle cx="50" cy="50" r="10" fill="#111827"/>
    <circle cx="29" cy="27" r="7" fill="#ef4444"/>
    <circle cx="66" cy="54" r="6" fill="#ef4444"/>
  </svg>`;
}

function lampTokenSvg() {
  return `<svg viewBox="0 0 80 96" aria-label="Marcador de Dica">
    <path d="M40 6 C21 6 8 20 8 38 C8 50 15 59 23 66 L25 74 L55 74 L57 66 C65 59 72 50 72 38 C72 20 59 6 40 6 Z" fill="#fefce8" stroke="#facc15" stroke-width="6"/>
    <path d="M32 62 L32 45 C32 41 28 39 28 35 C28 32 32 32 34 36 L40 43 L46 36 C48 32 52 32 52 35 C52 39 48 41 48 45 L48 62" fill="none" stroke="#eab308" stroke-width="4" stroke-linecap="round"/>
    <rect x="26" y="74" width="28" height="7" rx="3" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>
    <rect x="30" y="83" width="20" height="7" rx="3" fill="#eab308" stroke="#ca8a04" stroke-width="2"/>
  </svg>`;
}

function megaphoneBlockSvg() {
  return `<svg viewBox="0 0 100 100" aria-label="Bloqueio de Comunicação">
    <circle cx="50" cy="50" r="44" fill="#f8fafc" stroke="#dc2626" stroke-width="10"/>
    <g fill="#1f2937">
      <path d="M27 42 L39 42 L65 28 L65 72 L39 58 L27 58 Z"/>
      <rect x="33" y="57" width="8" height="16" rx="2" transform="rotate(-12 37 65)"/>
    </g>
    <line x1="20" y1="80" x2="80" y2="20" stroke="#dc2626" stroke-width="10" stroke-linecap="round"/>
  </svg>`;
}

export function renderBoard(container, game, meta, uiState, callbacks, tunerId = null) {
  // o marcador de Sinal é mantido entre os desenhos para poder deslizar
  container.querySelectorAll(':scope > :not(.token-signal)').forEach((el) => el.remove());
  const colorById = Object.fromEntries(meta.playerColors.map((c) => [c.id, c]));
  const rackById = Object.fromEntries(game.racks.map((r) => [r.id, r]));

  // Determine whether player is actively choosing a scan slot
  const isChoosingSlot = uiState.pendingSlotPick != null;
  const occupiedReserved = uiState.pendingSlotPick?.reservedSlots || [];
  const simHasEmpty = game.scanSlots.some((s, idx) => s === null && !occupiedReserved.includes(idx));

  // 6 scan slots
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'scan-slot';
    el.style.left = `${SLOT_LEFTS[i]}%`;

    if (i >= game.activeSlotsCount) {
      el.classList.add('locked');
      el.innerHTML = '<span>🔒<br>5–6 JOG.</span>';
      container.appendChild(el);
      continue;
    }

    const slot = game.scanSlots[i];
    const isReserved = occupiedReserved.includes(i);
    const canPickThis = isChoosingSlot && !isReserved && (slot === null || !simHasEmpty);

    if (canPickThis) {
      el.classList.add('selectable');
      if (slot !== null) el.classList.add('replace');
      el.title = slot === null ? `Colocar carta no slot ${i + 1}` : `Substituir/descartar "${slot.letter}"`;
      el.addEventListener('click', () => callbacks.onPickScanSlot(i));
    }

    // no Sintonizar, a letra com cubos de algum colega pode ser tocada
    const canTune = tunerId && uiState.actionMode === 'sintonizar' && slot
      && game.racks.some((r) => r.ownerId !== tunerId && !r.decoded && slot.cubes?.[r.id] > 0);
    if (canTune) {
      el.classList.add('tune-pick');
      if (uiState.tuneLetter === slot.letter) el.classList.add('picked');
      else if (uiState.tuneLetter) el.classList.add('faded');
      el.title = `Sintonizar a letra ${slot.letter}`;
      el.addEventListener('click', () => callbacks.onPickTuneLetter(slot.letter));
    }

    if (slot) {
      const wrap = document.createElement('div');
      wrap.className = 'scan-card-wrap';

      const img = document.createElement('img');
      img.className = 'scan-card-img';
      img.src = slot.isWildVowel ? 'assets/cards/WILD.webp' : `assets/cards/${slot.letter}.webp`;
      img.alt = slot.isWildVowel ? `Coringa de Vogal (${slot.letter})` : `Carta ${slot.letter}`;
      wrap.appendChild(img);

      if (slot.isWildVowel) {
        const mini = document.createElement('img');
        mini.className = 'wild-mini-overlay';
        mini.src = `assets/mini/${slot.letter}.webp`;
        mini.alt = slot.letter;
        wrap.appendChild(mini);
      }

      const cubesEntries = Object.entries(slot.cubes || {}).filter(([, count]) => count > 0);
      el.dataset.racks = cubesEntries.map(([id]) => id).join(' ');
      if (cubesEntries.length > 0) {
        const cubesWrap = document.createElement('div');
        cubesWrap.className = 'scan-cubes-overlay';
        for (const [rackId, count] of cubesEntries) {
          const rack = rackById[rackId];
          if (!rack) continue;
          const color = colorById[rack.colorId] || meta.playerColors[0];
          const badge = document.createElement('span');
          badge.className = 'cube-badge';
          badge.dataset.rack = rackId;
          badge.style.background = color.hex;
          badge.style.color = color.text;
          badge.title = `${rack.label}: ${count} ocorrência(s) oculta(s)`;
          badge.textContent = count;
          cubesWrap.appendChild(badge);
        }
        wrap.appendChild(cubesWrap);
      }

      el.appendChild(wrap);
    }

    container.appendChild(el);
  }

  // Remaining lamp tokens
  for (const space of game.lampSpaces) {
    if (LAMP_X[space] == null) continue;
    const lamp = document.createElement('div');
    lamp.className = 'board-token token-lamp' + (game.blinking?.includes(space) ? ' lit' : '');
    lamp.style.left = `${LAMP_X[space]}%`;
    lamp.title = `Marcador de Dica no espaço ${space}`;
    lamp.innerHTML = lampTokenSvg();
    container.appendChild(lamp);
  }

  // Megaphone blocked marker (disappears permanently when emergencyChannelOpen)
  if (!game.emergencyChannelOpen) {
    const block = document.createElement('div');
    block.className = 'board-token token-megaphone-block';
    block.title = 'Comunicação de deduções bloqueada até o espaço 2';
    block.innerHTML = megaphoneBlockSvg();
    container.appendChild(block);
  }

  // Signal track marker
  let sig = container.querySelector('.token-signal');
  if (!sig) {
    sig = document.createElement('div');
    sig.className = 'board-token token-signal';
    sig.innerHTML = signalTokenSvg();
    container.appendChild(sig);
  }
  const clamped = Math.max(0, Math.min(8, game.signal));
  sig.style.left = `${SIGNAL_X[clamped]}%`;
  sig.title = `Marcador de Sinal: espaço ${game.signal}`;

  // Color band marker on the left
  const band = document.createElement('div');
  band.className = 'board-token token-band';
  band.style.top = `${BAND_Y[game.colorBand] || BAND_Y.azul}%`;
  band.style.background = BAND_HEX[game.colorBand] || BAND_HEX.azul;
  band.title = `Faixa ativa: ${game.colorBand}`;
  container.appendChild(band);
}
