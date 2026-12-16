# Atualizações VELTOR

## Interface
- Tema escuro atualizado com superfícies grafite e acentos verdes.
- Verde identifica receitas e resultados positivos; vermelho identifica despesas e dívidas.
- Navegação lateral no desktop e navegação horizontal no celular.
- Ajustes para larguras pequenas, rolagem horizontal controlada e áreas de toque.

## Painel e relatórios
- Fluxo financeiro mensal mantém entradas e saídas com cores semânticas.
- Relatório compara ganhos e gastos nos últimos seis meses.
- Gráfico de investimentos separa aportes, rendimentos e resgates registrados.
- Gráfico de dívidas compara saldo original, valor em aberto e redução registrada.
- O relatório deixa claro que os movimentos de investimento não representam cotação/valorização de mercado.

## Correções e publicação
- Corrigido o import do CSS em `main.tsx` (`style.css`).
- Criado `netlify.toml` com build `npm run build` e publicação de `dist`.
- Criado `public/_redirects` para fallback SPA.
- Organizada a migração financeira em `supabase/migrations/`.
- Mantidos os componentes, autenticação, sincronização, dados locais, voz, backup, recorrências e demais telas existentes.

## Verificação
- O projeto foi revisado estaticamente.
- A instalação das dependências e o build de produção não puderam ser concluídos neste ambiente porque `npm install` excedeu o tempo limite sem conseguir baixar os pacotes. Execute `npm install` e `npm run build` no ambiente de desenvolvimento antes de publicar.


## Lançamentos por voz e texto — sem IA
- Removido o painel de Copiloto IA e a chamada à função remota.
- Mantido o reconhecimento de fala em português do Brasil, com mensagens mais claras para permissão, ausência de fala e indisponibilidade do serviço.
- O painel agora se chama Lançamento rápido e permite revisar, registrar ou limpar o texto.
- Melhorada a interpretação local de frases comuns, valores brasileiros e categorias prováveis.
- Nenhum lançamento é salvo sem confirmação do usuário.
- A precisão da transcrição depende do serviço de reconhecimento de voz do aparelho/navegador e deve ser validada em Android físico.


## Interface futurista — nova etapa
- Atualizada a identidade visual para azul-marinho profundo, ciano e azul elétrico, com superfícies em vidro, brilho discreto e cartões premium.
- Adicionado menu de três pontos no cabeçalho com acesso a todas as seções existentes; no celular, a navegação horizontal foi substituída pelo painel de funções.
- Reformulado visualmente o espaço de lançamento rápido por voz e texto, com botão de gravação, indicador de áudio e estado visual de escuta.
- VELTOR Empréstimos agora permite classificar registros como dinheiro emprestado por você ou dinheiro tomado por você; registros antigos são interpretados como dinheiro emprestado por você.
- As mudanças preservam o reconhecimento de voz existente e o salvamento dos dados. Não foi criado um chat de mensagens nem um serviço de voz novo.
- Verificação sintática de App.tsx e lib.ts concluída. O build completo não pôde ser validado porque as dependências não foram instaladas; `npm install` excedeu o tempo limite neste ambiente.
