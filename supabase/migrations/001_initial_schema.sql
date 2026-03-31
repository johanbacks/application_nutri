-- GymRats Nutrition - Schema inicial
-- Execute este SQL no Supabase SQL Editor

-- Extensão para gerar UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum para tipo de usuário
CREATE TYPE user_tipo AS ENUM ('nutricionista', 'paciente');

-- Enum para tipo de refeição
CREATE TYPE refeicao_tipo AS ENUM ('cafe', 'almoco', 'jantar', 'lanche');

-- Tabela de perfis de usuário
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    nome TEXT NOT NULL,
    tipo user_tipo NOT NULL,
    foto_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de nutricionistas
CREATE TABLE nutricionistas (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    cref TEXT,
    especialidade TEXT,
    bio TEXT
);

-- Tabela de pacientes
CREATE TABLE pacientes (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
    nutricionista_id UUID REFERENCES profiles(id),
    data_nascimento DATE,
    telefone TEXT,
    objetivos TEXT,
    alergias TEXT[],
    comorbidades TEXT
);

-- Tabela de prontuários
CREATE TABLE prontuarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    paciente_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    peso DECIMAL(5,2),
    altura DECIMAL(5,2),
    pressao_arterial TEXT,
    observacoes TEXT,
    anamnese TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de alimentos (banco TBCA/TACO)
CREATE TABLE alimentos (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    grupo TEXT,
    caloria DECIMAL(10,2),
    proteina DECIMAL(10,2),
    carboidrato DECIMAL(10,2),
    gordura DECIMAL(10,2),
    fibra DECIMAL(10,2),
    porcao DECIMAL(10,2),
    unidade TEXT DEFAULT 'g'
);

-- Tabela de planos alimentares
CREATE TABLE planos_alimentares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    paciente_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    nutricionista_id UUID REFERENCES profiles(id),
    nome TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de refeições
CREATE TABLE refeicoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plano_id UUID REFERENCES planos_alimentares(id) ON DELETE CASCADE,
    tipo refeicao_tipo NOT NULL,
    horario TIME,
    observacao TEXT
);

-- Tabela de relação refeição-alimentos
CREATE TABLE refeicao_alimentos (
    refeicao_id UUID REFERENCES refeicoes(id) ON DELETE CASCADE,
    alimento_id INTEGER REFERENCES alimentos(id),
    quantidade DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (refeicao_id, alimento_id)
);

-- Tabela de posts (rede social)
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    autor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    conteudo TEXT NOT NULL,
    imagem_url TEXT,
    nutricionista_id UUID REFERENCES profiles(id),
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de comentários
CREATE TABLE comentarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    autor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    conteudo TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de curtidas
CREATE TABLE curtidas (
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    usuario_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (post_id, usuario_id)
);

-- Índices para melhor performance
CREATE INDEX idx_pacientes_nutricionista ON pacientes(nutricionista_id);
CREATE INDEX idx_prontuarios_paciente ON prontuarios(paciente_id);
CREATE INDEX idx_planos_paciente ON planos_alimentares(paciente_id);
CREATE INDEX idx_refeicoes_plano ON refeicoes(plano_id);
CREATE INDEX idx_posts_nutricionista ON posts(nutricionista_id);
CREATE INDEX idx_posts_ativo ON posts(ativo);
CREATE INDEX idx_comentarios_post ON comentarios(post_id);
CREATE INDEX idx_alimentos_nome ON alimentos(nome);
CREATE INDEX idx_curtidas_post ON curtidas(post_id);
CREATE INDEX idx_curtidas_usuario ON curtidas(usuario_id);

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE nutricionistas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE prontuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE alimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE planos_alimentares ENABLE ROW LEVEL SECURITY;
ALTER TABLE refeicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE refeicao_alimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE curtidas ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Usuários veem próprios dados" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Usuários atualizam próprios dados" ON profiles
    FOR UPDATE USING (auth.uid() = id);

-- Políticas RLS para nutricionistas
CREATE POLICY "Nutricionistas veem próprios dados" ON nutricionistas
    FOR SELECT USING (auth.uid() = profile_id);

CREATE POLICY "允許插入營養師資料" ON nutricionistas
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Políticas RLS para pacientes
CREATE POLICY "Nutricionistas veem próprios pacientes" ON pacientes
    FOR SELECT USING (
        auth.uid() = profile_id OR 
        auth.uid() IN (SELECT id FROM profiles WHERE tipo = 'nutricionista' AND id = pacientes.nutricionista_id)
    );

CREATE POLICY "允許插入患者資料" ON pacientes
    FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Nutricionistas atualizam próprios pacientes" ON pacientes
    FOR UPDATE USING (nutricionista_id IN (SELECT id FROM profiles WHERE tipo = 'nutricionista' AND auth.uid() = id));

-- Políticas RLS para prontuários
CREATE POLICY "Acesso a prontuários" ON prontuarios
    FOR ALL USING (
        paciente_id = auth.uid() OR 
        auth.uid() IN (
            SELECT p.id FROM profiles p
            JOIN pacientes pa ON pa.nutricionista_id = p.id
            WHERE pa.profile_id = prontuarios.paciente_id AND p.tipo = 'nutricionista'
        )
    );

-- Políticas RLS para alimentos
CREATE POLICY "Todos veem alimentos" ON alimentos
    FOR SELECT USING (true);

CREATE POLICY "Nutricionistas inserem alimentos" ON alimentos
    FOR INSERT WITH CHECK (
        auth.uid() IN (SELECT id FROM profiles WHERE tipo = 'nutricionista')
    );

-- Políticas RLS para planos_alimentares
CREATE POLICY "Acesso a planos" ON planos_alimentares
    FOR ALL USING (
        paciente_id = auth.uid() OR 
        nutricionista_id = auth.uid() OR
        auth.uid() IN (
            SELECT p.id FROM profiles p
            JOIN pacientes pa ON pa.nutricionista_id = p.id
            WHERE pa.profile_id = planos_alimentares.paciente_id AND p.tipo = 'nutricionista'
        )
    );

-- Políticas RLS para refeições
CREATE POLICY "Acesso a refeições" ON refeicoes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM planos_alimentares pa
            WHERE pa.id = refeicoes.plano_id AND (pa.paciente_id = auth.uid() OR pa.nutricionista_id = auth.uid())
        )
    );

-- Políticas RLS para posts
CREATE POLICY "Acesso a posts" ON posts
    FOR SELECT USING (
        ativo = true OR 
        autor_id = auth.uid() OR
        auth.uid() IN (
            SELECT id FROM profiles WHERE tipo = 'nutricionista'
        )
    );

CREATE POLICY "Pacientes criam posts" ON posts
    FOR INSERT WITH CHECK (
        autor_id = auth.uid() AND
        auth.uid() IN (SELECT id FROM profiles WHERE tipo = 'paciente')
    );

CREATE POLICY "Autores atualizam posts" ON posts
    FOR UPDATE USING (autor_id = auth.uid());

CREATE POLICY "Nutricionistas moderam posts" ON posts
    FOR UPDATE USING (
        auth.uid() IN (
            SELECT id FROM profiles WHERE tipo = 'nutricionista'
        )
    );

-- Políticas RLS para comentários
CREATE POLICY "Acesso a comentários" ON comentarios
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM posts p 
            WHERE p.id = comentarios.post_id 
            AND (p.ativo = true OR p.autor_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND tipo = 'nutricionista'))
        )
    );

-- Políticas RLS para curtidas
CREATE POLICY "Acesso a curtidas" ON curtidas
    FOR SELECT USING (true);

CREATE POLICY "Usuários criam curtidas" ON curtidas
    FOR INSERT WITH CHECK (usuario_id = auth.uid());

CREATE POLICY "Usuários removem curtidas" ON curtidas
    FOR DELETE USING (usuario_id = auth.uid());

-- Trigger para criar profile automaticamente ao criar usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, nome, tipo)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'nome', ''),
        COALESCE(NEW.raw_user_meta_data->>'tipo', 'paciente')::user_tipo
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para vincular paciente ao nutricionista
CREATE OR REPLACE FUNCTION public.handle_new_patient()
RETURNS TRIGGER AS $$
DECLARE
    nutri_id UUID;
BEGIN
    IF NEW.raw_user_meta_data->>'tipo' = 'nutricionista' THEN
        INSERT INTO public.nutricionistas (profile_id) VALUES (NEW.id);
    ELSIF NEW.raw_user_meta_data->>'tipo' = 'paciente' THEN
        nutri_id := (NEW.raw_user_meta_data->>'nutricionista_id')::UUID;
        IF nutri_id IS NOT NULL THEN
            INSERT INTO public.pacientes (profile_id, nutricionista_id) VALUES (NEW.id, nutri_id);
        ELSE
            INSERT INTO public.pacientes (profile_id) VALUES (NEW.id);
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER on_auth_user_created_details
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_patient();
