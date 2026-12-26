const assert = require('assert');
const words = require('../server/data/words.json');
const { VALID_LETTERS, getLampPositions, getInitialHandLimit, getActiveSlotsCount } = require('../server/data/constants');
const {
  createGameState,
  revealInitialLetter,
  swapDeadVowel,
  actionVarredura,
  actionSintonizar,
  actionDecodificar,
  actionPassar,
  activateFreeSpecialist,
  resolvePendingAction,
  getClientState,
  normalizeWord
} = require('../server/gameEngine');
const { remember, decode } = require('../server/wordDeck');
const RoomManager = require('../server/roomManager');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

function makeDeterministicRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function finishSetup(state) {
  for (const r of state.racks) {
    const res = revealInitialLetter(state, r.ownerId, r.id, r.length - 1);
    assert.strictEqual(res.ok, true, res.error);
  }
  assert.strictEqual(state.phase, 'playing');
}

console.log('\n--- INTERCEPTE v2.0 Engine Tests ---');

test('words.json has 336 cards (1008 words), 56 per length, no repeats, at most 3 cards per hint (ANIMAL is free)', () => {
  assert.strictEqual(words.length, 336, 'Esperado 336 cartas');
  for (const len of [5, 6, 7, 8, 9, 10]) assert.strictEqual(words.filter((c) => c.length === len).length, 56);
  const seenWords = new Set();
  const cardsPerHint = {};
  const seenIds = new Set();
  for (const card of words) {
    assert(!seenIds.has(card.id), `ID duplicado: ${card.id}`);
    seenIds.add(card.id);
    cardsPerHint[card.theme] = (cardsPerHint[card.theme] || 0) + 1;
    assert(card.theme === 'ANIMAL' || cardsPerHint[card.theme] <= 3, `Dica em mais de 3 cartas: ${card.theme}`);
    assert(card.length >= 5 && card.length <= 10, `Tamanho inválido em ${card.id}`);
    for (const band of ['azul', 'amarela', 'rosa']) {
      const w = card[band];
      assert(!seenWords.has(w), `Palavra repetida: ${w}`);
      seenWords.add(w);
      assert.strictEqual(w, normalizeWord(w), `${card.id}.${band} contém acentos ou inválidos: ${w}`);
      assert.strictEqual(w.length, card.length, `${card.id}.${band} (${w}) não tem ${card.length} letras`);
      for (const ch of w) {
        assert(VALID_LETTERS.includes(ch), `${card.id}.${band} (${w}) contém letra fora do baralho: ${ch}`);
      }
    }
  }
});

test('solo mode: 3 words from the Central, open letters yourself, interference every 5 turns', () => {
  const state = createGameState({ players: [{ id: 'P1', name: 'Ana' }], solo: true, difficulty: 'medio', rng: makeDeterministicRng(7) });
  assert.deepStrictEqual(state.racks.map((r) => r.length), [5, 7, 9]);
  assert(state.racks.every((r) => r.ownerId === 'CENTRAL'));
  assert.strictEqual(state.players[0].hand.length, state.players[0].handLimit);
  assert.strictEqual(state.players[0].specialists.length, 3);
  assert.strictEqual(state.players[0].hand.length >= 6, true);
  for (const r of state.racks) assert.strictEqual(revealInitialLetter(state, 'P1', r.id, 1).ok, true);
  assert.strictEqual(state.phase, 'playing');
  assert.strictEqual(getClientState(state, 'P1').racks[0].secretWord, null);
  assert.strictEqual(getClientState(state, 'P1').interferenceIn, 5);
  state.lampSpaces = [];
  // acerta a mesma coisa não custa; errar o Decodificar custa 2 e a 5ª jogada custa mais 1
  const before = state.signal;
  state.turnNumber = 5;
  assert.strictEqual(actionDecodificar(state, 'P1', { targetRackId: 'R1', guess: 'XXXXX' }).ok, true);
  assert.strictEqual(state.signal, before - 3);
  assert.strictEqual(state.turnNumber, 6);
  // Espiã responde sozinha
  state.players[0].specialists = [{ id: 'espia', used: false }, { id: 'detectora', used: false }];
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'espia', targetRackId: 'R2' }).ok, true);
  assert.strictEqual(state.pendingAction, null);
  assert.strictEqual(state.racks[1].espiaLetters.length, 1);
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'detectora', targetRackId: 'R3' }).ok, true);
  assert.strictEqual(state.pendingAction, null);
});

test('dealing never repeats a word: 56 blue games, then yellow, then pink, then starts over', () => {
  for (const count of [2, 3, 4, 5, 6]) {
    const players = Array.from({ length: count }, (_, i) => ({ id: `P${i + 1}`, name: `J${i + 1}` }));
    const seen = new Set();
    let history = '';
    for (let match = 0; match < 168; match++) {
      const state = createGameState({ players, histories: [history] });
      const band = ['azul', 'amarela', 'rosa'][Math.floor(match / 56)];
      assert.strictEqual(state.colorBand, band, `${count} jogadores, partida ${match + 1}`);
      for (const r of state.racks) {
        assert.strictEqual(r.band, band);
        assert(!seen.has(r.secretWord), `${r.secretWord} repetiu na partida ${match + 1}`);
        seen.add(r.secretWord);
      }
      history = remember(history, state.racks.map((r) => r.wordIndex));
    }
    assert.strictEqual(createGameState({ players, histories: [history] }).colorBand, 'azul', 'recomeça na azul');
  }
});

test('all 1008 words come out before any repeat (6 players)', () => {
  const players = Array.from({ length: 6 }, (_, i) => ({ id: `P${i + 1}`, name: `J${i + 1}` }));
  const seen = new Set();
  let history = '';
  for (let match = 0; match < 168; match++) {
    const state = createGameState({ players, histories: [history] });
    state.racks.forEach((r) => seen.add(r.secretWord));
    history = remember(history, state.racks.map((r) => r.wordIndex));
  }
  assert.strictEqual(seen.size, 1008);
});

test('dealing respects every player at the table and survives bad history', () => {
  const players = [{ id: 'P1', name: 'Ana' }, { id: 'P2', name: 'Bruno' }, { id: 'P3', name: 'Carla' }];
  let ana = '';
  let bruno = '';
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const a = createGameState({ players, histories: [ana] });
    const b = createGameState({ players, histories: [bruno] });
    ana = remember(ana, a.racks.map((r) => r.wordIndex));
    bruno = remember(bruno, b.racks.map((r) => r.wordIndex));
    for (const r of [...a.racks, ...b.racks]) seen.add(r.secretWord);
  }
  const together = createGameState({ players, histories: [ana, bruno, undefined] });
  for (const r of together.racks) assert(!seen.has(r.secretWord), `${r.secretWord} já foi vista por alguém`);
  assert.strictEqual(createGameState({ players, histories: ['lixo', null, 'z'.repeat(252), 7] }).colorBand, 'azul');
});

test('room keeps each history, hides secrets from guests and skips words a guest already played', () => {
  const manager = new RoomManager();
  const played = remember('', Array.from({ length: 168 }, (_, i) => i * 6)); // metade das azuis e das rosas
  const { room } = manager.createOnlineRoom('s1', { playerName: 'Ana' });
  manager.joinOnlineRoom('s2', { code: room.code, playerName: 'Bruno', played });
  const dealtBefore = decode(played);
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    assert.strictEqual((i ? manager.restartGame('s1') : manager.startGame('s1')).ok, true);
    const guest = decode(manager.getSnapshotForPlayer(room, 'P2').played);
    for (const r of room.game.racks) {
      assert(!dealtBefore.has(r.wordIndex) && !seen.has(r.wordIndex), 'palavra repetida para alguém da mesa');
      assert.strictEqual(guest.has(r.wordIndex), r.ownerId === 'P2', 'convidado só recebe a própria palavra');
      seen.add(r.wordIndex);
    }
    room.game.phase = 'lost';
    const end = decode(manager.getSnapshotForPlayer(room, 'P2').played);
    for (const r of room.game.racks) assert(end.has(r.wordIndex), 'no fim, o convidado guarda todas');
  }
});

test('starting or leaving a solo game ends the previous one', () => {
  const manager = new RoomManager();
  const first = manager.createLocalRoom('s1', { playerNames: ['Ana', '', ''], bots: [false, true, true] });
  const second = manager.createLocalRoom('s1', { playerNames: ['Ana', '', ''], bots: [false, true, true], played: first.room.played.P1 });
  assert.deepStrictEqual([...manager.rooms.keys()], [second.room.code]);
  assert.strictEqual(decode(second.room.played.P1).size, 6);
  manager.leaveRoom('s1');
  assert.strictEqual(manager.rooms.size, 0);
});

test('a person can take a BOT color, never another person color', () => {
  const m = new RoomManager();
  const { room } = m.createOnlineRoom('s1', { playerName: 'Ana' });
  m.joinOnlineRoom('s2', { code: room.code, playerName: 'Bruno' });
  m.addBot('s1');
  m.addBot('s1');
  const colors = () => room.lobbyPlayers.map((p) => p.colorId);
  const before = colors();
  assert.strictEqual(m.selectLobbyColor('s1', before[1]).ok, false);
  assert.deepStrictEqual(colors(), before);
  assert.strictEqual(m.selectLobbyColor('s1', before[2]).ok, true);
  assert.strictEqual(colors()[0], before[2]);
  assert.ok(!before.includes(colors()[2]), 'o BOT vai para a próxima cor livre');
  assert.strictEqual(new Set(colors()).size, 4);
  m.addBot('s1');
  m.addBot('s1');
  const full = colors();
  assert.strictEqual(m.selectLobbyColor('s2', full[5]).ok, true);
  assert.strictEqual(colors()[1], full[5]);
  assert.strictEqual(colors()[5], full[1], 'mesa cheia: troca de cor com o BOT');
  assert.strictEqual(new Set(colors()).size, 6);
});

test('setup matrix for 2-6 players across difficulties', () => {
  // 2 players: 4 words (5, 8 / 6, 7), 5 slots, hand limit 5, lamps [6,4,2]
  const s2 = createGameState({
    players: [{ id: 'P1', name: 'Ana' }, { id: 'P2', name: 'Bruno' }],
    difficulty: 'facil',
    rng: makeDeterministicRng(1)
  });
  assert.strictEqual(s2.racks.length, 4);
  assert.deepStrictEqual(s2.racks.map((r) => r.length), [5, 8, 6, 7]);
  assert.strictEqual(s2.activeSlotsCount, 5);
  assert.strictEqual(getInitialHandLimit(2), 4);
  assert.deepStrictEqual(s2.lampSpaces, [6, 4, 2]);
  assert.strictEqual(s2.signal, 8);
  assert.strictEqual(s2.emergencyChannelOpen, false);

  // 3 players Facil: lamps [4, 2] (NOT 6!)
  assert.deepStrictEqual(getLampPositions(3, 8), [4, 2]);
  assert.deepStrictEqual(getLampPositions(3, 6), [4, 2]);
  assert.deepStrictEqual(getLampPositions(3, 4), [2]);

  // 4 players Medio: lamps [4, 2], 5 slots
  assert.deepStrictEqual(getLampPositions(4, 6), [4, 2]);
  assert.strictEqual(getActiveSlotsCount(4), 5);

  // 5 & 6 players: 6 slots, lamps [6,4,3,2]
  assert.strictEqual(getActiveSlotsCount(5), 6);
  assert.strictEqual(getActiveSlotsCount(6), 6);
  assert.deepStrictEqual(getLampPositions(5, 8), [6, 4, 3, 2]);
  assert.deepStrictEqual(getLampPositions(6, 6), [4, 3, 2]);
  assert.deepStrictEqual(getLampPositions(6, 4), [3, 2]);
  assert.strictEqual(getInitialHandLimit(5), 2);
});

test('Varredura counts only unrevealed occurrences, handles failure +1 & slot discard', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'Ana', specialistId: 'estrategista' },
      { id: 'P2', name: 'Bruno', specialistId: 'tecnico' },
      { id: 'P3', name: 'Carla', specialistId: 'validador' }
    ],
    difficulty: 'medio',
    specialistMode: 'manual',
    rng: makeDeterministicRng(7)
  });
  // Force known words
  state.racks[0].secretWord = 'AREIA'; state.racks[0].length = 5;
  state.racks[1].secretWord = 'TATAME'; state.racks[1].length = 6;
  state.racks[2].secretWord = 'POESIA'; state.racks[2].length = 6;
  for (const r of state.racks) {
    r.slots = Array.from({ length: 10 }, (_, i) => i < r.length ? { type: 'empty' } : i === r.length ? { type: 'delimiter' } : { type: 'unused' });
  }
  // Reveal last position of Ana ('A') -> remaining unrevealed 'A' in AREIA is 1!
  revealInitialLetter(state, 'P1', 'R1', 4);
  revealInitialLetter(state, 'P2', 'R2', 4);
  revealInitialLetter(state, 'P3', 'R3', 3);

  // Give P1 letter 'A' and letter 'Z'
  state.players[0].hand = [
    { id: 'cA', letter: 'A', isWildVowel: false },
    { id: 'cZ', letter: 'Z', isWildVowel: false },
    { id: 'cR', letter: 'R', isWildVowel: false }
  ];

  // Estrategista handLimit is 4 -> refilled after turn!
  assert.strictEqual(state.players[0].handLimit, 4);
  const resA = actionVarredura(state, 'P1', { plays: [{ cardId: 'cA', slotIndex: 0 }] });
  assert.strictEqual(resA.ok, true, resA.error);
  assert.strictEqual(state.scanSlots[0].cubes.R1, 1); // only 1 unrevealed A left!
  assert.strictEqual(state.scanSlots[0].cubes.R2, 2);
  assert.strictEqual(state.scanSlots[0].cubes.R3, 1);
  assert.strictEqual(state.signal, 6);
  assert.strictEqual(state.players[0].hand.length, 4);

  // P2 fails with 'Z' -> signal 6 -> 5
  state.players[1].hand = [{ id: 'cZ2', letter: 'Z', isWildVowel: false }];
  const resZ = actionVarredura(state, 'P2', { plays: [{ cardId: 'cZ2', slotIndex: 1 }] });
  assert.strictEqual(resZ.ok, true, resZ.error);
  assert.strictEqual(state.signal, 5);
  assert.strictEqual(state.scanSlots[1], null); // sem cubos: foi para o descarte
  assert(state.discardPile.some((d) => d.letter === 'Z'));

  // Cannot overwrite occupied slot while empty slots exist
  state.players[2].hand = [{ id: 'cE', letter: 'E', isWildVowel: false }];
  const badSlot = actionVarredura(state, 'P3', { plays: [{ cardId: 'cE', slotIndex: 0 }] });
  assert.strictEqual(badSlot.ok, false);

  // Fill remaining slots then replace slot 1
  state.scanSlots[1] = { cardId: 'd0', letter: 'Z', isWildVowel: false, cubes: {} };
  state.scanSlots[2] = { cardId: 'd1', letter: 'B', isWildVowel: false, cubes: {} };
  state.scanSlots[3] = { cardId: 'd2', letter: 'C', isWildVowel: false, cubes: {} };
  state.scanSlots[4] = { cardId: 'd3', letter: 'D', isWildVowel: false, cubes: {} };
  const replaceRes = actionVarredura(state, 'P3', { plays: [{ cardId: 'cE', slotIndex: 1 }] });
  assert.strictEqual(replaceRes.ok, true, replaceRes.error);
  assert.strictEqual(state.scanSlots[1].letter, 'E');
  assert(state.discardPile.some((d) => d.letter === 'Z'));
});

test('Wild vowel costs +1 fixed (+2 on miss) and enables Anti-Carta-Morta swap', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }, { id: 'P3', name: 'C' }],
    difficulty: 'medio',
    rng: makeDeterministicRng(10)
  });
  state.racks[0].secretWord = 'PUDIM'; state.racks[0].length = 5;
  state.racks[1].secretWord = 'TATAME'; state.racks[1].length = 6;
  state.racks[2].secretWord = 'GRUTA'; state.racks[2].length = 5;
  for (const r of state.racks) {
    r.slots = Array.from({ length: 10 }, (_, i) => i < r.length ? { type: 'empty' } : i === r.length ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);

  // P1 plays wild vowel as 'O' (not present in any word!) -> +1 fixed + +1 miss = 6 -> 4!
  state.players[0].hand = [{ id: 'w1', letter: null, isWildVowel: true }];
  const res = actionVarredura(state, 'P1', { plays: [{ cardId: 'w1', slotIndex: 0, chosenVowel: 'O' }] });
  assert.strictEqual(res.ok, true, res.error);
  assert.strictEqual(state.signal, 4);
  assert(state.activatedWildVowels.includes('O'));
  // In 3p Medio, hitting space 4 triggers lamp!
  assert.strictEqual(state.pendingAction.type, 'choose_hint');
  // Resolve lamp
  resolvePendingAction(state, 'P1', { subAction: 'choose_hint', rackId: 'R1' });
  assert.strictEqual(state.racks[0].hintRevealed, true);
  assert.strictEqual(state.pendingAction, null);
  assert.strictEqual(state.activePlayerIndex, 1);

  // P2 swaps dead vowel 'O' as free action without ending turn
  state.players[1].hand = [{ id: 'oOrig', letter: 'O', isWildVowel: false }];
  const swapRes = swapDeadVowel(state, 'P2', 'oOrig');
  assert.strictEqual(swapRes.ok, true, swapRes.error);
  assert.strictEqual(state.activePlayerIndex, 1);
  assert(!state.players[1].hand.some((c) => c.id === 'oOrig'));
});

test('Técnico plays 2 cards and only fails if neither gets a cube', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'tecnico' },
      { id: 'P2', name: 'B', specialistId: 'oficial' },
      { id: 'P3', name: 'C', specialistId: 'linguista' }
    ],
    specialistMode: 'manual',
    difficulty: 'facil',
    rng: makeDeterministicRng(21)
  });
  state.racks[0].secretWord = 'AREIA'; state.racks[0].length = 5;
  state.racks[1].secretWord = 'POESIA'; state.racks[1].length = 6;
  state.racks[2].secretWord = 'TATAME'; state.racks[2].length = 6;
  for (const r of state.racks) {
    r.slots = Array.from({ length: 10 }, (_, i) => i < r.length ? { type: 'empty' } : i === r.length ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);
  state.players[0].hand = [
    { id: 'cZ', letter: 'Z', isWildVowel: false },
    { id: 'cR', letter: 'R', isWildVowel: false }
  ];
  const res = actionVarredura(state, 'P1', {
    useTecnico: true,
    plays: [
      { cardId: 'cZ', slotIndex: 0 },
      { cardId: 'cR', slotIndex: 1 }
    ]
  });
  assert.strictEqual(res.ok, true, res.error);
  assert.strictEqual(state.players[0].specialists[0].used, true);
  assert.strictEqual(state.signal, 8); // no penalty because R had 1 cube!
});

test('Sintonizar errado deixa a marca na casa, visível para todos', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'oficial' },
      { id: 'P2', name: 'B', specialistId: 'linguista' }
    ],
    specialistMode: 'manual',
    difficulty: 'facil',
    rng: makeDeterministicRng(21)
  });
  for (const r of state.racks) {
    r.secretWord = 'AREIA'; r.length = 5;
    r.slots = Array.from({ length: 10 }, (_, i) => i < 5 ? { type: 'empty' } : i === 5 ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);
  state.players[0].hand = [{ id: 'cR', letter: 'R', isWildVowel: false }];
  assert.strictEqual(actionVarredura(state, 'P1', { plays: [{ cardId: 'cR', slotIndex: 0 }] }).ok, true);
  const target = state.racks.find((r) => r.ownerId === 'P1');
  state.players[1].hand = [];
  const res = require('../server/gameEngine').actionSintonizar(state, 'P2', { targetRackId: target.id, letter: 'R', positions: [3] });
  assert.strictEqual(res.ok, true, res.error);
  assert.deepStrictEqual(target.misses, [{ pos: 3, letter: 'R' }]);
});

test('Marca de posição errada sai quando todos os cubos da letra foram resolvidos', () => {
  const { actionSintonizar } = require('../server/gameEngine');
  const run = (cubes) => {
    const state = createGameState({ players: ['P1', 'P2', 'P3'].map((id) => ({ id, name: id })), rng: makeDeterministicRng(3) });
    state.phase = 'playing';
    state.activePlayerIndex = 1;
    const rack = state.racks.find((r) => r.ownerId === 'P1');
    rack.secretWord = 'R' + 'A'.repeat(rack.length - 2) + (cubes === 2 ? 'R' : 'A');
    rack.slots.forEach((s, i) => { rack.slots[i] = { type: 'empty' }; });
    rack.misses = [{ pos: 2, letter: 'R' }, { pos: 2, letter: 'S' }];
    state.scanSlots[0] = { letter: 'R', cubes: { [rack.id]: cubes, outro: 1 } };
    const res = actionSintonizar(state, 'P2', { targetRackId: rack.id, letter: 'R', positions: [0] });
    assert.strictEqual(res.ok, true, res.error);
    return rack.misses.filter((m) => !m.solved).map((m) => m.letter).join('');
  };
  assert.strictEqual(run(1), 'S', 'última letra achada: só a marca do S continua');
  assert.strictEqual(run(2), 'RS', 'ainda há um cubo do R: a marca fica');
});

test('Rascunho do Decodificar aparece para todos e some ao arriscar', () => {
  const { setDecodePreview, actionDecodificar, getClientState } = require('../server/gameEngine');
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'oficial' },
      { id: 'P2', name: 'B', specialistId: 'linguista' }
    ],
    specialistMode: 'manual',
    difficulty: 'facil',
    rng: makeDeterministicRng(5)
  });
  finishSetup(state);
  const me = state.players[state.activePlayerIndex].id;
  const other = state.players.find((p) => p.id !== me).id;
  const target = state.racks.find((r) => r.ownerId === other);
  assert.strictEqual(setDecodePreview(state, other, { targetRackId: target.id, letters: 'A' }).ok, false);
  assert.strictEqual(setDecodePreview(state, me, { targetRackId: target.id, letters: 'AB' }).ok, true);
  assert.strictEqual(getClientState(state, other).decodePreview.letters, 'AB');
  assert.strictEqual(actionDecodificar(state, me, { targetRackId: target.id, guess: target.secretWord }).ok, true);
  assert.strictEqual(getClientState(state, other).decodePreview, null);
});

test('Tamanho das palavras respeita o número de jogadores e não se repete', () => {
  const ranges = { 2: [5, 8], 3: [6, 8], 4: [5, 8], 5: [5, 9], 6: [5, 10] };
  for (const [n, [min, max]] of Object.entries(ranges)) {
    for (let seed = 1; seed <= 60; seed++) {
      const state = createGameState({
        players: Array.from({ length: Number(n) }, (_, i) => ({ id: `P${i + 1}`, name: `J${i + 1}` })),
        rng: makeDeterministicRng(seed)
      });
      for (const r of state.racks) assert.ok(r.length >= min && r.length <= max, `${n} jogadores: ${r.length} letras`);
      assert.strictEqual(new Set(state.racks.map((r) => r.length)).size, state.racks.length, `${n} jogadores: tamanho repetido`);
    }
  }
});

test('Cada jogador fica com a cor escolhida, sem repetir', () => {
  const two = createGameState({
    players: [{ id: 'P1', name: 'A', colorId: 'roxo' }, { id: 'P2', name: 'B', colorId: 'roxo' }],
    rng: makeDeterministicRng(3)
  });
  assert.strictEqual(two.players[0].colorId, 'roxo');
  assert.notStrictEqual(two.players[1].colorId, 'roxo');
  // cada um: a palavra 1 na cor dele e a palavra 2 na mesma cor, mais clara
  const [a, b] = two.players.map((p) => p.colorId);
  assert.deepStrictEqual(two.racks.map((r) => r.colorId), [`${a}-escuro`, `${a}-claro`, `${b}-escuro`, `${b}-claro`]);
  const { RACK_COLORS } = require('../server/data/constants');
  for (const r of two.racks) assert.ok(RACK_COLORS.some((c) => c.id === r.colorId && /^#\w{6}$/.test(c.hex) && c.text));
  const three = createGameState({
    players: ['laranja', 'verde', 'azul'].map((colorId, i) => ({ id: `P${i + 1}`, name: `J${i}`, colorId })),
    rng: makeDeterministicRng(3)
  });
  assert.deepStrictEqual(three.racks.map((r) => r.colorId), ['laranja', 'verde', 'azul']);
});

test('Quem sai da partida online vira BOT e retoma o lugar ao voltar', () => {
  const RoomManager = require('../server/roomManager');
  const m = new RoomManager();
  const host = m.createOnlineRoom('s1', { playerName: 'Ana' });
  const code = host.room.code;
  const guest = m.joinOnlineRoom('s2', { code, playerName: 'Bruno' });
  assert.ok(m.startGame('s1').ok);
  const seat = () => [m.rooms.get(code).lobbyPlayers[1], m.rooms.get(code).game.players[1]];

  m.leaveRoom('s2');
  assert.ok(seat()[0].bot);
  assert.strictEqual(seat()[1].name, '🤖 Bruno');
  assert.ok(!m.joinOnlineRoom('s3', { code, playerName: 'Carla' }).ok);
  const back = m.joinOnlineRoom('s3', { code, playerName: 'bruno' });
  assert.strictEqual(back.playerId, guest.playerId);
  assert.ok(!seat()[0].bot);
  assert.strictEqual(seat()[1].name, 'Bruno');

  m.handleDisconnect('s3');
  assert.ok(seat()[0].bot && seat()[0].botFrom > Date.now());
  assert.ok(m.joinOnlineRoom('s4', { code, sessionToken: back.sessionToken }).reconnected);
  assert.ok(!seat()[0].bot);
  assert.strictEqual(seat()[1].name, 'Bruno');
});

test('Quem saiu da partida volta só com o código, mesmo com outro codinome', () => {
  const m = new RoomManager();
  const { room } = m.createOnlineRoom('s1', { playerName: 'Ana' });
  const { code } = room;
  m.joinOnlineRoom('s2', { code, playerName: 'Bruno', deviceId: 'd2' });
  m.startGame('s1');
  m.leaveRoom('s2');
  const back = m.joinOnlineRoom('s3', { code, playerName: 'Agente', deviceId: 'd2' });
  assert.ok(back.reconnected);
  assert.strictEqual(back.playerId, 'P2');
  assert.strictEqual(room.game.players[1].name, 'Bruno');
  assert.strictEqual(m.joinOnlineRoom('s4', { code, playerName: 'Carla', deviceId: 'd4' }).ok, false, 'estranho não entra');
  // reabriu antes de o jogo notar a queda: a aba antiga deixa de valer
  assert.strictEqual(m.joinOnlineRoom('s5', { code, playerName: 'Bruno', deviceId: 'd2' }).playerId, 'P2');
  assert.strictEqual(m.getSocketContext('s3'), null);
  m.handleDisconnect('s3');
  assert.ok(!room.lobbyPlayers[1].bot);
});

test('Quando o anfitrião sai, a sala acaba para todos', () => {
  const m = new RoomManager();
  for (const playing of [false, true]) {
    const { room } = m.createOnlineRoom('s1', { playerName: 'Ana' });
    m.joinOnlineRoom('s2', { code: room.code, playerName: 'Bruno' });
    m.joinOnlineRoom('s3', { code: room.code, playerName: 'Carla' });
    if (playing) m.startGame('s1');
    const res = m.leaveRoom('s1');
    assert.deepStrictEqual(res.closedSockets, ['s2', 's3']);
    assert.strictEqual(res.playing, playing);
    assert.ok(!m.rooms.has(room.code));
    assert.strictEqual(m.getSocketContext('s2'), null);
  }
});

test('BOT anuncia a ação antes de fazer e faz exatamente a anunciada', () => {
  const { botStep } = require('../server/bot');
  let checked = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const rng = makeDeterministicRng(seed);
    const state = createGameState({ players: [1, 2, 3].map((i) => ({ id: `P${i}`, name: `B${i}` })), rng });
    const ids = state.players.map((p) => p.id);
    let announced = null;
    for (let k = 0; k < 900 && state.phase !== 'won' && state.phase !== 'lost'; k++) {
      const res = botStep(state, ids, 'normal', rng);
      assert.ok(res);
      if (res.kind === 'choose') { announced = { ...state.lastAction }; continue; }
      if (announced && (res.kind === 'turn' || res.kind === 'preview')) {
        assert.deepStrictEqual(state.lastAction, announced);
        checked++;
        announced = null;
      }
    }
  }
  assert.ok(checked > 100);
});

test('BOT joga igual quando a palavra secreta é trocada por outra: ele não sabe a resposta', () => {
  const { botStep } = require('../server/bot');
  let compared = 0;
  let tunes = 0;
  let wrong = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const rng = makeDeterministicRng(seed);
    const state = createGameState({ players: ['P1', 'P2', 'P3', 'P4'].map((id) => ({ id, name: id })), rng });
    state.startedAt = seed * 1000;
    const ids = state.players.map((p) => p.id);
    for (let k = 0; k < 1200 && state.phase !== 'won' && state.phase !== 'lost'; k++) {
      if (state.phase === 'playing' && !state.pendingAction && !state.botPlan && !state.botIntent) {
        const active = state.players[state.activePlayerIndex].id;
        const play = (fake) => {
          const s = JSON.parse(JSON.stringify(state));
          if (fake) {
            for (const r of s.racks) {
              if (r.ownerId === active || r.decoded) continue;
              r.secretWord = [...r.secretWord].map((c, i) => (r.slots[i].type === 'letter' ? c : 'X')).join('');
              if (!r.hintRevealed) r.theme = 'OUTRA DICA';
            }
          }
          const same = makeDeterministicRng(seed * 5000 + k);
          botStep(s, ids, 'normal', same); // anuncia
          const res = botStep(s, ids, 'normal', same); // age
          const tune = res.events.find((e) => e.type === 'tune_success' || (e.type === 'action_failed' && e.action === 'sintonizar'));
          return JSON.stringify([s.botIntent, tune && [tune.rackId, tune.letter, [...(tune.hits || []), ...(tune.misses || [])].sort()], state.players.find((p) => p.id === active).hand.map((c) => c.id).filter((id) => !s.players.find((p) => p.id === active).hand.some((c) => c.id === id)), tune ? '' : s.lastAction.text]);
        };
        assert.strictEqual(play(true), play(false));
        compared++;
      }
      for (const e of botStep(state, ids, 'normal', rng).events) {
        if (e.type === 'tune_success') tunes++;
        if (e.type === 'action_failed' && e.action === 'sintonizar') wrong++;
      }
    }
  }
  assert.ok(compared > 300);
  const rate = tunes / (tunes + wrong);
  assert.ok(rate > 0.55 && rate < 0.8, 'acerto do Sintonizar no nível Normal: ' + rate);
});

test('BOTs terminam partidas inteiras usando só o que um jogador veria', () => {
  const { botStep } = require('../server/bot');
  for (let seed = 1; seed <= 30; seed++) {
    const rng = makeDeterministicRng(seed);
    const n = 2 + (seed % 5);
    const state = createGameState({ players: Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: `B${i + 1}` })), rng });
    const ids = state.players.map((p) => p.id);
    for (let k = 0; k < 1200 && state.phase !== 'won' && state.phase !== 'lost'; k++) assert.ok(botStep(state, ids, 'normal', rng), 'BOT travou na semente ' + seed);
    assert.ok(state.phase === 'won' || state.phase === 'lost');
  }
});

test('Falha usando o poder do Especialista não avança o sinal', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'tecnico' },
      { id: 'P2', name: 'B', specialistId: 'oficial' }
    ],
    specialistMode: 'manual',
    difficulty: 'facil',
    rng: makeDeterministicRng(21)
  });
  for (const r of state.racks) {
    r.secretWord = 'AREIA'; r.length = 5;
    r.slots = Array.from({ length: 10 }, (_, i) => i < 5 ? { type: 'empty' } : i === 5 ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);
  state.players[0].hand = [
    { id: 'cZ', letter: 'Z', isWildVowel: false },
    { id: 'cX', letter: 'X', isWildVowel: false }
  ];
  const res = actionVarredura(state, 'P1', { useTecnico: true, plays: [{ cardId: 'cZ', slotIndex: 0 }, { cardId: 'cX', slotIndex: 1 }] });
  assert.strictEqual(res.ok, true, res.error);
  assert.strictEqual(state.signal, 8);
  assert.strictEqual(res.events.find((e) => e.type === 'action_failed').protected, true);
});

test('Sintonizar, Validador, Decodificar, Victory & Signal Ceiling', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'validador' },
      { id: 'P2', name: 'B', specialistId: 'oficial' }
    ],
    specialistMode: 'manual',
    difficulty: 'medio',
    rng: makeDeterministicRng(99)
  });
  state.racks[0].secretWord = 'AREIA'; state.racks[0].length = 5;
  state.racks[1].secretWord = 'GRUTA'; state.racks[1].length = 5;
  state.racks[2].secretWord = 'POESIA'; state.racks[2].length = 6;
  state.racks[3].secretWord = 'ECLIPSE'; state.racks[3].length = 7;
  for (const r of state.racks) {
    r.slots = Array.from({ length: 10 }, (_, i) => i < r.length ? { type: 'empty' } : i === r.length ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);

  // Put 'S' on scan board
  state.players[0].hand.push({ id: 'cS', letter: 'S', isWildVowel: false });
  actionVarredura(state, 'P1', { plays: [{ cardId: 'cS', slotIndex: 0 }] });
  assert.strictEqual(state.scanSlots[0].cubes.R3, 1);

  // P2 wrong decode -> signal 6 -> 4 (triggers lamp!)
  const badDec = actionDecodificar(state, 'P2', { targetRackId: 'R1', guess: 'ARARA' });
  assert.strictEqual(badDec.ok, true);
  assert.strictEqual(state.signal, 4);
  resolvePendingAction(state, 'P2', { subAction: 'choose_hint', rackId: 'R1' });

  // P1 uses Validador on R3 ('S' is at index 3, guesses 1 and 3 -> SUCCESS!)
  const valRes = actionSintonizar(state, 'P1', {
    targetRackId: 'R3',
    letter: 'S',
    positions: [1, 3],
    useValidador: true
  });
  assert.strictEqual(valRes.ok, true, valRes.error);
  assert.strictEqual(state.racks[2].slots[3].letter, 'S');
  assert.strictEqual(state.scanSlots[0]?.cubes.R3, undefined);
  assert.strictEqual(state.signal, 4);

  // P2 uses Oficial de Segurança -> signal 4 -> 5
  assert.strictEqual(activateFreeSpecialist(state, state.players.find((p) => p.id !== state.players[state.activePlayerIndex].id).id).ok, false, 'só na própria vez');
  const offRes = activateFreeSpecialist(state, 'P2');
  assert.strictEqual(offRes.ok, true, offRes.error);
  assert.strictEqual(state.signal, 5);

  // Decode R1 -> signal 5 -> 6 (ceiling)
  actionDecodificar(state, 'P2', { targetRackId: 'R1', guess: 'areia' });
  assert.strictEqual(state.racks[0].decoded, true);
  assert.strictEqual(state.signal, 6);

  // Decode R3 -> signal stays at ceiling 6
  actionDecodificar(state, 'P1', { targetRackId: 'R3', guess: 'POESIA' });
  assert.strictEqual(state.signal, 6);

  actionDecodificar(state, 'P2', { targetRackId: 'R2', guess: 'GRUTA' });
  const winRes = actionDecodificar(state, 'P1', { targetRackId: 'R4', guess: 'ECLIPSE' });
  assert.strictEqual(winRes.ok, true);
  assert.strictEqual(state.phase, 'won');
});

test('Detectora, Decifradora de Padrões, Espiã, Linguista work properly', () => {
  const state = createGameState({
    players: [
      { id: 'P1', name: 'A', specialistId: 'detectora' },
      { id: 'P2', name: 'B', specialistId: 'decifradora' },
      { id: 'P3', name: 'C', specialistId: 'espia' },
      { id: 'P4', name: 'D', specialistId: 'linguista' }
    ],
    specialistMode: 'manual',
    difficulty: 'facil',
    rng: makeDeterministicRng(5)
  });
  state.racks[0].secretWord = 'AREIA'; state.racks[0].length = 5;
  state.racks[1].secretWord = 'TATAME'; state.racks[1].length = 6;
  state.racks[2].secretWord = 'POESIA'; state.racks[2].length = 6;
  state.racks[3].secretWord = 'BRISA'; state.racks[3].length = 5;
  for (const r of state.racks) {
    r.slots = Array.from({ length: 10 }, (_, i) => i < r.length ? { type: 'empty' } : i === r.length ? { type: 'delimiter' } : { type: 'unused' });
  }
  finishSetup(state);

  // Detectora on R2 (TATAME -> 3 vowels: A, A, E)
  const dRes = activateFreeSpecialist(state, 'P1', { targetRackId: 'R2' });
  assert.strictEqual(dRes.ok, true, dRes.error);
  assert.strictEqual(state.racks[1].vowelCountRevealed, 3);
  assert.strictEqual(state.pendingAction.type, 'detectora_pick');
  const dp = resolvePendingAction(state, 'P2', { position: 1 }); // A
  assert.strictEqual(dp.ok, true, dp.error);
  assert.deepStrictEqual(state.racks[1].slots[1], { type: 'marker', marker: 'VOGAL' });

  // Decifradora on position 2 (index 2) for everyone except P2
  state.activePlayerIndex = state.players.findIndex((p) => p.id === 'P2');
  const decRes = activateFreeSpecialist(state, 'P2', { position: 2 });
  assert.strictEqual(decRes.ok, true, decRes.error);
  assert.deepStrictEqual(state.racks[0].slots[2], { type: 'marker', marker: 'VOGAL' }); // E in AREIA
  assert.deepStrictEqual(state.racks[2].slots[2], { type: 'marker', marker: 'VOGAL' }); // E in POESIA
  assert.deepStrictEqual(state.racks[3].slots[2], { type: 'marker', marker: 'VOGAL' }); // I in BRISA

  // Espiã on R1 (AREIA, last 'A' already revealed)
  state.activePlayerIndex = state.players.findIndex((p) => p.id === 'P3');
  const eRes = activateFreeSpecialist(state, 'P3', { targetRackId: 'R1' });
  assert.strictEqual(eRes.ok, true, eRes.error);
  assert.strictEqual(state.pendingAction.type, 'espia_pick');
  const ep = resolvePendingAction(state, 'P1', { letter: 'R' });
  assert.strictEqual(ep.ok, true, ep.error);
  assert(state.racks[0].espiaLetters.includes('R'));

  // Linguista triggers choose_hint with rating
  state.activePlayerIndex = state.players.findIndex((p) => p.id === 'P4');
  const lRes = activateFreeSpecialist(state, 'P4');
  assert.strictEqual(lRes.ok, true, lRes.error);
  assert.strictEqual(state.pendingAction.type, 'choose_hint');
  resolvePendingAction(state, 'P1', { subAction: 'rate_hint', rackId: 'R1', rating: 'muito_boa' });
  assert.strictEqual(state.pendingAction.ratings.R1, 'muito_boa');
  resolvePendingAction(state, 'P4', { subAction: 'choose_hint', rackId: 'R1' });
  assert.strictEqual(state.racks[0].hintRevealed, true);

  // a resposta vale até o final: na próxima escolha de dica ela já vem marcada
  resolvePendingAction(state, 'P2', { subAction: 'rate_hint', rackId: 'R2', rating: 'ajuda_pouco' });
  state.racks[0].hintRevealed = false;
  state.players[3].specialists[0].used = false;
  state.racks[1].hintRating = 'ajuda_pouco';
  assert.strictEqual(activateFreeSpecialist(state, 'P4').ok, true);
  assert.strictEqual(state.pendingAction.ratings.R1, 'muito_boa');
  assert.strictEqual(state.pendingAction.ratings.R2, 'ajuda_pouco');
});

test('getClientState strictly hides other players words, themes, and hands', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'Ana' }, { id: 'P2', name: 'Bruno' }, { id: 'P3', name: 'Carla' }],
    rng: makeDeterministicRng(123)
  });
  finishSetup(state);

  const viewP1 = getClientState(state, 'P1');
  assert.strictEqual(viewP1.racks[0].secretWord, state.racks[0].secretWord);
  assert.strictEqual(viewP1.racks[0].theme, state.racks[0].theme);
  assert.strictEqual(viewP1.racks[1].secretWord, null);
  assert.strictEqual(viewP1.racks[1].theme, null);
  assert.strictEqual(viewP1.racks[2].secretWord, null);
  assert.strictEqual(Array.isArray(viewP1.players[0].hand), true);
  assert.strictEqual(viewP1.players[1].hand, null);
  assert.strictEqual(viewP1.players[2].hand, null);
  assert.strictEqual(viewP1.deck, undefined);
});

test('Emergency channel opens at space 2 and defeat triggers at space 0', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }, { id: 'P3', name: 'C' }],
    difficulty: 'dificil', // starts at 4
    rng: makeDeterministicRng(33)
  });
  finishSetup(state);
  assert.strictEqual(state.signal, 4);
  assert.strictEqual(state.emergencyChannelOpen, false);

  actionDecodificar(state, 'P1', { targetRackId: 'R2', guess: 'ZZZZZ' }); // 4 -> 2!
  assert.strictEqual(state.signal, 2);
  assert.strictEqual(state.emergencyChannelOpen, true);
  // Lamp at 2 triggered
  assert.strictEqual(state.pendingAction.type, 'choose_hint');
  resolvePendingAction(state, 'P1', { subAction: 'choose_hint', rackId: 'R1' });

  // Next wrong decode -> 2 -> 0 (DEFEAT)
  actionDecodificar(state, 'P2', { targetRackId: 'R1', guess: 'ZZZZZ' });
  assert.strictEqual(state.signal, 0);
  assert.strictEqual(state.phase, 'lost');
});

test('Setup never allows revealing the 1st position', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }, { id: 'P3', name: 'C' }],
    rng: makeDeterministicRng(4)
  });
  assert.strictEqual(revealInitialLetter(state, 'P1', 'R1', 0).ok, false);
  assert.strictEqual(state.racks[0].initialRevealed, false);
  assert.strictEqual(revealInitialLetter(state, 'P1', 'R1', 1).ok, true);
});

test('Pass turn only when there is no possible move', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }, { id: 'P3', name: 'C' }],
    rng: makeDeterministicRng(8)
  });
  finishSetup(state);
  assert.strictEqual(actionPassar(state, 'P1').ok, false); // has cards and targets
  state.players[0].hand = [];
  assert.strictEqual(actionPassar(state, 'P1').ok, false); // can still decode
  state.racks[1].decoded = true;
  state.racks[2].decoded = true;
  assert.strictEqual(getClientState(state, 'P1').canPass, true);
  assert.strictEqual(getClientState(state, 'P2').canPass, false);
  assert.strictEqual(actionPassar(state, 'P1').ok, true);
  assert.strictEqual(state.activePlayerIndex, 1);
});

test('Word stats for the end-of-game rating are recorded and hidden until the end', () => {
  const state = createGameState({
    players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }, { id: 'P3', name: 'C' }],
    difficulty: 'facil',
    rng: makeDeterministicRng(8)
  });
  finishSetup(state);
  const rack = state.racks[1];
  assert.strictEqual(actionDecodificar(state, 'P1', { targetRackId: rack.id, guess: 'Z'.repeat(rack.length) }).ok, true);
  assert.strictEqual(rack.stats.wrongGuesses, 1);
  assert.ok(getClientState(state, 'P3').racks.every((r) => r.stats === null));

  state.pendingAction = null;
  state.pendingHintQueue = [];
  state.activePlayerIndex = 0;
  const turn = state.turnNumber;
  assert.strictEqual(actionDecodificar(state, 'P1', { targetRackId: rack.id, guess: rack.secretWord }).ok, true);
  assert.strictEqual(rack.stats.decodedBy, 'P1');
  assert.strictEqual(rack.stats.decodedTurn, turn);
  assert.strictEqual(rack.stats.lettersOpen, 1); // só a letra inicial, não a palavra já aberta

  state.phase = 'lost';
  assert.strictEqual(getClientState(state, 'P3').racks[1].stats.wrongGuesses, 1);
});

test('2 jogadores: 2 especialistas para cada um, 1 por palavra, sem repetir; de 3 a 6 continua 1', () => {
  for (let n = 2; n <= 6; n++) {
    for (let seed = 1; seed <= 40; seed++) {
      const state = createGameState({ players: Array.from({ length: n }, (_, i) => ({ id: `P${i + 1}`, name: `J${i + 1}` })), rng: makeDeterministicRng(seed) });
      const all = state.players.flatMap((p) => p.specialists);
      assert.strictEqual(all.length, n === 2 ? 4 : n);
      assert.strictEqual(new Set(all.map((s) => s.id)).size, all.length, 'especialista repetido');
      assert.deepStrictEqual(all.map((s) => s.rackId), state.racks.map((r) => r.id), 'cada palavra com o seu');
      for (const p of state.players) {
        assert.strictEqual(p.handLimit, getInitialHandLimit(n) + (p.specialists.some((s) => s.id === 'estrategista') ? 1 : 0));
      }
    }
  }
});

test('2 jogadores: escolhas respeitadas e cada especialista gasto em separado', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const state = createGameState({
      players: [{ id: 'P1', name: 'A', specialistId2: 'oficial' }, { id: 'P2', name: 'B', specialistId: 'linguista', specialistId2: 'oficial' }],
      specialistMode: 'manual',
      rng: makeDeterministicRng(seed)
    });
    assert.strictEqual(state.players[0].specialists[1].id, 'oficial', 'o sorteio não toma uma escolha');
    assert.strictEqual(state.players[1].specialists[0].id, 'linguista');
    assert.strictEqual(new Set(state.players.flatMap((p) => p.specialists.map((s) => s.id))).size, 4);
  }
  const state = createGameState({
    players: [{ id: 'P1', name: 'A', specialistId: 'oficial', specialistId2: 'decifradora' }, { id: 'P2', name: 'B', specialistId: 'tecnico', specialistId2: 'validador' }],
    specialistMode: 'manual',
    rng: makeDeterministicRng(3)
  });
  finishSetup(state);
  state.signal = 3;
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'tecnico' }).ok, false, 'não é dele');
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'decifradora', position: 1 }).ok, true);
  assert.strictEqual(state.lastAction.text, 'usou o Especialista Decifradora de Padrões');
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'decifradora', position: 2 }).ok, false);
  assert.strictEqual(activateFreeSpecialist(state, 'P1', { specialistId: 'oficial' }).ok, true, 'o outro continua disponível');
  assert.deepStrictEqual(getClientState(state, 'P2').players[0].specialists.map((s) => s.used), [true, true]);
});

test('Partida salva antes dos 2 especialistas continua funcionando', () => {
  const state = createGameState({ players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }], rng: makeDeterministicRng(3) });
  finishSetup(state);
  for (const p of state.players) { delete p.specialists; p.specialistId = 'oficial'; p.specialistUsed = false; }
  state.signal = 3;
  assert.strictEqual(getClientState(state, 'P1').players[0].specialists.length, 1);
  assert.strictEqual(activateFreeSpecialist(state, 'P1').ok, true);
  assert.strictEqual(activateFreeSpecialist(state, 'P1').ok, false);
});

test('Sala com 2 agentes: escolhe um especialista por palavra, sem repetir', () => {
  const m = new RoomManager();
  const { room } = m.createOnlineRoom('s1', { playerName: 'Ana', specialistMode: 'manual' });
  m.joinOnlineRoom('s2', { code: room.code, playerName: 'Bruno' });
  assert.strictEqual(m.selectLobbySpecialist('s1', 'espia').ok, true);
  assert.strictEqual(m.selectLobbySpecialist('s1', 'espia', true).ok, false);
  assert.strictEqual(m.selectLobbySpecialist('s1', 'oficial', true).ok, true);
  assert.strictEqual(m.selectLobbySpecialist('s2', 'oficial').ok, false);
  m.startGame('s1');
  assert.deepStrictEqual(room.game.players[0].specialists.map((s) => s.id), ['espia', 'oficial']);
});

test('BOTs em 2 jogadores usam os dois especialistas e terminam a partida', () => {
  const { botStep } = require('../server/bot');
  let both = 0;
  for (let seed = 1; seed <= 25; seed++) {
    const rng = makeDeterministicRng(seed);
    const state = createGameState({ players: [{ id: 'P1', name: 'A' }, { id: 'P2', name: 'B' }], rng });
    for (let k = 0; k < 1500 && state.phase !== 'won' && state.phase !== 'lost'; k++) assert.ok(botStep(state, ['P1', 'P2'], 'normal', rng), 'BOT travou na semente ' + seed);
    assert.ok(state.phase === 'won' || state.phase === 'lost');
    if (state.players.some((p) => p.specialists.every((s) => s.used))) both++;
  }
  assert.ok(both > 0, 'nenhum BOT usou os dois');
});

test('Anfitrião expulsa: na sala de espera o lugar fica vago; na partida entra um BOT', () => {
  const m = new RoomManager();
  const { room } = m.createOnlineRoom('s1', { playerName: 'Ana' });
  const code = room.code;
  m.joinOnlineRoom('s2', { code, playerName: 'Bruno', deviceId: 'd2' });
  m.joinOnlineRoom('s3', { code, playerName: 'Carla', deviceId: 'd3' });
  m.addBot('s1');
  assert.strictEqual(m.kickPlayer('s2', 'P3').ok, false, 'só o anfitrião');
  assert.strictEqual(m.kickPlayer('s1', 'P1').ok, false, 'não a si mesmo');
  assert.strictEqual(m.kickPlayer('s1', 'P4').ok, false, 'BOT não');

  const out = m.kickPlayer('s1', 'P2');
  assert.strictEqual(out.kickedSocket, 's2');
  assert.deepStrictEqual(room.lobbyPlayers.map((p) => p.id), ['P1', 'P3', 'P4'], 'sem BOT no lugar');
  assert.strictEqual(m.getSocketContext('s2'), null);
  assert.strictEqual(m.joinOnlineRoom('s5', { code, playerName: 'Outro nome', deviceId: 'd2' }).ok, false, 'mesmo aparelho não volta');
  assert.strictEqual(m.joinOnlineRoom('s6', { code, playerName: 'Bruno', deviceId: 'd6' }).ok, true, 'outra pessoa com o mesmo nome entra');

  m.startGame('s1');
  const token = room.lobbyPlayers.find((p) => p.id === 'P3').sessionToken;
  assert.strictEqual(m.kickPlayer('s1', 'P3').ok, true);
  const seat = room.lobbyPlayers.find((p) => p.id === 'P3');
  assert.ok(seat.bot && !seat.standIn);
  const gp = room.game.players.find((p) => p.id === 'P3');
  assert.strictEqual(gp.name, '🤖 Carla');
  assert.strictEqual(gp.connected, true);
  assert.ok(m.botIds(room).includes('P3'));
  assert.strictEqual(m.joinOnlineRoom('s7', { code, playerName: 'Carla', deviceId: 'd3', sessionToken: token }).ok, false);
  assert.strictEqual(m.joinOnlineRoom('s7', { code, playerName: 'Carla', deviceId: 'd9', sessionToken: token }).ok, false, 'nem com a sessão antiga');
  assert.strictEqual(m.kickPlayer('s1', 'P3').ok, false, 'já é BOT');

  // quem caiu também pode ser expulso e aí não volta mais
  m.handleDisconnect('s6');
  assert.strictEqual(m.kickPlayer('s1', 'P2').ok, true);
  assert.strictEqual(m.joinOnlineRoom('s8', { code, playerName: 'Bruno', deviceId: 'd6' }).ok, false);
  assert.strictEqual(m.restartGame('s1').ok, true);
  m.returnToLobby('s1');
  assert.deepStrictEqual(room.lobbyPlayers.map((p) => p.id), ['P1', 'P4'], 'de volta à sala, os lugares ficam vagos');
});

console.log(`\nSummary: ${passed} test(s) passed.`);
