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
