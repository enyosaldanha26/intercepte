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
