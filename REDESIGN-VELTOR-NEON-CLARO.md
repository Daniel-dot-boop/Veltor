# VELTOR — interface clara

Esta atualização altera somente a camada visual do aplicativo para uma interface clara inspirada na experiência de bancos digitais:

- fundo branco/azul muito claro;
- azul vibrante como cor principal;
- cartões brancos arredondados e sombras suaves;
- navegação lateral no desktop e navegação inferior no Android;
- formulários, listas, gráficos e botões adaptados à nova paleta.

A atualização mantém o `App.tsx`, `lib.ts`, `intelligence.ts`, os módulos de vendas e empréstimos, autenticação e integração Supabase sem alterações. Não contém credenciais nem substitui configurações do ambiente.

## Aplicação

Substitua os arquivos do projeto no GitHub pelos arquivos deste pacote, mantendo as variáveis de ambiente já cadastradas no Netlify/Supabase. Esta atualização não altera tabelas nem exige novo SQL.

## Verificação

A compilação precisa ser confirmada no ambiente de build do projeto. A tentativa local de instalar dependências não terminou dentro do limite disponível, então este pacote não deve ser tratado como build validado.
