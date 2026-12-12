import React from 'react';
import {
  ArrowRight,
  Footprints,
  Moon,
  Sunrise,
  UserCheck,
} from 'lucide-react';
import { ExpressKitId } from '../types/taichi';
import { EXPRESS_KIT_OPTIONS } from '../utils/expressRoutines';

interface ExpressKitSectionProps {
  onSelectExpressKit: (kitId: ExpressKitId) => void;
}

const KIT_ICONS: Record<ExpressKitId, typeof Sunrise> = {
  'cuello-hombros': UserCheck,
  'energia-matinal': Sunrise,
  'calmar-mente': Moon,
  'circulacion-piernas': Footprints,
};

export const ExpressKitSection: React.FC<ExpressKitSectionProps> = ({
  onSelectExpressKit,
}) => {
  return (
    <section
      aria-labelledby="express-kit-heading"
      className="no-print space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div className="space-y-1">
          <p className="type-meta font-semibold text-[#4D7C6F]">
            Botiquín exprés · Acceso inmediato sin cuestionario
          </p>
          <h2 id="express-kit-heading" className="type-h2 text-[#1F2937]">
            ¿Qué necesitas ahora? (Sesiones Exprés de 3 min)
          </h2>
        </div>
        <p className="type-meta text-[#4B5563]">
          3 ejercicios guiados · 60 segundos cada uno
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {EXPRESS_KIT_OPTIONS.map((kit) => {
          const Icon = KIT_ICONS[kit.id];
          return (
            <button
              key={kit.id}
              type="button"
              onClick={() => onSelectExpressKit(kit.id)}
              className="group text-left bg-white hover:bg-[#EEF4F1] border border-[#E5E0D8] hover:border-[#4D7C6F] rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer min-h-[172px]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] text-[#4D7C6F] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="type-meta text-[#4B5563] tabular-nums">
                    3 min · 3 ejerc.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-[19px] font-semibold leading-snug text-[#1F2937]">
                    {kit.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[#4B5563]">
                    {kit.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E5E0D8] flex items-center justify-between gap-2 text-[#4D7C6F] font-semibold text-[15px]">
                <span className="truncate">{kit.categorySummary}</span>
                <span className="flex items-center gap-1 whitespace-nowrap shrink-0">
                  <span>Empezar</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
