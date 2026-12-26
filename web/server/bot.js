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
