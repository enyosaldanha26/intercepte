const http = require('http');
const path = require('path');
const os = require('os');
const express = require('express');
const { Server } = require('socket.io');
const RoomManager = require('./roomManager');
const createHandlers = require('./handlers');
const { SPECIALISTS, PLAYER_COLORS, RACK_COLORS, COLOR_BANDS, DIFFICULTIES, VOWELS } = require('./data/constants');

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
      rackColors: RACK_COLORS,
      colorBands: COLOR_BANDS,
      difficulties: DIFFICULTIES,
      vowels: VOWELS
    });
  });

  const { handle, names } = createHandlers(roomManager, (socketId, event, data) => {
    io.sockets.sockets.get(socketId)?.emit(event, data);
  });

  io.on('connection', (socket) => {
    for (const event of names) {
      socket.on(event, (payload, cb) => handle(socket.id, event, payload, cb));
    }
    socket.on('disconnect', () => handle(socket.id, 'disconnect'));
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
