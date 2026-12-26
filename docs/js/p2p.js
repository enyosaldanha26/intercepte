// Versão GitHub Pages: o navegador de quem cria a sala faz o papel do servidor (PeerJS),
// e os amigos se conectam direto a ele. Imita a parte do Socket.IO que o jogo usa.
(function () {
  const PREFIX = 'intercepte-v2-';
  const SAVE_KEY = 'intercepte_host_room';
  const LEFT_KEY = 'intercepte_host_left'; // quando a página do anfitrião fechou
  const RETURN_MS = 60000; // tempo que os convidados esperam o anfitrião voltar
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
    let session = null; // convidado: dados para voltar à sala
    let waitId = 0; // convidado: espera em andamento pelo anfitrião
    window.addEventListener('pagehide', () => {
      if (hostCode) localStorage.setItem(LEFT_KEY, Date.now());
    });
    window.addEventListener('pageshow', () => {
      if (hostCode) localStorage.removeItem(LEFT_KEY);
    });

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
          // ao fechar a sala, religar aqui prenderia o código dela
          if (peer === candidate && !candidate.destroyed) candidate.reconnect();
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
            if (conns.get(conn.peer) !== conn) return; // conexão antiga de quem já voltou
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
      waitId++;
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
          enter(conn, { ...payload, code }, cb);
        });
      });
    }

    // Conexão aberta com o anfitrião: entra (ou volta) na sala
    function enter(conn, payload, cb) {
      link = conn;
      session = payload;
      conn.on('data', (msg) => {
        if (msg.event === 'room:away') return waitHost();
        if (msg.event === 'room:closed') { // a sala acabou: não há mais a quem se reconectar
          leaving = true;
          link = null;
        }
        if (msg.event) return fire(msg.event, JSON.parse(msg.data));
        const waiting = pending.get(msg.ack);
        pending.delete(msg.ack);
        waiting?.(msg.res);
      });
      conn.on('close', () => {
        if (!leaving && link === conn) waitHost();
      });
      send('room:join', payload, (res) => {
        if (res.ok) session = { ...payload, sessionToken: res.sessionToken };
        cb?.(res);
      });
    }

    // O anfitrião sumiu: tenta alcançá-lo de novo por 1 minuto; depois disso a sala acaba
    function waitHost() {
      if (!link) return;
      link = null;
      const { code } = session;
      fire('host:away', { code, until: Date.now() + RETURN_MS, offline: !navigator.onLine });
      reach(session, RETURN_MS, (res) => {
        if (res.ok) return fire('host:back');
        closeAll();
        fire('room:closed', { code, timeout: true });
      }, 2000); // antes disso a conexão antiga ainda pode atender
    }

    // Tenta entrar na sala várias vezes, até conseguir ou acabar o tempo
    function reach(back, ms, done, delay = 0) {
      pending.clear();
      const id = ++waitId;
      const until = Date.now() + ms;
      // cada tentativa usa uma conexão nova: reaproveitar a antiga às vezes trava
      const tick = () => {
        if (id !== waitId) return;
        if (Date.now() >= until) {
          waitId++;
          return done({ ok: false, error: 'Não foi possível voltar à sala.' });
        }
        peer?.destroy();
        const mine = new Peer();
        peer = mine;
        let over = false;
        const next = (ms) => {
          if (over) return;
          over = true;
          setTimeout(tick, ms);
        };
        setTimeout(next, 5000, 0);
        mine.on('error', () => next(1500));
        mine.on('open', () => {
          const conn = mine.connect(PREFIX + back.code, { reliable: true });
          conn.on('open', () => {
            if (over || id !== waitId) return conn.close();
            over = true;
            waitId++;
            enter(conn, back, done);
          });
        });
      };
      setTimeout(tick, delay);
    }

    // O anfitrião saiu pelo botão com gente na sala: guarda tudo por 1 minuto, para ele poder voltar
    function pauseRoom() {
      const room = manager.getSocketContext(ME)?.room;
      const over = ['won', 'lost'].includes(room?.game?.phase);
      if (room?.mode !== 'online' || over || !room.lobbyPlayers.slice(1).some((p) => !p.bot && p.connected)) return false;
      persist();
      clearTimeout(room.botTimer);
      manager.rooms.delete(room.code);
      manager.socketToRoom.clear();
      conns.forEach((conn) => conn.send({ event: 'room:away' }));
      closeAll(1500);
      return true;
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
          const mine = peer;
          setTimeout(() => { if (peer === mine) closeAll(); }, 300);
        } else if (pauseRoom()) {
          cb?.({ ok: true, returnUntil: Date.now() + RETURN_MS });
          return;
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
        if (!room && data.sessionToken) {
          // página atualizada: volta para o lugar; se o anfitrião também caiu, espera por ele
          closeAll();
          leaving = false;
          return reach({ ...data, code }, data.reloaded ? RETURN_MS : 15000, (res) => {
            if (!res.ok) closeAll();
            cb?.(res);
          });
        }
        if (!room) return join(code, data, cb);
        const left = Number(localStorage.getItem(LEFT_KEY));
        localStorage.removeItem(LEFT_KEY);
        if (left && Date.now() - left > RETURN_MS && room.lobbyPlayers.slice(1).some((p) => !p.bot || p.standIn)) {
          localStorage.removeItem(SAVE_KEY);
          return cb?.({ ok: false, ended: true, error: 'A sala foi encerrada: você ficou mais de 1 minuto fora.' });
        }
        leaving = false;
        // o próprio anfitrião voltando
        // só as pessoas precisam se reconectar; os BOTs continuam na mesa
        room.lobbyPlayers.forEach((p) => {
          p.connected = !!p.bot && !p.standIn;
          p.socketId = null;
          const seat = room.game?.players.find((g) => g.id === p.id);
          if (seat) seat.connected = p.connected;
        });
        delete room.botTimer;
        room.lobbyPlayers.slice(1).forEach((p) => manager.standIn(room, p, 15000));
        manager.rooms.set(code, room);
        const id = waitId;
        openHost(code, 25).then(
          () => {
            if (id !== waitId) return closeAll(); // desistiu enquanto a sala reabria
            handle(ME, event, data, cb); persist(); },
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
