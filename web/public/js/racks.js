function getMiniImageSrc(slot) {
  if (slot.type === 'letter') return `assets/mini/${slot.letter}.png`;
  if (slot.type === 'delimiter') return 'assets/mini/preto.png';
  if (slot.type === 'marker') {
    return slot.marker === 'VOGAL' ? 'assets/mini/vogais.png' : 'assets/mini/consoante.png';
  }
  return null;
}

export function renderRackSlots(rack, { showGhostWord = false, clickablePositions = null, selectedPositions = [], onSlotClick = null }) {
  const holder = document.createElement('div');
  holder.className = 'rack-holder';

  for (let i = 0; i < 10; i++) {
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

    const num = document.createElement('span');
    num.className = 'rack-slot-num';
    num.textContent = i + 1;

    col.appendChild(tile);
    col.appendChild(num);
    holder.appendChild(col);
  }

  return holder;
}

export function renderOpponents(container, game, viewerId, meta, uiState, callbacks) {
  container.innerHTML = '';
  const colorById = Object.fromEntries(meta.playerColors.map((c) => [c.id, c]));
  const playerById = Object.fromEntries(game.players.map((p) => [p.id, p]));
  const specById = Object.fromEntries(meta.specialists.map((s) => [s.id, s]));

  const isMyTurn = game.phase === 'playing' && !game.pendingAction && game.activePlayerId === viewerId;
  const me = playerById[viewerId];
  const otherRacks = game.racks.filter((r) => r.ownerId !== viewerId);

  for (const rack of otherRacks) {
    const owner = playerById[rack.ownerId];
    const color = colorById[rack.colorId] || meta.playerColors[0];
    const spec = owner ? specById[owner.specialistId] : null;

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
      const chip = document.createElement('span');
      chip.className = 'rack-spec-chip' + (owner.specialistUsed ? ' used' : '');
      chip.title = 'Clique para ver carta de especialista';
      chip.textContent = spec.permanent ? `♾ ${spec.name}` : spec.name;
      chip.addEventListener('click', () => callbacks.onZoomSpecialist(spec.id));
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
      badges.innerHTML += `<span class="info-badge theme">💡 Tema: ${rack.theme}</span>`;
    }
    if (rack.vowelCountRevealed !== null) {
      badges.innerHTML += `<span class="info-badge vowels">Vogais: ${rack.vowelCountRevealed}</span>`;
    }
    if (rack.espiaLetters && rack.espiaLetters.length > 0) {
      badges.innerHTML += `<span class="info-badge espia">Espiã: ${rack.espiaLetters.join(', ')}</span>`;
    }
    card.appendChild(badges);

    // Determine tune picker active for this rack
    const isTuningThis = uiState.tuneState && uiState.tuneState.targetRackId === rack.id;
    let clickablePositions = null;
    let selectedPositions = [];
    if (isTuningThis && uiState.tuneState.letter) {
      clickablePositions = [];
      for (let i = 0; i < rack.length; i++) {
        if (rack.slots[i].type !== 'letter') clickablePositions.push(i);
      }
      selectedPositions = uiState.tuneState.positions || [];
    }

    const holder = renderRackSlots(rack, {
      showGhostWord: false,
      clickablePositions,
      selectedPositions,
      onSlotClick: (pos) => callbacks.onToggleTunePosition(rack.id, pos)
    });
    card.appendChild(holder);

    // Action buttons if it's my turn and rack is not decoded
    if (isMyTurn && !rack.decoded && (uiState.actionMode === 'sintonizar' || uiState.actionMode === 'decodificar')) {
      const availableLetters = game.scanSlots
        .filter((s) => s && s.cubes && s.cubes[rack.id] > 0)
        .map((s) => ({ letter: s.letter, count: s.cubes[rack.id] }));

      if (isTuningThis) {
        const picker = document.createElement('div');
        picker.className = 'tune-picker';

        const letterRow = document.createElement('div');
        letterRow.className = 'tune-letters';
        letterRow.innerHTML = `<span class="muted" style="font-size:0.75rem;">Letra:</span>`;
        for (const item of availableLetters) {
          const b = document.createElement('button');
          b.className = 'tune-letter-btn' + (uiState.tuneState.letter === item.letter ? ' active' : '');
          b.textContent = `${item.letter} (${item.count})`;
          b.addEventListener('click', () => callbacks.onSelectTuneLetter(item.letter));
          letterRow.appendChild(b);
        }
        picker.appendChild(letterRow);

        const controls = document.createElement('div');
        controls.className = 'rack-actions';

        if (me && me.specialistId === 'validador' && !me.specialistUsed) {
          const vBtn = document.createElement('button');
          vBtn.className = uiState.tuneState.useValidador ? 'btn btn-amber btn-xs' : 'btn btn-ghost btn-xs';
          vBtn.textContent = uiState.tuneState.useValidador ? '✔ Validador ON (2 pos.)' : 'Ativar Validador (2 pos.)';
          vBtn.addEventListener('click', () => callbacks.onToggleValidador());
          controls.appendChild(vBtn);
        }

        const required = uiState.tuneState.useValidador ? 2 : 1;
        const confirmBtn = document.createElement('button');
        confirmBtn.className = 'btn btn-primary btn-xs';
        confirmBtn.disabled = !uiState.tuneState.letter || (uiState.tuneState.positions || []).length !== required;
        const posLabel = (uiState.tuneState.positions || []).map((p) => p + 1).join(' e ');
        confirmBtn.textContent = posLabel ? `Confirmar pos. ${posLabel}` : `Escolha ${required} posição(ões)`;
        confirmBtn.addEventListener('click', () => callbacks.onConfirmTune());

        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'btn btn-ghost btn-xs';
        cancelBtn.textContent = 'Cancelar';
        cancelBtn.addEventListener('click', () => callbacks.onCancelTune());

        controls.append(confirmBtn, cancelBtn);
        picker.appendChild(controls);
        card.appendChild(picker);
      } else {
        const actions = document.createElement('div');
        actions.className = 'rack-actions';

        const tuneBtn = document.createElement('button');
        tuneBtn.className = 'btn btn-secondary btn-xs';
        tuneBtn.disabled = availableLetters.length === 0;
        tuneBtn.textContent = availableLetters.length === 0 ? '🎯 Sem cubos para sintonizar' : '🎯 Sintonizar este';
        tuneBtn.title = availableLetters.length === 0 ? 'Sem cubos deste suporte na Varredura' : 'Indicar posição de uma letra';
        tuneBtn.addEventListener('click', () => callbacks.onStartTune(rack.id, availableLetters[0]?.letter || null));

        const decodeBtn = document.createElement('button');
        decodeBtn.className = 'btn btn-amber btn-xs';
        decodeBtn.textContent = '🔓 Decodificar este';
        decodeBtn.addEventListener('click', () => callbacks.onOpenDecode(rack.id));

        actions.append(uiState.actionMode === 'sintonizar' ? tuneBtn : decodeBtn);
        card.appendChild(actions);
      }
    }

    container.appendChild(card);
  }
}

export function renderMyRacks(container, game, viewerId, meta, uiState, callbacks) {
  container.innerHTML = '';
  const colorById = Object.fromEntries(meta.playerColors.map((c) => [c.id, c]));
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

    // Secret word dossier card
    if (!isHidden) {
      const secretBox = document.createElement('div');
      secretBox.className = `secret-word-box band-${game.colorBand}`;
      secretBox.innerHTML = `
        <div>
          <div class="secret-theme-tag">Dica / Tema: ${rack.theme} ${rack.hintRevealed ? '(REVELADA)' : '(OCULTA)'}</div>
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
