-- ==============================================================================
-- BJJ College — Família Gorillaz Jiu-Jitsu
-- Migration: 002_curriculo_gamificado.sql
-- Descrição: Currículo Técnico Oficial por Faixa, Progresso Gamificado,
--            Valor Oficial da Mensalidade (R$ 130,00) e Limpeza de Dados Demo
-- ==============================================================================

-- 1. ATUALIZAR VALOR OFICIAL DA MENSALIDADE E DADOS DA ACADEMIA
INSERT INTO configuracoes (chave, valor) VALUES
  ('valor_mensalidade', '130.00'),
  ('nome_academia', 'Família Gorillaz Jiu-Jitsu')
ON CONFLICT (chave) DO UPDATE
  SET valor = EXCLUDED.valor,
      updated_at = now();

-- 2. LIMPEZA DE DADOS FICTÍCIOS DE DEMONSTRAÇÃO (SE EXISTIREM NO BANCO)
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

-- 3. TABELA DO CURRÍCULO TÉCNICO OFICIAL (TECNICAS_CURRICULO)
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

-- 4. TABELA DE PROGRESSO DO ALUNO NAS TÉCNICAS (ALUNO_TECNICAS)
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

-- Índices para alta performance
CREATE INDEX IF NOT EXISTS idx_tecnicas_curriculo_faixa ON tecnicas_curriculo(faixa, ordem);
CREATE INDEX IF NOT EXISTS idx_aluno_tecnicas_aluno_id ON aluno_tecnicas(aluno_id);
CREATE INDEX IF NOT EXISTS idx_aluno_tecnicas_tecnica_id ON aluno_tecnicas(tecnica_id);

-- 5. POLÍTICAS DE ROW LEVEL SECURITY (RLS)
ALTER TABLE tecnicas_curriculo ENABLE ROW LEVEL SECURITY;
ALTER TABLE aluno_tecnicas ENABLE ROW LEVEL SECURITY;

-- Currículo: todos os usuários autenticados podem ler
DROP POLICY IF EXISTS "Autenticados leem curriculo" ON tecnicas_curriculo;
CREATE POLICY "Autenticados leem curriculo" ON tecnicas_curriculo
  FOR SELECT USING ((select auth.uid()) IS NOT NULL);

-- Currículo: apenas administradores (Prof. Rogério) podem inserir/alterar/excluir
DROP POLICY IF EXISTS "Apenas admin gerencia curriculo" ON tecnicas_curriculo;
CREATE POLICY "Apenas admin gerencia curriculo" ON tecnicas_curriculo
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Progresso: aluno vê apenas seu próprio progresso; admin vê todos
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

-- Progresso: apenas is_admin() pode marcar/desmarcar técnicas como dominadas
DROP POLICY IF EXISTS "Apenas admin avalia tecnicas" ON aluno_tecnicas;
CREATE POLICY "Apenas admin avalia tecnicas" ON aluno_tecnicas
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- 6. POPULAR CURRÍCULO TÉCNICO OFICIAL DA FAMÍLIA GORILLAZ JIU-JITSU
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
