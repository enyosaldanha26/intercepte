const modalRoot = () => document.getElementById('modal-root');

export function closeModal() {
  const root = modalRoot();
  root.classList.add('hidden');
  root.innerHTML = '';
}

function openModal(html, { wide = false, dismissible = true } = {}) {
  const root = modalRoot();
  root.innerHTML = `<div class="modal-box ${wide ? 'wide' : ''}">${html}</div>`;
  root.classList.remove('hidden');
  if (dismissible) {
    root.onclick = (e) => {
      if (e.target === root) closeModal();
    };
  } else {
    root.onclick = null;
  }
  return root.querySelector('.modal-box');
}

export function showHelpModal() {
  const box = openModal(`
    <div class="modal-header">
      <h3>📖 Carta de Ajuda &amp; Resumo de Regras (v2.0)</h3>
      <button class="icon-btn" data-close>✕</button>
    </div>
    <div class="modal-body">
      <img src="assets/help-card.webp" alt="Carta de Ajuda Intercepte" class="help-image" />
      <div style="font-size:0.86rem; line-height:1.5;">
        <p><strong>Objetivo:</strong> Decifrar todas as palavras secretas antes que o Marcador de Sinal alcance <em>Sinal Perdido</em> (espaço 0).</p>
        <p><strong>Preparação:</strong> cada palavra secreta tem um tamanho diferente. Cada agente revela 1 letra da própria palavra, nunca a da 1ª posição.</p>
        <p><strong>2 jogadores:</strong> cada agente tem 2 palavras e 2 especialistas, 1 para cada palavra.</p>
        <p><strong>3 Ações do Turno</strong> (só passe a vez se não houver nenhuma jogada possível):</p>
        <ul style="margin:4px 0 8px 18px; padding:0;">
          <li><strong>Varredura:</strong> Jogue 1 carta da mão em um slot livre (ou substitua uma se todos estiverem cheios). 0 cubos = <strong>avança 1 espaço</strong>. <em>Coringa ?VOGAL</em>: custo fixo, <strong>avança 1 espaço</strong> (avança mais 1 se falhar).</li>
          <li><strong>Sintonizar:</strong> Escolha uma letra na Varredura com cubo do colega e aponte a posição exata no suporte dele. Erro = <strong>avança 1 espaço</strong>.</li>
          <li><strong>Decodificar:</strong> Arrisque a palavra inteira de outro agente. Acerto = <strong>recua 1 espaço</strong> (até o teto) e remove os cubos dele. Erro = <strong>avança 2 espaços</strong>.</li>
        </ul>
        <p><strong>Canal de Emergência (Espaço 2):</strong> Ao parar ou passar pelo espaço 2, o megafone riscado sai e deduções/palpites ficam liberados em voz alta (o dono da palavra continua em silêncio).</p>
        <p><strong>Regra Anti-Carta-Morta:</strong> Se você tiver uma vogal original que já foi ativada por um Coringa, clique em <em>Trocar</em> na carta durante seu turno (ação livre).</p>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-primary" data-close>Fechar</button>
    </div>
  `, { wide: true });
  box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
}

export function showSpecialistZoomModal(spec) {
  const box = openModal(`
    <div class="modal-header">
      <h3>${spec.name} ${spec.permanent ? '(Permanente)' : '(Uso Único)'}</h3>
      <button class="icon-btn" data-close>✕</button>
    </div>
    <div class="modal-body" style="text-align:center;">
      <img src="${spec.image}" alt="${spec.name}" class="spec-zoom-img" />
      <p style="font-size:0.9rem; margin:0;">${spec.description}</p>
    </div>
    <div class="modal-footer">
      <button class="btn btn-primary" data-close>Fechar</button>
    </div>
  `);
  box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
}

export function showWildVowelModal(boardLetters, onChoose) {
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  const buttons = vowels
    .map((v) => {
      const disabled = boardLetters.includes(v);
      return `<button class="choice-btn" data-vowel="${v}" ${disabled ? 'disabled title="Já está no tabuleiro"' : ''}>${v}</button>`;
    })
    .join('');

  const box = openModal(`
    <div class="modal-header">
      <h3>🃏 Coringa de Vogal (? VOGAL)</h3>
      <button class="icon-btn" data-close>✕</button>
    </div>
    <div class="modal-body">
      <p class="muted" style="margin:0;">
        Ao jogar o Coringa, o <strong>Sinal avança imediatamente 1 espaço</strong> (custo fixo). Escolha uma vogal que ainda <strong>não esteja</strong> na área de Varredura:
      </p>
      <div class="vowel-grid">${buttons}</div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" data-close>Cancelar</button>
    </div>
  `);
  box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  box.querySelectorAll('[data-vowel]').forEach((b) => {
    b.addEventListener('click', () => {
      const v = b.getAttribute('data-vowel');
      closeModal();
      onChoose(v);
    });
  });
}

export function showDecodeModal(rack, onSubmit, { onType, onCancel } = {}) {
  const fixed = Array.from({ length: rack.length }, (_, i) =>
    rack.slots[i].type === 'letter' ? rack.slots[i].letter : null);
  const free = fixed.filter((l) => !l).length;
  const cells = fixed.map((letter, i) => {
    const marker = rack.slots[i].type === 'marker' ? (rack.slots[i].marker === 'VOGAL' ? 'V' : 'C') : '';
    return `<span class="decode-cell ${letter ? 'fixed' : ''}"><b>${letter || ''}</b><small>${i + 1}</small><em>${marker}</em></span>`;
  }).join('');

  const box = openModal(`
    <div class="modal-header">
      <h3>🔓 Decodificar — ${rack.label}</h3>
      <button class="icon-btn" data-close>✕</button>
    </div>
    <form class="modal-body" id="decode-form">
      <p class="muted" style="margin:0;">
        Palavra de <strong>${rack.length} letras</strong>${rack.theme ? ` · Dica: <strong>${rack.theme}</strong>` : ''}.
        <br/>Acerto: <strong>recua 1 espaço</strong> · Erro: <strong>avança 2 espaços</strong>.
      </p>
      <p class="decode-how">✍ Digite apenas as letras que faltam</p>
      <label class="decode-word">
        <input id="decode-input" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Palavra secreta" />
        <span class="decode-cells">${cells}</span>
      </label>
      <div class="modal-footer" style="margin-top:4px;">
        <button type="button" class="btn btn-ghost" data-close>Cancelar</button>
        <button type="submit" class="btn btn-amber" id="decode-send">Arriscar Decodificação</button>
      </div>
      <p class="muted decode-public">👀 Todos os jogadores estão vendo o que você digita.</p>
    </form>
  `, { wide: true, dismissible: false });
  box.classList.add('decode-box');

  // fechar sem arriscar tira a janela da tela dos colegas
  let sent = false;
  const watcher = new MutationObserver(() => {
    if (box.isConnected) return;
    watcher.disconnect();
    if (!sent) onCancel?.();
  });
  watcher.observe(document.getElementById('modal-root'), { childList: true });
  onType?.('');

  // Digita-se só o que falta: as letras reveladas ficam no lugar e são puladas
  const input = box.querySelector('#decode-input');
  const send = box.querySelector('#decode-send');
  const spans = Array.from(box.querySelectorAll('.decode-cell'));
  let typed = '';
  const paint = () => {
    let k = 0;
    let cursorDone = false;
    spans.forEach((span, i) => {
      if (fixed[i]) return;
      const letter = typed[k++] || '';
      span.querySelector('b').textContent = letter;
      const isCursor = !letter && !cursorDone;
      if (isCursor) cursorDone = true;
      span.classList.toggle('cursor', isCursor);
    });
    send.disabled = typed.length !== free;
  };
  input.addEventListener('input', () => {
    typed = input.value.normalize('NFD').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, free);
    input.value = typed;
    paint();
    onType?.(typed);
  });
  paint();
  setTimeout(() => input.focus(), 50);
  box.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', closeModal));
  box.querySelector('#decode-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (typed.length !== free) return;
    let k = 0;
    const guess = fixed.map((letter) => letter || typed[k++]).join('');
    sent = true;
    closeModal();
    onSubmit(guess);
  });
}

// Os colegas acompanham o Decodificar letra por letra
export function renderDecodeWatch(rack, preview, playerName, onClose) {
  let el = document.getElementById('decode-watch');
  if (!rack) return el?.remove();
  if (!el) {
    el = document.createElement('div');
    el.id = 'decode-watch';
    document.body.appendChild(el);
  }
  let k = 0;
  const cells = Array.from({ length: rack.length }, (_, i) => {
    const slot = rack.slots[i];
    const fixed = slot.type === 'letter';
    const letter = fixed ? slot.letter : preview.letters[k++] || '';
    return `<span class="decode-cell ${fixed ? 'fixed' : letter ? 'typed' : ''}"><b>${letter}</b><small>${i + 1}</small></span>`;
  }).join('');
  el.innerHTML = `<div class="modal-box wide decode-box">
    <h3 class="decode-watch-title"></h3>
    <p class="decode-how">Acerto: recua 1 espaço · Erro: avança 2 espaços</p>
    <div class="decode-cells">${cells}</div>
    <button type="button" class="btn btn-ghost">Fechar</button>
  </div>`;
  el.querySelector('h3').textContent =
    `🔓 ${playerName} está decodificando a palavra de ${rack.label}${rack.theme ? ` · Dica: ${rack.theme}` : ''}`;
  el.querySelector('button').addEventListener('click', onClose);
}

// Letreiro da dica revelada
export function showHintBanner(label, theme) {
  document.querySelector('.success-banner')?.remove();
  const el = document.createElement('div');
  el.className = 'success-banner hint';
  el.setAttribute('role', 'status');
  el.innerHTML = '<div class="success-strip"><div class="success-sub"></div><div class="success-title"></div></div>';
  el.querySelector('.success-sub').textContent = `💡 Dica de ${label}`;
  el.querySelector('.success-title').textContent = theme;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

// Letreiro da zona vermelha: a comunicação volta
export function showRedZoneBanner() {
  document.querySelector('.success-banner')?.remove();
  const el = document.createElement('div');
  el.className = 'success-banner redzone';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="success-strip">
    <div class="success-title">VOCÊS ENTRARAM NA ZONA VERMELHA</div>
    <div class="success-sub">📢 Comunicação restabelecida</div>
  </div>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

// Letreiro vermelho de falha
export function showFailBanner(detail) {
  document.querySelector('.success-banner')?.remove();
  const el = document.createElement('div');
  el.className = 'success-banner fail';
  el.setAttribute('role', 'status');
  el.innerHTML = '<div class="success-strip"><div class="success-title">FALHA!</div><div class="success-sub"></div></div>';
  el.querySelector('.success-sub').textContent = detail;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

// Letreiro de acerto: atravessa a tela e some sozinho
export function showSuccessBanner(word, label) {
  document.querySelector('.success-banner')?.remove();
  const el = document.createElement('div');
  el.className = 'success-banner';
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <div class="success-strip">
      <div class="success-title">ACERTOU!</div>
      <div class="success-word">${Array.from(word, (l, i) => `<span style="animation-delay:${0.35 + i * 0.07}s">${l}</span>`).join('')}</div>
      <div class="success-sub"></div>
    </div>`;
  el.querySelector('.success-sub').textContent = `Palavra de ${label} decifrada`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

export function showSpecialistActivateModal(spec, game, viewerId, onActivate) {
  if (spec.id === 'oficial') {
    const box = openModal(`
      <div class="modal-header">
        <h3>🛡 Ativar Oficial de Segurança</h3>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <div class="modal-body">
        <p style="margin:0;">Recuar o Marcador de Sinal de <strong>${game.signal}</strong> para <strong>${Math.min(game.signalCeiling, game.signal + 1)}</strong>?</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn btn-primary" id="btn-confirm-spec">Confirmar Recuo</button>
      </div>
    `);
    box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    box.querySelector('#btn-confirm-spec').addEventListener('click', () => {
      closeModal();
      onActivate({});
    });
    return;
  }

  if (spec.id === 'decifradora') {
    const btns = Array.from({ length: 10 }, (_, i) => {
      const eligible = game.racks.some(
        (r) => r.ownerId !== viewerId && !r.decoded && i < r.length && r.slots[i].type === 'empty'
      );
      return `<button class="choice-btn" data-pos="${i}" ${eligible ? '' : 'disabled'}>${i + 1}</button>`;
    }).join('');

    const box = openModal(`
      <div class="modal-header">
        <h3>🧬 Decifradora de Padrões</h3>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <div class="modal-body">
        <p class="muted" style="margin:0;">Escolha 1 posição numerada. Todos os outros suportes com essa posição vazia recebem <strong>VOGAL</strong> ou <strong>CONSOANTE</strong>.</p>
        <div class="pos-grid">${btns}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" data-close>Cancelar</button>
      </div>
    `);
    box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    box.querySelectorAll('[data-pos]').forEach((b) => {
      b.addEventListener('click', () => {
        const pos = Number(b.getAttribute('data-pos'));
        closeModal();
        onActivate({ position: pos });
      });
    });
    return;
  }

  if (spec.id === 'detectora' || spec.id === 'espia') {
    const targets = game.racks.filter((r) => r.ownerId !== viewerId && !r.decoded);
    const label = game.solo
      ? (spec.id === 'detectora' ? 'Mostra quantas vogais há na palavra e marca uma posição de vogal.' : 'Revela uma letra da palavra que ainda não apareceu.')
      : spec.id === 'detectora'
      ? 'Descobre quantas vogais há na palavra e o dono marca uma posição vazia de vogal.'
      : 'O dono escolhe e revela uma letra ainda não revelada da própria palavra.';
    const btns = targets
      .map((r) => `<button class="btn btn-secondary btn-block" data-rack="${r.id}">${r.label} (${r.length} letras)</button>`)
      .join('');

    const box = openModal(`
      <div class="modal-header">
        <h3>${spec.id === 'detectora' ? '📡 Detectora' : '🕵 Espiã'}</h3>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <div class="modal-body">
        <p class="muted" style="margin:0;">${label}</p>
        ${btns || '<p class="muted">Nenhum alvo disponível.</p>'}
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" data-close>Cancelar</button>
      </div>
    `);
    box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    box.querySelectorAll('[data-rack]').forEach((b) => {
      b.addEventListener('click', () => {
        const rackId = b.getAttribute('data-rack');
        closeModal();
        onActivate({ targetRackId: rackId });
      });
    });
    return;
  }

  if (spec.id === 'linguista') {
    const box = openModal(`
      <div class="modal-header">
        <h3>📚 Linguista</h3>
        <button class="icon-btn" data-close>✕</button>
      </div>
      <div class="modal-body">
        <p style="margin:0;">${game.solo ? 'Você escolhe de qual transmissão quer ver a dica.' : 'Os agentes poderão avaliar subjetivamente suas dicas e você baterá o martelo sobre qual dica revelar.'}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" data-close>Cancelar</button>
        <button class="btn btn-primary" id="btn-confirm-spec">Ativar Linguista</button>
      </div>
    `);
    box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
    box.querySelector('#btn-confirm-spec').addEventListener('click', () => {
      closeModal();
      onActivate({});
    });
  }
}

export function showPendingActionModal(game, viewerId, { onRateHint, onChooseHint, onDetectoraPick, onEspiaPick }) {
  const pending = game.pendingAction;
  if (!pending) return;

  const playerById = Object.fromEntries(game.players.map((p) => [p.id, p]));
  const rackById = Object.fromEntries(game.racks.map((r) => [r.id, r]));

  if (pending.type === 'choose_hint' && game.solo) {
    const box = openModal(`
      <div class="modal-header"><h3>${pending.source === 'linguista' ? '📚 Linguista — Dicas' : `💡 Lâmpada Disparada (Espaço ${pending.signalSpace})`}</h3></div>
      <div class="modal-body">
        <p class="muted" style="margin:0;">De qual transmissão você quer ver a dica?</p>
        ${pending.eligibleRackIds.map((id) => `<button class="btn btn-primary btn-block" data-choose="${id}">${rackById[id].label} (${rackById[id].length} letras)</button>`).join('')}
      </div>
    `, { dismissible: false });
    box.querySelectorAll('[data-choose]').forEach((btn) => btn.addEventListener('click', () => onChooseHint(btn.getAttribute('data-choose'))));
    return;
  }

  if (pending.type === 'choose_hint') {
    const isDecider = viewerId === pending.deciderId;
    const deciderName = playerById[pending.deciderId]?.name || 'Agente';
    const title = pending.source === 'linguista'
      ? '📚 Linguista — Dicas'
      : `💡 Lâmpada Disparada (Espaço ${pending.signalSpace})`;
    const ratingLabels = {
      muito_boa: '🔥 Muito boa',
      mais_ou_menos: '🤔 Mais ou menos',
      ajuda_pouco: '💤 Ajuda pouco'
    };
    const racks = pending.eligibleRackIds.map((id) => rackById[id]).filter(Boolean);

    // 1º passo: cada jogador avalia a própria dica
    const mine = racks.find((r) => r.ownerId === viewerId && !pending.ratings[r.id]);
    if (mine) {
      const box = openModal(`
        <div class="modal-header"><h3>${title}</h3></div>
        <div class="modal-body vote-body">
          <p class="vote-ask">${playerById[viewerId]?.name || 'Agente'}, quanto a sua dica ajuda a equipe?</p>
          <div class="vote-label">Sua palavra</div>
          <div class="vote-word">${[...mine.secretWord].map((l) => `<b>${l}</b>`).join('')}</div>
          <div class="vote-label">Sua dica</div>
          <div class="vote-hint">${mine.theme}</div>
          <div class="vote-btns">
            <button class="btn btn-primary" data-rate="muito_boa">${ratingLabels.muito_boa}</button>
            <button class="btn btn-amber" data-rate="mais_ou_menos">${ratingLabels.mais_ou_menos}</button>
            <button class="btn btn-danger" data-rate="ajuda_pouco">${ratingLabels.ajuda_pouco}</button>
          </div>
          <p class="muted" style="margin:0;font-size:0.8rem;">Só o seu voto aparece para os colegas. Não revele a palavra nem a dica.</p>
        </div>
      `, { dismissible: false });
      box.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.addEventListener('click', () => onRateHint(mine.id, btn.getAttribute('data-rate')));
      });
      return;
    }

    // 2º passo: os votos de todos; quem decide escolhe qual dica revelar
    const missing = racks.filter((r) => !pending.ratings[r.id]).length;
    const cardsHtml = racks
      .map((rack) => {
        const rating = pending.ratings[rack.id];
        return `
          <div class="hint-option-card">
            <div class="hint-option-top">
              <strong>${rack.label} (${rack.length} letras)</strong>
              <span class="pill pill-sm">${rating ? ratingLabels[rating] : '⏳ Aguardando voto'}</span>
            </div>
            ${isDecider ? `<button class="btn btn-primary btn-sm" data-choose="${rack.id}" ${missing ? 'disabled' : ''}>Revelar dica de ${rack.label}</button>` : ''}
          </div>
        `;
      })
      .join('');

    const box = openModal(`
      <div class="modal-header"><h3>${title}</h3></div>
      <div class="modal-body">
        <p class="muted" style="margin:0;">
          ${missing ? `Faltam ${missing} voto(s).` : 'Todos votaram.'}
          ${isDecider ? '<strong>Você</strong> escolhe qual dica revelar.' : `<strong>${deciderName}</strong> escolhe qual dica revelar.`}
        </p>
        ${cardsHtml}
        ${isDecider && missing ? '<button class="btn btn-ghost btn-xs" data-skip>Escolher sem esperar os votos</button>' : ''}
      </div>
    `, { dismissible: false });

    box.querySelector('[data-skip]')?.addEventListener('click', (e) => {
      box.querySelectorAll('[data-choose]').forEach((btn) => { btn.disabled = false; });
      e.currentTarget.remove();
    });
    box.querySelectorAll('[data-choose]').forEach((btn) => {
      btn.addEventListener('click', () => onChooseHint(btn.getAttribute('data-choose')));
    });
    return;
  }

  if (pending.type === 'detectora_pick' && pending.responderId === viewerId) {
    const rack = rackById[pending.targetRackId];
    const btns = pending.validPositions
      .map((pos) => `<button class="choice-btn" data-pos="${pos}">${pos + 1}<br><span style="font-size:0.7rem;opacity:0.7;">${rack.secretWord[pos]}</span></button>`)
      .join('');
    const box = openModal(`
      <div class="modal-header">
        <h3>📡 Detectora — Marque 1 Vogal</h3>
      </div>
      <div class="modal-body">
        <p style="margin:0;">Escolha uma posição vazia de <strong>${rack.label}</strong> que contenha uma vogal para marcar com <strong>VOGAL</strong>:</p>
        <div class="pos-grid">${btns}</div>
      </div>
    `, { dismissible: false });
    box.querySelectorAll('[data-pos]').forEach((b) => {
      b.addEventListener('click', () => onDetectoraPick(Number(b.getAttribute('data-pos'))));
    });
    return;
  }

  if (pending.type === 'espia_pick' && pending.responderId === viewerId) {
    const rack = rackById[pending.targetRackId];
    const btns = pending.options
      .map((l) => `<button class="choice-btn" data-letter="${l}">${l}</button>`)
      .join('');
    const box = openModal(`
      <div class="modal-header">
        <h3>🕵 Espiã — Revele 1 Letra Oculta</h3>
      </div>
      <div class="modal-body">
        <p style="margin:0;">Escolha uma letra ainda não revelada de <strong>${rack.label}</strong> (${rack.secretWord}) para informar à equipe:</p>
        <div class="letter-grid">${btns}</div>
      </div>
    `, { dismissible: false });
    box.querySelectorAll('[data-letter]').forEach((b) => {
      b.addEventListener('click', () => onEspiaPick(b.getAttribute('data-letter')));
    });
  }
}

// Nota do modo solo pelo Sinal que sobrou
const soloStars = (game) => (game.signal >= 4 ? 3 : game.signal >= 2 ? 2 : 1);

export function showEndgameModal(game, { isHost, isLocal, onRestart, onReturnLobby, onHome, onReady }) {
  const won = game.phase === 'won';
  const wordsHtml = game.racks
    .map(
      (r) => `
      <div class="endgame-word-card">
        <div class="muted" style="font-size:0.74rem;">${r.label}</div>
        <div class="mono" style="font-size:1.1rem; font-weight:800; color:${won ? 'var(--green)' : 'var(--red)'}; margin:4px 0;">${r.secretWord || '—'}</div>
        <div style="font-size:0.75rem; color:var(--amber-soft);">${r.theme || ''}</div>
      </div>`
    )
    .join('');

  const box = openModal(`
    <div class="endgame-banner">
      <div class="brand-badge" style="color:${won ? 'var(--green)' : 'var(--red)'}; border-color:${won ? 'var(--green)' : 'var(--red)'};">
        ${won ? 'TRANSMISSÃO INTERCEPTADA' : 'SINAL PERDIDO'}
      </div>
      <h2 style="color:${won ? 'var(--green)' : 'var(--red)'};">${won ? (game.solo ? '🏆 Você venceu!' : '🏆 Vitória da Equipe!') : '📡 Missão Falhou'}</h2>
      ${game.solo && won ? `<div class="solo-stars" role="img" aria-label="${soloStars(game)} de 3 estrelas">${'★'.repeat(soloStars(game))}<i>${'★'.repeat(3 - soloStars(game))}</i></div>` : ''}
      <p class="muted" style="margin:0 0 12px;">
        ${won ? `Todas as palavras foram decifradas em ${game.turnNumber} turnos (Sinal restante: ${game.signal}/${game.signalCeiling}).` : `O sinal colapsou no turno ${game.turnNumber}. Veja as palavras secretas da missão:`}
      </p>
    </div>
    <div class="endgame-words">${wordsHtml}</div>
    <div class="modal-footer" style="justify-content:center; margin-top:18px;">
      ${isHost || isLocal ? `<button class="btn btn-primary" id="btn-end-restart">🔄 Nova Partida (Revanche)</button>` : ''}
      ${!isLocal && isHost ? `<button class="btn btn-secondary" id="btn-end-lobby">Configurar Lobby</button>` : ''}
      <button class="btn btn-ghost" id="btn-end-home">Voltar ao Início</button>
    </div>
  `, { wide: true, dismissible: true });

  box.querySelector('#btn-end-restart')?.addEventListener('click', () => {
    closeModal();
    onRestart();
  });
  box.querySelector('#btn-end-lobby')?.addEventListener('click', () => {
    closeModal();
    onReturnLobby();
  });
  box.querySelector('#btn-end-home')?.addEventListener('click', () => {
    closeModal();
    onHome();
  });
  onReady?.(box);
}
