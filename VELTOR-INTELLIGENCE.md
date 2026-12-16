# VELTOR Intelligence — implementação

## O que foi acrescentado

- **Inteligência financeira:** leitura de receitas e despesas por categoria, comparação do mês atual com o mesmo intervalo de dias do mês anterior, identificação da maior categoria e simulação explícita de economia de 10% nessa categoria.
- **Previsão financeira:** projeção diária de até 90 dias a partir do saldo líquido registrado, agendamentos pendentes (incluindo recorrências semanais/mensais), dívidas com vencimento e empréstimos com data de vencimento. Empréstimos concedidos entram como recebimento; empréstimos tomados entram como pagamento.
- **Saúde Financeira VELTOR:** indicador educativo de 0 a 100 com critérios e pesos exibidos. Critérios sem dados suficientes são excluídos do cálculo e listados como ausentes. O histórico diário de pontuação é salvo no payload já existente.
- **Alertas inteligentes:** vencimentos em até três dias/atrasados, risco de saldo projetado negativo, aumento relevante de categoria/despesas, parcelas de empréstimos tomados próximas e metas vencidas sem atingir o objetivo. IDs determinísticos evitam repetir o mesmo alerta.

## Critérios da Saúde Financeira

| Critério | Peso | Base usada |
|---|---:|---|
| Equilíbrio entre receitas e despesas | 25% | Receitas e despesas do mês atual |
| Capacidade de economizar | 20% | Resultado líquido do mês em relação às receitas |
| Regularidade dos pagamentos | 20% | Compromissos concluídos versus pendentes já vencidos |
| Comprometimento da renda com dívidas | 15% | Dívidas/parcelas identificadas com vencimento nos próximos 30 dias em relação às receitas do mês |
| Evolução do saldo | 10% | Resultado líquido dos últimos três meses, quando todos têm registros |
| Organização financeira | 10% | Quantidade de movimentações, compromissos e metas cadastrados |

Os pesos dos critérios disponíveis são normalizados para totalizar 100. Se menos de 40 pontos de peso tiverem dados suficientes, o aplicativo exibe “Dados insuficientes”, sem inventar uma pontuação.

## Supabase e privacidade

Nenhuma tabela ou política RLS foi alterada. Os novos cálculos são executados no aplicativo usando o `payload` da tabela `finance_data` que já é isolada por `user_id`. O histórico de saúde é gravado dentro do mesmo payload. Nenhuma chave privada foi adicionada ao frontend.

## Limites conhecidos

- O salário futuro só entra na previsão se estiver cadastrado como recebimento/agendamento recorrente. Uma receita passada isolada não é presumida como salário futuro.
- Parcelas só são previstas quando estão cadastradas nos compromissos, dívidas ou empréstimos existentes. Não há criação automática de parcelas que não estejam registradas.
- O alerta de meta sem evolução é disparado quando a data-alvo passou e o valor atual ainda está abaixo do objetivo; não há série histórica diária de depósitos por meta no modelo atual.
- Notificações automáticas são geradas quando o aplicativo está aberto; a entrega em segundo plano depende do suporte/permissões do Android ou navegador.

## Validação realizada nesta sessão

- Transpilação/sintaxe TypeScript de `App.tsx`, `lib.ts` e `intelligence.ts`: sem erros de sintaxe.
- Teste unitário isolado com dados controlados: geração de oportunidade de economia, inclusão de pagamento programado na projeção, cálculo de pontuação e geração de alerta de vencimento passaram.
- Build completo (`tsc -b && vite build`): **não executado com sucesso**. O ambiente não tem `node_modules`; `npm install` excedeu o tempo disponível e a tentativa offline falhou por ausência de pacotes no cache. Portanto, a compilação final e o teste integrado com Supabase/Android ainda precisam ser executados no Netlify ou em ambiente com dependências instaladas.
