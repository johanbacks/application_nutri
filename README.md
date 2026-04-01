# GymRats Nutrition

Sistema completo para nutricionistas gerenciarem pacientes com planos alimentares, integrado a uma rede social onde pacientes compartilham experiências, refeições e atividades físicas.

## Funcionalidades

### Módulo Nutricionista
- Dashboard com visão geral dos pacientes e métricas
- Cadastro e gerenciamento de pacientes (buscar por email ou cadastrar novo)
- Banco de dados de alimentos (TBCA/TACO)
- Moderação de posts da comunidade

### Módulo Paciente
- Dashboard pessoal
- Registro de consumo de água
- Registro de peso
- Comunidade/Feed da turma do nutritionist

## Tecnologias

- **Frontend**: React + Vite + TypeScript + TailwindCSS
- **UI Components**: shadcn/ui + Radix UI
- **Backend**: Supabase (Auth + Database + Storage)
- **Deploy**: Vercel

## Setup

### 1. Configurar Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Execute as migrations:
   - Acesse o SQL Editor no dashboard do Supabase
   - Cole o conteúdo de `supabase/schema.sql`
   - Execute o SQL
3. Execute as políticas RLS:
   - Cole o conteúdo de `supabase/rls_policies.sql`
   - Execute o SQL
4. (Opcional) Execute o seed:
   - Cole o conteúdo de `supabase/seed.sql` para dados de exemplo

### 2. Configurar variáveis de ambiente

```bash
cd gymrats-app
cp .env.example .env
```

Edite o `.env` com suas credenciais do Supabase:
```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

Para encontrar as credenciais:
- Vá em Settings > API no dashboard do Supabase
- Copie o "Project URL" para `VITE_SUPABASE_URL`
- Copie a "anon public" key para `VITE_SUPABASE_ANON_KEY`

### 3. Instalar dependências

```bash
cd gymrats-app
npm install
```

### 4. Executar localmente

```bash
npm run dev
```

### 5. Deploy na Vercel

1. Crie uma conta na [Vercel](https://vercel.com)
2. Importe o repositório
3. Configure as variáveis de ambiente na Vercel
4. Deploy!

## Estrutura do Projeto

```
applari/
├── gymrats-app/              # Frontend React
│   ├── src/
│   │   ├── components/       # Componentes UI (shadcn/ui)
│   │   ├── contexts/         # Contextos React (Auth)
│   │   ├── lib/             # Utilitários (Supabase, utils)
│   │   ├── pages/           # Páginas do app
│   │   │   ├── nutritionist/  # Páginas do nutricionista
│   │   │   └── paciente/        # Páginas do paciente
│   │   └── types/           # Tipos TypeScript
│   └── ...
├── supabase/
│   ├── schema.sql           # Schema do banco
│   ├── rls_policies.sql    # Políticas RLS otimizadas
│   └── seed.sql            # Dados iniciais
└── CONTEXT.md              # Contexto do projeto
```

## Rotas

### Autenticação
- `/login` - Login
- `/cadastro` - Cadastro

### Nutricionista
- `/nutricionista` - Dashboard
- `/nutricionista/pacientes` - Lista de pacientes
- `/nutricionista/pacientes/novo` - Novo paciente (buscar ou cadastrar)
- `/nutricionista/pacientes/:id` - Detalhes do paciente
- `/nutricionista/alimentos` - Banco de alimentos
- `/nutricionista/timeline` - Moderação de posts
- `/nutricionista/comunidade` - Feed da comunidade

### Paciente
- `/paciente` - Dashboard
- `/paciente/comunidade` - Feed da comunidade

## Banco de Dados

O schema atual inclui:
- `profiles` - Perfis de usuário (com nutritionist_id para vinculação)
- `posts` - Posts da comunidade (tipos: workout, meal, water, weight)
- `water_logs` - Registro de consumo de água
- `weight_logs` - Registro de peso

### Vinculação Paciente-Nutricionista

Quando um nutricionista vincula um paciente a ele:
1. O nutricionista busca o paciente pelo email OU cadastra novo paciente
2. Atualiza a coluna `nutritionist_id` na tabela `profiles` com o ID do nutricionista
3. Um paciente pode ter apenas um nutritionist_id (um nutricionista)

### Políticas RLS Otimizadas

Todas as políticas RLS usam `(SELECT auth.uid())` em vez de `auth.uid()` para evitar reavaliação por linha e melhorar performance.

## Licença

MIT
