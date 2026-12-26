const { BANDS, pickWords } = require('./wordDeck');
// Só existe um suporte de cada tamanho, então nenhuma palavra repete o tamanho de outra (2 jogadores: 5+8 e 6+7)
const WORD_LENGTHS = { 3: [6, 7, 8], 4: [5, 6, 7, 8], 5: [5, 6, 7, 8, 9], 6: [5, 6, 7, 8, 9, 10] };
const {
  VALID_LETTERS,
  VOWELS,
  WILD_VOWEL_COUNT,
  PLAYER_COLORS,
  darkColorId,
  lightColorId,
  COLOR_BANDS,
  DIFFICULTIES,
  SPECIALISTS,
  SOLO,
  getInitialHandLimit,
  getLampPositions,
  getActiveSlotsCount
} = require('./data/constants');

function shuffle(arr, rng = Math.random) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeWord(str) {
  if (typeof str !== 'string') return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ç/gi, 'C')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase();
}

function isVowel(ch) {
  return VOWELS.includes(ch);
}

function getSpecialistById(id) {
  return SPECIALISTS.find((s) => s.id === id) || null;
}

// Os especialistas do jogador: 1, ou 2 na partida de 2 jogadores (um para cada palavra dele)
function specialistsOf(player) {
  if (!player.specialists) player.specialists = [{ id: player.specialistId, used: !!player.specialistUsed }]; // partida salva antes desta regra
  return player.specialists;
}

const findSpecialist = (player, id) => specialistsOf(player).find((s) => s.id === id) || null;

function getColorById(id) {
  return PLAYER_COLORS.find((c) => c.id === id) || PLAYER_COLORS[0];
}

function buildLetterDeck(rng = Math.random) {
  const deck = [];
  let seq = 1;
  for (const letter of VALID_LETTERS) {
    deck.push({ id: `L-${seq++}`, letter, isWildVowel: false });
  }
  for (let i = 0; i < WILD_VOWEL_COUNT; i++) {
    deck.push({ id: `W-${seq++}`, letter: null, isWildVowel: true });
  }
  return shuffle(deck, rng);
}

const countOpen = (rack) => rack.slots.filter((s) => s.type === 'letter').length;

function noteStats(rack, data) {
  rack.stats = { ...rack.stats, ...data };
}

function drawCard(state) {
  if (state.deck.length === 0) return null;
  return state.deck.shift();
}

function addLog(state, type, message, meta = {}) {
  const entry = {
    id: ++state.logSeq,
    ts: Date.now(),
    type,
    message,
    meta
  };
  state.log.push(entry);
  if (state.log.length > 150) {
    state.log.shift();
  }
  return entry;
}

function createRackFromCard({ card, band, index }, { rackId, ownerId, colorId, label }) {
  const secretWord = normalizeWord(card[band]);
  const length = secretWord.length;
  const slots = [];
  for (let i = 0; i < 10; i++) {
    if (i < length) {
      slots.push({ type: 'empty' });
    } else if (i === length && length < 10) {
      slots.push({ type: 'delimiter' });
    } else {
      slots.push({ type: 'unused' });
    }
  }
  return {
    id: rackId,
    ownerId,
    colorId,
    label,
    cardId: card.id,
    band,
    wordIndex: index,
    theme: card.theme,
    secretWord,
    length,
    slots,
    initialRevealed: false,
    hintRevealed: false,
    vowelCountRevealed: null,
    espiaLetters: [],
    decoded: false,
    stats: { hintTurn: null, decodedTurn: null, decodedBy: null, lettersOpen: null, wrongGuesses: 0 } // para a avaliação no fim
  };
}

/**
 * Creates a fresh game state following Intercepte v2.0 rules.
 * @param {Object} options
 * @param {Array<{id: string, name: string, specialistId?: string, specialistId2?: string}>} options.players (specialistId2: só em 2 jogadores)
 * @param {'facil'|'medio'|'dificil'} options.difficulty
 * @param {'aleatorio'|'manual'} options.specialistMode
 * @param {string[]} [options.histories] Palavras que cada pessoa da mesa já jogou (ver wordDeck.js)
 * @param {Function} [options.rng] Optional PRNG for deterministic tests
 */
function createGameState({
  players,
  difficulty = 'medio',
  specialistMode = 'aleatorio',
  histories = [],
  solo = false,
  rng = Math.random
}) {
  if (!Array.isArray(players) || players.length < (solo ? 1 : 2) || players.length > (solo ? 1 : 6)) {
    throw new Error('O jogo requer de 2 a 6 jogadores.');
  }
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medio;
  const playerCount = players.length;
  const baseHandLimit = getInitialHandLimit(playerCount);
  const activeSlotsCount = getActiveSlotsCount(playerCount);
  const lampSpaces = getLampPositions(playerCount, diff.start);

  // Assign specialists
  const shuffledSpecIds = shuffle(SPECIALISTS.map((s) => s.id), rng);
  const usedSpecIds = new Set();
  const specsPerPlayer = solo ? 3 : playerCount === 2 ? 2 : 1;
  // primeiro as escolhas de cada um; depois o sorteio preenche o resto, sem repetir
  const specsOf = players.map((p) => [p.specialistId, p.specialistId2, p.specialistId3].slice(0, specsPerPlayer).map((id) => {
    if (specialistMode !== 'manual' || !getSpecialistById(id) || usedSpecIds.has(id)) return null;
    usedSpecIds.add(id);
    return id;
  }));
  for (const list of specsOf) {
    for (let i = 0; i < specsPerPlayer; i++) {
      if (list[i]) continue;
      list[i] = shuffledSpecIds.find((id) => !usedSpecIds.has(id));
      usedSpecIds.add(list[i]);
    }
  }
  // cor escolhida por cada um; quem não escolheu (ou repetiu) fica com a primeira livre
  const takenColors = new Set();
  const colorOf = players.map((p) => {
    const ok = PLAYER_COLORS.some((c) => c.id === p.colorId) && !takenColors.has(p.colorId);
    if (ok) takenColors.add(p.colorId);
    return ok ? p.colorId : null;
  });
  const freeColor = () => {
    const free = PLAYER_COLORS.find((c) => !takenColors.has(c.id));
    takenColors.add(free.id);
    return free.id;
  };
  colorOf.forEach((c, i) => {
    if (!c) colorOf[i] = freeColor();
  });
  // em 2 jogadores cada um tem dois suportes: a cor dele mais escura e mais clara
  const firstColor = colorOf.map(darkColorId);
  const secondColor = colorOf.map(lightColorId);

  const gamePlayers = players.map((p, idx) => {
    const handLimit = specsOf[idx].includes('estrategista') ? baseHandLimit + 1 : baseHandLimit;
    return {
      id: p.id,
      name: p.name,
      colorId: colorOf[idx],
      specialists: specsOf[idx].map((id) => ({ id, used: false })),
      hand: [],
      handLimit,
      connected: p.connected !== false
    };
  });

  // Deal secret word cards
  // (em 2 jogadores, cada um tem dois suportes: 5+8 e 6+7)
  const seats = solo
    ? SOLO.lengths.map((length, i) => [null, length, PLAYER_COLORS.filter((c) => c.id !== colorOf[0])[i].id])
    : playerCount === 2
    ? [[0, 5, firstColor[0]], [0, 8, secondColor[0]], [1, 6, firstColor[1]], [1, 7, secondColor[1]]]
    : shuffle(WORD_LENGTHS[playerCount], rng).map((length, idx) => [idx, length, colorOf[idx]]);
  const picks = pickWords(seats.map((s) => s[1]), histories, rng);
  const racks = seats.map(([idx, length, colorId], i) =>
    createRackFromCard(picks[i], {
      rackId: `R${i + 1}`,
      ownerId: solo ? SOLO.ownerId : gamePlayers[idx].id,
      colorId,
      label: solo ? `Transmissão ${i + 1}` : playerCount === 2 ? `${gamePlayers[idx].name} (${length}L)` : gamePlayers[idx].name
    })
  );
  for (const p of gamePlayers) {
    racks.filter((r) => r.ownerId === p.id).forEach((r, i) => { p.specialists[i].rackId = r.id; });
  }
  // a faixa da partida é a mais adiantada que saiu (na virada, um suporte pode já estar na próxima cor)
  const band = BANDS[Math.max(...picks.map((p) => BANDS.indexOf(p.band)))];
  const deck = buildLetterDeck(rng);
  const state = {
    phase: 'setup_reveal', // 'setup_reveal' | 'playing' | 'won' | 'lost'
    solo,
    playerCount,
    difficulty: diff.id,
    colorBand: band,
    signal: diff.start,
    signalCeiling: diff.start,
    lampSpaces, // remaining lamp markers on board
    emergencyChannelOpen: solo || diff.start <= 2, // sozinho não há o que bloquear
    activeSlotsCount,
    scanSlots: Array.from({ length: activeSlotsCount }, () => null),
    activatedWildVowels: [], // vowels activated via ?VOGAL during the match
    deck,
    discardPile: [],
    players: gamePlayers,
    racks,
    activePlayerIndex: 0,
    turnNumber: 1,
    pendingAction: null,
    pendingHintQueue: [],
    endTurnAfterPending: false,
    log: [],
    logSeq: 0,
    startedAt: Date.now(),
    endedAt: null
  };

  // Mão inicial: o Estrategista já começa com 1 carta a mais
  for (const p of state.players) {
    for (let i = 0; i < p.handLimit; i++) {
      const card = drawCard(state);
      if (card) p.hand.push(card);
    }
  }

  addLog(
    state,
    'system',
    `Missão iniciada (${diff.name} • Faixa ${COLOR_BANDS[band].name}). ${solo ? 'Abra 1 letra em cada transmissão.' : 'Cada agente deve revelar 1 letra inicial em seu(s) suporte(s).'}`
  );

  return state;
}

function getActivePlayer(state) {
  return state.players[state.activePlayerIndex];
}

function getPlayer(state, playerId) {
  return state.players.find((p) => p.id === playerId) || null;
}

function getRack(state, rackId) {
  return state.racks.find((r) => r.id === rackId) || null;
}

function countUnrevealedOccurrences(rack, letter) {
  if (rack.decoded) return 0;
  let count = 0;
  for (let i = 0; i < rack.length; i++) {
    if (rack.secretWord[i] === letter && rack.slots[i].type !== 'letter') {
      count++;
    }
  }
  return count;
}

function getEligibleHintRackIds(state, { excludeOwnerId = null } = {}) {
  return state.racks
    .filter((r) => !r.decoded && !r.hintRevealed && (excludeOwnerId ? r.ownerId !== excludeOwnerId : true))
    .map((r) => r.id);
}

function openNextPendingHint(state, events) {
  if (state.phase === 'won' || state.phase === 'lost') {
    state.pendingHintQueue = [];
    state.pendingAction = null;
    state.endTurnAfterPending = false;
    return;
  }

  while (state.pendingHintQueue.length > 0 && !state.pendingAction) {
    const next = state.pendingHintQueue.shift();
    const eligibleIds = (next.eligibleRackIds || []).filter((id) => {
      const r = getRack(state, id);
      return r && !r.decoded && !r.hintRevealed;
    });
    if (eligibleIds.length === 0) {
      continue;
    }
    if (eligibleIds.length === 1) {
      const r = getRack(state, eligibleIds[0]);
      r.hintRevealed = true;
      noteStats(r, { hintTurn: state.turnNumber });
      const msg =
        next.source === 'linguista'
          ? `Linguista revelou a única dica disponível (${r.label}): "${r.theme}".`
          : `Lâmpada do espaço ${next.signalSpace} disparada! Dica revelada (${r.label}): "${r.theme}".`;
      addLog(state, 'hint', msg, { rackId: r.id, theme: r.theme });
      events.push({ type: 'hint_revealed', rackId: r.id, theme: r.theme });
      continue;
    }
    state.pendingAction = {
      type: 'choose_hint',
      source: next.source,
      signalSpace: next.signalSpace || null,
      deciderId: next.deciderId,
      eligibleRackIds: eligibleIds,
      // quem já avaliou a própria dica não é perguntado de novo na mesma partida
      ratings: Object.fromEntries(eligibleIds.filter((id) => getRack(state, id).hintRating).map((id) => [id, getRack(state, id).hintRating]))
    };
    const msg = state.solo
      ? 'Escolha de qual transmissão revelar a dica.'
      : next.source === 'linguista'
        ? `Linguista ativado! Os agentes podem avaliar suas dicas e ${getPlayer(state, next.deciderId)?.name || 'o agente'} escolhe qual dica revelar.`
        : `Lâmpada do espaço ${next.signalSpace} disparada! Avaliem suas dicas e ${getPlayer(state, next.deciderId)?.name || 'o agente ativo'} decide qual dica revelar.`;
    addLog(state, 'hint', msg, { signalSpace: next.signalSpace || null, source: next.source });
    events.push({ type: 'lamp_triggered', signalSpace: next.signalSpace || null, source: next.source });
  }
}

function advanceSignal(state, steps, deciderId, events) {
  for (let i = 0; i < steps; i++) {
    if (state.phase === 'lost' || state.phase === 'won') return;
    state.signal -= 1;
    if (state.signal <= 2 && !state.emergencyChannelOpen) {
      state.emergencyChannelOpen = true;
      addLog(state, 'alert', 'CANAL DE EMERGÊNCIA ABERTO! O bloqueio de comunicação foi retirado — agora vocês podem debater deduções e palpites!');
      events.push({ type: 'emergency_opened' });
    }
    const lampIdx = state.lampSpaces.indexOf(state.signal);
    if (lampIdx !== -1) {
      state.lampSpaces.splice(lampIdx, 1);
      const eligible = getEligibleHintRackIds(state);
      if (eligible.length > 0) {
        state.pendingHintQueue.push({
          source: 'lamp',
          signalSpace: state.signal,
          deciderId,
          eligibleRackIds: eligible
        });
      } else {
        addLog(state, 'hint', `Lâmpada do espaço ${state.signal} removida (todos os temas já estão revelados).`);
      }
    }
    if (state.signal <= 0) {
      state.signal = 0;
      state.phase = 'lost';
      state.endedAt = Date.now();
      state.pendingAction = null;
      state.pendingHintQueue = [];
      state.endTurnAfterPending = false;
      // Reveal all words on defeat so players can see the answers
      for (const r of state.racks) {
        if (!r.decoded) noteStats(r, { lettersOpen: countOpen(r) });
        r.hintRevealed = true;
        for (let pos = 0; pos < r.length; pos++) {
          r.slots[pos] = { type: 'letter', letter: r.secretWord[pos] };
        }
      }
      addLog(state, 'defeat', `SINAL PERDIDO! A transmissão colapsou e ${state.solo ? 'você' : 'a equipe'} perdeu a missão.`);
      events.push({ type: 'defeat' });
      return;
    }
  }
}

function refillHand(state, player) {
  let drawn = 0;
  while (player.hand.length < player.handLimit && state.deck.length > 0) {
    const card = drawCard(state);
    if (!card) break;
    player.hand.push(card);
    drawn++;
  }
  return drawn;
}

function finalizeTurn(state, events) {
  if (state.phase !== 'playing') return;
  const active = getActivePlayer(state);
  const drawn = refillHand(state, active);
  if (drawn > 0) {
    events.push({ type: 'cards_drawn', playerId: active.id, count: drawn });
  }
  state.activePlayerIndex = (state.activePlayerIndex + 1) % state.players.length;
  state.turnNumber += 1;
  state.endTurnAfterPending = false;
  events.push({ type: 'turn_changed', activePlayerId: getActivePlayer(state).id, turnNumber: state.turnNumber });
}

// Carta da Varredura sem nenhum cubo vai direto para o descarte (aberto a todos)
function discardSpentCards(state, events) {
  state.scanSlots.forEach((slot, slotIndex) => {
    if (!slot || Object.values(slot.cubes || {}).some((n) => n > 0)) return;
    state.discardPile.push({ id: slot.cardId, letter: slot.isWildVowel ? null : slot.letter, isWildVowel: slot.isWildVowel });
    state.scanSlots[slotIndex] = null;
    addLog(state, 'info', `Carta "${slot.letter}" sem cubos foi para o descarte.`, { letter: slot.letter, spent: true });
    events.push({ type: 'card_discarded', slotIndex, letter: slot.letter, isWildVowel: slot.isWildVowel });
  });
}

function finishActionFlow(state, events) {
  if (state.phase !== 'playing') return;
  discardSpentCards(state, events);
  if (state.solo && state.turnNumber % SOLO.interference === 0) {
    addLog(state, 'warning', 'INTERFERÊNCIA! O Sinal avança 1 espaço.');
    events.push({ type: 'interference' });
    advanceSignal(state, 1, getActivePlayer(state).id, events);
    if (state.phase !== 'playing') return;
  }
  openNextPendingHint(state, events);
  if (state.pendingAction) {
    state.endTurnAfterPending = true;
  } else {
    finalizeTurn(state, events);
  }
}

function revealInitialLetter(state, playerId, rackId, position) {
  if (state.phase !== 'setup_reveal') {
    return { ok: false, error: 'A fase de revelação inicial já foi encerrada.' };
  }
  const rack = getRack(state, rackId);
  if (!rack) return { ok: false, error: 'Suporte não encontrado.' };
  if (rack.ownerId !== playerId && !state.solo) return { ok: false, error: 'Você só pode revelar a letra inicial do seu próprio suporte.' };
  if (rack.initialRevealed) return { ok: false, error: 'Este suporte já teve sua letra inicial revelada.' };
  if (!Number.isInteger(position) || position < 0 || position >= rack.length) {
    return { ok: false, error: 'Posição inválida.' };
  }
  if (position === 0) {
    return { ok: false, error: 'Na Preparação, a 1ª posição nunca pode ser revelada.' };
  }

  const letter = rack.secretWord[position];
  rack.slots[position] = { type: 'letter', letter };
  rack.initialRevealed = true;

  const events = [{ type: 'initial_revealed', rackId: rack.id, position, letter }];
  addLog(state, 'setup', `${rack.label} ${state.solo ? 'abriu' : 'revelou'} a letra inicial "${letter}" na posição ${position + 1}.`);

  if (state.racks.every((r) => r.initialRevealed)) {
    state.phase = 'playing';
    addLog(state, 'system', `Todos os agentes estão prontos! Turno 1 — vez de ${getActivePlayer(state).name}.`);
    events.push({ type: 'game_started', activePlayerId: getActivePlayer(state).id });
  }

  return { ok: true, events };
}

// Há alguma ação principal (Varredura, Sintonizar ou Decodificar) possível para o jogador?
function hasAnyMove(state, player) {
  // Decodificar (e, por consequência, Sintonizar) exige uma palavra alheia ainda não decifrada
  if (state.racks.some((r) => r.ownerId !== player.id && !r.decoded)) return true;
  const hasEmpty = state.scanSlots.some((s) => s === null);
  const onBoard = state.scanSlots.filter(Boolean).map((s) => s.letter);
  return player.hand.some((c) => !c.isWildVowel || !hasEmpty || VOWELS.some((v) => !onBoard.includes(v)));
}

function actionPassar(state, playerId) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };
  const active = getActivePlayer(state);
  if (active.id !== playerId) return { ok: false, error: 'Não é o seu turno.' };
  if (hasAnyMove(state, active)) return { ok: false, error: 'Você ainda tem uma jogada possível, então não pode passar.' };

  const events = [{ type: 'turn_passed', playerId }];
  addLog(state, 'info', `${active.name} não tinha jogada possível e passou a vez.`);
  finalizeTurn(state, events);
  return { ok: true, events };
}

function swapDeadVowel(state, playerId, cardId) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };
  const active = getActivePlayer(state);
  if (active.id !== playerId) return { ok: false, error: 'Você só pode trocar uma carta morta no seu turno.' };

  const idx = active.hand.findIndex((c) => c.id === cardId);
  if (idx === -1) return { ok: false, error: 'Carta não encontrada na sua mão.' };
  const card = active.hand[idx];
  if (card.isWildVowel || !isVowel(card.letter)) {
    return { ok: false, error: 'Apenas vogais originais ativadas por um Coringa podem ser trocadas.' };
  }
  if (!state.activatedWildVowels.includes(card.letter)) {
    return { ok: false, error: `A vogal ${card.letter} não foi ativada por um Coringa.` };
  }

  const [removed] = active.hand.splice(idx, 1);
  state.discardPile.push(removed);
  const replacement = drawCard(state);
  if (replacement) active.hand.push(replacement);

  const msg = replacement
    ? `${active.name} trocou a carta morta "${removed.letter}" (já ativada por Coringa) e comprou 1 nova carta.`
    : `${active.name} descartou a carta morta "${removed.letter}" (baralho vazio).`;
  addLog(state, 'info', msg);

  return { ok: true, events: [{ type: 'dead_vowel_swapped', playerId, letter: removed.letter, drewCard: !!replacement }] };
}

function actionVarredura(state, playerId, { plays, useTecnico = false }) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };
  const active = getActivePlayer(state);
  if (active.id !== playerId) return { ok: false, error: 'Não é o seu turno.' };
  if (!Array.isArray(plays) || plays.length === 0) {
    return { ok: false, error: 'Selecione ao menos 1 carta para Varredura.' };
  }

  const tecnico = findSpecialist(active, 'tecnico');
  if (useTecnico) {
    if (!tecnico) {
      return { ok: false, error: 'Você não possui o Especialista Técnico.' };
    }
    if (tecnico.used) {
      return { ok: false, error: 'O Especialista Técnico já foi utilizado.' };
    }
    if (plays.length !== 2) {
      return { ok: false, error: 'O Técnico exige jogar exatamente 2 cartas na Varredura.' };
    }
  } else if (plays.length !== 1) {
    return { ok: false, error: 'Jogue apenas 1 carta (ou ative o Técnico para jogar 2).' };
  }

  // Validate cards exist in hand and are distinct
  const seenCardIds = new Set();
  const cardObjects = [];
  for (const play of plays) {
    if (!play || !play.cardId || seenCardIds.has(play.cardId)) {
      return { ok: false, error: 'Seleção de cartas inválida ou duplicada.' };
    }
    const card = active.hand.find((c) => c.id === play.cardId);
    if (!card) return { ok: false, error: 'Carta não encontrada na sua mão.' };
    if (!Number.isInteger(play.slotIndex) || play.slotIndex < 0 || play.slotIndex >= state.activeSlotsCount) {
      return { ok: false, error: 'Espaço de Varredura inválido.' };
    }
    seenCardIds.add(play.cardId);
    cardObjects.push(card);
  }

  // Simulate slot placement and wild vowel validation before mutating real state
  const simSlots = state.scanSlots.map((s) => (s ? { letter: s.letter } : null));
  for (let i = 0; i < plays.length; i++) {
    const play = plays[i];
    const card = cardObjects[i];
    const targetSlot = simSlots[play.slotIndex];
    const hasEmpty = simSlots.some((s) => s === null);

    if (targetSlot !== null && hasEmpty) {
      return { ok: false, error: 'Escolha um espaço livre na área de Varredura enquanto houver slots vazios.' };
    }

    let resolvedLetter = card.letter;
    if (card.isWildVowel) {
      const chosen = typeof play.chosenVowel === 'string' ? play.chosenVowel.toUpperCase() : '';
      if (!isVowel(chosen)) {
        return { ok: false, error: 'Escolha uma vogal válida (A, E, I, O, U) para o Coringa.' };
      }
      // Cannot match any letter currently on board (after discarding the target slot if replacing)
      const activeLetters = simSlots
        .filter((s, idx) => s !== null && idx !== play.slotIndex)
        .map((s) => s.letter);
      if (activeLetters.includes(chosen)) {
        return { ok: false, error: `A vogal "${chosen}" já está na área de Varredura.` };
      }
      resolvedLetter = chosen;
    }

    simSlots[play.slotIndex] = { letter: resolvedLetter };
  }

  // All valid! Execute transaction
  const events = [];
  if (useTecnico) {
    tecnico.used = true;
    addLog(state, 'specialist', `${active.name} ativou o Especialista TÉCNICO para jogar 2 cartas na Varredura!`);
    events.push({ type: 'specialist_used', playerId, specialistId: 'tecnico' });
  }

  let totalCubesPlaced = 0;
  const playedLetters = [];

  for (let i = 0; i < plays.length; i++) {
    if (state.phase === 'lost') break;
    const play = plays[i];
    const cardIdx = active.hand.findIndex((c) => c.id === play.cardId);
    const [card] = active.hand.splice(cardIdx, 1);

    const oldSlot = state.scanSlots[play.slotIndex];
    if (oldSlot) {
      state.discardPile.push({ id: oldSlot.cardId, letter: oldSlot.isWildVowel ? null : oldSlot.letter, isWildVowel: oldSlot.isWildVowel });
      addLog(state, 'info', `Carta "${oldSlot.letter}" descartada do slot ${play.slotIndex + 1} (cubos devolvidos).`);
    }

    let resolvedLetter = card.letter;
    if (card.isWildVowel) {
      resolvedLetter = play.chosenVowel.toUpperCase();
      if (!state.activatedWildVowels.includes(resolvedLetter)) {
        state.activatedWildVowels.push(resolvedLetter);
      }
      addLog(state, 'alert', `${active.name} jogou Coringa de Vogal (? VOGAL → "${resolvedLetter}") — custo fixo: Sinal avança 1 espaço.`);
      advanceSignal(state, 1, active.id, events);
      if (state.phase === 'lost') {
        state.scanSlots[play.slotIndex] = {
          cardId: card.id,
          letter: resolvedLetter,
          isWildVowel: true,
          cubes: {}
        };
        break;
      }
    }

    const cubes = {};
    let cubesOnCard = 0;
    const breakdown = [];
    for (const rack of state.racks) {
      if (rack.decoded) continue;
      const count = countUnrevealedOccurrences(rack, resolvedLetter);
      if (count > 0) {
        cubes[rack.id] = count;
        cubesOnCard += count;
        breakdown.push(`${rack.label}: ${count}`);
      }
    }
    totalCubesPlaced += cubesOnCard;
    playedLetters.push(resolvedLetter);

    state.scanSlots[play.slotIndex] = {
      cardId: card.id,
      letter: resolvedLetter,
      isWildVowel: card.isWildVowel,
      cubes
    };

    const summary = cubesOnCard > 0 ? breakdown.join(', ') : 'nenhum cubo!';
    addLog(state, cubesOnCard > 0 ? 'success' : 'warning', `Varredura "${resolvedLetter}" por ${active.name} → ${summary}`, {
      letter: resolvedLetter,
      slotIndex: play.slotIndex,
      cubesOnCard
    });
    events.push({ type: 'scan_played', slotIndex: play.slotIndex, letter: resolvedLetter, isWildVowel: card.isWildVowel, cubesOnCard });
  }

  if (state.phase !== 'lost') {
    if (totalCubesPlaced === 0) {
      addLog(state, 'warning', `Varredura FALHOU (${playedLetters.join(' + ')})! Nenhum cubo foi colocado — ${useTecnico ? 'protegida pelo Técnico, o Sinal não avança.' : 'Sinal avança 1 espaço.'}`);
      events.push({ type: 'action_failed', action: 'varredura', protected: useTecnico });
      if (!useTecnico) advanceSignal(state, 1, active.id, events);
    }
    finishActionFlow(state, events);
  }

  return { ok: true, events };
}

function actionSintonizar(state, playerId, { targetRackId, letter, positions, useValidador = false }) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };
  const active = getActivePlayer(state);
  if (active.id !== playerId) return { ok: false, error: 'Não é o seu turno.' };

  const targetRack = getRack(state, targetRackId);
  if (!targetRack) return { ok: false, error: 'Suporte alvo não encontrado.' };
  if (targetRack.ownerId === playerId) return { ok: false, error: 'Você não pode Sintonizar seu próprio suporte.' };
  if (targetRack.decoded) return { ok: false, error: 'Esta palavra já foi decifrada.' };

  const upperLetter = typeof letter === 'string' ? letter.toUpperCase() : '';
  const scanSlot = state.scanSlots.find((s) => s && s.letter === upperLetter);
  if (!scanSlot) return { ok: false, error: `A letra "${upperLetter}" não está na área de Varredura.` };
  if (!scanSlot.cubes[targetRack.id] || scanSlot.cubes[targetRack.id] <= 0) {
    return { ok: false, error: `O suporte de ${targetRack.label} não possui cubos na letra "${upperLetter}".` };
  }

  if (!Array.isArray(positions)) return { ok: false, error: 'Informe as posições para Sintonizar.' };
  const uniquePositions = Array.from(new Set(positions));
  const validador = findSpecialist(active, 'validador');
  if (useValidador) {
    if (!validador) {
      return { ok: false, error: 'Você não possui o Especialista Validador.' };
    }
    if (validador.used) {
      return { ok: false, error: 'O Especialista Validador já foi utilizado.' };
    }
    if (uniquePositions.length !== 2) {
      return { ok: false, error: 'O Validador exige escolher 2 posições distintas para a mesma letra.' };
    }
  } else if (uniquePositions.length !== 1) {
    return { ok: false, error: 'Escolha exatamente 1 posição (ou ative o Validador para 2).' };
  }

  for (const pos of uniquePositions) {
    if (!Number.isInteger(pos) || pos < 0 || pos >= targetRack.length) {
      return { ok: false, error: 'Posição fora do tamanho da palavra.' };
    }
    if (targetRack.slots[pos].type === 'letter') {
      return { ok: false, error: `A posição ${pos + 1} já está revelada.` };
    }
  }

  const events = [];
  if (useValidador) {
    validador.used = true;
    addLog(state, 'specialist', `${active.name} ativou o Especialista VALIDADOR!`);
    events.push({ type: 'specialist_used', playerId, specialistId: 'validador' });
  }

  const hits = [];
  const misses = [];
  for (const pos of uniquePositions) {
    if (targetRack.secretWord[pos] === upperLetter) {
      targetRack.slots[pos] = { type: 'letter', letter: upperLetter };
      hits.push(pos);
      if (scanSlot.cubes[targetRack.id] && scanSlot.cubes[targetRack.id] > 0) {
        scanSlot.cubes[targetRack.id] -= 1;
        if (scanSlot.cubes[targetRack.id] === 0) {
          delete scanSlot.cubes[targetRack.id];
        }
      }
    } else {
      misses.push(pos);
      // informação pública: esta letra não está nesta casa
      targetRack.misses = targetRack.misses || [];
      if (!targetRack.misses.some((m) => m.pos === pos && m.letter === upperLetter)) {
        targetRack.misses.push({ pos, letter: upperLetter });
      }
    }
  }

  // sem mais cubos: todas as casas desta letra foram achadas, e as marcas de erro dela saem da tela
  if (hits.length > 0 && !scanSlot.cubes[targetRack.id]) {
    for (const m of targetRack.misses || []) if (m.letter === upperLetter) m.solved = true;
  }

  if (hits.length > 0) {
    const posStr = hits.map((p) => p + 1).join(' e ');
    const missStr = misses.length > 0 ? ` (errou pos. ${misses.map((p) => p + 1).join(', ')})` : '';
    addLog(
      state,
      'success',
      `Sintonizar ACERTO! ${active.name} confirmou "${upperLetter}" na pos. ${posStr} de ${targetRack.label}${missStr}.`,
      { rackId: targetRack.id, letter: upperLetter, hits }
    );
    events.push({ type: 'tune_success', rackId: targetRack.id, letter: upperLetter, wild: !!scanSlot.isWildVowel, hits, misses });
  } else {
    const posStr = misses.map((p) => p + 1).join(' e ');
    addLog(
      state,
      'warning',
      `Sintonizar FALHOU! ${active.name} tentou "${upperLetter}" na pos. ${posStr} de ${targetRack.label} — ${useValidador ? 'protegido pelo Validador, o Sinal não avança.' : 'Sinal avança 1 espaço.'}`,
      { rackId: targetRack.id, letter: upperLetter, misses }
    );
    events.push({ type: 'action_failed', action: 'sintonizar', rackId: targetRack.id, letter: upperLetter, wild: !!scanSlot.isWildVowel, misses, protected: !!useValidador });
    if (!useValidador) advanceSignal(state, 1, active.id, events);
  }

  if (state.phase !== 'lost') {
    finishActionFlow(state, events);
  }

  return { ok: true, events };
}

// Rascunho do Decodificar, visível para a mesa enquanto o jogador digita
function setDecodePreview(state, playerId, { targetRackId, letters }) {
  if (!targetRackId) {
    if (state.decodePreview?.playerId === playerId) state.decodePreview = null;
    return { ok: true, events: [] };
  }
  const rack = getRack(state, targetRackId);
  if (state.phase !== 'playing' || getActivePlayer(state).id !== playerId || !rack || rack.ownerId === playerId || rack.decoded) {
    return { ok: false, error: 'Não é possível decodificar agora.' };
  }
  const free = rack.slots.slice(0, rack.length).filter((s) => s.type !== 'letter').length;
  state.decodePreview = {
    playerId,
    rackId: rack.id,
    turn: state.turnNumber,
    letters: String(letters || '').replace(/[^A-Z]/g, '').slice(0, free)
  };
  return { ok: true, events: [] };
}

function actionDecodificar(state, playerId, { targetRackId, guess }) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };
  const active = getActivePlayer(state);
  if (active.id !== playerId) return { ok: false, error: 'Não é o seu turno.' };

  const targetRack = getRack(state, targetRackId);
  if (!targetRack) return { ok: false, error: 'Suporte alvo não encontrado.' };
  if (targetRack.ownerId === playerId) return { ok: false, error: 'Você não pode Decodificar sua própria palavra.' };
  if (targetRack.decoded) return { ok: false, error: 'Esta palavra já foi decifrada.' };

  const normalizedGuess = normalizeWord(guess);
  if (!normalizedGuess) return { ok: false, error: 'Digite uma palavra válida.' };

  state.decodePreview = null;
  const events = [];
  if (normalizedGuess === targetRack.secretWord) {
    noteStats(targetRack, { decodedTurn: state.turnNumber, decodedBy: active.id, lettersOpen: countOpen(targetRack) });
    targetRack.decoded = true;
    targetRack.hintRevealed = true;
    for (let i = 0; i < targetRack.length; i++) {
      targetRack.slots[i] = { type: 'letter', letter: targetRack.secretWord[i] };
    }
    // Remove all remaining cubes of this rack from scan slots
    for (const slot of state.scanSlots) {
      if (slot && slot.cubes && slot.cubes[targetRack.id]) {
        delete slot.cubes[targetRack.id];
      }
    }
    const prevSignal = state.signal;
    state.signal = Math.min(state.signalCeiling, state.signal + 1);
    const recovered = state.signal - prevSignal;
    const recMsg = recovered > 0 ? ` Sinal recuou para ${state.signal}!` : ` Sinal já está no teto (${state.signalCeiling}).`;

    addLog(
      state,
      'success',
      `DECODIFICAÇÃO PERFEITA! ${active.name} decifrou a palavra de ${targetRack.label}: "${targetRack.secretWord}"!${recMsg}`,
      { rackId: targetRack.id, word: targetRack.secretWord }
    );
    events.push({ type: 'decode_success', rackId: targetRack.id, word: targetRack.secretWord, recovered });

    if (state.racks.every((r) => r.decoded)) {
      state.phase = 'won';
      state.endedAt = Date.now();
      state.pendingAction = null;
      state.pendingHintQueue = [];
      state.endTurnAfterPending = false;
      addLog(state, 'victory', 'MISSÃO CUMPRIDA! Todas as transmissões foram decifradas com sucesso!');
      events.push({ type: 'victory' });
      return { ok: true, events };
    }
  } else {
    addLog(
      state,
      'warning',
      `Decodificação FALHOU! ${active.name} arriscou "${normalizedGuess}" para ${targetRack.label} — Sinal avança 2 espaços.`,
      { rackId: targetRack.id, guess: normalizedGuess }
    );
    noteStats(targetRack, { wrongGuesses: (targetRack.stats?.wrongGuesses || 0) + 1 });
    events.push({ type: 'action_failed', action: 'decodificar', rackId: targetRack.id, guess: normalizedGuess });
    advanceSignal(state, 2, active.id, events);
  }

  if (state.phase !== 'lost' && state.phase !== 'won') {
    finishActionFlow(state, events);
  }

  return { ok: true, events };
}

function activateFreeSpecialist(state, playerId, payload = {}) {
  if (state.phase !== 'playing') return { ok: false, error: 'A partida não está em andamento.' };
  if (state.pendingAction) return { ok: false, error: 'Conclua a decisão pendente antes.' };

  const player = getPlayer(state, playerId);
  if (!player) return { ok: false, error: 'Jogador não encontrado.' };
  if (getActivePlayer(state).id !== playerId) return { ok: false, error: 'O Especialista só pode ser usado na sua vez.' };
  // sem dizer qual, vale o primeiro que seja ação livre
  const mine = payload.specialistId
    ? findSpecialist(player, payload.specialistId)
    : specialistsOf(player).find((s) => getSpecialistById(s.id)?.timing === 'free') || specialistsOf(player)[0];
  const spec = mine && getSpecialistById(mine.id);
  if (!spec) return { ok: false, error: 'Especialista não encontrado.' };
  if (spec.timing !== 'free') {
    return { ok: false, error: `${spec.name} não é uma ação livre separada.` };
  }
  if (mine.used) {
    return { ok: false, error: `${spec.name} já foi utilizado.` };
  }

  const events = [];

  if (spec.id === 'oficial') {
    if (state.signal >= state.signalCeiling) {
      return { ok: false, error: `O Sinal já está no teto da dificuldade (${state.signalCeiling}).` };
    }
    mine.used = true;
    state.signal = Math.min(state.signalCeiling, state.signal + 1);
    addLog(state, 'specialist', `${player.name} ativou OFICIAL DE SEGURANÇA! O Sinal recuou para ${state.signal}.`);
    events.push({ type: 'specialist_used', playerId, specialistId: 'oficial', signal: state.signal });
    return { ok: true, events };
  }

  if (spec.id === 'decifradora') {
    const position = payload.position;
    if (!Number.isInteger(position) || position < 0 || position >= 10) {
      return { ok: false, error: 'Escolha uma posição numerada de 1 a 10.' };
    }
    const eligibleRacks = state.racks.filter(
      (r) => r.ownerId !== playerId && !r.decoded && position < r.length && r.slots[position].type === 'empty'
    );
    if (eligibleRacks.length === 0) {
      return { ok: false, error: `Nenhum outro suporte possui a posição ${position + 1} vazia.` };
    }
    mine.used = true;
    const summary = [];
    for (const r of eligibleRacks) {
      const marker = isVowel(r.secretWord[position]) ? 'VOGAL' : 'CONSOANTE';
      r.slots[position] = { type: 'marker', marker };
      summary.push(`${r.label}: ${marker}`);
    }
    addLog(
      state,
      'specialist',
      `${player.name} ativou DECIFRADORA DE PADRÕES na posição ${position + 1} → ${summary.join(', ')}.`
    );
    events.push({ type: 'specialist_used', playerId, specialistId: 'decifradora', position });
    return { ok: true, events };
  }

  if (spec.id === 'detectora') {
    const targetRack = getRack(state, payload.targetRackId);
    if (!targetRack) return { ok: false, error: 'Escolha um suporte alvo.' };
    if (targetRack.ownerId === playerId) return { ok: false, error: 'Escolha o suporte de outro jogador.' };
    if (targetRack.decoded) return { ok: false, error: 'Esta palavra já foi decifrada.' };

    mine.used = true;
    const vowelCount = targetRack.secretWord.split('').filter((c) => isVowel(c)).length;
    targetRack.vowelCountRevealed = vowelCount;

    const validPositions = [];
    for (let i = 0; i < targetRack.length; i++) {
      if (isVowel(targetRack.secretWord[i]) && targetRack.slots[i].type === 'empty') {
        validPositions.push(i);
      }
    }

    addLog(
      state,
      'specialist',
      `${player.name} ativou DETECTORA em ${targetRack.label}! A palavra possui ${vowelCount} vogal(is).`
    );
    events.push({ type: 'specialist_used', playerId, specialistId: 'detectora', rackId: targetRack.id, vowelCount });

    if (validPositions.length > 0) {
      state.pendingAction = {
        type: 'detectora_pick',
        responderId: targetRack.ownerId,
        targetRackId: targetRack.id,
        triggeredBy: playerId,
        validPositions
      };
      state.endTurnAfterPending = false;
      if (state.solo) { // a Central responde na hora, sorteando a casa
        const position = validPositions[Math.floor(Math.random() * validPositions.length)];
        events.push(...resolvePendingAction(state, SOLO.ownerId, { position }).events);
      }
    } else {
      addLog(state, 'info', `Todas as vogais de ${targetRack.label} já estão reveladas ou marcadas.`);
    }
    return { ok: true, events };
  }

  if (spec.id === 'espia') {
    const targetRack = getRack(state, payload.targetRackId);
    if (!targetRack) return { ok: false, error: 'Escolha um suporte alvo.' };
    if (targetRack.ownerId === playerId) return { ok: false, error: 'Escolha o suporte de outro jogador.' };
    if (targetRack.decoded) return { ok: false, error: 'Esta palavra já foi decifrada.' };

    const hiddenLetters = [];
    for (let i = 0; i < targetRack.length; i++) {
      const ch = targetRack.secretWord[i];
      if (targetRack.slots[i].type !== 'letter' && !targetRack.espiaLetters.includes(ch) && !hiddenLetters.includes(ch)) {
        hiddenLetters.push(ch);
      }
    }
    if (hiddenLetters.length === 0) {
      return { ok: false, error: 'Não há letras ocultas elegíveis neste suporte.' };
    }

    mine.used = true;
    addLog(
      state,
      'specialist',
      `${player.name} ativou ESPIÃ em ${targetRack.label}! Aguardando o agente revelar uma letra oculta.`
    );
    events.push({ type: 'specialist_used', playerId, specialistId: 'espia', rackId: targetRack.id });
    state.pendingAction = {
      type: 'espia_pick',
      responderId: targetRack.ownerId,
      targetRackId: targetRack.id,
      triggeredBy: playerId,
      options: hiddenLetters
    };
    if (state.solo) {
      const letter = hiddenLetters[Math.floor(Math.random() * hiddenLetters.length)];
      events.push(...resolvePendingAction(state, SOLO.ownerId, { letter }).events);
    }
    state.endTurnAfterPending = false;
    return { ok: true, events };
  }

  if (spec.id === 'linguista') {
    const eligibleIds = getEligibleHintRackIds(state, { excludeOwnerId: playerId });
    if (eligibleIds.length === 0) {
      return { ok: false, error: 'Todos os outros suportes já tiveram sua dica revelada ou decifrada.' };
    }
    mine.used = true;
    events.push({ type: 'specialist_used', playerId, specialistId: 'linguista' });
    state.pendingHintQueue.push({
      source: 'linguista',
      deciderId: playerId,
      eligibleRackIds: eligibleIds
    });
    state.endTurnAfterPending = false;
    openNextPendingHint(state, events);
    return { ok: true, events };
  }

  return { ok: false, error: 'Especialista não implementado.' };
}

function resolvePendingAction(state, playerId, payload = {}) {
  const pending = state.pendingAction;
  if (!pending) return { ok: false, error: 'Não há nenhuma ação pendente.' };

  const events = [];

  if (pending.type === 'choose_hint') {
    if (payload.subAction === 'rate_hint') {
      const rack = getRack(state, payload.rackId);
      if (!rack || !pending.eligibleRackIds.includes(rack.id)) {
        return { ok: false, error: 'Suporte inválido para avaliação.' };
      }
      if (rack.ownerId !== playerId) {
        return { ok: false, error: 'Apenas o dono da palavra pode avaliar sua própria dica.' };
      }
      const allowedRatings = ['muito_boa', 'mais_ou_menos', 'ajuda_pouco'];
      if (!allowedRatings.includes(payload.rating)) {
        return { ok: false, error: 'Avaliação inválida.' };
      }
      pending.ratings[rack.id] = payload.rating;
      rack.hintRating = payload.rating;
      const ratingLabels = {
        muito_boa: 'Muito boa',
        mais_ou_menos: 'Mais ou menos',
        ajuda_pouco: 'Ajuda pouco'
      };
      addLog(state, 'hint', `${rack.label} avaliou sua dica como: "${ratingLabels[payload.rating]}".`);
      events.push({ type: 'hint_rated', rackId: rack.id, rating: payload.rating });
      return { ok: true, events };
    }

    if (payload.subAction === 'choose_hint') {
      if (playerId !== pending.deciderId) {
        return { ok: false, error: 'Apenas o jogador responsável pode bater o martelo na escolha da dica.' };
      }
      const rack = getRack(state, payload.rackId);
      if (!rack || !pending.eligibleRackIds.includes(rack.id)) {
        return { ok: false, error: 'Escolha um dos suportes elegíveis.' };
      }
      rack.hintRevealed = true;
      noteStats(rack, { hintTurn: state.turnNumber });
      addLog(state, 'hint', `Dica revelada (${rack.label}): "${rack.theme}"!`, { rackId: rack.id, theme: rack.theme });
      events.push({ type: 'hint_revealed', rackId: rack.id, theme: rack.theme });

      const shouldEndTurn = state.endTurnAfterPending;
      state.pendingAction = null;
      openNextPendingHint(state, events);
      if (!state.pendingAction && shouldEndTurn) {
        finalizeTurn(state, events);
      }
      return { ok: true, events };
    }

    return { ok: false, error: 'Subação inválida.' };
  }

  if (pending.type === 'detectora_pick') {
    if (playerId !== pending.responderId) {
      return { ok: false, error: 'Apenas o dono da palavra deve marcar a posição de vogal.' };
    }
    const rack = getRack(state, pending.targetRackId);
    const pos = payload.position;
    if (!rack || !pending.validPositions.includes(pos)) {
      return { ok: false, error: 'Escolha uma posição vazia que contenha uma vogal.' };
    }
    rack.slots[pos] = { type: 'marker', marker: 'VOGAL' };
    addLog(state, 'specialist', `${rack.label} marcou a posição ${pos + 1} como VOGAL (Detectora).`);
    events.push({ type: 'detectora_marked', rackId: rack.id, position: pos });
    const shouldEndTurn = state.endTurnAfterPending;
    state.pendingAction = null;
    if (shouldEndTurn) finalizeTurn(state, events);
    return { ok: true, events };
  }

  if (pending.type === 'espia_pick') {
    if (playerId !== pending.responderId) {
      return { ok: false, error: 'Apenas o dono da palavra deve escolher qual letra revelar.' };
    }
    const rack = getRack(state, pending.targetRackId);
    const letter = typeof payload.letter === 'string' ? payload.letter.toUpperCase() : '';
    if (!rack || !pending.options.includes(letter)) {
      return { ok: false, error: 'Escolha uma letra oculta válida.' };
    }
    if (!rack.espiaLetters.includes(letter)) {
      rack.espiaLetters.push(letter);
    }
    addLog(state, 'specialist', `${rack.label} revelou pela Espiã que possui a letra oculta "${letter}"!`);
    events.push({ type: 'espia_revealed', rackId: rack.id, letter });
    const shouldEndTurn = state.endTurnAfterPending;
    state.pendingAction = null;
    if (shouldEndTurn) finalizeTurn(state, events);
    return { ok: true, events };
  }

  return { ok: false, error: 'Tipo de ação pendente desconhecido.' };
}

/**
 * Returns a sanitized snapshot safe to send to `viewerId`.
 * Secrets (other players' words, unrevealed themes, other players' hands, deck order) are stripped.
 */
function getClientState(state, viewerId) {
  const isEnd = state.phase === 'won' || state.phase === 'lost';
  const activePlayer = getActivePlayer(state);

  return {
    phase: state.phase,
    lastAction: state.lastAction || null,
    playerCount: state.playerCount,
    solo: !!state.solo,
    interferenceEvery: state.solo ? SOLO.interference : null,
    interferenceIn: state.solo ? SOLO.interference - ((state.turnNumber - 1) % SOLO.interference) : null,
    difficulty: state.difficulty,
    colorBand: state.colorBand,
    signal: state.signal,
    signalCeiling: state.signalCeiling,
    lampSpaces: state.lampSpaces.slice(),
    emergencyChannelOpen: state.emergencyChannelOpen,
    activeSlotsCount: state.activeSlotsCount,
    scanSlots: state.scanSlots.map((slot) =>
      slot
        ? {
            cardId: slot.cardId,
            letter: slot.letter,
            isWildVowel: slot.isWildVowel,
            cubes: { ...slot.cubes }
          }
        : null
    ),
    activatedWildVowels: state.activatedWildVowels.slice(),
    deckCount: state.deck.length,
    discardCount: state.discardPile.length,
    discardPile: state.discardPile.map((c) => ({ letter: c.isWildVowel ? null : c.letter, isWildVowel: !!c.isWildVowel })),
    activePlayerId: activePlayer ? activePlayer.id : null,
    activePlayerIndex: state.activePlayerIndex,
    turnNumber: state.turnNumber,
    decodePreview: state.phase === 'playing' && state.decodePreview
      && state.decodePreview.turn === state.turnNumber && state.decodePreview.playerId === activePlayer?.id
      ? { ...state.decodePreview } : null,
    canPass:
      state.phase === 'playing' &&
      !state.pendingAction &&
      activePlayer.id === viewerId &&
      !hasAnyMove(state, activePlayer),
    pendingAction: state.pendingAction ? JSON.parse(JSON.stringify(state.pendingAction)) : null,
    players: state.players.map((p) => {
      const isMe = p.id === viewerId;
      return {
        id: p.id,
        name: p.name,
        colorId: p.colorId,
        specialists: specialistsOf(p).map((s) => ({ ...s })),
        handLimit: p.handLimit,
        handCount: p.hand.length,
        hand: isMe ? p.hand.map((c) => ({ ...c })) : null,
        connected: p.connected
      };
    }),
    racks: state.racks.map((r) => {
      const isOwner = r.ownerId === viewerId;
      const canSeeWord = isOwner || r.decoded || isEnd;
      const canSeeTheme = isOwner || r.hintRevealed || r.decoded || isEnd;
      return {
        id: r.id,
        ownerId: r.ownerId,
        colorId: r.colorId,
        label: r.label,
        band: r.band,
        length: r.length,
        slots: r.slots.map((s) => ({ ...s })),
        initialRevealed: r.initialRevealed,
        hintRevealed: r.hintRevealed,
        vowelCountRevealed: r.vowelCountRevealed,
        espiaLetters: r.espiaLetters.slice(),
        misses: (r.misses || []).slice(),
        decoded: r.decoded,
        stats: isEnd ? { ...r.stats } : null,
        secretWord: canSeeWord ? r.secretWord : null,
        theme: canSeeTheme ? r.theme : null
      };
    }),
    log: state.log.slice(-80),
    startedAt: state.startedAt,
    endedAt: state.endedAt
  };
}

// Guarda a última ação feita, para o topo da tela declarar à mesa
function declared(fn, label) {
  return (state, playerId, ...args) => {
    const res = fn(state, playerId, ...args);
    if (res.ok) {
      const text = typeof label === 'function' ? label(res) : label;
      state.lastAction = { playerId, text };
    }
    return res;
  };
}

module.exports = {
  addLog,
  createGameState,
  revealInitialLetter,
  swapDeadVowel: declared(swapDeadVowel, 'trocou uma carta morta'),
  actionVarredura: declared(actionVarredura, 'escolheu a ação de Varredura'),
  actionSintonizar: declared(actionSintonizar, 'escolheu a ação de Sintonizar'),
  actionDecodificar: declared(actionDecodificar, 'escolheu a ação de Decodificar'),
  setDecodePreview,
  actionPassar: declared(actionPassar, 'passou a vez'),
  activateFreeSpecialist: declared(activateFreeSpecialist, (res) => `usou o Especialista ${getSpecialistById(res.events.find((e) => e.type === 'specialist_used').specialistId).name}`),
  resolvePendingAction,
  getClientState,
  normalizeWord,
  isVowel,
  getColorById,
  getSpecialistById
};
