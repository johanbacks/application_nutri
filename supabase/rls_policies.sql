-- ============================================
-- POLÍTICAS RLS OTIMIZADAS
-- Execute este arquivo no Supabase SQL Editor
-- ============================================

-- Políticas RLS para profiles
DROP POLICY IF EXISTS "Perfis públicos são visíveis" ON profiles;
CREATE POLICY "Perfis públicos são visíveis" ON profiles FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Usuários podem atualizar próprio perfil" ON profiles;
CREATE POLICY "Usuários podem atualizar próprio perfil" ON profiles FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Usuários podem inserir próprio perfil" ON profiles;
CREATE POLICY "Usuários podem inserir próprio perfil" ON profiles FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = id);

-- Permitir nutricionista atualizar nutritionist_id de pacientes
DROP POLICY IF EXISTS "Nutricionistas podem vincular pacientes" ON profiles;
CREATE POLICY "Nutricionistas podem vincular pacientes" ON profiles FOR UPDATE TO authenticated 
USING (
  (SELECT auth.uid()) = nutritionist_id 
  OR (SELECT auth.uid()) IN (
    SELECT id FROM profiles WHERE role = 'nutricionista'
  )
)
WITH CHECK (
  (SELECT auth.uid()) = nutritionist_id 
  OR (SELECT auth.uid()) IN (
    SELECT id FROM profiles WHERE role = 'nutricionista'
  )
);

-- Políticas RLS para posts
DROP POLICY IF EXISTS "Posts visíveis" ON posts;
CREATE POLICY "Posts visíveis" ON posts FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT auth.uid()) IN (SELECT id FROM profiles WHERE role = 'nutricionista')
);

DROP POLICY IF EXISTS "Usuários podem criar posts" ON posts;
CREATE POLICY "Usuários podem criar posts" ON posts FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Usuários podem atualizar próprios posts" ON posts;
CREATE POLICY "Usuários podem atualizar próprios posts" ON posts FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid()));

-- Políticas RLS para water_logs
DROP POLICY IF EXISTS "Water logs visíveis" ON water_logs;
CREATE POLICY "Water logs visíveis" ON water_logs FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT auth.uid()) IN (SELECT id FROM profiles WHERE role = 'nutricionista' AND id IN (SELECT nutritionist_id FROM profiles WHERE id = water_logs.user_id))
);

DROP POLICY IF EXISTS "Usuários podem criar water logs" ON water_logs;
CREATE POLICY "Usuários podem criar water logs" ON water_logs FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Usuários podem atualizar próprios water logs" ON water_logs;
CREATE POLICY "Usuários podem atualizar próprios water logs" ON water_logs FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid()));

-- Políticas RLS para weight_logs
DROP POLICY IF EXISTS "Weight logs visíveis" ON weight_logs;
CREATE POLICY "Weight logs visíveis" ON weight_logs FOR SELECT TO authenticated USING (
    user_id = (SELECT auth.uid()) OR 
    (SELECT auth.uid()) IN (SELECT id FROM profiles WHERE role = 'nutricionista' AND id IN (SELECT nutritionist_id FROM profiles WHERE id = weight_logs.user_id))
);

DROP POLICY IF EXISTS "Usuários podem criar weight logs" ON weight_logs;
CREATE POLICY "Usuários podem criar weight logs" ON weight_logs FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Usuários podem atualizar próprios weight logs" ON weight_logs;
CREATE POLICY "Usuários podem atualizar próprios weight logs" ON weight_logs FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid()));

-- Políticas RLS para planos_alimentares (futuro)
DROP POLICY IF EXISTS "Acesso a planos" ON planos_alimentares;
CREATE POLICY "Acesso a planos" ON planos_alimentares FOR ALL USING (
    paciente_id = (SELECT auth.uid()) OR 
    nutricionista_id = (SELECT auth.uid()) OR
    (SELECT auth.uid()) IN (
        SELECT p.id FROM profiles p
        WHERE p.nutritionist_id = (SELECT auth.uid()) AND p.role = 'paciente'
    )
);