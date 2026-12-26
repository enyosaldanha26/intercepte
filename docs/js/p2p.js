// Versão GitHub Pages: o navegador de quem cria a sala faz o papel do servidor (PeerJS),
// e os amigos se conectam direto a ele. Imita a parte do Socket.IO que o jogo usa.
(function () {
  const PREFIX = 'intercepte-v2-';
  const SAVE_KEY = 'intercepte_host_room';
  const LEFT_KEY = 'intercepte_host_left'; // quando a página do anfitrião fechou
  const RETURN_MS = 60000; // o anfitrião saiu pelo botão: tempo para voltar
  const AWAY_MS = 180000; // minimizou, trocou de aplicativo ou ficou sem internet
  const PING_MS = 4000;
  const SILENCE_MS = 13000; // sem nenhum sinal do anfitrião por este tempo: a conexão morreu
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
    let lastSeen = 0; // convidado: último sinal do anfitrião
    let answersPing = false; // anfitrião com a página antiga não responde
    let lastTick = Date.now();
    let hiddenAt = 0;
    const done = new Map(); // anfitrião: jogadas já atendidas, para não repetir uma reenviada
    const awayStart = () => { if (hostCode) localStorage.setItem(LEFT_KEY, Date.now()); };
    const awayEnd = () => { if (hostCode) localStorage.removeItem(LEFT_KEY); };
    window.addEventListener('pagehide', awayStart);
    window.addEventListener('pageshow', awayEnd);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        return awayStart();
      }
      awayEnd();
      probe();
      // depois de muito tempo parado, o anfitrião se registra de novo para poder ser encontrado
      if (hostCode && peer && !peer.destroyed && Date.now() - hiddenAt > 20000) {
        if (peer.disconnected) peer.reconnect();
        else peer.disconnect();
      }
    });

    // O celular derruba a conexão com a tela apagada sem avisar o jogo: por isso a conferência constante
    setInterval(() => {
      const now = Date.now();
      const slept = now - lastTick > PING_MS * 2.5;
      lastTick = now;
      if (!link) return;
      if (slept) return probe();
      if (answersPing && now - lastSeen > SILENCE_MS) return waitHost();
      link.send({ ping: 1 });
    }, PING_MS);

    // Voltou à tela: a conexão ainda responde? Se não, refaz
    function probe() {
      const conn = link;
      if (!conn || !answersPing) return;
      const asked = Date.now();
      conn.send({ ping: 1 });
      setTimeout(() => {
        if (link === conn && lastSeen < asked) waitHost({ quiet: true });
      }, 3000);
    }

    const { handle } = createHandlers(manager, (id, event, data) => {
      const text = JSON.stringify(data);
      if (id === ME) setTimeout(() => { persist(); fire(event, JSON.parse(text)); }); // salva também as jogadas dos BOTs
      else conns.get(id)?.send({ event, data: text });
    });

    // Guarda a sala no aparelho do anfitrião, para sobreviver a um F5
    function persist() {
      const ctx = manager.getSocketContext(ME);
      try {
        if (ctx) localStorage.setItem(SAVE_KEY, JSON.stringify(ctx.room));
      } catch { /* sem espaço no aparelho: a partida segue, só não fica guardada */ }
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
          setTimeout(() => {
            if (peer === candidate && !candidate.destroyed && candidate.disconnected) candidate.reconnect();
          }, 1000);
        });
        candidate.on('connection', (conn) => {
          conn.on('open', () => conns.set(conn.peer, conn));
          conn.on('data', (msg) => {
            if (peer !== candidate || !msg) return;
            if (msg.ping) return conn.send({ pong: 1 });
            if (!GUEST_EVENTS.test(msg.event)) return;
            if (msg.uid && done.has(msg.uid)) return conn.send({ ack: msg.id, res: done.get(msg.uid) });
            const payload = { ...msg.payload };
            if (msg.event === 'room:join') payload.code = hostCode;
            handle(conn.peer, msg.event, payload, (res) => {
              if (msg.uid) {
                done.set(msg.uid, res);
                if (done.size > 60) done.delete(done.keys().next().value);
              }
              conn.send({ ack: msg.id, res });
            });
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
      session = null;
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
      let over = false;
      const fail = () => {
        if (over || peer !== mine) return;
        over = true;
        closeAll();
        cb?.({ ok: false, error: `Sala "${code}" não encontrada. O anfitrião precisa estar com o jogo aberto.` });
      };
      setTimeout(fail, 15000);
      mine.on('error', fail);
      mine.on('open', () => {
        const conn = mine.connect(PREFIX + code, { reliable: true });
        conn.on('open', () => {
          over = true;
          enter(conn, { ...payload, code }, cb);
        });
      });
    }

    // Conexão aberta com o anfitrião: entra (ou volta) na sala
    function enter(conn, payload, cb) {
      link = conn;
      session = payload;
      lastSeen = Date.now();
      answersPing = false;
      conn.send({ ping: 1 });
      conn.on('data', (msg) => {
        if (link === conn) lastSeen = Date.now();
        if (msg.pong) {
          answersPing = true;
          return;
        }
        if (msg.event === 'room:away') return waitHost({ left: true });
        if (msg.event === 'room:closed') { // a sala acabou: não há mais a quem se reconectar
          leaving = true;
          link = null;
        }
        if (msg.event) return fire(msg.event, JSON.parse(msg.data));
        const waiting = pending.get(msg.ack);
        pending.delete(msg.ack);
        waiting?.cb(msg.res);
      });
      conn.on('close', () => {
        if (!leaving && link === conn) waitHost();
      });
      send('room:join', payload, (res) => {
        if (res.ok) session = { ...payload, sessionToken: res.sessionToken };
        cb?.(res);
        // jogada feita enquanto a conexão estava caída: vai agora
        if (res.ok) for (const [id, p] of [...pending]) if (p.uid) post(id, p);
      });
    }

    // Sem contato com o anfitrião: tenta alcançá-lo de novo; quando o tempo acaba, a sala acaba
    // left: ele saiu pelo botão. quiet: talvez só a minha conexão tenha caído, então o aviso espera um pouco
    function waitHost({ left = false, quiet = false } = {}) {
      if (!link) return;
      link = null;
      const { code } = session;
      const ms = left ? RETURN_MS : AWAY_MS;
      const until = Date.now() + ms;
      const tell = (reconnecting) => fire('host:away', { code, until, reconnecting, minutes: ms / 60000, offline: !navigator.onLine });
      tell(quiet);
      reach(session, ms, (res) => {
        if (res.ok) return fire('host:back');
        closeAll();
        fire('room:closed', { code, timeout: true });
      }, quiet ? 0 : 2000); // antes disso a conexão antiga ainda pode atender
      const id = waitId;
      if (quiet) setTimeout(() => { if (id === waitId) tell(false); }, 12000);
    }

    // Tenta entrar na sala várias vezes, até conseguir ou acabar o tempo
    function reach(back, ms, done, delay = 0) {
      for (const [key, p] of [...pending]) if (!p.uid) pending.delete(key); // as jogadas esperam a volta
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
      const p = { cb, event, payload };
      // jogada: se a resposta não chegar, refaz a conexão e envia de novo
      if (cb && /^action:/.test(event) && event !== 'action:decode_preview') p.uid = `${Date.now()}-${Math.random()}`;
      if (cb) pending.set(id, p);
      post(id, p);
    }

    function post(id, p) {
      const conn = link;
      if (!conn) return; // sem conexão: vai quando ela voltar
      conn.send({ id, event: p.event, payload: p.payload, uid: p.uid });
      if (!p.uid) return;
      p.tries = (p.tries || 0) + 1;
      setTimeout(() => {
        if (pending.get(id) !== p || link !== conn) return;
        if (p.tries < 3) return waitHost({ quiet: true });
        pending.delete(id);
        p.cb({ ok: false, error: 'A jogada não chegou ao Anfitrião. Tente de novo.' });
      }, 5000);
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
          return reach({ ...data, code }, data.reloaded ? AWAY_MS : 15000, (res) => {
            if (!res.ok) closeAll();
            cb?.(res);
          });
        }
        if (!room) return join(code, data, cb);
        const left = Number(localStorage.getItem(LEFT_KEY));
        localStorage.removeItem(LEFT_KEY);
        if (left && Date.now() - left > AWAY_MS && room.lobbyPlayers.slice(1).some((p) => !p.bot || p.standIn)) {
          localStorage.removeItem(SAVE_KEY);
          return cb?.({ ok: false, ended: true, error: 'A sala foi encerrada: você ficou mais de 3 minutos fora.' });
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
        room.lobbyPlayers.slice(1).forEach((p) => manager.standIn(room, p, AWAY_MS));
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

      // convidado sem conexão no momento: a jogada fica guardada e vai na volta
      if (link || (!hostCode && session && !leaving && event.startsWith('action:'))) return send(event, data, cb);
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
