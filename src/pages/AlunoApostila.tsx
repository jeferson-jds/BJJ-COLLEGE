import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MANDAMENTOS_FAIXA_BRANCA,
  PONTUACAO_OFICIAL,
  CONCEITOS_FUNDAMENTAIS,
  DICIONARIO_BJJ,
  QUIZ_REGRAS_BJJ,
  TermoDicionario,
} from '../data/apostilaOficial';
import {
  BookOpen,
  ScrollText,
  Trophy,
  Languages,
  BrainCircuit,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldAlert,
  ArrowLeft,
  Sparkles,
  Award,
  ChevronRight,
} from 'lucide-react';

type AbaApostila = 'mandamentos' | 'pontuacao' | 'dicionario' | 'quiz';

export const AlunoApostila: React.FC = () => {
  const [abaAtiva, setAbaAtiva] = useState<AbaApostila>('mandamentos');

  // Dicionário state
  const [buscaDict, setBuscaDict] = useState('');
  const [catDict, setCatDict] = useState<string>('Todas');

  // Quiz state
  const [questaoAtualIdx, setQuestaoAtualIdx] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, number>>({});
  const [quizFinalizado, setQuizFinalizado] = useState(false);

  const termosFiltrados = useMemo(() => {
    const termo = buscaDict.toLowerCase().trim();
    return DICIONARIO_BJJ.filter((item: TermoDicionario) => {
      const matchCat = catDict === 'Todas' || item.categoria === catDict;
      const matchTexto =
        !termo ||
        item.ingles.toLowerCase().includes(termo) ||
        item.portugues.toLowerCase().includes(termo) ||
        (item.exemplo && item.exemplo.toLowerCase().includes(termo));
      return matchCat && matchTexto;
    });
  }, [buscaDict, catDict]);

  // Quiz helpers
  const questaoAtual = QUIZ_REGRAS_BJJ[questaoAtualIdx];
  const respostaSelecionada = questaoAtual ? respostas[questaoAtual.id] : undefined;
  const jaRespondeuAtual = respostaSelecionada !== undefined;

  const acertosTotais = useMemo(() => {
    return QUIZ_REGRAS_BJJ.reduce((acc, q) => {
      return respostas[q.id] === q.corretaIndex ? acc + 1 : acc;
    }, 0);
  }, [respostas]);

  const totalRespondidas = Object.keys(respostas).length;
  const percentualQuiz = Math.round((acertosTotais / QUIZ_REGRAS_BJJ.length) * 100);

  const handleSelecionarOpcao = (opcaoIdx: number) => {
    if (!questaoAtual || jaRespondeuAtual) return;
    setRespostas((prev) => ({
      ...prev,
      [questaoAtual.id]: opcaoIdx,
    }));
  };

  const handleProximaQuestao = () => {
    if (questaoAtualIdx < QUIZ_REGRAS_BJJ.length - 1) {
      setQuestaoAtualIdx((prev) => prev + 1);
    } else {
      setQuizFinalizado(true);
    }
  };

  const handleReiniciarQuiz = () => {
    setRespostas({});
    setQuestaoAtualIdx(0);
    setQuizFinalizado(false);
  };

  const abas: { id: AbaApostila; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'mandamentos', label: '15 Mandamentos', icon: ScrollText },
    { id: 'pontuacao', label: 'Fundamentos & Regras', icon: Trophy },
    { id: 'dicionario', label: 'Dicionário BJJ', icon: Languages },
    { id: 'quiz', label: 'Simulado Quiz', icon: BrainCircuit },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24 md:pb-8">
      {/* Header da Apostila */}
      <div className="bg-[#141414] rounded-3xl border border-red-900/40 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Link
                to="/aluno"
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-400 hover:text-white transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Painel</span>
              </Link>
              <span className="text-neutral-700">•</span>
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/40">
                APOSTILA OFICIAL GORILLAZ
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-red-glow shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white font-['Oswald',sans-serif]">
                  Apostila do Guerreiro & Simulado de Regras
                </h1>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Estude a doutrina do tatame, pontuação IBJJF, vocabulário técnico e teste seus conhecimentos.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0f0f0f] border border-neutral-800 rounded-2xl px-4 py-3 flex items-center gap-3 self-start md:self-auto">
            <Award className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                Simulado de Regras
              </span>
              <span className="text-xs font-bold text-white font-mono">
                {acertosTotais}/{QUIZ_REGRAS_BJJ.length} acertos ({percentualQuiz}%)
              </span>
            </div>
          </div>
        </div>

        {/* Navegação entre as 4 seções */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6 pt-5 border-t border-neutral-800">
          {abas.map((aba) => {
            const Icon = aba.icon;
            const active = abaAtiva === aba.id;
            return (
              <button
                key={aba.id}
                type="button"
                onClick={() => setAbaAtiva(aba.id)}
                className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] transition-all cursor-pointer border ${
                  active
                    ? 'bg-red-600 text-white border-red-500 shadow-red-glow'
                    : 'bg-[#0f0f0f] text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-red-500'}`} />
                <span>{aba.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ABA 1: OS 15 MANDAMENTOS DO FAIXA BRANCA */}
      {abaAtiva === 'mandamentos' && (
        <section className="space-y-4 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold uppercase font-['Oswald',sans-serif] text-white tracking-wide">
                Os 15 Mandamentos do Faixa Branca
              </h2>
              <p className="text-xs text-neutral-400">
                Código de conduta fundamental para evoluir com segurança, respeito e longevidade na Família Gorillaz.
              </p>
            </div>
            <span className="text-xs font-mono text-red-400 bg-red-950/40 border border-red-900/40 px-3 py-1 rounded-full self-start sm:self-auto">
              15 Princípios Essenciais
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {MANDAMENTOS_FAIXA_BRANCA.map((item) => (
              <div
                key={item.numero}
                className="bg-[#141414] p-5 rounded-2xl border border-neutral-800 hover:border-red-600/50 transition-all shadow-lg flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-600/15 border border-red-600/40 text-red-400 font-['Oswald',sans-serif] font-bold text-base flex items-center justify-center shrink-0">
                    {String(item.numero).padStart(2, '0')}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase font-['Oswald',sans-serif] tracking-wide">
                      {item.titulo}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                      {item.descricao}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ABA 2: FUNDAMENTOS & PONTUAÇÃO OFICIAL */}
      {abaAtiva === 'pontuacao' && (
        <section className="space-y-6 animate-fade-in">
          {/* Tabela de Pontuação */}
          <div className="bg-[#141414] p-6 rounded-2xl border border-neutral-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-800">
              <div>
                <h2 className="text-xl font-bold uppercase font-['Oswald',sans-serif] text-white tracking-wide">
                  Pontuação Oficial de Competição (IBJJF)
                </h2>
                <p className="text-xs text-neutral-400">
                  Regra de ouro: toda posição pontuável exige domínio e estabilização mínima de <strong>3 segundos</strong>.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full self-start sm:self-auto">
                Estabilização: 3 segundos
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PONTUACAO_OFICIAL.map((pos) => (
                <div
                  key={pos.id}
                  className="bg-[#0f0f0f] p-4 rounded-2xl border border-neutral-800 hover:border-red-600/50 transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-white font-['Oswald',sans-serif] uppercase">
                        {pos.nome}
                      </h3>
                      <span className="text-[11px] font-mono text-neutral-500">
                        {pos.nomeIngles}
                      </span>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-red-600 text-white font-['Oswald',sans-serif] font-bold text-lg shadow-red-glow shrink-0">
                      {pos.pontos} PTS
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-neutral-200 leading-relaxed">
                    {pos.criterio}
                  </p>
                  <p className="text-[11px] text-neutral-400 leading-relaxed border-t border-neutral-800/80 pt-2">
                    {pos.detalhe}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Conceitos Fundamentais, Guarda, Finalização & Golpes Proibidos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {CONCEITOS_FUNDAMENTAIS.map((bloco, idx) => (
              <div
                key={bloco.id}
                className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
                  idx === 2
                    ? 'bg-red-950/20 border-red-900/50'
                    : 'bg-[#141414] border-neutral-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {idx === 2 ? (
                    <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                  )}
                  <h3 className="text-base font-bold uppercase font-['Oswald',sans-serif] text-white tracking-wide">
                    {bloco.titulo}
                  </h3>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed">{bloco.resumo}</p>

                <ul className="space-y-2.5 pt-2 border-t border-neutral-800/80">
                  {bloco.topicos.map((topico, tIdx) => (
                    <li key={tIdx} className="text-xs text-neutral-400 leading-relaxed flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <span>{topico}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ABA 3: DICIONÁRIO BJJ (INGLÊS / PORTUGUÊS) */}
      {abaAtiva === 'dicionario' && (
        <section className="bg-[#141414] p-6 rounded-2xl border border-neutral-800 shadow-xl space-y-5 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
            <div>
              <h2 className="text-xl font-bold uppercase font-['Oswald',sans-serif] text-white tracking-wide">
                Dicionário BJJ • Inglês & Português
              </h2>
              <p className="text-xs text-neutral-400">
                Pesquisa rápida de posições, finalizações, partes do corpo e vocabulário de tatame.
              </p>
            </div>
            <span className="text-xs font-mono text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800 self-start sm:self-auto">
              {termosFiltrados.length} termos encontrados
            </span>
          </div>

          {/* Barra de Busca e Filtro */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={buscaDict}
                onChange={(e) => setBuscaDict(e.target.value)}
                placeholder="Buscar termo em português ou inglês (ex: Sweep, Triângulo, Hip, Guarda)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-700 bg-[#0f0f0f] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-red-500"
              />
            </div>

            <select
              value={catDict}
              onChange={(e) => setCatDict(e.target.value)}
              className="py-2.5 px-3 rounded-xl border border-neutral-700 bg-[#0f0f0f] text-xs font-semibold text-white focus:outline-none focus:border-red-500"
            >
              <option value="Todas">Todas as Categorias</option>
              <option value="Posições">Posições</option>
              <option value="Finalizações & Ações">Finalizações & Ações</option>
              <option value="Partes do Corpo">Partes do Corpo</option>
              <option value="Vocabulário de Tatame">Vocabulário de Tatame</option>
            </select>
          </div>

          {termosFiltrados.length === 0 ? (
            <div className="p-8 text-center text-xs text-neutral-400 bg-[#0f0f0f] rounded-xl border border-neutral-800">
              Nenhum termo encontrado para "{buscaDict}". Tente buscar outra palavra.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {termosFiltrados.map((termo) => (
                <div
                  key={termo.id}
                  className="p-4 rounded-xl bg-[#0f0f0f] border border-neutral-800 hover:border-red-600/40 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-950/60 text-red-400 border border-red-900/40">
                      {termo.categoria}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white pt-1">{termo.portugues}</h3>
                  <p className="text-xs font-mono text-amber-400 font-semibold">
                    EN: {termo.ingles}
                  </p>
                  {termo.exemplo && (
                    <p className="text-[11px] text-neutral-400 pt-1 leading-relaxed">
                      {termo.exemplo}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ABA 4: SIMULADO DE REGRAS (QUIZ GAMIFICADO) */}
      {abaAtiva === 'quiz' && (
        <section className="bg-[#141414] p-6 sm:p-8 rounded-2xl border border-neutral-800 shadow-xl space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800">
            <div>
              <h2 className="text-xl font-bold uppercase font-['Oswald',sans-serif] text-white tracking-wide">
                Simulado Oficial de Regras • Quiz Gamificado
              </h2>
              <p className="text-xs text-neutral-400">
                Pontuação de posições, faixa diferencial, estabilização, faltas graves/leves e as 5 formas de decisão.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-mono font-bold text-emerald-400">
                Pontuação: {acertosTotais * 100} pts ({acertosTotais}/{QUIZ_REGRAS_BJJ.length})
              </span>
              <button
                type="button"
                onClick={handleReiniciarQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-semibold text-neutral-300 border border-neutral-700 cursor-pointer transition"
              >
                <RotateCcw className="w-3.5 h-3.5 text-red-500" />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>

          {/* Barra de Progresso do Quiz */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-neutral-400 font-mono">
              <span>
                Questão {quizFinalizado ? QUIZ_REGRAS_BJJ.length : questaoAtualIdx + 1} de{' '}
                {QUIZ_REGRAS_BJJ.length}
              </span>
              <span>{totalRespondidas} respondidas</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-neutral-900 border border-neutral-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-amber-400 transition-all duration-300"
                style={{
                  width: `${Math.round((totalRespondidas / QUIZ_REGRAS_BJJ.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {quizFinalizado ? (
            <div className="bg-[#0f0f0f] p-6 sm:p-8 rounded-2xl border border-neutral-800 text-center space-y-5">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/20 to-red-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Trophy className="w-8 h-8" />
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-widest text-red-500">
                  RESULTADO DO SIMULADO
                </span>
                <h3 className="text-3xl font-bold font-['Oswald',sans-serif] uppercase text-white mt-1">
                  {acertosTotais} de {QUIZ_REGRAS_BJJ.length} Acertos ({percentualQuiz}%)
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-2 max-w-lg mx-auto">
                  {percentualQuiz >= 80
                    ? 'Excelente desempenho! Você domina as regras oficiais de arbitragem e está pronto para competir pela Família Gorillaz.'
                    : percentualQuiz >= 50
                    ? 'Bom progresso! Revise os pontos de atenção na aba Fundamentos & Regras e tente alcançar 100%.'
                    : 'Continue estudando a apostila oficial! Leia atentamente as pontuações e faltas e refaça o simulado.'}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReiniciarQuiz}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] shadow-red-glow cursor-pointer transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Refazer Simulado</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAbaAtiva('pontuacao')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] cursor-pointer transition"
                >
                  <BookOpen className="w-4 h-4 text-red-500" />
                  <span>Revisar Regras</span>
                </button>
              </div>
            </div>
          ) : (
            questaoAtual && (
              <div className="bg-[#0f0f0f] p-5 sm:p-6 rounded-2xl border border-neutral-800 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-red-950/60 text-red-400 border border-red-800/40">
                    {questaoAtual.tema}
                  </span>
                  <span className="text-xs font-mono text-neutral-500">
                    Questão {questaoAtualIdx + 1}/{QUIZ_REGRAS_BJJ.length}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {questaoAtual.pergunta}
                </h3>

                <div className="space-y-2.5">
                  {questaoAtual.opcoes.map((opcao, idx) => {
                    const isSelected = respostaSelecionada === idx;
                    const isCorrect = idx === questaoAtual.corretaIndex;

                    let cardStyle =
                      'bg-[#141414] border-neutral-800 hover:border-neutral-600 text-neutral-200';
                    if (jaRespondeuAtual) {
                      if (isCorrect) {
                        cardStyle =
                          'bg-emerald-950/40 border-emerald-500 text-emerald-200 font-semibold';
                      } else if (isSelected && !isCorrect) {
                        cardStyle = 'bg-red-950/40 border-red-500 text-red-200';
                      } else {
                        cardStyle = 'bg-[#121212] border-neutral-800/60 text-neutral-500 opacity-70';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={jaRespondeuAtual}
                        onClick={() => handleSelecionarOpcao(idx)}
                        className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${
                          !jaRespondeuAtual ? 'cursor-pointer' : 'cursor-default'
                        } ${cardStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-black/40 border border-neutral-700 flex items-center justify-center text-xs font-mono font-bold shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opcao}</span>
                        </div>

                        {jaRespondeuAtual && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        )}
                        {jaRespondeuAtual && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explicação Instantânea */}
                {jaRespondeuAtual && (
                  <div className="p-4 rounded-xl bg-black/50 border border-neutral-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          respostaSelecionada === questaoAtual.corretaIndex
                            ? 'text-emerald-400'
                            : 'text-red-400'
                        }`}
                      >
                        {respostaSelecionada === questaoAtual.corretaIndex
                          ? 'Resposta Correta! +100 pts'
                          : 'Resposta Incorreta — Atenção à Regra'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {questaoAtual.explicacao}
                    </p>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleProximaQuestao}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider font-['Oswald',sans-serif] shadow-red-glow cursor-pointer transition"
                      >
                        <span>
                          {questaoAtualIdx < QUIZ_REGRAS_BJJ.length - 1
                            ? 'Próxima Questão'
                            : 'Ver Resultado Final'}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </section>
      )}
    </div>
  );
};

export default AlunoApostila;
