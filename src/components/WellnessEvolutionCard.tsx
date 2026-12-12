import React from 'react';
import { BarChart3, TrendingDown } from 'lucide-react';
import { WellnessCheckRecord } from '../types/taichi';
import { MOOD_LABELS } from './WellnessCheckForm';

interface WellnessEvolutionCardProps {
  records: WellnessCheckRecord[];
}

function formatShortDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

export const WellnessEvolutionCard: React.FC<WellnessEvolutionCardProps> = ({
  records,
}) => {
  // Show up to the 7 most recent records in chronological order (left -> right)
  const recent = records.slice(0, 7).reverse();

  const pairedRecords = records.filter((r) => Boolean(r.before));
  const avgDrop =
    pairedRecords.length > 0
      ? pairedRecords.reduce(
          (sum, r) => sum + ((r.before?.stiffness ?? r.after.stiffness) - r.after.stiffness),
          0
        ) / pairedRecords.length
      : null;

  const latest = records[0];

  return (
    <div className="no-print pt-6 border-t border-[#E5E0D8] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
            <BarChart3 className="w-5 h-5 shrink-0" />
            <span>Evolución de bienestar y rigidez</span>
          </div>
          <p className="type-meta text-[#4B5563]">
            {records.length === 0
              ? 'Completa el chequeo rápido al iniciar y terminar una sesión para ver tu evolución aquí.'
              : `Últimos ${recent.length} ${
                  recent.length === 1 ? 'registro' : 'registros'
                } comparando tu rigidez (escala 1 a 5).`}
          </p>
        </div>

        {latest && (
          <div className="flex flex-wrap items-center gap-4 text-[14px] font-semibold text-[#1F2937] tabular-nums">
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="wellness-bar-before w-3 h-3 rounded-xs bg-[#C26D53] inline-block"
              />
              <span>Antes</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-xs bg-[#4D7C6F] inline-block"
              />
              <span>Después</span>
            </span>
          </div>
        )}
      </div>

      {records.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Bar Chart */}
          <div className="lg:col-span-8 bg-[#FAF8F5] border border-[#E5E0D8] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div
              className="grid gap-3 items-end h-36 pt-2"
              style={{
                gridTemplateColumns: `repeat(${recent.length}, minmax(0, 1fr))`,
              }}
              aria-label="Gráfica de rigidez antes y después por sesión"
            >
              {recent.map((rec) => {
                const beforeVal = rec.before?.stiffness;
                const afterVal = rec.after.stiffness;
                const beforePct = beforeVal ? (beforeVal / 5) * 100 : 0;
                const afterPct = (afterVal / 5) * 100;

                return (
                  <div
                    key={rec.id}
                    className="h-full flex flex-col items-center justify-end gap-1.5"
                  >
                    <div className="w-full flex-1 flex items-end justify-center gap-1.5 max-w-[54px]">
                      {beforeVal !== undefined && (
                        <div className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                          <span className="text-[12px] font-semibold text-[#A34E36] tabular-nums">
                            {beforeVal}
                          </span>
                          <div
                            title={`Antes: rigidez ${beforeVal}/5 (${
                              rec.before ? MOOD_LABELS[rec.before.mood] : ''
                            })`}
                            className="wellness-bar-before w-full rounded-t-md bg-[#C26D53] min-h-[8px]"
                            style={{ height: `${Math.max(16, beforePct * 0.78)}%` }}
                          />
                        </div>
                      )}

                      <div className="flex-1 h-full flex flex-col items-center justify-end gap-1">
                        <span className="text-[12px] font-semibold text-[#4D7C6F] tabular-nums">
                          {afterVal}
                        </span>
                        <div
                          title={`Después: rigidez ${afterVal}/5 (${MOOD_LABELS[rec.after.mood]})`}
                          className="w-full rounded-t-md bg-[#4D7C6F] min-h-[8px]"
                          style={{ height: `${Math.max(16, afterPct * 0.78)}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-center leading-tight">
                      <p className="text-[12px] font-semibold text-[#1F2937] whitespace-nowrap">
                        {formatShortDay(rec.timestamp)}
                      </p>
                      <p className="text-[11px] text-[#4B5563] truncate max-w-[72px]">
                        {MOOD_LABELS[rec.after.mood]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Insight Column */}
          <div className="lg:col-span-4 bg-[#EEF4F1] border border-[#C6D8D1] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold text-[14px]">
                <TrendingDown className="w-4 h-4 shrink-0" />
                <span>Resumen de tu evolución</span>
              </div>
              {avgDrop !== null ? (
                <p className="type-h3 text-[#1F2937] tabular-nums">
                  {avgDrop > 0
                    ? `-${avgDrop.toFixed(1)} puntos de rigidez`
                    : avgDrop === 0
                      ? 'Rigidez estable'
                      : 'Escucha activa'}
                </p>
              ) : (
                <p className="type-h3 text-[#1F2937] tabular-nums">
                  Rigidez actual: {latest.after.stiffness}/5
                </p>
              )}
            </div>

            <p className="text-[15px] text-[#4B5563] leading-relaxed">
              Última sesión ({formatShortDay(latest.timestamp)}): terminaste{' '}
              <strong className="font-semibold text-[#1F2937]">
                {MOOD_LABELS[latest.after.mood].toLowerCase()}
              </strong>{' '}
              con rigidez{' '}
              <strong className="font-semibold text-[#4D7C6F] tabular-nums">
                {latest.after.stiffness}/5
              </strong>
              {latest.before ? (
                <>
                  {' '}
                  (empezaste en{' '}
                  <span className="tabular-nums">{latest.before.stiffness}/5</span>).
                </>
              ) : (
                '.'
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
