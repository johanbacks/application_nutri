-- ============================================
-- SCHEMA SUPABASE - GYMRATS MVP
-- Execute este SQL no Supabase SQL Editor
-- ============================================

-- Tabela de perfis (extende auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('nutricionista', 'paciente')),
  name TEXT,
  photo_url TEXT,
  invite_code TEXT UNIQUE,
  nutritionist_id UUID REFERENCES profiles(id),
  daily_water_goal INTEGER DEFAULT 3000,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de posts
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('workout', 'meal', 'water', 'weight')),
  data JSONB DEFAULT '{}',
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de logs de água
CREATE TABLE IF NOT EXISTS water_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ml INTEGER NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de logs de peso
CREATE TABLE IF NOT EXISTS weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  kg DECIMAL(5,2) NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_logs ENABLE ROW LEVEL SECURITY;

-- Policies para profiles
DROP POLICY IF EXISTS "Perfis públicos são visíveis" ON profiles;
CREATE POLICY "Perfis públicos são visíveis"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Usuários podem atualizar próprio perfil" ON profiles;
CREATE POLICY "Usuários podem atualizar próprio perfil"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Usuários podem inserir próprio perfil" ON profiles;
CREATE POLICY "Usuários podem inserir próprio perfil"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Policies para posts (corrigido)
DROP POLICY IF EXISTS "Posts visíveis para próprio usuário e nutritionist" ON posts;
CREATE POLICY "Posts visíveis para próprio usuário e nutritionist"
  ON posts FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() 
    OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = posts.user_id AND p.nutritionist_id = auth.uid())
  );

DROP POLICY IF EXISTS "Usuários podem criar posts" ON posts;
CREATE POLICY "Usuários podem criar posts"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Usuários podem atualizar próprios posts" ON posts;
CREATE POLICY "Usuários podem atualizar próprios posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Usuários podem deletar próprios posts" ON posts;
CREATE POLICY "Usuários podem deletar próprios posts"
  ON posts FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Policies para water_logs (corrigido)
DROP POLICY IF EXISTS "Water logs visíveis" ON water_logs;
CREATE POLICY "Water logs visíveis"
  ON water_logs FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = water_logs.user_id AND p.nutritionist_id = auth.uid())
  );

DROP POLICY IF EXISTS "Usuários podem inserir water logs" ON water_logs;
CREATE POLICY "Usuários podem inserir water logs"
  ON water_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Policies para weight_logs (corrigido)
DROP POLICY IF EXISTS "Weight logs visíveis" ON weight_logs;
CREATE POLICY "Weight logs visíveis"
  ON weight_logs FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM profiles p WHERE p.id = weight_logs.user_id AND p.nutritionist_id = auth.uid())
  );

DROP POLICY IF EXISTS "Usuários podem inserir weight logs" ON weight_logs;
CREATE POLICY "Usuários podem inserir weight logs"
  ON weight_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- FUNCTION: Criar perfil automaticamente
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, name, invite_code)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'paciente'),
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    UPPER(SUBSTRING(MD5(NEW.id::TEXT) FROM 1 FOR 8))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- STORAGE: Bucket para fotos
-- ============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Fotos públicas" ON storage.objects;
CREATE POLICY "Fotos públicas"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'photos');

DROP POLICY IF EXISTS "Usuários podem fazer upload" ON storage.objects;
CREATE POLICY "Usuários podem fazer upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'photos' AND auth.uid()::text = (SELECT id::text FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Usuários podem deletar próprias fotos" ON storage.objects;
CREATE POLICY "Usuários podem deletar próprias fotos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'photos' AND auth.uid()::text = (SELECT id::text FROM profiles WHERE id = auth.uid()));
