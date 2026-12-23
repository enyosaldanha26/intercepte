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
    addLog(state, 'info', `Carta "${slot.letter}" sem cubos foi para o descarte.`, { letter: slot.letter, spent: true });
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
    lastAction: state.lastAction || null,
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

// Guarda a última ação feita, para o topo da tela declarar à mesa
function declared(fn, label) {
  return (state, playerId, ...args) => {
    const res = fn(state, playerId, ...args);
    if (res.ok) {
      const text = typeof label === 'function' ? label(getPlayer(state, playerId)) : label;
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
  activateFreeSpecialist: declared(activateFreeSpecialist, (p) => `usou o Especialista ${getSpecialistById(p.specialistId).name}`),
  resolvePendingAction,
  getClientState,
  normalizeWord,
  isVowel,
  getColorById,
  getSpecialistById
};

},
lexicon: function (module, exports, require) {
// Vocabulário dos BOTs: o que "uma pessoa comum" lembraria para cada tema.
// É bem maior que o baralho de propósito, para o BOT não adivinhar só pelo tamanho ou pela dica.
module.exports = {
  'PRAIA': 'AREIA CONCHA BARRACA BOMBORDO MERGULHO CANGA BIQUINI SORVETE QUIOSQUE PRANCHA PICOLE MARESIA VERANISTA COQUEIRO BRONZEADO GAIVOTA SANDALIA CADEIRA PROTETOR ENSEADA FALESIA CARANGUEJO',
  'BEBIDA': 'SUCOS CERVEJA VINHO CACHACA VODCA CONHAQUE BATIDA VITAMINA LIMONADA LARANJADA REFRESCO ESPUMANTE CHAMPANHE CAIPIRINHA LEITE COQUETEL AGUARDENTE CHOPE QUENTAO GARAPA TEQUILA',
  'NOME DE ANIMAL': 'TIGRE ZEBRA CAMELO MACACO JACARE GIRAFA ELEFANTE CAVALO COELHO OVELHA RAPOSA BALEIA GOLFINHO TARTARUGA PANTERA LAGARTO PINGUIM CORUJA GAVIAO JAVALI TAMANDUA CAPIVARA CROCODILO LEOPARDO',
  'ROUPA': 'CAMISA CALCA BLUSA VESTIDO BERMUDA CASACO JAQUETA COLETE PIJAMA SAIAS SUNGA CUECA UNIFORME GRAVATA SAPATO COSTURA BOTAO TECIDO ALGODAO MODELO VITRINE CAMISETA MACACAO AGASALHO',
  'CULINÁRIA': 'BOLOS MASSA TEMPERO MOLHO RECEITA PANELA FORNO ASSADO FRITURA COZIDO RECHEIO CANJA SOPAS PIRAO FAROFA TORTA COCADA CANELA ALECRIM OREGANO COMINHO CHEFE GOURMET BRIGADEIRO FEIJOADA MOQUECA',
  'MÚSICA': 'SAMBA FORRO PIANO FLAUTA VIOLAO VIOLINO BATERIA GUITARRA MELODIA HARMONIA CANTOR PARTITURA SANFONA PANDEIRO TROMPETE CLARINETE ORQUESTRA MAESTRO REFRAO BALADA CANTIGA SINFONIA ACORDE COMPASSO',
  'NATUREZA': 'FLORA FAUNA CAMPO BOSQUE FLORESTA MONTANHA COLINA PENHASCO CAVERNA ORVALHO SERENO ARVORE FOLHAGEM SEMENTE MUSGO RIACHO PLANICIE DESERTO PANTANO RELVA NEBLINA VENTANIA CERRADO',
  'LITERATURA': 'LIVRO CONTO VERSO RIMAS PROSA POEMA ROMANCE CRONICA FABULA NOVELA AUTOR POETA LEITOR LEITURA CAPITULO EDITORA NARRADOR BIOGRAFIA ESTROFE METAFORA BIBLIOTECA PROLOGO PARAGRAFO EPOPEIA',
  'NOME DE PAÍS': 'CHILE CHINA JAPAO INDIA ITALIA FRANCA MEXICO CUBA EGITO GRECIA SUECIA RUSSIA ALEMANHA ESPANHA PORTUGAL ARGENTINA COLOMBIA PARAGUAI BOLIVIA MARROCOS NIGERIA QUENIA CANADA HOLANDA BELGICA POLONIA TURQUIA',
  'OBJETOS DE CASA': 'SOFAS MESAS CADEIRA ARMARIO ESTANTE CORTINA ESPELHO LUSTRE PANELA TALHER VASSOURA ALMOFADA TRAVESSEIRO GAVETA COBERTOR TOALHA RELOGIO QUADRO BANQUETA GUARDANAPO FOGAO GELADEIRA CHALEIRA CESTO',
  'CONSTRUÇÃO': 'OBRAS MUROS PAREDE TELHA TELHADO CIMENTO AREIA PEDRA BRITA VIGAS PILAR ALICERCE ANDAIME PEDREIRO ARGAMASSA AZULEJO LADRILHO MADEIRA JANELA PORTAO ESCADA LAJES MARTELO REFORMA PROJETO',
  'ESPORTE': 'JUDOS KARATE FUTEBOL VOLEI TENIS NATACAO CORRIDA CICLISMO BOXEADOR ATLETA JOGADOR TORCIDA ARBITRO MEDALHA TROFEU ESTADIO PISCINA GINASTICA HANDEBOL BASQUETE ATLETISMO SURFISTA REMADOR PETECA',
  'JOGO': 'DADOS CARTA BARALHO XADREZ DAMAS DOMINO BINGO PEOES TABULEIRO PARTIDA JOGADA RODADA APOSTA FICHAS CONTROLE BOTAO REGRAS PLACAR PONTOS CASSINO SINUCA BOLICHE GAMAO PIMBOLIM CHARADA',
  'POLÍTICA': 'VOTOS URNAS PARTIDO GOVERNO ELEICAO CAMARA DEPUTADO SENADOR PREFEITO VEREADOR MINISTRO COMICIO CAMPANHA DECRETO REFORMA PLEITO MANDATO PLENARIO OPOSICAO DISCURSO PROJETO CANDIDATO ASSEMBLEIA',
  'FAZENDA': 'CURRAL CELEIRO ESTABULO PASTO GADOS CAVALO PORCO GALINHA TRATOR ARADO PLANTIO LAVOURA SAFRA ESTERCO CERCA POCOS HORTA POMAR PEAO VAQUEIRO BOIADA ORDENHA CHIQUEIRO GRANJA MOINHO',
  'ESCOLA': 'AULAS PROVA LAPIS CADERNO LIVRO MOCHILA ALUNO PROFESSOR LOUSA QUADRO RECREIO MATRICULA DIRETOR MERENDA UNIFORME BORRACHA CANETA APOSTILA FORMATURA COLEGIO CARTEIRA TAREFA CHAMADA',
  'ESPAÇO': 'ASTRO COMETA ESTRELA GALAXIA FOGUETE SATELITE ORBITA LUNAR MARTE VENUS SATURNO JUPITER NETUNO URANO NEBULOSA COSMOS UNIVERSO ASTEROIDE ASTRONAUTA SONDA CRATERA GRAVIDADE',
  'HOSPITAL': 'MEDICO ENFERMEIRA PACIENTE REMEDIO INJECAO SERINGA CURATIVO CIRURGIA CONSULTA EXAMES LEITO MACAS GESSO VACINA PLANTAO EMERGENCIA AMBULANCIA TERMOMETRO ANESTESIA DIAGNOSTICO GAZES SUTURA',
  'RELIGIÃO': 'IGREJA TEMPLO PADRE PASTOR BISPO MONGE FREIRA BIBLIA ORACAO MISSA CULTO SANTO MILAGRE PECADO BATISMO ALTAR CAPELA MOSTEIRO ROMARIA PROCISSAO DEVOTO SACERDOTE PARAISO JEJUM',
  'MEIO DE TRANSPORTE': 'CARRO BARCO NAVIO AVIAO TRENS METRO ONIBUS CAMINHAO BICICLETA MOTOCICLETA CARROCA CANOA JANGADA BALSA LANCHA FOGUETE TELEFERICO HELICOPTERO DIRIGIVEL SKATE TRICICLO LOCOMOTIVA',
  'ARTE': 'TELAS PINCEL TINTA QUADRO PINTOR ESCULTOR ESCULTURA GALERIA MUSEU DESENHO GRAVURA MOSAICO RETRATO PAISAGEM MOLDURA CAVALETE ESBOCO MURAL VITRAL OBRAS CERAMICA COLAGEM ARTISTA',
  'COMBATE': 'GUERRA LUTAS BATALHA EXERCITO SOLDADO ESPADA ESCUDO CANHAO TRINCHEIRA EMBOSCADA TANQUE FUZIL GRANADA ARMADURA GENERAL CAPITAO SARGENTO INFANTARIA ARTILHARIA DUELO CONFRONTO TROPA ASSALTO',
  'SENTIMENTO': 'AMORES ODIOS MEDOS RAIVA ALEGRIA TRISTEZA SAUDADE CIUME INVEJA ORGULHO VERGONHA ANSIEDADE CARINHO PAIXAO TERNURA ESPERANCA ANGUSTIA EUFORIA MAGOA REMORSO EMPATIA SIMPATIA GRATIDAO',
  'ÁGUA': 'CHUVA LAGOA RIACHO CORREGO NASCENTE CASCATA OCEANO MARES POCOS FONTE REPRESA ACUDE GAROA TEMPESTADE ENCHENTE VERTENTE CORRENTEZA AQUEDUTO GELEIRA ORVALHO LAGOS DILUVIO',
  'INVESTIGAÇÃO': 'PISTA CRIME PROVA SUSPEITO DETETIVE DELEGADO INQUERITO DIGITAL ALIBI CONFISSAO DENUNCIA PERITO PERICIA FLAGRANTE VITIMA CULPADO SENTENCA TRIBUNAL ESCUTA SIGILO AGENTE DOSSIE',
  'PROFISSÃO': 'MEDICO PADEIRO PINTOR BOMBEIRO POLICIAL ADVOGADO ENGENHEIRO PEDREIRO MECANICO DENTISTA ARQUITETO COZINHEIRO MOTORISTA PROFESSOR VENDEDOR CARTEIRO FOTOGRAFO ELETRICISTA ENCANADOR ACOUGUEIRO ALFAIATE BARBEIRO',
  'TEATRO': 'PALCO CENAS ATRIZ ATORES PECAS ENSAIO ROTEIRO CENARIO PLATEIA CORTINA COXIA DIRETOR FIGURINO COMEDIA TRAGEDIA MONOLOGO DIALOGO ESTREIA APLAUSO MASCARA CAMARIM BILHETE ELENCO'
};

},
bot: function (module, exports, require) {
// BOTs do Intercepte.
// Regra de justiça: toda decisão usa só `getClientState(state, botId)`, ou seja, exatamente o que
// uma pessoa sentada naquele lugar veria. O BOT não conhece palavra, dica oculta, mão nem baralho alheios.
const engine = require('./gameEngine');
const wordsData = require('./data/words.json');
const lexicon = require('./data/lexicon');

const VOWELS = ['A', 'E', 'I', 'O', 'U'];

// decodeAt: certeza mínima para arriscar · minShown: fração de letras já abertas · tuneAt: certeza para Sintonizar
// slip: chance de escolher a 2ª melhor jogada (erro "humano") · recall: fração do vocabulário que o BOT lembra
// attention: fração das pistas de cubos que o BOT realmente cruza de cabeça, como uma pessoa
const LEVELS = {
  iniciante: { decodeAt: 0.9, minShown: 0.75, tuneAt: 0.4, slip: 0.4, recall: 0.55, attention: 0.35 },
  normal: { decodeAt: 0.8, minShown: 0.7, tuneAt: 0.4, slip: 0.3, recall: 0.65, attention: 0.45 },
  experiente: { decodeAt: 0.7, minShown: 0.55, tuneAt: 0.4, slip: 0.12, recall: 0.85, attention: 0.7 }
};

const clean = (w) => String(w).normalize('NFD').replace(/[^a-zA-Z]/g, '').toUpperCase();

// palavra -> temas (baralho e vocabulário juntos, sem distinção)
const VOCABULARY = new Map();
function learn(word, theme) {
  const w = clean(word);
  if (w.length < 5 || w.length > 10) return;
  if (!VOCABULARY.has(w)) VOCABULARY.set(w, new Set());
  VOCABULARY.get(w).add(theme);
}
for (const card of wordsData) for (const band of ['azul', 'amarela', 'rosa']) learn(card[band], card.theme);
for (const [theme, list] of Object.entries(lexicon)) for (const w of list.split(' ')) learn(w, theme);

// O que cada BOT "não lembrou" nesta partida (fixo durante o jogo)
function remembers(seed, word, recall) {
  let h = 2166136261;
  for (const ch of seed + word) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000 < recall;
}

// Tudo o que a mesa já sabe sobre um suporte -> palavras que ainda cabem
function candidatesFor(view, rack, seed, level) {
  const board = view.scanSlots.filter(Boolean);
  // pistas que este BOT está levando em conta (a falta de cubo passa despercebida com mais facilidade)
  const noticed = board.filter((s) => remembers(seed + rack.id, s.letter, s.cubes[rack.id] ? level.attention : level.attention * 0.6));
  const absent = view.log
    .filter((e) => e.meta && e.meta.letter && (e.meta.cubesOnCard === 0 || e.meta.spent))
    .map((e) => e.meta.letter)
    .filter((l) => !board.some((s) => s.letter === l));
  const wrong = view.log.filter((e) => e.meta && e.meta.guess && e.meta.rackId === rack.id).map((e) => e.meta.guess);

  const fits = (word) => {
    if (word.length !== rack.length || wrong.includes(word)) return false;
    const hidden = [];
    for (let i = 0; i < rack.length; i++) {
      const slot = rack.slots[i];
      if (slot.type === 'letter') {
        if (word[i] !== slot.letter) return false;
        continue;
      }
      if (slot.type === 'marker' && VOWELS.includes(word[i]) !== (slot.marker === 'VOGAL')) return false;
      if (rack.misses.some((m) => m.pos === i && m.letter === word[i])) return false;
      hidden.push(word[i]);
    }
    for (const s of noticed) {
      if (hidden.filter((c) => c === s.letter).length !== (s.cubes[rack.id] || 0)) return false;
    }
    if (hidden.some((c) => absent.includes(c))) return false;
    if (rack.espiaLetters.some((l) => !word.includes(l))) return false;
    if (rack.vowelCountRevealed !== null && [...word].filter((c) => VOWELS.includes(c)).length !== rack.vowelCountRevealed) return false;
    return true;
  };

  const theme = rack.hintRevealed ? rack.theme : null;
  const all = [];
  for (const [word, themes] of VOCABULARY) {
    if (theme && !themes.has(theme)) continue;
    if (fits(word)) all.push(word);
  }
  const recalled = all.filter((w) => remembers(seed + rack.id, w, level.recall));
  // esqueceu todas: ainda enxerga o padrão, mas não consegue fechar a palavra
  return { words: recalled, sure: recalled.length > 0 };
}

const share = (words, test) => (words.length ? words.filter(test).length / words.length : 0);

function analyse(view, botId, seed, level) {
  return view.racks
    .filter((r) => r.ownerId !== botId && !r.decoded)
    .map((rack) => {
      const { words } = candidatesFor(view, rack, seed, level);
      const shown = rack.slots.slice(0, rack.length).filter((s) => s.type === 'letter').length / rack.length;
      const counts = new Map();
      for (const w of words) counts.set(w, 1);
      return { rack, words, shown: rack.hintRevealed ? shown + 0.15 : shown, best: words[0] || null, certainty: words.length ? 1 / words.length : 0 };
    });
}

function tuneOptions(view, table) {
  const options = [];
  for (const { rack, words } of table) {
    for (const slot of view.scanSlots) {
      if (!slot || !(slot.cubes[rack.id] > 0)) continue;
      const open = [];
      for (let i = 0; i < rack.length; i++) {
        if (rack.slots[i].type === 'letter' || rack.misses.some((m) => m.pos === i && m.letter === slot.letter)) continue;
        if (rack.slots[i].type === 'marker' && VOWELS.includes(slot.letter) !== (rack.slots[i].marker === 'VOGAL')) continue;
        open.push(i);
      }
      for (const pos of open) {
        // sem palavra em mente, o palpite é só "quantos cubos / quantas casas abertas"
        const p = words.length ? share(words, (w) => w[pos] === slot.letter) : slot.cubes[rack.id] / open.length;
        options.push({ rackId: rack.id, letter: slot.letter, pos, p: Math.min(1, p) });
      }
    }
  }
  return options.sort((a, b) => b.p - a.p);
}

// Quanto uma letra ensina à mesa e o risco de não receber cubo nenhum
function judgeLetter(view, table, myRacks, letter) {
  let gain = 0;
  let risk = 1;
  for (const { rack, words } of table) {
    if (!words.length) {
      gain += 0.3;
      risk *= 0.6;
      continue;
    }
    const spread = new Map();
    for (const w of words) {
      let n = 0;
      for (let i = 0; i < rack.length; i++) if (rack.slots[i].type !== 'letter' && w[i] === letter) n++;
      spread.set(n, (spread.get(n) || 0) + 1 / words.length);
    }
    for (const p of spread.values()) gain -= p * Math.log2(p);
    gain += 1 - (spread.get(0) || 0);
    risk *= spread.get(0) || 0;
  }
  // a própria palavra o dono conhece: se tiver a letra, a Varredura não falha
  const mine = myRacks.some((r) => [...(r.secretWord || '')].some((c, i) => c === letter && r.slots[i].type !== 'letter'));
  if (mine) {
    gain += 0.6;
    risk = 0;
  }
  return { gain, risk };
}

function varreduraOptions(view, table, myRacks, hand) {
  const onBoard = view.scanSlots.filter(Boolean).map((s) => s.letter);
  let slotIndex = view.scanSlots.findIndex((s) => !s);
  if (slotIndex < 0) {
    const totals = view.scanSlots.map((s) => Object.values(s.cubes).reduce((a, b) => a + b, 0));
    slotIndex = totals.indexOf(Math.min(...totals));
  }
  const options = [];
  for (const card of hand) {
    const letters = card.isWildVowel ? VOWELS.filter((v) => !onBoard.includes(v)) : [card.letter];
    for (const letter of letters) {
      const { gain, risk } = judgeLetter(view, table, myRacks, letter);
      let score = gain - 3 * risk;
      if (onBoard.includes(letter)) score -= 4; // repetir letra não ensina nada
      if (card.isWildVowel) score -= 3.5; // custa 1 de Sinal
      options.push({ cardId: card.id, slotIndex, chosenVowel: card.isWildVowel ? letter : undefined, score, risk });
    }
  }
  return options.sort((a, b) => b.score - a.score);
}

// de vez em quando o BOT segue um palpite pior, como qualquer pessoa
const pick = (list, level, rng) => (list.length > 1 && rng() < level.slip ? list[1 + Math.floor(rng() * Math.min(5, list.length - 1))] : list[0]);

// Joga o turno do BOT. Devolve { result } ou { preview } (digitando o Decodificar) ou null.
function playTurn(state, player, level, rng) {
  const view = engine.getClientState(state, player.id);
  const me = view.players.find((p) => p.id === player.id);
  const hand = me.hand || [];
  const myRacks = view.racks.filter((r) => r.ownerId === player.id);
  const seed = `${state.startedAt}:${player.id}`;

  const dead = hand.find((c) => !c.isWildVowel && view.activatedWildVowels.includes(c.letter));
  if (dead && view.deckCount > 0) {
    const res = engine.swapDeadVowel(state, player.id, dead.id);
    if (res.ok) return { result: res };
  }

  const table = analyse(view, player.id, seed, level);

  // Especialistas de ação livre
  if (!me.specialistUsed) {
    const hardest = table.slice().sort((a, b) => b.words.length - a.words.length)[0];
    let payload = null;
    if (me.specialistId === 'oficial' && view.signal <= 2) payload = {};
    else if (me.specialistId === 'linguista' && view.signal < view.signalCeiling) payload = {};
    else if ((me.specialistId === 'detectora' || me.specialistId === 'espia') && view.turnNumber > 2 && hardest) payload = { targetRackId: hardest.rack.id };
    else if (me.specialistId === 'decifradora' && view.turnNumber > 2) {
      const useful = Array.from({ length: 10 }, (_, pos) => ({ pos, n: table.filter((t) => pos < t.rack.length && t.rack.slots[pos].type === 'empty').length }))
        .sort((a, b) => b.n - a.n)[0];
      if (useful.n > 0) payload = { position: useful.pos };
    }
    if (payload) {
      const res = engine.activateFreeSpecialist(state, player.id, payload);
      if (res.ok) return { result: res };
    }
  }

  // 1. Decodificar, quando tem segurança
  const sure = table
    .filter((t) => t.best && t.certainty >= level.decodeAt && t.shown >= level.minShown)
    .sort((a, b) => b.certainty - a.certainty || b.shown - a.shown)[0];
  if (sure) return { decode: { rackId: sure.rack.id, word: sure.best } };

  // 2. Sintonizar, quando a chance compensa
  const tunes = tuneOptions(view, table);
  const best = pick(tunes, level, rng);
  if (best && best.p >= level.tuneAt) {
    const res = engine.actionSintonizar(state, player.id, { targetRackId: best.rackId, letter: best.letter, positions: [best.pos] });
    if (res.ok) return { result: res };
  }
  if (best && me.specialistId === 'validador' && !me.specialistUsed) {
    const second = tunes.find((t) => t.rackId === best.rackId && t.letter === best.letter && t.pos !== best.pos);
    if (second && best.p + second.p >= level.tuneAt) {
      const res = engine.actionSintonizar(state, player.id, { targetRackId: best.rackId, letter: best.letter, positions: [best.pos, second.pos], useValidador: true });
      if (res.ok) return { result: res };
    }
  }

  // 3. Varredura
  const plays = varreduraOptions(view, table, myRacks, hand);
  const chosen = pick(plays, level, rng);
  // com letra ruim na mão, um Sintonizar razoável vale mais
  if (chosen && !(chosen.score < 0 && tunes[0] && tunes[0].p >= 0.34)) {
    const play = { cardId: chosen.cardId, slotIndex: chosen.slotIndex, chosenVowel: chosen.chosenVowel };
    if (me.specialistId === 'tecnico' && !me.specialistUsed && chosen.risk > 0.15) {
      const second = plays.find((p) => p.cardId !== chosen.cardId && !p.chosenVowel);
      const free = view.scanSlots.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
      if (second && free.length >= 2) {
        const res = engine.actionVarredura(state, player.id, { plays: [{ ...play, slotIndex: free[0] }, { cardId: second.cardId, slotIndex: free[1] }], useTecnico: true });
        if (res.ok) return { result: res };
      }
    }
    const res = engine.actionVarredura(state, player.id, { plays: [play] });
    if (res.ok) return { result: res };
  }

  // 4. Sem opção boa: o que sobrar
  for (const t of tunes) {
    const res = engine.actionSintonizar(state, player.id, { targetRackId: t.rackId, letter: t.letter, positions: [t.pos] });
    if (res.ok) return { result: res };
  }
  for (const p of plays) {
    const res = engine.actionVarredura(state, player.id, { plays: [{ cardId: p.cardId, slotIndex: p.slotIndex, chosenVowel: p.chosenVowel }] });
    if (res.ok) return { result: res };
  }
  const guess = table.filter((t) => t.best).sort((a, b) => b.certainty - a.certainty)[0] || table[0];
  if (guess) return { decode: { rackId: guess.rack.id, word: guess.best || 'A'.repeat(guess.rack.length) } };
  const res = engine.actionPassar(state, player.id);
  return res.ok ? { result: res } : null;
}

// Dica do próprio suporte: quanto menos palavras o tema permite, melhor ela é
function rateOwnHint(rack) {
  let n = 0;
  for (const [word, themes] of VOCABULARY) if (word.length === rack.length && themes.has(rack.theme)) n++;
  return n <= 4 ? 'muito_boa' : n <= 8 ? 'mais_ou_menos' : 'ajuda_pouco';
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Faz UMA coisa que algum BOT precise fazer agora.
 * Devolve null se é a vez das pessoas, ou { events, kind } quando algo mudou.
 */
function botStep(state, botIds, levelName = 'normal', rng = Math.random) {
  if (!botIds.length || state.phase === 'won' || state.phase === 'lost') return null;
  const level = LEVELS[levelName] || LEVELS.normal;

  if (state.phase === 'setup_reveal') {
    const rack = state.racks.find((r) => botIds.includes(r.ownerId) && !r.initialRevealed);
    if (!rack) return null;
    const res = engine.revealInitialLetter(state, rack.ownerId, rack.id, 1 + Math.floor(rng() * (rack.length - 1)));
    return res.ok ? { events: res.events, kind: 'setup' } : null;
  }

  const pending = state.pendingAction;
  if (pending) {
    let res = null;
    if (pending.type === 'choose_hint') {
      const unrated = pending.eligibleRackIds
        .map((id) => state.racks.find((r) => r.id === id))
        .find((r) => botIds.includes(r.ownerId) && !pending.ratings[r.id]);
      if (unrated) {
        res = engine.resolvePendingAction(state, unrated.ownerId, { subAction: 'rate_hint', rackId: unrated.id, rating: rateOwnHint(unrated) });
      } else if (botIds.includes(pending.deciderId) && pending.eligibleRackIds.every((id) => pending.ratings[id])) {
        const value = { muito_boa: 3, mais_ou_menos: 2, ajuda_pouco: 1 };
        const hidden = (id) => {
          const r = state.racks.find((x) => x.id === id);
          return r.slots.slice(0, r.length).filter((s) => s.type !== 'letter').length;
        };
        const rackId = pending.eligibleRackIds.slice().sort((a, b) => value[pending.ratings[b]] - value[pending.ratings[a]] || hidden(b) - hidden(a))[0];
        res = engine.resolvePendingAction(state, pending.deciderId, { subAction: 'choose_hint', rackId });
      }
    } else if (botIds.includes(pending.responderId)) {
      const list = pending.validPositions || pending.options;
      const value = list[Math.floor(rng() * list.length)];
      res = engine.resolvePendingAction(state, pending.responderId, pending.type === 'detectora_pick' ? { position: value } : { letter: value });
    }
    return res && res.ok ? { events: res.events, kind: 'pending' } : null;
  }

  const active = state.players[state.activePlayerIndex];
  if (!botIds.includes(active.id)) return null;

  // Decodificar em dois tempos: primeiro a mesa vê o BOT digitando, depois ele arrisca
  const intent = state.botIntent;
  if (intent && intent.turn === state.turnNumber && intent.playerId === active.id) {
    state.botIntent = null;
    const res = engine.actionDecodificar(state, active.id, { targetRackId: intent.rackId, guess: intent.word });
    return res.ok ? { events: res.events, kind: 'turn' } : null;
  }

  // Primeiro o BOT anuncia a escolha; só na chamada seguinte ele age. A mesma semente
  // numa cópia da partida garante que a ação anunciada é a que será feita.
  const plan = state.botPlan;
  if (!plan || plan.turn !== state.turnNumber || plan.playerId !== active.id) {
    const seed = Math.floor(rng() * 4294967296);
    const trial = JSON.parse(JSON.stringify(state));
    trial.lastAction = null;
    const choice = playTurn(trial, trial.players[trial.activePlayerIndex], level, seeded(seed));
    if (!choice) return null;
    const text = choice.decode ? 'escolheu a ação de Decodificar' : trial.lastAction?.text;
    if (text) {
      state.botPlan = { turn: state.turnNumber, playerId: active.id, seed };
      state.lastAction = { playerId: active.id, text };
      return { events: [], kind: 'choose' };
    }
  }

  const planned = state.botPlan;
  state.botPlan = null;
  const move = playTurn(state, active, level, planned ? seeded(planned.seed) : rng);
  if (!move) return null;
  if (move.decode) {
    state.lastAction = { playerId: active.id, text: 'escolheu a ação de Decodificar' };
    state.botIntent = { turn: state.turnNumber, playerId: active.id, ...move.decode };
    const rack = state.racks.find((r) => r.id === move.decode.rackId);
    const letters = [...move.decode.word].filter((_, i) => rack.slots[i].type !== 'letter').join('');
    engine.setDecodePreview(state, active.id, { targetRackId: rack.id, letters });
    return { events: [], kind: 'preview' };
  }
  return { events: move.result.events || [], kind: 'turn' };
}

module.exports = { botStep, LEVELS, VOCABULARY };

},
roomManager: function (module, exports, require) {
const crypto = require('crypto');
const {
  addLog,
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

const { botStep, LEVELS } = require('./bot');

const BOT_NAMES = ['🤖 Atlas', '🤖 Nina', '🤖 Orion', '🤖 Vega', '🤖 Zeca', '🤖 Lyra'];
const botName = (players) => BOT_NAMES.find((n) => !players.some((p) => p.name === n)) || '🤖 Bot';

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
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio',
        botLevel: 'normal'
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

  createLocalRoom(socketId, { playerNames, difficulty = 'medio', colorBand = 'azul', specialistMode = 'aleatorio', specialistIds = [], colorIds = [], bots = [], botLevel = 'normal' }) {
    this.cleanupStaleRooms();
    const names = Array.isArray(playerNames) ? playerNames : [];
    const count = Math.min(6, Math.max(2, names.length || 3));
    const code = this.generateCode();
    const sessionToken = this.generateToken();

    const lobbyPlayers = [];
    for (let i = 0; i < count; i++) {
      const bot = i > 0 && !!bots[i]; // o 1º lugar é sempre de uma pessoa
      lobbyPlayers.push({
        id: `P${i + 1}`,
        bot,
        name: bot ? botName(lobbyPlayers) : this.sanitizeName(names[i], `Agente ${i + 1}`),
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
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio',
        botLevel: LEVELS[botLevel] ? botLevel : 'normal'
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
    const sameName = this.sanitizeName(playerName, '').toLowerCase();
    let existing = sessionToken ? room.lobbyPlayers.find((p) => p.sessionToken === sessionToken) : null;
    if (!existing && room.game && sameName) {
      existing = room.lobbyPlayers.find((p) => p.standIn && p.name.toLowerCase() === sameName);
      if (existing) existing.sessionToken = this.generateToken();
    }
    {
      if (existing) {
        this.comeBack(room, existing);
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
      return { ok: false, error: 'A partida já começou. Para voltar ao seu lugar, use o mesmo codinome de antes.' };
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

  // Quem sai no meio da partida online é substituído por um BOT até voltar
  standIn(room, lp, graceMs = 0) {
    if (!room.game || room.mode !== 'online' || lp.bot) return;
    lp.bot = true;
    lp.standIn = true;
    lp.botFrom = Date.now() + graceMs; // tolerância para um F5 ou queda rápida de internet
    lp.socketId = null;
    lp.connected = false;
    this.syncStandIns(room);
    addLog(room.game, 'alert', `${lp.name} saiu. Um BOT assume o lugar até voltar.`);
  }

  comeBack(room, lp) {
    if (!lp.standIn) return;
    lp.bot = false;
    lp.standIn = false;
    lp.botFrom = 0;
    if (!room.game) return;
    if (room.game.botIntent?.playerId === lp.id) room.game.botIntent = null;
    this.syncStandIns(room);
    addLog(room.game, 'system', `${lp.name} voltou e reassumiu o lugar.`);
  }

  // O 🤖 antes do nome mostra para a mesa quem está sendo jogado pelo BOT
  syncStandIns(room) {
    const mark = (text, on) => (on ? '🤖 ' : '') + String(text).replace(/^🤖 (?=.)/u, '');
    for (const lp of room.lobbyPlayers) {
      if (lp.bot && !lp.standIn) continue; // BOT adicionado pelo anfitrião já tem o nome dele
      const gp = room.game.players.find((p) => p.id === lp.id);
      if (!gp) continue;
      gp.name = mark(gp.name, lp.standIn);
      gp.connected = !lp.standIn;
      for (const r of room.game.racks) if (r.ownerId === lp.id) r.label = mark(r.label, lp.standIn);
    }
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
      if (room.lobbyPlayers.every((p) => p.bot)) {
        this.rooms.delete(room.code);
        return { roomDeleted: true, code: info.code };
      }
      if (room.hostId === info.playerId) {
        room.hostId = room.lobbyPlayers.find((p) => !p.bot).id;
      }
    } else if (room.mode === 'online') {
      const lp = room.lobbyPlayers.find((p) => p.id === info.playerId);
      if (lp) this.standIn(room, lp);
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
        this.standIn(room, lp, 10000);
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
    if (LEVELS[payload.botLevel]) room.settings.botLevel = payload.botLevel;
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  lobbyAsHost(socketId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    if (ctx.room.game) return { ok: false, error: 'A partida já começou.' };
    if (ctx.room.hostId !== ctx.playerId) return { ok: false, error: 'Apenas o anfitrião pode mexer nos BOTs.' };
    return { ok: true, room: ctx.room };
  }

  addBot(socketId) {
    const res = this.lobbyAsHost(socketId);
    if (!res.ok) return res;
    const { room } = res;
    if (room.lobbyPlayers.length >= 6) return { ok: false, error: 'A sala já tem 6 agentes.' };
    let num = 1;
    while (room.lobbyPlayers.some((p) => p.id === `P${num}`)) num++;
    room.lobbyPlayers.push({
      id: `P${num}`,
      bot: true,
      name: botName(room.lobbyPlayers),
      sessionToken: null,
      socketId: null,
      connected: true,
      colorId: PLAYER_COLORS.find((c) => !room.lobbyPlayers.some((p) => p.colorId === c.id)).id,
      specialistId: null
    });
    return res;
  }

  removeBot(socketId, playerId) {
    const res = this.lobbyAsHost(socketId);
    if (!res.ok) return res;
    res.room.lobbyPlayers = res.room.lobbyPlayers.filter((p) => !(p.bot && p.id === playerId));
    return res;
  }

  botIds(room) {
    return room.lobbyPlayers.filter((p) => p.bot).map((p) => p.id);
  }

  runBots(room) {
    if (!room.game) return null;
    try {
      const res = botStep(room.game, this.botIds(room), room.settings.botLevel);
      if (res) room.lastActivity = Date.now();
      return res;
    } catch (err) {
      console.error('BOT:', err);
      return null;
    }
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
    for (const p of room.lobbyPlayers) {
      if (!p.standIn) continue;
      p.bot = false;
      p.standIn = false;
    }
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
    if (room.mode === 'local' && asPlayerId && room.lobbyPlayers.some((p) => p.id === asPlayerId && !p.bot)) {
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
        bot: !!p.bot,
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
  const BOT_TEMPO = 0.94; // quanto maior, mais devagar os BOTs jogam
  function botPause(room, events) {
    const full = Math.round(basePause(room, events) * BOT_TEMPO);
    const game = room.game;
    // voto na dica: o BOT responde na metade do tempo
    const pa = game.pendingAction;
    const botVotes = pa?.type === 'choose_hint' && pa.eligibleRackIds.some((id) => !pa.ratings[id]
      && room.lobbyPlayers.some((p) => p.bot && p.id === game.racks.find((r) => r.id === id)?.ownerId));
    if (botVotes) return Math.round(full / 2);
    const active = game.players[game.activePlayerIndex];
    const botTurn = game.phase === 'playing' && !game.pendingAction && !game.botIntent
      && room.lobbyPlayers.some((p) => p.bot && p.id === active.id);
    if (!botTurn) return full;
    const announced = game.botPlan && game.botPlan.turn === game.turnNumber && game.botPlan.playerId === active.id;
    if (announced) return events.length ? full : room.botRest || full;
    const choose = Math.round(full * 0.5);
    room.botRest = Math.max(1660, full - choose);
    return choose;
  }

  function basePause(room, events) {
    const types = new Set(events.map((e) => e.type));
    if (!events.length) {
      if (room.game.botIntent) return 2600; // o BOT "digitando" o Decodificar
      return room.game.phase === 'setup_reveal' ? 700 : 3000;
    }
    if (types.has('setup_started') || types.has('initial_revealed')) return 700;
    if (types.has('hint_rated')) return 900;
    let ms = types.has('decode_success') ? 11000 : types.has('action_failed') || types.has('tune_success') ? 7500 : types.has('scan_played') ? 4000 : 2500;
    if (types.has('lamp_triggered') || types.has('hint_revealed')) ms += 3000;
    if (types.has('emergency_opened')) ms += 4000;
    return ms;
  }

  function scheduleBots(room, events) {
    if (!room.game || !room.lobbyPlayers.some((p) => p.bot)) return;
    if (room.mode === 'online' && !room.lobbyPlayers.some((p) => !p.bot && p.connected)) return;
    const relevant = events.filter((e) => e.type !== 'chat');
    if (!relevant.length && room.botTimer) return;
    clearTimeout(room.botTimer);
    room.botTimer = setTimeout(() => {
      room.botTimer = null;
      if (roomManager.rooms.get(room.code) !== room) return;
      const res = roomManager.runBots(room);
      if (res) emitRoomState(room, res.events);
    }, Math.max(botPause(room, relevant), ...room.lobbyPlayers.map((p) => (p.bot && p.botFrom ? p.botFrom - Date.now() : 0))));
  }

  // alguém saiu ou voltou: o BOT precisa repensar a espera
  function restartBots(room) {
    if (!room) return;
    clearTimeout(room.botTimer);
    room.botTimer = null;
  }

  function emitRoomState(room, events = []) {
    if (!room) return;
    scheduleBots(room, events);
    if (room.mode === 'local') {
      // Uma visão filtrada por jogador, para o cliente local alternar entre elas
      const views = {};
      for (const p of room.lobbyPlayers) {
        if (p.bot) continue; // ninguém olha pelos olhos do BOT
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
    'lobby:add_bot': (id) => roomManager.addBot(id),
    'lobby:remove_bot': (id, p) => roomManager.removeBot(id, p.playerId),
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
      const room = roomManager.handleDisconnect(socketId);
      restartBots(room);
      emitRoomState(room);
      return;
    }
    if (event === 'room:leave') {
      const res = roomManager.leaveRoom(socketId);
      if (res && res.room) {
        restartBots(res.room);
        emitRoomState(res.room);
      }
      ack({ ok: true });
      return;
    }
    if (enter[event]) {
      const [res, mode] = enter[event](socketId, data);
      if (!res.ok) return ack(res);
      ack({ ...session(res, mode), reconnected: !!res.reconnected });
      restartBots(res.room);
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
      if (event === 'game:restart') roomManager.syncStandIns(res.room);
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
