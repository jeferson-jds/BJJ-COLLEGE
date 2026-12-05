import { FaixaBJJ, FaixaCurriculo } from '../types/database';

export interface FaixaCurriculoMeta {
  key: FaixaCurriculo;
  label: string;
  badgeTitle: string;
  colorHex: string;
  badgeBgClass: string;
  badgeBorderClass: string;
  badgeTextClass: string;
  xpPorTecnica: number;
}

export const ORDEM_FAIXAS_CURRICULO: FaixaCurriculo[] = [
  'cinza_amarela',
  'laranja',
  'verde',
  'azul',
  'roxa',
  'marrom',
  'preta',
];

export const FAIXAS_CURRICULO_META: Record<FaixaCurriculo, FaixaCurriculoMeta> = {
  cinza_amarela: {
    key: 'cinza_amarela',
    label: 'Cinza / Amarela',
    badgeTitle: 'Guardião da Base',
    colorHex: '#fbbf24',
    badgeBgClass: 'bg-amber-500/15',
    badgeBorderClass: 'border-amber-400/50',
    badgeTextClass: 'text-amber-300',
    xpPorTecnica: 50,
  },
  laranja: {
    key: 'laranja',
    label: 'Laranja',
    badgeTitle: 'Guerreiro em Ascensão',
    colorHex: '#f97316',
    badgeBgClass: 'bg-orange-500/15',
    badgeBorderClass: 'border-orange-500/50',
    badgeTextClass: 'text-orange-300',
    xpPorTecnica: 50,
  },
  verde: {
    key: 'verde',
    label: 'Verde',
    badgeTitle: 'Escudeiro da Técnica',
    colorHex: '#16a34a',
    badgeBgClass: 'bg-emerald-500/15',
    badgeBorderClass: 'border-emerald-500/50',
    badgeTextClass: 'text-emerald-300',
    xpPorTecnica: 50,
  },
  azul: {
    key: 'azul',
    label: 'Azul',
    badgeTitle: 'Desbravador Técnico',
    colorHex: '#2563eb',
    badgeBgClass: 'bg-blue-500/15',
    badgeBorderClass: 'border-blue-500/50',
    badgeTextClass: 'text-blue-300',
    xpPorTecnica: 50,
  },
  roxa: {
    key: 'roxa',
    label: 'Roxa',
    badgeTitle: 'Estrategista do Tatame',
    colorHex: '#7c3aed',
    badgeBgClass: 'bg-purple-500/15',
    badgeBorderClass: 'border-purple-500/50',
    badgeTextClass: 'text-purple-300',
    xpPorTecnica: 50,
  },
  marrom: {
    key: 'marrom',
    label: 'Marrom',
    badgeTitle: 'Lapidador da Arte Suave',
    colorHex: '#b45309',
    badgeBgClass: 'bg-amber-800/25',
    badgeBorderClass: 'border-amber-700/60',
    badgeTextClass: 'text-amber-200',
    xpPorTecnica: 50,
  },
  preta: {
    key: 'preta',
    label: 'Preta',
    badgeTitle: 'Mestre Família Gorillaz',
    colorHex: '#dc2626',
    badgeBgClass: 'bg-red-600/20',
    badgeBorderClass: 'border-red-500/60',
    badgeTextClass: 'text-red-300',
    xpPorTecnica: 50,
  },
};

export function getProximaFaixaCurriculo(faixaAtual?: FaixaBJJ | string | null): FaixaCurriculo {
  switch (faixaAtual) {
    case 'branca':
    case 'cinza':
      return 'cinza_amarela';
    case 'amarela':
      return 'laranja';
    case 'laranja':
      return 'verde';
    case 'verde':
      return 'azul';
    case 'azul':
      return 'roxa';
    case 'roxa':
      return 'marrom';
    case 'marrom':
    case 'preta':
    case 'coral':
    case 'vermelha_branca':
    case 'vermelha':
      return 'preta';
    default:
      return 'cinza_amarela';
  }
}

export function getFaixaCurriculoInicial(faixaAtual?: FaixaBJJ | null): FaixaCurriculo {
  return getProximaFaixaCurriculo(faixaAtual);
}
