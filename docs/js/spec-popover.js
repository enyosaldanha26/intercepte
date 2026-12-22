// Carta de Especialista ampliada ao passar o mouse, tocar ou segurar
let pop = null;
let closeTimer = null;

export function closeSpecPopover() {
  clearTimeout(closeTimer);
  pop?.remove();
  pop = null;
}

const scheduleClose = () => {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(closeSpecPopover, 350);
};

function open(anchor, getInfo) {
  closeSpecPopover();
  const { spec, used, action, note } = getInfo();
  pop = document.createElement('div');
  pop.className = 'spec-pop';
  pop.innerHTML = `<button type="button" class="spec-pop-close" aria-label="Fechar">✕</button>
    <img src="${spec.image}" alt="${spec.name}" />
    <strong>${spec.name}${used ? ' — já usado' : ''}</strong>`;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-amber spec-pop-action';
    b.textContent = action.label;
    b.disabled = !!action.disabled;
    b.addEventListener('click', () => {
      closeSpecPopover();
      action.run();
    });
    pop.appendChild(b);
  }
  if (note) {
    const p = document.createElement('p');
    p.textContent = note;
    pop.appendChild(p);
  }
  pop.querySelector('.spec-pop-close').addEventListener('click', closeSpecPopover);
  pop.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  pop.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') scheduleClose();
  });
  document.body.appendChild(pop);

  // ao lado da miniatura, sem sair da tela
  const a = anchor.getBoundingClientRect();
  const box = pop.getBoundingClientRect();
  const left = a.left - box.width - 8 >= 8 ? a.left - box.width - 8 : Math.min(a.right + 8, window.innerWidth - box.width - 8);
  const top = Math.min(Math.max(8, a.top + a.height / 2 - box.height / 2), window.innerHeight - box.height - 8);
  pop.style.left = `${Math.max(8, left)}px`;
  pop.style.top = `${Math.max(8, top)}px`;
}

export function attachSpecPopover(anchor, getInfo) {
  let press = null;
  anchor.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') open(anchor, getInfo);
  });
  anchor.addEventListener('pointerleave', (e) => {
    clearTimeout(press);
    if (e.pointerType === 'mouse') scheduleClose();
  });
  anchor.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') press = setTimeout(() => open(anchor, getInfo), 400);
  });
  anchor.addEventListener('pointerup', () => clearTimeout(press));
  anchor.addEventListener('pointercancel', () => clearTimeout(press));
  anchor.addEventListener('contextmenu', (e) => e.preventDefault());
  anchor.addEventListener('click', () => open(anchor, getInfo));
}

document.addEventListener('pointerdown', (e) => {
  if (pop && !pop.contains(e.target) && !e.target.closest('.spec-card-thumb')) closeSpecPopover();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSpecPopover();
});
