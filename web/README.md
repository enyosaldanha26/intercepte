# INTERCEPTE v2.0 — Versão Web

Versão web completa e fiel às regras do jogo cooperativo **Intercepte (v2.0)**, integrando as artes originais do tabuleiro, baralho de letras, especialistas, mini cartas e carta de ajuda.

## Funcionalidades

- **Multiplayer Online em tempo real** (salas com código de 4 letras, link direto `?room=XXXX`, reconexão automática se a página recarregar).
- **Modo Local / Teste Rápido** (2 a 6 agentes no mesmo navegador, com barra de troca rápida e modo opcional **Passar Aparelho** com tela de privacidade).
- **Regras completas do Manual v2.0:**
  - Setup de 2 jogadores (**Modo 4 Palavras**: 5L+8L / 6L+7L) até 6 jogadores (6º slot de Varredura liberado em 5–6 jogadores).
  - Trilha de Sinal (`Fácil 8`, `Médio 6`, `Difícil 4`), Lâmpadas de Dica exatas por número de jogadores e abertura automática do Canal de Emergência no espaço `2`.
  - **Varredura** (incluindo descarte com slots cheios, Coringa `?VOGAL` com custo fixo +1 / +2 se falhar e **Regra Anti-Carta-Morta**).
  - **Sintonizar** (remoção automática de cubos e suporte a marcações `VOGAL`/`CONSOANTE`).
  - **Decodificar** (recuperação de sinal respeitando o teto da dificuldade e remoção de todos os cubos da cor).
  - Todos os **8 Especialistas**: *Estrategista, Técnico, Validador, Detectora, Decifradora de Padrões, Espiã, Linguista e Oficial de Segurança*.
  - Avaliação subjetiva de dicas temáticas antes da decisão do jogador ativo / Linguista.
  - Privacidade real no servidor: palavras secretas, temas não revelados e mãos dos colegas nunca são enviados ao cliente de outros jogadores.

## Como Rodar Localmente (Windows / Wi-Fi)

Abra o terminal dentro da pasta `web/`:

```powershell
cd web
npm.cmd install
npm.cmd start
```

O servidor exibirá no terminal:
- **Local:** `http://localhost:3000`
- **Wi-Fi:** `http://<seu-ip-local>:3000` (abra esse endereço no celular dos amigos conectados na mesma rede!)

> **Dica (PowerShell):** Caso o comando `npm` seja bloqueado pela ExecutionPolicy do Windows, use sempre `npm.cmd` (como acima).

## Testes Automatizados

```powershell
npm.cmd test
```

- `tests/engine.test.js` — valida as 336 cartas (1008 palavras), o sorteio sem repetição, setups de 2 a 6 jogadores, todas as ações, todos os 8 especialistas e sanitização de privacidade.
- `tests/socket.test.js` — valida criação de sala, entrada de jogadores, ações em tempo real via Socket.IO e privacidade entre clientes conectados.

## Avaliação das palavras

No fim da partida, cada jogador pode avaliar as palavras e dicas. As respostas vão para uma planilha Google: veja `planilha/COMO LIGAR.md`. Sem endereço em `public/js/config.js`, a avaliação não aparece.

## Como Hospedar Grátis (Render / Railway)

### Render (Blueprint pronto)
1. Suba o repositório para o GitHub.
2. No [Render](https://render.com), clique em **New → Blueprint** e aponte para este repositório.
3. O arquivo `render.yaml` (na raiz) já configura `rootDir: web`, `buildCommand: npm install`, `startCommand: npm start` e `/health`.

### Railway
1. Crie um novo projeto a partir do GitHub e defina **Root Directory** como `web`.
2. O Railway detecta `package.json` e executa `npm start` automaticamente usando `process.env.PORT`.

## Como Adicionar Novas Cartas de Palavras Secretas

Edite `web/server/data/words.json` seguindo o formato (palavras **sem acentos e sem Ç**, tamanhos de 5 a 10 letras):

```json
{
  "id": "6L-08",
  "length": 6,
  "theme": "CINEMA",
  "azul": "CAMERA",
  "amarela": "ROTEIRO",
  "rosa": "ELENCO"
}
```

*(Atenção: todas as três palavras `azul`, `amarela` e `rosa` devem ter exatamente o número de letras indicado em `length`! Em seguida rode `npm.cmd test` para validar.)*

## Atualizar Imagens Otimizadas

Se você alterar ou adicionar artes em `../Componentes/`, regenere `web/public/assets/` com:

```powershell
npm.cmd run prepare-assets
```
