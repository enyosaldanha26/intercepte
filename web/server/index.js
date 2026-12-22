const http = require('http');
const path = require('path');
const os = require('os');
const express = require('express');
const { Server } = require('socket.io');
const RoomManager = require('./roomManager');
const { SPECIALISTS, PLAYER_COLORS, COLOR_BANDS, DIFFICULTIES, VOWELS } = require('./data/constants');

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const addrs = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        addrs.push(net.address);
      }
    }
  }
  return addrs;
}

function createAppServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: '*' }
  });

  const roomManager = new RoomManager();
  const publicDir = path.join(__dirname, '..', 'public');

  app.use(express.static(publicDir, { maxAge: 0 }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, rooms: roomManager.rooms.size, uptime: process.uptime() });
  });

  app.get('/api/meta', (_req, res) => {
    res.json({
      specialists: SPECIALISTS,
      playerColors: PLAYER_COLORS,
      colorBands: COLOR_BANDS,
      difficulties: DIFFICULTIES,
      vowels: VOWELS
    });
  });

  function emitRoomState(room, events = []) {
    if (!room) return;
    if (room.mode === 'local') {
      const sock = io.sockets.sockets.get(room.ownerSocketId);
      if (sock) {
        // Send each player's sanitized view in a map so the local client can switch perspectives cleanly
        const views = {};
        for (const p of room.lobbyPlayers) {
          views[p.id] = roomManager.getSnapshotForPlayer(room, p.id);
        }
        sock.emit('room:state', {
          ...views['P1'],
          localViews: views,
          events
        });
      }
    } else {
      for (const p of room.lobbyPlayers) {
        if (!p.connected || !p.socketId) continue;
        const sock = io.sockets.sockets.get(p.socketId);
        if (sock) {
          sock.emit('room:state', {
            ...roomManager.getSnapshotForPlayer(room, p.id),
            events
          });
        }
      }
    }
  }

  function safeAck(cb, payload) {
    if (typeof cb === 'function') cb(payload);
  }

  io.on('connection', (socket) => {
    socket.on('room:create_online', (payload, cb) => {
      const res = roomManager.createOnlineRoom(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      socket.join(res.room.code);
      safeAck(cb, { ok: true, code: res.room.code, playerId: res.playerId, sessionToken: res.sessionToken, mode: 'online' });
      emitRoomState(res.room);
    });

    socket.on('room:create_local', (payload, cb) => {
      const res = roomManager.createLocalRoom(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      socket.join(res.room.code);
      safeAck(cb, { ok: true, code: res.room.code, playerId: res.playerId, sessionToken: res.sessionToken, mode: 'local' });
      emitRoomState(res.room);
    });

    socket.on('room:join', (payload, cb) => {
      const res = roomManager.joinOnlineRoom(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      socket.join(res.room.code);
      safeAck(cb, {
        ok: true,
        code: res.room.code,
        playerId: res.playerId,
        sessionToken: res.sessionToken,
        reconnected: !!res.reconnected,
        mode: 'online'
      });
      emitRoomState(res.room);
    });

    socket.on('room:reconnect_local', (payload, cb) => {
      const res = roomManager.reconnectLocalRoom(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      socket.join(res.room.code);
      safeAck(cb, { ok: true, code: res.room.code, playerId: res.playerId, sessionToken: res.sessionToken, mode: 'local' });
      emitRoomState(res.room);
    });

    socket.on('room:leave', (_payload, cb) => {
      const res = roomManager.leaveRoom(socket.id);
      if (res && res.code) socket.leave(res.code);
      if (res && res.room) emitRoomState(res.room);
      safeAck(cb, { ok: true });
    });

    socket.on('lobby:settings', (payload, cb) => {
      const res = roomManager.updateSettings(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room);
      safeAck(cb, { ok: true });
    });

    socket.on('lobby:specialist', (payload, cb) => {
      const res = roomManager.selectLobbySpecialist(socket.id, payload?.specialistId ?? null);
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room);
      safeAck(cb, { ok: true });
    });

    socket.on('game:start', (_payload, cb) => {
      const res = roomManager.startGame(socket.id);
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room, [{ type: 'setup_started' }]);
      safeAck(cb, { ok: true });
    });

    socket.on('game:restart', (payload, cb) => {
      const res = roomManager.restartGame(socket.id, payload || null);
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room, [{ type: 'setup_started' }]);
      safeAck(cb, { ok: true });
    });

    socket.on('game:return_lobby', (_payload, cb) => {
      const res = roomManager.returnToLobby(socket.id);
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room);
      safeAck(cb, { ok: true });
    });

    const actionMap = {
      'action:reveal_initial': 'reveal_initial',
      'action:swap_dead_vowel': 'swap_dead_vowel',
      'action:varredura': 'varredura',
      'action:sintonizar': 'sintonizar',
      'action:decodificar': 'decodificar',
      'action:specialist': 'specialist',
      'action:passar': 'passar',
      'action:resolve_pending': 'resolve_pending'
    };

    for (const [eventName, actionType] of Object.entries(actionMap)) {
      socket.on(eventName, (payload, cb) => {
        const res = roomManager.executeGameAction(socket.id, actionType, payload || {});
        if (!res.ok) return safeAck(cb, res);
        emitRoomState(res.room, res.events);
        safeAck(cb, { ok: true, events: res.events });
      });
    }

    socket.on('chat:send', (payload, cb) => {
      const res = roomManager.addChatMessage(socket.id, payload || {});
      if (!res.ok) return safeAck(cb, res);
      emitRoomState(res.room, [{ type: 'chat', message: res.message }]);
      safeAck(cb, { ok: true });
    });

    socket.on('disconnect', () => {
      const room = roomManager.handleDisconnect(socket.id);
      if (room) emitRoomState(room);
    });
  });

  return { app, server, io, roomManager };
}

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  const { server } = createAppServer();
  server.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('===============================================');
    console.log('  INTERCEPTE v2.0 — Servidor Web Iniciado');
    console.log('===============================================');
    console.log(`  Local:   http://localhost:${PORT}`);
    for (const ip of getLanAddresses()) {
      console.log(`  Wi-Fi:   http://${ip}:${PORT}`);
    }
    console.log('===============================================');
    console.log('');
  });
}

module.exports = { createAppServer };
