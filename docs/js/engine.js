// GERADO por web/scripts/build-pages.js. Não edite.
(function () {
  const sources = {
constants: function (module, exports, require) {
const VALID_LETTERS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U',
  'V', 'X', 'Z'
];

const VOWELS = ['A', 'E', 'I', 'O', 'U'];

const WILD_VOWEL_COUNT = 1;

const PLAYER_COLORS = [
  { id: 'azul', name: 'Azul', hex: '#2563eb', light: '#60a5fa', dark: '#1e3a8a', text: '#ffffff' },
  { id: 'amarelo', name: 'Amarelo', hex: '#eab308', light: '#fde047', dark: '#854d0e', text: '#111827' },
  { id: 'vermelho', name: 'Vermelho', hex: '#dc2626', light: '#f87171', dark: '#7f1d1d', text: '#ffffff' },
  { id: 'verde', name: 'Verde', hex: '#16a34a', light: '#4ade80', dark: '#14532d', text: '#ffffff' },
  { id: 'roxo', name: 'Roxo', hex: '#9333ea', light: '#c084fc', dark: '#581c87', text: '#ffffff' },
  { id: 'laranja', name: 'Laranja', hex: '#ea580c', light: '#fb923c', dark: '#7c2d12', text: '#ffffff' }
];

const COLOR_BANDS = {
  azul: { id: 'azul', name: 'Azul', hex: '#2563eb', bg: '#dbeafe', border: '#1d4ed8', text: '#1e3a8a' },
  amarela: { id: 'amarela', name: 'Amarela', hex: '#eab308', bg: '#fef9c3', border: '#ca8a04', text: '#713f12' },
  rosa: { id: 'rosa', name: 'Rosa', hex: '#ec4899', bg: '#fce7f3', border: '#db2777', text: '#831843' }
};

const DIFFICULTIES = {
  facil: { id: 'facil', name: 'Fácil', start: 8 },
  medio: { id: 'medio', name: 'Médio', start: 6 },
  dificil: { id: 'dificil', name: 'Difícil', start: 4 }
};

const SPECIALISTS = [
  {
    id: 'estrategista',
    name: 'Estrategista',
    permanent: true,
    timing: 'passive',
    image: 'assets/specialists/estrategista.png',
    description: 'Seu limite de cartas na mão aumenta em +1. Ao repor a mão no final do seu turno, compre até atingir seu novo limite.'
  },
  {
    id: 'tecnico',
    name: 'Técnico',
    permanent: false,
    timing: 'turn_varredura',
    image: 'assets/specialists/tecnico.png',
    description: 'Ao realizar uma ação de Varredura, jogue duas cartas no tabuleiro em vez de uma. Se nenhuma das duas receber cubos, o sinal não avança.'
  },
  {
    id: 'validador',
    name: 'Validador',
    permanent: false,
    timing: 'turn_sintonizar',
    image: 'assets/specialists/validador.png',
    description: 'Ao realizar uma ação de Sintonizar, indique duas posições para a mesma letra. Mesmo que erre ambas, o sinal não avança.'
  },
  {
    id: 'detectora',
    name: 'Detectora',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/detectora.png',
    description: 'Escolha outro jogador, descubra quantas vogais há na palavra dele e ele marca com a mini carta VOGAL uma posição vazia que seja vogal.'
  },
  {
    id: 'decifradora',
    name: 'Decifradora de Padrões',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/decifradora.png',
    description: 'Escolha 1 posição numerada. Todos os outros jogadores com essa posição vazia encaixam nela a mini carta VOGAL ou CONSOANTE correspondente.'
  },
  {
    id: 'espia',
    name: 'Espiã',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/espia.png',
    description: 'Escolha outro jogador e ele deve revelar (falando) uma letra ainda não revelada da própria palavra.'
  },
  {
    id: 'linguista',
    name: 'Linguista',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/linguista.png',
    description: 'Escolha outro jogador e revele a dica (tema) da palavra dele. Aplica-se avaliação subjetiva; o Linguista bate o martelo em caso de impasse.'
  },
  {
    id: 'oficial',
    name: 'Oficial de Segurança',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/oficial.png',
    description: 'Recue 1 espaço na Trilha de Sinal (respeitando o teto da dificuldade escolhida).'
  }
];

function getInitialHandLimit(playerCount) {
  if (playerCount === 2) return 5;
  if (playerCount <= 4) return 3;
  return 2;
}

function getLampPositions(playerCount, startSignal) {
  let base;
  if (playerCount === 3) {
    base = [4, 2];
  } else if (playerCount >= 5) {
    base = [6, 4, 3, 2];
  } else {
    base = [6, 4, 2];
  }
  return base.filter((pos) => pos < startSignal);
}

function getActiveSlotsCount(playerCount) {
  return playerCount >= 5 ? 6 : 5;
}

module.exports = {
  VALID_LETTERS,
  VOWELS,
  WILD_VOWEL_COUNT,
  PLAYER_COLORS,
  COLOR_BANDS,
  DIFFICULTIES,
  SPECIALISTS,
  getInitialHandLimit,
  getLampPositions,
  getActiveSlotsCount
};

},
words: function (module, exports, require) {
module.exports = [
  { "id": "5L-01", "length": 5, "theme": "PRAIA", "azul": "SUNGA", "amarela": "CALOR", "rosa": "AREIA" },
  { "id": "5L-02", "length": 5, "theme": "BEBIDA", "azul": "ADEGA", "amarela": "LICOR", "rosa": "SIDRA" },
  { "id": "5L-03", "length": 5, "theme": "NOME DE ANIMAL", "azul": "COALA", "amarela": "HIENA", "rosa": "LEBRE" },
  { "id": "5L-04", "length": 5, "theme": "ROUPA", "azul": "GRIFE", "amarela": "LINHO", "rosa": "TERNO" },
  { "id": "5L-05", "length": 5, "theme": "CULINÁRIA", "azul": "PUDIM", "amarela": "CALDO", "rosa": "CRAVO" },
  { "id": "5L-06", "length": 5, "theme": "MÚSICA", "azul": "VIOLA", "amarela": "RITMO", "rosa": "CORAL" },
  { "id": "5L-07", "length": 5, "theme": "NATUREZA", "azul": "GRUTA", "amarela": "BRISA", "rosa": "MOITA" },

  { "id": "6L-01", "length": 6, "theme": "LITERATURA", "azul": "POESIA", "amarela": "AUTORA", "rosa": "ENREDO" },
  { "id": "6L-02", "length": 6, "theme": "NOME DE PAÍS", "azul": "CANADA", "amarela": "ANGOLA", "rosa": "BRASIL" },
  { "id": "6L-03", "length": 6, "theme": "OBJETOS DE CASA", "azul": "ABAJUR", "amarela": "CABIDE", "rosa": "TAPETE" },
  { "id": "6L-04", "length": 6, "theme": "CONSTRUÇÃO", "azul": "REBOCO", "amarela": "PLANTA", "rosa": "TIJOLO" },
  { "id": "6L-05", "length": 6, "theme": "ESPORTE", "azul": "TATAME", "amarela": "DRIBLE", "rosa": "QUADRA" },
  { "id": "6L-06", "length": 6, "theme": "JOGO", "azul": "MANUAL", "amarela": "ROLETA", "rosa": "MANETE" },
  { "id": "6L-07", "length": 6, "theme": "POLÍTICA", "azul": "EMENDA", "amarela": "DEBATE", "rosa": "SENADO" },

  { "id": "7L-01", "length": 7, "theme": "ESPORTE", "azul": "ESGRIMA", "amarela": "HIPISMO", "rosa": "RAQUETE" },
  { "id": "7L-02", "length": 7, "theme": "FAZENDA", "azul": "VIVEIRO", "amarela": "CASEIRO", "rosa": "REBANHO" },
  { "id": "7L-03", "length": 7, "theme": "ESCOLA", "azul": "DIPLOMA", "amarela": "DOCENTE", "rosa": "BOLETIM" },
  { "id": "7L-04", "length": 7, "theme": "ESPAÇO", "azul": "ECLIPSE", "amarela": "METEORO", "rosa": "PLANETA" },
  { "id": "7L-05", "length": 7, "theme": "HOSPITAL", "azul": "BISTURI", "amarela": "ATADURA", "rosa": "RECEITA" },
  { "id": "7L-06", "length": 7, "theme": "NOME DE PAÍS", "azul": "NORUEGA", "amarela": "SENEGAL", "rosa": "URUGUAI" },
  { "id": "7L-07", "length": 7, "theme": "RELIGIÃO", "azul": "PROFETA", "amarela": "BUDISMO", "rosa": "HERESIA" },

  { "id": "8L-01", "length": 8, "theme": "MEIO DE TRANSPORTE", "azul": "BONDINHO", "amarela": "PATINETE", "rosa": "CHARRETE" },
  { "id": "8L-02", "length": 8, "theme": "MÚSICA", "azul": "FANFARRA", "amarela": "TAMBORIM", "rosa": "SERENATA" },
  { "id": "8L-03", "length": 8, "theme": "RELIGIÃO", "azul": "VATICANO", "amarela": "LITURGIA", "rosa": "CONVENTO" },
  { "id": "8L-04", "length": 8, "theme": "ARTE", "azul": "MONALISA", "amarela": "ABSTRATA", "rosa": "AQUARELA" },
  { "id": "8L-05", "length": 8, "theme": "FAZENDA", "azul": "CISTERNA", "amarela": "COLHEITA", "rosa": "PORTEIRA" },
  { "id": "8L-06", "length": 8, "theme": "LITERATURA", "azul": "FANTASIA", "amarela": "ESCRITOR", "rosa": "LIVRARIA" },
  { "id": "8L-07", "length": 8, "theme": "ROUPA", "azul": "ALFAIATE", "amarela": "FIGURINO", "rosa": "MANEQUIM" },

  { "id": "9L-01", "length": 9, "theme": "COMBATE", "azul": "BARRICADA", "amarela": "GUERRILHA", "rosa": "CAVALARIA" },
  { "id": "9L-02", "length": 9, "theme": "SENTIMENTO", "azul": "DESESPERO", "amarela": "ANTIPATIA", "rosa": "NOSTALGIA" },
  { "id": "9L-03", "length": 9, "theme": "ÁGUA", "azul": "MANANCIAL", "amarela": "CACHOEIRA", "rosa": "CHUVARADA" },

  { "id": "10L-01", "length": 10, "theme": "INVESTIGAÇÃO", "azul": "TESTEMUNHA", "amarela": "ESPIONAGEM", "rosa": "JULGAMENTO" },
  { "id": "10L-02", "length": 10, "theme": "PROFISSÃO", "azul": "MARCENEIRO", "amarela": "SONOPLASTA", "rosa": "JORNALISTA" },
  { "id": "10L-03", "length": 10, "theme": "TEATRO", "azul": "DRAMATURGO", "amarela": "PERSONAGEM", "rosa": "ESPECTADOR" }
]
;
},
gameEngine: function (module, exports, require) {
const wordsData = require('./data/words.json');
const WORD_LENGTHS = { 3: [6, 8], 4: [5, 8], 5: [5, 9], 6: [5, 10] };
const {
  VALID_LETTERS,
  VOWELS,
  WILD_VOWEL_COUNT,
  PLAYER_COLORS,
  COLOR_BANDS,
  DIFFICULTIES,
  SPECIALISTS,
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

function createRackFromCard(card, { rackId, ownerId, colorId, label, band }) {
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
    theme: card.theme,
    secretWord,
    length,
    slots,
    initialRevealed: false,
    hintRevealed: false,
    vowelCountRevealed: null,
    espiaLetters: [],
    decoded: false
  };
}

/**
 * Creates a fresh game state following Intercepte v2.0 rules.
 * @param {Object} options
 * @param {Array<{id: string, name: string, specialistId?: string}>} options.players
 * @param {'facil'|'medio'|'dificil'} options.difficulty
 * @param {'azul'|'amarela'|'rosa'} options.colorBand
 * @param {'aleatorio'|'manual'} options.specialistMode
 * @param {Array} [options.customWords] Optional word deck override
 * @param {Function} [options.rng] Optional PRNG for deterministic tests
 */
function createGameState({
  players,
  difficulty = 'medio',
  colorBand = 'azul',
  specialistMode = 'aleatorio',
  customWords = null,
  rng = Math.random
}) {
  if (!Array.isArray(players) || players.length < 2 || players.length > 6) {
    throw new Error('O jogo requer de 2 a 6 jogadores.');
  }
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.medio;
  const band = COLOR_BANDS[colorBand] ? colorBand : 'azul';
  const playerCount = players.length;
  const baseHandLimit = getInitialHandLimit(playerCount);
  const activeSlotsCount = getActiveSlotsCount(playerCount);
  const lampSpaces = getLampPositions(playerCount, diff.start);

  // Assign specialists
  const shuffledSpecIds = shuffle(SPECIALISTS.map((s) => s.id), rng);
  const usedSpecIds = new Set();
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
  // em 2 jogadores cada um tem um segundo suporte, com outra cor
  const secondColor = players.length === 2 ? [freeColor(), freeColor()] : [];

  const gamePlayers = players.map((p, idx) => {
    let specId = p.specialistId;
    if (specialistMode === 'manual' && specId && getSpecialistById(specId) && !usedSpecIds.has(specId)) {
      usedSpecIds.add(specId);
    } else {
      specId = shuffledSpecIds.find((id) => !usedSpecIds.has(id)) || shuffledSpecIds[idx % shuffledSpecIds.length];
      usedSpecIds.add(specId);
    }
    const spec = getSpecialistById(specId);
    const handLimit = spec && spec.id === 'estrategista' ? baseHandLimit + 1 : baseHandLimit;
    return {
      id: p.id,
      name: p.name,
      colorId: colorOf[idx],
      specialistId: specId,
      specialistUsed: false,
      hand: [],
      handLimit,
      connected: p.connected !== false
    };
  });

  // Deal secret word cards
  const wordPool = Array.isArray(customWords) && customWords.length >= 4 ? customWords.slice() : wordsData.slice();
  const racks = [];

  if (playerCount === 2) {
    const pickByLength = (len) => {
      const candidates = shuffle(wordPool.filter((c) => c.length === len), rng);
      if (candidates.length === 0) throw new Error(`Sem cartas de ${len} letras disponíveis.`);
      return candidates[0];
    };
    const c5 = pickByLength(5);
    const c8 = pickByLength(8);
    const c6 = pickByLength(6);
    const c7 = pickByLength(7);

    racks.push(
      createRackFromCard(c5, {
        rackId: 'R1',
        ownerId: gamePlayers[0].id,
        colorId: colorOf[0],
        label: `${gamePlayers[0].name} (5L)`,
        band
      }),
      createRackFromCard(c8, {
        rackId: 'R2',
        ownerId: gamePlayers[0].id,
        colorId: secondColor[0],
        label: `${gamePlayers[0].name} (8L)`,
        band
      }),
      createRackFromCard(c6, {
        rackId: 'R3',
        ownerId: gamePlayers[1].id,
        colorId: colorOf[1],
        label: `${gamePlayers[1].name} (6L)`,
        band
      }),
      createRackFromCard(c7, {
        rackId: 'R4',
        ownerId: gamePlayers[1].id,
        colorId: secondColor[1],
        label: `${gamePlayers[1].name} (7L)`,
        band
      })
    );
  } else {
    // tamanhos de palavra permitidos conforme o número de jogadores (2 jogadores: 5+8 e 6+7, acima)
    const [minLen, maxLen] = WORD_LENGTHS[playerCount];
    const usingCustom = Array.isArray(customWords) && customWords.length >= 4;
    const shuffledWords = shuffle(usingCustom ? wordPool : wordPool.filter((c) => c.length >= minLen && c.length <= maxLen), rng);
    if (shuffledWords.length < playerCount) {
      throw new Error('Cartas de palavras secretas insuficientes.');
    }
    gamePlayers.forEach((p, idx) => {
      racks.push(
        createRackFromCard(shuffledWords[idx], {
          rackId: `R${idx + 1}`,
          ownerId: p.id,
          colorId: colorOf[idx],
          label: p.name,
          band
        })
      );
    });
  }

  const deck = buildLetterDeck(rng);
  const state = {
    phase: 'setup_reveal', // 'setup_reveal' | 'playing' | 'won' | 'lost'
    playerCount,
    difficulty: diff.id,
    colorBand: band,
    signal: diff.start,
    signalCeiling: diff.start,
    lampSpaces, // remaining lamp markers on board
    emergencyChannelOpen: diff.start <= 2,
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
    `Missão iniciada (${diff.name} • Faixa ${COLOR_BANDS[band].name}). Cada agente deve revelar 1 letra inicial em seu(s) suporte(s).`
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
      ratings: {}
    };
    const msg =
      next.source === 'linguista'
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
        r.hintRevealed = true;
        for (let pos = 0; pos < r.length; pos++) {
          r.slots[pos] = { type: 'letter', letter: r.secretWord[pos] };
        }
      }
      addLog(state, 'defeat', 'SINAL PERDIDO! A transmissão colapsou e a equipe perdeu a missão.');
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
    addLog(state, 'info', `Carta "${slot.letter}" sem cubos foi para o descarte.`);
    events.push({ type: 'card_discarded', slotIndex, letter: slot.letter, isWildVowel: slot.isWildVowel });
  });
}

function finishActionFlow(state, events) {
  if (state.phase !== 'playing') return;
  discardSpentCards(state, events);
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
  if (rack.ownerId !== playerId) return { ok: false, error: 'Você só pode revelar a letra inicial do seu próprio suporte.' };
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
  addLog(state, 'setup', `${rack.label} revelou a letra inicial "${letter}" na posição ${position + 1}.`);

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

  if (useTecnico) {
    if (active.specialistId !== 'tecnico') {
      return { ok: false, error: 'Você não possui o Especialista Técnico.' };
    }
    if (active.specialistUsed) {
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
    active.specialistUsed = true;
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
  if (useValidador) {
    if (active.specialistId !== 'validador') {
      return { ok: false, error: 'Você não possui o Especialista Validador.' };
    }
    if (active.specialistUsed) {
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
    active.specialistUsed = true;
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

  if (hits.length > 0) {
    const posStr = hits.map((p) => p + 1).join(' e ');
    const missStr = misses.length > 0 ? ` (errou pos. ${misses.map((p) => p + 1).join(', ')})` : '';
    addLog(
      state,
      'success',
      `Sintonizar ACERTO! ${active.name} confirmou "${upperLetter}" na pos. ${posStr} de ${targetRack.label}${missStr}.`,
      { rackId: targetRack.id, letter: upperLetter, hits }
    );
    events.push({ type: 'tune_success', rackId: targetRack.id, letter: upperLetter, hits, misses });
  } else {
    const posStr = misses.map((p) => p + 1).join(' e ');
    addLog(
      state,
      'warning',
      `Sintonizar FALHOU! ${active.name} tentou "${upperLetter}" na pos. ${posStr} de ${targetRack.label} — ${useValidador ? 'protegido pelo Validador, o Sinal não avança.' : 'Sinal avança 1 espaço.'}`,
      { rackId: targetRack.id, letter: upperLetter, misses }
    );
    events.push({ type: 'action_failed', action: 'sintonizar', rackId: targetRack.id, letter: upperLetter, misses, protected: !!useValidador });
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
    const recMsg = recovered > 0 ? ` Sinal recuperado para ${state.signal}!` : ` Sinal já está no teto (${state.signalCeiling}).`;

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
  const spec = getSpecialistById(player.specialistId);
  if (!spec) return { ok: false, error: 'Especialista não encontrado.' };
  if (spec.timing !== 'free') {
    return { ok: false, error: `${spec.name} não é uma ação livre separada.` };
  }
  if (player.specialistUsed) {
    return { ok: false, error: `${spec.name} já foi utilizado.` };
  }

  const events = [];

  if (spec.id === 'oficial') {
    if (state.signal >= state.signalCeiling) {
      return { ok: false, error: `O Sinal já está no teto da dificuldade (${state.signalCeiling}).` };
    }
    player.specialistUsed = true;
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
    player.specialistUsed = true;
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

    player.specialistUsed = true;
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

    player.specialistUsed = true;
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
    state.endTurnAfterPending = false;
    return { ok: true, events };
  }

  if (spec.id === 'linguista') {
    const eligibleIds = getEligibleHintRackIds(state, { excludeOwnerId: playerId });
    if (eligibleIds.length === 0) {
      return { ok: false, error: 'Todos os outros suportes já tiveram sua dica revelada ou decifrada.' };
    }
    player.specialistUsed = true;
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
    playerCount: state.playerCount,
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
        specialistId: p.specialistId,
        specialistUsed: p.specialistUsed,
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
        length: r.length,
        slots: r.slots.map((s) => ({ ...s })),
        initialRevealed: r.initialRevealed,
        hintRevealed: r.hintRevealed,
        vowelCountRevealed: r.vowelCountRevealed,
        espiaLetters: r.espiaLetters.slice(),
        misses: (r.misses || []).slice(),
        decoded: r.decoded,
        secretWord: canSeeWord ? r.secretWord : null,
        theme: canSeeTheme ? r.theme : null
      };
    }),
    log: state.log.slice(-80),
    startedAt: state.startedAt,
    endedAt: state.endedAt
  };
}

module.exports = {
  createGameState,
  revealInitialLetter,
  swapDeadVowel,
  actionVarredura,
  actionSintonizar,
  actionDecodificar,
  setDecodePreview,
  actionPassar,
  activateFreeSpecialist,
  resolvePendingAction,
  getClientState,
  normalizeWord,
  isVowel,
  getColorById,
  getSpecialistById
};

},
roomManager: function (module, exports, require) {
const crypto = require('crypto');
const {
  createGameState,
  revealInitialLetter,
  swapDeadVowel,
  actionVarredura,
  actionSintonizar,
  actionDecodificar,
  setDecodePreview,
  actionPassar,
  activateFreeSpecialist,
  resolvePendingAction,
  getClientState
} = require('./gameEngine');
const { DIFFICULTIES, COLOR_BANDS, SPECIALISTS, PLAYER_COLORS } = require('./data/constants');

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.socketToRoom = new Map(); // socketId -> { code, playerId }
  }

  generateCode() {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      for (let i = 0; i < 4; i++) {
        code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 5);
  }

  generateToken() {
    return crypto.randomBytes(16).toString('hex');
  }

  sanitizeName(name, fallback = 'Agente') {
    const trimmed = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    return trimmed || fallback;
  }

  cleanupStaleRooms() {
    const now = Date.now();
    for (const [code, room] of this.rooms.entries()) {
      if (now - room.lastActivity > ROOM_TTL_MS) {
        this.rooms.delete(code);
      }
    }
  }

  createOnlineRoom(socketId, { playerName, difficulty = 'medio', colorBand = 'azul', specialistMode = 'aleatorio' }) {
    this.cleanupStaleRooms();
    const code = this.generateCode();
    const playerId = 'P1';
    const sessionToken = this.generateToken();
    const host = {
      id: playerId,
      name: this.sanitizeName(playerName, 'Agente 1'),
      sessionToken,
      socketId,
      connected: true,
      colorId: PLAYER_COLORS[0].id,
      specialistId: null
    };

    const room = {
      code,
      mode: 'online',
      hostId: playerId,
      ownerSocketId: socketId,
      settings: {
        difficulty: DIFFICULTIES[difficulty] ? difficulty : 'medio',
        colorBand: COLOR_BANDS[colorBand] ? colorBand : 'azul',
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio'
      },
      lobbyPlayers: [host],
      game: null,
      chat: [],
      chatSeq: 0,
      lastActivity: Date.now()
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId });
    return { ok: true, room, playerId, sessionToken };
  }

  createLocalRoom(socketId, { playerNames, difficulty = 'medio', colorBand = 'azul', specialistMode = 'aleatorio', specialistIds = [], colorIds = [] }) {
    this.cleanupStaleRooms();
    const names = Array.isArray(playerNames) ? playerNames : [];
    const count = Math.min(6, Math.max(2, names.length || 3));
    const code = this.generateCode();
    const sessionToken = this.generateToken();

    const lobbyPlayers = [];
    for (let i = 0; i < count; i++) {
      lobbyPlayers.push({
        id: `P${i + 1}`,
        name: this.sanitizeName(names[i], `Agente ${i + 1}`),
        sessionToken,
        socketId,
        connected: true,
        colorId: colorIds[i],
        specialistId: specialistIds[i] && SPECIALISTS.some((s) => s.id === specialistIds[i]) ? specialistIds[i] : null
      });
    }

    const room = {
      code,
      mode: 'local',
      hostId: 'P1',
      ownerSocketId: socketId,
      settings: {
        difficulty: DIFFICULTIES[difficulty] ? difficulty : 'medio',
        colorBand: COLOR_BANDS[colorBand] ? colorBand : 'azul',
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio'
      },
      lobbyPlayers,
      game: null,
      chat: [],
      chatSeq: 0,
      lastActivity: Date.now()
    };

    room.game = createGameState({
      players: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        colorId: p.colorId,
        specialistId: p.specialistId,
        connected: true
      })),
      difficulty: room.settings.difficulty,
      colorBand: room.settings.colorBand,
      specialistMode: room.settings.specialistMode
    });

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId: 'P1' });
    return { ok: true, room, playerId: 'P1', sessionToken };
  }

  joinOnlineRoom(socketId, { code, playerName, sessionToken }) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room) return { ok: false, error: `Sala "${cleanCode}" não encontrada.` };
    if (room.mode !== 'online') return { ok: false, error: 'Esta sala está em modo local.' };

    room.lastActivity = Date.now();

    // Check reconnection via sessionToken
    if (sessionToken) {
      const existing = room.lobbyPlayers.find((p) => p.sessionToken === sessionToken);
      if (existing) {
        existing.socketId = socketId;
        existing.connected = true;
        if (room.game) {
          const gp = room.game.players.find((p) => p.id === existing.id);
          if (gp) gp.connected = true;
        }
        this.socketToRoom.set(socketId, { code: room.code, playerId: existing.id });
        return { ok: true, room, playerId: existing.id, sessionToken: existing.sessionToken, reconnected: true };
      }
    }

    if (room.game) {
      return { ok: false, error: 'A partida nesta sala já começou.' };
    }
    if (room.lobbyPlayers.length >= 6) {
      return { ok: false, error: 'Esta sala já atingiu o limite de 6 agentes.' };
    }

    // Generate unique player ID
    const usedIds = new Set(room.lobbyPlayers.map((p) => p.id));
    let num = 1;
    while (usedIds.has(`P${num}`)) num++;
    const playerId = `P${num}`;
    const newToken = this.generateToken();

    const player = {
      id: playerId,
      name: this.sanitizeName(playerName, `Agente ${num}`),
      sessionToken: newToken,
      socketId,
      connected: true,
      colorId: PLAYER_COLORS.find((c) => !room.lobbyPlayers.some((p) => p.colorId === c.id)).id,
      specialistId: null
    };

    room.lobbyPlayers.push(player);
    this.socketToRoom.set(socketId, { code: room.code, playerId });
    return { ok: true, room, playerId, sessionToken: newToken, reconnected: false };
  }

  reconnectLocalRoom(socketId, { code, sessionToken }) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room || room.mode !== 'local') return { ok: false, error: 'Sala local não encontrada.' };
    if (!sessionToken || room.lobbyPlayers[0]?.sessionToken !== sessionToken) {
      return { ok: false, error: 'Sessão inválida.' };
    }
    room.ownerSocketId = socketId;
    room.lastActivity = Date.now();
    for (const p of room.lobbyPlayers) {
      p.socketId = socketId;
      p.connected = true;
    }
    this.socketToRoom.set(socketId, { code: room.code, playerId: 'P1' });
    return { ok: true, room, playerId: 'P1', sessionToken };
  }

  leaveRoom(socketId) {
    const info = this.socketToRoom.get(socketId);
    if (!info) return null;
    this.socketToRoom.delete(socketId);
    const room = this.rooms.get(info.code);
    if (!room) return null;
    room.lastActivity = Date.now();

    if (room.mode === 'online' && !room.game) {
      room.lobbyPlayers = room.lobbyPlayers.filter((p) => p.id !== info.playerId);
      if (room.lobbyPlayers.length === 0) {
        this.rooms.delete(room.code);
        return { roomDeleted: true, code: info.code };
      }
      if (room.hostId === info.playerId) {
        room.hostId = room.lobbyPlayers[0].id;
      }
    } else if (room.mode === 'online') {
      const lp = room.lobbyPlayers.find((p) => p.id === info.playerId);
      if (lp) lp.connected = false;
      const gp = room.game.players.find((p) => p.id === info.playerId);
      if (gp) gp.connected = false;
    }
    return { room, code: info.code };
  }

  handleDisconnect(socketId) {
    const info = this.socketToRoom.get(socketId);
    if (!info) return null;
    this.socketToRoom.delete(socketId);
    const room = this.rooms.get(info.code);
    if (!room) return null;
    room.lastActivity = Date.now();

    if (room.mode === 'online') {
      const lp = room.lobbyPlayers.find((p) => p.id === info.playerId);
      if (lp && lp.socketId === socketId) {
        lp.connected = false;
      }
      if (room.game) {
        const gp = room.game.players.find((p) => p.id === info.playerId);
        if (gp) gp.connected = false;
      }
    }
    return room;
  }

  updateSettings(socketId, payload = {}) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.game) return { ok: false, error: 'Não é possível alterar configurações com a partida em andamento.' };
    if (room.hostId !== playerId) return { ok: false, error: 'Apenas o anfitrião pode alterar as configurações.' };

    if (payload.difficulty && DIFFICULTIES[payload.difficulty]) {
      room.settings.difficulty = payload.difficulty;
    }
    if (payload.colorBand && COLOR_BANDS[payload.colorBand]) {
      room.settings.colorBand = payload.colorBand;
    }
    if (payload.specialistMode === 'aleatorio' || payload.specialistMode === 'manual') {
      room.settings.specialistMode = payload.specialistMode;
    }
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  selectLobbyColor(socketId, colorId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.game) return { ok: false, error: 'A partida já começou.' };
    const me = room.lobbyPlayers.find((p) => p.id === playerId);
    if (!me || !PLAYER_COLORS.some((c) => c.id === colorId)) return { ok: false, error: 'Cor inválida.' };
    if (room.lobbyPlayers.some((p) => p.id !== playerId && p.colorId === colorId)) {
      return { ok: false, error: 'Outro agente já escolheu esta cor.' };
    }
    me.colorId = colorId;
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  selectLobbySpecialist(socketId, specialistId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.game) return { ok: false, error: 'A partida já começou.' };
    const me = room.lobbyPlayers.find((p) => p.id === playerId);
    if (!me) return { ok: false, error: 'Jogador não encontrado.' };

    if (specialistId === null || specialistId === '') {
      me.specialistId = null;
      return { ok: true, room };
    }
    if (!SPECIALISTS.some((s) => s.id === specialistId)) {
      return { ok: false, error: 'Especialista inválido.' };
    }
    if (room.lobbyPlayers.some((p) => p.id !== playerId && p.specialistId === specialistId)) {
      return { ok: false, error: 'Outro agente já escolheu este especialista.' };
    }
    me.specialistId = specialistId;
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  startGame(socketId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.mode === 'online' && room.hostId !== playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode iniciar a partida.' };
    }
    if (room.lobbyPlayers.length < 2) {
      return { ok: false, error: 'Aguarde ao menos 2 agentes para iniciar.' };
    }

    room.game = createGameState({
      players: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        colorId: p.colorId,
        specialistId: p.specialistId,
        connected: p.connected
      })),
      difficulty: room.settings.difficulty,
      colorBand: room.settings.colorBand,
      specialistMode: room.settings.specialistMode
    });
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  restartGame(socketId, nextSettings = null) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.mode === 'online' && room.hostId !== playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode iniciar uma revanche.' };
    }
    if (nextSettings) {
      if (nextSettings.difficulty && DIFFICULTIES[nextSettings.difficulty]) {
        room.settings.difficulty = nextSettings.difficulty;
      }
      if (nextSettings.colorBand && COLOR_BANDS[nextSettings.colorBand]) {
        room.settings.colorBand = nextSettings.colorBand;
      }
      if (nextSettings.specialistMode === 'aleatorio' || nextSettings.specialistMode === 'manual') {
        room.settings.specialistMode = nextSettings.specialistMode;
      }
    }
    room.game = createGameState({
      players: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        colorId: p.colorId,
        specialistId: p.specialistId,
        connected: p.connected
      })),
      difficulty: room.settings.difficulty,
      colorBand: room.settings.colorBand,
      specialistMode: room.settings.specialistMode
    });
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  returnToLobby(socketId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.mode === 'online' && room.hostId !== playerId) {
      return { ok: false, error: 'Apenas o anfitrião pode voltar ao lobby.' };
    }
    room.game = null;
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  getSocketContext(socketId) {
    const info = this.socketToRoom.get(socketId);
    if (!info) return null;
    const room = this.rooms.get(info.code);
    if (!room) return null;
    return { room, playerId: info.playerId };
  }

  resolveActorId(room, socketPlayerId, asPlayerId) {
    if (room.mode === 'local' && asPlayerId && room.lobbyPlayers.some((p) => p.id === asPlayerId)) {
      return asPlayerId;
    }
    return socketPlayerId;
  }

  executeGameAction(socketId, actionType, payload = {}) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (!room.game) return { ok: false, error: 'A partida ainda não começou.' };

    const actorId = this.resolveActorId(room, playerId, payload.asPlayerId);
    room.lastActivity = Date.now();

    let result;
    switch (actionType) {
      case 'reveal_initial':
        result = revealInitialLetter(room.game, actorId, payload.rackId, payload.position);
        break;
      case 'swap_dead_vowel':
        result = swapDeadVowel(room.game, actorId, payload.cardId);
        break;
      case 'varredura':
        result = actionVarredura(room.game, actorId, payload);
        break;
      case 'sintonizar':
        result = actionSintonizar(room.game, actorId, payload);
        break;
      case 'decodificar':
        result = actionDecodificar(room.game, actorId, payload);
        break;
      case 'decode_preview':
        result = setDecodePreview(room.game, actorId, payload);
        break;
      case 'passar':
        result = actionPassar(room.game, actorId);
        break;
      case 'specialist':
        result = activateFreeSpecialist(room.game, actorId, payload);
        break;
      case 'resolve_pending':
        result = resolvePendingAction(room.game, actorId, payload);
        break;
      default:
        return { ok: false, error: 'Ação desconhecida.' };
    }

    if (!result.ok) return result;
    return { ok: true, room, events: result.events || [] };
  }

  addChatMessage(socketId, { text, asPlayerId }) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    const cleanText = String(text || '').trim().slice(0, 280);
    if (!cleanText) return { ok: false, error: 'Mensagem vazia.' };

    const actorId = this.resolveActorId(room, playerId, asPlayerId);
    const player = room.lobbyPlayers.find((p) => p.id === actorId);
    const msg = {
      id: ++room.chatSeq,
      ts: Date.now(),
      playerId: actorId,
      playerName: player ? player.name : 'Agente',
      text: cleanText,
      emergencyOpen: room.game ? room.game.emergencyChannelOpen : true
    };
    room.chat.push(msg);
    if (room.chat.length > 100) room.chat.shift();
    room.lastActivity = Date.now();
    return { ok: true, room, message: msg };
  }

  getSnapshotForPlayer(room, playerId) {
    return {
      code: room.code,
      mode: room.mode,
      hostId: room.hostId,
      youId: playerId,
      settings: { ...room.settings },
      lobbyPlayers: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        connected: p.connected,
        colorId: p.colorId,
        specialistId: p.specialistId
      })),
      game: room.game ? getClientState(room.game, playerId) : null,
      chat: room.chat.slice(-60)
    };
  }
}

module.exports = RoomManager;

},
handlers: function (module, exports, require) {
// Eventos do jogo, usados pelo servidor Node (Socket.IO) e pelo navegador do anfitrião (GitHub Pages).
// `send(socketId, evento, dados)` entrega uma mensagem a um jogador conectado.
function createHandlers(roomManager, send) {
  function emitRoomState(room, events = []) {
    if (!room) return;
    if (room.mode === 'local') {
      // Uma visão filtrada por jogador, para o cliente local alternar entre elas
      const views = {};
      for (const p of room.lobbyPlayers) {
        views[p.id] = roomManager.getSnapshotForPlayer(room, p.id);
      }
      send(room.ownerSocketId, 'room:state', { ...views.P1, localViews: views, events });
      return;
    }
    for (const p of room.lobbyPlayers) {
      if (!p.connected || !p.socketId) continue;
      send(p.socketId, 'room:state', { ...roomManager.getSnapshotForPlayer(room, p.id), events });
    }
  }

  function session(res, mode) {
    return { ok: true, code: res.room.code, playerId: res.playerId, sessionToken: res.sessionToken, mode };
  }

  const actions = {
    'action:reveal_initial': 'reveal_initial',
    'action:swap_dead_vowel': 'swap_dead_vowel',
    'action:varredura': 'varredura',
    'action:sintonizar': 'sintonizar',
    'action:decodificar': 'decodificar',
    'action:decode_preview': 'decode_preview',
    'action:specialist': 'specialist',
    'action:passar': 'passar',
    'action:resolve_pending': 'resolve_pending'
  };

  const enter = {
    'room:create_online': (id, p) => [roomManager.createOnlineRoom(id, p), 'online'],
    'room:create_local': (id, p) => [roomManager.createLocalRoom(id, p), 'local'],
    'room:join': (id, p) => [roomManager.joinOnlineRoom(id, p), 'online'],
    'room:reconnect_local': (id, p) => [roomManager.reconnectLocalRoom(id, p), 'local']
  };

  const change = {
    'lobby:settings': (id, p) => roomManager.updateSettings(id, p),
    'lobby:color': (id, p) => roomManager.selectLobbyColor(id, p.colorId),
    'lobby:specialist': (id, p) => roomManager.selectLobbySpecialist(id, p.specialistId ?? null),
    'game:start': (id) => roomManager.startGame(id),
    'game:restart': (id, p) => roomManager.restartGame(id, p),
    'game:return_lobby': (id) => roomManager.returnToLobby(id),
    'chat:send': (id, p) => roomManager.addChatMessage(id, p)
  };

  function handle(socketId, event, payload, cb) {
    const data = payload || {};
    const ack = (res) => {
      if (typeof cb === 'function') cb(res);
    };

    if (event === 'disconnect') {
      emitRoomState(roomManager.handleDisconnect(socketId));
      return;
    }
    if (event === 'room:leave') {
      const res = roomManager.leaveRoom(socketId);
      if (res && res.room) emitRoomState(res.room);
      ack({ ok: true });
      return;
    }
    if (enter[event]) {
      const [res, mode] = enter[event](socketId, data);
      if (!res.ok) return ack(res);
      ack({ ...session(res, mode), reconnected: !!res.reconnected });
      emitRoomState(res.room);
      return;
    }
    if (actions[event]) {
      const res = roomManager.executeGameAction(socketId, actions[event], data);
      if (!res.ok) return ack(res);
      emitRoomState(res.room, res.events);
      ack({ ok: true, events: res.events });
      return;
    }
    if (change[event]) {
      const res = change[event](socketId, data);
      if (!res.ok) return ack(res);
      let events = [];
      if (event === 'game:start' || event === 'game:restart') events = [{ type: 'setup_started' }];
      if (event === 'chat:send') events = [{ type: 'chat', message: res.message }];
      emitRoomState(res.room, events);
      ack({ ok: true });
    }
  }

  const names = [...Object.keys(enter), ...Object.keys(change), ...Object.keys(actions), 'room:leave'];
  return { handle, names };
}

module.exports = createHandlers;

}
  };
  const cache = {};
  const randomBytes = (n) => {
    const bytes = crypto.getRandomValues(new Uint8Array(n));
    return { toString: () => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') };
  };
  function load(id) {
    if (id === 'crypto') return { randomBytes };
    const name = id.split('/').pop().replace(/\.json$|\.js$/, '');
    if (!cache[name]) {
      cache[name] = { exports: {} };
      sources[name](cache[name], cache[name].exports, load);
    }
    return cache[name].exports;
  }
  window.requireGame = load;
  window.INTERCEPTE_META = {"specialists":[{"id":"estrategista","name":"Estrategista","permanent":true,"timing":"passive","image":"assets/specialists/estrategista.png","description":"Seu limite de cartas na mão aumenta em +1. Ao repor a mão no final do seu turno, compre até atingir seu novo limite."},{"id":"tecnico","name":"Técnico","permanent":false,"timing":"turn_varredura","image":"assets/specialists/tecnico.png","description":"Ao realizar uma ação de Varredura, jogue duas cartas no tabuleiro em vez de uma. Se nenhuma das duas receber cubos, o sinal não avança."},{"id":"validador","name":"Validador","permanent":false,"timing":"turn_sintonizar","image":"assets/specialists/validador.png","description":"Ao realizar uma ação de Sintonizar, indique duas posições para a mesma letra. Mesmo que erre ambas, o sinal não avança."},{"id":"detectora","name":"Detectora","permanent":false,"timing":"free","image":"assets/specialists/detectora.png","description":"Escolha outro jogador, descubra quantas vogais há na palavra dele e ele marca com a mini carta VOGAL uma posição vazia que seja vogal."},{"id":"decifradora","name":"Decifradora de Padrões","permanent":false,"timing":"free","image":"assets/specialists/decifradora.png","description":"Escolha 1 posição numerada. Todos os outros jogadores com essa posição vazia encaixam nela a mini carta VOGAL ou CONSOANTE correspondente."},{"id":"espia","name":"Espiã","permanent":false,"timing":"free","image":"assets/specialists/espia.png","description":"Escolha outro jogador e ele deve revelar (falando) uma letra ainda não revelada da própria palavra."},{"id":"linguista","name":"Linguista","permanent":false,"timing":"free","image":"assets/specialists/linguista.png","description":"Escolha outro jogador e revele a dica (tema) da palavra dele. Aplica-se avaliação subjetiva; o Linguista bate o martelo em caso de impasse."},{"id":"oficial","name":"Oficial de Segurança","permanent":false,"timing":"free","image":"assets/specialists/oficial.png","description":"Recue 1 espaço na Trilha de Sinal (respeitando o teto da dificuldade escolhida)."}],"playerColors":[{"id":"azul","name":"Azul","hex":"#2563eb","light":"#60a5fa","dark":"#1e3a8a","text":"#ffffff"},{"id":"amarelo","name":"Amarelo","hex":"#eab308","light":"#fde047","dark":"#854d0e","text":"#111827"},{"id":"vermelho","name":"Vermelho","hex":"#dc2626","light":"#f87171","dark":"#7f1d1d","text":"#ffffff"},{"id":"verde","name":"Verde","hex":"#16a34a","light":"#4ade80","dark":"#14532d","text":"#ffffff"},{"id":"roxo","name":"Roxo","hex":"#9333ea","light":"#c084fc","dark":"#581c87","text":"#ffffff"},{"id":"laranja","name":"Laranja","hex":"#ea580c","light":"#fb923c","dark":"#7c2d12","text":"#ffffff"}],"colorBands":{"azul":{"id":"azul","name":"Azul","hex":"#2563eb","bg":"#dbeafe","border":"#1d4ed8","text":"#1e3a8a"},"amarela":{"id":"amarela","name":"Amarela","hex":"#eab308","bg":"#fef9c3","border":"#ca8a04","text":"#713f12"},"rosa":{"id":"rosa","name":"Rosa","hex":"#ec4899","bg":"#fce7f3","border":"#db2777","text":"#831843"}},"difficulties":{"facil":{"id":"facil","name":"Fácil","start":8},"medio":{"id":"medio","name":"Médio","start":6},"dificil":{"id":"dificil","name":"Difícil","start":4}},"vowels":["A","E","I","O","U"]};
})();
