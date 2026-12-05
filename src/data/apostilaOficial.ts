export interface MandamentoFaixaBranca {
  numero: number;
  titulo: string;
  descricao: string;
}

export interface PontuacaoOficialItem {
  id: string;
  nome: string;
  nomeIngles: string;
  pontos: number;
  criterio: string;
  detalhe: string;
}

export interface ConceitoFundamentalItem {
  id: string;
  titulo: string;
  resumo: string;
  topicos: string[];
}

export interface TermoDicionario {
  id: string;
  ingles: string;
  portugues: string;
  categoria: 'Posições' | 'Finalizações & Ações' | 'Partes do Corpo' | 'Vocabulário de Tatame';
  exemplo?: string;
}

export interface QuestaoQuiz {
  id: string;
  tema: string;
  pergunta: string;
  opcoes: string[];
  corretaIndex: number;
  explicacao: string;
}

export const MANDAMENTOS_FAIXA_BRANCA: MandamentoFaixaBranca[] = [
  {
    numero: 1,
    titulo: 'Nunca desista da caminhada',
    descricao: 'A faixa preta é simplesmente uma faixa branca que nunca desistiu. Constância supera talento.',
  },
  {
    numero: 2,
    titulo: 'Frequência e pontualidade no tatame',
    descricao: 'Evite faltar aos treinos sem justificativa e chegue no horário para o aquecimento e cumprimento inicial.',
  },
  {
    numero: 3,
    titulo: 'Deixe o ego do lado de fora',
    descricao: 'No treino não existe derrota: ou você finaliza ou você aprende uma brecha para corrigir.',
  },
  {
    numero: 4,
    titulo: 'Respeito absoluto à hierarquia',
    descricao: 'Respeite o Mestre, os faixas graduados e todos os irmãos de treino, dentro e fora da academia.',
  },
  {
    numero: 5,
    titulo: 'Higiene e kimono sempre limpo',
    descricao: 'Lave o kimono após todo treino, mantenha unhas curtas, cabelos presos e jamais pise descalço fora do tatame.',
  },
  {
    numero: 6,
    titulo: 'Cumprimente com "Oss!"',
    descricao: 'Saúde o tatame ao entrar e sair, e cumprimente seu parceiro antes e depois de cada combate.',
  },
  {
    numero: 7,
    titulo: 'Bata antes de se machucar',
    descricao: 'Reconhecer uma finalização encaixada e dar os três tapinhas preserva suas articulações e sua longevidade no esporte.',
  },
  {
    numero: 8,
    titulo: 'Técnica acima da força bruta',
    descricao: 'Não tente compensar falta de técnica com explosão descontrolada; confie na alavanca, base e postura.',
  },
  {
    numero: 9,
    titulo: 'Aprenda a sobreviver e defender primeiro',
    descricao: 'Antes de buscar finalizações mirabolantes, domine postura, fuga de quadril, reposição e defesas básicas.',
  },
  {
    numero: 10,
    titulo: 'Não dê aula para outro iniciante',
    descricao: 'Evite ensinar posições que ainda está aprendendo. Em caso de dúvida, chame sempre o Prof. Rogério.',
  },
  {
    numero: 11,
    titulo: 'Silêncio e foco durante a explicação',
    descricao: 'Observe cada detalhe da pegada, quadril e pressão quando o professor estiver demonstrando a técnica.',
  },
  {
    numero: 12,
    titulo: 'Controle a respiração',
    descricao: 'O pânico consome seu gás. Respire pelo nariz, mantenha a calma em posições desfavoráveis e pense na saída.',
  },
  {
    numero: 13,
    titulo: 'Zele pelo seu parceiro de treino',
    descricao: 'Sem parceiros saudáveis não há treino. Encaixe chaves e estrangulamentos com controle, dando tempo para o colega bater.',
  },
  {
    numero: 14,
    titulo: 'Valorize o aprendizado dos fundamentos',
    descricao: 'Rolamentos, fugas de quadril e pegadas são a fundação de todo o seu Jiu-Jitsu até a faixa preta.',
  },
  {
    numero: 15,
    titulo: 'Honre a Família Gorillaz Jiu-Jitsu',
    descricao: 'Leve disciplina, humildade, lealdade e caráter para sua família, trabalho e vida cotidiana.',
  },
];

export const PONTUACAO_OFICIAL: PontuacaoOficialItem[] = [
  {
    id: 'queda',
    nome: 'Queda',
    nomeIngles: 'Takedown',
    pontos: 2,
    criterio: 'Estabilizar o oponente de costas ou de lado no solo por 3 segundos.',
    detalhe: 'Quando o atleta projeta o adversário partindo de ambos de pé e mantém domínio por 3s.',
  },
  {
    id: 'raspagem',
    nome: 'Raspagem',
    nomeIngles: 'Sweep',
    pontos: 2,
    criterio: 'Partir da guarda (por baixo), inverter o oponente e estabilizar por cima por 3 segundos.',
    detalhe: 'Só é válida quando o atleta de baixo está usando a guarda (com pernas envolvendo ou controlando o oponente).',
  },
  {
    id: 'joelho_barriga',
    nome: 'Joelho na Barriga',
    nomeIngles: 'Knee on Belly',
    pontos: 2,
    criterio: 'Apoiar o joelho no abdômen/tórax mantendo a outra perna flexionada e o pé no chão por 3 segundos.',
    detalhe: 'Exige controle de gola/manga ou quadril sem apoiar o outro joelho no tatame.',
  },
  {
    id: 'passagem',
    nome: 'Passagem de Guarda',
    nomeIngles: 'Guard Pass',
    pontos: 3,
    criterio: 'Superar as pernas do guardeiro e estabilizar o domínio lateral (100kg) ou Norte-Sul por 3 segundos.',
    detalhe: 'O passador precisa controlar o tronco/ombros do adversário de costas ou de lado no solo.',
  },
  {
    id: 'montada',
    nome: 'Montada',
    nomeIngles: 'Mount',
    pontos: 4,
    criterio: 'Sentar sobre o tronco com joelhos e pés no chão (ou montada pelas costas) e estabilizar por 3 segundos.',
    detalhe: 'Também conta 4 pontos na montada técnica ou com o adversário de lado (montada lateral alta).',
  },
  {
    id: 'costas',
    nome: 'Pegada pelas Costas',
    nomeIngles: 'Back Control',
    pontos: 4,
    criterio: 'Controlar as costas do adversário com os dois calcanhares (ganchos) encaixados na parte interna das coxas por 3 segundos.',
    detalhe: 'Os pés não podem estar cruzados por baixo; exige domínio seguro das costas.',
  },
];

export const CONCEITOS_FUNDAMENTAIS: ConceitoFundamentalItem[] = [
  {
    id: 'guarda',
    titulo: 'Guarda Fechada & Guarda Aberta',
    resumo: 'A guarda é o sistema de controle pelas pernas que permite atacar ou raspar mesmo estando por baixo.',
    topicos: [
      'Guarda Fechada: tornozelos cruzados nas costas do oponente, quebrando a postura para atacar estrangulamentos, arm-locks e raspagens.',
      'Guarda Aberta: pernas soltas criando ganchos e alavancas à distância (Aranha, De La Riva, Laço, Borboleta, Guarda X).',
      'Meia Guarda: o guardeiro prende apenas uma das pernas do passador entre as suas.',
    ],
  },
  {
    id: 'finalizacao',
    titulo: 'Finalização & Critérios de Decisão',
    resumo: 'A finalização encerra imediatamente a luta por desistência física ou verbal.',
    topicos: [
      'Desistência: três tapinhas no corpo do adversário ou no tatame, ou gritando/falando "Para" / "Bateu".',
      'Vantagem: concedida quando o atleta quase completa uma posição pontuável (ex.: montada sem estabilizar 3s) ou encaixa ataque real de finalização.',
      'As 5 Formas de Decisão (IBJJF): (1) Desistência/Finalização, (2) Interrupção Médica/Árbitro, (3) Desclassificação, (4) Contagem de Pontos/Vantagens/Punições, (5) Decisão do Árbitro (ou sorteio em casos específicos).',
    ],
  },
  {
    id: 'proibidos',
    titulo: 'Golpes Proibidos & Faltas (IBJJF)',
    resumo: 'Regras rigorosas protegem a integridade física do atleta em treinos e campeonatos.',
    topicos: [
      'Faltas Graves / Desclassificação Imediata: Bate-estaca (Slam), chave de cervical sem estrangulamento, tesoura no joelho (Kani Basami), torção de joelho para dentro (Knee Reaping), chave de calcanhar (Heel Hook no kimono), fugir da área com golpe encaixado e desrespeito ao árbitro.',
      'Restrições da Faixa Branca: Proibidas chaves de pé/tornozelo (botinha), mão de vaca, chave de bíceps, chave de panturrilha, chave de joelho e puxar a cabeça no triângulo.',
      'Faltas Leves / Punições: Puxar para a guarda sem ter pegada no kimono, amarrar a luta (falta de combatividade), colocar dedos dentro da manga ou barra da calça, e sair voluntariamente da área de luta.',
    ],
  },
];

export const DICIONARIO_BJJ: TermoDicionario[] = [
  // Posições
  { id: 'd1', ingles: 'Closed Guard', portugues: 'Guarda Fechada', categoria: 'Posições', exemplo: 'Tornozelos cruzados controlando o quadril do oponente.' },
  { id: 'd2', ingles: 'Open Guard', portugues: 'Guarda Aberta', categoria: 'Posições', exemplo: 'Controle à distância com pés no bíceps, quadril ou lapela.' },
  { id: 'd3', ingles: 'Half Guard', portugues: 'Meia Guarda', categoria: 'Posições', exemplo: 'Prender uma perna do adversário entre as suas.' },
  { id: 'd4', ingles: 'Spider Guard', portugues: 'Guarda Aranha', categoria: 'Posições', exemplo: 'Pegada nas mangas com os pés nos bíceps.' },
  { id: 'd5', ingles: 'Butterfly Guard', portugues: 'Guarda Borboleta', categoria: 'Posições', exemplo: 'Sentado com os dois ganchos internos nas coxas do adversário.' },
  { id: 'd6', ingles: 'X-Guard', portugues: 'Guarda X', categoria: 'Posições', exemplo: 'Pernas cruzadas em X sob a perna do oponente em pé.' },
  { id: 'd7', ingles: 'Side Control', portugues: 'Cem Quilos (100kg)', categoria: 'Posições', exemplo: 'Domínio lateral peito com peito após passar a guarda.' },
  { id: 'd8', ingles: 'Mount', portugues: 'Montada', categoria: 'Posições', exemplo: 'Sentado sobre o tronco do adversário (4 pontos).' },
  { id: 'd9', ingles: 'Back Control / Back Mount', portugues: 'Pegada pelas Costas', categoria: 'Posições', exemplo: 'Controle dorsal com os dois ganchos encaixados (4 pontos).' },
  { id: 'd10', ingles: 'Knee on Belly', portugues: 'Joelho na Barriga', categoria: 'Posições', exemplo: 'Pressão com joelho no abdômen do adversário (2 pontos).' },
  { id: 'd11', ingles: 'North-South', portugues: 'Norte-Sul', categoria: 'Posições', exemplo: 'Controle invertido cabeça-quadril sobre o oponente.' },
  { id: 'd12', ingles: 'Turtle Position', portugues: 'Quatro Apoios (Tartaruga)', categoria: 'Posições', exemplo: 'Posição defensiva de joelhos e cotovelos fechados.' },

  // Finalizações & Ações
  { id: 'd13', ingles: 'Takedown', portugues: 'Queda', categoria: 'Finalizações & Ações', exemplo: 'Projetar o oponente ao solo (2 pontos).' },
  { id: 'd14', ingles: 'Sweep', portugues: 'Raspagem', categoria: 'Finalizações & Ações', exemplo: 'Inverter de baixo da guarda para cima (2 pontos).' },
  { id: 'd15', ingles: 'Guard Pass', portugues: 'Passagem de Guarda', categoria: 'Finalizações & Ações', exemplo: 'Ultrapassar as pernas e estabilizar lateralmente (3 pontos).' },
  { id: 'd16', ingles: 'Submission', portugues: 'Finalização', categoria: 'Finalizações & Ações', exemplo: 'Técnica que força o adversário a bater (desistir).' },
  { id: 'd17', ingles: 'Choke / Strangulation', portugues: 'Estrangulamento', categoria: 'Finalizações & Ações', exemplo: 'Bloqueio sanguíneo nas artérias carótidas.' },
  { id: 'd18', ingles: 'Armbar', portugues: 'Arm-lock (Chave de Braço)', categoria: 'Finalizações & Ações', exemplo: 'Hiperextensão da articulação do cotovelo.' },
  { id: 'd19', ingles: 'Triangle Choke', portugues: 'Triângulo', categoria: 'Finalizações & Ações', exemplo: 'Estrangulamento com as pernas fechando pescoço e um braço.' },
  { id: 'd20', ingles: 'Rear Naked Choke', portugues: 'Mata-Leão', categoria: 'Finalizações & Ações', exemplo: 'Estrangulamento pelas costas sem uso de lapela.' },
  { id: 'd21', ingles: 'Guillotine', portugues: 'Guilhotina', categoria: 'Finalizações & Ações', exemplo: 'Estrangulamento frontal prendendo o pescoço sob o braço.' },
  { id: 'd22', ingles: 'Ankle Lock', portugues: 'Botinha (Chave de Pé Reta)', categoria: 'Finalizações & Ações', exemplo: 'Pressão no tendão de Aquiles / tornozelo.' },
  { id: 'd23', ingles: 'Wrist Lock', portugues: 'Mão de Vaca', categoria: 'Finalizações & Ações', exemplo: 'Flexão forçada do punho.' },
  { id: 'd24', ingles: 'Hip Escape / Shrimp', portugues: 'Fuga de Quadril (Camarão)', categoria: 'Finalizações & Ações', exemplo: 'Movimento base para criar espaço e repor a guarda.' },
  { id: 'd25', ingles: 'Bridge / Upa', portugues: 'Ponte / Upa', categoria: 'Finalizações & Ações', exemplo: 'Elevação explosiva de quadril para desequilibrar na montada.' },
  { id: 'd26', ingles: 'Grip Break', portugues: 'Estouro de Pegada', categoria: 'Finalizações & Ações', exemplo: 'Romper o domínio das mãos do adversário no kimono.' },
  { id: 'd27', ingles: 'Tap Out', portugues: 'Bater / Desistir', categoria: 'Finalizações & Ações', exemplo: 'Sinalizar desistência física ou verbal.' },

  // Partes do Corpo
  { id: 'd28', ingles: 'Neck', portugues: 'Pescoço', categoria: 'Partes do Corpo' },
  { id: 'd29', ingles: 'Shoulder', portugues: 'Ombro', categoria: 'Partes do Corpo' },
  { id: 'd30', ingles: 'Elbow', portugues: 'Cotovelo', categoria: 'Partes do Corpo' },
  { id: 'd31', ingles: 'Wrist', portugues: 'Pulso / Punho', categoria: 'Partes do Corpo' },
  { id: 'd32', ingles: 'Back', portugues: 'Costas', categoria: 'Partes do Corpo' },
  { id: 'd33', ingles: 'Hip', portugues: 'Quadril', categoria: 'Partes do Corpo' },
  { id: 'd34', ingles: 'Knee', portugues: 'Joelho', categoria: 'Partes do Corpo' },
  { id: 'd35', ingles: 'Ankle', portugues: 'Tornozelo', categoria: 'Partes do Corpo' },
  { id: 'd36', ingles: 'Collar / Lapel', portugues: 'Gola / Lapela', categoria: 'Partes do Corpo', exemplo: 'Parte reforçada do kimono usada para pegadas e estrangulamentos.' },
  { id: 'd37', ingles: 'Sleeve', portugues: 'Manga do Kimono', categoria: 'Partes do Corpo' },

  // Vocabulário de Tatame
  { id: 'd38', ingles: 'Gi / Kimono', portugues: 'Kimono (Uniforme Oficial)', categoria: 'Vocabulário de Tatame' },
  { id: 'd39', ingles: 'No-Gi', portugues: 'Luta Sem Kimono (Submission)', categoria: 'Vocabulário de Tatame' },
  { id: 'd40', ingles: 'Belt / Stripe', portugues: 'Faixa / Grau', categoria: 'Vocabulário de Tatame' },
  { id: 'd41', ingles: 'Mat', portugues: 'Tatame', categoria: 'Vocabulário de Tatame' },
  { id: 'd42', ingles: 'Roll / Sparring', portugues: 'Rola (Luta de Treino)', categoria: 'Vocabulário de Tatame' },
  { id: 'd43', ingles: 'Drill', portugues: 'Repetição Técnica', categoria: 'Vocabulário de Tatame' },
  { id: 'd44', ingles: 'Referee', portugues: 'Árbitro', categoria: 'Vocabulário de Tatame' },
  { id: 'd45', ingles: 'Advantage', portugues: 'Vantagem', categoria: 'Vocabulário de Tatame' },
  { id: 'd46', ingles: 'Penalty', portugues: 'Punição / Falta', categoria: 'Vocabulário de Tatame' },
  { id: 'd47', ingles: 'Stalling', portugues: 'Falta de Combatividade (Amarrar)', categoria: 'Vocabulário de Tatame' },
  { id: 'd48', ingles: 'Posture', portugues: 'Postura', categoria: 'Vocabulário de Tatame' },
];

export const QUIZ_REGRAS_BJJ: QuestaoQuiz[] = [
  {
    id: 'q1',
    tema: 'Pontuação Oficial',
    pergunta: 'Um atleta realiza uma queda limpa (2 pts), passa a guarda do adversário e estabiliza no 100kg por 3 segundos, e logo em seguida conquista a montada por mais 3 segundos. Quantos pontos ele somou nessa sequência?',
    opcoes: ['7 pontos', '9 pontos', '8 pontos', '6 pontos'],
    corretaIndex: 1,
    explicacao: 'Queda (2 pts) + Passagem de Guarda (3 pts) + Montada (4 pts) = 9 pontos no total.',
  },
  {
    id: 'q2',
    tema: 'Estabilização & Vantagem',
    pergunta: 'Durante o combate, o atleta cai na posição de montada, mas o adversário consegue escapar com uma fuga de quadril antes de completar 3 segundos de estabilização. O que o árbitro deve marcar?',
    opcoes: [
      '4 pontos pela montada imediatamente',
      '2 pontos parciais pela tentativa',
      '1 vantagem para quem alcançou a montada',
      'Nada, pois não houve 3 segundos',
    ],
    corretaIndex: 2,
    explicacao: 'Toda posição pontuável exige 3 segundos de estabilização. Caso o adversário escape antes dos 3s, o atacante recebe 1 vantagem.',
  },
  {
    id: 'q3',
    tema: 'Faixa Diferencial',
    pergunta: 'Em competições oficiais da IBJJF, quando dois atletas entram no tatame vestindo kimonos da mesma cor (ex.: ambos de kimono branco), quem utiliza a faixa diferencial (verde e amarela) por cima da faixa?',
    opcoes: [
      'O atleta mais leve da categoria',
      'O segundo atleta chamado na súmula (ou atleta de cima na chave)',
      'Sempre o primeiro atleta a entrar no tatame',
      'Ambos os atletas usam faixa diferencial',
    ],
    corretaIndex: 1,
    explicacao: 'Quando ambos vestem kimonos da mesma cor, o segundo atleta chamado/listado utiliza a faixa diferencial verde e amarela para identificação clara pelo árbitro e placar.',
  },
  {
    id: 'q4',
    tema: 'Pontuação de Posições',
    pergunta: 'Qual das opções abaixo lista corretamente posições que valem exatamente 2 pontos cada (quando estabilizadas por 3 segundos)?',
    opcoes: [
      'Queda, Raspagem e Joelho na Barriga',
      'Passagem de Guarda, Raspagem e Joelho na Barriga',
      'Queda, Pegada pelas Costas e Raspagem',
      'Montada, Queda e Joelho na Barriga',
    ],
    corretaIndex: 0,
    explicacao: 'Queda (2 pts), Raspagem (2 pts) e Joelho na Barriga (2 pts). Passagem de Guarda vale 3 pts, e Montada/Pegada pelas Costas valem 4 pts.',
  },
  {
    id: 'q5',
    tema: 'Faltas Graves (Desclassificação)',
    pergunta: 'Qual das situações abaixo configura falta gravíssima com desclassificação imediata (DQ) do atleta em qualquer faixa?',
    opcoes: [
      'Puxar para a guarda sem realizar pegada no kimono',
      'Aplicar bate-estaca (Slam) para escapar de guarda fechada ou finalização',
      'Demorar 10 segundos para atacar na guarda fechada',
      'Sair da área de luta sem golpe encaixado',
    ],
    corretaIndex: 1,
    explicacao: 'O bate-estaca (Slam) é falta gravíssima e gera desclassificação imediata por risco à coluna cervical. Puxar sem pegada e falta de combatividade geram punições progressivas (faltas leves/médias).',
  },
  {
    id: 'q6',
    tema: 'Faltas Leves & Punições',
    pergunta: 'O que acontece quando um atleta coloca os dedos por dentro da manga ou da barra da calça do kimono do adversário, ou puxa para a guarda sem ter pegada?',
    opcoes: [
      'O árbitro interrompe e aplica uma punição (falta leve/média)',
      'O adversário ganha 4 pontos na hora',
      'A luta é encerrada por desclassificação imediata',
      'Não existe punição para pegada interna',
    ],
    corretaIndex: 0,
    explicacao: 'Colocar dedos dentro de mangas/barras ou puxar para a guarda sem pegada são infrações punidas pelo árbitro. A 1ª e 2ª punição são advertências/vantagens ao oponente; a 3ª dá 2 pts ao oponente; e a 4ª desclassifica.',
  },
  {
    id: 'q7',
    tema: 'As 5 Formas de Decisão de Luta',
    pergunta: 'Segundo as regras oficiais do Jiu-Jitsu (IBJJF), quais são as 5 formas de decisão de uma luta?',
    opcoes: [
      'Desistência, Interrupção Médica/Árbitro, Desclassificação, Contagem de Pontos e Decisão do Árbitro (ou Sorteio)',
      'Nocaute, Pontos, Vantagem, Tempo de Tatame e Torcida',
      'Finalização, Raspagem, Passagem, Empate e Prorrogação',
      'Tap, Punição, Empate Técnico, Golden Score e W.O.',
    ],
    corretaIndex: 0,
    explicacao: 'As 5 formas oficiais de decisão são: (1) Desistência/Finalização, (2) Interrupção Médica ou do Árbitro, (3) Desclassificação, (4) Contagem de Pontos/Vantagens/Punições, (5) Decisão do Árbitro (em caso de empate total).',
  },
  {
    id: 'q8',
    tema: 'Golpes Proibidos na Faixa Branca',
    pergunta: 'Qual destes golpes NÃO é permitido na categoria Adulto Faixa Branca em campeonatos oficiais de kimono?',
    opcoes: [
      'Arm-lock da guarda fechada',
      'Triângulo e Kimura',
      'Mão de vaca (Wrist Lock) e Botinha (Chave de Pé Reta)',
      'Estrangulamento cruzado na gola e Mata-leão',
    ],
    corretaIndex: 2,
    explicacao: 'Na faixa branca são proibidos ataques como mão de vaca, botinha (chave de pé), chave de bíceps, chave de panturrilha e omoplata aplicada de forma a forçar a cervical.',
  },
  {
    id: 'q9',
    tema: 'Pegada pelas Costas',
    pergunta: 'Para o árbitro conceder os 4 pontos da Pegada pelas Costas (Back Control), qual requisito técnico é indispensável durante os 3 segundos?',
    opcoes: [
      'Cruzar os dois pés na frente do abdômen do adversário',
      'Manter os dois calcanhares (ganchos) encaixados na parte interna das coxas, sem cruzar os pés',
      'Apenas abraçar a cintura por trás enquanto o adversário está em pé',
      'Colocar apenas um gancho e segurar a barra da calça',
    ],
    corretaIndex: 1,
    explicacao: 'Para validar os 4 pontos nas costas, os dois ganchos precisam estar na parte interna das coxas do adversário (sem cruzar os pés/triângulo fechado no corpo em algumas variações) com domínio por 3 segundos.',
  },
  {
    id: 'q10',
    tema: 'Fuga com Finalização Encaixada',
    pergunta: 'Se um atleta estiver com um arm-lock ou triângulo encaixado e o adversário deliberadamente fugir para fora da área de luta para escapar do golpe, qual é a decisão do árbitro?',
    opcoes: [
      'Reinicia a luta de pé no centro com 1 vantagem apenas',
      'Desclassificação imediata de quem fugiu da área de luta',
      'Dá apenas uma advertência verbal',
      'Reinicia na guarda fechada sem punições',
    ],
    corretaIndex: 1,
    explicacao: 'Fugir deliberadamente da área de luta quando uma finalização está encaixada é falta grave passível de desclassificação imediata.',
  },
];
