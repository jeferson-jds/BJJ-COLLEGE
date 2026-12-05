import React from 'react';
import { ACADEMIA_INFO } from '../types/database';
import { MapPin, Phone, ShieldCheck, Building2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-neutral-800/90 bg-[#080808] text-neutral-400 pb-20 md:pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-white font-['Oswald',sans-serif]">
                <ShieldCheck className="w-4 h-4 text-red-500" />
                {ACADEMIA_INFO.nome}
              </span>
              <span className="text-[11px] font-mono text-neutral-500 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-red-500/80" />
                CNPJ: {ACADEMIA_INFO.cnpj}
              </span>
            </div>

            <p className="text-xs text-neutral-400 flex items-start sm:items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5 sm:mt-0" />
              <span>{ACADEMIA_INFO.endereco}</span>
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1 text-xs">
            <div className="flex items-center gap-1.5 text-neutral-200 font-mono font-semibold">
              <Phone className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>Tel: {ACADEMIA_INFO.telefones}</span>
            </div>
            <p className="text-[11px] text-neutral-500">
              {ACADEMIA_INFO.marca} • Sistema Oficial de Gestão & Graduação
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
