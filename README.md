# Moss

App local para organizar seus estudos de forma estilizada.
Cada projeto é uma pasta de notas em Markdown. O tema e os snippets ficam na pasta de
configuração do próprio projeto, então uma mudança de CSS aparece no app.

## Como abrir

- Clique duas vezes em `Moss.bat`, ou
- No terminal: `npm start` dentro desta pasta.

## Tela inicial

Na primeira vez o app mostra a tela **Bem-vindo ao Moss**.

- **Novo projeto**: escolha ou crie uma pasta. O app cria `To-do`, `Imagens`, a pasta de
  configuração e a nota `Bem-vindo.md`.
- **Carregar projeto**: escolha uma pasta que já tem notas.
- **Projetos recentes**: clique no nome para abrir de novo.

O último projeto aberto fica em `config.json` e abre sozinho na próxima vez.
Para voltar à tela inicial, clique no ícone de casa no pé da barra da esquerda, no nome
do projeto, ou use a engrenagem.

## Barra de cima

- **Esquerda**: abas Explorador, Procurar e Marcadores; botão `+` de nova nota; seta da
  lista de abas; busca.
- **Centro**: botão Gemini, abas das notas abertas, `+` de nova aba e o botão da barra direita.
- **Direita**: abas da nota diária, links inversos, links de saída, etiquetas, propriedades
  e sumário; depois minimizar, maximizar e fechar a janela.

## O que funciona

- **Explorador**: pastas com as cores dos snippets, nomes raiz em negrito, abrir nota em aba.
  Ícones do topo: nova nota, nova pasta, ordenar, revelar a nota atual, recolher tudo e buscar.
- **Procurar**: procura no texto de todas as notas e mostra um trecho do resultado.
- **Marcadores**: lista das notas marcadas. O ícone de marcador fica no topo da nota.
- **Nota**: leitura em Markdown, `[[links]]`, `![[imagens]]`, imagens e links externos.
  Voltar e avançar funcionam. O ícone de livro alterna leitura e texto (`Ctrl+E`).
  A gravação é automática no mesmo arquivo `.md`.
- **Painéis da direita**: nota diária com papel amarelo, assinatura e botão `＋ Nova tarefa`
  (`Ctrl+N`); links inversos, links de saída, etiquetas, propriedades e sumário da nota aberta.
- **Calendário**: em português, dia atual com brilho, ponto nos dias com nota. Clicar abre ou
  cria a nota diária.
- **Esfera**: notas como pontos com grade de globo. Cores por tag:
  `#sistema`/`#script` azul, `#asset`/`#blender` roxo, `#gdd`/`#mecanica` amarelo,
  notas diárias e aulas cinza. Os filtros ligam e desligam cada tipo. Arraste para girar,
  roda para dar zoom, clique para abrir a nota.
- **Barra de status**: links inversos, palavras e caracteres da nota aberta.

## Build

Rode `Build.bat`: ele instala as dependencias e gera o app em `dist\win-unpacked\Moss.exe`.
Os projetos ficam salvos em `%APPDATA%\Moss\config.json`, fora da pasta do app.
