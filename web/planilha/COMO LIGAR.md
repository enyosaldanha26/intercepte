# Ligar a planilha de avaliações

Faz uma vez só, no computador, com a sua conta Google.

1. Abra <https://sheets.new> e dê o nome **Intercepte - Avaliações**.
2. No menu da planilha: **Extensões > Apps Script**.
3. Apague o que estiver lá e cole o conteúdo inteiro do arquivo `avaliacoes.gs`. Salve (Ctrl+S).
4. No alto, à direita: **Implantar > Nova implantação**. Na engrenagem, escolha **App da Web**.
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
5. Clique em **Implantar** e depois em **Autorizar acesso**, com a sua conta. O Google avisa que não verificou o app, porque o script é seu e não passou pela loja: clique em **Avançado** e em **Acessar**. A permissão vale só para esta planilha.
6. Copie o **URL do app da Web** (termina em `/exec`). Ele vai em `web/public/js/config.js`.

"Qualquer pessoa" permite apenas **enviar** avaliações. Ninguém vê a planilha por esse endereço.

## Usar depois

- As abas aparecem sozinhas quando chega a primeira avaliação. O resumo se atualiza ao abrir a planilha, ou em **Intercepte > Atualizar resumo**.
- **Para revisar:** só os casos que passaram dos limites, com a coluna *Sua decisão*.
- **Resumo por dica** e **Resumo por palavra:** todos os números.
- **Avaliações** e **Resultados:** os dados originais. Para apagar uma avaliação falsa, exclua a linha aqui.
- Para Excel: **Arquivo > Fazer download > Microsoft Excel**.
- Os limites (5 avaliações, 40%) ficam nas primeiras linhas do script.
- Se mudar o script: **Implantar > Gerenciar implantações > Editar > Nova versão**. Assim o endereço continua o mesmo.
