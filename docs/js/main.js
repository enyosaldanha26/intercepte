import { renderBoard } from './board.js?v=34eaeadd';
import { renderOpponents, renderMyRacks, renderZoom, renderRackSlots, canUseSpecialist } from './racks.js?v=34eaeadd';
import {
  closeModal,
  showHelpModal,
  showSpecialistZoomModal,
  showWildVowelModal,
  showDecodeModal,
  renderDecodeWatch,
  showSuccessBanner,
  showFailBanner,
  showHintBanner,
  showRedZoneBanner,
  showSpecialistActivateModal,
  showPendingActionModal,
  showEndgameModal
} from './modals.js?v=34eaeadd';
import { isMuted, toggleMute, playSfx } from './sound.js?v=34eaeadd';
import { playTuneAnimation, playSignalLost, playVictory, cancelEffects } from './effects.js?v=34eaeadd';

import { mountFeedback, closeFeedback } from './feedback.js?v=34eaeadd';

const STORAGE_KEY = 'intercepte_session_v2';
const LAST_ROOM_KEY = 'intercepte_last_room';

const socket = io();
let meta = null;
let rawSnapshot = null; // full payload from server (includes localViews if mode==='local')
let localViewerId = 'P1';
let hotseatEnabled = false;
let lastChatCount = 0;
let lastEndedKey = null;
let lastPendingKey = null;
let lastEventsSig = null;
let leftCode = null; // sala que acabei de deixar: ignora atualizações atrasadas dela
let shownSignal = null; // posição do marcador que está na tela
let heldSignal = null; // marcador parado enquanto o letreiro de falha passa
let holdingModals = false;
let holdTimer = null;
let ghosts = []; // cartas sem cubo que ainda aparecem no tabuleiro
let flying = 0; // cartas a caminho do descarte
let shownLamps = []; // lâmpadas do desenho anterior
let litLamps = []; // lâmpadas alcançadas, ainda na tela até piscarem
let lampsBlinking = false;
let heldHint = null; // letreiro da dica que espera a lâmpada
let heldCube = null; // cubo de um Sintonizar certo, ainda desenhado na carta
let heldEmergency = false; // letreiro da zona vermelha que espera o marcador chegar
const incoming = new Set(); // cartas cujos cubos ainda estão a caminho

const uiState = {
  actionMode: null, // 'varredura' | 'sintonizar' | 'decodificar'
  pendingSlotPick: null, // { cardId, chosenVowel?, isTecnicoQueue?, stepIndex?, reservedSlots?, plays? }
  tecnicoMode: false,
  tecnicoSelected: [], // [{ cardId, chosenVowel? }]
  tuneState: null, // { targetRackId, letter, positions: [], useValidador: false }
  validadorArmed: false, // Validador ativado pelo botão: o próximo Sintonizar já começa com 2 posições
  hiddenSecrets: {},
  openFound: {}, // palavras suas já descobertas que a pessoa abriu no celular
  zoomRackId: null, // colega ampliado na tela
  watchDismissed: null, // Decodificar de colega que este jogador fechou
  tuneLetter: null, // letra escolhida no tabuleiro para o Sintonizar
  pendingMinimized: false
};

// Botão flutuante que reabre a janela minimizada
function pendingChip() {
  let chip = document.getElementById('pending-chip');
  if (!chip) {
    chip = document.createElement('button');
    chip.id = 'pending-chip';
    chip.className = 'pending-chip hidden';
    chip.addEventListener('click', () => {
      uiState.pendingMinimized = false;
      lastPendingKey = null;
      renderAll();
    });
    document.body.appendChild(chip);
  }
  return chip;
}

function addMinimizeButton() {
  const box = document.querySelector('#modal-root .modal-box');
  if (!box) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-ghost btn-xs modal-minimize';
  btn.textContent = '— Minimizar';
  btn.addEventListener('click', () => {
    uiState.pendingMinimized = true;
    closeModal();
    renderAll();
  });
  box.prepend(btn);
}

function zoomRoot() {
  let root = document.getElementById('zoom-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'zoom-root';
    root.className = 'zoom-root hidden';
    root.addEventListener('click', (e) => {
      if (e.target === root) closeZoom();
    });
    document.body.appendChild(root);
  }
  return root;
}

function closeZoomSilently() {
  uiState.zoomRackId = null;
  uiState.tuneState = null;
  zoomRoot().classList.add('hidden');
}

function closeZoom() {
  uiState.actionMode = null;
  uiState.tuneLetter = null;
  uiState.zoomRackId = null;
  uiState.tuneState = null;
  uiState.validadorArmed = false;
  renderAll();
}

function leaveRoom(done) {
  closeFeedback();
  leftCode = rawSnapshot?.code || null;
  const session = loadSession();
  // sala que acaba com a saída (anfitrião sozinho) não serve mais como "última sala"
  const wasHost = rawSnapshot?.mode === 'online' && rawSnapshot.hostId === rawSnapshot.youId;
  socket.emit('room:leave', {}, (ack) => {
    if (wasHost && !ack?.returnUntil) localStorage.removeItem(LAST_ROOM_KEY);
    showLastRoom();
    if (ack?.returnUntil) localStorage.setItem(RETURN_KEY, JSON.stringify({ session, until: ack.returnUntil }));
    showReturnCard();
    saveSession(null);
    rawSnapshot = null;
    shownSignal = null;
    shownLamps = [];
    resetSequence();
    uiState.pendingMinimized = false;
    pendingChip().classList.add('hidden');
    clearInteractiveModes();
    closeModal();
    switchScreen('screen-home');
    done?.();
  });
}

// O anfitrião saiu com gente na sala: por 1 minuto, a tela inicial oferece a volta
const RETURN_KEY = 'intercepte_return';
let returnTimer = null;

// Última sala em que a pessoa entrou: um toque preenche o código
function showLastRoom() {
  const code = localStorage.getItem(LAST_ROOM_KEY);
  const btn = $('btn-last-room');
  btn.classList.toggle('hidden', !code);
  btn.querySelector('strong').textContent = code || '';
}

function dropReturnCard() {
  clearInterval(returnTimer);
  localStorage.removeItem(RETURN_KEY);
  document.querySelector('.return-card')?.remove();
}

const clock = (until) => {
  const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function showReturnCard() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(RETURN_KEY) || 'null');
  } catch { /* guardado inválido: ignora */ }
  if (!saved?.session || saved.until <= Date.now()) return dropReturnCard();
  document.querySelector('.return-card')?.remove();
  const box = document.createElement('div');
  box.className = 'return-card';
  box.innerHTML = `<span>Sua equipe está esperando na sala <strong>${saved.session.code}</strong></span><b role="timer"></b><button type="button" class="btn btn-primary btn-block">Voltar à sala</button>`;
  const time = box.querySelector('b');
  time.textContent = clock(saved.until);
  document.querySelector('#screen-home .dossier-card').prepend(box);
  clearInterval(returnTimer);
  returnTimer = setInterval(() => {
    time.textContent = clock(saved.until);
    if (saved.until > Date.now()) return;
    dropReturnCard();
    showToast('A sala foi encerrada.', 'warn');
  }, 500);
  box.querySelector('button').addEventListener('click', () => {
    dropReturnCard();
    leftCode = null;
    rejoin(saved.session, true);
  });
}

function resetSequence() {
  clearTimeout(holdTimer);
  ghosts = [];
  flying = 0;
  heldSignal = null;
  holdingModals = false;
  litLamps = [];
  lampsBlinking = false;
  heldHint = null;
  heldEmergency = false;
  heldCube = null;
  document.querySelectorAll('.leaving-cube').forEach((el) => el.remove());
  cancelEffects();
  document.querySelectorAll('.flying-card').forEach((el) => el.remove());
}

function failDetail(ev) {
  const label = getActiveSnapshot()?.game?.racks.find((r) => r.id === ev.rackId)?.label || '';
  return {
    varredura: 'Varredura sem nenhum cubo',
    sintonizar: `Sintonizar errou em ${label}`,
    decodificar: `“${ev.guess}” não é a palavra de ${label}`
  }[ev.action] + (ev.protected ? ' — especialista: o sinal não avança' : '');
}

function startSequence(fail, discards, lamps, tune, solved) {
  resetSequence();
  litLamps = lamps;
  heldSignal = shownSignal;
  ghosts = discards;
  holdingModals = true;

  const showFail = () => {
    playSfx('fail');
    showFailBanner(failDetail(fail));
    holdTimer = setTimeout(leave, 2250);
  };
  // carta sai do tabuleiro (se houver) e só então o marcador anda
  const leave = () => {
    const delay = flyToDiscard();
    holdTimer = setTimeout(() => {
      flying = 0;
      heldSignal = null;
      document.querySelectorAll('.flying-card').forEach((el) => el.remove()); // aba em segundo plano não encerra a animação
      renderAll();
      if (solved) {
        glowSignal();
        if (solved.recovered > 0) playSfx('scan');
      }
      // espera o marcador chegar; depois letreiro da zona vermelha, lâmpada e janela
      holdTimer = setTimeout(arrived, heldEmergency || litLamps.length ? 1700 : 1900);
    }, delay);
  };
  const arrived = () => {
    if (!heldEmergency) return (litLamps.length ? blinkLamps : finish)();
    heldEmergency = false;
    showRedZoneBanner();
    playSfx('emergency');
    renderAll(); // o marcador do alto-falante sai agora
    holdTimer = setTimeout(litLamps.length ? blinkLamps : finish, 3800);
  };
  const blinkLamps = () => {
    lampsBlinking = true;
    playSfx('lamp');
    renderAll();
    holdTimer = setTimeout(finish, 1000);
  };
  const finish = () => {
    const hint = heldHint;
    litLamps = [];
    lampsBlinking = false;
    heldHint = null;
    holdingModals = false;
    renderAll();
    if (hint) showHint(hint);
  };

  if (tune?.type === 'tune_success') {
    heldCube = { letter: tune.letter, rackId: tune.rackId, count: tune.hits.length };
    closeZoomSilently(); // todos precisam ver o tabuleiro
  }
  const next = () => {
    if (heldCube) {
      holdTimer = setTimeout(next, liftCube());
      return;
    }
    if (fail) showFail();
    else if (ghosts.length || litLamps.length || heldEmergency || solved) leave();
    else finish();
  };
  if (solved) {
    closeZoomSilently();
    document.querySelector('.board-wrapper')?.scrollIntoView({ block: 'nearest' });
    holdTimer = setTimeout(next, 3900); // o letreiro "ACERTOU!" passa primeiro
    return;
  }
  if (tune) {
    // todos veem a letra indo até a posição antes de qualquer consequência
    holdTimer = setTimeout(() => {
      renderAll();
      const rack = getActiveSnapshot()?.game?.racks.find((r) => r.id === tune.rackId);
      if (!rack) return next();
      const duration = playTuneAnimation(rack, tune, renderRackSlots, playSfx);
      holdTimer = setTimeout(next, duration);
    }, 0);
  } else if (!ghosts.length) next();
  else holdTimer = setTimeout(next, 1000);
}

// Brilho verde no marcador a cada palavra acertada, mesmo com o Sinal já no teto
function glowSignal() {
  const token = document.querySelector('.token-signal');
  if (!token) return;
  token.classList.remove('returning');
  void token.offsetWidth; // reinicia a animação para o próximo acerto
  token.classList.add('returning');
  setTimeout(() => token.classList.remove('returning'), 2300);
}

function flyToDiscard() {
  if (!ghosts.length) return 0;
  const slots = document.querySelectorAll('#board-overlays .scan-slot');
  const list = $('discard-list').getBoundingClientRect();
  const thumbs = $('discard-list').querySelectorAll('img').length;
  ghosts.forEach((g, i) => {
    const img = slots[g.slotIndex]?.querySelector('.scan-card-img');
    if (!img) return;
    const from = img.getBoundingClientRect();
    const el = img.cloneNode();
    el.className = 'flying-card';
    Object.assign(el.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.appendChild(el);
    const dx = list.left + (thumbs + i) * 36 - from.left;
    const dy = list.top - from.top;
    el.animate(
      [
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${dx / 2}px, ${dy / 2 - 40}px) scale(0.75) rotate(-8deg)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${32 / from.width})` }
      ],
      { duration: 850, easing: 'ease-in-out', fill: 'forwards' }
    ).onfinish = () => el.remove();
    el.style.transformOrigin = 'top left';
  });
  flying = ghosts.length;
  ghosts = [];
  renderAll();
  return 900;
}

// O cubo acertado salta da carta, cresce e volta para o dono. Devolve a duração em ms.
function liftCube() {
  const { letter, rackId, count } = heldCube;
  const game = getActiveSnapshot()?.game;
  const rack = game?.racks.find((r) => r.id === rackId);
  const color = meta.rackColors.find((c) => c.id === rack?.colorId);
  document.querySelector('.board-wrapper')?.scrollIntoView({ block: 'nearest' });
  renderAll();
  const badge = [...document.querySelectorAll('#board-overlays .scan-slot')]
    .filter((s) => s.querySelector(`.scan-card-img[alt$="${letter}"], .scan-card-img[alt*="(${letter})"]`))
    .map((s) => s.querySelector(`.cube-badge[data-rack="${rackId}"]`))
    .find(Boolean);
  const from = badge?.getBoundingClientRect();
  const card = badge?.closest('.scan-slot').getBoundingClientRect();
  heldCube = null;
  renderAll(); // a carta já fica sem o cubo
  if (!from || !color) return 0;

  const home = document.querySelector(`.rack-card[data-rack="${rackId}"] .rack-holder`)?.getBoundingClientRect();
  const size = 40;
  const x = from.left + from.width / 2 - size / 2;
  const y = from.top + from.height / 2 - size / 2;
  const up = card.top + card.height * 0.3 - y;
  const tx = home ? home.left + home.width / 2 - size / 2 - x : 0;
  const ty = home ? home.top + home.height / 2 - size / 2 - y : -200;

  const cube = document.createElement('span');
  cube.className = 'flying-cube leaving-cube';
  cube.textContent = `−${count}`;
  Object.assign(cube.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`, background: color.hex, color: color.text });
  cube.style.setProperty('--cube', color.hex);
  document.body.appendChild(cube);
  cube.animate(
    [
      { transform: 'translate(0, 0) scale(0.8)' },
      { transform: `translate(0, ${up}px) scale(2.6) rotate(-12deg)`, offset: 0.22 },
      { transform: `translate(0, ${up}px) scale(2.6) rotate(12deg)`, offset: 0.4 },
      { transform: `translate(0, ${up}px) scale(2.6) rotate(0deg)`, offset: 0.55 },
      { transform: `translate(${tx}px, ${ty}px) scale(0.7) rotate(360deg)`, opacity: 0.9 }
    ],
    { duration: 2200, easing: 'ease-in-out', fill: 'forwards' }
  );
  playSfx('scan');
  setTimeout(() => cube.remove(), 2200);
  return 2300;
}

function flyCubes(slotIndexes) {
  const game = getActiveSnapshot()?.game;
  const slots = document.querySelectorAll('#board-overlays .scan-slot');
  let last = 0;
  let order = 0;
  for (const index of slotIndexes) {
    const target = slots[index]?.getBoundingClientRect();
    for (const [rackId, count] of Object.entries(game?.scanSlots[index]?.cubes || {})) {
      const source = document.querySelector(`.rack-card[data-rack="${rackId}"] .rack-holder`);
      const rack = game.racks.find((r) => r.id === rackId);
      const color = meta.rackColors.find((c) => c.id === rack?.colorId);
      if (!target || !source || !color) continue;
      const from = source.getBoundingClientRect();
      for (let n = 0; n < count; n++) {
        const cube = document.createElement('span');
        cube.className = 'flying-cube';
        cube.style.background = color.hex;
        const x = from.left + from.width / 2 - 14 + (n - (count - 1) / 2) * 32;
        const y = from.top + from.height / 2 - 14;
        const tx = target.left + target.width / 2 - 14;
        const ty = target.top + target.height * 0.78 - 14;
        cube.style.left = `${x}px`;
        cube.style.top = `${y}px`;
        document.body.appendChild(cube);
        const delay = order++ * 110;
        cube.animate(
          [
            { transform: 'translate(0, 0) scale(0.3)' },
            { transform: `translate(${(tx - x) / 2}px, ${(ty - y) / 2 - 90}px) scale(1.35) rotate(180deg)`, offset: 0.55 },
            { transform: `translate(${tx - x}px, ${ty - y}px) scale(0.85) rotate(360deg)` }
          ],
          { duration: 1000, delay, easing: 'ease-in-out', fill: 'both' }
        );
        setTimeout(() => cube.remove(), delay + 1000);
        last = Math.max(last, delay + 1000);
      }
    }
  }
  setTimeout(() => {
    slotIndexes.forEach((i) => incoming.delete(i));
    renderAll();
  }, last);
}

// --- Helpers ---
function $(id) {
  return document.getElementById(id);
}

function showToast(message, type = 'info', ms = 3400) {
  const container = $('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

// Número sorteado deste aparelho: só serve para quem foi expulso de uma sala não voltar a ela com outro nome
function deviceId() {
  const key = 'intercepte_device';
  if (!localStorage.getItem(key)) localStorage.setItem(key, Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 8)).join(''));
  return localStorage.getItem(key);
}

const HOST_TAG = '<span class="pill pill-sm">Anfitrião</span>';

// Na sala online, o anfitrião pode expulsar pessoas (também as que caíram), nunca a si mesmo nem um BOT
function kickButton(snap, p) {
  if (snap.mode !== 'online' || snap.hostId !== snap.youId || p.id === snap.youId || (p.bot && !p.standIn)) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-danger btn-xs';
  b.textContent = '✕ Expulsar';
  b.addEventListener('click', () => {
    const after = snap.game ? 'Um BOT joga no lugar até o fim da partida.' : 'O lugar fica vago.';
    if (!confirm(`Expulsar ${p.name}? ${after} A pessoa não poderá voltar a esta sala.`)) return;
    socket.emit('room:kick', { playerId: p.id }, (res) => {
      if (!res?.ok && res?.error) showToast(res.error, 'error');
    });
  });
  return b;
}

function saveSession(data) {
  if (!data) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (data.mode === 'online') localStorage.setItem(LAST_ROOM_KEY, data.code);
  sessionStorage.setItem(STORAGE_KEY, data.code); // some ao fechar a aba: diferencia atualizar de abrir de novo
  // o convite já foi usado: sem ele no endereço, atualizar a página volta para a sala certa
  if (location.search.includes('room=')) history.replaceState(null, '', location.pathname);
}

// Palavras que esta pessoa já jogou: vai junto ao criar ou entrar numa sala, e o sorteio pula todas elas
const PLAYED_KEY = 'intercepte_played';
const BAND_KEY = 'intercepte_band';
const playedWords = () => localStorage.getItem(PLAYED_KEY) || '';

// A faixa de cor é do jogo, não do jogador: azul até acabar, depois amarela, depois rosa
function showBand(band) {
  for (const id of ['online-band', 'local-band', 'lobby-band']) $(id).value = band;
}

function savePlayed(snapshot) {
  if (!snapshot.played) return;
  localStorage.setItem(PLAYED_KEY, snapshot.played);
  localStorage.setItem(BAND_KEY, snapshot.game.colorBand);
  showBand(snapshot.game.colorBand);
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function getActiveSnapshot() {
  if (!rawSnapshot) return null;
  if (rawSnapshot.mode === 'local' && rawSnapshot.localViews) {
    return rawSnapshot.localViews[localViewerId] || rawSnapshot.localViews['P1'] || rawSnapshot;
  }
  return rawSnapshot;
}

function getCurrentViewerId() {
  const snap = getActiveSnapshot();
  return snap ? snap.youId : null;
}

function getSpecById(id) {
  return meta?.specialists.find((s) => s.id === id) || null;
}

function emitAction(eventName, payload = {}) {
  const snap = getActiveSnapshot();
  const body = { ...payload };
  if (snap && snap.mode === 'local') {
    body.asPlayerId = localViewerId;
  }
  return new Promise((resolve) => {
    socket.emit(eventName, body, (res) => {
      if (!res?.ok && res?.error) {
        showToast(res.error, 'error');
        playSfx('fail');
      }
      resolve(res);
    });
  });
}

function clearInteractiveModes() {
  uiState.actionMode = null;
  uiState.pendingSlotPick = null;
  uiState.tecnicoMode = false;
  uiState.tecnicoSelected = [];
  uiState.tuneState = null;
  uiState.zoomRackId = null;
  uiState.tuneLetter = null;
  uiState.validadorArmed = false;
}

function startTecnico() {
  clearInteractiveModes();
  uiState.actionMode = 'varredura';
  uiState.tecnicoMode = true;
  renderAll();
}

function switchScreen(screenId) {
  if (screenId !== 'screen-game') {
    zoomRoot().classList.add('hidden');
    document.getElementById('decode-watch')?.remove();
  }
  ['screen-home', 'screen-lobby', 'screen-game'].forEach((id) => {
    $(id).classList.toggle('hidden', id !== screenId);
  });
}

function copyInviteLink(code) {
  const url = `${window.location.origin}${window.location.pathname}?room=${code}`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url).then(() => showToast(`Link copiado! Sala ${code}`));
  } else {
    prompt('Copie o link da sala:', url);
  }
}

const isBot = (playerId) => !!rawSnapshot?.lobbyPlayers?.find((p) => p.id === playerId)?.bot;

function setLocalViewer(playerId, { forceShield = false } = {}) {
  if (!rawSnapshot || rawSnapshot.mode !== 'local' || isBot(playerId)) return;
  if (playerId === localViewerId && !forceShield) return;
  clearInteractiveModes();
  localViewerId = playerId;
  if (hotseatEnabled) {
    const p = rawSnapshot.lobbyPlayers.find((x) => x.id === playerId);
    $('shield-title').textContent = `Passe o aparelho para ${p ? p.name : playerId}`;
    $('hotseat-shield').classList.remove('hidden');
  }
  renderAll();
}

// --- Initialize Metadata & Events ---
async function init() {
  meta = window.INTERCEPTE_META || (await (await fetch('api/meta')).json());

  setupHomeUI();
  setupLobbyUI();
  setupGameUI();
  updateSoundBtn();

  // Check URL invite code ?room=XXXX
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get('room');
  if (urlRoom) {
    $('join-code').value = urlRoom.toUpperCase().slice(0, 5);
    document.querySelector('.tab-btn[data-tab="online"]').click();
  }

  // Try auto-reconnection from localStorage (skip if URL explicitly invites to a different room)
  const saved = loadSession();
  const reloaded = sessionStorage.getItem(STORAGE_KEY) === saved?.code;
  if (saved && saved.code && saved.sessionToken && (!urlRoom || reloaded || urlRoom.toUpperCase() === saved.code)) {
    if (saved.mode === 'local') {
      socket.emit('room:reconnect_local', saved, (ack) => {
        if (!ack?.ok) saveSession(null);
      });
    } else {
      rejoin(saved, reloaded);
    }
  } else showReturnCard();
}

// Volta para a sala guardada; enquanto conecta, um aviso cobre o menu inicial
function rejoin(saved, reloaded) {
  const box = document.createElement('div');
  box.className = 'closed-notice rejoin-notice';
  box.innerHTML = '<div><span role="status">Voltando para a sala...</span><button type="button" class="btn btn-ghost">Ir para o menu inicial</button></div>';
  box.querySelector('button').addEventListener('click', () => {
    box.remove();
    leftCode = saved.code;
    socket.emit('room:leave', {}, () => saveSession(null));
  });
  document.body.appendChild(box);
  socket.emit('room:join', { ...saved, reloaded, deviceId: deviceId() }, (ack) => {
    if (!box.isConnected) return;
    box.remove();
    if (ack?.ok) return saveSession({ ...saved, sessionToken: ack.sessionToken });
    saveSession(null);
    showLastRoom();
    showToast(ack?.error || 'Não foi possível voltar à sala.', 'warn', 6000);
  });
}

function updateSoundBtn() {
  $('btn-toggle-sound').textContent = isMuted() ? '🔇' : '🔊';
}

function setupHomeUI() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      const tab = btn.getAttribute('data-tab');
      $('tab-online').classList.toggle('active', tab === 'online');
      $('tab-local').classList.toggle('active', tab === 'local');
      $('tab-solo').classList.toggle('active', tab === 'solo');
    });
  });

  showBand(localStorage.getItem(BAND_KEY) || 'azul');

  // Restore last player name
  const lastName = localStorage.getItem('intercepte_player_name');
  if (lastName) $('online-name').value = lastName;
  if (lastName) $('solo-name').value = lastName;
  setupSoloUI();

  $('btn-create-online').addEventListener('click', () => {
    leftCode = null;
    const playerName = $('online-name').value.trim() || 'Agente 1';
    localStorage.setItem('intercepte_player_name', playerName);
    socket.emit(
      'room:create_online',
      {
        playerName,
        difficulty: $('online-diff').value,
        played: playedWords()
      },
      (res) => {
        if (!res?.ok) return showToast(res?.error || 'Erro ao criar sala.', 'error');
        saveSession({ code: res.code, playerId: res.playerId, sessionToken: res.sessionToken, mode: 'online' });
        showToast(`Sala ${res.code} criada! Compartilhe o link com sua equipe.`);
      }
    );
  });

  $('btn-join-online').addEventListener('click', () => {
    leftCode = null;
    const code = $('join-code').value.trim().toUpperCase();
    if (!code) return showToast('Digite o código da sala.', 'warn');
    // o anfitrião que saiu também pode voltar pelo código
    const back = document.querySelector('.return-card');
    if (back?.querySelector('strong').textContent === code) return back.querySelector('button').click();
    const playerName = $('online-name').value.trim() || 'Agente';
    localStorage.setItem('intercepte_player_name', playerName);
    socket.emit('room:join', { code, playerName, played: playedWords(), deviceId: deviceId() }, (res) => {
      if (!res?.ok) return showToast(res?.error || 'Erro ao entrar na sala.', 'error');
      saveSession({ code: res.code, playerId: res.playerId, sessionToken: res.sessionToken, mode: 'online' });
      showToast(`Conectado à sala ${res.code}!`);
    });
  });

  showLastRoom();
  $('btn-last-room').addEventListener('click', () => {
    $('join-code').value = localStorage.getItem(LAST_ROOM_KEY) || '';
  });
  $('join-code').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('btn-join-online').click();
  });

  // Local mode dynamic player inputs
  function rebuildLocalInputs() {
    const list = $('local-players-list');
    const oldName = list.querySelector('[data-local-name]')?.value ?? localStorage.getItem('intercepte_player_name') ?? '';
    const oldSpecs = ['1', '2'].map((n) => list.querySelector(`[data-local-spec="${n}"]`)?.value || '');
    const pair = $('local-count').value === '2'; // 2 jogadores: um especialista para cada palavra
    const color = list.querySelector('.color-picker')?.dataset.value || meta.playerColors[0].id;

    list.innerHTML = `
      <div class="form-group">
        <label>Seu codinome</label>
        <input type="text" data-local-name maxlength="20" placeholder="Ex.: Ana" autocomplete="off" />
      </div>
      ${(pair ? ['Especialista da palavra menor', 'Especialista da palavra maior'] : ['Seu especialista']).map((label, i) => `
      <div class="form-group">
        <label for="local-spec-${i + 1}">${label}</label>
        <select id="local-spec-${i + 1}" data-local-spec="${i + 1}">
          <option value="">Aleatório</option>
          ${meta.specialists.map((s) => `<option value="${s.id}">${s.name}</option>`).join('')}
        </select>
      </div>`).join('')}
      <div class="form-group"><label>Sua cor</label></div>`;
    list.querySelector('[data-local-name]').value = oldName;
    const selects = [...list.querySelectorAll('[data-local-spec]')];
    // o mesmo especialista não serve para as duas palavras
    const lockTaken = () => selects.forEach((sel, i) => {
      const other = selects[1 - i]?.value;
      for (const o of sel.options) o.disabled = !!o.value && o.value === other;
    });
    selects.forEach((sel, i) => {
      sel.value = oldSpecs[i];
      sel.addEventListener('change', lockTaken);
    });
    if (pair && selects[0].value === selects[1].value) selects[1].value = '';
    lockTaken();
    list.lastElementChild.appendChild(colorPicker(color, [], (id) => {
      list.querySelector('.color-picker').dataset.value = id;
      rebuildLocalInputs();
    }));
  }

  rebuildLocalInputs();
  $('local-count').addEventListener('change', rebuildLocalInputs);

  $('btn-create-local').addEventListener('click', () => {
    leftCode = null;
    const list = $('local-players-list');
    const count = Number($('local-count').value);
    const name = list.querySelector('[data-local-name]').value.trim() || 'Agente';
    const [spec, spec2 = ''] = [...list.querySelectorAll('[data-local-spec]')].map((s) => s.value);
    const color = list.querySelector('.color-picker').dataset.value;
    localStorage.setItem('intercepte_player_name', name);
    const others = meta.playerColors.map((c) => c.id).filter((id) => id !== color);
    socket.emit(
      'room:create_local',
      {
        playerNames: [name, ...Array(count - 1).fill('')],
        bots: [false, ...Array(count - 1).fill(true)],
        botLevel: $('local-bot-level').value,
        difficulty: $('local-diff').value,
        played: playedWords(),
        specialistMode: spec || spec2 ? 'manual' : 'aleatorio',
        specialistIds: [spec],
        specialistIds2: [spec2],
        colorIds: [color, ...others.slice(0, count - 1)]
      },
      (res) => {
        if (!res?.ok) return showToast(res?.error || 'Erro ao iniciar a partida.', 'error');
        localViewerId = 'P1';
        saveSession({ code: res.code, playerId: 'P1', sessionToken: res.sessionToken, mode: 'local' });
        showToast('Partida iniciada! Revele 1 letra inicial em cada suporte.');
      }
    );
  });

  $('btn-home-help').addEventListener('click', showHelpModal);
}

function setupSoloUI() {
  const selects = [...document.querySelectorAll('[data-solo-spec]')];
  for (const s of selects) {
    s.insertAdjacentHTML('beforeend', meta.specialists.map((x) => `<option value="${x.id}">${x.name}</option>`).join(''));
    // o mesmo especialista não pode estar nas duas caixas
    s.addEventListener('change', () => selects.forEach((o) => { if (o !== s && o.value === s.value) o.value = ''; }));
  }
  $('btn-create-solo').addEventListener('click', () => {
    leftCode = null;
    const name = $('solo-name').value.trim() || 'Agente';
    const [spec, spec2, spec3] = selects.map((s) => s.value);
    localStorage.setItem('intercepte_player_name', name);
    socket.emit(
      'room:create_local',
      {
        solo: true,
        playerNames: [name],
        difficulty: $('solo-diff').value,
        played: playedWords(),
        specialistMode: spec || spec2 || spec3 ? 'manual' : 'aleatorio',
        specialistIds: [spec],
        specialistIds2: [spec2],
        specialistIds3: [spec3],
        colorIds: ['azul']
      },
      (res) => {
        if (!res?.ok) return showToast(res?.error || 'Erro ao iniciar a partida.', 'error');
        localViewerId = 'P1';
        saveSession({ code: res.code, playerId: 'P1', sessionToken: res.sessionToken, mode: 'local' });
        showToast('Missão solo iniciada! Abra 1 letra em cada transmissão.');
      }
    );
  });
}

// Bolinhas de cor; as já ocupadas ficam apagadas e sem clique
function colorPicker(selected, taken, onPick) {
  const box = document.createElement('div');
  box.className = 'color-picker';
  box.dataset.value = selected;
  for (const c of meta.playerColors) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'color-dot' + (c.id === selected ? ' active' : '');
    b.style.background = c.hex;
    b.title = c.name;
    b.setAttribute('aria-label', `Cor ${c.name}`);
    b.setAttribute('aria-pressed', String(c.id === selected));
    b.disabled = taken.includes(c.id);
    b.addEventListener('click', () => onPick(c.id));
    box.appendChild(b);
  }
  return box;
}

function setupLobbyUI() {
  $('btn-copy-link').addEventListener('click', () => {
    if (rawSnapshot) copyInviteLink(rawSnapshot.code);
  });
  $('btn-leave-lobby').addEventListener('click', () => {
    leaveRoom();
  });

  const pushSettings = () => {
    socket.emit(
      'lobby:settings',
      {
        difficulty: $('lobby-diff').value,
        specialistMode: $('lobby-spec-mode').value,
        botLevel: $('lobby-bot-level').value
      },
      (res) => {
        if (!res?.ok && res?.error) showToast(res.error, 'error');
      }
    );
  };
  $('lobby-diff').addEventListener('change', pushSettings);
  $('lobby-spec-mode').addEventListener('change', pushSettings);
  $('lobby-bot-level').addEventListener('change', pushSettings);
  const botAction = (event, data) => socket.emit(event, data, (res) => {
    if (!res?.ok && res?.error) showToast(res.error, 'error');
  });
  $('btn-add-bot').addEventListener('click', () => botAction('lobby:add_bot', {}));
  $('lobby-players').addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove-bot]');
    if (b) botAction('lobby:remove_bot', { playerId: b.dataset.removeBot });
  });

  for (const [id, second] of [['lobby-my-spec', false], ['lobby-my-spec-2', true]]) {
    $(id).addEventListener('change', () => {
      socket.emit('lobby:specialist', { specialistId: $(id).value || null, second }, (res) => {
        if (!res?.ok && res?.error) showToast(res.error, 'error');
      });
    });
  }

  $('btn-start-game').addEventListener('click', () => {
    socket.emit('game:start', {}, (res) => {
      if (!res?.ok && res?.error) showToast(res.error, 'error');
    });
  });
}

function setupGameUI() {
  document.addEventListener('keydown', (e) => {
    const modalOpen = !$('modal-root').classList.contains('hidden');
    if (e.key === 'Escape' && uiState.zoomRackId && !modalOpen) closeZoom();
  });

  $('hud-room-code').addEventListener('click', () => {
    if (rawSnapshot) copyInviteLink(rawSnapshot.code);
  });

  $('btn-toggle-sound').addEventListener('click', () => {
    toggleMute();
    updateSoundBtn();
  });

  $('btn-open-help').addEventListener('click', showHelpModal);

  $('btn-toggle-drawer').addEventListener('click', () => {
    $('side-drawer').classList.toggle('collapsed');
    $('chat-unread').classList.add('hidden');
  });
  $('btn-close-drawer').addEventListener('click', () => {
    $('side-drawer').classList.add('collapsed');
  });

  document.querySelectorAll('.drawer-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.drawer-tab').forEach((b) => b.classList.toggle('active', b === btn));
      const tab = btn.getAttribute('data-drawer');
      $('drawer-log').classList.toggle('active', tab === 'log');
      $('drawer-chat').classList.toggle('active', tab === 'chat');
      $('drawer-players').classList.toggle('active', tab === 'players');
      if (tab === 'chat') $('chat-unread').classList.add('hidden');
    });
  });

  $('chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('chat-input').value.trim();
    if (!text) return;
    socket.emit('chat:send', { text, asPlayerId: rawSnapshot?.mode === 'local' ? localViewerId : undefined }, (res) => {
      if (!res?.ok && res?.error) showToast(res.error, 'error');
      else $('chat-input').value = '';
    });
  });

  $('btn-exit-game').addEventListener('click', () => {
    const snap = getActiveSnapshot();
    const others = snap?.mode === 'online' && snap.hostId === snap.youId && snap.lobbyPlayers.some((p) => p.id !== snap.youId && !p.bot);
    if (!confirm(others ? 'Você é o Anfitrião: se sair, terá 1 minuto para voltar. Depois disso, a sala será encerrada para todos. Sair?' : 'Sair desta partida e voltar à tela inicial?')) return;
    leaveRoom();
  });

  $('toggle-hotseat').addEventListener('change', (e) => {
    hotseatEnabled = e.target.checked;
  });

  $('btn-shield-reveal').addEventListener('click', () => {
    $('hotseat-shield').classList.add('hidden');
  });

  // Técnico controls
  $('btn-tecnico-mode').addEventListener('click', startTecnico);
  $('btn-tecnico-cancel').addEventListener('click', () => {
    clearInteractiveModes();
    renderAll();
  });

  // Collapse side drawer by default on narrow mobile screens
  const narrow = window.matchMedia('(max-width: 980px)');
  const fitDrawer = () => narrow.matches && $('side-drawer').classList.add('collapsed');
  fitDrawer();
  narrow.addEventListener('change', fitDrawer);
}

// --- Socket Updates ---
socket.on('room:state', (payload) => {
  if (payload.code === leftCode) return;
  closeAwayNotice();
  if (localStorage.getItem(RETURN_KEY)) dropReturnCard(); // entrou em outra sala
  rawSnapshot = payload;
  savePlayed(payload);
  if (!['won', 'lost'].includes(payload.game?.phase)) closeFeedback();
  if (payload.mode === 'local' && payload.localViews && !payload.localViews[localViewerId]) {
    localViewerId = 'P1';
  }
  handleEventsAudio(payload.events || []);
  renderAll();
});

socket.on('room:kicked', ({ code }) => {
  if (rawSnapshot?.code !== code) return;
  closeModal();
  clearInteractiveModes();
  localStorage.removeItem(LAST_ROOM_KEY);
  leaveRoom();
  showToast('O anfitrião expulsou você desta sala.', 'error', 8000);
});

let awayTimer = null;
function closeAwayNotice() {
  clearInterval(awayTimer);
  document.querySelector('.away-notice')?.remove();
}

// O anfitrião saiu (1 minuto) ou sumiu (3 minutos): todos esperam, com contador, enquanto o jogo tenta alcançá-lo de novo
socket.on('host:away', ({ code, until, offline, reconnecting, minutes = 1 }) => {
  if (rawSnapshot?.code !== code) return;
  closeAwayNotice();
  if (reconnecting) {
    const wait = document.createElement('div');
    wait.className = 'closed-notice away-notice';
    wait.innerHTML = '<div><span role="status">Reconectando à sala...</span></div>';
    document.body.appendChild(wait);
    return;
  }
  const limit = `${minutes} minuto${minutes > 1 ? 's' : ''}`;
  const box = document.createElement('div');
  box.className = 'closed-notice away-notice';
  box.innerHTML = `<div><strong role="alert">${offline ? 'Sua internet caiu' : 'O Anfitrião deixou a sala'}</strong>
    <span>${offline ? 'Você tem' : 'Ele tem'} ${limit} para retornar.</span>
    <b role="timer"></b>
    <small>Depois desse tempo a sala será encerrada e você volta ao menu inicial.</small>
    <button type="button" class="btn btn-ghost">Sair agora</button></div>`;
  const time = box.querySelector('b');
  time.textContent = clock(until);
  awayTimer = setInterval(() => { time.textContent = clock(until); }, 500);
  box.querySelector('button').addEventListener('click', () => {
    closeAwayNotice();
    leaveRoom();
  });
  document.body.appendChild(box);
});

socket.on('host:back', () => {
  closeAwayNotice();
  showToast('De volta à sala!');
});

// A sala acabou: aviso na tela inteira por 3 segundos e volta ao menu inicial
socket.on('room:closed', ({ code, playing, timeout }) => {
  closeAwayNotice();
  if (rawSnapshot?.code !== code || document.querySelector('.closed-notice')) return;
  leftCode = code;
  localStorage.removeItem(LAST_ROOM_KEY); // esta sala não existe mais
  saveSession(null);
  closeModal();
  const box = document.createElement('div');
  box.className = 'closed-notice';
  box.setAttribute('role', 'alert');
  box.innerHTML = `<div>${playing ? '<strong>Partida cancelada</strong>' : ''}<span>${timeout ? 'O Anfitrião não voltou. A sala foi encerrada.' : 'O Anfitrião deixou a sala'}</span><small>Voltando ao menu inicial...</small></div>`;
  document.body.appendChild(box);
  setTimeout(() => {
    leaveRoom();
    box.remove();
  }, 3000);
});

socket.on('disconnect', () => {
  showToast('Conexão perdida — tentando reconectar...', 'warn');
});

function showHint(hint) {
  const label = getActiveSnapshot()?.game?.racks.find((r) => r.id === hint.rackId)?.label || '';
  showHintBanner(label, hint.theme);
  playSfx('lamp');
}

function handleEventsAudio(events) {
  if (!events || events.length === 0) return;
  const sig = JSON.stringify(events);
  if (sig === lastEventsSig) return;
  lastEventsSig = sig;

  const fail = events.find((ev) => ev.type === 'action_failed');
  const discards = events.filter((ev) => ev.type === 'card_discarded');
  const nextLamps = getActiveSnapshot()?.game?.lampSpaces || [];
  const interference = events.some((ev) => ev.type === 'interference');
  const reached = fail || interference || events.some((ev) => ev.type === 'lamp_triggered') ? shownLamps.filter((s) => !nextLamps.includes(s)) : [];
  const tune = events.find((ev) => ev.type === 'tune_success' || (ev.type === 'action_failed' && ev.action === 'sintonizar'));
  const emergency = events.some((ev) => ev.type === 'emergency_opened');
  const solved = events.find((ev) => ev.type === 'decode_success');
  if ((tune || fail || discards.length || reached.length || emergency || solved) && shownSignal != null) {
    startSequence(fail, discards, reached, tune, solved);
    heldEmergency = emergency;
    if (emergency && !tune && !fail && !discards.length && !reached.length) {
      // nada mais a animar: o marcador anda e o letreiro vem em seguida
      clearTimeout(holdTimer);
      heldSignal = null;
      holdTimer = setTimeout(() => {
        heldEmergency = false;
        holdingModals = false;
        showRedZoneBanner();
        playSfx('emergency');
        renderAll();
      }, 1700);
    }
  }

  const scans = events.filter((ev) => ev.type === 'scan_played' && ev.cubesOnCard > 0);
  if (scans.length && shownSignal != null) {
    scans.forEach((ev) => incoming.add(ev.slotIndex));
    setTimeout(() => flyCubes(scans.map((ev) => ev.slotIndex)), 60);
  }

  const hint = events.find((ev) => ev.type === 'hint_revealed');
  if (hint && shownSignal != null) {
    if (litLamps.length || heldEmergency) heldHint = hint;
    else showHint(hint);
  }

  if (interference) showToast('⚡ Interferência! O sinal avançou 1 espaço.', 'warn', 4500);
  if (getActiveSnapshot()?.game?.solo) {
    const spy = events.find((ev) => ev.type === 'espia_revealed');
    if (spy) showToast(`🕵 A palavra tem a letra ${spy.letter}.`, 'warn', 5000);
  }

  for (const ev of events) {
    if (ev.type === 'lamp_triggered' && !litLamps.length) playSfx('lamp');
    else if (ev.type === 'decode_success') playSfx('success');
    if (ev.type === 'decode_success') {
      const rack = getActiveSnapshot()?.game?.racks.find((r) => r.id === ev.rackId);
      showSuccessBanner(ev.word, rack?.label || '');
    }
    else if (ev.type === 'scan_played') playSfx('scan');
  }
}

// --- Master Render ---
function renderAll() {
  const snap = getActiveSnapshot();
  if (!snap || !meta) return;

  if (!snap.game) {
    lastEndedKey = null;
    lastPendingKey = null;
    switchScreen('screen-lobby');
    renderLobby(snap);
    return;
  }

  switchScreen('screen-game');
  renderGame(snap);
}

function renderLobby(snap) {
  const isHost = snap.hostId === snap.youId;
  $('lobby-code').textContent = snap.code;
  $('lobby-player-count').textContent = snap.lobbyPlayers.length;

  // 2 jogadores: um especialista para cada palavra
  const pair = snap.lobbyPlayers.length === 2;
  const specIdsOf = (p) => [p.specialistId, pair ? p.specialistId2 : null].filter(Boolean);
  const list = $('lobby-players');
  list.innerHTML = '';
  snap.lobbyPlayers.forEach((p, idx) => {
    const color = meta.playerColors.find((c) => c.id === p.colorId) || meta.playerColors[idx];
    const specs = specIdsOf(p).map(getSpecById).filter(Boolean);
    const li = document.createElement('li');
    li.className = 'lobby-player-item' + (p.connected ? '' : ' offline');
    li.innerHTML = `
      <div style="display:flex;align-items:center;gap:9px;">
        <span class="rack-color-cube" style="background:${color.hex};"></span>
        <strong>${p.name}${p.id === snap.youId ? ' (você)' : ''}</strong>
      </div>
      <div class="lobby-player-badges">
        ${snap.settings.specialistMode === 'manual' ? specs.map((s) => `<span class="pill pill-sm">${s.name}</span>`).join('') : ''}
        ${p.id === snap.hostId ? HOST_TAG : ''}
        ${p.bot && isHost ? `<button type="button" class="btn btn-ghost btn-xs" data-remove-bot="${p.id}">✕ Remover</button>` : ''}
        ${!p.connected ? `<span class="pill pill-sm">Offline</span>` : ''}
      </div>
    `;
    const kick = kickButton(snap, p);
    if (kick) li.querySelector('.lobby-player-badges').appendChild(kick);
    list.appendChild(li);
  });

  $('lobby-bots').classList.toggle('hidden', !isHost);
  $('btn-add-bot').disabled = snap.lobbyPlayers.length >= 6;
  $('lobby-bot-level').value = snap.settings.botLevel || 'normal';
  $('lobby-diff').value = snap.settings.difficulty;
  $('lobby-spec-mode').value = snap.settings.specialistMode;
  $('lobby-diff').disabled = !isHost;
  $('lobby-spec-mode').disabled = !isHost;

  const mine = snap.lobbyPlayers.find((p) => p.id === snap.youId);
  const takenColors = snap.lobbyPlayers.filter((p) => p.id !== snap.youId && !p.bot).map((p) => p.colorId); // a cor de um BOT pode ser tomada
  $('lobby-my-color').replaceChildren(colorPicker(mine?.colorId, takenColors, (colorId) => {
    socket.emit('lobby:color', { colorId }, (res) => {
      if (!res?.ok && res?.error) showToast(res.error, 'error');
    });
  }));

  const specPicker = $('lobby-spec-picker');
  if (snap.settings.specialistMode === 'manual') {
    specPicker.classList.remove('hidden');
    const me = snap.lobbyPlayers.find((p) => p.id === snap.youId);
    const takenByOthers = snap.lobbyPlayers.filter((p) => p.id !== snap.youId).flatMap(specIdsOf);
    const fill = (sel, mineId, otherId) => {
      sel.innerHTML = `<option value="">(Aleatório)</option>` + meta.specialists
        .map((s) => `<option value="${s.id}" ${mineId === s.id ? 'selected' : ''} ${takenByOthers.includes(s.id) || otherId === s.id ? 'disabled' : ''}>${s.name}</option>`)
        .join('');
    };
    fill($('lobby-my-spec'), me?.specialistId, pair ? me?.specialistId2 : null);
    fill($('lobby-my-spec-2'), me?.specialistId2, me?.specialistId);
    $('lobby-spec-label').textContent = pair ? 'Especialista da palavra menor' : 'Seu Especialista';
    $('lobby-spec-picker-2').classList.toggle('hidden', !pair);
  } else {
    specPicker.classList.add('hidden');
    $('lobby-spec-picker-2').classList.add('hidden');
  }

  const startBtn = $('btn-start-game');
  const waitMsg = $('lobby-wait-msg');
  if (isHost) {
    startBtn.classList.remove('hidden');
    startBtn.disabled = snap.lobbyPlayers.length < 2;
    waitMsg.textContent = snap.lobbyPlayers.length < 2 ? 'Aguardando pelo menos mais 1 agente entrar...' : 'Pronto para iniciar!';
  } else {
    startBtn.classList.add('hidden');
    waitMsg.textContent = 'Aguardando o anfitrião iniciar a operação...';
  }
}

function renderGame(snap) {
  const game = snap.game;
  const viewerId = snap.youId;
  const isLocal = snap.mode === 'local';
  const isHost = snap.hostId === viewerId || isLocal;
  const me = game.players.find((p) => p.id === viewerId);
  const activePlayer = game.players.find((p) => p.id === game.activePlayerId);
  const isMyTurn = game.phase === 'playing' && !game.pendingAction && game.activePlayerId === viewerId;

  // Topbar
  $('hud-room-code').textContent = isLocal ? `Local • ${snap.code}` : `Sala ${snap.code}`;
  $('hud-turn').textContent = game.phase === 'setup_reveal' ? 'Preparação' : `Turno ${game.turnNumber}`;
  const commEl = $('hud-comm');
  commEl.classList.toggle('hidden', !!game.solo);
  renderInterference(game);
  if (game.solo) {
    // o contador fica no marcador em cima do tabuleiro
  } else if (game.emergencyChannelOpen) {
    commEl.textContent = '📢 Canal de Emergência';
    commEl.classList.add('open');
  } else {
    commEl.textContent = '🔇 Sinal Restrito';
    commEl.classList.remove('open');
  }

  const statusBanner = $('hud-status-banner');
  // a cor de quem está jogando acompanha o topo da tela e a área do próprio jogador
  const turnColor = game.phase === 'playing' && activePlayer ? meta.playerColors.find((c) => c.id === activePlayer.colorId) : null;
  const actorColorId = game.phase === 'playing' ? game.players.find((p) => p.id === game.lastAction?.playerId)?.colorId : null;
  const actorColor = game.phase === 'playing' ? meta.playerColors.find((c) => c.id === actorColorId) : null;
  statusBanner.classList.toggle('turn-now', !!actorColor);
  // jogada de quem já passou a vez: continua legível, mas apagadinha
  statusBanner.classList.toggle('past', !!actorColor && game.lastAction.playerId !== game.activePlayerId && !holdingModals);
  statusBanner.style.setProperty('--turn', actorColor?.hex || 'transparent');
  statusBanner.style.setProperty('--turn-text', actorColor?.text || '#fff');
  $('player-dock').classList.toggle('my-turn', !!turnColor && game.activePlayerId === viewerId);
  $('player-dock').style.setProperty('--turn', turnColor?.hex || 'transparent');
  if (game.phase === 'setup_reveal') {
    const remaining = game.racks.filter((r) => !r.initialRevealed).length;
    statusBanner.textContent = game.solo ? `Faltam ${remaining} letra(s) para abrir` : `Aguardando revelação inicial (${remaining} suporte(s))`;
  } else if (game.phase === 'playing') {
    const actor = game.players.find((p) => p.id === game.lastAction?.playerId);
    statusBanner.textContent = actor ? `${actor.name} ${game.lastAction.text}` : '';
  } else if (game.phase === 'won') {
    statusBanner.textContent = game.solo ? '🏆 Você venceu!' : '🏆 Vitória da Equipe!';
  } else {
    statusBanner.textContent = '📡 Sinal Perdido';
  }

  // Local mode switcher bar
  const switcher = $('local-switcher-bar');
  if ((isLocal) && snap.lobbyPlayers.filter((p) => !p.bot).length > 1) {
    switcher.classList.remove('hidden');
    const btns = $('local-switcher-buttons');
    btns.innerHTML = '';
    game.players.forEach((p, idx) => {
      const color = meta.playerColors.find((c) => c.id === p.colorId) || meta.playerColors[idx];
      const b = document.createElement('button');
      b.className = 'switch-btn' + (p.id === viewerId ? ' active' : '') + (p.id === game.activePlayerId && game.phase === 'playing' ? ' is-turn' : '');
      b.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${color.hex};margin-right:5px;"></span>${p.name}`;
      if (isBot(p.id)) {
        b.disabled = true;
        b.title = 'BOT: a visão dele é secreta';
      }
      b.addEventListener('click', () => setLocalViewer(p.id));
      btns.appendChild(b);
    });
  } else {
    switcher.classList.add('hidden');
  }

  // Phase / Pending Action Banner
  const phaseBanner = $('phase-banner');
  if (uiState.pendingSlotPick) {
    phaseBanner.classList.remove('hidden', 'danger');
    const slotLabel = uiState.pendingSlotPick.isTecnicoQueue
      ? `TÉCNICO (${uiState.pendingSlotPick.stepIndex + 1}/2): `
      : '';
    const hasEmpty = game.scanSlots.some(
      (s, idx) => s === null && !(uiState.pendingSlotPick.reservedSlots || []).includes(idx)
    );
    phaseBanner.innerHTML = `
      <span>${slotLabel}Clique em um espaço ${hasEmpty ? '<strong>LIVRE</strong>' : '<strong>(para substituir/descartar)</strong>'} na área de Varredura do tabuleiro.</span>
      <button class="btn btn-ghost btn-xs" id="btn-cancel-slot-pick">Cancelar</button>
    `;
    $('btn-cancel-slot-pick').addEventListener('click', () => {
      clearInteractiveModes();
      renderAll();
    });
  } else if (game.phase === 'setup_reveal' && game.solo) {
    phaseBanner.classList.remove('hidden', 'danger');
    phaseBanner.innerHTML = '<span>🎯 <strong>Preparação:</strong> Toque em 1 posição de cada transmissão para abrir a letra (a 1ª não vale).</span>';
  } else if (game.phase === 'setup_reveal') {
    const myPending = game.racks.filter((r) => r.ownerId === viewerId && !r.initialRevealed);
    phaseBanner.classList.remove('hidden', 'danger');
    if (myPending.length > 0) {
      phaseBanner.innerHTML = `<span>🎯 <strong>Preparação:</strong> Clique em 1 posição da sua palavra para revelar sua letra inicial (a 1ª posição não vale).</span>`;
    } else {
      const waitingRack = game.racks.find((r) => !r.initialRevealed);
      const waitingName = waitingRack ? game.players.find((p) => p.id === waitingRack.ownerId)?.name : '';
      phaseBanner.innerHTML = `
        <span>⏳ Aguardando ${waitingName || 'colegas'} revelar a letra inicial...</span>
        ${isLocal && waitingRack && !isBot(waitingRack.ownerId) ? `<button class="btn btn-amber btn-xs" id="btn-jump-waiting">Ver como ${waitingName}</button>` : ''}
      `;
      if (isLocal && waitingRack) {
        $('btn-jump-waiting')?.addEventListener('click', () => setLocalViewer(waitingRack.ownerId));
      }
    }
  } else if (game.pendingAction) {
    const p = game.pendingAction;
    phaseBanner.classList.remove('hidden');
    phaseBanner.classList.add('danger');
    let text = 'Decisão pendente...';
    let jumpId = null;
    if (p.type === 'choose_hint') {
      text = `💡 Escolha de Dica Temática em andamento!`;
      if (isLocal && viewerId !== p.deciderId) jumpId = p.deciderId;
    } else if (p.type === 'detectora_pick') {
      const targetName = game.players.find((x) => x.id === p.responderId)?.name || 'agente';
      text = `📡 Aguardando ${targetName} marcar uma posição de VOGAL (Detectora).`;
      if (isLocal && viewerId !== p.responderId) jumpId = p.responderId;
    } else if (p.type === 'espia_pick') {
      const targetName = game.players.find((x) => x.id === p.responderId)?.name || 'agente';
      text = `🕵 Aguardando ${targetName} revelar uma letra oculta (Espiã).`;
      if (isLocal && viewerId !== p.responderId) jumpId = p.responderId;
    }
    phaseBanner.innerHTML = `
      <span>${text}</span>
      ${jumpId && !isBot(jumpId) ? `<button class="btn btn-amber btn-xs" id="btn-jump-pending">Responder agora</button>` : ''}
    `;
    if (jumpId && !isBot(jumpId)) {
      $('btn-jump-pending')?.addEventListener('click', () => setLocalViewer(jumpId));
    }
  } else {
    phaseBanner.classList.add('hidden');
  }

  if (!isMyTurn) {
    uiState.actionMode = null;
    uiState.tuneState = null;
  }
  renderActionBar(game, me, viewerId, isMyTurn);

  document.querySelector('.table-area').classList.toggle('two-players', game.players.length === 2);
  document.querySelector('.table-area').classList.toggle('is-setup', game.phase === 'setup_reveal');
  document.querySelector('.table-area').classList.toggle('solo', !!game.solo);
  document.body.classList.toggle('solo-game', !!game.solo);
  $('opponents-title').textContent = game.solo ? 'Transmissões Interceptadas' : 'Terminais da Equipe';

  // Board metadata bar
  shownSignal = heldSignal ?? game.signal;
  $('meta-signal').textContent = `${shownSignal} / ${game.signalCeiling}`;
  $('meta-band').textContent = meta.colorBands[game.colorBand]?.name || game.colorBand;
  $('meta-deck').textContent = `${game.deckCount} carta(s)`;
  $('meta-discard').textContent = game.discardCount;
  const wildEl = $('meta-wild-vowels');
  if (game.activatedWildVowels.length > 0) {
    wildEl.classList.remove('hidden');
    wildEl.textContent = `Coringas ativos: ${game.activatedWildVowels.join(', ')}`;
  } else {
    wildEl.classList.add('hidden');
  }

  // Render Board
  const scanSlots = game.scanSlots.map((slot, i) => {
    const ghost = !slot && ghosts.find((g) => g.slotIndex === i);
    const shown = ghost ? { letter: ghost.letter, isWildVowel: ghost.isWildVowel, cubes: {} } : slot;
    if (shown && heldCube?.letter === shown.letter) {
      const cubes = { ...shown.cubes, [heldCube.rackId]: (shown.cubes[heldCube.rackId] || 0) + heldCube.count };
      return { ...shown, cubes };
    }
    return shown && incoming.has(i) ? { ...shown, cubes: {} } : shown;
  });
  shownLamps = game.lampSpaces;
  const lampSpaces = [...new Set([...game.lampSpaces, ...litLamps])];
  const blinking = lampsBlinking ? litLamps : [];
  const emergencyChannelOpen = game.emergencyChannelOpen && !heldEmergency;
  renderBoard($('board-overlays'), { ...game, scanSlots, lampSpaces, blinking, emergencyChannelOpen, signal: shownSignal }, meta, uiState, {
    onPickScanSlot: handlePickScanSlot,
    onPickTuneLetter: (letter) => {
      uiState.tuneLetter = uiState.tuneLetter === letter ? null : letter; // segundo toque desmarca
      playSfx('click');
      renderAll();
    }
  }, isMyTurn ? viewerId : null);

  const pile = game.discardPile || [];
  const shownPile = pile.slice(0, pile.length - ghosts.length - flying); // as últimas ainda não chegaram
  $('meta-discard').textContent = shownPile.length;
  renderDiscard(shownPile);

  // Render Opponents
  $('opponents-hint').textContent = isMyTurn
    && (uiState.actionMode === 'sintonizar' || uiState.actionMode === 'decodificar')
    ? (game.solo ? 'Escolha uma transmissão' : 'Escolha o terminal de um colega')
    : '';
  if (game.racks.some((r) => r.id === uiState.zoomRackId && r.decoded)) uiState.zoomRackId = null;
  const rackCallbacks = {
    onRevealInitial: (rackId, pos) => emitAction('action:reveal_initial', { rackId, position: pos }),
    onZoom: (rackId) => {
      uiState.tuneState = null;
      uiState.zoomRackId = rackId;
      renderAll();
    },
    onCloseZoom: closeZoom,
    onZoomSpecialist: (specId) => showSpecialistZoomModal(getSpecById(specId)),
    onStartTune: (rackId, firstLetter) => {
      const useValidador = uiState.validadorArmed && canUseSpecialist(me, 'validador');
      clearInteractiveModes();
      uiState.actionMode = 'sintonizar';
      uiState.tuneState = { targetRackId: rackId, letter: firstLetter, positions: [], useValidador };
      uiState.zoomRackId = rackId;
      renderAll();
    },
    onSelectTuneLetter: (letter) => {
      if (!uiState.tuneState) return;
      uiState.tuneState.letter = letter;
      uiState.tuneState.positions = [];
      renderAll();
    },
    onToggleTunePosition: (rackId, pos) => {
      if (!uiState.tuneState || uiState.tuneState.targetRackId !== rackId) return;
      const limit = uiState.tuneState.useValidador ? 2 : 1;
      const cur = uiState.tuneState.positions;
      const idx = cur.indexOf(pos);
      if (idx !== -1) cur.splice(idx, 1);
      else if (cur.length < limit) cur.push(pos);
      else {
        cur.shift();
        cur.push(pos);
      }
      renderAll();
    },
    onToggleValidador: () => {
      if (!uiState.tuneState) return;
      uiState.tuneState.useValidador = !uiState.tuneState.useValidador;
      uiState.tuneState.positions = [];
      renderAll();
    },
    onConfirmTune: async () => {
      const ts = uiState.tuneState;
      if (!ts) return;
      const res = await emitAction('action:sintonizar', {
        targetRackId: ts.targetRackId,
        letter: ts.letter,
        positions: ts.positions,
        useValidador: ts.useValidador
      });
      if (res?.ok) {
        uiState.actionMode = null;
        closeZoom();
      }
    },
    onOpenDecode: (rackId) => {
      const rack = game.racks.find((r) => r.id === rackId);
      if (!rack) return;
      const asPlayerId = isLocal ? viewerId : undefined;
      const preview = (data) => socket.emit('action:decode_preview', { ...data, asPlayerId }, () => {});
      showDecodeModal(rack, (guess) => {
        uiState.zoomRackId = null;
        emitAction('action:decodificar', { targetRackId: rackId, guess });
      }, {
        onType: (letters) => preview({ targetRackId: rackId, letters }),
        onCancel: () => preview({ targetRackId: null })
      });
    }
  };
  renderOpponents($('opponents-grid'), game, viewerId, meta, uiState, rackCallbacks);
  renderZoom(zoomRoot(), game, viewerId, meta, uiState, rackCallbacks);

  const draft = game.decodePreview;
  const draftKey = draft && `${draft.playerId}:${draft.rackId}:${draft.turn}`;
  const watching = draft && draft.playerId !== viewerId && uiState.watchDismissed !== draftKey;
  renderDecodeWatch(
    watching ? game.racks.find((r) => r.id === draft.rackId) : null,
    draft,
    game.players.find((p) => p.id === draft?.playerId)?.name || 'Um colega',
    () => {
      uiState.watchDismissed = draftKey;
      renderAll();
    }
  );

  // Render Dock Header
  $('dock-turn-badge').classList.toggle('active', isMyTurn);
  $('dock-agent-name').textContent = `${me?.name || 'Agente'}${isMyTurn ? ' — Seu Turno' : ''}`;
  $('dock-hand-limit').textContent = `Mão: ${me?.handCount || 0}/${me?.handLimit || 0}`;
  $('hand-count').textContent = `${me?.handCount || 0}/${me?.handLimit || 0}`;
  $('dock-action-hint').textContent = isMyTurn
    ? 'Escolha sua ação nos botões do topo.'
    : '';

  // Render My Racks
  renderMyRacks($('my-racks-container'), game, viewerId, meta, uiState, {
    onToggleSecret: (rackId) => {
      uiState.hiddenSecrets[rackId] = !uiState.hiddenSecrets[rackId];
      renderAll();
    },
    onToggleFound: (key) => {
      uiState.openFound[key] = !uiState.openFound[key];
      renderAll();
    },
    onRevealInitial: (rackId, pos) => {
      emitAction('action:reveal_initial', { rackId, position: pos });
    }
  });

  // Render Specialist Panel
  renderSpecialistPanel(me, game, viewerId);

  // Render Hand Cards
  renderHand(me, game, isMyTurn);

  // Render Log & Chat
  renderLog(game.log);
  renderChat(snap.chat, game.emergencyChannelOpen);
  renderPlayers(snap);

  // Handle Pending Action Modal (only when relevant to viewer)
  pendingChip().classList.add('hidden');
  if (!game.pendingAction) uiState.pendingMinimized = false;
  if (holdingModals) return; // decisões e fim de jogo esperam o letreiro e o marcador
  announcePhase(snap, game);
  renderTurnOrder(game, viewerId);

  if (game.pendingAction) {
    const p = game.pendingAction;
    if (isLocal && !game.solo && p.type === 'choose_hint' && !uiState.pendingMinimized) {
      const unrated = p.eligibleRackIds.filter((id) => !p.ratings[id]).map((id) => game.racks.find((r) => r.id === id)?.ownerId).filter((id) => !isBot(id));
      const next = unrated.includes(viewerId) ? viewerId : unrated[0] || (isBot(p.deciderId) ? viewerId : p.deciderId);
      if (next !== viewerId) {
        closeModal();
        lastPendingKey = null;
        setTimeout(() => setLocalViewer(next), 0);
        return;
      }
    }
    const isRelevant =
      (p.type === 'choose_hint' && (p.deciderId === viewerId || p.eligibleRackIds.some((id) => game.racks.find((r) => r.id === id)?.ownerId === viewerId))) ||
      (p.type === 'detectora_pick' && p.responderId === viewerId) ||
      (p.type === 'espia_pick' && p.responderId === viewerId);
    const key = JSON.stringify({ viewerId, p });
    if (isRelevant && uiState.pendingMinimized) {
      lastPendingKey = key;
      const chip = pendingChip();
      chip.textContent = p.type === 'choose_hint' ? '💡 Escolher a dica — clique para abrir' : '⏳ Responder — clique para abrir';
      chip.classList.remove('hidden');
    } else if (isRelevant && key !== lastPendingKey) {
      lastPendingKey = key;
      showPendingActionModal(game, viewerId, {
        onRateHint: (rackId, rating) => {
          lastPendingKey = null;
          closeModal();
          emitAction('action:resolve_pending', { subAction: 'rate_hint', rackId, rating });
        },
        onChooseHint: (rackId) => emitAction('action:resolve_pending', { subAction: 'choose_hint', rackId }),
        onDetectoraPick: (position) => emitAction('action:resolve_pending', { position }),
        onEspiaPick: (letter) => emitAction('action:resolve_pending', { letter })
      });
      addMinimizeButton();
    } else if (!isRelevant && lastPendingKey) {
      lastPendingKey = null;
      closeModal();
    }
  } else if (lastPendingKey) {
    lastPendingKey = null;
    closeModal();
  }

  // Handle Endgame Modal
  if (game.phase === 'won' || game.phase === 'lost') {
    const endKey = `${game.phase}-${game.endedAt}`;
    if (endKey !== lastEndedKey) {
      lastEndedKey = endKey;
      const openEndgame = () => showEndgameModal(game, {
        isHost,
        isLocal,
        onRestart: () => socket.emit('game:restart', {}, (r) => !r?.ok && showToast(r?.error, 'error')),
        onReturnLobby: () => socket.emit('game:return_lobby'),
        onHome: () => leaveRoom(),
        onReady: (box) => mountFeedback(box, snap)
      });
      if (game.phase === 'won') {
        playSfx('victory');
        closeZoomSilently();
        const words = game.racks.map((r) => ({
          name: r.label,
          word: r.secretWord || '',
          color: (meta.rackColors.find((c) => c.id === r.colorId) || meta.playerColors[0]).hex
        }));
        playVictory(words, () => {
          if (getActiveSnapshot()?.game?.endedAt === game.endedAt) openEndgame();
        });
      } else {
        closeZoomSilently();
        playSignalLost(() => {
          if (getActiveSnapshot()?.game?.endedAt === game.endedAt) openEndgame();
        });
      }
    }
  }
}

// Solo: uma casa por jogada; na última o Sinal avança sozinho
function renderInterference(game) {
  const track = $('interference-track');
  track.classList.toggle('hidden', !game.solo);
  if (!game.solo) return;
  const every = game.interferenceEvery;
  const done = every - game.interferenceIn;
  const last = game.interferenceIn === 1;
  track.classList.toggle('last', last);
  track.innerHTML = `<strong>Interferência</strong>
    <span class="interference-steps" aria-hidden="true">${Array.from({ length: every }, (_, i) =>
      `<i class="${i < done ? 'done' : i === done ? 'now' : ''}">${i === every - 1 ? '!' : i + 1}</i>`).join('')}</span>
    <small>${last ? 'o sinal avança nesta jogada' : `faltam ${game.interferenceIn} jogadas`}</small>`;
}

function renderDiscard(cards) {
  const list = $('discard-list');
  list.innerHTML = cards.length
    ? cards.map((c) => {
        const name = c.isWildVowel ? 'Coringa de Vogal' : c.letter;
        return `<img src="assets/cards/${c.isWildVowel ? 'WILD' : c.letter}.webp" alt="${name}" title="${name}" />`;
      }).join('')
    : '<span class="muted">vazio</span>';
}

// Rola a tela até a área onde a ação continua
function focusArea(selector) {
  // no celular a mão fica colada no tabuleiro: só rola se um dos dois estiver fora da tela
  if (window.matchMedia('(max-width: 720px)').matches && selector !== '.opponents-section') {
    requestAnimationFrame(() => ['.board-wrapper', '.hand-panel'].forEach((s) => document.querySelector(s)?.scrollIntoView({ block: 'nearest' })));
    return;
  }
  requestAnimationFrame(() => document.querySelector(selector)?.scrollIntoView({ block: 'start' }));
}

function renderActionBar(game, me, viewerId, isMyTurn) {
  const bar = $('action-bar');
  bar.innerHTML = '';
  bar.classList.toggle('hidden', !isMyTurn);
  if (!isMyTurn) return;

  const targets = game.racks.filter((r) => r.ownerId !== viewerId && !r.decoded);
  const canTune = targets.some((r) => game.scanSlots.some((s) => s && s.cubes?.[r.id] > 0));
  const actions = [
    { id: 'varredura', label: '📡 Varredura', enabled: (me?.hand?.length || 0) > 0, off: 'Sem cartas na mão', area: '.hand-panel',
      hint: 'Escolha uma carta da sua mão e depois um espaço no tabuleiro.' },
    { id: 'sintonizar', label: '🎯 Sintonizar', enabled: canTune, off: game.solo ? 'Nenhuma transmissão tem cubos na Varredura' : 'Nenhum colega tem cubos na Varredura', area: '.board-wrapper',
      hint: game.solo ? 'Toque numa letra do tabuleiro ou escolha direto uma transmissão.' : 'Toque numa letra do tabuleiro ou escolha direto um colega.' },
    { id: 'decodificar', label: '🔓 Decodificar', enabled: targets.length > 0, off: 'Não há palavra para decodificar', area: '.opponents-section',
      hint: game.solo ? 'Escolha a transmissão e arrisque a palavra inteira.' : 'Escolha o colega e arrisque a palavra inteira.' }
  ];

  const title = document.createElement('span');
  title.className = 'action-bar-title';
  title.textContent = 'Sua ação:';
  bar.appendChild(title);

  for (const a of actions) {
    const b = document.createElement('button');
    b.className = `action-btn act-${a.id}` + (uiState.actionMode === a.id ? ' active' : '');
    b.textContent = a.label;
    b.disabled = !a.enabled;
    b.title = a.enabled ? a.hint : a.off;
    b.addEventListener('click', () => {
      const again = uiState.actionMode === a.id; // segundo clique desiste da ação
      clearInteractiveModes();
      uiState.actionMode = again ? null : a.id;
      playSfx('click');
      renderAll();
      focusArea(a.area);
    });
    bar.appendChild(b);
  }

  if (game.canPass) {
    const pass = document.createElement('button');
    pass.className = 'action-btn';
    pass.textContent = '⏭ Passar a vez';
    pass.addEventListener('click', () => emitAction('action:passar'));
    bar.appendChild(pass);
  }

  const hint = document.createElement('span');
  hint.className = 'action-bar-hint';
  const current = actions.find((a) => a.id === uiState.actionMode);
  hint.textContent = current ? current.hint : game.canPass ? 'Sem jogada possível: passe a vez.' : 'Escolha uma ação para começar.';
  bar.appendChild(hint);
}

function renderSpecialistPanel(me, game, viewerId) {
  const panel = $('my-specialist-panel');
  panel.innerHTML = '';
  if (!me) return;
  // 2 jogadores: os dois especialistas lado a lado, cada um com a cor e o tamanho da palavra dele
  const pair = me.specialists.length > 1;
  panel.classList.toggle('pair', pair);
  panel.classList.toggle('trio', me.specialists.length > 2);
  for (const held of me.specialists) {
    let box = panel;
    if (pair) {
      box = document.createElement('div');
      box.className = 'spec-slot';
      panel.appendChild(box);
    }
    renderSpecialist(box, held, pair, game, viewerId);
  }
}

function renderSpecialist(panel, held, pair, game, viewerId) {
  const spec = getSpecById(held.id);
  if (!spec) return;

  const thumb = document.createElement('div');
  thumb.className = 'spec-card-thumb' + (held.used ? ' used' : '');
  thumb.innerHTML = `
    <img src="${spec.image}" alt="${spec.name}" />
    ${spec.permanent && !pair ? '<span class="spec-overlay-tag perm">Permanente</span>' : ''}
    ${held.used && !pair ? '<span class="spec-overlay-tag used">Usado</span>' : ''}
  `;
  thumb.title = 'Clique para ampliar a carta';
  thumb.addEventListener('click', () => showSpecialistZoomModal(spec));
  panel.appendChild(thumb);

  if (pair) {
    const rack = game.racks.find((r) => r.id === held.rackId);
    const color = meta.rackColors.find((c) => c.id === rack?.colorId);
    panel.style.setProperty('--player', color?.hex || 'transparent');
    const state = held.used ? 'Usado' : spec.permanent ? 'Permanente' : '';
    panel.insertAdjacentHTML('beforeend', `<div class="spec-info"><strong>${spec.name.split(' ')[0]}</strong>${rack ? `<small>Palavra de ${rack.length}L</small>` : ''}${state ? `<em>${state}</em>` : ''}</div>`);
    if (!state) renderActivateButton(panel.querySelector('.spec-info'), spec, game, viewerId);
    return;
  }

  if (spec.timing === 'free' && !held.used && game.phase === 'playing' && !game.pendingAction) {
    const btn = document.createElement('button');
    btn.className = 'btn btn-amber btn-xs btn-block';
    btn.textContent = `Ativar ${spec.name.split(' ')[0]}`;
    if (game.activePlayerId !== viewerId) {
      btn.disabled = true;
      btn.textContent = 'Só na sua vez';
    } else if (spec.id === 'oficial' && game.signal >= game.signalCeiling) {
      btn.disabled = true;
      btn.title = 'Sinal já está no teto';
    }
    btn.addEventListener('click', () => openSpecialist(spec, game, viewerId));
    panel.appendChild(btn);
  }
}

function openSpecialist(spec, game, viewerId) {
  showSpecialistActivateModal(spec, game, viewerId, (payload) => {
    emitAction('action:specialist', { ...payload, specialistId: spec.id });
  });
}

// 2 jogadores: todo especialista que se gasta tem o seu botão Ativar; apagado, diz por que ainda não dá
function renderActivateButton(info, spec, game, viewerId) {
  const me = game.players.find((p) => p.id === viewerId);
  const myTurn = game.activePlayerId === viewerId;
  const hasCubes = game.racks.some((r) => r.ownerId !== viewerId && !r.decoded && game.scanSlots.some((s) => s?.cubes?.[r.id] > 0));
  const onTurn = spec.timing !== 'free';
  let why = '';
  if (game.phase === 'setup_reveal') why = 'Após a preparação';
  else if (game.phase !== 'playing') return;
  else if (!myTurn) why = 'Só na sua vez';
  else if (game.pendingAction) why = 'Aguarde a dica';
  else if (spec.id === 'tecnico' && (me?.hand?.length || 0) < 2) why = 'Precisa de 2 cartas';
  else if (spec.id === 'validador' && !hasCubes) why = 'Faltam cubos';
  else if (spec.id === 'oficial' && game.signal >= game.signalCeiling) why = 'Sinal no teto';

  const on = !why && ((spec.id === 'tecnico' && uiState.tecnicoMode)
    || (spec.id === 'validador' && (uiState.validadorArmed || uiState.tuneState?.useValidador)));
  const btn = document.createElement('button');
  btn.className = `btn ${on ? 'btn-ghost' : 'btn-amber'} btn-xs btn-block`;
  btn.textContent = on ? 'Cancelar' : 'Ativar';
  btn.disabled = !!why;
  btn.addEventListener('click', () => {
    if (!onTurn) return openSpecialist(spec, game, viewerId);
    playSfx('click');
    if (on) {
      clearInteractiveModes();
      return renderAll();
    }
    if (spec.id === 'tecnico') {
      startTecnico();
      return focusArea('.hand-panel');
    }
    clearInteractiveModes();
    uiState.actionMode = 'sintonizar';
    uiState.validadorArmed = true;
    renderAll();
    showToast('Validador ativado: escolha a letra e depois 2 posições.');
    focusArea('.board-wrapper');
  });
  info.appendChild(btn);
  if (why) info.insertAdjacentHTML('beforeend', `<small>${why}</small>`);
}

function renderHand(me, game, isMyTurn) {
  const container = $('my-hand-cards');
  container.innerHTML = '';
  const hand = me?.hand || [];

  const canTecnico =
    isMyTurn && me.specialists.length < 2 && canUseSpecialist(me, 'tecnico') && hand.length >= 2 && !uiState.tecnicoMode;
  $('btn-tecnico-mode').classList.toggle('hidden', !canTecnico);
  $('tecnico-bar').classList.toggle('hidden', !uiState.tecnicoMode);
  if (uiState.tecnicoMode) {
    $('tecnico-status').textContent = `Técnico: ${uiState.tecnicoSelected.length}/2 cartas selecionadas`;
  }

  // Varredura escolhida e nenhuma carta ainda: marca a mão como o próximo passo
  const choosing = isMyTurn && uiState.actionMode === 'varredura' && !uiState.pendingSlotPick;
  container.closest('.hand-panel').classList.toggle('choosing', choosing);

  for (const card of hand) {
    const btn = document.createElement('button');
    btn.className = 'hand-card';
    const isSelected =
      (uiState.pendingSlotPick && uiState.pendingSlotPick.cardId === card.id) ||
      uiState.tecnicoSelected.some((x) => x.cardId === card.id);
    if (isSelected) btn.classList.add('selected');

    btn.disabled = !isMyTurn;
    const imgSrc = card.isWildVowel ? 'assets/cards/WILD.webp' : `assets/cards/${card.letter}.webp`;
    btn.innerHTML = `<img src="${imgSrc}" alt="${card.isWildVowel ? 'Coringa Vogal' : card.letter}" />`;

    btn.addEventListener('click', () => {
      if (!isMyTurn) return;
      onClickHandCard(card, game);
    });

    // Dead vowel rule button
    if (
      isMyTurn &&
      !card.isWildVowel &&
      game.activatedWildVowels.includes(card.letter) &&
      !uiState.tecnicoMode
    ) {
      const swapBtn = document.createElement('button');
      swapBtn.className = 'dead-vowel-btn';
      swapBtn.textContent = '↻ Trocar';
      swapBtn.title = 'Regra Anti-Carta-Morta (ação livre)';
      swapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        emitAction('action:swap_dead_vowel', { cardId: card.id });
      });
      btn.appendChild(swapBtn);
    }

    container.appendChild(btn);
  }
}

function onClickHandCard(card, game) {
  playSfx('click');
  uiState.actionMode = 'varredura';

  const boardLetters = game.scanSlots.filter(Boolean).map((s) => s.letter);

  // Técnico multi-select mode
  if (uiState.tecnicoMode) {
    const existingIdx = uiState.tecnicoSelected.findIndex((x) => x.cardId === card.id);
    if (existingIdx !== -1) {
      uiState.tecnicoSelected.splice(existingIdx, 1);
      renderAll();
      return;
    }
    const pushAndCheck = (chosenVowel = null) => {
      uiState.tecnicoSelected.push({ cardId: card.id, chosenVowel });
      if (uiState.tecnicoSelected.length === 2) {
        uiState.pendingSlotPick = {
          isTecnicoQueue: true,
          stepIndex: 0,
          cardId: uiState.tecnicoSelected[0].cardId,
          reservedSlots: [],
          plays: []
        };
      }
      renderAll();
      if (uiState.pendingSlotPick) focusArea('.board-wrapper');
    };
    if (card.isWildVowel) {
      const alreadyPickedVowels = uiState.tecnicoSelected.map((x) => x.chosenVowel).filter(Boolean);
      showWildVowelModal([...boardLetters, ...alreadyPickedVowels], (vowel) => pushAndCheck(vowel));
    } else {
      pushAndCheck(null);
    }
    return;
  }

  // Normal single-card Varredura
  if (card.isWildVowel) {
    // Wait: if board is full, player might replace a slot that currently holds a vowel, so allow all vowels except those in OTHER slots if desired; the server validates accurately!
    const allSlotsFull = game.scanSlots.every((s) => s !== null);
    showWildVowelModal(allSlotsFull ? [] : boardLetters, (chosenVowel) => {
      uiState.pendingSlotPick = { cardId: card.id, chosenVowel };
      renderAll();
      focusArea('.board-wrapper');
    });
  } else {
    uiState.pendingSlotPick = { cardId: card.id, chosenVowel: null };
    renderAll();
    focusArea('.board-wrapper');
  }
}

async function handlePickScanSlot(slotIndex) {
  const pick = uiState.pendingSlotPick;
  if (!pick) return;

  if (pick.isTecnicoQueue) {
    const currentSelection = uiState.tecnicoSelected[pick.stepIndex];
    pick.plays.push({
      cardId: currentSelection.cardId,
      slotIndex,
      chosenVowel: currentSelection.chosenVowel || undefined
    });
    pick.reservedSlots.push(slotIndex);

    if (pick.stepIndex === 0) {
      pick.stepIndex = 1;
      pick.cardId = uiState.tecnicoSelected[1].cardId;
      renderAll();
      return;
    }

    const plays = pick.plays;
    clearInteractiveModes();
    await emitAction('action:varredura', { plays, useTecnico: true });
    renderAll();
    return;
  }

  const res = await emitAction('action:varredura', {
    plays: [{ cardId: pick.cardId, slotIndex, chosenVowel: pick.chosenVowel || undefined }],
    useTecnico: false
  });
  if (res?.ok) {
    clearInteractiveModes();
  }
  renderAll();
}

function renderLog(entries) {
  const list = $('game-log-list');
  list.innerHTML = '';
  for (const e of [...entries].reverse()) {
    const div = document.createElement('div');
    div.className = `log-entry ${e.type}`;
    div.textContent = e.message;
    list.appendChild(div);
  }
  list.scrollTop = 0;
}

// Aba Jogadores (sala online): quem está na mesa, quem é o anfitrião e, para ele, o botão de expulsar
function renderPlayers(snap) {
  const online = snap.mode === 'online';
  const tab = document.querySelector('[data-drawer="players"]');
  tab.classList.toggle('hidden', !online);
  if (!online && tab.classList.contains('active')) document.querySelector('[data-drawer="log"]').click();
  const list = $('game-players-list');
  list.innerHTML = '';
  if (!online) return;
  for (const p of snap.lobbyPlayers) {
    const row = document.createElement('div');
    row.className = 'player-row';
    row.style.setProperty('--player', meta.playerColors.find((c) => c.id === p.colorId)?.hex || 'transparent');
    const name = document.createElement('strong');
    name.textContent = (snap.game.players.find((g) => g.id === p.id)?.name || p.name) + (p.id === snap.youId ? ' (você)' : '');
    row.appendChild(name);
    if (p.id === snap.hostId) row.insertAdjacentHTML('beforeend', HOST_TAG);
    const kick = kickButton(snap, p);
    if (kick) row.appendChild(kick);
    list.appendChild(row);
  }
}

let lastOrderKey = null;

let lastMyTurnKey = null;

function renderTurnOrder(game, viewerId) {
  // avisa só quem vai jogar: cada aparelho toca apenas na própria vez
  if (game.phase === 'playing' && !game.pendingAction && game.activePlayerId === viewerId) {
    const turnKey = `${rawSnapshot?.code}:${game.turnNumber}`;
    if (turnKey !== lastMyTurnKey) {
      lastMyTurnKey = turnKey;
      playSfx('myturn');
    }
  } else if (game.phase !== 'playing') {
    lastMyTurnKey = null;
  }

  const bar = $('turn-order');
  const start = game.players.findIndex((p) => p.id === game.activePlayerId);
  bar.classList.toggle('hidden', game.solo || game.phase !== 'playing' || start < 0); // sozinho não há fila
  if (game.phase !== 'playing' || start < 0) {
    lastOrderKey = null;
    return;
  }
  const order = game.players.map((_, i) => game.players[(start + i) % game.players.length]);
  const key = order.map((p) => `${p.id}${p.name}${p.colorId}`).join('|') + viewerId;
  if (key === lastOrderKey) return; // só se mexe quando a ordem muda
  lastOrderKey = key;
  bar.innerHTML = '';
  order.forEach((p, i) => {
    const color = meta.playerColors.find((c) => c.id === p.colorId) || meta.playerColors[0];
    const li = document.createElement('li');
    li.className = i === 0 ? 'now' : '';
    li.style.setProperty('--turn', color.hex);
    li.style.setProperty('--turn-text', color.text);
    const tag = document.createElement('small');
    tag.textContent = i === 0 ? 'Vez de' : i === 1 ? 'Depois' : `${i + 1}º`;
    const name = document.createElement('strong');
    name.textContent = p.name + (p.id === viewerId ? ' (você)' : '');
    li.append(tag, name);
    bar.appendChild(li);
  });
}

let lastPhaseKey = null;

// Letreiros que abrem a partida: Preparação e, quando todos revelam, Início
function announcePhase(snap, game) {
  const key = `${snap.code}:${game.phase}`;
  if (key === lastPhaseKey) return;
  const fromSetup = lastPhaseKey === `${snap.code}:setup_reveal`;
  lastPhaseKey = key;
  if (game.phase === 'setup_reveal') showSplash('Preparação', game.solo ? 'Abra uma letra de cada transmissão' : 'Cada jogador deve revelar uma letra da sua palavra', '#ffc25a', 3400);
  else if (game.phase === 'playing' && fromSetup) showSplash('Início da Partida', game.solo ? 'Boa sorte, agente!' : 'Boa sorte, agentes!', '#cdf0cf', 2400);
}

function showSplash(title, text, color, ms) {
  document.querySelector('.phase-splash')?.remove();
  const splash = document.createElement('div');
  splash.className = 'phase-splash';
  splash.style.setProperty('--turn', color);
  splash.style.animationDuration = `${ms}ms`;
  const big = document.createElement('strong');
  big.textContent = title;
  const small = document.createElement('span');
  small.textContent = text;
  splash.append(big, small);
  document.body.appendChild(splash);
  setTimeout(() => splash.remove(), ms);
}

function renderChat(messages, emergencyOpen) {
  const warn = $('chat-comm-warning');
  if (emergencyOpen) {
    warn.className = 'chat-warning open';
    warn.textContent = '📢 Canal de Emergência aberto: deduções e palpites liberados (o dono da palavra continua em silêncio).';
  } else {
    warn.className = 'chat-warning';
    warn.textContent = '🔇 Sinal Restrito: fale apenas sobre estratégia e informações abertas. Nada de deduções ou sobre sua própria palavra!';
  }

  const list = $('chat-messages');
  list.innerHTML = '';
  for (const m of messages || []) {
    const div = document.createElement('div');
    div.className = 'chat-msg';
    const time = new Date(m.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    div.innerHTML = `<span class="chat-time">${time}</span>`;
    const author = rawSnapshot?.lobbyPlayers?.find((p) => p.id === m.playerId);
    const color = meta.playerColors.find((c) => c.id === author?.colorId);
    const name = document.createElement('strong');
    name.className = 'chat-name';
    name.textContent = `${m.playerName}: `;
    if (color) name.style.color = color.hex;
    div.appendChild(name);
    const span = document.createElement('span');
    span.textContent = m.text;
    div.appendChild(span);
    list.appendChild(div);
  }
  list.scrollTop = list.scrollHeight;

  if ((messages?.length || 0) > lastChatCount) {
    const chatOpen = !$('side-drawer').classList.contains('collapsed') && $('drawer-chat').classList.contains('active');
    if (!chatOpen && lastChatCount > 0) {
      $('chat-unread').classList.remove('hidden');
    }
    lastChatCount = messages.length;
  }
}

init();
