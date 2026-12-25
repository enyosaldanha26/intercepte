// INTERCEPTE: recebe as avaliações do jogo online e monta o resumo na planilha.
// Cole este arquivo em Extensões > Apps Script, dentro da planilha, e implante como "App da Web"
// (Executar como: Eu | Quem pode acessar: Qualquer pessoa).

/** @OnlyCurrentDoc */

var MINIMO = 5;   // avaliações necessárias antes de sugerir uma troca
var ALERTA = 0.4; // 40% de reclamação já pede revisão
var LIMITE_POR_HORA = 600; // envios aceitos por hora, contra abuso
var LIMITE_DE_LINHAS = 100000;

var PARTIDA = ['id', 'jogadores', 'bots', 'dificuldade', 'resultado', 'turnos'];
var CARTA = ['palavra', 'dica', 'letras', 'faixa', 'decifrada', 'decifrada_por', 'turno', 'letras_abertas', 'palpites_errados', 'posicoes_erradas', 'dica_no_turno'];
var NOTA = ['quem', 'jogador', 'palavra_nota', 'dica_nota', 'problema', 'comentario'];

var ABAS = {
  avaliacao: { nome: 'Avaliações', campos: PARTIDA.concat(CARTA, NOTA) },
  resultado: { nome: 'Resultados', campos: PARTIDA.concat(CARTA) }
};

var TITULOS = {
  id: 'Partida', jogadores: 'Jogadores', bots: 'BOTs', dificuldade: 'Dificuldade', resultado: 'Resultado', turnos: 'Turnos da partida',
  palavra: 'Palavra', dica: 'Dica', letras: 'Letras', faixa: 'Faixa', decifrada: 'Decifrada', decifrada_por: 'Decifrada por', turno: 'No turno',
  letras_abertas: 'Letras abertas', palpites_errados: 'Palpites errados', posicoes_erradas: 'Posições erradas', dica_no_turno: 'Dica revelada no turno',
  quem: 'Quem avaliou', jogador: 'Jogador', palavra_nota: 'A palavra foi', dica_nota: 'A dica', problema: 'Problema', comentario: 'Comentário'
};

// Só entram estes valores; qualquer outra coisa é descartada
var OPCOES = {
  dificuldade: ['facil', 'medio', 'dificil'],
  resultado: ['vitoria', 'derrota'],
  faixa: ['azul', 'amarela', 'rosa'],
  decifrada: ['sim', 'nao'],
  decifrada_por: ['pessoa', 'BOT'],
  quem: ['dono', 'adivinhou'],
  palavra_nota: ['facil', 'medida', 'dificil'],
  dica_nota: ['entregou', 'ajudou', 'nao_ajudou'],
  problema: ['nao_conhecia', 'dica_nao_combina', 'palavra_errada']
};
var FORMATO = { id: /^[A-Z0-9]{4,6}-[a-z0-9]{6,10}$/, palavra: /^[A-Z]{5,10}$/, jogador: /^P[1-6]$/, dica: /^[^=+@<>]{2,40}$/ };
var NUMEROS = ['jogadores', 'bots', 'turnos', 'letras', 'turno', 'letras_abertas', 'palpites_errados', 'posicoes_erradas', 'dica_no_turno'];

function limpar(campo, valor) {
  if (valor === undefined || valor === null || valor === '') return '';
  if (NUMEROS.indexOf(campo) >= 0) {
    var n = Number(valor);
    return n >= 0 && n <= 999 && Math.floor(n) === n ? n : '';
  }
  var texto = String(valor);
  if (OPCOES[campo]) return OPCOES[campo].indexOf(texto) >= 0 ? texto : '';
  if (FORMATO[campo]) return FORMATO[campo].test(texto) ? texto : '';
  texto = texto.replace(/[\u0000-\u001f]/g, ' ').slice(0, 140); // comentário
  return /^\s*[=+\-@']/.test(texto) ? "'" + texto : texto; // nunca vira fórmula
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return responder({ ok: true, jogo: 'Intercepte' });
}

function doPost(e) {
  var corpo = e && e.postData && e.postData.contents;
  if (!corpo || corpo.length > 12000) return responder({ ok: false });
  var dados;
  try {
    dados = JSON.parse(corpo);
  } catch (erro) {
    return responder({ ok: false });
  }
  var aba = dados && (dados.kind === 'avaliacao' || dados.kind === 'resultado') ? ABAS[dados.kind] : null;
  if (!aba || !dados.match || !Array.isArray(dados.rows) || dados.rows.length > 6) return responder({ ok: false });

  var trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) return responder({ ok: false, retry: true });
  try {
    var cache = CacheService.getScriptCache();
    var hora = 'h' + Math.floor(Date.now() / 3600000);
    var usados = Number(cache.get(hora) || 0);
    if (usados >= LIMITE_POR_HORA) return responder({ ok: false, retry: true });
    cache.put(hora, String(usados + 1), 3700);

    var folha = pegarAba(aba);
    var ultima = folha.getLastRow();
    if (ultima > LIMITE_DE_LINHAS) return responder({ ok: false });
    var tem = {};
    // só as últimas linhas: um envio repetido chega logo depois do primeiro
    var desde = Math.max(2, ultima - 1500);
    if (ultima >= 2) {
      folha.getRange(desde, 2, ultima - desde + 1, aba.campos.length).getValues().forEach(function (l) { tem[chave(aba, l)] = true; });
    }
    var agora = new Date();
    var linhas = [];
    dados.rows.forEach(function (r) {
      var linha = aba.campos.map(function (c) { return limpar(c, PARTIDA.indexOf(c) >= 0 ? dados.match[c] : (r || {})[c]); });
      var valor = function (c) { return linha[aba.campos.indexOf(c)]; };
      if (!valor('id') || !valor('palavra') || !valor('dica')) return;
      if (dados.kind === 'avaliacao' && (!valor('jogador') || !valor('quem'))) return;
      var k = chave(aba, linha);
      if (tem[k]) return;
      tem[k] = true;
      linhas.push([agora].concat(linha));
    });
    if (linhas.length) folha.getRange(ultima + 1, 1, linhas.length, linhas[0].length).setValues(linhas);
    return responder({ ok: true, gravadas: linhas.length });
  } finally {
    trava.releaseLock();
  }
}

function chave(aba, linha) {
  return ['id', 'palavra', 'jogador'].map(function (c) { var i = aba.campos.indexOf(c); return i < 0 ? '' : linha[i]; }).join('|');
}

function pegarAba(aba) {
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var folha = planilha.getSheetByName(aba.nome);
  if (!folha) {
    folha = planilha.insertSheet(aba.nome);
    folha.getRange(1, 1, 1, aba.campos.length + 1).setValues([['Data'].concat(aba.campos.map(function (c) { return TITULOS[c]; }))]).setFontWeight('bold');
    folha.setFrozenRows(1);
  }
  return folha;
}

// ---------- Resumo ----------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Intercepte').addItem('Atualizar resumo', 'atualizarResumo').addToUi();
  atualizarResumo();
}

function lerAba(aba) {
  var folha = pegarAba(aba);
  var ultima = folha.getLastRow();
  if (ultima < 2) return [];
  return folha.getRange(2, 2, ultima - 1, aba.campos.length).getValues().map(function (l) {
    var o = {};
    aba.campos.forEach(function (c, i) { o[c] = l[i]; });
    return o;
  });
}

function atualizarResumo() {
  var notas = lerAba(ABAS.avaliacao);
  var jogos = lerAba(ABAS.resultado);
  var casos = escreverResumo('Resumo por dica', ['Dica'], notas, jogos, function (x) { return [x.dica]; });
  casos = casos.concat(escreverResumo('Resumo por palavra', ['Palavra', 'Dica', 'Letras'], notas, jogos, function (x) { return [x.palavra, x.dica, x.letras]; }));
  escreverRevisao(casos);
}

function escreverResumo(nome, cabeca, notas, jogos, identificar) {
  var grupos = {};
  var porDica = cabeca.length === 1;
  function grupo(x) {
    var id = identificar(x);
    var k = id.join('|');
    if (!grupos[k]) grupos[k] = { id: id, jogos: [], notas: [], donos: [], textos: [] };
    return grupos[k];
  }
  jogos.forEach(function (j) { grupo(j).jogos.push(j); });
  notas.forEach(function (n) {
    var g = grupo(n);
    // o dono já sabia a resposta: a opinião dele fica separada
    (n.quem === 'dono' ? g.donos : g.notas).push(n);
    if (n.comentario) g.textos.push((cabeca.length === 1 ? n.palavra + ': ' : '') + String(n.comentario).replace(/^'/, ''));
  });

  var titulos = cabeca.concat(['Revisar', 'Avaliações', 'Palavra fácil', 'Palavra na medida', 'Palavra difícil', 'Não conhecia',
    'Dica entregou', 'Dica ajudou', 'Dica não ajudou', 'Dica não combina', 'Palavra errada', 'Avaliações do dono', 'Dono viu problema na dica',
    'Vezes jogada', 'Decifrada', 'Letras abertas (média)', 'Palpites errados (média)', 'Comentários']);

  var linhas = Object.keys(grupos).map(function (k) {
    var g = grupos[k];
    var p = parte(g.notas, 'palavra_nota');
    var d = parte(g.notas, 'dica_nota');
    var dono = parte(g.donos, 'dica_nota');
    var prob = function (v) { return g.notas.length ? contar(g.notas, 'problema', v) / g.notas.length : ''; };
    var decifradas = g.jogos.length ? contar(g.jogos, 'decifrada', 'sim') / g.jogos.length : '';
    var revisar = [];
    var dificil = g.notas.filter(function (n) { return n.palavra_nota === 'dificil' || n.problema === 'nao_conhecia'; }).length / (g.notas.length || 1);
    var ruim = g.notas.filter(function (n) { return n.dica_nota === 'entregou' || n.dica_nota === 'nao_ajudou' || n.problema === 'dica_nao_combina'; }).length / (g.notas.length || 1);
    if (g.notas.length >= MINIMO) {
      if (!porDica && dificil >= ALERTA) revisar.push('Palavra difícil');
      if (ruim >= ALERTA) revisar.push('Dica ruim');
      if (!porDica && g.jogos.length >= MINIMO && ((dificil >= ALERTA && decifradas >= 0.8) || (p('medida') >= 0.6 && decifradas <= 0.3))) revisar.push('Opinião e resultado não batem');
    }
    if (!porDica && contar(g.notas.concat(g.donos), 'problema', 'palavra_errada')) revisar.push('Conferir palavra');
    return g.id.concat([revisar.join(' + '), g.notas.length, p('facil'), p('medida'), p('dificil'), prob('nao_conhecia'),
      d('entregou'), d('ajudou'), d('nao_ajudou'), prob('dica_nao_combina'), prob('palavra_errada'), g.donos.length,
      g.donos.length ? contar(g.donos, 'dica_nota', 'entregou') / g.donos.length + contar(g.donos, 'dica_nota', 'nao_ajudou') / g.donos.length : '',
      g.jogos.length, decifradas, media(g.jogos, 'letras_abertas'), media(g.jogos, 'palpites_errados'), limpar('comentario', g.textos.join(' / ').slice(0, 140))]);
  });
  var r = cabeca.length;
  linhas.sort(function (a, b) { return (b[r] ? 1 : 0) - (a[r] ? 1 : 0) || b[r + 1] - a[r + 1] || String(a[0]).localeCompare(String(b[0])); });

  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var folha = planilha.getSheetByName(nome) || planilha.insertSheet(nome);
  folha.clearContents();
  folha.getRange(1, 1, 1, titulos.length).setValues([titulos]).setFontWeight('bold');
  folha.setFrozenRows(1);
  if (!linhas.length) return [];
  folha.getRange(2, 1, linhas.length, titulos.length).setValues(linhas);
  folha.getRange(2, r + 3, linhas.length, 9).setNumberFormat('0%');
  folha.getRange(2, r + 13, linhas.length, 1).setNumberFormat('0%');
  folha.getRange(2, r + 15, linhas.length, 1).setNumberFormat('0%');
  folha.getRange(2, r + 16, linhas.length, 2).setNumberFormat('0.0');

  var pct = function (v) { return v === '' ? '-' : Math.round(v * 100) + '%'; };
  return linhas.filter(function (l) { return l[r]; }).map(function (l) {
    return [r === 1 ? 'Dica' : 'Palavra', l[0], r === 1 ? '' : l[1], l[r], l[r + 1],
      'Difícil ' + pct(l[r + 4]) + ', não conhecia ' + pct(l[r + 5]) + ', dica entregou ' + pct(l[r + 6]) + ', dica não ajudou ' + pct(l[r + 8]) + ', decifrada ' + pct(l[r + 14]),
      l[r + 17]];
  });
}

// Aba para decidir pessoalmente: só os casos que passaram dos limites. O que já foi decidido desce e não se perde.
function escreverRevisao(casos) {
  var titulos = ['Tipo', 'Item', 'Dica da carta', 'Motivo', 'Avaliações', 'O que os números dizem', 'Comentários', 'Sua decisão', 'Sua anotação'];
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var folha = planilha.getSheetByName('Para revisar') || planilha.insertSheet('Para revisar', 0);
  var antes = {};
  if (folha.getLastRow() >= 2) {
    folha.getRange(2, 1, folha.getLastRow() - 1, titulos.length).getValues().forEach(function (l) {
      if (l[7] || l[8]) antes[l[0] + '|' + l[1] + '|' + l[2]] = l;
    });
  }
  var linhas = casos.map(function (c) {
    var k = c[0] + '|' + c[1] + '|' + c[2];
    var velho = antes[k];
    delete antes[k];
    return c.concat(velho ? [velho[7], velho[8]] : ['', '']);
  });
  Object.keys(antes).forEach(function (k) { linhas.push(antes[k]); });
  linhas.forEach(function (l) { l[6] = limpar('comentario', String(l[6]).replace(/^'/, '')); l[8] = limpar('comentario', l[8]); });
  linhas.sort(function (a, b) { return (a[7] ? 1 : 0) - (b[7] ? 1 : 0) || b[4] - a[4]; });

  folha.clearContents();
  folha.getRange(1, 1, 1, titulos.length).setValues([titulos]).setFontWeight('bold');
  folha.setFrozenRows(1);
  if (!linhas.length) return;
  folha.getRange(2, 1, linhas.length, titulos.length).setValues(linhas);
  folha.getRange(2, 8, linhas.length, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Manter', 'Trocar a palavra', 'Trocar a dica'], true).build()
  );
}

function contar(lista, campo, valor) {
  return lista.filter(function (x) { return x[campo] === valor; }).length;
}

function parte(lista, campo) {
  var total = lista.filter(function (x) { return x[campo]; }).length;
  return function (valor) { return total ? contar(lista, campo, valor) / total : ''; };
}

function media(lista, campo) {
  var nums = lista.map(function (x) { return x[campo]; }).filter(function (v) { return v !== ''; });
  return nums.length ? nums.reduce(function (a, b) { return a + Number(b); }, 0) / nums.length : '';
}
