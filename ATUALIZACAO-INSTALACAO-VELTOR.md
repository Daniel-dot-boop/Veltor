# Atualização visual e instalação — VELTOR

- Mantida a interface futurista azul-marinho, azul elétrico e ciano.
- Verde preservado para receitas/resultados positivos e vermelho para despesas/alertas negativos.
- Adicionado botão **Instalar** ao cabeçalho, com suporte ao evento de instalação do Chrome e instruções alternativas.
- Corrigida a publicação dos recursos PWA: manifesto, service worker, ícones e redirects agora estão em `public/`, que o Vite copia para `dist/`.
- Atualizado o cache do service worker para `veltor-shell-v2`.
- Corrigida a dimensão real do ícone de 512 px.
- O build não pôde ser validado neste ambiente porque as dependências do projeto não estão instaladas (`vite` e `vite/client` ausentes). É necessário que o deploy Netlify execute a instalação e o build.
