# INTERCEPTE

Jogo de tabuleiro cooperativo de dedução de palavras, para 2 a 6 jogadores. Game design: Ênyo Saldanha.

Protótipo em desenvolvimento.

| Pasta | Conteúdo |
| --- | --- |
| `Manual/` | Manual de regras v2.0 (Markdown, PDF e fonte HTML do PDF) |
| `Componentes/` | Artes das cartas, tabuleiro e demais peças |
| `web/` | Versão web jogável (instruções em `web/README.md`) |
| `ANALISE_GAME_DESIGN_INTERCEPTE.md` | Análise de game design |

## Jogar agora

https://enyosaldanha26.github.io/intercepte/

Uma pessoa cria a sala e envia o código ou o link aos amigos. Quem criou precisa manter a página aberta.

Essa versão fica em `docs/`, gerada a partir de `web/`. Depois de mudar o jogo, rode `npm.cmd run build:pages` dentro de `web/` e envie ao GitHub.

## Jogar no computador

```powershell
cd web
npm.cmd install
npm.cmd start
```

Depois abra `http://localhost:3000`.

## Publicar no Render

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/enyosaldanha26/intercepte)
