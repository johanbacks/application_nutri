# GymRats Nutrition - Contexto do Projeto

## Visão Geral
Aplicação para nutricionistas gerenciarem pacientes com planos alimentares, integrados a uma rede social onde pacientes compartilham experiências, refeições e atividades físicas.

## Tecnologias
- **Frontend**: React + Vite + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Supabase (Auth + Database + Storage)
- **Deploy**: Vercel
- **Ícones**: Lucide React

## Estrutura do Projeto
```
applari/
├── gymrats-app/          # Frontend React
├── supabase/
│   ├── migrations/       # Migrations SQL
│   ├── schema.sql        # Schema atual
│   ├── rls_policies.sql # Políticas RLS otimizadas
│   └── seed.sql         # Dados iniciais
├── CONTEXT.md           # Este arquivo
└── README.md
```

## Estrutura do Banco de Dados

### Tabela: profiles
Tabela principal de usuários que armazena dados de todas as personas.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID | PK - ID do usuário (ref auth.users) |
| email | TEXT | Email do usuário |
| name | TEXT | Nome completo |
| role | ENUM ('nutricionista', 'paciente') | Tipo de conta |
| photo_url | TEXT | URL da foto de perfil |
| nutritionist_id | UUID | FK para profiles (apenas pacientes) |
| invite_code | TEXT | Código de convite único |
| daily_water_goal | INTEGER | Meta diária de água em ml |
| created_at | TIMESTAMP | Data de criação |
| updated_at | TIMESTAMP | Data de atualização |

### Tabela: posts
Posts da comunidade (tipos: workout, meal, water, weight)

### Tabela: water_logs
Registro de consumo de água dos pacientes

### Tabela: weight_logs
Registro de peso dos pacientes

---

## Regras de Negócio

### 1. Vinculação Paciente-Nutricionista

1. **Perfis com role='nutricionista'**: 
   - `nutritionist_id` deve ser NULL
   - Não podem ter vínculo com outro nutricionista

2. **Perfis com role='paciente'**: 
   - `nutritionist_id` deve conter o ID do nutricionista responsável
   - Pode ser NULL (paciente sem nutricionista vinculado)

3. **Fluxo de vinculação**:
   - Paciente se cadastra livremente (sem nutritionist_id)
   - **Nutricionista busca paciente por email e vincula** à sua lista
   - **Nutricionista pode cadastrar novo paciente** com nome, email e senha temporária
   - Um paciente pode estar vinculado a apenas UM nutricionista
   - Ao vincular, o nutritionist_id do profile do paciente deve ser atualizado para o ID do nutricionista

4. **Tabelas auxiliares removidas**:
   - `nutricionistas` - removida, dados ficam em profiles
   - `pacientes` - removida, vínculo via profiles.nutritionist_id

### 2. Políticas RLS (Row Level Security)

Para performance, todas as políticas RLS usam a sintaxe otimizada `(SELECT auth.uid())` em vez de `auth.uid()` diretamente. Isso evita reavaliação da função para cada linha.

Políticas implementadas:
- **profiles**: Visualização pública, update próprio, insert próprio, nutricionistas podem vincular pacientes
- **posts**: Visualização por usuário/nutricionista, insert/update próprio
- **water_logs**: Visualização por usuário e nutricionista vinculado, insert/update próprio
- **weight_logs**: Visualização por usuário e nutricionista vinculado, insert/update próprio
- **planos_alimentares**: Acesso por paciente/nutricionista (futuro)

---

## Status de Desenvolvimento
- [x] Planejamento concluído
- [x] Setup do projeto
- [x] Autenticação
- [x] Módulo Nutricionista (cadastro/busca de pacientes)
- [x] Módulo Paciente
- [x] Rede Social
- [ ] Deploy

## Contato do Desenvolvedor
- Owner: Johan

---

Última atualização: 31/03/2026
