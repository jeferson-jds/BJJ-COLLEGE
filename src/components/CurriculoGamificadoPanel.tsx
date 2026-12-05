import React, { useState, useMemo, useEffect } from 'react';
import { FaixaBJJ, FaixaCurriculo } from '../types/database';
import {
  FAIXAS_CURRICULO_META,
  ORDEM_FAIXAS_CURRICULO,
  getProximaFaixaCurriculo,
} from '../data/curriculoOficial';
import { useCurriculo, XP_POR_TECNICA } from '../hooks/useCurriculo';
import {
  Trophy,
  Zap,
  CheckCircle2,
  Circle,
  Search,
  Medal,
  Lock,
  Sparkles,
  BookMarked,
} from 'lucide-react';

interface CurriculoGamificadoPanelProps {
  alunoId?: string;
  faixaAtual?: FaixaBJJ;
  editable?: boolean;
  isProfessorOverview?: boolean;
  titulo?: string;
}

export const CurriculoGamificadoPanel: React.FC<CurriculoGamificadoPanelProps> = ({
  alunoId,
  faixaAtual,
  editable = false,
  isProfessorOverview = false,
  titulo,
}) => {
  const proximaFaixa = getProximaFaixaCurriculo(faixaAtual || 'branca');
  const [faixaSelecionada, setFaixaSelecionada] = useState<FaixaCurriculo>(proximaFaixa);
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todas');

  useEffect(() => {
    setFaixaSelecionada(getProximaFaixaCurriculo(faixaAtual || 'branca'));
  }, [faixaAtual]);

  const {
    tecnicas,
    dominadasSet,
    progressoPorFaixa,
    totalXP,
    totalDominadas,
    totalTecnicas,
    badgesConquistados,
    isLoading,
    toggleTecnica,
    isTogglingTecnica,
  } = useCurriculo(alunoId);

  const metaProxima = FAIXAS_CURRICULO_META[proximaFaixa];
  const progProxima = progressoPorFaixa[proximaFaixa];

  const tecnicasDaFaixa = useMemo(
    () => tecnicas.filter((t) => t.faixa === faixaSelecionada),
    [tecnicas, faixaSelecionada]
  );

  const categoriasDisponiveis = useMemo(() => {
    const cats = new Set<string>();
    tecnicasDaFaixa.forEach((t) => cats.add(t.categoria));
    return ['todas', ...Array.from(cats)];
  }, [tecnicasDaFaixa]);

  const tecnicasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase().trim();
    return tecnicasDaFaixa.filter((t) => {
      const bateCat = categoriaFiltro === 'todas' || t.categoria === categoriaFiltro;
      const bateTexto =
        !termo ||
        t.titulo.toLowerCase().includes(termo) ||
        t.categoria.toLowerCase().includes(termo);
      return bateCat && bateTexto;
    });
  }, [tecnicasDaFaixa, categoriaFiltro, busca]);

  useEffect(() => {
    setCategoriaFiltro('todas');
    setBusca('');
  }, [faixaSelecionada]);

  const metaSelecionada = FAIXAS_CURRICULO_META[faixaSelecionada];
  const progSelecionada = progressoPorFaixa[faixaSelecionada];

  return (
    <div className="space-y-5">
      {/* 1. BARRA DE PROGRESSO DE XP PARA A PRÓXIMA FAIXA & CONQUISTAS (Modo Aluno / Avaliação) */}
      {!isProfessorOverview && (
        <div className="bg-[#0f0f0f] p-5 rounded-2xl border border-neutral-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-red-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">
                  {titulo || 'Evolução Técnica Gamificada • Currículo Oficial'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white font-['Oswald',sans-serif] uppercase tracking-wide">
                  Próximo Objetivo: Faixa {metaProxima.label}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-right">
                <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                  XP Total Acumulado
                </span>
                <span className="text-sm font-black text-amber-400 font-mono">
                  {totalXP} XP{' '}
                  <span className="text-[11px] font-normal text-neutral-500">
                    ({totalDominadas}/{totalTecnicas})
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Barra XP da Próxima Faixa */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-300 font-medium">
                Requisitos da Faixa {metaProxima.label}:{' '}
                <strong className="text-white">
                  {progProxima?.dominadas || 0} de {progProxima?.total || 0} técnicas dominadas
                </strong>
              </span>
              <span className="font-mono font-bold text-red-400">
                {progProxima?.percentual || 0}% ({progProxima?.xpAtual || 0} / {progProxima?.xpTotal || 0} XP)
              </span>
            </div>
            <div className="w-full h-3 rounded-full bg-neutral-900 border border-neutral-800 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-700 via-red-500 to-amber-400 transition-all duration-500"
                style={{ width: `${progProxima?.percentual || 0}%` }}
              />
            </div>
          </div>

          {/* Medalhas / Badges de Conquista por Faixa (100% completos) */}
          <div className="pt-2 border-t border-neutral-800/80 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span className="font-bold uppercase tracking-wider flex items-center gap-1.5 text-neutral-300">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                Medalhas de Maestria (100% da Faixa)
              </span>
              <span className="font-mono text-amber-400 font-semibold">
                {badgesConquistados.length}/{ORDEM_FAIXAS_CURRICULO.length} conquistadas
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {ORDEM_FAIXAS_CURRICULO.map((faixaKey) => {
                const meta = FAIXAS_CURRICULO_META[faixaKey];
                const prog = progressoPorFaixa[faixaKey];
                const conquistada = prog?.concluida;

                return (
                  <button
                    key={faixaKey}
                    type="button"
                    onClick={() => setFaixaSelecionada(faixaKey)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      conquistada
                        ? `${meta.badgeBgClass} ${meta.badgeBorderClass} shadow-md`
                        : 'bg-neutral-950/70 border-neutral-800/80 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: meta.colorHex }}
                      />
                      {conquistada ? (
                        <Medal className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <Lock className="w-3 h-3 text-neutral-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-white truncate font-['Oswald',sans-serif] uppercase">
                      {meta.label}
                    </p>
                    <p className="text-[10px] font-mono text-neutral-400">
                      {prog?.dominadas || 0}/{prog?.total || 0} ({prog?.percentual || 0}%)
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. SELETOR DE CURRÍCULO POR FAIXA E CHECKLIST TÉCNICO */}
      <div className="bg-[#0f0f0f] p-5 rounded-2xl border border-neutral-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <BookMarked className="w-5 h-5 text-red-500" />
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white font-['Oswald',sans-serif] uppercase tracking-wide">
                Currículo Técnico • Faixa {metaSelecionada.label}
              </h4>
              <p className="text-[11px] text-neutral-400">
                {editable
                  ? 'Clique nas técnicas abaixo para validar ou remover o domínio técnico do aluno.'
                  : 'Técnicas oficiais exigidas para exame de graduação. Validadas pelo Prof. Rogério.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {progSelecionada?.concluida && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                {metaSelecionada.badgeTitle} (100%)
              </span>
            )}
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-200">
              {progSelecionada?.dominadas || 0}/{progSelecionada?.total || 0}
            </span>
          </div>
        </div>

        {/* Abas das 7 Faixas do Currículo */}
        <div className="flex flex-wrap gap-1.5">
          {ORDEM_FAIXAS_CURRICULO.map((faixaKey) => {
            const meta = FAIXAS_CURRICULO_META[faixaKey];
            const prog = progressoPorFaixa[faixaKey];
            const isSelected = faixaSelecionada === faixaKey;
            return (
              <button
                key={faixaKey}
                type="button"
                onClick={() => setFaixaSelecionada(faixaKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] transition-all cursor-pointer flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-red-600 text-white border-red-500 shadow-red-glow'
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white hover:border-neutral-700'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/25"
                  style={{ backgroundColor: meta.colorHex }}
                />
                <span>{meta.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                    isSelected ? 'bg-black/30 text-white' : 'bg-neutral-800 text-neutral-400'
                  }`}
                >
                  {prog?.dominadas || 0}/{prog?.total || 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Busca e Filtro por Categoria */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={`Buscar técnica na faixa ${metaSelecionada.label}...`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-800 bg-[#141414] text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-red-500"
            />
          </div>
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="py-2 px-3 rounded-xl border border-neutral-800 bg-[#141414] text-xs text-white font-medium focus:outline-none focus:border-red-500"
          >
            {categoriasDisponiveis.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'todas' ? 'Todas as Categorias' : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Lista de Técnicas */}
        {isLoading ? (
          <div className="py-8 text-center text-xs text-neutral-400">
            Carregando currículo oficial do tatame...
          </div>
        ) : tecnicas.length === 0 ? (
          <div className="p-6 rounded-xl bg-black/40 border border-neutral-800 text-center space-y-1">
            <p className="text-xs font-semibold text-neutral-300">
              Currículo técnico ainda não sincronizado no banco de dados.
            </p>
            <p className="text-[11px] text-neutral-500">
              Execute a migration <code className="text-red-400">002_curriculo_gamificado.sql</code> no Supabase para carregar as 120 técnicas oficiais.
            </p>
          </div>
        ) : tecnicasFiltradas.length === 0 ? (
          <div className="py-6 text-center text-xs text-neutral-400">
            Nenhuma técnica encontrada para o filtro selecionado.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
            {tecnicasFiltradas.map((tec) => {
              const dominada = dominadasSet.has(tec.id);

              if (editable && alunoId) {
                return (
                  <button
                    key={tec.id}
                    type="button"
                    disabled={isTogglingTecnica}
                    onClick={() =>
                      toggleTecnica({
                        aluno_id: alunoId,
                        tecnica_id: tec.id,
                        dominada: !dominada,
                      })
                    }
                    className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-3 cursor-pointer ${
                      dominada
                        ? 'bg-emerald-950/25 border-emerald-700/60 hover:bg-emerald-950/40'
                        : 'bg-[#141414] border-neutral-800 hover:border-neutral-700 hover:bg-[#191919]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {dominada ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold leading-snug ${dominada ? 'text-white' : 'text-neutral-200'}`}>
                          <span className="text-neutral-500 font-mono mr-1.5">
                            #{String(tec.ordem).padStart(2, '0')}
                          </span>
                          {tec.titulo}
                        </p>
                        <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800">
                          {tec.categoria}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-mono font-bold shrink-0 px-2 py-0.5 rounded ${
                        dominada
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-neutral-900 text-neutral-500'
                      }`}
                    >
                      +{XP_POR_TECNICA} XP
                    </span>
                  </button>
                );
              }

              return (
                <div
                  key={tec.id}
                  className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                    dominada
                      ? 'bg-emerald-950/20 border-emerald-700/50'
                      : 'bg-[#141414] border-neutral-800/90'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {dominada ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold leading-snug ${dominada ? 'text-white' : 'text-neutral-300'}`}>
                        <span className="text-neutral-500 font-mono mr-1.5">
                          #{String(tec.ordem).padStart(2, '0')}
                        </span>
                        {tec.titulo}
                      </p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800">
                        {tec.categoria}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-mono font-bold shrink-0 px-2 py-0.5 rounded ${
                      dominada
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-neutral-900 text-neutral-500'
                    }`}
                  >
                    {dominada ? 'DOMINADA' : `+${XP_POR_TECNICA} XP`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CurriculoGamificadoPanel;
