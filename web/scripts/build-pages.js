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
    rackColors: meta.RACK_COLORS,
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
  'Mínimo 2 agentes (em 2 jogadores, cada um tem 2 palavras e 2 especialistas).',
  'Mínimo 2 agentes (em 2 jogadores, cada um tem 2 palavras e 2 especialistas). Quem criou a sala precisa manter esta página aberta.'
);
// O visual vai dentro da própria página: num celular com internet ruim (ou com um arquivo antigo
// guardado) nunca mais falta um pedaço dele.
for (const name of ['styles', 'theme', 'mobile']) {
  const css = fs.readFileSync(path.join(DOCS, 'css', `${name}.css`), 'utf8');
  if (/url\((?!['"]?data:)/.test(css) || css.includes('</style')) throw new Error(`${name}.css não pode ir dentro da página`);
  swap(`<link rel="stylesheet" href="css/${name}.css" />`, () => `<style>\n${css}\n</style>`);
}

// Cada publicação muda o endereço dos scripts, para o navegador não misturar versões
const jsDir = path.join(DOCS, 'js');
const scripts = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js'));
const hash = require('crypto').createHash('sha1');
scripts.forEach((f) => hash.update(fs.readFileSync(path.join(jsDir, f))));
const version = hash.digest('hex').slice(0, 8);
for (const f of scripts) {
  const file = path.join(jsDir, f);
  const code = fs.readFileSync(file, 'utf8');
  const out = code.replace(/(from '\.\/[\w.-]+\.js)'/g, `$1?v=${version}'`);
  if (out !== code) fs.writeFileSync(file, out);
}
html = html.replace(/(src="js\/[\w.-]+\.js)"/g, `$1?v=${version}"`);
fs.writeFileSync(htmlPath, html);
console.log('docs/ gerada');
