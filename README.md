# GymRats Nutrition

Sistema completo para nutricionistas gerenciarem pacientes com planos alimentares, integrado a uma rede social onde pacientes compartilham experiências, refeições e atividades físicas.

## Funcionalidades

### Módulo Nutricionista
- Dashboard com visão geral dos pacientes e métricas
- Cadastro e gerenciamento de pacientes
- Prontuários com histórico de avaliações
- Banco de dados de alimentos (TBCA/TACO)
- Criação de planos alimentares personalizados
- Moderação de posts da comunidade

### Módulo Paciente
- Dashboard pessoal
- Visualização de planos alimentares
- Comunidade/Feed da turma do nutricionista
- Criação de posts (texto + imagem)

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
   - Cole o conteúdo de `supabase/migrations/001_initial_schema.sql`
   - Execute o SQL
3. (Opcional) Execute o seed:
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
- Copie o "anon public" key para `VITE_SUPABASE_ANON_KEY`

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
gymrats-mvp/
├── gymrats-app/              # Frontend React
│   ├── src/
│   │   ├── components/       # Componentes UI (shadcn/ui)
│   │   ├── contexts/         # Contextos React (Auth)
│   │   ├── lib/             # Utilitários (Supabase, utils)
│   │   ├── pages/           # Páginas do app
│   │   │   ├── nutricionista/  # Páginas do nutricionista
│   │   │   └── paciente/        # Páginas do paciente
│   │   └── types/           # Tipos TypeScript
│   └── ...
├── supabase/
│   ├── migrations/          # SQL migrations
│   └── seed.sql            # Dados iniciais
└── docs/
    └── CONTEXT.md          # Contexto do projeto
```

## Rotas

### Autenticação
- `/login` - Login
- `/cadastro` - Cadastro

### Nutricionista
- `/nutricionista` - Dashboard
- `/nutricionista/pacientes` - Lista de pacientes
- `/nutricionista/pacientes/novo` - Novo paciente
- `/nutricionista/pacientes/:id` - Detalhes do paciente
- `/nutricionista/pacientes/:id/prontuario` - Prontuário
- `/nutricionista/pacientes/:id/plano` - Criar plano alimentar
- `/nutricionista/alimentos` - Banco de alimentos
- `/nutricionista/timeline` - Moderação de posts

### Paciente
- `/paciente` - Dashboard
- `/paciente/comunidade` - Feed da comunidade
- `/paciente/post/novo` - Criar post

## Banco de Dados

O schema inclui:
- `profiles` - Perfis de usuário
- `nutricionistas` - Dados específicos de nutricionistas
- `pacientes` - Dados específicos de pacientes
- `prontuarios` - Registros de avaliação
- `alimentos` - Banco de dados de alimentos
- `planos_alimentares` - Planos alimentares
- `refeicoes` - Refeições do plano
- `refeicao_alimentos` - Alimentos por refeição
- `posts` - Posts da comunidade
- `comentarios` - Comentários
- `curtidas` - Curtidas

## Licença

MIT
