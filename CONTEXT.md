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

### Regras de Negócio - Vinculação Paciente-Nutricionista

1. **Perfis com role='nutricionista'**: 
   - `nutritionist_id` deve ser NULL
   - Não podem ter vínculo com outro nutricionista

2. **Perfis com role='paciente'**: 
   - `nutritionist_id` deve conter o ID do nutricionista responsável
   - Pode ser NULL (paciente sem nutricionista vinculado)

3. **Fluxo de vinculação**:
   - Paciente se cadastra livremente (sem nutritionist_id)
   - Nutricionista busca paciente por email e vincula à sua lista
   - Um paciente pode estar vinculado a apenas UM nutricionista

4. **Tabelas auxiliares removidas**:
   - `nutricionistas` - removida, dados ficam em profiles
   - `pacientes` - removida, vínculo via profiles.nutritionist_id

---

## Status de Desenvolvimento
- [x] Planejamento concluído
- [x] Setup do projeto
- [x] Autenticação
- [x] Módulo Nutricionista
- [x] Módulo Paciente
- [x] Rede Social
- [ ] Deploy

## Contato do Desenvolvedor
- Owner: Johan

---

Última atualização: 23/03/2026
