import { cardImage } from './board.js?v=8dc105e1';

function getMiniImageSrc(slot) {
  if (slot.type === 'letter') return `assets/mini/${slot.letter}.webp`;
  if (slot.type === 'delimiter') return 'assets/mini/preto.webp';
  if (slot.type === 'marker') {
    return slot.marker === 'VOGAL' ? 'assets/mini/vogais.webp' : 'assets/mini/consoante.webp';
  }
  return null;
}

export function renderRackSlots(rack, { showGhostWord = false, clickablePositions = null, selectedPositions = [], onSlotClick = null }) {
  const holder = document.createElement('div');
  holder.className = 'rack-holder';

  holder.style.setProperty('--len', rack.length); // só as casas da palavra
  for (let i = 0; i < rack.length; i++) {
    const slot = rack.slots[i];
    const col = document.createElement('div');
    col.className = 'rack-slot';

    const tile = document.createElement('div');
    tile.className = 'rack-slot-tile';

    const imgSrc = getMiniImageSrc(slot);
    if (slot.type === 'marker') {
      tile.dataset.marker = slot.marker === 'VOGAL' ? 'V' : 'C';
      tile.title = slot.marker;
    }
    if (slot.type === 'delimiter') tile.classList.add('delimiter');
    if (slot.type === 'unused') {
      tile.classList.add('unused');
    } else if (imgSrc) {
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = slot.type === 'letter' ? slot.letter : slot.type === 'delimiter' ? 'Limite' : slot.marker;
      tile.appendChild(img);
    } else if (showGhostWord && rack.secretWord && i < rack.length) {
      const span = document.createElement('span');
      span.className = 'ghost-letter';
      span.textContent = rack.secretWord[i];
      tile.appendChild(span);
    }

    const isClickable = Array.isArray(clickablePositions) && clickablePositions.includes(i);
    if (isClickable && onSlotClick) {
      tile.classList.add('clickable');
      tile.title = `Selecionar posição ${i + 1}`;
      tile.addEventListener('click', () => onSlotClick(i));
    }
    if (selectedPositions.includes(i)) {
      tile.classList.add('selected');
    }

    const wrong = slot.type === 'letter' ? [] : (rack.misses || []).filter((m) => m.pos === i && !m.solved);
    if (wrong.length) {
      const marks = document.createElement('span');
      marks.className = 'slot-miss';
      marks.title = `Aqui não é ${wrong.map((m) => m.letter).join(', ')}`;
      marks.innerHTML = wrong.map((m) => `<i>${m.letter}</i>`).join('');
      tile.appendChild(marks);
    }

    const num = document.createElement('span');
    num.className = 'rack-slot-num';
    num.textContent = i + 1;

    col.appendChild(tile);
    col.appendChild(num);
    holder.appendChild(col);
  }

  return holder;
}

// O jogador ainda pode usar este especialista?
export const canUseSpecialist = (player, id) => !!player?.specialists.some((s) => s.id === id && !s.used);

function button(className, text, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.textContent = text;
  b.addEventListener('click', onClick);
  return b;
}

// Cartas da Varredura que têm cubos deste suporte
function lettersWithCubes(game, rackId) {
  return game.scanSlots
    .filter((s) => s && s.cubes?.[rackId] > 0)
    .map((s) => ({ letter: s.letter, count: s.cubes[rackId], isWildVowel: s.isWildVowel }));
}

// Tela ampliada de um colega: suporte grande, só as letras com cubos dele e o Sintonizar
export function renderZoom(root, game, viewerId, meta, uiState, callbacks) {
  const rack = game.racks.find((r) => r.id === uiState.zoomRackId);
  root.innerHTML = '';
  root.classList.toggle('hidden', !rack);
  if (!rack) return;

  const color = meta.rackColors.find((c) => c.id === rack.colorId) || meta.playerColors[0];
  const me = game.players.find((p) => p.id === viewerId);
  const myTurn = game.phase === 'playing' && !game.pendingAction && game.activePlayerId === viewerId;
  const tune = myTurn && !rack.decoded && uiState.tuneState?.targetRackId === rack.id ? uiState.tuneState : null;
  const letters = lettersWithCubes(game, rack.id);

  const box = document.createElement('div');
  box.className = 'zoom-box';
  box.style.setProperty('--player', color.hex);

  const head = document.createElement('div');
  head.className = 'zoom-head';
  head.appendChild(button('btn zoom-back', '← Voltar', () => callbacks.onCloseZoom()));
  const title = document.createElement('h3');
  title.textContent = `${rack.label} · ${rack.length} letras`;
  head.appendChild(title);
  if (rack.theme) {
    const theme = document.createElement('span');
    theme.className = 'info-badge theme';
    theme.textContent = `💡 Dica: ${rack.theme}`;
    head.appendChild(theme);
  }
  if (rack.vowelCountRevealed !== null) head.insertAdjacentHTML('beforeend', `<span class="info-badge vowels">Vogais: ${rack.vowelCountRevealed}</span>`);
  if (rack.espiaLetters?.length) head.insertAdjacentHTML('beforeend', `<span class="info-badge espia">Espiã: ${rack.espiaLetters.join(', ')}</span>`);
  if (rack.decoded) head.insertAdjacentHTML('beforeend', `<span class="info-badge decoded">✔ DECIFRADA: ${rack.secretWord}</span>`);
  box.appendChild(head);

  const step = document.createElement('p');
  step.className = 'zoom-step';
  step.textContent = !tune
    ? (game.solo ? 'Letras da Varredura com cubos nesta palavra:' : 'Letras da Varredura com cubos deste jogador:')
    : !tune.letter ? '1. Escolha a letra' : tune.positions.length ? '3. Confirme' : '2. Toque na posição da letra no suporte';

  const cardsRow = document.createElement('div');
  cardsRow.className = 'zoom-cards';
  for (const item of letters) {
    const el = document.createElement(tune ? 'button' : 'div');
    el.className = 'zoom-card' + (tune?.letter === item.letter ? ' active' : '');
    el.innerHTML = `<img src="${cardImage(item.letter, item.isWildVowel)}" alt="${item.letter}" />
      <span class="zoom-cube" style="background:${color.hex};color:${color.text}">${item.count}</span>`;
    if (tune) el.addEventListener('click', () => callbacks.onSelectTuneLetter(item.letter));
    cardsRow.appendChild(el);
  }
  if (!letters.length) cardsRow.innerHTML = `<span class="muted">Nenhuma carta na Varredura tem cubos ${game.solo ? 'nesta palavra' : 'deste jogador'}.</span>`;

  const free = [];
  if (tune?.letter) {
    for (let i = 0; i < rack.length; i++) if (rack.slots[i].type !== 'letter') free.push(i);
  }
  const holder = renderRackSlots(rack, {
    clickablePositions: tune?.letter ? free : null,
    selectedPositions: tune?.positions || [],
    onSlotClick: (pos) => callbacks.onToggleTunePosition(rack.id, pos)
  });
  box.append(holder, step, cardsRow);

  const actions = document.createElement('div');
  actions.className = 'zoom-actions';
  if (tune) {
    if (canUseSpecialist(me, 'validador')) {
      actions.appendChild(button(tune.useValidador ? 'btn btn-amber' : 'btn btn-ghost',
        tune.useValidador ? '✔ Validador ligado (2 posições)' : 'Ligar Validador (2 posições)', () => callbacks.onToggleValidador()));
    }
    const required = tune.useValidador ? 2 : 1;
    const where = tune.positions.map((p) => p + 1).join(' e ');
    const confirm = button('btn btn-primary zoom-confirm',
      tune.letter && where ? `Confirmar "${tune.letter}" na posição ${where}` : 'Confirmar', () => callbacks.onConfirmTune());
    confirm.disabled = !tune.letter || tune.positions.length !== required;
    actions.appendChild(confirm);
    actions.appendChild(button('btn btn-ghost', 'Desistir', () => callbacks.onCloseZoom()));
  } else if (myTurn && !rack.decoded) {
    if (letters.length) {
      actions.appendChild(button('btn btn-primary', '🎯 Sintonizar', () =>
        callbacks.onStartTune(rack.id, letters.length === 1 ? letters[0].letter : null)));
    }
    actions.appendChild(button('btn btn-amber', '🔓 Decodificar', () => callbacks.onOpenDecode(rack.id)));
  }
  if (actions.childElementCount) box.appendChild(actions);

  // de quem é a vez, para acompanhar a partida sem fechar a tela ampliada
  const index = game.players.findIndex((p) => p.id === game.activePlayerId);
  if (game.phase === 'playing' && index >= 0) {
    const turn = document.createElement('div');
    turn.className = 'zoom-turn' + (game.activePlayerId === viewerId ? ' mine' : '');
    turn.style.setProperty('--turn', (meta.playerColors.find((c) => c.id === game.players[index].colorId) || meta.playerColors[0]).hex);
    turn.textContent = game.activePlayerId === viewerId ? '⚡ É a sua vez!' : `Vez de ${game.players[index].name}`;
    root.appendChild(turn);
  }
  root.appendChild(box);
}

export function renderOpponents(container, game, viewerId, meta, uiState, callbacks) {
  container.innerHTML = '';
  const colorById = Object.fromEntries(meta.rackColors.map((c) => [c.id, c]));
  const playerById = Object.fromEntries(game.players.map((p) => [p.id, p]));
  const specById = Object.fromEntries(meta.specialists.map((s) => [s.id, s]));

  const isMyTurn = game.phase === 'playing' && !game.pendingAction && game.activePlayerId === viewerId;
  const me = playerById[viewerId];
  const otherRacks = game.racks.filter((r) => r.ownerId !== viewerId);

  for (const rack of otherRacks) {
    const owner = playerById[rack.ownerId];
    const color = colorById[rack.colorId] || meta.playerColors[0];
    // em 2 jogadores, cada palavra tem o seu especialista
    const held = owner?.specialists.find((s) => !s.rackId || s.rackId === rack.id);
    const spec = held ? specById[held.id] : null;

    const card = document.createElement('div');
    card.className = 'rack-card';
    if (owner && game.activePlayerId === owner.id && game.phase === 'playing') card.classList.add('is-turn');
    if (rack.decoded) card.classList.add('is-decoded');
    card.dataset.rack = rack.id;
    card.style.setProperty('--player', color.hex);

    // Header
    const header = document.createElement('div');
    header.className = 'rack-header';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'rack-title-group';
    const cube = document.createElement('span');
    cube.className = 'rack-color-cube';
    cube.style.background = color.hex;
    const nameEl = document.createElement('span');
    nameEl.className = 'rack-owner-name';
    nameEl.textContent = `${rack.label} · ${rack.length} letras`;
    titleGroup.append(cube, nameEl);

    header.appendChild(titleGroup);

    if (spec) {
      const chip = document.createElement('button');
      chip.className = 'rack-spec-chip' + (held.used ? ' used' : '');
      chip.type = 'button'; chip.title = 'Clique para ver a carta do especialista';
      chip.textContent = `🃏 ${spec.name}`;
      chip.addEventListener('click', (e) => { e.stopPropagation(); callbacks.onZoomSpecialist(spec.id); });
      header.appendChild(chip);
    }
    card.appendChild(header);

    // Info badges
    const badges = document.createElement('div');
    badges.className = 'rack-badges';
    if (owner && !owner.connected) {
      badges.innerHTML += `<span class="info-badge offline">Desconectado</span>`;
    }
    if (owner) {
      badges.innerHTML += `<span class="info-badge">🃏 ${owner.handCount} carta(s)</span>`;
    }
    if (rack.decoded) {
      badges.innerHTML += `<span class="info-badge decoded">✔ DECIFRADA: ${rack.secretWord}</span>`;
    }
    if (rack.theme) {
      badges.innerHTML += `<span class="info-badge theme">💡 Dica: ${rack.theme}</span>`;
    }
    if (rack.vowelCountRevealed !== null) {
      badges.innerHTML += `<span class="info-badge vowels">Vogais: ${rack.vowelCountRevealed}</span>`;
    }
    if (rack.espiaLetters && rack.espiaLetters.length > 0) {
      badges.innerHTML += `<span class="info-badge espia">Espiã: ${rack.espiaLetters.join(', ')}</span>`;
    }
    card.appendChild(badges);

    // no solo é você quem abre a letra inicial de cada transmissão
    const opening = game.solo && game.phase === 'setup_reveal' && !rack.initialRevealed;
    card.appendChild(renderRackSlots(rack, opening ? {
      clickablePositions: Array.from({ length: rack.length - 1 }, (_, i) => i + 1),
      onSlotClick: (pos) => callbacks.onRevealInitial(rack.id, pos)
    } : {}));

    const actions = document.createElement('div');
    actions.className = 'rack-actions';
    const tuning = isMyTurn && !rack.decoded && uiState.actionMode === 'sintonizar';
    const decoding = isMyTurn && !rack.decoded && uiState.actionMode === 'decodificar';
    if (!tuning && !decoding && !rack.decoded && !(game.solo && game.phase === 'setup_reveal')) actions.appendChild(button('btn btn-ghost btn-xs zoom-open', '🔍 Ampliar', () => callbacks.onZoom(rack.id)));
    const picked = uiState.actionMode === 'sintonizar' && isMyTurn ? uiState.tuneLetter : null;
    const letters = lettersWithCubes(game, rack.id);
    const chosen = letters.some((l) => l.letter === picked) ? picked : letters.length === 1 ? letters[0].letter : null;
    if (picked && (rack.decoded || !letters.some((l) => l.letter === picked))) card.classList.add('blurred');
    if (tuning) {
      const tune = button('btn btn-primary btn-xs tune-this', letters.length ? '🎯 Sintonizar este' : '🎯 Sem cubos', () =>
        callbacks.onStartTune(rack.id, chosen));
      tune.disabled = letters.length === 0 || card.classList.contains('blurred');
      if (!tune.disabled) tune.classList.add('choosing');
      actions.appendChild(tune);
      if (picked && !tune.disabled) {
        // com a letra escolhida, a área inteira do colega vale como botão
        card.classList.add('pickable');
        card.addEventListener('click', (e) => {
          if (!e.target.closest('button, .rack-spec-chip')) callbacks.onStartTune(rack.id, chosen);
        });
      }
    }
    if (decoding) {
      card.classList.add('choosing');
      actions.appendChild(button('btn btn-amber btn-xs tune-this', '🔓 Decodificar este', () => callbacks.onOpenDecode(rack.id)));
    }
    card.appendChild(actions);

    container.appendChild(card);
  }
}

export function renderMyRacks(container, game, viewerId, meta, uiState, callbacks) {
  container.innerHTML = '';
  const colorById = Object.fromEntries(meta.rackColors.map((c) => [c.id, c]));
  const myRacks = game.racks.filter((r) => r.ownerId === viewerId);

  for (const rack of myRacks) {
    const color = colorById[rack.colorId] || meta.playerColors[0];
    const card = document.createElement('div');
    card.className = 'rack-card' + (rack.decoded ? ' is-decoded' : '');
    card.dataset.rack = rack.id;
    card.style.setProperty('--player', color.hex);

    // Header
    const header = document.createElement('div');
    header.className = 'rack-header';
    const titleGroup = document.createElement('div');
    titleGroup.className = 'rack-title-group';
    const cube = document.createElement('span');
    cube.className = 'rack-color-cube';
    cube.style.background = color.hex;
    const nameEl = document.createElement('span');
    nameEl.className = 'rack-owner-name';
    nameEl.textContent = myRacks.length > 1 ? `${rack.label}` : `Seu Suporte (${rack.length} letras)`;
    titleGroup.append(cube, nameEl);
    header.appendChild(titleGroup);

    const toggleSecretBtn = document.createElement('button');
    toggleSecretBtn.className = 'btn btn-ghost btn-xs';
    const isHidden = !!uiState.hiddenSecrets[rack.id];
    toggleSecretBtn.textContent = isHidden ? '👁 Mostrar palavra' : '🙈 Ocultar';
    toggleSecretBtn.addEventListener('click', () => callbacks.onToggleSecret(rack.id));
    header.appendChild(toggleSecretBtn);
    card.appendChild(header);

    // No celular a palavra já descoberta fica recolhida nesta faixa (mobile.css); no computador a faixa não aparece
    if (rack.decoded) {
      const foundKey = `${game.startedAt}-${rack.id}`;
      const isOpen = !!uiState.openFound[foundKey];
      card.classList.toggle('found-open', isOpen);
      const strip = document.createElement('div');
      strip.className = 'found-strip';
      strip.innerHTML = '<strong>✔ Palavra descoberta</strong>';
      const viewBtn = document.createElement('button');
      viewBtn.className = 'btn btn-ghost btn-xs';
      viewBtn.setAttribute('aria-expanded', String(isOpen));
      viewBtn.textContent = isOpen ? '🙈 Ocultar' : '👁 Visualizar';
      viewBtn.addEventListener('click', () => callbacks.onToggleFound(foundKey));
      strip.appendChild(viewBtn);
      card.appendChild(strip);
    }

    // Secret word dossier card
    if (!isHidden) {
      const secretBox = document.createElement('div');
      secretBox.className = `secret-word-box band-${rack.band || game.colorBand}`;
      secretBox.innerHTML = `
        <div>
          <div class="secret-theme-tag">Dica: ${rack.theme} ${rack.hintRevealed ? '(REVELADA)' : '(OCULTA)'}</div>
          <div class="secret-word-text">${Array.from(rack.secretWord, (letter, i) =>
            `<span class="secret-letter"><b>${letter}</b><small>${i + 1}</small></span>`).join('')}</div>
        </div>
        ${rack.decoded ? '<span class="info-badge decoded">✔ DECIFRADA</span>' : ''}
      `;
      card.appendChild(secretBox);
    }

    // Status badges
    const badges = document.createElement('div');
    badges.className = 'rack-badges';
    if (game.phase === 'setup_reveal' && !rack.initialRevealed) {
      badges.innerHTML += `<span class="info-badge theme">⬇ Revele 1 letra inicial clicando abaixo (a 1ª posição não vale)</span>`;
    }
    if (rack.vowelCountRevealed !== null) {
      badges.innerHTML += `<span class="info-badge vowels">Detectora: ${rack.vowelCountRevealed} vogais</span>`;
    }
    if (rack.espiaLetters && rack.espiaLetters.length > 0) {
      badges.innerHTML += `<span class="info-badge espia">Espiã revelou: ${rack.espiaLetters.join(', ')}</span>`;
    }
    if (badges.innerHTML) card.appendChild(badges);

    // Setup clickable positions
    let clickablePositions = null;
    if (game.phase === 'setup_reveal' && !rack.initialRevealed) {
      clickablePositions = Array.from({ length: rack.length - 1 }, (_, i) => i + 1); // nunca a 1ª posição
    }

    const holder = renderRackSlots(rack, {
      showGhostWord: !isHidden,
      clickablePositions,
      selectedPositions: [],
      onSlotClick: (pos) => callbacks.onRevealInitial(rack.id, pos)
    });
    card.appendChild(holder);

    container.appendChild(card);
  }
}
