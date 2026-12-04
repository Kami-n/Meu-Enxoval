# Meu Enxoval 🌿

Aplicação web para organizar uma lista de enxoval de bebê, acompanhar quantidades desejadas e adquiridas e permitir que familiares e amigos reservem presentes de forma simples e segura.

**Versão:** 1.0.0  
**Status:** Primeira versão estável  
**Projeto:** Aplicação web responsiva

## Funcionalidades

### Painel administrativo
- Autenticação do administrador.
- Cadastro, edição e exclusão de produtos.
- Organização por categorias.
- Controle de quantidades por tamanho ou quantidade simples.
- Acompanhamento de itens desejados, adquiridos e pendentes.
- Visualização de reservas.
- Confirmação de recebimento de presentes.
- Cancelamento de reservas.
- Compartilhamento da lista pública.

### Lista pública
- Acesso sem necessidade de cadastro.
- Visualização dos produtos disponíveis.
- Consulta de quantidades disponíveis.
- Reserva de presentes.
- Identificação de quem está presenteando e mensagem opcional.
- Atualização da disponibilidade após as reservas.

### Interface
- Layout responsivo para computadores e dispositivos móveis.
- Identidade visual em verde-sálvia.
- Navegação entre painel administrativo e lista pública.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Supabase (PostgreSQL e autenticação)
- Git e GitHub
- Vercel

## Arquitetura e segurança

O Supabase é utilizado como fonte principal dos dados.

A aplicação conta com:
- Autenticação administrativa.
- Row Level Security (RLS) nas tabelas.
- Políticas de acesso por proprietário.
- Funções RPC para operações públicas e administrativas.
- Restrição de acesso direto às tabelas para visitantes anônimos.
- Validação de disponibilidade antes de registrar reservas.
- Proteção dos dados privados dos presenteadores.

As funções públicas permitem consultar a lista e reservar presentes sem expor informações privadas das reservas.

## Publicação

**Aplicação:** https://meu-enxoval-zeta.vercel.app

**Lista pública:** https://meu-enxoval-zeta.vercel.app/lista

**Repositório:** https://github.com/Kami-n/Meu-Enxoval

## Desenvolvimento local

### Pré-requisitos
- Node.js
- npm

### Instalação

```bash
npm install
```

### Configuração de ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_PUBLISHABLE_KEY=sua_chave_publica
```

Utilize as credenciais do projeto Supabase. Nunca coloque chaves secretas ou `service_role` no frontend.

### Executar em desenvolvimento

```bash
npm run dev
```

### Verificar TypeScript

```bash
npx tsc -b --noEmit
```

### Gerar versão de produção

```bash
npm run build
```

## Estrutura do projeto

O código está organizado em componentes, páginas, autenticação, integração com Supabase e tipos compartilhados.

Principais áreas:

- `src/components/`: componentes reutilizáveis e interface.
- `src/components/auth/`: autenticação.
- `src/pages/`: páginas principais.
- `src/lib/`: integração com serviços externos.
- `src/types/`: definições de tipos TypeScript.

## Versões

### v1.0.0 — Primeira versão estável

- Aplicação publicada na Vercel.
- Integração com Supabase.
- Painel administrativo funcional.
- Lista pública e sistema de reservas.
- Controle de quantidades e tamanhos.
- Responsividade para dispositivos móveis.
- Verificações de segurança e testes funcionais realizados.

## Próximas melhorias

As próximas funcionalidades serão planejadas e implementadas a partir desta primeira versão estável.

Este projeto foi desenvolvido com React, TypeScript e Supabase.