// Versão GitHub Pages: o navegador de quem cria a sala faz o papel do servidor (PeerJS),
// e os amigos se conectam direto a ele. Imita a parte do Socket.IO que o jogo usa.
(function () {
  const PREFIX = 'intercepte-v2-';
  const SAVE_KEY = 'intercepte_host_room';
  const ME = 'me';
  const GUEST_EVENTS = /^(room:join|room:leave|lobby:|game:|action:|chat:)/;

  window.io = function () {
    const RoomManager = window.requireGame('roomManager');
    const createHandlers = window.requireGame('handlers');
    const listeners = {};
    const fire = (event, data) => (listeners[event] || []).forEach((fn) => fn(data));

    const manager = new RoomManager();
    const conns = new Map(); // anfitrião: conexões dos convidados
    const pending = new Map(); // convidado: respostas esperadas
    let peer = null;
    let link = null; // convidado: conexão com o anfitrião
    let hostCode = null;
    let leaving = false;
    let seq = 0;

    const { handle } = createHandlers(manager, (id, event, data) => {
      const text = JSON.stringify(data);
      if (id === ME) setTimeout(() => { persist(); fire(event, JSON.parse(text)); }); // salva também as jogadas dos BOTs
      else conns.get(id)?.send({ event, data: text });
    });

    // Guarda a sala no aparelho do anfitrião, para sobreviver a um F5
    function persist() {
      const ctx = manager.getSocketContext(ME);
      if (ctx) localStorage.setItem(SAVE_KEY, JSON.stringify(ctx.room));
    }
    function savedRoom(code, token) {
      try {
        const room = JSON.parse(localStorage.getItem(SAVE_KEY));
        return room && room.code === code && room.lobbyPlayers[0].sessionToken === token ? room : null;
      } catch {
        return null;
      }
    }

    function openHost(code, tries = 1) {
      return new Promise((resolve, reject) => {
        const candidate = new Peer(PREFIX + code);
        let opened = false;
        candidate.on('open', () => {
          opened = true;
          peer = candidate;
          hostCode = code;
          resolve();
        });
        candidate.on('error', (err) => {
          if (opened) return; // erro depois de aberta: a sala continua
          candidate.destroy();
          if (tries <= 1) return reject(err);
          setTimeout(() => openHost(code, tries - 1).then(resolve, reject), 2000);
        });
        candidate.on('disconnected', () => {
          if (!candidate.destroyed) candidate.reconnect();
        });
        candidate.on('connection', (conn) => {
          conn.on('open', () => conns.set(conn.peer, conn));
          conn.on('data', (msg) => {
            if (peer !== candidate || !msg || !GUEST_EVENTS.test(msg.event)) return;
            const payload = { ...msg.payload };
            if (msg.event === 'room:join') payload.code = hostCode;
            handle(conn.peer, msg.event, payload, (res) => conn.send({ ack: msg.id, res }));
            persist();
          });
          conn.on('close', () => {
            conns.delete(conn.peer);
            handle(conn.peer, 'disconnect');
            persist();
          });
        });
      });
    }

    // wait: tempo para a última mensagem (sala encerrada) chegar aos convidados
    function closeAll(wait = 0) {
      leaving = true;
      link = null;
      hostCode = null;
      conns.clear();
      pending.clear();
      const old = peer;
      peer = null;
      if (wait && old) setTimeout(() => old.destroy(), wait);
      else old?.destroy();
    }

    function join(code, payload, cb) {
      closeAll();
      leaving = false;
      const mine = new Peer();
      peer = mine;
      let done = false;
      const fail = () => {
        if (done || peer !== mine) return;
        done = true;
        closeAll();
        cb?.({ ok: false, error: `Sala "${code}" não encontrada. O anfitrião precisa estar com o jogo aberto.` });
      };
      setTimeout(fail, 15000);
      mine.on('error', fail);
      mine.on('open', () => {
        const conn = mine.connect(PREFIX + code, { reliable: true });
        conn.on('open', () => {
          done = true;
          link = conn;
          send('room:join', { ...payload, code }, cb);
        });
        conn.on('data', (msg) => {
          if (msg.event === 'room:closed') { // o anfitrião saiu: não há mais a quem se reconectar
            leaving = true;
            link = null;
          }
          if (msg.event) return fire(msg.event, JSON.parse(msg.data));
          const waiting = pending.get(msg.ack);
          pending.delete(msg.ack);
          waiting?.(msg.res);
        });
        conn.on('close', () => {
          if (leaving) return;
          fire('disconnect');
          setTimeout(() => location.reload(), 3000); // volta com a sessão salva
        });
      });
    }

    function send(event, payload, cb) {
      const id = ++seq;
      if (cb) pending.set(id, cb);
      link.send({ id, event, payload });
    }

    function emit(event, payload, cb) {
      const data = payload || {};

      if (event === 'room:leave') {
        if (link) {
          leaving = true;
          send(event, data);
          setTimeout(closeAll, 300);
        } else {
          handle(ME, event, data);
          localStorage.removeItem(SAVE_KEY);
          closeAll(1500);
        }
        cb?.({ ok: true });
        return;
      }

      if (event === 'room:create_online') {
        closeAll();
        leaving = false;
        handle(ME, event, data, (res) => {
          if (!res.ok) return cb?.(res);
          openHost(res.code).then(
            () => cb?.(res),
            () => cb?.({ ok: false, error: 'Não foi possível abrir a sala. Verifique a internet e tente de novo.' })
          );
        });
        persist();
        return;
      }

      if (event === 'room:join') {
        const code = String(data.code || '').trim().toUpperCase();
        const room = savedRoom(code, data.sessionToken);
        if (!room) return join(code, data, cb);
        // o próprio anfitrião voltando
        // só as pessoas precisam se reconectar; os BOTs continuam na mesa
        room.lobbyPlayers.forEach((p) => {
          p.connected = !!p.bot && !p.standIn;
          const seat = room.game?.players.find((g) => g.id === p.id);
          if (seat) seat.connected = p.connected;
        });
        delete room.botTimer;
        room.lobbyPlayers.slice(1).forEach((p) => manager.standIn(room, p, 15000));
        manager.rooms.set(code, room);
        openHost(code, 6).then(
          () => { handle(ME, event, data, cb); persist(); },
          () => cb?.({ ok: false, error: 'Não foi possível reabrir a sala.' })
        );
        return;
      }

      if (event === 'room:reconnect_local') {
        const room = savedRoom(String(data.code || ''), data.sessionToken);
        if (room) manager.rooms.set(room.code, room);
      }

      if (link) return send(event, data, cb);
      handle(ME, event, data, cb);
      persist();
    }

    return {
      on(event, fn) {
        (listeners[event] = listeners[event] || []).push(fn);
      },
      emit
    };
  };
})();
