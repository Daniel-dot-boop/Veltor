# VELTOR 2.0 — versão de trabalho

## Nesta cópia
- Contato VELTOR: Instagram `@veltor.app` e Gmail `veltorfinance@gmail.com`.
- Módulo inicial de empréstimos: cadastro, juros simples, prazo, recebimentos parciais e histórico.
- Modo Futuro inicial: projeções simplificadas e cenários de economia; inclui simulador de compra que desconta o valor informado da estimativa de 30 dias.
- Radar Financeiro educativo inicial.
- Desafio de 30 dias com marcação manual.
- Área Família local para visualizar metas.

## Diretriz atual
- Assistente de IA removido por decisão do projeto. Não usar OpenAI, função copilot ou segredo OPENAI_API_KEY.
- Mantidos os lançamentos por voz e texto; reconhecimento de fala depende do serviço disponível no Android/navegador.

## Ainda não concluído
- Aprimoramentos futuros no reconhecimento de voz podem depender de testes em aparelho Android real.
- Modo Futuro avançado com compromissos recorrentes, parcelas e simulações completas.
- Família com compartilhamento real entre contas, convites e permissões.
- Plano Premium, cobrança e assinaturas.
- Alertas automáticos/push.
- Testes completos em Android/tablet e validação para publicação.

## Build
`npm run build` foi tentado nesta cópia e falhou porque faltam dependências/tipos de Vite (`vite/client`, `vite`, `@vitejs/plugin-react`). Portanto, esta cópia ainda não está validada e não deve ser publicada.

## Empréstimos — melhoria consolidada desta entrega
- Edição de nome, contato, taxa, prazo e observações; vencimento recalculado a partir da data original do empréstimo.
- Registro de recebimentos com validação de valor positivo e limite pelo saldo em aberto; impede novos recebimentos quando quitado.
- Resumo inclui total recebido; cartões exibem principal, juros estimados, total previsto, observações e status de atraso/quitado.
- Exclusão pede confirmação.
- Taxa informada é percentual total simples do empréstimo, não taxa mensal; a tela sinaliza que o cálculo é ilustrativo.
- Limitações mantidas: alertas automáticos/notificações não foram implementados; não houve build validado por falta das dependências no ambiente.

## Etapa seguinte — Modo Futuro (incremento)
- Projeções de 30/60/90 dias incluem compromissos pendentes com vencimento no intervalo, além da repetição do resultado líquido mensal.
- Aviso quando qualquer horizonte projetado fica negativo.
- Simulador de compra agora permite visualizar valor de parcela (1, 2, 3, 6, 10, 12, 18 ou 24 vezes sem juros) e o saldo estimado após a primeira parcela.
- Limitações: parcelas são apenas simulação, não são cadastradas como compromissos; recorrências futuras devem ser cadastradas manualmente; build não validado nesta entrega.


## Incremento Radar Financeiro
- Pontuação agora mostra explicação dos fatores: proporção de despesas sobre receitas e existência de dívidas registradas.
- Exibe a regra aplicada e esclarece que considera todos os lançamentos disponíveis, não apenas o mês atual.
- Continua sendo indicador educativo, não avaliação de crédito.


## Incremento: Desafio 30 dias
- Adicionadas 30 atividades financeiras diárias sugeridas.
- Tela destaca a atividade do dia, progresso percentual e dias concluídos no ciclo móvel de 30 dias.
- Reiniciar agora pede confirmação e limpa somente as marcações do ciclo exibido.
- Build tentado; falhou por dependências ausentes de Vite (`vite/client`, `vite`, `@vitejs/plugin-react`).


## Incremento: alertas no painel
- O painel inicial mostra empréstimos com saldo pendente vencidos ou com vencimento nos próximos 7 dias.
- Também mostra agendamentos pendentes com vencimento até os próximos 7 dias.
- São avisos dentro do aplicativo; não são notificações push e dependem de abrir o app.


## Incremento Radar Financeiro
- Pontuação agora usa receitas e despesas do mês atual, não o histórico acumulado inteiro.
- Penalidade de dívida considera o saldo em aberto em relação à receita mensal quando há receita registrada.
- Explicações exibem os fatores considerados e mantêm o aviso educativo.
- Não substitui análise de crédito; build ainda precisa ser validado.


## Incremento Desafio 30 dias
- Exibe sequência de dias concluídos consecutivamente até hoje.
- Exibe quantas atividades foram concluídas nos últimos 7 dias e quantas restam no ciclo de 30 dias.
- Não altera nem apaga as marcações existentes.
- Build ainda não validado.


## Etapa Premium — proposta
- Criado `PREMIUM-PROPOSTA.md` com divisão sugerida entre gratuito e Premium.
- Nenhuma cobrança, assinatura ou bloqueio de recurso foi implementado; aguarda aprovação do escopo.


## Etapa Premium — base de acesso (sem cobrança)
- Adicionado `premium-access.ts` com preço proposto centralizado, lista de recursos Premium e verificação fail-closed.
- Tela Premium agora indica “em preparação” e lê o preço da configuração.
- Assinaturas permanecem desativadas; não há cobrança nem bloqueio de funcionalidades. A verificação ainda não está conectada a um provedor de pagamento ou entitlement autenticado.
- Não é uma implementação de cobrança nem autorização de produção.


## Interface futurista e empréstimos nos dois sentidos
- Menu de três pontos reúne todas as seções existentes; no celular, o painel substitui a barra horizontal de navegação.
- Atualização visual em azul-marinho, ciano e azul elétrico, com cartões e superfícies premium.
- Lançamento rápido por voz e texto recebeu nova apresentação visual; o reconhecimento original foi mantido.
- Novo campo diferencia empréstimo concedido de empréstimo recebido; registros antigos continuam classificados como concedidos.
- Não há chat independente de mensagens nesta versão.
- Sintaxe de App.tsx e lib.ts verificada. Build de produção ainda não validado por falta de dependências após tentativa de instalação expirada.
