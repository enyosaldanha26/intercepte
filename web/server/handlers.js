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
