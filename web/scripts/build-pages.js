// Gera a pasta docs/ (publicada no GitHub Pages) a partir de web/. Rode: npm run build:pages
const fs = require('fs');
const path = require('path');

const WEB = path.join(__dirname, '..');
const DOCS = path.join(WEB, '..', 'docs');
const read = (file) => fs.readFileSync(path.join(WEB, file), 'utf8');

fs.rmSync(DOCS, { recursive: true, force: true });
// cópia manual: fs.cpSync derruba o Node em caminhos com acento no Windows
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}
copyDir(path.join(WEB, 'public'), DOCS);
fs.copyFileSync(path.join(WEB, 'pages', 'p2p.js'), path.join(DOCS, 'js', 'p2p.js'));
for (const f of ['peerjs.min.js', 'peerjs-LICENSE.txt']) {
  fs.copyFileSync(path.join(WEB, 'pages', f), path.join(DOCS, 'js', f));
}
fs.writeFileSync(path.join(DOCS, '.nojekyll'), '');

// Motor do jogo empacotado para o navegador
const modules = {
  constants: read('server/data/constants.js'),
  words: `module.exports = ${read('server/data/words.json')};`,
  wordDeck: read('server/wordDeck.js'),
  gameEngine: read('server/gameEngine.js'),
  lexicon: read('server/data/lexicon.js'),
  bot: read('server/bot.js'),
  roomManager: read('server/roomManager.js'),
  handlers: read('server/handlers.js')
};
const meta = require('../server/data/constants');
const wrapped = Object.entries(modules)
  .map(([name, code]) => `${name}: function (module, exports, require) {\n${code}\n}`)
  .join(',\n');

fs.writeFileSync(
  path.join(DOCS, 'js', 'engine.js'),
  `// GERADO por web/scripts/build-pages.js. Não edite.
(function () {
  const sources = {
${wrapped}
  };
  const cache = {};
  const randomBytes = (n) => {
    const bytes = crypto.getRandomValues(new Uint8Array(n));
    return { toString: () => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') };
  };
  function load(id) {
    if (id === 'crypto') return { randomBytes };
    const name = id.split('/').pop().replace(/\\.json$|\\.js$/, '');
    if (!cache[name]) {
      cache[name] = { exports: {} };
      sources[name](cache[name], cache[name].exports, load);
    }
    return cache[name].exports;
  }
  window.requireGame = load;
  window.INTERCEPTE_META = ${JSON.stringify({
    specialists: meta.SPECIALISTS,
    playerColors: meta.PLAYER_COLORS,
    colorBands: meta.COLOR_BANDS,
    difficulties: meta.DIFFICULTIES,
    vowels: meta.VOWELS
  })};
})();
`
);

const htmlPath = path.join(DOCS, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
function swap(from, to) {
  if (!html.includes(from)) throw new Error(`index.html: não achei ${from}`);
  html = html.replace(from, to);
}
swap(
  '<script src="/socket.io/socket.io.js"></script>',
  ['peerjs.min', 'engine', 'p2p'].map((n) => `<script src="js/${n}.js"></script>`).join('\n  ')
);
swap(
  'Mínimo 2 agentes (em 2 jogadores, ativa-se o Modo 4 Palavras).',
  'Mínimo 2 agentes (em 2 jogadores, ativa-se o Modo 4 Palavras). Quem criou a sala precisa manter esta página aberta.'
);
fs.writeFileSync(htmlPath, html);
console.log('docs/ gerada');
