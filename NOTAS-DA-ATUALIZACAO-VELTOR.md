# VELTOR - atualização de interface e valores

## O que foi alterado
- Nova direção visual azul-marinho e azul, com superfícies mais sóbrias, bordas discretas e menos gradientes/sombras.
- Campos de valores financeiros passaram a aceitar texto com teclado decimal, para tratar corretamente a formatação brasileira.
- Criado `parseBrazilianMoney`, que interpreta `1200`, `1.200`, `1.200,00` e `1200,50` sem truncar milhares.
- Corrigido o interpretador local de lançamentos para capturar o número completo em vez de truncar `1200` para `120`.
- Adicionado suporte básico a valores falados por extenso, como “mil e duzentos reais” e “quarenta e cinco”.
- Os dados, módulos e integrações existentes foram mantidos; a entrada principal continua sendo `main.tsx` -> `App.tsx`.

## Atenção antes de publicar
A instalação das dependências excedeu o tempo limite neste ambiente. Portanto, a compilação de produção não pôde ser validada aqui. Depois de extrair o ZIP, execute `npm install` e `npm run build` antes de publicar no Netlify.
