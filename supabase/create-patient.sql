-- ============================================
-- CRIAR PACIENTE MANUALMENTE
-- Execute no Supabase SQL Editor
-- ============================================

-- Verificar nutritionist existente
SELECT id, name, invite_code FROM profiles WHERE role = 'nutricionista';

-- Criar paciente (copie o ID do nutritionist acima)
INSERT INTO profiles (id, email, role, name, invite_code, nutritionist_id, daily_water_goal)
VALUES (
  gen_random_uuid(),
  'paciente@teste.com',
  'paciente',
  'Paciente Demo',
  'DEMO123',
  '46eceb08-4d17-4234-ae56-fc17adc2e595',  -- ID do nutritionist
  3000
);

-- Verificar pacientes criados
SELECT id, name, email, nutritionist_id FROM profiles WHERE role = 'paciente';
