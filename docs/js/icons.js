// Troca os emojis da interface por ícones no traço das cartas.
// Os textos continuam escritos com emoji no código; aqui eles viram desenho assim que entram na tela.
const D = {
  '🤖': '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M9 13v2M15 13v2M1.5 12v4M22.5 12v4"/>',
  '🌐': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  '📖': '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  '🔗': '<path d="M9 15l6-6M10 6l2-2a5 5 0 0 1 7 7l-2 2M14 18l-2 2a5 5 0 0 1-7-7l2-2"/>',
  '🔊': '<path d="M4 9v6h4l5 4V5L8 9zM16 9c1.5 2 1.5 4 0 6M19 6c3 4 3 8 0 12"/>',
  '🔇': '<path d="M4 9v6h4l5 4V5L8 9zM16 9l6 6M22 9l-6 6"/>',
  '❓': '<path d="M8 9a4 4 0 1 1 6 3.500c-1.5 1-2 1.5-2 3M12 20v.1"/>',
  '💬': '<path d="M3 5h18v12H11l-5 4v-4H3z"/>',
  '↩': '<path d="M10 4H4v16h6M9 12h12M17 8l4 4-4 4"/>',
  '📋': '<path d="M5 4h14v17H5zM9 9h6M9 13h6M9 17h4"/>',
  '🔍': '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
  '📡': '<path d="M4 9c0 6 5 11 11 11zM9.5 14.5 14 10M7 18l-2 4h8M15 3c3 0 6 3 6 6M15 7c1.5 0 2 .5 2 2"/>',
  '🎯': '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  '🔓': '<path d="M12 5a3 3 0 0 0-5.5 0A3.5 3.5 0 0 0 4 10a3.5 3.5 0 0 0 1 6 3.5 3.5 0 0 0 7 2zM12 5a3 3 0 0 1 5.5 0A3.5 3.5 0 0 1 20 10a3.5 3.5 0 0 1-1 6 3.5 3.5 0 0 1-7 2zM8 10h2M8 15h2M14 10h2M14 15h2"/>',
  '🔒': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  '💡': '<path d="M9 17c0-3-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5-3 8zM10 21h4"/>',
  '📢': '<path d="M3 10v4h4l9 5V5l-9 5zM19 9c1.5 2 1.5 4 0 6M7 14l1 6h3l-1-5"/>',
  '🏆': '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v5M8 20h8"/>',
  '⚡': '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',
  '🔥': '<path d="M4 20v-5M9 20v-8M14 20V8M19 20V4" stroke-width="3"/>',
  '🤔': '<path d="M4 20v-5M9 20v-8" stroke-width="3"/><path d="M14 20V8M19 20V4" stroke-width="3" opacity=".25"/>',
  '💤': '<path d="M4 20v-5" stroke-width="3"/><path d="M9 20v-8M14 20V8M19 20V4" stroke-width="3" opacity=".25"/>',
  '👁': '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle cx="12" cy="12" r="3"/>',
  '🙈': '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM4 20 20 4"/>',
  '🕵': '<path d="M3 10h18M6 10l2-6h8l2 6"/><circle cx="7.5" cy="16" r="3"/><circle cx="16.5" cy="16" r="3"/><path d="M10.5 16h3"/>',
  '⏳': '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
  '🛡': '<path d="M12 3l8 3c0 7-2 12-8 15-6-3-8-8-8-15z"/>',
  '🧬': '<path d="M7 3c0 9 10 9 10 18M17 3c0 9-10 9-10 18M8 6h8M8 18h8"/>',
  '✍': '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>',
  '🔄': '<path d="M20 11a8 8 0 0 0-14-4L3 10M3 4v6h6M4 13a8 8 0 0 0 14 4l3-3M21 20v-6h-6"/>',
  '👥': '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.500 1 3.500 3 3.500 6.500"/>',
  '🃏': '<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 6v14a1 1 0 0 0 1 1h10"/>',
  '⏭': '<path d="M5 5l9 7-9 7zM19 5v14"/>'
};
D['📚'] = D['📖'];
D['👀'] = D['👁'];

const FIND = new RegExp(`(${Object.keys(D).join('|')})\\uFE0F?`, 'u');
const SKIP = new Set(['OPTION', 'SELECT', 'TEXTAREA', 'SCRIPT', 'STYLE', 'TITLE']);

function icon(ch) {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="ico" width="1.15em" height="1.15em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${D[ch]}</svg>`;
  return t.content.firstChild;
}

function swapText(node) {
  if (!node.parentNode || SKIP.has(node.parentNode.nodeName) || !FIND.test(node.data)) return;
  const out = document.createDocumentFragment();
  let rest = node.data;
  for (let m = FIND.exec(rest); m; m = FIND.exec(rest)) {
    if (m.index) out.append(rest.slice(0, m.index));
    out.append(icon(m[1]));
    rest = rest.slice(m.index + m[0].length);
  }
  if (rest) out.append(rest);
  node.replaceWith(out);
}

function swapAll(root) {
  if (root.nodeType === Node.TEXT_NODE) return swapText(root);
  if (root.nodeType !== Node.ELEMENT_NODE || SKIP.has(root.nodeName)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(swapText);
}

swapAll(document.body);
new MutationObserver((list) => {
  for (const m of list) {
    if (m.type === 'characterData') swapText(m.target);
    else m.addedNodes.forEach(swapAll);
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
