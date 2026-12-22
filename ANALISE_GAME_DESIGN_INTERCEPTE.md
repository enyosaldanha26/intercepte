# Análise de Game Design — INTERCEPTE (v2.0)

**Data:** 22/12/2026
**Base:** Manual v2.0, 8 Especialistas, Carta de Ajuda, tabuleiro, 34 Cartas de Palavras, baralho de letras, fotos do protótipo e o histórico da análise feita no Antigravity (21/12).
**Não verificado:** nenhuma partida observada; a versão web não foi executada.

**Veredito:** protótipo promissor, **3,6 / 5**. As regras estão fechadas o bastante para testar em mesa. O que falta está mais no **conteúdo (cartas de palavras)** e nos componentes do que nas regras.

---

## 0. Atualização após suas respostas (22/12)

As seções abaixo registram a análise original. O que mudou:

- **Baralho decorado (3.1):** descartado. Olhar as respostas não faz sentido num jogo de dedução.
- **136 cartas e X/Z (3.2, 3.3):** serão resolvidos ao gerar e balancear as palavras.
- **Suportes:** existem os de 9 e 10 posições; só faltou a foto na pasta.
- **Feito:** regra de passar a vez (só sem jogada possível), ALASCA trocada por CANADA, sinais da trilha padronizados em "perde" e "recupera" no manual e na Carta de Ajuda, PDF regerado.
- **Originais guardados em:** `_versoes_anteriores_2026-12-22`.

## 1. Onde o trabalho parou

**Já decidido e aplicado na v2** (não reabri nenhum ponto):

- Varredura conta só letras não reveladas; o próprio cubo evita a falha (escolha sua, para aliviar a dificuldade).
- 5 slots (2–4 jogadores) e 6 slots (5–6).
- Sintonizar acertado retira 1 cubo.
- Lâmpada extra no espaço 3 para 5–6 jogadores.
- Comunicação em 3 camadas, com megafone no espaço 2.
- Coringa de Vogal custa 1, mais 1 se falhar.
- 2 jogadores com 4 palavras (5+8 e 6+7).
- Teto da trilha no espaço inicial da dificuldade.
- Analista de Sinais trocada pela Decifradora de Padrões; nova Detectora.

**Ficou em aberto:**

- As 10 ideias de Especialistas novos, sem decisão.
- A versão web (`Documents\Antigravity\intercepte\web`): o teste visual no navegador nunca rodou.
- As 34 cartas transcritas para a web: conferi contra as imagens e **batem**.

---

## 2. O que há de forte

1. **Três ações claras** e vitória em uma frase.
2. **Tema e mecânica combinam:** Varredura, Sintonizar, Decodificar e Trilha de Sinal contam a mesma história.
3. **Anti "jogador alfa":** palavra oculta mais silêncio sobre deduções até o espaço 2.
4. **Arco dramático:** o megafone abrindo perto do fim é o melhor momento do projeto.
5. **Cartas de palavra legíveis**, com posições numeradas e sem acentos.
6. **Quem é decifrado continua jogando.**

---

## 3. Achados novos

Os números abaixo vêm das 102 palavras atuais (cálculo exato ou 100 mil sorteios).

### 3.1 Quem conhece o baralho decifra cedo demais

O tamanho da palavra e a faixa de cor são abertos, e há poucas cartas por tamanho.

| Letras | Cartas | Candidatas com 1 letra revelada (média) | Já é palavra única |
| :-: | :-: | :-: | :-: |
| 5 | 7 | 1,8 | 50% |
| 6 | 7 | 1,6 | 56% |
| 7 | 7 | 1,7 | 63% |
| 8 | 7 | 1,7 | 53% |
| 9 | 3 | 1,3 | 80% |
| 10 | 3 | 1,3 | 72% |

Além disso, **tema + tamanho identifica uma única carta nos 34 casos**. Uma lâmpada ou o Linguista entrega a palavra a quem memorizou o baralho.

Isso vale para veteranos, não para a primeira partida. Ao criar as cartas que faltam:

- repita cada tema em **pelo menos 2 cartas do mesmo tamanho**;
- prefira palavras que compartilhem letras nas mesmas posições.

### 3.2 O manual promete 136 cartas; existem 34

São 408 palavras e 68 temas no manual contra 102 palavras e 27 temas nos arquivos (25%). É a maior pendência do jogo.

### 3.3 X e Z são cartas mortas

Nenhuma das 102 palavras tem X ou Z. Jogar essas 2 cartas é falha certa. Inclua palavras como XADREZ, AZEITE, ABACAXI, BUZINA.

### 3.4 Cada letra existe uma vez só

O baralho tem 23 letras únicas e 3 coringas. Uma carta descartada por slot cheio **nunca volta**: não dá mais para varrer nem sintonizar aquela letra (vogais podem voltar pelo coringa). É uma tensão boa, mas o manual deve dizer isso com todas as letras.

### 3.5 Risco por número de jogadores

| Jogadores | 1ª Varredura com letra ao acaso falha | Mão tem ao menos 1 letra sem risco (da própria palavra) | Cartas na pilha |
| :-: | :-: | :-: | :-: |
| 2 | 48% | **87%** | 16 |
| 3 | 53% | 50% | 17 |
| 4 | 46% | 50% | 14 |
| 5 | 40% | 37% | 16 |
| 6 | 36% | 37% | 14 |

Com 2 jogadores quase sempre há jogada sem risco, então esse modo deve ser bem mais fácil. Anote no playtest.

### 3.6 Sintonizar às cegas é arriscado

Chance de acerto escolhendo uma posição vazia ao acaso, só com a letra inicial revelada: 26% (5 letras), 23% (6), 19% (7), 17% (8), 17% (9), 13% (10). Com dedução melhora, mas no começo da partida Decodificar pode valer mais para um veterano (ver 3.1).

---

## 4. Problemas em regras e componentes

| # | Problema | Correção sugerida |
| :-: | :--- | :--- |
| 1 | **Suporte fotografado vai de 1 a 8.** O manual pede 1 a 10, e há 18 palavras de 9–10 letras | Confirmar o modelo final do suporte |
| 2 | **Turno sem jogada possível:** sem cartas na mão e só a própria palavra restando. Não existe "passar" | "Quem não puder agir passa a vez" |
| 3 | **Carta de Ajuda diz "+1 (bônus)"** no Decodificar; o manual diz "−1 espaço". Na trilha que conta 8→1 os sinais confundem | Usar "recupera 1" e "perde 1 / perde 2" nos dois |
| 4 | Carta de Ajuda tem campos "✔ ------" vazios e não cita o Coringa | Preencher ("sem custo") e citar o Coringa |
| 5 | **ALASCA** está em "Nome de País", mas é um estado dos EUA | Trocar por CANADA (6 letras) |
| 6 | Cartas Técnico, Validador e Oficial omitem a condição de sucesso ou o teto | Uma linha em cada carta |
| 7 | Especialista é usado "em qualquer momento da rodada": vale no turno alheio? Salva depois de chegar em "Sinal Perdido"? | Definir os dois casos |
| 8 | Mini cartas: o manual diz 210, sem distribuição por letra | Ver a tabela abaixo |
| 9 | Todas as cartas de palavra têm o código INT-OPS-04 | Numerar (ajuda a separar as já usadas) |
| 10 | Microtextos ilegíveis no tabuleiro (canto direito e ao lado da digital) | Limpar na arte final |
| 11 | Cubos diferenciados só por cor; faixas azul/amarela/rosa sem símbolo | Adicionar forma ou letra |
| 12 | Letras dos cantos do baralho em verde escuro sobre preto | Clarear |

**Mini cartas, pior caso com 6 jogadores e as palavras atuais:** A 18, E 12, I 10, R 10, T 9, N 8, O 8, U 8, C 7, M 7, S 7, B 6, D 6, F 6, G 6, H 6, L 6, P 6, V 5, Q 4, J 3 (total 158). Recalcular quando o baralho crescer.

---

## 5. Notas por pilar

Julgamento a partir dos materiais, sem playtest observado.

| Pilar | Nota | Motivo |
| :--- | :-: | :--- |
| Intenção e gancho | 4 | Premissa clara e vendável |
| Ciclo de jogo e escolhas | 4 | Três ações distintas |
| Economia e ritmo | 3 | Varredura segura pesa muito em 2 jogadores |
| Interação | 4 | Comunicação em camadas |
| Sorte e habilidade | 3 | Compra de letras única; memória do baralho |
| Psicologia de mesa | 4 | Lâmpadas e recuperação evitam desânimo |
| Tema | 5 | Muito coeso |
| Complexidade e manuseio | 3 | Muitas mini cartas para procurar |
| Manual e acessibilidade | 3 | v2 boa; ajuda e cores pendentes |
| Produção e mercado | 3 | Faltam 102 das 136 cartas de palavras |
| **Média** | **3,6** | |

---

## 6. Próximos passos, em ordem

1. **Antes do próximo teste:** itens 1, 2, 3 e 5 da tabela e palavras com X e Z.
2. **Playtest** com 2 e com 4 jogadores, no Médio. Anotar:
   - quantas vezes cada ação foi escolhida;
   - quantas Varreduras falharam;
   - posição final do sinal e duração;
   - se alguém ficou sem jogada;
   - se o grupo sentiu falta de slots.
3. **Criar as 102 cartas que faltam**, seguindo o 3.1.
4. **Especialistas novos:** testar os 8 atuais primeiro. Se quiser um nono, o candidato que sugiro é a Observadora, por valorizar Sintonizar.
5. **Playtest cego** com o manual e a ajuda corrigidos.
