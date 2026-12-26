// Avaliação das palavras e dicas no fim da partida, enviada para a planilha Google (ver planilha/avaliacoes.gs).
import { FEEDBACK_URL } from './config.js?v=65f6ed80';

const QUEUE_KEY = 'intercepte_feedback_queue';
const DONE_KEY = 'intercepte_feedback_done';

const WORD_OPTIONS = [['facil', 'Fácil'], ['medida', 'Na medida'], ['dificil', 'Difícil']];
const HINT_OPTIONS = [['entregou', 'Entregou'], ['ajudou', 'Ajudou'], ['nao_ajudou', 'Não ajudou']];
const PROBLEMS = [['nao_conhecia', 'Não conhecia a palavra'], ['dica_nao_combina', 'Dica não combina'], ['palavra_errada', 'Palavra errada']];

let current = null; // avaliação aberta na tela
let sending = false;

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
const save = (key, list) => localStorage.setItem(key, JSON.stringify(list.slice(-60)));

function enqueue(kind, match, rows) {
  save(QUEUE_KEY, [...read(QUEUE_KEY), { kind, match, rows }]);
  sendQueue();
}

// Sem endereço da planilha, tudo espera na fila deste aparelho. Só sai o que a planilha confirmou; sem internet, tenta de novo na próxima partida ou visita
export async function sendQueue() {
  if (!FEEDBACK_URL || sending) return;
  sending = true;
  try {
    for (let item = read(QUEUE_KEY)[0]; item; item = read(QUEUE_KEY)[0]) {
      const res = await fetch(FEEDBACK_URL, { method: 'POST', body: JSON.stringify(item) });
      const answer = await res.json();
      if (!answer.ok && answer.retry) break;
      save(QUEUE_KEY, read(QUEUE_KEY).slice(1));
    }
  } catch {
    // continua na fila
  } finally {
    sending = false;
  }
}

function matchInfo(snap) {
  const game = snap.game;
  return {
    id: `${snap.code}-${game.startedAt.toString(36)}`,
    jogadores: game.players.length,
    bots: snap.lobbyPlayers.filter((p) => p.bot).length,
    dificuldade: game.difficulty,
    resultado: game.phase === 'won' ? 'vitoria' : 'derrota',
    turnos: game.turnNumber
  };
}

function wordInfo(snap, rack) {
  const s = rack.stats || {};
  const by = snap.lobbyPlayers.find((p) => p.id === s.decodedBy);
  return {
    palavra: rack.secretWord,
    dica: rack.theme,
    letras: rack.length,
    faixa: rack.band,
    decifrada: rack.decoded ? 'sim' : 'nao',
    decifrada_por: by ? (by.bot ? 'BOT' : 'pessoa') : '',
    turno: s.decodedTurn || '',
    letras_abertas: s.lettersOpen ?? '',
    palpites_errados: s.wrongGuesses || 0,
    posicoes_erradas: rack.misses.length,
    dica_no_turno: s.hintTurn || ''
  };
}

// Fecha a avaliação que está na tela, guardando o que já foi respondido
export function closeFeedback() {
  if (!current) return;
  const { snap, answers, key } = current;
  current = null;
  const rows = snap.game.racks
    .filter((r) => Object.keys(answers[r.id]).length)
    .map((r) => ({ ...wordInfo(snap, r), quem: r.ownerId === snap.youId ? 'dono' : 'adivinhou', jogador: snap.youId, ...answers[r.id] }));
  if (!rows.length) return;
  save(DONE_KEY, [...read(DONE_KEY), key]);
  enqueue('avaliacao', matchInfo(snap), rows);
}

const buttons = (name, options) => options
  .map(([value, text]) => `<button type="button" class="rate-btn" data-field="${name}" data-value="${value}" aria-pressed="false">${text}</button>`)
  .join('');

// Monta a avaliação dentro da tela de fim de jogo
export function mountFeedback(box, snap) {
  const match = matchInfo(snap);
  const resultKey = `${match.id}|resultado`;
  // o resultado da partida é anotado uma vez, pelo aparelho do anfitrião
  if (snap.hostId === snap.youId && !read(DONE_KEY).includes(resultKey)) {
    save(DONE_KEY, [...read(DONE_KEY), resultKey]);
    enqueue('resultado', match, snap.game.racks.map((r) => wordInfo(snap, r)));
  }

  const key = `${match.id}|${snap.youId}`;
  if (read(DONE_KEY).includes(key)) return;
  current = { snap, key, answers: Object.fromEntries(snap.game.racks.map((r) => [r.id, {}])) };

  const cards = box.querySelectorAll('.endgame-word-card');
  box.querySelector('.endgame-words').classList.add('rating');
  snap.game.racks.forEach((rack, i) => {
    const area = document.createElement('div');
    area.className = 'rate-area';
    area.innerHTML = `
      <div class="rate-line" role="group" aria-label="A palavra foi"><span>Palavra</span>${buttons('palavra_nota', WORD_OPTIONS)}</div>
      <div class="rate-line" role="group" aria-label="A dica"><span>Dica</span>${buttons('dica_nota', HINT_OPTIONS)}</div>
      <details class="rate-more"><summary>Algum problema?</summary>
        <div class="rate-line" role="group" aria-label="Problema">${buttons('problema', PROBLEMS)}</div>
        <input type="text" maxlength="140" placeholder="Comentário (opcional)" aria-label="Comentário sobre a palavra" />
      </details>`;
    const mine = current.answers[rack.id];
    area.addEventListener('click', (e) => {
      const btn = e.target.closest('.rate-btn');
      if (!btn) return;
      const { field, value } = btn.dataset;
      if (mine[field] === value) delete mine[field];
      else mine[field] = value;
      area.querySelectorAll(`[data-field="${field}"]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === mine[field])));
      refresh();
    });
    area.querySelector('input').addEventListener('input', (e) => {
      const text = e.target.value.trim();
      if (text) mine.comentario = text;
      else delete mine.comentario;
      refresh();
    });
    cards[i].appendChild(area);
  });

  const foot = document.createElement('div');
  foot.className = 'rate-foot';
  foot.innerHTML = '<p>Ajude a melhorar o jogo: avalie as palavras. É anônimo e opcional.</p><button type="button" class="btn btn-secondary" disabled>Enviar avaliação</button>';
  const send = foot.querySelector('button');
  const answers = current.answers;
  function refresh() {
    send.disabled = !Object.values(answers).some((a) => Object.keys(a).length);
  }
  send.addEventListener('click', () => {
    closeFeedback();
    box.querySelector('.endgame-words').classList.remove('rating');
    box.querySelectorAll('.rate-area').forEach((el) => el.remove());
    foot.innerHTML = '<p><strong>Obrigado! Sua avaliação foi registrada.</strong></p>';
  });
  box.querySelector('.endgame-words').after(foot);
}

window.addEventListener('pagehide', closeFeedback);
window.addEventListener('online', sendQueue);
sendQueue();
