# Documentação Técnica — Meu Enxoval

**Versão de referência:** 1.0.0
**Status:** Primeira versão estável
**Frontend:** React + TypeScript + Vite
**Backend e banco de dados:** Supabase
**Hospedagem:** Vercel
**Repositório:** https://github.com/Kami-n/Meu-Enxoval

---

## 1. Objetivo do projeto

O Meu Enxoval é uma aplicação web desenvolvida para organizar uma lista de enxoval de bebê.

O sistema permite que o administrador cadastre produtos, acompanhe quantidades desejadas e adquiridas e disponibilize uma lista pública para que familiares e amigos possam reservar presentes.

A aplicação foi desenvolvida com foco em:
- Organização do enxoval.
- Facilidade de utilização.
- Acesso público simplificado.
- Controle de reservas.
- Proteção dos dados.
- Responsividade em computadores e dispositivos móveis.

## 2. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Construção da interface |
| TypeScript | Tipagem e segurança do código |
| Vite | Ambiente de desenvolvimento e build |
| Tailwind CSS | Estilização |
| Lucide React | Ícones |
| Supabase | Backend, autenticação e banco de dados |
| PostgreSQL | Banco de dados relacional |
| Git | Controle de versão |
| GitHub | Repositório remoto |
| Vercel | Hospedagem e publicação |

## 3. Arquitetura da aplicação

A aplicação possui duas áreas principais:

### 3.1. Painel administrativo

Área protegida por autenticação, destinada ao administrador.

Funcionalidades:
- Login administrativo.
- Cadastro de produtos.
- Edição de produtos.
- Desativação de produtos.
- Organização por categorias.
- Controle de quantidades simples ou por tamanho.
- Acompanhamento de quantidades desejadas, adquiridas e pendentes.
- Consulta de reservas.
- Confirmação de recebimento.
- Cancelamento de reservas.
- Compartilhamento da lista pública.

### 3.2. Lista pública

Área acessível sem necessidade de cadastro ou login.

Funcionalidades:
- Visualização dos produtos ativos.
- Consulta das quantidades disponíveis.
- Reserva de presentes.
- Identificação do presenteador.
- Inclusão de mensagem opcional.
- Atualização da disponibilidade após reservas.

A lista pública não disponibiliza informações privadas de outras reservas.

## 4. Estrutura do projeto

Principais diretórios:

- `src/components/`: componentes reutilizáveis da interface.
- `src/components/auth/`: componentes de autenticação.
- `src/pages/`: páginas principais.
- `src/lib/`: integração com serviços externos, incluindo Supabase.
- `src/types/`: definições de tipos TypeScript.

Arquivos de configuração importantes:

- `package.json`: dependências e scripts.
- `vite.config.ts`: configuração do Vite.
- `tsconfig.json`: configuração do TypeScript.
- `vercel.json`: configuração de rotas da hospedagem.
- `.gitignore`: arquivos ignorados pelo Git.
- `.env.local`: variáveis de ambiente locais, não versionadas.

## 5. Banco de dados — Supabase

O PostgreSQL do Supabase é utilizado como fonte principal dos dados.

### 5.1. Tabela products

Armazena os produtos cadastrados pelo administrador.

Principais informações:
- Identificador do produto.
- Nome.
- Categoria.
- Modo de controle de quantidade.
- Quantidade desejada, quando aplicável.
- Quantidade adquirida.
- Estado ativo ou inativo.
- Identificador do proprietário.

### 5.2. Tabela product_sizes

Armazena os tamanhos e respectivas quantidades dos produtos que utilizam controle por tamanho.

Principais informações:
- Identificador do tamanho.
- Identificador do produto relacionado.
- Descrição do tamanho.
- Quantidade desejada.
- Quantidade adquirida.

### 5.3. Tabela reservations

Armazena as reservas de presentes.

Principais informações:
- Identificador da reserva.
- Produto relacionado.
- Tamanho relacionado, quando aplicável.
- Nome de quem está presenteando.
- Mensagem opcional.
- Quantidade reservada.
- Status da reserva.
- Data de recebimento, quando confirmada.

Os estados de reserva utilizados incluem:
- `reserved`: reserva ativa.
- `cancelled`: reserva cancelada.
- `received`: presente recebido.

### 5.4. Tabela profiles

Armazena informações associadas aos usuários autenticados.

O acesso aos registros é limitado ao próprio usuário autenticado por meio de políticas RLS.

## 6. Relacionamentos e integridade

Os relacionamentos entre as tabelas garantem a consistência dos dados.

- Um produto pode possuir vários tamanhos.
- Uma reserva pertence a um produto.
- Uma reserva pode estar associada a um tamanho específico.
- Os relacionamentos utilizam identificadores únicos.
- A exclusão de tamanhos com histórico de reservas é restringida para preservar a integridade dos registros.

A aplicação preserva os identificadores dos tamanhos durante edições, evitando romper relacionamentos com reservas existentes.

## 7. Funções RPC

As operações principais utilizam funções RPC do PostgreSQL.

| Função | Finalidade |
|---|---|
| `get_public_products` | Consultar os produtos disponíveis na lista pública |
| `reserve_gift` | Registrar uma reserva pública |
| `save_product` | Cadastrar ou atualizar produtos |
| `confirm_gift_received` | Confirmar o recebimento de um presente |
| `cancel_gift_reservation` | Cancelar uma reserva |
| `deactivate_product` | Desativar um produto |

### 7.1. Consulta pública

A função `get_public_products` disponibiliza os dados necessários para montar a lista pública, sem retornar informações privadas dos presenteadores.

### 7.2. Registro de reservas

A função `reserve_gift`:
- Valida a quantidade solicitada.
- Verifica se o produto está ativo.
- Verifica a disponibilidade.
- Considera as reservas ainda ativas.
- Impede reservas acima da quantidade disponível.
- Registra o nome do presenteador e a mensagem opcional.

### 7.3. Confirmação de recebimento

A função `confirm_gift_received` atualiza a quantidade adquirida e o status da reserva, respeitando os limites de quantidade do produto ou tamanho.

### 7.4. Cancelamento

A função `cancel_gift_reservation` altera o status da reserva para cancelado, liberando novamente a quantidade reservada.

### 7.5. Desativação de produtos

A função `deactivate_product` impede a desativação de produtos que possuam reservas ativas.

## 8. Segurança

A segurança do sistema utiliza recursos do Supabase e do PostgreSQL.

### 8.1. Autenticação

- A área administrativa exige autenticação.
- O cadastro público de novos usuários está desabilitado.
- A lista pública não exige login.

### 8.2. Row Level Security (RLS)

O RLS está habilitado nas quatro tabelas:
- `products`
- `product_sizes`
- `reservations`
- `profiles`

As políticas administrativas restringem o acesso aos registros pertencentes ao usuário autenticado.

### 8.3. Permissões

Foram verificadas as permissões das tabelas:
- Visitantes anônimos não possuem acesso direto às tabelas.
- Usuários autenticados possuem privilégios SQL sujeitos às políticas RLS.
- Operações públicas são realizadas por funções RPC específicas.

### 8.4. Funções RPC

As funções públicas de consulta e reserva utilizam `SECURITY DEFINER` e `search_path` vazio.

As funções administrativas utilizam o contexto de execução do usuário autenticado e verificações de autorização por meio das políticas de acesso.

### 8.5. Variáveis de ambiente

As credenciais utilizadas no frontend são configuradas por variáveis de ambiente:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Chaves secretas e `service_role` nunca devem ser incluídas no frontend ou no repositório Git.

## 9. Regras de negócio

- Produtos podem utilizar controle de quantidade simples ou por tamanho.
- Produtos inativos não aparecem na lista pública.
- Reservas ativas reduzem a disponibilidade.
- Reservas canceladas deixam de consumir disponibilidade.
- Reservas recebidas atualizam a quantidade adquirida.
- Não é permitido reservar quantidade superior à disponível.
- A edição preserva os identificadores dos tamanhos com histórico de reservas.
- Produtos com reservas ativas não podem ser desativados.

## 10. Testes e validações da versão 1.0.0

Foram realizados testes funcionais e verificações de configuração.

### 10.1. Funcionalidades administrativas

- Login.
- Cadastro de produtos.
- Edição de produtos.
- Desativação de produtos.
- Atualização do painel.
- Consulta de reservas.
- Cancelamento de reservas.
- Confirmação de recebimento.

### 10.2. Funcionalidades públicas

- Acesso sem autenticação.
- Consulta da lista.
- Reserva de presentes.
- Atualização da disponibilidade.
- Bloqueio de reservas acima da quantidade disponível.
- Atualização da lista após cancelamento administrativo.

### 10.3. Segurança

Foram verificadas:
- Políticas RLS.
- Permissões das tabelas.
- Permissões de execução das funções RPC.
- Configurações `SECURITY DEFINER`.
- Isolamento dos dados administrativos.
- Restrição de acesso às informações privadas das reservas.

### 10.4. Responsividade

A interface foi testada em computadores e dispositivos móveis.

### 10.5. Build

O comando abaixo foi executado com sucesso na preparação da versão estável:

```bash
npm run build
```

O processo executou a verificação TypeScript e a compilação de produção.

## 11. Publicação

Aplicação em produção:

https://meu-enxoval-zeta.vercel.app

Lista pública:

https://meu-enxoval-zeta.vercel.app/lista

Repositório:

https://github.com/Kami-n/Meu-Enxoval

A publicação é realizada pela Vercel, integrada ao repositório GitHub.

O arquivo `vercel.json` contém a regra de reescrita necessária para permitir o acesso direto às rotas da aplicação, incluindo `/lista`.

## 12. Controle de versão

### v1.0.0 — Primeira versão estável

Tag Git: `v1.0.0`

Commit da versão: `4d493c4`

Características:
- Aplicação publicada.
- Integração com Supabase.
- Painel administrativo.
- Lista pública.
- Sistema de reservas.
- Controle de quantidades e tamanhos.
- Responsividade.
- Testes funcionais e verificações de segurança realizados.

A documentação do README foi atualizada posteriormente, no commit `74b1dd7`, sem modificar a tag da versão estável.

## 13. Manutenção e desenvolvimento

Para iniciar o projeto localmente:

```bash
npm install
npm run dev
```

Para verificar o TypeScript:

```bash
npx tsc -b --noEmit
```

Para gerar a versão de produção:

```bash
npm run build
```

Antes de realizar alterações importantes:
1. Verificar o estado do Git.
2. Criar um commit de segurança.
3. Implementar as alterações.
4. Executar as verificações.
5. Testar as funcionalidades afetadas.
6. Enviar as alterações ao GitHub.

## 14. Próximas melhorias

Novas funcionalidades e melhorias serão planejadas a partir da versão estável 1.0.0.

Este documento deve ser atualizado sempre que houver mudanças relevantes na arquitetura, no banco de dados, nas regras de negócio ou na segurança da aplicação.

---

**Documento de referência técnica do projeto Meu Enxoval.**