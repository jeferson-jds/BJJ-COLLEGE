import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { AlunoTecnica, FaixaCurriculo, TecnicaCurriculo } from '../types/database';
import { ORDEM_FAIXAS_CURRICULO, FAIXAS_CURRICULO_META } from '../data/curriculoOficial';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export const XP_POR_TECNICA = 50;

export interface ProgressoFaixa {
  faixa: FaixaCurriculo;
  total: number;
  dominadas: number;
  percentual: number;
  xpAtual: number;
  xpTotal: number;
  concluida: boolean;
}

export function useCurriculo(alunoId?: string) {
  const queryClient = useQueryClient();
  const { isAdmin, alunoData, profile } = useAuth();
  const targetAlunoId = isAdmin ? alunoId : (alunoId || alunoData?.id);

  // 1. Buscar todas as técnicas do currículo oficial
  const tecnicasQuery = useQuery({
    queryKey: ['tecnicas-curriculo'],
    queryFn: async (): Promise<TecnicaCurriculo[]> => {
      const { data, error } = await (supabase.from('tecnicas_curriculo') as any)
        .select('*')
        .order('ordem', { ascending: true });

      if (error) {
        console.warn('Erro ao buscar tecnicas_curriculo:', error.message);
        return [];
      }
      return (data as TecnicaCurriculo[]) || [];
    },
    staleTime: 1000 * 60 * 10,
  });

  // 2. Buscar o progresso do aluno nas técnicas
  const progressoQuery = useQuery({
    queryKey: ['aluno-tecnicas', targetAlunoId],
    enabled: Boolean(targetAlunoId),
    queryFn: async (): Promise<AlunoTecnica[]> => {
      if (!targetAlunoId) return [];

      const { data, error } = await (supabase.from('aluno_tecnicas') as any)
        .select('*')
        .eq('aluno_id', targetAlunoId);

      if (error) {
        console.warn('Erro ao buscar aluno_tecnicas:', error.message);
        return [];
      }
      return (data as AlunoTecnica[]) || [];
    },
    staleTime: 1000 * 30,
  });

  // 3. Mutação exclusiva do Professor (is_admin) para marcar/desmarcar técnica dominada
  const toggleTecnicaMutation = useMutation({
    mutationFn: async ({
      aluno_id,
      tecnica_id,
      dominada,
    }: {
      aluno_id: string;
      tecnica_id: string;
      dominada: boolean;
    }) => {
      if (!isAdmin) {
        throw new Error('Apenas o Professor/Admin pode avaliar o domínio técnico do aluno.');
      }

      const { data, error } = await (supabase.from('aluno_tecnicas') as any)
        .upsert(
          {
            aluno_id,
            tecnica_id,
            dominada,
            avaliado_em: dominada ? new Date().toISOString() : null,
            avaliado_por: profile?.id || null,
          },
          { onConflict: 'aluno_id,tecnica_id' }
        )
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data as AlunoTecnica;
    },
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['aluno-tecnicas', variables.aluno_id] });
      if (result.dominada) {
        toast.success(`Técnica validada! +${XP_POR_TECNICA} XP concedidos ao aluno.`);
      } else {
        toast.info('Marcação de técnica removida.');
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Erro ao atualizar avaliação técnica.');
    },
  });

  // Mapas e métricas gamificadas
  const tecnicas = tecnicasQuery.data || [];
  const alunoTecnicas = progressoQuery.data || [];

  const dominadasSet = useMemo(() => {
    const set = new Set<string>();
    alunoTecnicas.forEach((item) => {
      if (item.dominada) set.add(item.tecnica_id);
    });
    return set;
  }, [alunoTecnicas]);

  const progressoPorFaixa = useMemo((): Record<FaixaCurriculo, ProgressoFaixa> => {
    const mapa = {} as Record<FaixaCurriculo, ProgressoFaixa>;

    ORDEM_FAIXAS_CURRICULO.forEach((faixa) => {
      const daFaixa = tecnicas.filter((t) => t.faixa === faixa);
      const total = daFaixa.length;
      const dominadas = daFaixa.filter((t) => dominadasSet.has(t.id)).length;
      const percentual = total > 0 ? Math.round((dominadas / total) * 100) : 0;
      const xpPorTec = FAIXAS_CURRICULO_META[faixa].xpPorTecnica;

      mapa[faixa] = {
        faixa,
        total,
        dominadas,
        percentual,
        xpAtual: dominadas * xpPorTec,
        xpTotal: total * xpPorTec,
        concluida: total > 0 && dominadas === total,
      };
    });

    return mapa;
  }, [tecnicas, dominadasSet]);

  const totalTecnicas = tecnicas.length;
  const totalDominadas = useMemo(
    () => tecnicas.filter((t) => dominadasSet.has(t.id)).length,
    [tecnicas, dominadasSet]
  );
  const totalXP = totalDominadas * XP_POR_TECNICA;
  const maxXP = totalTecnicas * XP_POR_TECNICA;

  const badgesConquistados = useMemo(
    () => ORDEM_FAIXAS_CURRICULO.filter((f) => progressoPorFaixa[f]?.concluida),
    [progressoPorFaixa]
  );

  return {
    tecnicas,
    alunoTecnicas,
    dominadasSet,
    progressoPorFaixa,
    totalTecnicas,
    totalDominadas,
    totalXP,
    maxXP,
    badgesConquistados,
    isLoading: tecnicasQuery.isLoading || progressoQuery.isLoading,
    toggleTecnica: toggleTecnicaMutation.mutateAsync,
    isTogglingTecnica: toggleTecnicaMutation.isPending,
  };
}

export default useCurriculo;
