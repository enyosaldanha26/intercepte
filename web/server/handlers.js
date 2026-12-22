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
