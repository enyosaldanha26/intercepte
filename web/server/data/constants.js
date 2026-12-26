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

// Em 2 jogadores, a primeira palavra de cada um usa a cor dele mais escura e a segunda, mais clara
const DEEP = { azul: '#173fae', amarelo: '#c48a00', vermelho: '#a31616', verde: '#0a6b2f', roxo: '#6a1fb5', laranja: '#b34700' };
const PALE = { azul: '#b9dcff', amarelo: '#fff3a0', vermelho: '#ffc7cb', verde: '#bdf7cf', roxo: '#e4d0ff', laranja: '#ffddbd' };
const darkColorId = (id) => `${id}-escuro`;
const lightColorId = (id) => `${id}-claro`;
const RACK_COLORS = [
  ...PLAYER_COLORS,
  ...PLAYER_COLORS.map((c) => ({ id: darkColorId(c.id), name: `${c.name} escuro`, hex: DEEP[c.id], text: c.text })),
  ...PLAYER_COLORS.map((c) => ({ id: lightColorId(c.id), name: `${c.name} claro`, hex: PALE[c.id], text: '#111827' }))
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
    image: 'assets/specialists/estrategista.webp',
    description: 'Seu limite de cartas na mão aumenta em +1. Ao repor a mão no final do seu turno, compre até atingir seu novo limite.'
  },
  {
    id: 'tecnico',
    name: 'Técnico',
    permanent: false,
    timing: 'turn_varredura',
    image: 'assets/specialists/tecnico.webp',
    description: 'Ao realizar uma ação de Varredura, jogue duas cartas no tabuleiro em vez de uma. Se nenhuma das duas receber cubos, o sinal não avança.'
  },
  {
    id: 'validador',
    name: 'Validador',
    permanent: false,
    timing: 'turn_sintonizar',
    image: 'assets/specialists/validador.webp',
    description: 'Ao realizar uma ação de Sintonizar, indique duas posições para a mesma letra. Mesmo que erre ambas, o sinal não avança.'
  },
  {
    id: 'detectora',
    name: 'Detectora',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/detectora.webp',
    description: 'Escolha outro jogador, descubra quantas vogais há na palavra dele e ele marca com a mini carta VOGAL uma posição vazia que seja vogal.'
  },
  {
    id: 'decifradora',
    name: 'Decifradora de Padrões',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/decifradora.webp',
    description: 'Escolha 1 posição numerada. Todos os outros jogadores com essa posição vazia encaixam nela a mini carta VOGAL ou CONSOANTE correspondente.'
  },
  {
    id: 'espia',
    name: 'Espiã',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/espia.webp',
    description: 'Escolha outro jogador e ele deve revelar (falando) uma letra ainda não revelada da própria palavra.'
  },
  {
    id: 'linguista',
    name: 'Linguista',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/linguista.webp',
    description: 'Escolha outro jogador e revele a dica (tema) da palavra dele. Aplica-se avaliação subjetiva; o Linguista bate o martelo em caso de impasse.'
  },
  {
    id: 'oficial',
    name: 'Oficial de Segurança',
    permanent: false,
    timing: 'free',
    image: 'assets/specialists/oficial.webp',
    description: 'Recue 1 espaço na Trilha de Sinal (respeitando o teto da dificuldade escolhida).'
  }
];

// Modo solo (só digital): 3 palavras da "Central" e, a cada 5 jogadas, o sinal avança sozinho
const SOLO = { lengths: [5, 7, 9], handLimit: 6, interference: 5, ownerId: 'CENTRAL' };

function getInitialHandLimit(playerCount) {
  if (playerCount === 1) return SOLO.handLimit;
  if (playerCount === 2) return 4;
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
  RACK_COLORS,
  darkColorId,
  lightColorId,
  COLOR_BANDS,
  DIFFICULTIES,
  SPECIALISTS,
  SOLO,
  getInitialHandLimit,
  getLampPositions,
  getActiveSlotsCount
};
