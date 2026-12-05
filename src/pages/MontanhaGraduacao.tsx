import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useAlunos } from '../hooks/useAlunos';
import { GraduacaoMountainMap } from '../components/GraduacaoMountainMap';
import { FaixaBJJ } from '../types/database';
import { ArrowLeft, BookOpen, Users } from 'lucide-react';

export const MontanhaGraduacao: React.FC = () => {
  const { isAdmin, alunoData: authAlunoData } = useAuth();
  const { useAlunoById } = useAlunos();
  const { data: freshAluno } = useAlunoById(isAdmin ? undefined : authAlunoData?.id);
  const currentAluno = freshAluno || authAlunoData;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 md:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isAdmin ? '/admin' : '/aluno'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isAdmin ? 'Voltar ao Painel do Professor' : 'Voltar ao Meu Painel'}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/aluno/apostila"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] shadow-red-glow transition"
          >
            <BookOpen className="w-4 h-4" />
            <span>Apostila & Quiz</span>
          </Link>

          {isAdmin && (
            <Link
              to="/admin/alunos"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] transition"
            >
              <Users className="w-4 h-4 text-red-500" />
              <span>Avaliar Alunos</span>
            </Link>
          )}
        </div>
      </div>

      <GraduacaoMountainMap
        alunoId={isAdmin ? undefined : currentAluno?.id}
        faixaAtual={(currentAluno?.faixa_atual as FaixaBJJ) || 'branca'}
        graus={currentAluno?.graus || 0}
        dataInicio={currentAluno?.data_inicio}
        totalTreinos={currentAluno?.total_treinos}
        isProfessorView={isAdmin}
      />
    </div>
  );
};

export default MontanhaGraduacao;
