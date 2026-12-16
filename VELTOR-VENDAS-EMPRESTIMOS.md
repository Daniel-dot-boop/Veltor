# VELTOR — Vendas & Empréstimos

## Escopo da versão
O produto tem somente dois sistemas operacionais, além do painel-resumo: **Vendas** e **Empréstimos**. A navegação principal não oferece estoque, investimentos, metas, contas bancárias ou outros módulos. Estruturas antigas permanecem no estado interno para compatibilidade e preservação dos dados anteriores, mas não são destinos acessíveis na interface.

### Vendas
- Cadastro compartilhado de cliente com nome e celular.
- Seleção de clientes já cadastrados ao registrar uma nova venda.
- Descrição do produto/serviço e valor total.
- Formas de pagamento: dinheiro, PIX, débito, crédito, fiado e parcelado.
- Parcelamento configurável de 2 a 48 parcelas, com vencimento mensal. Datas no fim do mês são ajustadas para o último dia válido do mês.
- Pagamentos à vista (dinheiro, PIX, débito e crédito) são marcados como recebidos; fiado e parcelado ficam pendentes.
- Recebimentos parciais por parcela, com histórico de data e valor.
- Exclusão de venda com confirmação.

### Empréstimos
- Cadastro de pessoa com nome e celular/contato compartilhado com Vendas.
- Registro de valor emprestado, data, prazo, vencimento, juros simples configuráveis e observações.
- Recebimentos parciais e histórico de pagamentos.
- Exibição de saldo em aberto, situação de atraso e quitação.
- A tela de Empréstimos considera somente valores emprestados pelo usuário (a receber); registros antigos de valores tomados emprestados permanecem preservados, mas não são exibidos como recebíveis.

### Painel
- Exibe separadamente vendas pendentes e empréstimos a receber.
- Exibe o total geral a receber, sem misturar os registros.
- Exibe quantidade de clientes cadastrados e atalhos para as duas funções.

## Persistência e compatibilidade
Os campos `customers` e `sales` são gravados no mesmo estado JSON já usado pelo aplicativo e pela tabela `finance_data`. Não é necessária nova tabela SQL para esta implementação. Os demais campos antigos permanecem no estado salvo, sem aparecer como funções do novo produto.

## Validação
A sintaxe TypeScript/JSX dos arquivos principais foi verificada. A compilação de produção ainda precisa ser executada em ambiente com as dependências npm instaladas. Nesta sessão, a instalação das dependências não concluiu por indisponibilidade/tempo limite do registro npm; por isso, não é correto afirmar que o build foi validado. O ZIP não contém APK nem projeto Android nativo; a geração do APK requer ambiente Android/Gradle.
