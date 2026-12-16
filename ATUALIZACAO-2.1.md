# VELTOR 2.1 — atualização aplicada nesta cópia

## Interface e navegação
- Mantida a identidade azul-marinho, ciano e azul elétrico já existente.
- Mantido o menu ⋮ com acesso às seções existentes.
- Mantida a interface modernizada de lançamento por texto e voz, com animação de onda durante a gravação.

## VELTOR Empréstimos
- Novos empréstimos podem configurar adicional por atraso: desativado, percentual diário ou valor fixo diário.
- Percentual diário aceita de 1% a 100%; valor fixo aceita reais por dia.
- O cálculo demonstrativo é linear, não composto: percentual aplicado ao principal ainda em aberto multiplicado pelos dias de atraso; valor fixo multiplicado pelos dias de atraso.
- Saldo, adicional estimado e dias de atraso aparecem no módulo e nos lembretes.
- A configuração diária pode ser alterada ao editar um empréstimo.
- Registros antigos recebem modo `none` e permanecem preservados.
- O sistema alerta que taxas altas podem ser abusivas/ilegais; a simulação não determina validade jurídica nem substitui contrato ou orientação profissional.

## Calendário Inteligente
- A seção de contas programadas agora tem calendário mensal navegável.
- Exibe contas, recebimentos e vencimentos de empréstimos.
- Mantém a lista de próximos compromissos e ações de confirmar pagamento/recebimento.

## Painel, notificações e relatórios
- Mantidos os avisos de vencimentos e empréstimos no painel inicial.
- Agendadas notificações locais no Android para a véspera e para a data do compromisso, quando futuras.
- Relatórios receberam resumo do mês atual e distribuição de despesas por categoria.

## Compatibilidade e validação
- Não foi alterado o esquema SQL do Supabase: os novos campos de empréstimo são opcionais e ficam no payload JSON existente.
- Dados antigos e pagamentos históricos são mantidos.
- A transpilação TypeScript/JSX de `App.tsx` e `lib.ts` passou sem erros de sintaxe.
- `npm install` excedeu o tempo limite neste ambiente; por isso não foi possível executar `npm run build` nem validar o pacote Android/Netlify integralmente.
