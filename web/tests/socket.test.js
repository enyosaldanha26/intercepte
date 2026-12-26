const assert = require('assert');
const { io: ioClient } = require('socket.io-client');
const { createAppServer } = require('../server/index');

function waitEvent(socket, eventName) {
  return new Promise((resolve) => socket.once(eventName, resolve));
}

function emitAck(socket, eventName, payload) {
  return new Promise((resolve) => socket.emit(eventName, payload, resolve));
}

async function run() {
  console.log('\n--- INTERCEPTE v2.0 Socket Integration Test ---');
  const { server } = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}`;

  const c1 = ioClient(url, { transports: ['websocket'] });
  const c2 = ioClient(url, { transports: ['websocket'] });
  await Promise.all([waitEvent(c1, 'connect'), waitEvent(c2, 'connect')]);

  try {
    let s1 = null;
    let s2 = null;
    c1.on('room:state', (st) => { s1 = st; });
    c2.on('room:state', (st) => { s2 = st; });

    // Create online room
    const created = await emitAck(c1, 'room:create_online', { playerName: 'Ana', difficulty: 'medio' });
    assert.strictEqual(created.ok, true);
    assert.strictEqual(created.code.length, 4);

    // Join online room
    const joined = await emitAck(c2, 'room:join', { code: created.code, playerName: 'Bruno' });
    assert.strictEqual(joined.ok, true);

    // Start game
    const started = await emitAck(c1, 'game:start', {});
    assert.strictEqual(started.ok, true);

    await new Promise((r) => setTimeout(r, 80));
    assert(s1 && s1.game && s2 && s2.game, 'Ambos clientes devem receber estado do jogo');
    assert.strictEqual(s1.game.racks.length, 4, 'Modo 2 jogadores deve gerar 4 palavras');

    // Privacy check: Ana cannot see Bruno's words or hand
    assert.notStrictEqual(s1.game.racks[0].secretWord, null);
    assert.strictEqual(s1.game.racks[2].secretWord, null);
    assert.strictEqual(s1.game.players[1].hand, null);
    assert.notStrictEqual(s2.game.racks[2].secretWord, null);
    assert.strictEqual(s2.game.racks[0].secretWord, null);
    assert.strictEqual(s2.game.players[0].hand, null);

    // Reveal initial letters for all 4 racks
    assert.strictEqual((await emitAck(c1, 'action:reveal_initial', { rackId: 'R1', position: 1 })).ok, true);
    assert.strictEqual((await emitAck(c1, 'action:reveal_initial', { rackId: 'R2', position: 1 })).ok, true);
    assert.strictEqual((await emitAck(c2, 'action:reveal_initial', { rackId: 'R3', position: 1 })).ok, true);
    assert.strictEqual((await emitAck(c2, 'action:reveal_initial', { rackId: 'R4', position: 1 })).ok, true);

    await new Promise((r) => setTimeout(r, 80));
    assert.strictEqual(s1.game.phase, 'playing');

    // Ana plays 1 card in Varredura
    const firstCard = s1.game.players[0].hand[0];
    const scanRes = await emitAck(c1, 'action:varredura', {
      plays: [{
        cardId: firstCard.id,
        slotIndex: 0,
        chosenVowel: firstCard.isWildVowel ? 'A' : undefined
      }]
    });
    assert.strictEqual(scanRes.ok, true, scanRes.error);

    await new Promise((r) => setTimeout(r, 80));
    assert(s2.game.scanSlots[0] !== null || s2.game.discardPile.length > 0, 'Bruno deve ver a carta jogada por Ana em tempo real');

    // Chat check
    const chatRes = await emitAck(c2, 'chat:send', { text: 'Boa varredura!' });
    assert.strictEqual(chatRes.ok, true);
    await new Promise((r) => setTimeout(r, 60));
    assert.strictEqual(s1.chat[s1.chat.length - 1].text, 'Boa varredura!');

    // O anfitrião expulsa Bruno: ele é avisado e um BOT assume
    const kicked = waitEvent(c2, 'room:kicked');
    assert.strictEqual((await emitAck(c2, 'room:kick', { playerId: 'P1' })).ok, false);
    assert.strictEqual((await emitAck(c1, 'room:kick', { playerId: 'P2' })).ok, true);
    assert.strictEqual((await kicked).code, created.code);
    await new Promise((r) => setTimeout(r, 60));
    assert.strictEqual(s1.lobbyPlayers[1].bot, true);
    assert.strictEqual((await emitAck(c2, 'chat:send', { text: 'oi' })).ok, false);

    // O anfitrião sai: quem está na sala é avisado
    const r2 = await emitAck(c1, 'room:create_online', { playerName: 'Ana' });
    await emitAck(c2, 'room:join', { code: r2.code, playerName: 'Bia' });
    await emitAck(c1, 'game:start', {});
    const closed = waitEvent(c2, 'room:closed');
    await emitAck(c1, 'room:leave', {});
    assert.deepStrictEqual(await closed, { code: r2.code, playing: true });

    console.log('  PASS  Online room creation, join, privacy, setup, varredura & chat verified!');
  } finally {
    c1.disconnect();
    c2.disconnect();
    server.close();
  }
}

run().catch((err) => {
  console.error('  FAIL ', err);
  process.exit(1);
});
