-- ==============================================================================
-- BJJ College — Família Gorillaz Jiu-Jitsu
-- Arquivo: SETUP_COMPLETO_PRODUCAO.sql
-- Descrição: Script único e idempotente para reset seguro do schema public
--            (preservando auth.users), execução das migrations 001 + 002
--            e atribuição de permissão admin para Prof. Rogério.
-- ==============================================================================

-- ==============================================================================
-- PARTE 1: LIMPEZA SEGURA DO SCHEMA PUBLIC ANTIGO (SEM APAGAR auth.users)
-- ==============================================================================

-- Remove trigger antigo em auth.users antes de recriar a função
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DO $$
DECLARE
  r RECORD;
BEGIN
  -- 1.1 Remover todas as views do schema public
  FOR r IN (
    SELECT table_name
    FROM information_schema.views
    WHERE table_schema = 'public'
  ) LOOP
    EXECUTE format('DROP VIEW IF EXISTS public.%I CASCADE;', r.table_name);
  END LOOP;

  -- 1.2 Remover todas as tabelas antigas do schema public (preserva auth.users)
  FOR r IN (
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
  ) LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE;', r.table_name);
  END LOOP;

  -- 1.3 Remover funções customizadas antigas do schema public (ignora extensões)
  FOR r IN (
    SELECT p.oid::regprocedure AS func_signature
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.objid = p.oid AND d.deptype = 'e'
      )
  ) LOOP
    EXECUTE format('DROP FUNCTION IF EXISTS %s CASCADE;', r.func_signature);
  END LOOP;

  -- 1.4 Remover tipos customizados antigos (enums/domains) do schema public
  FOR r IN (
    SELECT t.typname
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE n.nspname = 'public'
      AND t.typtype IN ('e', 'd')
      AND NOT EXISTS (
        SELECT 1 FROM pg_depend d
        WHERE d.objid = t.oid AND d.deptype = 'e'
      )
  ) LOOP
    EXECUTE format('DROP TYPE IF EXISTS public.%I CASCADE;', r.typname);
  END LOOP;
END $$;

-- Garantir permissões básicas do schema public para o PostgREST/Supabase
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

-- ==============================================================================
-- PARTE 2: MIGRATION 001 — SCHEMA INICIAL (001_initial_schema.sql)
-- ==============================================================================

-- 2.1 EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2.2 TABELA DE PERFIS (USUÁRIOS)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  nome_completo text NOT NULL,
  telefone text,
  foto_url text,
  status_convite text DEFAULT 'pendente' CHECK (status_convite IN ('pendente', 'aceito', 'expirado')),
  invited_by uuid REFERENCES profiles(id),
  invited_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2.3 TABELA DE ROLES / PERMISSÕES (SEPARADA PARA PREVENIR PRIVILEGE ESCALATION)
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  role text NOT NULL CHECK (role IN ('aluno', 'admin')),
  created_at timestamptz DEFAULT now()
);

-- 2.4 TABELA DE ALUNOS
CREATE TABLE IF NOT EXISTS alunos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  data_inicio date NOT NULL,
  faixa_atual text NOT NULL DEFAULT 'branca' CHECK (faixa_atual IN (
    'branca','cinza','amarela','laranja','verde','azul','roxa','marrom','preta','coral','vermelha_branca','vermelha'
  )),
  data_graduacao date,
  ativo boolean DEFAULT true,
  observacoes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2.5 TABELA DE GRADUAÇÕES (HISTÓRICO DE FAIXAS)
CREATE TABLE IF NOT EXISTS graduacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid REFERENCES alunos(id) ON DELETE CASCADE NOT NULL,
  faixa text NOT NULL CHECK (faixa IN (
    'branca','cinza','amarela','laranja','verde','azul','roxa','marrom','preta','coral','vermelha_branca','vermelha'
  )),
  data date NOT NULL,
  professor_id uuid REFERENCES profiles(id),
  observacoes text,
  created_at timestamptz DEFAULT now()
);

-- 2.6 TABELA DE PAGAMENTOS
CREATE TABLE IF NOT EXISTS pagamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid REFERENCES alunos(id) ON DELETE CASCADE NOT NULL,
  mes_referencia text NOT NULL, -- formato YYYY-MM
  valor numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pago','pendente','atrasado')),
  data_vencimento date NOT NULL,
  data_pagamento date,
  metodo text CHECK (metodo IN ('pix','dinheiro','cartao','transferencia')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(aluno_id, mes_referencia)
);

-- 2.7 AUDITORIA DE PAGAMENTOS (LOG DE ALTERAÇÕES)
CREATE TABLE IF NOT EXISTS pagamentos_auditoria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pagamento_id uuid REFERENCES pagamentos(id) ON DELETE CASCADE NOT NULL,
  alterado_por uuid REFERENCES profiles(id),
  status_anterior text,
  status_novo text,
  valor_anterior numeric(10,2),
  valor_novo numeric(10,2),
  alterado_em timestamptz DEFAULT now()
);

-- 2.8 TABELA DE AVISOS DO MURAL
CREATE TABLE IF NOT EXISTS avisos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  conteudo text NOT NULL,
  autor_id uuid REFERENCES profiles(id),
  ativo boolean DEFAULT true,
  expira_em timestamptz,
  created_at timestamptz DEFAULT now()
);

-- 2.9 CONFIGURAÇÕES DO SISTEMA (FAMÍLIA GORILLAZ JIU-JITSU)
CREATE TABLE IF NOT EXISTS configuracoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chave text UNIQUE NOT NULL,
  valor text,
  updated_at timestamptz DEFAULT now()
);

INSERT INTO configuracoes (chave, valor) VALUES
  ('chave_pix', '21991545136'),
  ('valor_mensalidade', '130.00'),
  ('dia_vencimento', '10'),
  ('nome_academia', 'Família Gorillaz Jiu-Jitsu'),
  ('nome_professor', 'Rogério')
ON CONFLICT (chave) DO NOTHING;

-- 2.10 ÍNDICES INICIAIS
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_alunos_profile_id ON alunos(profile_id);
CREATE INDEX IF NOT EXISTS idx_alunos_ativo ON alunos(ativo);
CREATE INDEX IF NOT EXISTS idx_pagamentos_aluno_id ON pagamentos(aluno_id);
CREATE INDEX IF NOT EXISTS idx_pagamentos_status ON pagamentos(status);
CREATE INDEX IF NOT EXISTS idx_pagamentos_mes ON pagamentos(mes_referencia);
CREATE INDEX IF NOT EXISTS idx_graduacoes_aluno_id ON graduacoes(aluno_id);
CREATE INDEX IF NOT EXISTS idx_avisos_ativo ON avisos(ativo, expira_em);

-- 2.11 FUNÇÃO HELPER RLS is_admin()
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = (select auth.uid()) AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2.12 HABILITAR RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE graduacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE avisos ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;

-- POLÍTICAS: PROFILES
DROP POLICY IF EXISTS "Usuario ve seu proprio perfil" ON profiles;
CREATE POLICY "Usuario ve seu proprio perfil" ON profiles
  FOR SELECT USING ((select auth.uid()) = user_id OR is_admin());

DROP POLICY IF EXISTS "Admin gerencia todos perfis" ON profiles;
CREATE POLICY "Admin gerencia todos perfis" ON profiles
  FOR ALL USING (is_admin());

DROP POLICY IF EXISTS "Usuario atualiza seu proprio perfil" ON profiles;
CREATE POLICY "Usuario atualiza seu proprio perfil" ON profiles
  FOR UPDATE USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

-- POLÍTICAS: USER_ROLES
DROP POLICY IF EXISTS "Usuario ve seu proprio role" ON user_roles;
CREATE POLICY "Usuario ve seu proprio role" ON user_roles
  FOR SELECT USING ((select auth.uid()) = user_id OR is_admin());

DROP POLICY IF EXISTS "Apenas admin gerencia roles" ON user_roles;
CREATE POLICY "Apenas admin gerencia roles" ON user_roles
  FOR ALL USING (is_admin());

-- POLÍTICAS: ALUNOS
DROP POLICY IF EXISTS "Aluno ve seu proprio cadastro" ON alunos;
CREATE POLICY "Aluno ve seu proprio cadastro" ON alunos
  FOR SELECT USING (
    profile_id IN (SELECT id FROM profiles WHERE user_id = (select auth.uid()))
    OR is_admin()
  );

DROP POLICY IF EXISTS "Apenas admin gerencia alunos" ON alunos;
CREATE POLICY "Apenas admin gerencia alunos" ON alunos
  FOR ALL USING (is_admin());

-- POLÍTICAS: GRADUACOES
DROP POLICY IF EXISTS "Aluno ve suas graduacoes" ON graduacoes;
CREATE POLICY "Aluno ve suas graduacoes" ON graduacoes
  FOR SELECT USING (
    aluno_id IN (
      SELECT a.id FROM alunos a
      JOIN profiles p ON p.id = a.profile_id
      WHERE p.user_id = (select auth.uid())
    )
    OR is_admin()
  );

DROP POLICY IF EXISTS "Apenas admin gerencia graduacoes" ON graduacoes;
CREATE POLICY "Apenas admin gerencia graduacoes" ON graduacoes
  FOR ALL USING (is_admin());

-- POLÍTICAS: PAGAMENTOS
DROP POLICY IF EXISTS "Aluno ve seus pagamentos" ON pagamentos;
CREATE POLICY "Aluno ve seus pagamentos" ON pagamentos
  FOR SELECT USING (
    aluno_id IN (
      SELECT a.id FROM alunos a
      JOIN profiles p ON p.id = a.profile_id
      WHERE p.user_id = (select auth.uid())
    )
    OR is_admin()
  );

DROP POLICY IF EXISTS "Apenas admin gerencia pagamentos" ON pagamentos;
CREATE POLICY "Apenas admin gerencia pagamentos" ON pagamentos
  FOR ALL USING (is_admin());

-- POLÍTICAS: AUDITORIA
DROP POLICY IF EXISTS "Apenas admin ve auditoria" ON pagamentos_auditoria;
CREATE POLICY "Apenas admin ve auditoria" ON pagamentos_auditoria
  FOR SELECT USING (is_admin());

DROP POLICY IF EXISTS "Sistema insere auditoria" ON pagamentos_auditoria;
CREATE POLICY "Sistema insere auditoria" ON pagamentos_auditoria
  FOR INSERT WITH CHECK (true);

-- POLÍTICAS: AVISOS
DROP POLICY IF EXISTS "Alunos ativos veem avisos ativos" ON avisos;
CREATE POLICY "Alunos ativos veem avisos ativos" ON avisos
  FOR SELECT USING (
    (ativo = true AND (expira_em IS NULL OR expira_em > now()))
    OR is_admin()
  );

DROP POLICY IF EXISTS "Apenas admin gerencia avisos" ON avisos;
CREATE POLICY "Apenas admin gerencia avisos" ON avisos
  FOR ALL USING (is_admin());

-- POLÍTICAS: CONFIGURACOES
DROP POLICY IF EXISTS "Todos autenticados leem configuracoes" ON configuracoes;
CREATE POLICY "Todos autenticados leem configuracoes" ON configuracoes
  FOR SELECT USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Apenas admin gerencia configuracoes" ON configuracoes;
CREATE POLICY "Apenas admin gerencia configuracoes" ON configuracoes
  FOR ALL USING (is_admin());

-- 2.13 TRIGGERS AUTOMÁTICOS
CREATE OR REPLACE FUNCTION vincular_cadastro()
RETURNS trigger AS $$
BEGIN
  UPDATE profiles
  SET user_id = NEW.id,
      status_convite = 'aceito',
      accepted_at = now()
  WHERE email = NEW.email AND user_id IS NULL;

  IF NOT FOUND THEN
    INSERT INTO profiles (user_id, email, nome_completo, status_convite, accepted_at)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nome_completo', NEW.email), 'aceito', now())
    ON CONFLICT (email) DO UPDATE
      SET user_id = EXCLUDED.user_id,
          status_convite = 'aceito',
          accepted_at = now();

    INSERT INTO user_roles (user_id, role)
    VALUES (NEW.id, 'aluno')
    ON CONFLICT (user_id) DO NOTHING;
  ELSE
    INSERT INTO user_roles (user_id, role)
    VALUES (NEW.id, 'aluno')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION vincular_cadastro();

CREATE OR REPLACE FUNCTION auditar_pagamento()
RETURNS trigger AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status OR OLD.valor IS DISTINCT FROM NEW.valor THEN
    INSERT INTO pagamentos_auditoria (
      pagamento_id, alterado_por, status_anterior, status_novo, valor_anterior, valor_novo
    ) VALUES (
      NEW.id,
      (select auth.uid()),
      OLD.status,
      NEW.status,
      OLD.valor,
      NEW.valor
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_pagamento_update ON pagamentos;
CREATE TRIGGER on_pagamento_update
  AFTER UPDATE ON pagamentos
  FOR EACH ROW EXECUTE FUNCTION auditar_pagamento();

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_alunos_updated_at ON alunos;
CREATE TRIGGER update_alunos_updated_at BEFORE UPDATE ON alunos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_pagamentos_updated_at ON pagamentos;
CREATE TRIGGER update_pagamentos_updated_at BEFORE UPDATE ON pagamentos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 2.14 STORAGE — FOTOS PRIVADAS COM POLÍTICAS RLS
INSERT INTO storage.buckets (id, name, public)
VALUES ('alunos-fotos', 'alunos-fotos', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "Aluno ve propria foto" ON storage.objects;
CREATE POLICY "Aluno ve propria foto" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'alunos-fotos'
    AND (
      (storage.foldername(name))[1] IN (
        SELECT p.id::text FROM profiles p WHERE p.user_id = (select auth.uid())
      )
      OR is_admin()
    )
  );

DROP POLICY IF EXISTS "Aluno faz upload da propria foto" ON storage.objects;
CREATE POLICY "Aluno faz upload da propria foto" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'alunos-fotos'
    AND (
      (storage.foldername(name))[1] IN (
        SELECT p.id::text FROM profiles p WHERE p.user_id = (select auth.uid())
      )
      OR is_admin()
    )
  );

DROP POLICY IF EXISTS "Aluno atualiza propria foto" ON storage.objects;
CREATE POLICY "Aluno atualiza propria foto" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'alunos-fotos'
    AND (
      (storage.foldername(name))[1] IN (
        SELECT p.id::text FROM profiles p WHERE p.user_id = (select auth.uid())
      )
      OR is_admin()
    )
  );

DROP POLICY IF EXISTS "Apenas admin deleta fotos" ON storage.objects;
CREATE POLICY "Apenas admin deleta fotos" ON storage.objects
  FOR DELETE USING (bucket_id = 'alunos-fotos' AND is_admin());

-- ==============================================================================
-- PARTE 3: MIGRATION 002 — PRESENÇAS E GRAUS (002_presencas_e_graus.sql)
-- ==============================================================================

ALTER TABLE alunos
  ADD COLUMN IF NOT EXISTS graus integer DEFAULT 0 CHECK (graus >= 0 AND graus <= 4),
  ADD COLUMN IF NOT EXISTS total_treinos integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_demo boolean DEFAULT false;

ALTER TABLE graduacoes
  ADD COLUMN IF NOT EXISTS graus integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tipo text DEFAULT 'faixa' CHECK (tipo IN ('grau', 'faixa'));

CREATE TABLE IF NOT EXISTS checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid REFERENCES alunos(id) ON DELETE CASCADE NOT NULL,
  data date NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(aluno_id, data)
);

CREATE INDEX IF NOT EXISTS idx_checkins_data ON checkins(data);
CREATE INDEX IF NOT EXISTS idx_checkins_aluno_id ON checkins(aluno_id);
CREATE INDEX IF NOT EXISTS idx_alunos_is_demo ON alunos(is_demo);

ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura de checkins" ON checkins;
CREATE POLICY "Leitura de checkins" ON checkins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
    OR
    EXISTS (
      SELECT 1 FROM alunos
      JOIN profiles ON profiles.id = alunos.profile_id
      WHERE alunos.id = checkins.aluno_id
      AND profiles.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admin gerencia checkins" ON checkins;
CREATE POLICY "Admin gerencia checkins" ON checkins
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- ==============================================================================
-- PARTE 4: MIGRATION 002 — CURRÍCULO GAMIFICADO (002_curriculo_gamificado.sql)
-- ==============================================================================

INSERT INTO configuracoes (chave, valor) VALUES
  ('valor_mensalidade', '130.00'),
  ('nome_academia', 'Família Gorillaz Jiu-Jitsu')
ON CONFLICT (chave) DO UPDATE
  SET valor = EXCLUDED.valor,
      updated_at = now();

DELETE FROM pagamentos
WHERE aluno_id IN (
  SELECT id FROM alunos WHERE is_demo = true
);

DELETE FROM graduacoes
WHERE aluno_id IN (
  SELECT id FROM alunos WHERE is_demo = true
);

DELETE FROM alunos
WHERE is_demo = true;

DELETE FROM profiles
WHERE email IN ('lucas.gracie@email.com', 'beatriz.silva@email.com');

CREATE TABLE IF NOT EXISTS tecnicas_curriculo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  faixa text NOT NULL CHECK (faixa IN (
    'cinza_amarela', 'laranja', 'verde', 'azul', 'roxa', 'marrom', 'preta'
  )),
  ordem integer NOT NULL,
  titulo text NOT NULL,
  categoria text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(faixa, ordem)
);

CREATE TABLE IF NOT EXISTS aluno_tecnicas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid REFERENCES alunos(id) ON DELETE CASCADE NOT NULL,
  tecnica_id uuid REFERENCES tecnicas_curriculo(id) ON DELETE CASCADE NOT NULL,
  dominada boolean NOT NULL DEFAULT false,
  avaliado_em timestamptz,
  avaliado_por uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE(aluno_id, tecnica_id)
);

CREATE INDEX IF NOT EXISTS idx_tecnicas_curriculo_faixa ON tecnicas_curriculo(faixa, ordem);
CREATE INDEX IF NOT EXISTS idx_aluno_tecnicas_aluno_id ON aluno_tecnicas(aluno_id);
CREATE INDEX IF NOT EXISTS idx_aluno_tecnicas_tecnica_id ON aluno_tecnicas(tecnica_id);

ALTER TABLE tecnicas_curriculo ENABLE ROW LEVEL SECURITY;
ALTER TABLE aluno_tecnicas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Autenticados leem curriculo" ON tecnicas_curriculo;
CREATE POLICY "Autenticados leem curriculo" ON tecnicas_curriculo
  FOR SELECT USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Apenas admin gerencia curriculo" ON tecnicas_curriculo;
CREATE POLICY "Apenas admin gerencia curriculo" ON tecnicas_curriculo
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Aluno ve seu progresso tecnico" ON aluno_tecnicas;
CREATE POLICY "Aluno ve seu progresso tecnico" ON aluno_tecnicas
  FOR SELECT USING (
    aluno_id IN (
      SELECT a.id FROM alunos a
      JOIN profiles p ON p.id = a.profile_id
      WHERE p.user_id = (select auth.uid())
    )
    OR is_admin()
  );

DROP POLICY IF EXISTS "Apenas admin avalia tecnicas" ON aluno_tecnicas;
CREATE POLICY "Apenas admin avalia tecnicas" ON aluno_tecnicas
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

INSERT INTO tecnicas_curriculo (faixa, ordem, titulo, categoria) VALUES
  -- CINZA / AMARELA (28 técnicas)
  ('cinza_amarela', 1, 'Amarrar a faixa', 'Fundamentos'),
  ('cinza_amarela', 2, 'Rolamento de frente', 'Fundamentos'),
  ('cinza_amarela', 3, 'Rolamento de costas', 'Fundamentos'),
  ('cinza_amarela', 4, 'Fuga de quadril', 'Movimentação'),
  ('cinza_amarela', 5, 'Fuga de quadril virando de quatro', 'Movimentação'),
  ('cinza_amarela', 6, 'Duas saídas da montada (uma usando upa)', 'Defesa e Saída'),
  ('cinza_amarela', 7, 'Duas estouradas da pegada', 'Defesa e Saída'),
  ('cinza_amarela', 8, 'Estrangulamento da guarda fechada', 'Finalização'),
  ('cinza_amarela', 9, 'Duas passagens de guarda + toreada', 'Passagem'),
  ('cinza_amarela', 10, 'Raspagem da tesoura', 'Raspagem'),
  ('cinza_amarela', 11, 'Troca de base do 100kg', 'Controle'),
  ('cinza_amarela', 12, 'Americana da montada', 'Finalização'),
  ('cinza_amarela', 13, 'Estrangulamento da montada', 'Finalização'),
  ('cinza_amarela', 14, 'Arm-lock na guarda fechada e na montada', 'Finalização'),
  ('cinza_amarela', 15, 'Raspagem do galeio', 'Raspagem'),
  ('cinza_amarela', 16, 'Reposição de guarda do 100kg e meia guarda', 'Defesa e Saída'),
  ('cinza_amarela', 17, 'Virar de quatro do 100kg', 'Defesa e Saída'),
  ('cinza_amarela', 18, 'Triângulo da guarda fechada', 'Finalização'),
  ('cinza_amarela', 19, 'Defesa do arm-lock na fechada', 'Defesa e Saída'),
  ('cinza_amarela', 20, 'Defesa do triângulo na guarda', 'Defesa e Saída'),
  ('cinza_amarela', 21, 'Estrangulamento nas costas', 'Finalização'),
  ('cinza_amarela', 22, 'Transição da montada para as costas', 'Transição'),
  ('cinza_amarela', 23, 'Puxar pra guarda', 'Guarda'),
  ('cinza_amarela', 24, 'Defesa do agarre no ombro (manivela)', 'Defesa Pessoal'),
  ('cinza_amarela', 25, 'Defesa gravata de porteiro', 'Defesa Pessoal'),
  ('cinza_amarela', 26, 'Saída abraço de urso de frente', 'Defesa Pessoal'),
  ('cinza_amarela', 27, 'Saída gravata nas costas', 'Defesa Pessoal'),
  ('cinza_amarela', 28, 'Saber a linhagem da Família Gorillaz e do seu fundador', 'Filosofia e Linhagem'),

  -- LARANJA (9 técnicas)
  ('laranja', 1, 'Passagem de guarda fechando mão de macaco', 'Passagem'),
  ('laranja', 2, 'Raspagem da tesoura', 'Raspagem'),
  ('laranja', 3, 'Troca de base', 'Controle'),
  ('laranja', 4, 'Americana montada', 'Finalização'),
  ('laranja', 5, 'Americana na guarda fechada', 'Finalização'),
  ('laranja', 6, 'Tripé 1 e 2', 'Raspagem'),
  ('laranja', 7, 'Baiana', 'Queda'),
  ('laranja', 8, 'Single leg', 'Queda'),
  ('laranja', 9, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem'),

  -- VERDE (19 técnicas)
  ('verde', 1, '4 estouradas da pegada', 'Defesa e Saída'),
  ('verde', 2, 'Amassa pão na guarda fechada', 'Finalização'),
  ('verde', 3, 'Saída do amassa pão para arm-lock', 'Finalização'),
  ('verde', 4, 'Kimura da guarda fechada', 'Finalização'),
  ('verde', 5, 'Saída do arm-lock da montada', 'Defesa e Saída'),
  ('verde', 6, 'Mata-leão nas costas', 'Finalização'),
  ('verde', 7, 'Triângulo da guarda fechada', 'Finalização'),
  ('verde', 8, 'Saída do triângulo', 'Defesa e Saída'),
  ('verde', 9, 'Saída do arm-lock da fechada', 'Defesa e Saída'),
  ('verde', 10, 'Estrangulamento nas costas esgrimando o braço', 'Finalização'),
  ('verde', 11, 'Pegar o pé quando cruzar nas costas', 'Finalização'),
  ('verde', 12, 'Duas quedas de judô (O-soto-gari e Ippon-seoi)', 'Queda'),
  ('verde', 13, 'Puxar pra meia guarda', 'Guarda'),
  ('verde', 14, 'Duas passagens de guarda fechada', 'Passagem'),
  ('verde', 15, 'Duas passagens de meia guarda', 'Passagem'),
  ('verde', 16, 'Defesa de noiva de Copacabana', 'Defesa Pessoal'),
  ('verde', 17, 'Guilhotina defendendo a baiana', 'Finalização'),
  ('verde', 18, 'Levantada técnica', 'Defesa Pessoal'),
  ('verde', 19, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem'),

  -- AZUL (9 técnicas)
  ('azul', 1, 'Ezequiel na montada', 'Finalização'),
  ('azul', 2, 'Violino', 'Finalização'),
  ('azul', 3, 'Joelho na barriga', 'Controle'),
  ('azul', 4, 'Saída da pegada nas costas', 'Defesa e Saída'),
  ('azul', 5, 'Arm-drag em pé e sentado', 'Transição'),
  ('azul', 6, 'Raspagem balão com gancho', 'Raspagem'),
  ('azul', 7, 'Levantada técnica com pisão no joelho', 'Defesa Pessoal'),
  ('azul', 8, 'Saída do puxão de cabelo', 'Defesa Pessoal'),
  ('azul', 9, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem'),

  -- ROXA (28 técnicas)
  ('roxa', 1, 'Raspagem da guarda fechada (galeio e peteleco/cai bobo)', 'Raspagem'),
  ('roxa', 2, 'Omoplata da guarda fechada', 'Finalização'),
  ('roxa', 3, 'Raspagem da guarda fechada indo para arm-lock', 'Raspagem'),
  ('roxa', 4, 'Arm-lock da guarda fechada com adversário em pé', 'Finalização'),
  ('roxa', 5, 'Kimura', 'Finalização'),
  ('roxa', 6, '100kg indo para norte-sul', 'Transição'),
  ('roxa', 7, 'Três saídas do joelho na barriga', 'Defesa e Saída'),
  ('roxa', 8, '100kg joelho na barriga pegando outro braço no arm-lock', 'Finalização'),
  ('roxa', 9, 'Variar do triângulo para arm-lock', 'Finalização'),
  ('roxa', 10, 'Balão da guarda fechada', 'Raspagem'),
  ('roxa', 11, 'Raspagem borboleta', 'Raspagem'),
  ('roxa', 12, 'Arm-lock invertido', 'Finalização'),
  ('roxa', 13, 'Relógio nos 4 apoios', 'Finalização'),
  ('roxa', 14, 'Três raspagens de meia guarda', 'Raspagem'),
  ('roxa', 15, 'Três passagens de meia guarda', 'Passagem'),
  ('roxa', 16, '2 tripés', 'Raspagem'),
  ('roxa', 17, '3 quedas de judô', 'Queda'),
  ('roxa', 18, 'Mão de vaca em pé e na guarda', 'Finalização'),
  ('roxa', 19, 'Estrangulamento cruzado no 100kg', 'Finalização'),
  ('roxa', 20, 'Estrangulamento do joelho na barriga', 'Finalização'),
  ('roxa', 21, 'Botinha', 'Finalização'),
  ('roxa', 22, 'Espalha frango finalizando no pescoço', 'Finalização'),
  ('roxa', 23, 'Gola rodada', 'Finalização'),
  ('roxa', 24, 'Raspagem guarda aranha', 'Raspagem'),
  ('roxa', 25, 'Três passagens de De La Riva', 'Passagem'),
  ('roxa', 26, 'Três raspagens de De La Riva', 'Raspagem'),
  ('roxa', 27, 'Três defesas de De La Riva', 'Defesa e Saída'),
  ('roxa', 28, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem'),

  -- MARROM (13 técnicas)
  ('marrom', 1, 'Norte-sul pegando as costas', 'Transição'),
  ('marrom', 2, 'Mata-leão no pé', 'Finalização'),
  ('marrom', 3, 'Guarda aberta indo para leg-lock', 'Finalização'),
  ('marrom', 4, 'Katagatame', 'Finalização'),
  ('marrom', 5, 'Triângulo do 100kg', 'Finalização'),
  ('marrom', 6, 'Estrangulamentos do 100kg usando sua lapela e do adversário', 'Finalização'),
  ('marrom', 7, 'Ida para as costas da guarda fechada', 'Transição'),
  ('marrom', 8, '8 quedas de judô', 'Queda'),
  ('marrom', 9, '3 maneiras diferentes de relógio', 'Finalização'),
  ('marrom', 10, 'Guarda X (como chegar e jogar fora)', 'Guarda'),
  ('marrom', 11, 'Crucifixo de 4 apoios e das costas', 'Finalização'),
  ('marrom', 12, 'Saber a regra', 'Regras e Arbitragem'),
  ('marrom', 13, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem'),

  -- PRETA (14 técnicas)
  ('preta', 1, 'Omoplata pegando americana no pé', 'Finalização'),
  ('preta', 2, 'Guarda aranha raspar e montar', 'Raspagem'),
  ('preta', 3, 'Passagem de meia guarda para os dois lados', 'Passagem'),
  ('preta', 4, 'Montado com adversário tentando sair e finalizar no pescoço', 'Finalização'),
  ('preta', 5, 'Três maneiras de abrir defesa do arm-lock do lado', 'Finalização'),
  ('preta', 6, 'Chave de bíceps', 'Finalização'),
  ('preta', 7, '18 quedas de judô', 'Queda'),
  ('preta', 8, 'Leg-lock da meia guarda por cima e por baixo', 'Finalização'),
  ('preta', 9, '5 passagens de meia guarda', 'Passagem'),
  ('preta', 10, '5 raspagens de meia guarda', 'Raspagem'),
  ('preta', 11, '3 raspagens de De La Riva', 'Raspagem'),
  ('preta', 12, 'Curso de primeiros socorros', 'Formação e Segurança'),
  ('preta', 13, 'Curso de arbitragem e regras', 'Regras e Arbitragem'),
  ('preta', 14, 'Linhagem da Família Gorillaz e fundador', 'Filosofia e Linhagem')
ON CONFLICT (faixa, ordem) DO UPDATE
  SET titulo = EXCLUDED.titulo,
      categoria = EXCLUDED.categoria;

-- ==============================================================================
-- PARTE 5: PERMISSÃO DE ADMIN (familiagorillaz01@gmail.com e jeferson.jds22@gmail.com)
-- ==============================================================================

-- Garante permissões de acesso nas tabelas/sequências do schema public (controladas via RLS)
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- Vincula profiles existentes em auth.users para os administradores
INSERT INTO public.profiles (user_id, email, nome_completo, status_convite, accepted_at)
SELECT
  id,
  email,
  COALESCE(
    raw_user_meta_data->>'nome_completo',
    CASE
      WHEN email = 'familiagorillaz01@gmail.com' THEN 'Prof. Rogério'
      ELSE 'Administrador'
    END
  ),
  'aceito',
  now()
FROM auth.users
WHERE email IN ('familiagorillaz01@gmail.com', 'jeferson.jds22@gmail.com')
ON CONFLICT (email) DO UPDATE
  SET user_id = EXCLUDED.user_id,
      status_convite = 'aceito',
      accepted_at = COALESCE(public.profiles.accepted_at, now()),
      updated_at = now();

-- Concede role = 'admin' buscando diretamente por email em auth.users
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'familiagorillaz01@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin' FROM auth.users WHERE email = 'jeferson.jds22@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET role = 'admin';
