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

},
words: function (module, exports, require) {
module.exports = [
  {"id":"5L-01","length":5,"theme":"FORNO E FOGÃO","azul":"LOMBO","amarela":"CARNE","rosa":"AROMA"},
  {"id":"5L-02","length":5,"theme":"PIRATA","azul":"SAQUE","amarela":"ADAGA","rosa":"ROUBO"},
  {"id":"5L-03","length":5,"theme":"FUTEBOL","azul":"LANCE","amarela":"CHUTE","rosa":"FALTA"},
  {"id":"5L-04","length":5,"theme":"ESCRITÓRIO","azul":"FOLGA","amarela":"CARGO","rosa":"PAPEL"},
  {"id":"5L-05","length":5,"theme":"FAZENDA","azul":"CASCO","amarela":"SEARA","rosa":"POTRO"},
  {"id":"5L-06","length":5,"theme":"TEMPERO","azul":"ARDOR","amarela":"SABOR","rosa":"LOURO"},
  {"id":"5L-07","length":5,"theme":"PRISÃO","azul":"BANDO","amarela":"PRESO","rosa":"VIGIA"},
  {"id":"5L-08","length":5,"theme":"RODEIO","azul":"COICE","amarela":"TOMBO","rosa":"TROTE"},
  {"id":"5L-09","length":5,"theme":"LANCHONETE","azul":"COMBO","amarela":"MISTO","rosa":"CHAPA"},
  {"id":"5L-10","length":5,"theme":"MAL-ESTAR","azul":"ENJOO","amarela":"SARNA","rosa":"BOLHA"},
  {"id":"5L-11","length":5,"theme":"COSTURA","azul":"PONTO","amarela":"PREGA","rosa":"SARJA"},
  {"id":"5L-12","length":5,"theme":"CARNAVAL","azul":"FOLIA","amarela":"BAMBA","rosa":"PLUMA"},
  {"id":"5L-13","length":5,"theme":"FAXINA","azul":"CLORO","amarela":"CESTO","rosa":"BALDE"},
  {"id":"5L-14","length":5,"theme":"IGREJA","azul":"CLERO","amarela":"BISPO","rosa":"SALMO"},
  {"id":"5L-15","length":5,"theme":"RINGUE","azul":"RIVAL","amarela":"MURRO","rosa":"GOLPE"},
  {"id":"5L-16","length":5,"theme":"FUGA","azul":"CAPUZ","amarela":"PLANO","rosa":"SALTO"},
  {"id":"5L-17","length":5,"theme":"GRAMÁTICA","azul":"TREMA","amarela":"CRASE","rosa":"HIATO"},
  {"id":"5L-18","length":5,"theme":"BARULHO","azul":"MIADO","amarela":"CHORO","rosa":"RONCO"},
  {"id":"5L-19","length":5,"theme":"ANIMAL","azul":"BURRO","amarela":"TOURO","rosa":"PORCO"},
  {"id":"5L-20","length":5,"theme":"PRÉ-HISTÓRIA","azul":"CLAVA","amarela":"TRIBO","rosa":"LASCA"},
  {"id":"5L-21","length":5,"theme":"CIRCO","azul":"PERNA","amarela":"JAULA","rosa":"GLOBO"},
  {"id":"5L-22","length":5,"theme":"BEIRA-MAR","azul":"TANGA","amarela":"MOLHE","rosa":"PORTO"},
  {"id":"5L-23","length":5,"theme":"CALENDÁRIO","azul":"SEXTA","amarela":"JULHO","rosa":"JUNHO"},
  {"id":"5L-24","length":5,"theme":"FOGO","azul":"CINZA","amarela":"TOCHA","rosa":"CHAMA"},
  {"id":"5L-25","length":5,"theme":"HOSPITAL","azul":"DRENO","amarela":"PARTO","rosa":"LEITO"},
  {"id":"5L-26","length":5,"theme":"VETERINÁRIO","azul":"CAUDA","amarela":"PERSA","rosa":"BANHO"},
  {"id":"5L-27","length":5,"theme":"COMPUTADOR","azul":"FONTE","amarela":"DISCO","rosa":"TECLA"},
  {"id":"5L-28","length":5,"theme":"FAMÍLIA","azul":"TITIO","amarela":"PAPAI","rosa":"CASAL"},
  {"id":"5L-29","length":5,"theme":"CORPO","azul":"GOELA","amarela":"NERVO","rosa":"TORSO"},
  {"id":"5L-30","length":5,"theme":"FEIRA LIVRE","azul":"TOLDO","amarela":"JAMBO","rosa":"CACHO"},
  {"id":"5L-31","length":5,"theme":"SHOW","azul":"GRADE","amarela":"TIETE","rosa":"FAIXA"},
  {"id":"5L-32","length":5,"theme":"INTERNET","azul":"GRUPO","amarela":"ANEXO","rosa":"CANAL"},
  {"id":"5L-33","length":5,"theme":"QUARTEL","azul":"FARDA","amarela":"TOQUE","rosa":"MAJOR"},
  {"id":"5L-34","length":5,"theme":"UTENSÍLIO","azul":"FORMA","amarela":"BACIA","rosa":"COIFA"},
  {"id":"5L-35","length":5,"theme":"VELHO OESTE","azul":"FORCA","amarela":"FORTE","rosa":"DUELO"},
  {"id":"5L-36","length":5,"theme":"SALA DE AULA","azul":"TEXTO","amarela":"TESTE","rosa":"CURSO"},
  {"id":"5L-37","length":5,"theme":"NOITE DE TERROR","azul":"GRITO","amarela":"VULTO","rosa":"BERRO"},
  {"id":"5L-38","length":5,"theme":"FESTA JUNINA","azul":"MILHO","amarela":"CHITA","rosa":"PALHA"},
  {"id":"5L-39","length":5,"theme":"CAIXA DE FERRAMENTAS","azul":"PORCA","amarela":"GOIVA","rosa":"ARAME"},
  {"id":"5L-40","length":5,"theme":"PESCARIA","azul":"BAGRE","amarela":"CARPA","rosa":"PEIXE"},
  {"id":"5L-41","length":5,"theme":"JARDIM","azul":"ADUBO","amarela":"CAULE","rosa":"BROTO"},
  {"id":"5L-42","length":5,"theme":"DANÇA","azul":"PASSO","amarela":"TANGO","rosa":"RUMBA"},
  {"id":"5L-43","length":5,"theme":"MONTANHA","azul":"MORRO","amarela":"ROCHA","rosa":"CABRA"},
  {"id":"5L-44","length":5,"theme":"TEATRO","azul":"TRUPE","amarela":"GESTO","rosa":"COXIA"},
  {"id":"5L-45","length":5,"theme":"GEOGRAFIA","azul":"OESTE","amarela":"NORTE","rosa":"LESTE"},
  {"id":"5L-46","length":5,"theme":"ACADEMIA","azul":"MUQUE","amarela":"JEJUM","rosa":"BARRA"},
  {"id":"5L-47","length":5,"theme":"JORNAL","azul":"RUMOR","amarela":"PAUTA","rosa":"BANCA"},
  {"id":"5L-48","length":5,"theme":"TRÂNSITO","azul":"SINAL","amarela":"RADAR","rosa":"FUSCA"},
  {"id":"5L-49","length":5,"theme":"SUPERSTIÇÃO","azul":"PRAGA","amarela":"TREVO","rosa":"BRUXO"},
  {"id":"5L-50","length":5,"theme":"ACAMPAMENTO","azul":"BICHO","amarela":"BRASA","rosa":"TENDA"},
  {"id":"5L-51","length":5,"theme":"HOTEL","azul":"ANDAR","amarela":"SAUNA","rosa":"VISTA"},
  {"id":"5L-52","length":5,"theme":"BANHEIRO","azul":"PINGO","amarela":"DUCHA","rosa":"VAPOR"},
  {"id":"5L-53","length":5,"theme":"FLORESTA","azul":"SAGUI","amarela":"LENHA","rosa":"SELVA"},
  {"id":"5L-54","length":5,"theme":"TREM","azul":"ACENO","amarela":"FERRO","rosa":"CARGA"},
  {"id":"5L-55","length":5,"theme":"SUPERMERCADO","azul":"LISTA","amarela":"CESTA","rosa":"VALOR"},
  {"id":"5L-56","length":5,"theme":"INSTRUMENTO","azul":"GONGO","amarela":"BUMBO","rosa":"SURDO"},
  {"id":"6L-01","length":6,"theme":"MONTANHA","azul":"PENEDO","amarela":"CONDOR","rosa":"SUBIDA"},
  {"id":"6L-02","length":6,"theme":"CAFÉ DA MANHÃ","azul":"CEREAL","amarela":"RICOTA","rosa":"GELEIA"},
  {"id":"6L-03","length":6,"theme":"RESTAURANTE","azul":"COZIDO","amarela":"TALHER","rosa":"ESPERA"},
  {"id":"6L-04","length":6,"theme":"IGREJA","azul":"DEVOTO","amarela":"ABADIA","rosa":"CRISMA"},
  {"id":"6L-05","length":6,"theme":"LOJA","azul":"FILIAL","amarela":"OFERTA","rosa":"TABELA"},
  {"id":"6L-06","length":6,"theme":"EGITO ANTIGO","azul":"CHACAL","amarela":"RITUAL","rosa":"PAPIRO"},
  {"id":"6L-07","length":6,"theme":"MODA","azul":"DECOTE","amarela":"CROQUI","rosa":"LISTRA"},
  {"id":"6L-08","length":6,"theme":"CABELO","azul":"TOPETE","amarela":"PERUCA","rosa":"CARECA"},
  {"id":"6L-09","length":6,"theme":"ATELIÊ","azul":"ESTILO","amarela":"MODELO","rosa":"GUACHE"},
  {"id":"6L-10","length":6,"theme":"CAÇADA","azul":"FLECHA","amarela":"CHUMBO","rosa":"TOCAIA"},
  {"id":"6L-11","length":6,"theme":"CONTO DE FADAS","azul":"ALDEIA","amarela":"BONECO","rosa":"CABANA"},
  {"id":"6L-12","length":6,"theme":"GUERRA","azul":"ATAQUE","amarela":"COLDRE","rosa":"ALIADO"},
  {"id":"6L-13","length":6,"theme":"AEROPORTO","azul":"HANGAR","amarela":"ATRASO","rosa":"MALETA"},
  {"id":"6L-14","length":6,"theme":"SALA DE AULA","azul":"ENSINO","amarela":"DITADO","rosa":"ESTUDO"},
  {"id":"6L-15","length":6,"theme":"PESCARIA","azul":"TRALHA","amarela":"ESCAMA","rosa":"ENGODO"},
  {"id":"6L-16","length":6,"theme":"SALA DE ESTAR","azul":"LAMBRI","amarela":"REDOMA","rosa":"VISITA"},
  {"id":"6L-17","length":6,"theme":"GEOGRAFIA","azul":"RELEVO","amarela":"ESTADO","rosa":"ILHOTA"},
  {"id":"6L-18","length":6,"theme":"ACADEMIA","azul":"HALTER","amarela":"ATLETA","rosa":"ANILHA"},
  {"id":"6L-19","length":6,"theme":"HOSPITAL","azul":"SUTURA","amarela":"SANGUE","rosa":"DOADOR"},
  {"id":"6L-20","length":6,"theme":"QUARTEL","azul":"CADETE","amarela":"RANCHO","rosa":"TREINO"},
  {"id":"6L-21","length":6,"theme":"DOCERIA","azul":"JUJUBA","amarela":"MELADO","rosa":"CHURRO"},
  {"id":"6L-22","length":6,"theme":"CRIME PERFEITO","azul":"PUNHAL","amarela":"MOTIVO","rosa":"FACADA"},
  {"id":"6L-23","length":6,"theme":"TREM","azul":"ENGATE","amarela":"CABINE","rosa":"TRILHO"},
  {"id":"6L-24","length":6,"theme":"DESERTO","azul":"ABUTRE","amarela":"SECURA","rosa":"OSSADA"},
  {"id":"6L-25","length":6,"theme":"MESA DE JOGO","azul":"BURACO","amarela":"APOSTA","rosa":"VALETE"},
  {"id":"6L-26","length":6,"theme":"MUSEU","azul":"ACERVO","amarela":"ACHADO","rosa":"QUADRO"},
  {"id":"6L-27","length":6,"theme":"BEBÊ","azul":"MINGAU","amarela":"MAMADA","rosa":"ARROTO"},
  {"id":"6L-28","length":6,"theme":"FRUTA","azul":"LICHIA","amarela":"PAPAIA","rosa":"BACURI"},
  {"id":"6L-29","length":6,"theme":"RODEIO","azul":"ARREIO","amarela":"ESPORA","rosa":"BUFADA"},
  {"id":"6L-30","length":6,"theme":"FAXINA","azul":"TANQUE","amarela":"ESTOPA","rosa":"MANCHA"},
  {"id":"6L-31","length":6,"theme":"BICHINHO","azul":"PICADA","amarela":"ENXAME","rosa":"CASULO"},
  {"id":"6L-32","length":6,"theme":"FUGA","azul":"RASTRO","amarela":"PRESSA","rosa":"ALARME"},
  {"id":"6L-33","length":6,"theme":"ESPAÇO","azul":"PULSAR","amarela":"POEIRA","rosa":"QUASAR"},
  {"id":"6L-34","length":6,"theme":"CHURRASCO","azul":"FRANGO","amarela":"PERNIL","rosa":"GRELHA"},
  {"id":"6L-35","length":6,"theme":"GRAMÁTICA","azul":"ACENTO","amarela":"APOSTO","rosa":"IDIOMA"},
  {"id":"6L-36","length":6,"theme":"AVE","azul":"JURITI","amarela":"BICUDO","rosa":"JABURU"},
  {"id":"6L-37","length":6,"theme":"CORPO","azul":"SOVACO","amarela":"GENOMA","rosa":"MAMILO"},
  {"id":"6L-38","length":6,"theme":"FUTEBOL","azul":"PELADA","amarela":"VEXAME","rosa":"CRAQUE"},
  {"id":"6L-39","length":6,"theme":"MENTIRA","azul":"ENGANO","amarela":"BALELA","rosa":"LOROTA"},
  {"id":"6L-40","length":6,"theme":"BARULHO","azul":"GEMIDO","amarela":"LATIDO","rosa":"MUGIDO"},
  {"id":"6L-41","length":6,"theme":"INSTRUMENTO","azul":"RABECA","amarela":"CLARIM","rosa":"MARACA"},
  {"id":"6L-42","length":6,"theme":"BOTECO","azul":"CANECO","amarela":"BOEMIA","rosa":"RISADA"},
  {"id":"6L-43","length":6,"theme":"CAIXA DE FERRAMENTAS","azul":"SOVELA","amarela":"PRENSA","rosa":"CINZEL"},
  {"id":"6L-44","length":6,"theme":"PIRATA","azul":"CAOLHO","amarela":"PATIFE","rosa":"CATIVO"},
  {"id":"6L-45","length":6,"theme":"CALENDÁRIO","azul":"QUINTA","amarela":"QUARTA","rosa":"AGOSTO"},
  {"id":"6L-46","length":6,"theme":"MAL-ESTAR","azul":"DENGUE","amarela":"VIROSE","rosa":"FERIDA"},
  {"id":"6L-47","length":6,"theme":"QUARTO","azul":"BOCEJO","amarela":"SONECA","rosa":"FRONHA"},
  {"id":"6L-48","length":6,"theme":"CORREIO","azul":"PACOTE","amarela":"MALOTE","rosa":"POSTAL"},
  {"id":"6L-49","length":6,"theme":"FARMÁCIA","azul":"FRASCO","amarela":"EFEITO","rosa":"AMPOLA"},
  {"id":"6L-50","length":6,"theme":"DANÇA","azul":"MOLEJO","amarela":"CATIRA","rosa":"EMBALO"},
  {"id":"6L-51","length":6,"theme":"TRÂNSITO","azul":"PARADA","amarela":"DESVIO","rosa":"SIRENE"},
  {"id":"6L-52","length":6,"theme":"OBRA","azul":"MESTRE","amarela":"TAPUME","rosa":"LAJOTA"},
  {"id":"6L-53","length":6,"theme":"FOTOGRAFIA","azul":"BRILHO","amarela":"SOMBRA","rosa":"CARETA"},
  {"id":"6L-54","length":6,"theme":"LUZ","azul":"POENTE","amarela":"FULGOR","rosa":"LUSTRE"},
  {"id":"6L-55","length":6,"theme":"JARDIM","azul":"ESTUFA","amarela":"CAPINA","rosa":"BABOSA"},
  {"id":"6L-56","length":6,"theme":"LABORATÓRIO","azul":"PIPETA","amarela":"COLETA","rosa":"COBAIA"},
  {"id":"7L-01","length":7,"theme":"CASTELO","azul":"DUQUESA","amarela":"REINADO","rosa":"CORTEJO"},
  {"id":"7L-02","length":7,"theme":"LIVRARIA","azul":"LEITORA","amarela":"RESENHA","rosa":"POETISA"},
  {"id":"7L-03","length":7,"theme":"PESCARIA","azul":"LAMBARI","amarela":"SURUBIM","rosa":"FISGADA"},
  {"id":"7L-04","length":7,"theme":"JOALHERIA","azul":"GARIMPO","amarela":"GRANADA","rosa":"QUILATE"},
  {"id":"7L-05","length":7,"theme":"CABELO","azul":"RABICHO","amarela":"TINTURA","rosa":"MOICANO"},
  {"id":"7L-06","length":7,"theme":"SUPERMERCADO","azul":"PRODUTO","amarela":"FIAMBRE","rosa":"AMOSTRA"},
  {"id":"7L-07","length":7,"theme":"JARDIM","azul":"FLORADA","amarela":"HIBISCO","rosa":"RASTELO"},
  {"id":"7L-08","length":7,"theme":"MENTIRA","azul":"EXAGERO","amarela":"INTRIGA","rosa":"TRAMOIA"},
  {"id":"7L-09","length":7,"theme":"BEBÊ","azul":"GOLFADA","amarela":"ANDADOR","rosa":"DESMAME"},
  {"id":"7L-10","length":7,"theme":"TEATRO","azul":"FALSETE","amarela":"OPERETA","rosa":"TABLADO"},
  {"id":"7L-11","length":7,"theme":"ESPIONAGEM","azul":"INIMIGO","amarela":"CAPANGA","rosa":"DELATOR"},
  {"id":"7L-12","length":7,"theme":"CORREIO","azul":"REMESSA","amarela":"ENTREGA","rosa":"CAIXOTE"},
  {"id":"7L-13","length":7,"theme":"SHOW","azul":"ENTRADA","amarela":"CANTORA","rosa":"SOLISTA"},
  {"id":"7L-14","length":7,"theme":"CEMITÉRIO","azul":"DEFUNTO","amarela":"COVEIRO","rosa":"FUNERAL"},
  {"id":"7L-15","length":7,"theme":"CLIMA","azul":"NEVASCA","amarela":"UMIDADE","rosa":"FRIAGEM"},
  {"id":"7L-16","length":7,"theme":"CHURRASCO","azul":"PICANHA","amarela":"ALCATRA","rosa":"MAMINHA"},
  {"id":"7L-17","length":7,"theme":"BRIGA","azul":"INSULTO","amarela":"DISPUTA","rosa":"PANCADA"},
  {"id":"7L-18","length":7,"theme":"CIRCO","azul":"MALABAR","amarela":"CAMARIM","rosa":"APLAUSO"},
  {"id":"7L-19","length":7,"theme":"SALÃO DE BELEZA","azul":"ACETONA","amarela":"NAVALHA","rosa":"APLIQUE"},
  {"id":"7L-20","length":7,"theme":"NAMORO","azul":"APELIDO","amarela":"SELINHO","rosa":"CANTADA"},
  {"id":"7L-21","length":7,"theme":"RESTAURANTE","azul":"COPEIRA","amarela":"TEMPERO","rosa":"FERVURA"},
  {"id":"7L-22","length":7,"theme":"TELEVISÃO","azul":"VINHETA","amarela":"DOMINGO","rosa":"REPRISE"},
  {"id":"7L-23","length":7,"theme":"PROFISSÃO","azul":"TAXISTA","amarela":"PINTORA","rosa":"PADEIRA"},
  {"id":"7L-24","length":7,"theme":"CORPO","azul":"CANGOTE","amarela":"FALANGE","rosa":"MOLEIRA"},
  {"id":"7L-25","length":7,"theme":"BARULHO","azul":"ASSOBIO","amarela":"RANGIDO","rosa":"TUMULTO"},
  {"id":"7L-26","length":7,"theme":"TRUQUE DE MÁGICA","azul":"HIPNOSE","amarela":"CADEADO","rosa":"ESPANTO"},
  {"id":"7L-27","length":7,"theme":"DOCERIA","azul":"CAMAFEU","amarela":"GLICOSE","rosa":"MARIOLA"},
  {"id":"7L-28","length":7,"theme":"POLÍTICA","azul":"PARTIDO","amarela":"REFORMA","rosa":"MANDATO"},
  {"id":"7L-29","length":7,"theme":"CALENDÁRIO","azul":"OUTUBRO","amarela":"SEGUNDA","rosa":"JANEIRO"},
  {"id":"7L-30","length":7,"theme":"MALA DE VIAGEM","azul":"TURISMO","amarela":"FERIADO","rosa":"RODINHA"},
  {"id":"7L-31","length":7,"theme":"CRIME PERFEITO","azul":"RESGATE","amarela":"DISPARO","rosa":"SUBORNO"},
  {"id":"7L-32","length":7,"theme":"MÚSICA CLÁSSICA","azul":"CORISTA","amarela":"MINUETO","rosa":"SOPRANO"},
  {"id":"7L-33","length":7,"theme":"FOTOGRAFIA","azul":"MOMENTO","amarela":"SORRISO","rosa":"CLAREZA"},
  {"id":"7L-34","length":7,"theme":"RODEIO","azul":"CORCOVA","amarela":"SELARIA","rosa":"PEONADA"},
  {"id":"7L-35","length":7,"theme":"DENTISTA","azul":"ENXAGUE","amarela":"LIMPEZA","rosa":"MORDIDA"},
  {"id":"7L-36","length":7,"theme":"PRISÃO","azul":"SOLTURA","amarela":"INDULTO","rosa":"CASTIGO"},
  {"id":"7L-37","length":7,"theme":"BEIRA-MAR","azul":"GUARITA","amarela":"REMANSO","rosa":"RESSACA"},
  {"id":"7L-38","length":7,"theme":"LANCHONETE","azul":"SALGADO","amarela":"GORDURA","rosa":"FRITURA"},
  {"id":"7L-39","length":7,"theme":"JORNAL","azul":"FOLHETO","amarela":"CENSURA","rosa":"TIRAGEM"},
  {"id":"7L-40","length":7,"theme":"LUXO","azul":"JATINHO","amarela":"RIQUEZA","rosa":"MORDOMO"},
  {"id":"7L-41","length":7,"theme":"VIDEOGAME","azul":"TORNEIO","amarela":"BATALHA","rosa":"CONSOLE"},
  {"id":"7L-42","length":7,"theme":"BICHINHO","azul":"LACRAIA","amarela":"ZUMBIDO","rosa":"COLMEIA"},
  {"id":"7L-43","length":7,"theme":"RIO","azul":"RIBEIRA","amarela":"MARRECA","rosa":"JUSANTE"},
  {"id":"7L-44","length":7,"theme":"GEOGRAFIA","azul":"LITORAL","amarela":"CAPITAL","rosa":"TERRENO"},
  {"id":"7L-45","length":7,"theme":"BÍBLIA","azul":"CRIADOR","amarela":"FARISEU","rosa":"TRAIDOR"},
  {"id":"7L-46","length":7,"theme":"PADARIA","azul":"MIGALHA","amarela":"CENTEIO","rosa":"BRIOCHE"},
  {"id":"7L-47","length":7,"theme":"BANHEIRO","azul":"CORTINA","amarela":"GOTEIRA","rosa":"REJUNTE"},
  {"id":"7L-48","length":7,"theme":"ANIMAL","azul":"BEZERRO","amarela":"NOVILHA","rosa":"JUMENTO"},
  {"id":"7L-49","length":7,"theme":"RINGUE","azul":"ESQUIVA","amarela":"MANOPLA","rosa":"ASSALTO"},
  {"id":"7L-50","length":7,"theme":"INTERNET","azul":"INVASOR","amarela":"AMIZADE","rosa":"CURTIDA"},
  {"id":"7L-51","length":7,"theme":"EGITO ANTIGO","azul":"AMULETO","amarela":"ESFINGE","rosa":"ESCRIBA"},
  {"id":"7L-52","length":7,"theme":"SALA DE ESTAR","azul":"VITROLA","amarela":"CARPETE","rosa":"ENCOSTO"},
  {"id":"7L-53","length":7,"theme":"CONTO DE FADAS","azul":"MOLEIRO","amarela":"MALDADE","rosa":"CASARIO"},
  {"id":"7L-54","length":7,"theme":"DELEGACIA","azul":"BANDIDO","amarela":"DETENTO","rosa":"BATEDOR"},
  {"id":"7L-55","length":7,"theme":"NAVEGAR","azul":"MARINHA","amarela":"FRAGATA","rosa":"GRUMETE"},
  {"id":"7L-56","length":7,"theme":"AVE","azul":"COTOVIA","amarela":"JANDAIA","rosa":"SERIEMA"},
  {"id":"8L-01","length":8,"theme":"INTERNET","azul":"POSTAGEM","amarela":"CADASTRO","rosa":"FAVORITO"},
  {"id":"8L-02","length":8,"theme":"OLIMPÍADA","azul":"NADADORA","amarela":"BASQUETE","rosa":"ESTAFETA"},
  {"id":"8L-03","length":8,"theme":"SHOW","azul":"ROQUEIRO","amarela":"ESTRONDO","rosa":"GRITARIA"},
  {"id":"8L-04","length":8,"theme":"PROFISSÃO","azul":"CORRETOR","amarela":"TATUADOR","rosa":"FERREIRO"},
  {"id":"8L-05","length":8,"theme":"ACAMPAMENTO","azul":"CANTORIA","amarela":"ALVORADA","rosa":"CAMPISTA"},
  {"id":"8L-06","length":8,"theme":"CAÇADA","azul":"PREDADOR","amarela":"ESPREITA","rosa":"CARABINA"},
  {"id":"8L-07","length":8,"theme":"BÍBLIA","azul":"SEMEADOR","amarela":"OLIVEIRA","rosa":"CORDEIRO"},
  {"id":"8L-08","length":8,"theme":"FOGO","azul":"EXTINTOR","amarela":"CALDEIRA","rosa":"QUENTURA"},
  {"id":"8L-09","length":8,"theme":"COSTURA","azul":"FRANZIDO","amarela":"BASTIDOR","rosa":"ALINHAVO"},
  {"id":"8L-10","length":8,"theme":"EMOÇÃO","azul":"ASSOMBRO","amarela":"DESPEITO","rosa":"TORMENTO"},
  {"id":"8L-11","length":8,"theme":"DOCERIA","azul":"CHICLETE","amarela":"QUEIJADA","rosa":"AMBROSIA"},
  {"id":"8L-12","length":8,"theme":"CHURRASCO","azul":"CARNEIRO","amarela":"ABANADOR","rosa":"MAIONESE"},
  {"id":"8L-13","length":8,"theme":"PADARIA","azul":"FORNEIRO","amarela":"FORNALHA","rosa":"MASSEIRA"},
  {"id":"8L-14","length":8,"theme":"RINGUE","azul":"REVANCHE","amarela":"BANDAGEM","rosa":"BOXEADOR"},
  {"id":"8L-15","length":8,"theme":"CAFÉ DA MANHÃ","azul":"COALHADA","amarela":"EXPRESSO","rosa":"LEITEIRA"},
  {"id":"8L-16","length":8,"theme":"CLIMA","azul":"TROVOADA","amarela":"TEMPORAL","rosa":"VENDAVAL"},
  {"id":"8L-17","length":8,"theme":"LABORATÓRIO","azul":"SOLVENTE","amarela":"REAGENTE","rosa":"CLONAGEM"},
  {"id":"8L-18","length":8,"theme":"SALÃO DE BELEZA","azul":"MANICURE","amarela":"CONVERSA","rosa":"CHAPINHA"},
  {"id":"8L-19","length":8,"theme":"MUSEU","azul":"RARIDADE","amarela":"ORIGINAL","rosa":"MONITORA"},
  {"id":"8L-20","length":8,"theme":"MENTIRA","azul":"DESCULPA","amarela":"FINGIDOR","rosa":"PRETEXTO"},
  {"id":"8L-21","length":8,"theme":"SALA DE ESTAR","azul":"ASSOALHO","amarela":"CONTROLE","rosa":"CINZEIRO"},
  {"id":"8L-22","length":8,"theme":"TRIBUNAL","azul":"DEFENSOR","amarela":"ADVOGADA","rosa":"BACHAREL"},
  {"id":"8L-23","length":8,"theme":"POLÍTICA","azul":"PROTESTO","amarela":"SUPLENTE","rosa":"PREFEITA"},
  {"id":"8L-24","length":8,"theme":"COMPUTADOR","azul":"CARTUCHO","amarela":"GABINETE","rosa":"CONECTOR"},
  {"id":"8L-25","length":8,"theme":"JEITO DE SER","azul":"SENSATEZ","amarela":"CORTESIA","rosa":"VALENTIA"},
  {"id":"8L-26","length":8,"theme":"AEROPORTO","azul":"ALTITUDE","amarela":"DESPACHO","rosa":"COPILOTO"},
  {"id":"8L-27","length":8,"theme":"VIDEOGAME","azul":"EMULADOR","amarela":"CAMPANHA","rosa":"TIROTEIO"},
  {"id":"8L-28","length":8,"theme":"BANCO","azul":"COFRINHO","amarela":"ECONOMIA","rosa":"HIPOTECA"},
  {"id":"8L-29","length":8,"theme":"CINEMA","azul":"PROJETOR","amarela":"FILMAGEM","rosa":"FAROESTE"},
  {"id":"8L-30","length":8,"theme":"EGITO ANTIGO","azul":"PEDREIRA","amarela":"DINASTIA","rosa":"OBELISCO"},
  {"id":"8L-31","length":8,"theme":"CASAMENTO","azul":"DESQUITE","amarela":"TERNINHO","rosa":"PASTORAL"},
  {"id":"8L-32","length":8,"theme":"RIO","azul":"CASCALHO","amarela":"AFLUENTE","rosa":"VERTENTE"},
  {"id":"8L-33","length":8,"theme":"JORNAL","azul":"FOLHETIM","amarela":"EXEMPLAR","rosa":"CRONISTA"},
  {"id":"8L-34","length":8,"theme":"BRIGA","azul":"CONFLITO","amarela":"DESAFETO","rosa":"BOFETADA"},
  {"id":"8L-35","length":8,"theme":"ANIMAL","azul":"PINTINHO","amarela":"CACHORRO","rosa":"POEDEIRA"},
  {"id":"8L-36","length":8,"theme":"QUARTO","azul":"PESADELO","amarela":"ROUPEIRO","rosa":"SONHADOR"},
  {"id":"8L-37","length":8,"theme":"FOTOGRAFIA","azul":"MONTAGEM","amarela":"NEGATIVO","rosa":"OBJETIVA"},
  {"id":"8L-38","length":8,"theme":"FRUTA","azul":"ARATICUM","amarela":"JENIPAPO","rosa":"CASTANHA"},
  {"id":"8L-39","length":8,"theme":"LANCHONETE","azul":"REFRESCO","amarela":"PIZZARIA","rosa":"CROQUETE"},
  {"id":"8L-40","length":8,"theme":"LIVRARIA","azul":"TRILOGIA","amarela":"CONTISTA","rosa":"LIVREIRO"},
  {"id":"8L-41","length":8,"theme":"BRINCADEIRA","azul":"FANTOCHE","amarela":"MOLECADA","rosa":"BARBANTE"},
  {"id":"8L-42","length":8,"theme":"BICHINHO","azul":"LOMBRIGA","amarela":"MOSQUITO","rosa":"CARUNCHO"},
  {"id":"8L-43","length":8,"theme":"ANIVERSÁRIO","azul":"FESTEIRO","amarela":"FESTINHA","rosa":"PIPOCADA"},
  {"id":"8L-44","length":8,"theme":"PRISÃO","azul":"FORAGIDO","amarela":"FUGITIVO","rosa":"CHAVEIRO"},
  {"id":"8L-45","length":8,"theme":"CARNAVAL","azul":"MARACATU","amarela":"RITMISTA","rosa":"SAMBISTA"},
  {"id":"8L-46","length":8,"theme":"LUXO","azul":"MORDOMIA","amarela":"LIMUSINE","rosa":"PALACETE"},
  {"id":"8L-47","length":8,"theme":"RESTAURANTE","azul":"AMBIENTE","amarela":"GRELHADO","rosa":"FAQUEIRO"},
  {"id":"8L-48","length":8,"theme":"AVE","azul":"ALBATROZ","amarela":"ARARINHA","rosa":"PATATIVA"},
  {"id":"8L-49","length":8,"theme":"OFICINA","azul":"ELEVADOR","amarela":"GARANTIA","rosa":"CONSERTO"},
  {"id":"8L-50","length":8,"theme":"BEBÊ","azul":"TROCADOR","amarela":"PLACENTA","rosa":"BERREIRO"},
  {"id":"8L-51","length":8,"theme":"FUGA","azul":"DESERTOR","amarela":"RETIRADA","rosa":"ESCAPADA"},
  {"id":"8L-52","length":8,"theme":"ESTRADA","azul":"ATOLEIRO","amarela":"BARRANCO","rosa":"GASOLINA"},
  {"id":"8L-53","length":8,"theme":"MÚSICA CLÁSSICA","azul":"HARPISTA","amarela":"QUINTETO","rosa":"SINFONIA"},
  {"id":"8L-54","length":8,"theme":"MATEMÁTICA","azul":"INFINITO","amarela":"CONTAGEM","rosa":"EXPOENTE"},
  {"id":"8L-55","length":8,"theme":"CASTELO","azul":"HERDEIRA","amarela":"ARQUEIRO","rosa":"LINHAGEM"},
  {"id":"8L-56","length":8,"theme":"LUZ","azul":"HOLOFOTE","amarela":"PENUMBRA","rosa":"REFLETOR"},
  {"id":"9L-01","length":9,"theme":"ESPIONAGEM","azul":"ANONIMATO","amarela":"SABOTAGEM","rosa":"EXPLOSIVO"},
  {"id":"9L-02","length":9,"theme":"ANIVERSÁRIO","azul":"JUVENTUDE","amarela":"MESADINHA","rosa":"DECORADOR"},
  {"id":"9L-03","length":9,"theme":"DENTISTA","azul":"DENTADURA","amarela":"PORCELANA","rosa":"ANESTESIA"},
  {"id":"9L-04","length":9,"theme":"TELEVISÃO","azul":"NOVELEIRO","amarela":"HUMORISTA","rosa":"COMERCIAL"},
  {"id":"9L-05","length":9,"theme":"NAMORO","azul":"AFINIDADE","amarela":"GALANTEIO","rosa":"CONQUISTA"},
  {"id":"9L-06","length":9,"theme":"ACADEMIA","azul":"TREINADOR","amarela":"ABDOMINAL","rosa":"REGATINHA"},
  {"id":"9L-07","length":9,"theme":"FAMÍLIA","azul":"MATRIARCA","amarela":"VOVOZINHA","rosa":"SOBRENOME"},
  {"id":"9L-08","length":9,"theme":"HOTEL","azul":"CAMAREIRA","amarela":"DESPERTAR","rosa":"VERANISTA"},
  {"id":"9L-09","length":9,"theme":"DANÇA","azul":"SAPATEADO","amarela":"BAMBOLEIO","rosa":"BAILARINO"},
  {"id":"9L-10","length":9,"theme":"BANHEIRO","azul":"ESCOVINHA","amarela":"TOALHEIRO","rosa":"PAPELEIRA"},
  {"id":"9L-11","length":9,"theme":"OFICINA","azul":"FUNILEIRO","amarela":"VAZAMENTO","rosa":"TAPECEIRO"},
  {"id":"9L-12","length":9,"theme":"CONTO DE FADAS","azul":"CAMPONESA","amarela":"CINDERELA","rosa":"PORQUINHO"},
  {"id":"9L-13","length":9,"theme":"JEITO DE SER","azul":"FRANQUEZA","amarela":"ESPERTEZA","rosa":"GROSSERIA"},
  {"id":"9L-14","length":9,"theme":"BRINCADEIRA","azul":"CARROSSEL","amarela":"CARIMBADA","rosa":"DOBRADURA"},
  {"id":"9L-15","length":9,"theme":"LIVRARIA","azul":"ANTOLOGIA","amarela":"AUTOAJUDA","rosa":"ESCRITORA"},
  {"id":"9L-16","length":9,"theme":"NAVEGAR","azul":"ESTALEIRO","amarela":"TRAINEIRA","rosa":"REBOCADOR"},
  {"id":"9L-17","length":9,"theme":"ESPAÇO","azul":"METEORITO","amarela":"SUPERNOVA","rosa":"ESTRELATO"},
  {"id":"9L-18","length":9,"theme":"ESCRITÓRIO","azul":"COPIADORA","amarela":"PROTOCOLO","rosa":"CONSULTOR"},
  {"id":"9L-19","length":9,"theme":"JOALHERIA","azul":"BRILHANTE","amarela":"AVALIADOR","rosa":"BIJUTERIA"},
  {"id":"9L-20","length":9,"theme":"QUARTEL","azul":"REGIMENTO","amarela":"ARMAMENTO","rosa":"SENTINELA"},
  {"id":"9L-21","length":9,"theme":"FEIRA LIVRE","azul":"TOMATEIRO","amarela":"GARAPEIRO","rosa":"BANANEIRA"},
  {"id":"9L-22","length":9,"theme":"IGREJA","azul":"RELIGIOSA","amarela":"SACERDOTE","rosa":"SACRISTIA"},
  {"id":"9L-23","length":9,"theme":"VELHO OESTE","azul":"MINERADOR","amarela":"FERRADURA","rosa":"RANCHEIRO"},
  {"id":"9L-24","length":9,"theme":"BEIRA-MAR","azul":"FAROLEIRO","amarela":"FRESCOBOL","rosa":"COQUEIRAL"},
  {"id":"9L-25","length":9,"theme":"TEATRO","azul":"PANTOMIMA","amarela":"CORTINADO","rosa":"MARIONETE"},
  {"id":"9L-26","length":9,"theme":"CARNAVAL","azul":"MASCARADO","amarela":"BLOQUINHO","rosa":"PURPURINA"},
  {"id":"9L-27","length":9,"theme":"TRIBUNAL","azul":"PENALISTA","amarela":"VEREDICTO","rosa":"JURAMENTO"},
  {"id":"9L-28","length":9,"theme":"FARMÁCIA","azul":"EMPLASTRO","amarela":"GARGAREJO","rosa":"ATENDENTE"},
  {"id":"9L-29","length":9,"theme":"MÚSICA CLÁSSICA","azul":"MAESTRINA","amarela":"CONTRALTO","rosa":"FLAUTISTA"},
  {"id":"9L-30","length":9,"theme":"SALA DE AULA","azul":"INTERVALO","amarela":"LANCHEIRA","rosa":"CADERNETA"},
  {"id":"9L-31","length":9,"theme":"MATEMÁTICA","azul":"GEOMETRIA","amarela":"ALGARISMO","rosa":"QUOCIENTE"},
  {"id":"9L-32","length":9,"theme":"LOJA","azul":"PROMOTORA","amarela":"VENDEDORA","rosa":"VAREJISTA"},
  {"id":"9L-33","length":9,"theme":"CINEMA","azul":"FIGURANTE","amarela":"PRODUTORA","rosa":"ESTATUETA"},
  {"id":"9L-34","length":9,"theme":"CRIME PERFEITO","azul":"FALCATRUA","amarela":"SEQUESTRO","rosa":"CHANTAGEM"},
  {"id":"9L-35","length":9,"theme":"VIDEOGAME","azul":"SIMULADOR","amarela":"LABIRINTO","rosa":"FLIPERAMA"},
  {"id":"9L-36","length":9,"theme":"CEMITÉRIO","azul":"CATACUMBA","amarela":"SEPULTURA","rosa":"DESPEDIDA"},
  {"id":"9L-37","length":9,"theme":"MUSEU","azul":"ESQUELETO","amarela":"DOCUMENTO","rosa":"EXPOSITOR"},
  {"id":"9L-38","length":9,"theme":"NOITE DE TERROR","azul":"EXORCISTA","amarela":"MACHADADA","rosa":"ASSASSINO"},
  {"id":"9L-39","length":9,"theme":"CLIMA","azul":"SOMBRINHA","amarela":"INVERNADA","rosa":"AMANHECER"},
  {"id":"9L-40","length":9,"theme":"PIRATA","azul":"ABORDAGEM","amarela":"EMBOSCADA","rosa":"AMOTINADO"},
  {"id":"9L-41","length":9,"theme":"MALA DE VIAGEM","azul":"SACOLEIRO","amarela":"ADAPTADOR","rosa":"TRADUTORA"},
  {"id":"9L-42","length":9,"theme":"FAXINA","azul":"LAVADEIRA","amarela":"LUSTRADOR","rosa":"ALVEJANTE"},
  {"id":"9L-43","length":9,"theme":"MONTANHA","azul":"AVALANCHE","amarela":"ESCALADOR","rosa":"ALPINISTA"},
  {"id":"9L-44","length":9,"theme":"FUTEBOL","azul":"PELADEIRO","amarela":"TABELINHA","rosa":"TORCEDORA"},
  {"id":"9L-45","length":9,"theme":"LUZ","azul":"CANDEEIRO","amarela":"PIRILAMPO","rosa":"CLARIDADE"},
  {"id":"9L-46","length":9,"theme":"UTENSÍLIO","azul":"AMASSADOR","amarela":"SALADEIRA","rosa":"PALITEIRO"},
  {"id":"9L-47","length":9,"theme":"EMOÇÃO","azul":"DESAGRADO","amarela":"DESAMPARO","rosa":"DESALENTO"},
  {"id":"9L-48","length":9,"theme":"LABORATÓRIO","azul":"CIENTISTA","amarela":"INVENTORA","rosa":"FILTRAGEM"},
  {"id":"9L-49","length":9,"theme":"DESERTO","azul":"NOMADISMO","amarela":"CAMELEIRO","rosa":"TAMAREIRA"},
  {"id":"9L-50","length":9,"theme":"CIRCO","azul":"COLARINHO","amarela":"BAILARINA","rosa":"ACROBACIA"},
  {"id":"9L-51","length":9,"theme":"MODA","azul":"SAPATARIA","amarela":"MINISSAIA","rosa":"ALGIBEIRA"},
  {"id":"9L-52","length":9,"theme":"OBRA","azul":"ESTRUTURA","amarela":"DEMOLIDOR","rosa":"GUINDASTE"},
  {"id":"9L-53","length":9,"theme":"ATELIÊ","azul":"ESCULTORA","amarela":"CONTRASTE","rosa":"CERAMISTA"},
  {"id":"9L-54","length":9,"theme":"AEROPORTO","azul":"FUSELAGEM","amarela":"CARGUEIRO","rosa":"DECOLAGEM"},
  {"id":"9L-55","length":9,"theme":"FESTA JUNINA","azul":"CASADINHO","amarela":"TRANCINHA","rosa":"ESTALINHO"},
  {"id":"9L-56","length":9,"theme":"CAIXA DE FERRAMENTAS","azul":"MARRETADA","amarela":"NIVELADOR","rosa":"MARTELETE"},
  {"id":"10L-01","length":10,"theme":"OLIMPÍADA","azul":"ESGRIMISTA","amarela":"COMPETIDOR","rosa":"RECORDISTA"},
  {"id":"10L-02","length":10,"theme":"MALA DE VIAGEM","azul":"HOSPEDEIRO","amarela":"CHAPELEIRA","rosa":"FRASQUEIRA"},
  {"id":"10L-03","length":10,"theme":"TEMPERO","azul":"CONDIMENTO","amarela":"ESPECIARIA","rosa":"PIMENTEIRO"},
  {"id":"10L-04","length":10,"theme":"NAVEGAR","azul":"PETROLEIRO","amarela":"CORRENTEZA","rosa":"GONDOLEIRO"},
  {"id":"10L-05","length":10,"theme":"TRIBUNAL","azul":"TESTEMUNHO","amarela":"PROMOTORIA","rosa":"PROCURADOR"},
  {"id":"10L-06","length":10,"theme":"FLORESTA","azul":"CAMUFLAGEM","amarela":"EXPLORADOR","rosa":"MADEIREIRO"},
  {"id":"10L-07","length":10,"theme":"FARMÁCIA","azul":"ANTIGRIPAL","amarela":"HOMEOPATIA","rosa":"PENICILINA"},
  {"id":"10L-08","length":10,"theme":"CASAMENTO","azul":"CERIMONIAL","amarela":"FIDELIDADE","rosa":"CELEBRANTE"},
  {"id":"10L-09","length":10,"theme":"NOITE DE TERROR","azul":"MOTOSSERRA","amarela":"VAMPIRISMO","rosa":"GARGALHADA"},
  {"id":"10L-10","length":10,"theme":"SALÃO DE BELEZA","azul":"DEPILADORA","amarela":"MAQUIADORA","rosa":"PERMANENTE"},
  {"id":"10L-11","length":10,"theme":"LOJA","azul":"FORNECEDOR","amarela":"ATACADISTA","rosa":"MERCADORIA"},
  {"id":"10L-12","length":10,"theme":"ESTRADA","azul":"LANCHONETE","amarela":"CARRETEIRO","rosa":"PEDREGULHO"},
  {"id":"10L-13","length":10,"theme":"POLÍTICA","azul":"PARLAMENTO","amarela":"DEMOCRACIA","rosa":"ELEITORADO"},
  {"id":"10L-14","length":10,"theme":"ATELIÊ","azul":"GRAFITEIRO","amarela":"GRAVURISTA","rosa":"CARICATURA"},
  {"id":"10L-15","length":10,"theme":"MATEMÁTICA","azul":"HIPOTENUSA","amarela":"ESTIMATIVA","rosa":"TRAPEZOIDE"},
  {"id":"10L-16","length":10,"theme":"GUERRA","azul":"COMBATENTE","amarela":"BOMBARDEIO","rosa":"TRINCHEIRA"},
  {"id":"10L-17","length":10,"theme":"OBRA","azul":"EMPREITADA","amarela":"MARMORARIA","rosa":"BRITADEIRA"},
  {"id":"10L-18","length":10,"theme":"PROFISSÃO","azul":"MASSAGISTA","amarela":"DESENHISTA","rosa":"RELOJOEIRO"},
  {"id":"10L-19","length":10,"theme":"TELEVISÃO","azul":"PROPAGANDA","amarela":"TELEJORNAL","rosa":"JORNALISMO"},
  {"id":"10L-20","length":10,"theme":"BRINCADEIRA","azul":"CASTELINHO","amarela":"CHICOTINHO","rosa":"SOLDADINHO"},
  {"id":"10L-21","length":10,"theme":"EMOÇÃO","azul":"ENTUSIASMO","amarela":"NERVOSISMO","rosa":"SAUDOSISMO"},
  {"id":"10L-22","length":10,"theme":"ESCRITÓRIO","azul":"PRESIDENTE","amarela":"TELEFONEMA","rosa":"EXPEDIENTE"},
  {"id":"10L-23","length":10,"theme":"RIO","azul":"RIBANCEIRA","amarela":"CORREDEIRA","rosa":"REDEMOINHO"},
  {"id":"10L-24","length":10,"theme":"FEIRA LIVRE","azul":"ALCACHOFRA","amarela":"PIMENTEIRA","rosa":"LARANJEIRA"},
  {"id":"10L-25","length":10,"theme":"COSTURA","azul":"ALFINETADA","amarela":"CERZIDEIRA","rosa":"BORDADEIRA"},
  {"id":"10L-26","length":10,"theme":"DESERTO","azul":"FORASTEIRO","amarela":"CAMINHANTE","rosa":"ISOLAMENTO"},
  {"id":"10L-27","length":10,"theme":"HOTEL","azul":"MENSAGEIRO","amarela":"HOSPEDEIRA","rosa":"MANOBRISTA"},
  {"id":"10L-28","length":10,"theme":"BOTECO","azul":"SERESTEIRO","amarela":"TAVERNEIRO","rosa":"DOBRADINHA"},
  {"id":"10L-29","length":10,"theme":"TRUQUE DE MÁGICA","azul":"ASSISTENTE","amarela":"HIPNOTISMO","rosa":"HABILIDADE"},
  {"id":"10L-30","length":10,"theme":"NAMORO","azul":"GALANTERIA","amarela":"CAVALHEIRO","rosa":"PAQUERADOR"},
  {"id":"10L-31","length":10,"theme":"ESPIONAGEM","azul":"DECIFRADOR","amarela":"INFILTRADO","rosa":"MICROFILME"},
  {"id":"10L-32","length":10,"theme":"BÍBLIA","azul":"TESTAMENTO","amarela":"PENTATEUCO","rosa":"APOCALIPSE"},
  {"id":"10L-33","length":10,"theme":"DELEGACIA","azul":"CARCEREIRO","amarela":"DEPOIMENTO","rosa":"DISTINTIVO"},
  {"id":"10L-34","length":10,"theme":"INSTRUMENTO","azul":"CONCERTINA","amarela":"VIOLONCELO","rosa":"CASTANHOLA"},
  {"id":"10L-35","length":10,"theme":"FAZENDA","azul":"CARRAPICHO","amarela":"CHOCADEIRA","rosa":"CARROCEIRO"},
  {"id":"10L-36","length":10,"theme":"BANCO","azul":"FINANCEIRA","amarela":"ASSINATURA","rosa":"CONSIGNADO"},
  {"id":"10L-37","length":10,"theme":"ANIVERSÁRIO","azul":"FELICIDADE","amarela":"DECORADORA","rosa":"MAIORIDADE"},
  {"id":"10L-38","length":10,"theme":"MODA","azul":"VITRINISTA","amarela":"JARDINEIRA","rosa":"LANTEJOULA"},
  {"id":"10L-39","length":10,"theme":"DENTISTA","azul":"ORTODONTIA","amarela":"MOTORZINHO","rosa":"ESPELHINHO"},
  {"id":"10L-40","length":10,"theme":"FORNO E FOGÃO","azul":"CALDEIRADA","amarela":"BACALHOADA","rosa":"DOURADINHO"},
  {"id":"10L-41","length":10,"theme":"VETERINÁRIO","azul":"ADESTRADOR","amarela":"FOCINHEIRA","rosa":"PASSARINHO"},
  {"id":"10L-42","length":10,"theme":"JEITO DE SER","azul":"PESSIMISMO","amarela":"DELICADEZA","rosa":"SEVERIDADE"},
  {"id":"10L-43","length":10,"theme":"SUPERMERCADO","azul":"ESTOQUISTA","amarela":"DEGUSTADOR","rosa":"DETERGENTE"},
  {"id":"10L-44","length":10,"theme":"FAMÍLIA","azul":"CONCUNHADO","amarela":"GENEALOGIA","rosa":"TATARANETO"},
  {"id":"10L-45","length":10,"theme":"OFICINA","azul":"MARTELINHO","amarela":"ACABAMENTO","rosa":"CARROCERIA"},
  {"id":"10L-46","length":10,"theme":"UTENSÍLIO","azul":"FARINHEIRA","amarela":"CUSCUZEIRA","rosa":"SORVETEIRA"},
  {"id":"10L-47","length":10,"theme":"CASTELO","azul":"IMPERATRIZ","amarela":"CANDELABRO","rosa":"PRINCIPADO"},
  {"id":"10L-48","length":10,"theme":"VELHO OESTE","azul":"RECOMPENSA","amarela":"BANDOLEIRO","rosa":"PISTOLEIRO"},
  {"id":"10L-49","length":10,"theme":"ESPAÇO","azul":"ASTRONOMIA","amarela":"COSMOLOGIA","rosa":"VELOCIDADE"},
  {"id":"10L-50","length":10,"theme":"PRÉ-HISTÓRIA","azul":"MACHADINHA","amarela":"DINOSSAURO","rosa":"DESCOBERTA"},
  {"id":"10L-51","length":10,"theme":"ACAMPAMENTO","azul":"COLCHONETE","amarela":"MADRUGADOR","rosa":"MANTIMENTO"},
  {"id":"10L-52","length":10,"theme":"BRIGA","azul":"XINGAMENTO","amarela":"PROVOCADOR","rosa":"PANCADARIA"},
  {"id":"10L-53","length":10,"theme":"JOALHERIA","azul":"RELOJOARIA","amarela":"ABOTOADURA","rosa":"GARIMPEIRO"},
  {"id":"10L-54","length":10,"theme":"MESA DE JOGO","azul":"TRAPACEIRO","amarela":"ENXADRISTA","rosa":"PASSATEMPO"},
  {"id":"10L-55","length":10,"theme":"CINEMA","azul":"BILHETEIRO","amarela":"PROJETISTA","rosa":"ROTEIRISTA"},
  {"id":"10L-56","length":10,"theme":"SUPERSTIÇÃO","azul":"BENZEDEIRA","amarela":"CURANDEIRO","rosa":"CARTOMANTE"}
]
;
},
wordDeck: function (module, exports, require) {
// Sorteio sem repetição: cada palavra do banco só volta depois que todas as do mesmo tamanho saíram.
// O histórico de um jogador é um texto hexadecimal com 1 bit por palavra e fica guardado no navegador dele.
const wordsData = require('./data/words.json');

const BANDS = ['azul', 'amarela', 'rosa']; // a ordem em que o jogo gasta as palavras
const TOTAL = wordsData.length * BANDS.length;
const HEX_SIZE = Math.ceil(TOTAL / 4);

const indexesByLength = new Map();
wordsData.forEach((card, c) => {
  if (!indexesByLength.has(card.length)) indexesByLength.set(card.length, []);
  BANDS.forEach((_, b) => indexesByLength.get(card.length).push(c * BANDS.length + b));
});

function decode(text) {
  const seen = new Set();
  if (typeof text !== 'string' || text.length !== HEX_SIZE || !/^[0-9a-f]+$/.test(text)) return seen;
  for (let i = 0; i < TOTAL; i++) {
    if (parseInt(text[i >> 2], 16) & (1 << (i & 3))) seen.add(i);
  }
  return seen;
}

function encode(seen) {
  const digits = new Array(HEX_SIZE).fill(0);
  for (const i of seen) digits[i >> 2] |= 1 << (i & 3);
  return digits.map((d) => d.toString(16)).join('');
}

// Anota as palavras da partida. Quando um tamanho se esgota, ele recomeça do zero (menos as que acabaram de sair).
function remember(text, dealt) {
  const seen = decode(text);
  dealt.forEach((i) => seen.add(i));
  for (const all of indexesByLength.values()) {
    if (all.every((i) => seen.has(i))) all.forEach((i) => { if (!dealt.includes(i)) seen.delete(i); });
  }
  return encode(seen);
}

function forget(text, hidden) {
  const seen = decode(text);
  hidden.forEach((i) => seen.delete(i));
  return encode(seen);
}

/**
 * Escolhe uma palavra para cada tamanho pedido. Ordem de preferência:
 * a que menos gente da mesa já viu, depois a faixa (azul, amarela, rosa), depois uma dica ainda não usada na partida.
 */
function pickWords(lengths, histories = [], rng = Math.random) {
  const seenBy = histories.map(decode);
  const themes = new Set();
  return lengths.map((length) => {
    let best = [];
    let bestScore = Infinity;
    for (const index of indexesByLength.get(length)) {
      const card = wordsData[Math.floor(index / BANDS.length)];
      const views = seenBy.filter((s) => s.has(index)).length;
      const score = views * 100 + (index % BANDS.length) * 10 + (themes.has(card.theme) ? 1 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = [];
      }
      if (score === bestScore) best.push(index);
    }
    const index = best[Math.floor(rng() * best.length)];
    const card = wordsData[Math.floor(index / BANDS.length)];
    themes.add(card.theme);
    return { card, band: BANDS[index % BANDS.length], index };
  });
}

module.exports = { BANDS, TOTAL, decode, encode, remember, forget, pickWords };

},
gameEngine: function (module, exports, require) {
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

},
lexicon: function (module, exports, require) {
// Vocabulário dos BOTs: o que "uma pessoa comum" lembraria para cada tema.
// É bem maior que o baralho de propósito, para o BOT não adivinhar só pelo tamanho ou pela dica.
module.exports = {
  'ACADEMIA': 'BARRA JEJUM MUQUE TREINO ANILHA HALTER SUPINO ATLETA ESTEIRA HALTERE PERNADA CANSEIRA MALHADOR TANQUINHO TREINADOR INSTRUTOR ABDOMINAL REGATINHA CAMINHADA BATIMENTO COLCHONETE INSTRUTORA TREINADORA',
  'ACAMPAMENTO': 'LENHA TENDA BICHO BRASA MOSQUITO GRAVETO MATILHA MONITORA ESCOTISMO ALVORADA CAMPISTA CANTORIA LAMPARINA MACHADINHA MANTIMENTO COLCHONETE MADRUGADOR',
  'AEROPORTO': 'POUSO RADAR VISTO CABINE HANGAR MALETA ATRASO ESTEIRA TURBINA AVIADOR RASANTE COPILOTO ALTITUDE DESPACHO DECOLAGEM FUSELAGEM CARGUEIRO TRIPULANTE COMANDANTE PASSAGEIRA',
  'ANIVERSÁRIO': 'IDADE PACOTE VELHICE FESTINHA FESTEIRO EMBRULHO CONVIDADA PIPOCADA ANIMADORA DECORADOR JUVENTUDE MESADINHA FELICIDADE DECORADORA MAIORIDADE',
  'ATELIÊ': 'BUSTO PAPEL MODELO GUACHE CINZEL ESTILO PINTORA TALENTO NANQUIM TEXTURA CRIADOR PIGMENTO SOLVENTE CERAMISTA ESCULTORA PINCELADA DESENHISTA SOMBREADO TERRACOTA DOBRADURA CONTRASTE GRAVURISTA ARTESANATO CARICATURA GRAFITEIRO ENTALHADOR AZULEJARIA',
  'AVE': 'CORVO POMBA JURITI PERDIZ GRALHA CONDOR JABURU ABUTRE URUTAU BICUDO SERIEMA COTOVIA JANDAIA CARDEAL ARARINHA MARITACA ALBATROZ PATATIVA GARRINCHA JACUTINGA',
  'BANCO': 'CONTA SALDO SAQUE CREDOR FIADOR TARIFA MILHAR CALOTE MALOTE EXTRATO ASSALTO DEVEDOR PENHORA HIPOTECA COFRINHO ECONOMIA INVESTIDOR CADERNETA DUPLICATA PAGAMENTO BANQUEIRO CALOTEIRO DIVIDENDO TESOURARIA ASSALTANTE FINANCEIRA ASSINATURA CONSIGNADO',
  'BANHEIRO': 'DUCHA SAUNA PINGO VAPOR LAVABO CORTINA GOTEIRA REJUNTE DESCARGA APARELHO ESCOVINHA TOALHEIRO PAPELEIRA CHUVEIRADA',
  'BARULHO': 'GRITO BERRO MIADO CHORO RONCO ESTALO GEMIDO CHIADO MUGIDO LATIDO ZUMBIDO ASSOBIO TUMULTO RANGIDO ESTRONDO RELINCHO BADALADA GRITARIA SUSSURRO TROVOADA ALGAZARRA GARGALHADA',
  'BEBÊ': 'CHORO BANHO ARROTO MAMADA SONECA MINGAU ANDADOR DESMAME GOLFADA MORDEDOR PARTEIRA TROCADOR PLACENTA BERREIRO PEDIATRIA BARRIGUDA ULTRASSOM CHUPETINHA INCUBADORA',
  'BEIRA-MAR': 'MOLHE PORTO TANGA MAROLA MARUJO RESSACA GUARITA REMANSO SURFISTA RESTINGA CALMARIA BANHISTA COQUEIRAL AMBULANTE BARQUEIRO FAROLEIRO VERANISTA FRESCOBOL SALVAMENTO CASTELINHO BRONZEADOR',
  'BÍBLIA': 'SERVO PRAGA SALMO PECADOR CRIADOR TRAIDOR FARISEU PROFECIA CORDEIRO SEMEADOR SALVADOR LEPROSO TENTADOR APOCALIPSE EVANGELHO TESTAMENTO MANDAMENTO OLIVEIRA SAMARITANO PENTATEUCO QUARENTENA',
  'BICHINHO': 'LARVA ENXAME CASULO PICADA LACRAIA COLMEIA ZUMBIDO MOSQUITO TANAJURA FERROADA LOMBRIGA CARUNCHO PERCEVEJO GAFANHOTO VAREJEIRA BORRACHUDO MARIMBONDO TATUZINHO',
  'ANIMAL': 'CABRA PORCO BURRO TOURO POTRO LEITOA CABRITA JUMENTO BEZERRA BEZERRO NOVILHA PATINHO CARNEIRO CORDEIRO PINTINHO CACHORRO POEDEIRA GALINHOLA PORQUINHO GARROTE TIGRE ZEBRA LONTRA COELHO CAMELO GIRAFA MACACO CAVALO OVELHA BALEIA RAPOSA CORUJA JACARE ESQUILO MORCEGO LAGARTO GALINHA PINGUIM CANGURU PANTERA TUBARAO ELEFANTE CAPIVARA GOLFINHO LEOPARDO TARTARUGA CROCODILO HIPOPOTAMO',
  'BOTECO': 'PINGA PORRE TRAGO MOELA RISADA CANECO BEBUM PETISCO GARGALO RESSACA BOEMIA SERESTA TAVERNA CONVERSA TORRESMO CARTEADO BOTEQUIM SAIDEIRA AZEITONA AMENDOIM ALAMBIQUE CALABRESA GOROROBA GARGALHADA CERVEJARIA DOBRADINHA AGUARDENTE TAVERNEIRO SERESTEIRO',
  'BRIGA': 'MURRO GOLPE RIVAL BIRRA INSULTO PANCADA TUMULTO DISPUTA CONFLITO BOFETADA DESAFETO DESACATO INIMIZADE REVIDE PANCADARIA PROVOCADOR AGRESSOR XINGAMENTO',
  'BRINCADEIRA': 'PIQUE TROTE BONECO CIRANDA CASINHA FANTOCHE PARLENDA BARBANTE CASTELINHO CARROSSEL DOBRADURA CARIMBADA SOLDADINHO MOLECADA CHICOTINHO',
  'CABELO': 'COQUE MECHA CACHO CARECA TOPETE PERUCA MOICANO TINTURA PENTEADO CHAPINHA RABICHO FRANJINHA COSTELETA',
  'CAÇADA': 'PRESA TOCAIA RASTRO FLECHA ESPINGARDA ARMADILHA RIFLE CARABINA PREDADOR ESPREITA MATEIRO CARTUCHO CHUMBO',
  'CAFÉ DA MANHÃ': 'AVEIA GELEIA CEREAL PAPAIA MINGAU MELADO RICOTA COALHADA DESJEJUM EXPRESSO LEITEIRA',
  'CAIXA DE FERRAMENTAS': 'PORCA GOIVA ARAME FERRO CINZEL PRENSA SOVELA CADEADO ESMERIL VERRUMA FURADOR SILICONE SERRINHA ESTILETE CHAVEIRO MARTELETE NIVELADOR MARRETADA MARTELINHO',
  'CALENDÁRIO': 'ABRIL JUNHO JULHO SEXTA AGOSTO QUARTA QUINTA JANEIRO OUTUBRO DOMINGO FERIADO SEGUNDA SETEMBRO NOVEMBRO TRIMESTRE FEVEREIRO',
  'CARNAVAL': 'FOLIA PLUMA BAMBA BRILHO BAIANA BATUQUE ENTRUDO SAMBISTA RITMISTA DESTAQUE MARACATU BATUQUEIRO PURPURINA MASCARADO BLOQUINHO SOMBRINHA LANTEJOULA',
  'CASAMENTO': 'CASAL NOIVO ESPOSO NUBENTE CONSORTE DESQUITE PASTORAL NOIVINHA TERNINHO CELEBRANTE TESTEMUNHO CERIMONIAL FIDELIDADE CORTEJO',
  'CASTELO': 'PAJEM TOCHA ALTEZA LACAIO REINADO DUQUESA CORTEJO FIDALGO MORDOMO NOBREZA INFANTA VASSALO MARQUESA CONDESSA LINHAGEM DINASTIA HERDEIRA VISCONDE SOBERANO SUCESSOR ARQUEIRO CRIADAGEM CORTINADO MAJESTADE MONARQUIA BARONESA SENTINELA PRINCIPADO CANDELABRO IMPERATRIZ CARCEREIRO CURANDEIRO',
  'CEMITÉRIO': 'TUMBA COVEIRO FUNERAL JAZIGO CRIPTA MORTALHA DEFUNTO SEPULTURA DESPEDIDA CATACUMBA',
  'CHURRASCO': 'BRASA CARNE GRELHA FRANGO PERNIL PICANHA MAMINHA ALCATRA ABANADOR CARNEIRO CORDEIRO MAIONESE TORRESMO GRELHADO GORDURA FRALDINHA COSTELINHA VINAGRETE PAGODEIRO DOMINGO',
  'CINEMA': 'CURTA PLANO ELENCO CINEASTA CLAQUETE DIRETORA PROJETOR FILMAGEM ANIMADOR PRODUTOR FAROESTE ESTATUETA PRODUTORA FIGURANTE ESTRELATO ROTEIRISTA BILHETEIRO PROJETISTA',
  'CIRCO': 'PERNA TENDA GLOBO SALTO FOLIA JAULA PERUCA RISADA CARETA TRUQUE MALABAR CAMARIM APLAUSO DOMADORA CARAVANA SALTADOR HOLOFOTE ACROBACIA BAILARINA TRAMPOLIM MACACADA COLARINHO PIPOQUEIRO GARGALHADA AMESTRADOR',
  'CLIMA': 'ESTIO BRUMA FRENTE RAJADA UMIDADE NEVASCA CICLONE FRIAGEM GOTEIRA TEMPORAL VENDAVAL TROVOADA INVERNADA CLARIDADE ALAGAMENTO TERMOSTATO SOMBRINHA AMANHECER TEMPORADA',
  'COMPUTADOR': 'TECLA DISCO FONTE CURSOR ATALHO SISTEMA COMANDO CORRETOR CARTUCHO DISQUETE GABINETE CONECTOR PIRATARIA ADAPTADOR VENTOINHA DIGITADORA TRAVAMENTO',
  'CONTO DE FADAS': 'BEIJO CAPUZ VALSA DESEJO CABANA BONECO ALDEIA SONECA PATINHO MALDADE MOLEIRO BRUXARIA PALACETE CAMPONESA CINDERELA MARIONETE PORQUINHO FEITICEIRA CASARIO',
  'CORPO': 'PERNA PEITO GOELA TORSO GLOTE NERVO SOVACO MAMILO GENOMA MOLEIRA FALANGE CANGOTE COCURUTO TRAQUEIA ESQUELETO CARTILAGEM',
  'CORREIO': 'REMESSA LACRE POSTAL MALOTE PACOTE ENTREGA CAIXOTE EMBRULHO POSTAGEM REMETENTE ENCOMENDA MENSAGEIRO',
  'COSTURA': 'PONTO PREGA CHITA SARJA AJUSTE COLCHETE ALINHAVO FRANZIDO ARREMATE ENTRETELA AGULHEIRO TECELAGEM OVERLOQUE BASTIDOR AVIAMENTO BORDADEIRA CERZIDEIRA ALFINETADA',
  'CRIME PERFEITO': 'ROUBO GOLPE PLANO FACADA PUNHAL VENENO SANGUE MOTIVO MORDOMO DISPARO TRAMOIA RESGATE CAPANGA VINGADOR ATENTADO SUBORNO SEQUESTRO ASSASSINO CHANTAGEM FALCATRUA TESTAMENTO TESTEMUNHO',
  'DANÇA': 'TANGO SALSA PASSO POLCA RUMBA GINGA JONGO MOLEJO EMBALO CATIRA XAXADO GINGADO LAMBADA RODOPIO COLANTE POLAINA BAILADO FANDANGO REBOLADO REMELEXO GAFIEIRA BAILARINO SAPATEADO BAMBOLEIO REQUEBRADO',
  'DELEGACIA': 'FURTO ROUBO BUSCA PRESO LADRA QUEIXA SIRENE TOCAIA ALARME FLAGRA RELATO ESCRIVA VIATURA BANDIDO CAPTURA BATEDOR DETENTO POLICIAL COMPARSA GOLPISTA PATRULHA MELIANTE CRIMINOSO CASSETETE DISTINTIVO CARCEREIRO DEPOIMENTO TRAFICANTE',
  'DENTISTA': 'CANAL MOLAR CANINO LIMPEZA ENXAGUE SORRISO MORDIDA RANGIDO APARELHO INCISIVO BRUXISMO IMPLANTE RESTAURO DENTADURA ANESTESIA PORCELANA ORTODONTIA MOTORZINHO ESPELHINHO',
  'DESERTO': 'AREAL TENDA CHACAL ABUTRE SECURA OSSADA POEIRA MIRAGEM CORCOVA PLANURA QUENTURA CARAVANA CALMARIA TURBANTE MERCADOR CORCUNDA PEREGRINA TUAREGUE CAMELEIRO FORASTEIRO NOMADISMO ISOLAMENTO TAMAREIRA CAMINHANTE',
  'DOCERIA': 'CREME TRUFA JUJUBA CHURRO MARIOLA PASTILHA BALEIRO MELADO CONFEITO QUEIJADA BAUNILHA CHICLETE TORTINHA CASQUINHA GULOSEIMA DOCEIRA BOLEIRA GLICOSE AMBROSIA CAMAFEU SORVETERIA',
  'EGITO ANTIGO': 'TUMBA DEUSA PAPIRO RITUAL CHACAL ESCRIBA AMULETO ESFINGE DINASTIA PEDREIRA OBELISCO SACERDOTE SEPULTURA DIVINDADE',
  'EMOÇÃO': 'SUSTO CULPA FERVOR PRAZER SAUDOSISMO DESEJO RANCOR AGONIA ESPANTO REVOLTA VONTADE TORMENTO TIMIDEZ CHATICE CONFORTO DESPREZO DESPEITO DESANIMO CALMARIA ASSOMBRO AMARGURA DESALENTO DESAMPARO DESAGRADO ENTUSIASMO MELANCOLIA FELICIDADE NERVOSISMO DELEITE',
  'ESCRITÓRIO': 'RAMAL CARGO PAPEL FOLGA CHEFIA COLEGA EMPRESA EMPREGO AUDITOR PAPELADA ASSESSOR LEMBRETE CARTUCHO CONTADOR COPIADORA PROTOCOLO CONSULTOR DIGITADOR EXPEDIENTE ASSISTENTE TELEFONEMA PRESIDENTE',
  'ESPAÇO': 'TRAJE QUASAR PULSAR POEIRA MARCIANO INFINITO CONTAGEM METEORITO SUPERNOVA ASTRONOMIA VELOCIDADE COSMOLOGIA ESTRELATO',
  'ESPIONAGEM': 'CIFRA VIGIA AGENTE VENENO TOCAIA CAPOTE PERUCA CONTATO INTRIGA CAPANGA DELATOR SUBORNO INIMIGO TRAIDOR SUSSURRO RASTREIO CODINOME ESPREITA SABOTADOR ANONIMATO INFILTRADO DECIFRADOR EMBAIXADOR MICROFILME SEDUTORA EXPLOSIVO SABOTAGEM',
  'ESTRADA': 'CURVA POSTO TREVO DIESEL ATALHO BURACO CARONA PARADA DESVIO POEIRA CAMINHO JAMANTA LADEIRA ASFALTO DESCIDA MIRANTE COMBOIO CARRETO GUARITA GASOLINA ATOLEIRO BARRANCO FRENTISTA CAMINHADA CARRETEIRO LANCHONETE RIBANCEIRA PEDREGULHO',
  'FAMÍLIA': 'PRIMA TITIA TITIO PAPAI PROLE CASAL TUTOR ESPOSO NINHADA BISNETA MANINHO AFILHADA HERDEIRA LINHAGEM ANCESTRAL MATRIARCA PATRIARCA SOBRENOME PARENTELA IRMANDADE VOVOZINHA TATARANETO GENEALOGIA CONCUNHADO',
  'FARMÁCIA': 'TARJA DROGA FRASCO AMPOLA EFEITO TINTURA PLACEBO LAXANTE DOSAGEM ADESIVO INSULINA UNGUENTO PASTILHA CALMANTE INALADOR EMPLASTRO DROGARIA PENICILINA GARGAREJO HOMEOPATIA SUPLEMENTO ATENDENTE ANTIGRIPAL',
  'FAXINA': 'BALDE CLORO BRILHO VAPOR CESTO POEIRA ESTOPA TANQUE MANCHA SUJEIRA LIMPEZA LAVAGEM LIXEIRO GORDURA VARREDOR RESTOLHO DIARISTA VASSOURA LIMPADOR LAVADEIRA LUSTRADOR ESPANADOR AMACIANTE ALVEJANTE VARREDURA DETERGENTE INSETICIDA VASSOURADA PASSADEIRA',
  'FAZENDA': 'POTRO PORCO SEARA CASCO ARAME LEITOA CEVADA MUGIDO COLONO ESTERCO ORDENHA BEZERRO NOVILHA CAPATAZ GARROTE POCILGA VACARIA JUMENTO POLEIRO MONTARIA TROPEIRO TERREIRO CANAVIAL MILHARAL LAVRADOR PASTAGEM FORRAGEM CABRESTO CAFEZAL CHOCADEIRA CARRAPICHO TRATORISTA BOIADEIRO VAQUEJADA COMEDOURO SEMEADURA GRANJEIRO CARROCEIRO PASTOREIO',
  'FEIRA LIVRE': 'MILHO CESTO TOLDO CACHO JAMBO PIMENTA ESPIGA CAIXOTE QUITUTE ASPARGO TABULETA PECHINCHA FRUTEIRA BANANADA VERDUREIRO GARAPEIRO PASTELEIRO TOMATEIRO BANANEIRA LARANJEIRA ALCACHOFRA PIMENTEIRA JURUBEBA FREGUESA FRUTARIA',
  'FESTA JUNINA': 'MILHO CHITA PALHA PRENDA MANJAR CASADINHO NOIVINHA ESTALINHO TRANCINHA FORROZEIRO VESTIDINHO',
  'FLORESTA': 'SELVA LENHA SAGUI MORADA SOMBRA VEREDA RUGIDO RASTRO PEROBA IMBUIA TOCAIA CIPOAL MATAGAL UMIDADE MATEIRO SERINGAL ARVOREDO ANACONDA PREDADOR MADEIREIRO BICHARADA CAMUFLAGEM EXPLORADOR PALMEIRAL',
  'FOGO': 'CHAMA BRASA CINZA TOCHA QUEIMA CALDEIRA FAGULHA FORNALHA EXTINTOR LENHA QUENTURA',
  'FORNO E FOGÃO': 'CHAMA FORMA CARNE LOMBO AROMA PITADA ASSADO COZIDO CHIADO RABADA PERNIL FRITURA FRITADA FERVURA TEMPERO GUISADO CROSTA ENSOPADO GRATINADO BORBULHA CALDINHO REFOGADO MARINADA PANELADA PURURUCA ESPAGUETE DOURADINHO CALDEIRADA BACALHOADA',
  'FOTOGRAFIA': 'LENTE OLHAR CARETA MODELO BRILHO SOMBRA SORRISO RECORTE REFLEXO CLAREZA NITIDEZ MOMENTO NEGATIVO MONTAGEM DESFOQUE PANORAMA CONTRASTE REVELADOR AMPLIADOR OBTURADOR OBJETIVA DISPARADOR',
  'FRUTA': 'LICHIA BACURI SAPOTI PAPAIA TORANJA BERGAMOTA JENIPAPO GABIROBA CASTANHA ARATICUM',
  'FUGA': 'SALTO PLANO CAPUZ ATALHO ESCAPE DESVIO ABRIGO ALARME CARONA PRESSA RASTRO CAMINHO PASSADA DESPISTE CORRERIA RETIRADA ESCAPADA DESERTOR FUGITIVO BARREIRA FORAGIDO DISPARADA DEBANDADA RECAPTURA ESCAPULIDA ARROMBADOR',
  'FUTEBOL': 'CHUTE FALTA RIVAL CLUBE LANCE PASSE CRAQUE PELADA REBOTE VEXAME FRANGO GOLEADA TITULAR RETRANCA GOLEADOR CANELADA TORCEDOR BARREIRA PELADEIRO TABELINHA TORCEDORA MASSAGISTA ARTILHEIRA ARTILHARIA',
  'GEOGRAFIA': 'NORTE LESTE OESTE ESTADO RELEVO ILHOTA CAPITAL LITORAL TERRENO ALTITUDE PLANALTO LATITUDE PARALELO LONGITUDE MERIDIANO CONTINENTE',
  'GRAMÁTICA': 'VERBO CRASE FRASE VOGAL SIGLA LETRA TREMA HIATO ARTIGO PLURAL ACENTO AFIXO APOSTO IDIOMA PRONOME SUJEITO PREFIXO SUFIXO DITONGO PALAVRA DIALETO SOTAQUE CEDILHA NUMERAL ADJETIVO VOCATIVO ALFABETO SINGULAR PREDICADO CONSOANTE MASCULINO PLEONASMO INFINITIVO ORTOGRAFIA IMPERATIVO DIMINUTIVO NEOLOGISMO FEMININO',
  'GUERRA': 'TROPA FUZIL CERCO TANQUE ALIADO ATAQUE COLDRE FERIDO BATALHA GRANADA INVASOR REVOLTA GENERAL TORPEDO DISPARO BRAVURA INIMIGO CARTUCHO MORTEIRO PATRULHA CONFLITO BLINDADO COVARDIA ARTILHARIA REFUGIADO EMBOSCADA GRANADEIRO COMBATENTE BOMBARDEIO TRINCHEIRA',
  'HOSPITAL': 'LEITO PARTO DRENO SUTURA DOADOR PLASMA SANGUE TRIAGEM CATETER SOCORRO BANDAGEM PARTEIRA OBSTETRA MAQUEIRO ULTRASSOM CESARIANA INTERNADO TOMOGRAFIA SOCORRISTA MAMOGRAFIA',
  'HOTEL': 'SAUNA ANDAR VISTA QUARTO DIARISTA ESTADIA MALEIRO PERNOITE FRIGOBAR ROUPARIA MORDOMIA CONFORTO ELEVADOR COPEIRA HOSPEDEIRA CAMAREIRA DESPERTAR VERANISTA MENSAGEIRO HOSPEDARIA MANOBRISTA CAMAREIRO',
  'IGREJA': 'MISSA BISPO SANTA SALMO CLERO DEVOTO CRISMA PAPADO ABADIA INCENSO CARDEAL ROMEIRO SACRISTIA PREGADOR COROINHA QUARESMA SACERDOTE CONFESSOR CAPELINHA RELIGIOSA CATECISMO PADROEIRO EVANGELHO BENZEDEIRA SACRAMENTO PAROQUIANO CASTIDADE',
  'INSTRUMENTO': 'SURDO BUMBO GONGO CLARIM MARACA RABECA FLAUTIM REALEJO REPIQUE CORNETIM XILOFONE CASTANHOLA CONCERTINA VIOLONCELO',
  'INTERNET': 'ANEXO GRUPO CANAL VIRAL GOLPE PERFIL CURTIDA AMIZADE INVASOR CADASTRO POSTAGEM SEGUIDOR PESQUISA BUSCADOR FAVORITO ASSINANTE NAVEGADOR ALGORITMO FIGURINHA MODERADOR ANONIMATO FOFOQUEIRO',
  'JARDIM': 'BROTO ADUBO CAULE BABOSA ESTUFA CAPINA AZALEIA HIBISCO COLIBRI FLORADA CERCADO RASTELO ALFAZEMA FLORISTA CAMOMILA FLOREIRA ROSEIRAL CORTADOR CASCALHO PERGOLADO SUCULENTA PAISAGISTA BORRIFADOR',
  'JEITO DE SER': 'HUMOR MANIA CHARME PUREZA LEVEZA RUDEZA AVAREZA VAIDADE BRAVURA TALENTO FIRMEZA CARISMA OUSADIA ENERGIA BOBEIRA RIGIDEZ ALTIVEZ LERDEZA CORTESIA SENSATEZ VALENTIA MEIGUICE OTIMISMO TEIMOSIA LEALDADE HUMILDADE GENTILEZA COVARDIA SOVINICE GROSSERIA FRANQUEZA ESPERTEZA SABEDORIA FALSIDADE MALUQUICE DELICADEZA PESSIMISMO SERIEDADE SEVERIDADE',
  'JOALHERIA': 'OPALA QUILATE GRANADA CAMAFEU GARIMPO PENHOR PEDRARIA LAPIDADOR AVALIADOR BRILHANTE ENGASTE RELOJOEIRO RELOJOARIA GARIMPEIRO BIJUTERIA ABOTOADURA',
  'JORNAL': 'BANCA PAUTA RUMOR CHARGE EDITOR LEITORA TIRAGEM CENSURA RESENHA FOLHETO REDATOR CRUZADA CRONISTA IMPRENSA EXEMPLAR COLUNISTA CHARGISTA FOLHETIM ASSINANTE EDITORIAL CRUZADINHA ASSINATURA',
  'LABORATÓRIO': 'CLONE FRASCO ESTUFA PIPETA COBAIA COLETA ACHADO MISTURA PROVETA AMOSTRA REAGENTE COMPOSTO INVENTOR ANALISTA SOLVENTE CLONAGEM ELEMENTO BIOLOGIA CIENTISTA INVENTORA FILTRAGEM DESCOBERTA CENTRIFUGA ALQUIMISTA',
  'LANCHONETE': 'MISTO CHAPA COMBO FATIA FRITURA SALGADO PASTELEIRO PASTELARIA PIZZARIA MAIONESE CROQUETE REFRESCO SANDUICHE CALABRESA LARANJADA ATENDENTE ENTREGA GORDURA',
  'LIVRARIA': 'POETA PAPEL RESUMO POETISA LEITORA RESENHA CONTISTA TRILOGIA LIVREIRO CRONISTA EXEMPLAR BROCHURA CARTILHA ROMANCISTA NOVELISTA ANTOLOGIA ESCRITORA ALMANAQUE QUADRINHO CONTRACAPA AUTOAJUDA',
  'LOJA': 'TROCA MARCA BAZAR OFERTA FILIAL COMPRA TABELA PACOTE PRODUTO LETREIRO PROVADOR GARANTIA NOVIDADE FREGUESA EMBRULHO FACHADA BARGANHA CLIENTELA COMPRADOR VENDEDORA PECHINCHA ATACADISTA VAREJISTA CONSUMIDOR FORNECEDOR PROMOTORA MERCADORIA ATENDENTE',
  'LUXO': 'CAVIAR CHOFER JATINHO MORDOMO RIQUEZA LIMUSINE MORDOMIA PALACETE BRILHANTE',
  'LUZ': 'CHAMA BRASA TOCHA FULGOR BRILHO LUSTRE POENTE LAMPEJO REFLEXO CLAREZA HOLOFOTE REFLETOR PENUMBRA FAGULHA CLARIDADE LAMPARINA CANDEEIRO PIRILAMPO',
  'MAL-ESTAR': 'ENJOO SARNA BOLHA RINITE FERIDA VIROSE DENGUE FADIGA TONTURA CAXUMBA CATARRO COCEIRA DESMAIO VERRUGA SINUSITE GASTRITE CALAFRIO FRAQUEZA HEMATOMA ENXAQUECA RESFRIADO BRONQUITE TORCICOLO QUEIMADURA AMIGDALITE DESARRANJO',
  'MALA DE VIAGEM': 'FECHO VISTO POSTAL IDIOMA CADEADO TURISMO EXCESSO RODINHA FERIADO DESCANSO EXTRAVIO TRADUTORA SACOLEIRO ADAPTADOR FRASQUEIRA CHAPELEIRA HOSPEDEIRO',
  'MATEMÁTICA': 'CONTA RESTO PRISMA CATETO MATRIZ DIVISOR TABUADA UNIDADE DECIMAL TRIPLO QUARTO INFINITO EXPOENTE CONTAGEM GEOMETRIA ALGARISMO LOGARITMO QUOCIENTE NUMERADOR AMPLITUDE HIPOTENUSA ESTIMATIVA SEMIRRETA TRAPEZOIDE',
  'MENTIRA': 'FARSA BLEFE LOROTA BALELA ENGANO TRAMOIA INTRIGA EXAGERO PRETEXTO FARSANTE DESCULPA FINGIDOR FALSIDADE FALCATRUA GOLPISTA FINGIMENTO TRAPACEIRO',
  'MESA DE JOGO': 'BINGO TRUCO NAIPE SUECA BLEFE PONTO APOSTA RODADA TRINCA VALETE BURACO CASSINO PALPITE JOGADOR SORTEIO CARTELA CURINGA MANILHA CARTEADO PARCEIRO JOGATINA DESCARTE CANASTRA APOSTADOR PONTUADOR PASSATEMPO ENXADRISTA TRAPACEIRO',
  'MODA': 'CINTA SALTO MALHA LISTRA ESTILO CROQUI DECOTE MODELO JAPONA BUTIQUE ESTAMPA COSTUREIRO MINISSAIA ESTILISTA CASIMIRA CAMBRAIA CAMISETE ROUPEIRO OMBREIRA COLARINHO ALGIBEIRA SAPATARIA CAMISARIA GABARDINE JARDINEIRA VITRINISTA LANTEJOULA',
  'MONTANHA': 'MORRO ROCHA CABRA RAPEL SUBIDA PENEDO CONDOR EREMITA LADEIRA DESCIDA FRIAGEM MIRANTE DECLIVE ALTITUDE VERTIGEM VERTENTE SERRANIA PEDREIRA CUMEEIRA ALPINISTA AVALANCHE ESCALADOR ESQUIADOR PEDREGULHO',
  'MUSEU': 'BUSTO VIGIA QUADRO ACERVO ACHADO CURADOR ESFINGE CULTURA RARIDADE PEDESTAL ARTEFATO MONITORA ORIGINAL DOCUMENTO VISITANTE EXPOSITOR ESQUELETO CURADORIA PERGAMINHO DINOSSAURO MACHADINHA PORCELANA',
  'MÚSICA CLÁSSICA': 'TENOR SONATA SOPRANO REGENTE MINUETO BARROCO CORISTA NOTURNO SINFONIA PIANISTA HARPISTA QUARTETO QUINTETO CONTRALTO FLAUTISTA MAESTRINA COMPOSITOR VIOLINISTA',
  'NAMORO': 'BEIJO BRIGA CASAL DENGO CUPIDO FLERTE XAVECO AMANTE PAQUERA CANTADA APELIDO CHAMEGO TRAIDOR SELINHO BEIJOCA AMASSO JANTAR ENCONTRO DESCULPA CONQUISTA COMPANHIA AFINIDADE ROMANTISMO ROMPIMENTO GALANTEIO PAQUERADOR GALANTERIA CAVALHEIRO',
  'NAVEGAR': 'CASCO QUILHA CALADO MARUJO GALERA FRAGATA MARINHA GRUMETE TORMENTA CARAVELA ESQUADRA BOMBORDO TIMONEIRO ESCOTILHA ALMIRANTE MARUJADA GONDOLEIRO CORRENTEZA VELEJADOR REBOCADOR ESTALEIRO PETROLEIRO CARGUEIRO TRAINEIRA CAPITANIA',
  'NOITE DE TERROR': 'SUSTO GRITO TUMBA VULTO TREVA BERRO GARRA SOMBRA CRIPTA SANGUE MONSTRO ARREPIO COVEIRO CAVEIRA FUNERAL VAMPIRA ALARIDO RANGIDO MORTALHA PESADELO CRIATURA ASSOMBRO CALAFRIO CARRASCO CATACUMBA EXORCISTA ESQUELETO SEPULTURA ASSASSINO MOTOSSERRA MACHADADA GARGALHADA VAMPIRISMO',
  'OBRA': 'PRUMO BRITA LAJOTA MESTRE TAPUME ENTULHO REBOQUE TERRENO REFORMA GRANITO MARQUISE LADRILHO GESSEIRO SERVENTE CARRIOLA PILASTRA CAPACETE MEZANINO CUMEEIRA CASCALHO GUINDASTE ESTRUTURA CONSTRUTOR EMPREITADA ALVENARIA DEMOLIDOR CALCETEIRO AZULEJISTA MARMORARIA BRITADEIRA TERRAPLENO',
  'OFICINA': 'BIELA CUSTO CHASSI CALOTA SUCATA REPARO TANQUE ENGATE LATARIA GUINCHO REBOQUE SUPORTE RETOQUE ESTOPA ELEVADOR CONSERTO GARANTIA VAZAMENTO TAPECEIRO FUNILEIRO MARTELINHO CARROCERIA ACABAMENTO',
  'OLIMPÍADA': 'DARDO TOCHA DISCO SALTO FLECHA ATLETA JUDOCA GINASTA NADADOR LUTADOR RECORDE TORNEIO LARGADA CICLISTA ARQUEIRA ESTAFETA NADADORA BASQUETE HANDEBOL PATINADOR VELOCISTA CORREDORA ARREMESSO TRIATLETA RECORDISTA PATINADORA TRAMPOLIM COMPETIDOR ESGRIMISTA',
  'PADARIA': 'FATIA CROSTA BISNAGA BRIOCHE CONFEITO MIGALHA FORNALHA FORNEIRO GERGELIM CENTEIO SALGADO MASSEIRA ENROLADO',
  'PESCARIA': 'PEIXE CARPA TRUTA BAGRE ESCAMA TAINHA ENGODO CHUMBO TRALHA PEIXADA FISGADA REPRESA LAMBARI MOLUSCO PINTADO SURUBIM MERLUZA MENTIRA BARRANCO PESQUEIRO NADADEIRA BARBATANA MALHADEIRA RIBANCEIRA',
  'PIRATA': 'SAQUE ADAGA ROUBO PATIFE CATIVO CAOLHO CAVEIRA PERNETA RIQUEZA MALDADE ESPADIM RESGATE CARIBE MOSQUETE PILHAGEM GARRUCHA MALFEITOR ABORDAGEM CIMITARRA SAQUEADOR EMBOSCADA ESPADACHIM CANHONEIRO TRAPACEIRO AMOTINADO',
  'POLÍTICA': 'GREVE VERBA PLEITO ORADOR DECRETO ELEITOR SENADOR GOVERNO PARTIDO MANDATO DITADOR TRIBUNA REFORMA PREFEITO MINISTRO DEPUTADO DITADURA PROTESTO SUPLENTE DISCURSO GABINETE CONCHAVO CONGRESSO CAMPANHA SENADORA PREFEITA EMBAIXADA CANDIDATO PASSEATA GOVERNADOR PLEBISCITO PARLAMENTO CIDADANIA DEMOCRACIA PRESIDENTE ELEITORADO MILITANTE',
  'PRÉ-HISTÓRIA': 'CLAVA TRIBO LASCA MAMUTE ALDEIA FAGULHA COLETOR PREDADOR COLETORA ANCESTRAL ESCAVADOR DESCOBERTA MACHADINHA DINOSSAURO',
  'PRISÃO': 'GRADE VIGIA BANDO PRESO VISITA DELITO DETENTO GUARITA CASTIGO INDULTO SOLTURA RESGATE CADEADO DETENTOR FORAGIDO FUGITIVO CHAVEIRO CATIVEIRO ALAMBRADO CONDENADO LIBERDADE SENTINELA CARCEREIRO',
  'PROFISSÃO': 'OLEIRO PINTORA TAXISTA LIXEIRO PADEIRA FERREIRO TATUADOR CORRETOR MANICURE LEILOEIRO ENGRAXATE MASSAGISTA RELOJOEIRO DESENHISTA CAMAREIRA MAQUIADOR FRENTISTA',
  'QUARTEL': 'MAJOR TOQUE FARDA CADETE RANCHO DIVISA TREINO CORONEL TENENTE RECRUTA PATENTE MILITAR CASERNA BRIGADA COMANDO SARGENTO REGIMENTO ARMAMENTO ALMOXARIFE ALVORADA MARECHAL BRIGADISTA ALOJAMENTO SUBTENENTE INFANTARIA FARDAMENTO CORNETEIRO DISCIPLINA COMANDANTE SENTINELA',
  'QUARTO': 'RONCO COLCHA FRONHA SONECA BOCEJO PELEGO COBERTA CORTINA EDREDOM ROUPEIRO PESADELO PENUMBRA DESORDEM SONHADOR LAMPARINA ACOLCHOADO COLCHONETE DORMINHOCO',
  'RESTAURANTE': 'CONTA ESPERA JANTAR TALHER ASSADO COZIDO CANTINA PETISCO PICANHA ENTRADA TEMPERO COPEIRA FERVURA FAQUEIRO AMBIENTE GRELHADO ESPAGUETE MANOBRISTA',
  'RINGUE': 'GOLPE MURRO GONGO RIVAL MANOPLA NOCAUTE ASSALTO LUTADOR DESAFIO PESAGEM ESQUIVA BOXEADOR CRUZADO REVANCHE CONTAGEM BANDAGEM PUGILISTA PUGILISMO TREINADOR HEMATOMA DESAFIANTE',
  'RIO': 'LEITO CURVA BARRO SEIXO CANAL FLUXO CAPIM DELTA MARGEM CAUDAL REPRESA RIBEIRA MARRECA REMANSO JUSANTE BARRANCO CASCALHO AFLUENTE VERTENTE CORREDEIRA CORRENTEZA PINGUELA LAVADEIRA RIBANCEIRA REDEMOINHO',
  'RODEIO': 'LOMBO COICE ARENA TOURO TROTE TOMBO QUEDA BUFADA GALOPE PATADA CHIFRE ARREIO ESPORA CHICOTE RABICHO SELARIA CORCOVA PEONADA MONTADOR RELINCHO TOUREIRO CHIFRADA FERRADURA CAVALGADA',
  'SALA DE AULA': 'TEXTO TESTE CURSO DITADO MESTRE ESTUDO ENSINO QUADRO TABUADA GINCANA CANTINA CHAMADA LEITURA CALOURO CASTIGO CARTILHA ALFABETO GABARITO PESQUISA VETERANO CADERNETA LANCHEIRA LAPISEIRA INTERVALO DISCIPLINA ORIENTADOR VESTIBULAR',
  'SALA DE ESTAR': 'LUSTRE VISITA QUADRO REDOMA LAMBRI ENCOSTO CARPETE VITROLA CORTINA DESCANSO PERSIANA ALMOFADA ARANDELA ASSOALHO ESTOFADO CINZEIRO CONFORTO CONVERSA CONTROLE DECORADOR ESTATUETA CANDEEIRO ACONCHEGO QUADRINHO CORTINADO REVISTEIRO',
  'SALÃO DE BELEZA': 'MECHA CREME TOPETE PERUCA APLIQUE TINTURA NAVALHA ACETONA LAVAGEM CHAPINHA MANICURE PENTEADO CONVERSA CABELEIRA DEPILADORA BARBEARIA PERMANENTE MODELADOR MAQUIADOR ALISAMENTO FRANJINHA MAQUIADORA',
  'SHOW': 'GRADE FAIXA TIETE CANTORA TUMULTO SOLISTA ENTRADA CAMARIM APLAUSO CANTORIA CAMBISTA ESTRONDO GRITARIA HOLOFOTE ROQUEIRO TIETAGEM PALANQUE BATERISTA VOCALISTA',
  'SUPERMERCADO': 'CESTA LISTA CUPOM VALOR GRANEL OFERTA FIAMBRE AMOSTRA PRODUTO VALIDADE EMBUTIDO REPOSITOR VASILHAME ESTOQUISTA EMBALADOR DEGUSTADOR DETERGENTE',
  'SUPERSTIÇÃO': 'TREVO PRAGA BRUXO AGOURO VIDENTE AMULETO MANDINGA BRUXARIA FERRADURA CARTOMANTE BENZEDEIRA CURANDEIRO',
  'TEATRO': 'PONTO FARSA TRUPE COXIA LEQUE GESTO ELENCO PAPEL CORTINA TABLADO OPERETA CAMARIM APLAUSO TALENTO FALSETE BASTIDOR FANTOCHE DIRETORA MAQUIADOR FIGURANTE IMPROVISO PANTOMIMA CORTINADO MARIONETE TEMPORADA BILHETEIRO ROTEIRISTA COMEDIANTE CENOGRAFIA SAPATEADO COMPANHIA',
  'TELEVISÃO': 'CANAL PAUTA SINAL DOMINGO VINHETA REPRISE CALOURO CONTROLE NOVELISTA COMERCIAL NOVELEIRO TELEJORNAL JORNALISMO PROPAGANDA HUMORISTA',
  'TEMPERO': 'LOURO SALSA SABOR GOSTO AROMA ARDOR PITADA AZEITE URUCUM ALECRIM COMINHO COLORAU TOMILHO VINAGRE AMARGOR AZEDUME GENGIBRE MARINADA SALMOURA MAIONESE MANJERONA CARDAMOMO MALAGUETA CONDIMENTO ESPECIARIA VINAGRETE PIMENTEIRO',
  'TRÂNSITO': 'RADAR SINAL FAIXA PRESSA FUSCA BALIZA FISCAL DESVIO CARONA SIRENE FREADA PARADA BURACO BUEIRO CICLISTA CONDUTOR ARRANQUE INFRATOR ROTATIVA BUZINADA GUINCHO TAXISTA ASFALTO ESTRESSE MOTOQUEIRO VELOCIDADE FLANELINHA BATEDOR',
  'TREM': 'CARGA FERRO VAPOR ACENO TRILHO CABINE ENGATE CANCELA COMBOIO TRAJETO CALDEIRA VAGONETE VIAJANTE FERROVIA DORMENTE FOGUISTA DESPEDIDA PASSAGEIRA BILHETEIRO MAQUINISTA',
  'TRIBUNAL': 'CULPA APELO MANDADO DEFESA JURADA PERITO RELATOR LIMINAR JURISTA LEGISTA ACORDO DEFENSOR ACUSADOR BACHAREL DEPOENTE PROMOTORA ADVOGADA VEREDICTO PENALISTA JURAMENTO PROMOTORIA PROCURADOR MAGISTRADO TESTEMUNHO DEPOIMENTO',
  'TRUQUE DE MÁGICA': 'POMBA ENGANO GAIOLA ESPANTO CADEADO HIPNOSE APLAUSO DESTREZA AJUDANTE ESCAPISTA ARTIMANHA HIPNOTISMO ASSISTENTE HABILIDADE',
  'UTENSÍLIO': 'COIFA BACIA FORMA TALHER PALITO SALEIRO SOPEIRA FURADOR LEITEIRA MOLHEIRA CALDEIRA AMASSADOR SALADEIRA PALITEIRO CUSCUZEIRA FARINHEIRA BATEDOR MOEDEIRA AFIADOR SORVETEIRA',
  'VELHO OESTE': 'DUELO TOTEM FORTE FORCA XERIFE RANCHO COLDRE PEPITA APACHE FLECHA ESPORA MANADA GALOPE ARREIO GATILHO PISTOLA CHARUTO DINAMITE PRADARIA CARABINA TIROTEIO CARAVANA DESAFORO FERRADURA RANCHEIRO MINERADOR PISTOLEIRO JUSTICEIRO BANDOLEIRO FORASTEIRO RECOMPENSA GARIMPEIRO ASSALTANTE',
  'VETERINÁRIO': 'BANHO CAUDA PERSA CADELA MIADO LATIDO GAIOLA FILHOTE COLEIRA FOCINHO GATINHO PETISCO TOSADOR PELAGEM CACHORRO BULDOGUE LABRADOR ADESTRADOR FOCINHEIRA PASSARINHO',
  'VIDEOGAME': 'COMBO PAUSA JOGADA ATALHO CONSOLE JOGADOR DESAFIO TORNEIO MANOPLA RECORDE CONTROLE CARTUCHO BATALHA TIROTEIO CAMPANHA LABIRINTO SIMULADOR FLIPERAMA ARMADILHA EMULADOR ESTRELINHA'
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
// clues: quantas pistas do colega precisam estar na mesa antes de Sintonizar (letras abertas, cartas da Varredura, erros e dica)
// slip: chance de escolher a 2ª melhor jogada (erro "humano") · recall: fração do vocabulário que o BOT lembra
// attention: fração das pistas de cubos que o BOT realmente cruza de cabeça, como uma pessoa
// insight: a partir de que fração de letras abertas ele começa a "enxergar" a palavra ao Sintonizar [começa, sempre];
// antes disso palpita só pela posição em que a letra costuma aparecer
const LEVELS = {
  iniciante: { decodeAt: 0.7, minShown: 0.6, tuneAt: 0.36, clues: 6, slip: 0.4, recall: 0.55, attention: 0.35, insight: [0.22, 0.88] },
  normal: { decodeAt: 0.55, minShown: 0.55, tuneAt: 0.26, clues: 6, slip: 0.3, recall: 0.75, attention: 0.45, insight: [0.15, 0.82] },
  experiente: { decodeAt: 0.55, minShown: 0.5, tuneAt: 0.26, clues: 6, slip: 0.12, recall: 0.9, attention: 0.7, insight: [0.18, 0.86] }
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

// Em que casas cada letra costuma cair, por tamanho de palavra: a noção geral de português de qualquer pessoa
const HABIT = {};
for (const word of VOCABULARY.keys()) {
  const table = (HABIT[word.length] = HABIT[word.length] || Array.from({ length: word.length }, () => ({})));
  [...word].forEach((c, i) => { table[i][c] = (table[i][c] || 0) + 1; });
}

// Número fixo de 0 a 1 para cada coisa, durante a partida inteira
function chance(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

// O que cada BOT "não lembrou" nesta partida (fixo durante o jogo)
const remembers = (seed, word, recall) => chance(seed + word) < recall;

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

function tuneOptions(view, table, seed, level) {
  const options = [];
  const scanned = view.scanSlots.filter(Boolean).length;
  for (const { rack, words, shown } of table) {
    const opened = rack.slots.slice(0, rack.length).filter((s) => s.type !== 'empty').length;
    const ready = scanned + opened + rack.misses.length + (rack.hintRevealed ? 2 : 0) >= level.clues;
    for (const slot of view.scanSlots) {
      if (!slot || !(slot.cubes[rack.id] > 0)) continue;
      const open = [];
      for (let i = 0; i < rack.length; i++) {
        if (rack.slots[i].type === 'letter' || rack.misses.some((m) => m.pos === i && m.letter === slot.letter)) continue;
        if (rack.slots[i].type === 'marker' && VOWELS.includes(slot.letter) !== (rack.slots[i].marker === 'VOGAL')) continue;
        open.push(i);
      }
      // quanto mais letras abertas (e com a dica), maior a chance de ter uma palavra em mente
      const [from, to] = level.insight;
      const sees = words.length > 0 && chance(`${seed}${rack.id}?${slot.letter}`) < (shown - from) / (to - from);
      const habit = open.map((pos) => (1 + (HABIT[rack.length][pos][slot.letter] || 0)) * (0.6 + 0.8 * chance(`${seed}${rack.id}${slot.letter}${pos}`)));
      const total = habit.reduce((a, b) => a + b, 0);
      for (const pos of open) {
        const p = sees ? share(words, (w) => w[pos] === slot.letter) : (slot.cubes[rack.id] * habit[open.indexOf(pos)]) / total;
        options.push({ rackId: rack.id, letter: slot.letter, pos, p: Math.min(1, p), ready });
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
  const has = (id) => me.specialists.some((s) => s.id === id && !s.used);
  for (const { id: specialistId } of me.specialists.filter((s) => !s.used)) {
    const hardest = table.slice().sort((a, b) => b.words.length - a.words.length)[0];
    let payload = null;
    if (specialistId === 'oficial' && view.signal <= 2) payload = {};
    else if (specialistId === 'linguista' && view.signal < view.signalCeiling) payload = {};
    else if ((specialistId === 'detectora' || specialistId === 'espia') && view.turnNumber > 2 && hardest) payload = { targetRackId: hardest.rack.id };
    else if (specialistId === 'decifradora' && view.turnNumber > 2) {
      const useful = Array.from({ length: 10 }, (_, pos) => ({ pos, n: table.filter((t) => pos < t.rack.length && t.rack.slots[pos].type === 'empty').length }))
        .sort((a, b) => b.n - a.n)[0];
      if (useful.n > 0) payload = { position: useful.pos };
    }
    if (payload) {
      const res = engine.activateFreeSpecialist(state, player.id, { ...payload, specialistId });
      if (res.ok) return { result: res };
    }
  }

  // 1. Decodificar, quando tem segurança
  const sure = table
    .filter((t) => t.best && t.certainty >= level.decodeAt && t.shown >= level.minShown)
    .sort((a, b) => b.certainty - a.certainty || b.shown - a.shown)[0];
  if (sure) return { decode: { rackId: sure.rack.id, word: sure.best } };

  // 2. Sintonizar, quando a chance compensa
  const tunes = tuneOptions(view, table, seed, level);
  const safe = tunes.filter((t) => t.ready); // com pouca informação na mesa, o BOT prefere a Varredura
  const best = pick(safe, level, rng);
  if (best && best.p >= level.tuneAt) {
    const res = engine.actionSintonizar(state, player.id, { targetRackId: best.rackId, letter: best.letter, positions: [best.pos] });
    if (res.ok) return { result: res };
  }
  if (best && has('validador')) {
    const second = safe.find((t) => t.rackId === best.rackId && t.letter === best.letter && t.pos !== best.pos);
    if (second && best.p + second.p >= level.tuneAt) {
      const res = engine.actionSintonizar(state, player.id, { targetRackId: best.rackId, letter: best.letter, positions: [best.pos, second.pos], useValidador: true });
      if (res.ok) return { result: res };
    }
  }

  // 3. Varredura
  const plays = varreduraOptions(view, table, myRacks, hand);
  const chosen = pick(plays, level, rng);
  // com letra ruim na mão, um Sintonizar razoável vale mais
  if (chosen && !(chosen.score < 0 && safe[0] && safe[0].p >= 0.34)) {
    const play = { cardId: chosen.cardId, slotIndex: chosen.slotIndex, chosenVowel: chosen.chosenVowel };
    if (has('tecnico') && chosen.risk > 0.15) {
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
const { DIFFICULTIES, SPECIALISTS, PLAYER_COLORS } = require('./data/constants');

const AWAY_MS = 180000; // minimizou o jogo ou ficou sem internet: o lugar espera antes de o BOT assumir
const { remember, forget } = require('./wordDeck');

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

  createOnlineRoom(socketId, { playerName, difficulty = 'medio', specialistMode = 'aleatorio', played = '' }) {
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
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio',
        botLevel: 'normal'
      },
      lobbyPlayers: [host],
      game: null,
      chat: [],
      chatSeq: 0,
      played: { P1: played }, // histórico de palavras de cada pessoa (ver wordDeck.js)
      lastActivity: Date.now()
    };

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId });
    return { ok: true, room, playerId, sessionToken };
  }

  createLocalRoom(socketId, { playerNames, difficulty = 'medio', specialistMode = 'aleatorio', played = '', specialistIds = [], specialistIds2 = [], specialistIds3 = [], colorIds = [], bots = [], botLevel = 'normal', solo = false }) {
    this.cleanupStaleRooms();
    this.leaveRoom(socketId); // começar outra partida encerra a anterior
    const names = Array.isArray(playerNames) ? playerNames : [];
    const count = solo ? 1 : Math.min(6, Math.max(2, names.length || 3));
    const code = this.generateCode();
    const sessionToken = this.generateToken();

    const lobbyPlayers = [];
    const validSpec = (id) => (SPECIALISTS.some((s) => s.id === id) ? id : null);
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
        specialistId: validSpec(specialistIds[i]),
        specialistId2: validSpec(specialistIds2[i]), // só vale em 2 jogadores (um por palavra) e no solo
        specialistId3: validSpec(specialistIds3[i]) // só no solo
      });
    }

    const room = {
      code,
      mode: 'local',
      hostId: 'P1',
      ownerSocketId: socketId,
      settings: {
        difficulty: DIFFICULTIES[difficulty] ? difficulty : 'medio',
        specialistMode: specialistMode === 'manual' ? 'manual' : 'aleatorio',
        botLevel: LEVELS[botLevel] ? botLevel : 'normal',
        solo: !!solo
      },
      lobbyPlayers,
      game: null,
      chat: [],
      chatSeq: 0,
      played: { P1: played }, // histórico de palavras de cada pessoa (ver wordDeck.js)
      lastActivity: Date.now()
    };

    this.deal(room);

    this.rooms.set(code, room);
    this.socketToRoom.set(socketId, { code, playerId: 'P1' });
    return { ok: true, room, playerId: 'P1', sessionToken };
  }

  joinOnlineRoom(socketId, { code, playerName, sessionToken, played = '', deviceId = null }) {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room) return { ok: false, error: `Sala "${cleanCode}" não encontrada.` };
    if (room.mode !== 'online') return { ok: false, error: 'Esta sala está em modo local.' };

    const sameName = this.sanitizeName(playerName, '').toLowerCase();
    if ((room.banned || []).some((b) => (b.deviceId && deviceId ? b.deviceId === deviceId : b.name === sameName))) {
      return { ok: false, error: 'O anfitrião expulsou você desta sala.' };
    }
    room.lastActivity = Date.now();

    // Check reconnection via sessionToken
    let existing = sessionToken ? room.lobbyPlayers.find((p) => p.sessionToken === sessionToken) : null;
    // quem saiu volta só com o código: o jogo reconhece o aparelho ou, em outro aparelho, o codinome
    if (!existing && room.game) {
      existing = room.lobbyPlayers.find((p) => deviceId && p.deviceId === deviceId && p.id !== room.hostId && (!p.bot || p.standIn))
        || room.lobbyPlayers.find((p) => sameName && p.standIn && p.name.toLowerCase() === sameName);
      if (existing) existing.sessionToken = this.generateToken();
    }
    {
      if (existing) {
        if (existing.socketId) this.socketToRoom.delete(existing.socketId); // aba antiga
        this.comeBack(room, existing);
        existing.deviceId = deviceId;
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
      return { ok: false, error: 'A partida já começou. Para voltar ao seu lugar em outro aparelho, use o mesmo codinome de antes.' };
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
      deviceId,
      socketId,
      connected: true,
      colorId: PLAYER_COLORS.find((c) => !room.lobbyPlayers.some((p) => p.colorId === c.id)).id,
      specialistId: null
    };

    room.lobbyPlayers.push(player);
    room.played = { ...room.played, [playerId]: played };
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
    addLog(room.game, 'alert', graceMs
      ? `${lp.name} está fora do jogo. O lugar fica guardado por até ${Math.round(graceMs / 60000)} minutos; depois um BOT assume.`
      : `${lp.name} saiu. Um BOT assume o lugar até voltar.`);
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

  // O anfitrião expulsa uma pessoa. Na sala de espera o lugar fica vago;
  // com a partida em andamento um BOT assume até o fim, e a pessoa não pode voltar.
  kickPlayer(socketId, targetId) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.mode !== 'online' || room.hostId !== playerId) return { ok: false, error: 'Apenas o anfitrião pode expulsar.' };
    const lp = room.lobbyPlayers.find((p) => p.id === targetId);
    if (!lp || lp.id === playerId || (lp.bot && !lp.standIn)) return { ok: false, error: 'Este agente não pode ser expulso.' };

    const kickedSocket = lp.socketId;
    if (kickedSocket) this.socketToRoom.delete(kickedSocket);
    room.banned = [...(room.banned || []), { deviceId: lp.deviceId || null, name: lp.name.toLowerCase() }];
    room.lastActivity = Date.now();

    if (!room.game) {
      room.lobbyPlayers = room.lobbyPlayers.filter((p) => p !== lp);
      return { ok: true, room, kickedSocket };
    }
    addLog(room.game, 'alert', `O anfitrião expulsou ${lp.name}. Um BOT joga no lugar.`);
    if (room.game.decodePreview?.playerId === lp.id) room.game.decodePreview = null;
    Object.assign(lp, { bot: true, standIn: true, botFrom: 0, socketId: null, sessionToken: null });
    this.syncStandIns(room);
    // deixa de ser uma ausência: agora o lugar é do BOT
    lp.name = room.game.players.find((p) => p.id === lp.id).name;
    Object.assign(lp, { standIn: false, kicked: true, connected: true });
    room.game.players.find((p) => p.id === lp.id).connected = true;
    return { ok: true, room, kickedSocket };
  }

  // Antes do nome: ⏳ quem está fora e ainda tem o lugar guardado; 🤖 quem está sendo jogado pelo BOT
  syncStandIns(room) {
    const sign = (lp) => (!lp.standIn ? '' : lp.botFrom > Date.now() ? '⏳ ' : '🤖 ');
    const mark = (text, lp) => sign(lp) + String(text).replace(/^(🤖|⏳) (?=.)/u, '');
    for (const lp of room.lobbyPlayers) {
      if (lp.bot && !lp.standIn) continue; // BOT adicionado pelo anfitrião já tem o nome dele
      const gp = room.game.players.find((p) => p.id === lp.id);
      if (!gp) continue;
      gp.name = mark(gp.name, lp);
      gp.connected = !lp.standIn;
      for (const r of room.game.racks) if (r.ownerId === lp.id) r.label = mark(r.label, lp);
    }
  }

  leaveRoom(socketId) {
    const info = this.socketToRoom.get(socketId);
    if (!info) return null;
    this.socketToRoom.delete(socketId);
    const room = this.rooms.get(info.code);
    if (!room) return null;
    room.lastActivity = Date.now();

    if (room.mode === 'local') {
      this.rooms.delete(room.code); // sem isto os BOTs seguiriam jogando a partida abandonada
      return { roomDeleted: true, code: info.code };
    }
    if (room.hostId === info.playerId) {
      // o anfitrião saiu: a sala acaba para todos
      const closedSockets = room.lobbyPlayers.filter((p) => p.id !== info.playerId && p.socketId).map((p) => p.socketId);
      closedSockets.forEach((id) => this.socketToRoom.delete(id));
      this.rooms.delete(room.code);
      const playing = !!room.game && !['won', 'lost'].includes(room.game.phase);
      return { roomDeleted: true, code: info.code, closedSockets, playing };
    }
    if (!room.game) {
      room.lobbyPlayers = room.lobbyPlayers.filter((p) => p.id !== info.playerId);
    } else {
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
        this.standIn(room, lp, AWAY_MS);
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
    return room.lobbyPlayers.filter((p) => p.bot && !(p.botFrom > Date.now())).map((p) => p.id);
  }

  runBots(room) {
    if (!room.game) return null;
    this.syncStandIns(room);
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
    const owner = room.lobbyPlayers.find((p) => p.id !== playerId && p.colorId === colorId);
    if (owner && !owner.bot) return { ok: false, error: 'Outro agente já escolheu esta cor.' };
    me.colorId = colorId;
    if (owner) {
      // o BOT cede a cor e pula para a próxima livre (com a mesa cheia, sobra a que a pessoa deixou)
      const ids = PLAYER_COLORS.map((c) => c.id);
      const from = ids.indexOf(colorId);
      const next = [...ids.slice(from + 1), ...ids.slice(0, from)];
      owner.colorId = next.find((id) => !room.lobbyPlayers.some((p) => p !== owner && p.colorId === id));
    }
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  // second: o especialista da segunda palavra, que só existe em 2 jogadores
  selectLobbySpecialist(socketId, specialistId, second = false) {
    const ctx = this.getSocketContext(socketId);
    if (!ctx) return { ok: false, error: 'Você não está em uma sala.' };
    const { room, playerId } = ctx;
    if (room.game) return { ok: false, error: 'A partida já começou.' };
    const me = room.lobbyPlayers.find((p) => p.id === playerId);
    if (!me) return { ok: false, error: 'Jogador não encontrado.' };
    const key = second ? 'specialistId2' : 'specialistId';
    const pair = room.lobbyPlayers.length === 2;

    if (specialistId === null || specialistId === '') {
      me[key] = null;
      return { ok: true, room };
    }
    if (!SPECIALISTS.some((s) => s.id === specialistId)) {
      return { ok: false, error: 'Especialista inválido.' };
    }
    if (pair && me[second ? 'specialistId' : 'specialistId2'] === specialistId) {
      return { ok: false, error: 'Você já escolheu este especialista para a outra palavra.' };
    }
    if (room.lobbyPlayers.some((p) => p.id !== playerId && (p.specialistId === specialistId || (pair && p.specialistId2 === specialistId)))) {
      return { ok: false, error: 'Outro agente já escolheu este especialista.' };
    }
    me[key] = specialistId;
    room.lastActivity = Date.now();
    return { ok: true, room };
  }

  // Cria a partida com palavras que ninguém da mesa jogou e já as anota no histórico de cada pessoa
  deal(room) {
    const people = room.lobbyPlayers.filter((p) => !p.bot || p.standIn).map((p) => p.id);
    const played = room.played || {};
    room.game = createGameState({
      players: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        colorId: p.colorId,
        specialistId: p.specialistId,
        specialistId2: p.specialistId2,
        specialistId3: p.specialistId3,
        connected: p.connected
      })),
      difficulty: room.settings.difficulty,
      specialistMode: room.settings.specialistMode,
      solo: !!room.settings.solo,
      histories: people.map((id) => played[id])
    });
    const dealt = room.game.racks.map((r) => r.wordIndex);
    room.played = Object.fromEntries(people.map((id) => [id, remember(played[id], dealt)]));
  }

  // O navegador guarda este histórico. As palavras ainda secretas só entram quando a pessoa pode vê-las;
  // o anfitrião recebe tudo de uma vez, porque é o navegador dele que sorteia a próxima partida.
  playedBy(room, playerId) {
    const mine = room.played?.[playerId];
    if (!mine || !room.game) return null;
    if (playerId === room.hostId) return mine;
    const over = room.game.phase === 'won' || room.game.phase === 'lost';
    return forget(mine, room.game.racks.filter((r) => !over && !r.decoded && r.ownerId !== playerId).map((r) => r.wordIndex));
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

    this.deal(room);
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
      if (nextSettings.specialistMode === 'aleatorio' || nextSettings.specialistMode === 'manual') {
        room.settings.specialistMode = nextSettings.specialistMode;
      }
    }
    this.deal(room);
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
    room.lobbyPlayers = room.lobbyPlayers.filter((p) => !p.kicked); // na sala de espera o lugar fica vago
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
      played: this.playedBy(room, playerId),
      lobbyPlayers: room.lobbyPlayers.map((p) => ({
        id: p.id,
        name: p.name,
        connected: p.connected,
        bot: !!p.bot,
        standIn: !!p.standIn,
        colorId: p.colorId,
        specialistId: p.specialistId,
        specialistId2: p.specialistId2 || null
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
  const SETUP_SPLASH = 3400; // duração do letreiro "Preparação" (announcePhase, em main.js)

  // Preparação: o 1º BOT revela 1,5 s depois que o letreiro sai; os outros, um de cada vez, em ritmo de gente
  function setupPause(game) {
    const first = game.startedAt + SETUP_SPLASH + 1500 - Date.now();
    return Math.max(first, 600 + Math.round(Math.random() * 700));
  }

  function botPause(room, events) {
    if (room.game.phase === 'setup_reveal') return setupPause(room.game);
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
      return 3000;
    }
    if (types.has('initial_revealed')) return 700;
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
      if (res) return emitRoomState(room, res.events);
      // nada a jogar agora: acorda quando acabar o tempo de quem está fora
      const ends = room.lobbyPlayers.filter((p) => p.bot && p.botFrom > Date.now()).map((p) => p.botFrom);
      if (ends.length) room.botTimer = setTimeout(() => { room.botTimer = null; emitRoomState(room); }, Math.min(...ends) - Date.now() + 50);
    }, botPause(room, relevant));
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
    'lobby:specialist': (id, p) => roomManager.selectLobbySpecialist(id, p.specialistId ?? null, !!p.second),
    'room:kick': (id, p) => roomManager.kickPlayer(id, p.playerId),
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
      for (const id of res?.closedSockets || []) send(id, 'room:closed', { code: res.code, playing: res.playing });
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
      if (event === 'room:kick') {
        restartBots(res.room);
        if (res.kickedSocket) send(res.kickedSocket, 'room:kicked', { code: res.room.code });
      }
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
  window.INTERCEPTE_META = {"specialists":[{"id":"estrategista","name":"Estrategista","permanent":true,"timing":"passive","image":"assets/specialists/estrategista.webp","description":"Seu limite de cartas na mão aumenta em +1. Ao repor a mão no final do seu turno, compre até atingir seu novo limite."},{"id":"tecnico","name":"Técnico","permanent":false,"timing":"turn_varredura","image":"assets/specialists/tecnico.webp","description":"Ao realizar uma ação de Varredura, jogue duas cartas no tabuleiro em vez de uma. Se nenhuma das duas receber cubos, o sinal não avança."},{"id":"validador","name":"Validador","permanent":false,"timing":"turn_sintonizar","image":"assets/specialists/validador.webp","description":"Ao realizar uma ação de Sintonizar, indique duas posições para a mesma letra. Mesmo que erre ambas, o sinal não avança."},{"id":"detectora","name":"Detectora","permanent":false,"timing":"free","image":"assets/specialists/detectora.webp","description":"Escolha outro jogador, descubra quantas vogais há na palavra dele e ele marca com a mini carta VOGAL uma posição vazia que seja vogal."},{"id":"decifradora","name":"Decifradora de Padrões","permanent":false,"timing":"free","image":"assets/specialists/decifradora.webp","description":"Escolha 1 posição numerada. Todos os outros jogadores com essa posição vazia encaixam nela a mini carta VOGAL ou CONSOANTE correspondente."},{"id":"espia","name":"Espiã","permanent":false,"timing":"free","image":"assets/specialists/espia.webp","description":"Escolha outro jogador e ele deve revelar (falando) uma letra ainda não revelada da própria palavra."},{"id":"linguista","name":"Linguista","permanent":false,"timing":"free","image":"assets/specialists/linguista.webp","description":"Escolha outro jogador e revele a dica (tema) da palavra dele. Aplica-se avaliação subjetiva; o Linguista bate o martelo em caso de impasse."},{"id":"oficial","name":"Oficial de Segurança","permanent":false,"timing":"free","image":"assets/specialists/oficial.webp","description":"Recue 1 espaço na Trilha de Sinal (respeitando o teto da dificuldade escolhida)."}],"playerColors":[{"id":"azul","name":"Azul","hex":"#2563eb","light":"#60a5fa","dark":"#1e3a8a","text":"#ffffff"},{"id":"amarelo","name":"Amarelo","hex":"#eab308","light":"#fde047","dark":"#854d0e","text":"#111827"},{"id":"vermelho","name":"Vermelho","hex":"#dc2626","light":"#f87171","dark":"#7f1d1d","text":"#ffffff"},{"id":"verde","name":"Verde","hex":"#16a34a","light":"#4ade80","dark":"#14532d","text":"#ffffff"},{"id":"roxo","name":"Roxo","hex":"#9333ea","light":"#c084fc","dark":"#581c87","text":"#ffffff"},{"id":"laranja","name":"Laranja","hex":"#ea580c","light":"#fb923c","dark":"#7c2d12","text":"#ffffff"}],"rackColors":[{"id":"azul","name":"Azul","hex":"#2563eb","light":"#60a5fa","dark":"#1e3a8a","text":"#ffffff"},{"id":"amarelo","name":"Amarelo","hex":"#eab308","light":"#fde047","dark":"#854d0e","text":"#111827"},{"id":"vermelho","name":"Vermelho","hex":"#dc2626","light":"#f87171","dark":"#7f1d1d","text":"#ffffff"},{"id":"verde","name":"Verde","hex":"#16a34a","light":"#4ade80","dark":"#14532d","text":"#ffffff"},{"id":"roxo","name":"Roxo","hex":"#9333ea","light":"#c084fc","dark":"#581c87","text":"#ffffff"},{"id":"laranja","name":"Laranja","hex":"#ea580c","light":"#fb923c","dark":"#7c2d12","text":"#ffffff"},{"id":"azul-escuro","name":"Azul escuro","hex":"#173fae","text":"#ffffff"},{"id":"amarelo-escuro","name":"Amarelo escuro","hex":"#c48a00","text":"#111827"},{"id":"vermelho-escuro","name":"Vermelho escuro","hex":"#a31616","text":"#ffffff"},{"id":"verde-escuro","name":"Verde escuro","hex":"#0a6b2f","text":"#ffffff"},{"id":"roxo-escuro","name":"Roxo escuro","hex":"#6a1fb5","text":"#ffffff"},{"id":"laranja-escuro","name":"Laranja escuro","hex":"#b34700","text":"#ffffff"},{"id":"azul-claro","name":"Azul claro","hex":"#b9dcff","text":"#111827"},{"id":"amarelo-claro","name":"Amarelo claro","hex":"#fff3a0","text":"#111827"},{"id":"vermelho-claro","name":"Vermelho claro","hex":"#ffc7cb","text":"#111827"},{"id":"verde-claro","name":"Verde claro","hex":"#bdf7cf","text":"#111827"},{"id":"roxo-claro","name":"Roxo claro","hex":"#e4d0ff","text":"#111827"},{"id":"laranja-claro","name":"Laranja claro","hex":"#ffddbd","text":"#111827"}],"colorBands":{"azul":{"id":"azul","name":"Azul","hex":"#2563eb","bg":"#dbeafe","border":"#1d4ed8","text":"#1e3a8a"},"amarela":{"id":"amarela","name":"Amarela","hex":"#eab308","bg":"#fef9c3","border":"#ca8a04","text":"#713f12"},"rosa":{"id":"rosa","name":"Rosa","hex":"#ec4899","bg":"#fce7f3","border":"#db2777","text":"#831843"}},"difficulties":{"facil":{"id":"facil","name":"Fácil","start":8},"medio":{"id":"medio","name":"Médio","start":6},"dificil":{"id":"dificil","name":"Difícil","start":4}},"vowels":["A","E","I","O","U"]};
})();
