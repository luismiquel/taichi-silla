import React, { useEffect, useState } from 'react';
import { Award, Check, Download, Printer, Share2, X } from 'lucide-react';
import { ProgramType } from '../types/taichi';
import {
  buildDiplomaShareMessage,
  shareAchievement,
} from '../utils/shareAchievement';

interface ProgramDiplomaModalProps {
  program: ProgramType;
  userName: string;
  onChangeUserName: (name: string) => void;
  completedAtIso?: string;
  totalMinutesPracticed: number;
  onClose: () => void;
}

function formatDiplomaDate(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(safe);
}

/**
 * Generates a crisp 1600x1130 PNG certificate directly on an offscreen HTML5 Canvas
 * in warm cream, sage green, and antique gold—zero external servers or packages.
 */
function downloadDiplomaPng(params: {
  displayName: string;
  program: ProgramType;
  dateText: string;
  totalMinutes: number;
}): void {
  const { displayName, program, dateText, totalMinutes } = params;
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background warm cream
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, width, height);

  // Subtle corner botanical radial tint
  const grad = ctx.createRadialGradient(width / 2, height / 2, 120, width / 2, height / 2, 820);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(1, '#F3EFE6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer sage border
  ctx.strokeStyle = '#4D7C6F';
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  // Inner antique gold double border
  ctx.strokeStyle = '#B68D40';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(72, 72, width - 144, height - 144);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(84, 84, width - 168, height - 168);

  // Corner gold ornaments
  const corners = [
    [98, 98],
    [width - 98, 98],
    [98, height - 98],
    [width - 98, height - 98],
  ];
  ctx.fillStyle = '#B68D40';
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top medallion
  ctx.beginPath();
  ctx.arc(width / 2, 185, 46, 0, Math.PI * 2);
  ctx.fillStyle = '#EEF4F1';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#B68D40';
  ctx.stroke();

  // Lotus / Tai Chi leaf motif inside medallion
  ctx.fillStyle = '#4D7C6F';
  ctx.beginPath();
  ctx.ellipse(width / 2, 182, 11, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(width / 2 - 14, 188, 9, 17, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(width / 2 + 14, 188, 9, 17, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Header label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4D7C6F';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TAI CHI EN SILLA · PLAN PERSONAL + GUÍA', width / 2, 275);

  // Diploma Title
  ctx.fillStyle = '#1F2937';
  ctx.font = '600 66px Georgia, serif';
  ctx.fillText('Diploma de Finalización', width / 2, 365);

  // Gold divider line
  ctx.strokeStyle = '#B68D40';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 400);
  ctx.lineTo(width / 2 + 180, 400);
  ctx.stroke();

  // Subtitle
  ctx.fillStyle = '#4B5563';
  ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Se otorga el presente reconocimiento a', width / 2, 468);

  // Recipient Name
  ctx.fillStyle = '#1F2937';
  ctx.font = 'italic 600 64px Georgia, serif';
  ctx.fillText(displayName, width / 2, 560);

  // Subtle line under name
  ctx.strokeStyle = '#D8CFC0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 340, 588);
  ctx.lineTo(width / 2 + 340, 588);
  ctx.stroke();

  // Achievement text
  ctx.fillStyle = '#374151';
  ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Por haber completado con constancia, serenidad y cuidado`,
    width / 2,
    655
  );
  ctx.fillStyle = '#4D7C6F';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText(
    `el Reto Guiado de ${program} Días de Tai Chi en Silla`,
    width / 2,
    708
  );

  // Metrics strip
  ctx.fillStyle = '#EEF4F1';
  ctx.fillRect(260, 770, width - 520, 128);
  ctx.strokeStyle = '#C6D8D1';
  ctx.lineWidth = 2;
  ctx.strokeRect(260, 770, width - 520, 128);

  const cols = [
    { label: 'DÍAS COMPLETADOS', value: `${program} de ${program} días`, x: 460 },
    { label: 'TIEMPO PRACTICADO', value: `${Math.max(program * 7, totalMinutes)} minutos`, x: width / 2 },
    { label: 'FECHA', value: dateText, x: width - 460 },
  ];

  cols.forEach((col) => {
    ctx.fillStyle = '#4B5563';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(col.label, col.x, 818);
    ctx.fillStyle = '#1F2937';
    ctx.font = '600 26px Georgia, serif';
    ctx.fillText(col.value, col.x, 862);
  });

  // Footer seal text
  ctx.fillStyle = '#6B7280';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(
    '«La suavidad constante fortalece el cuerpo y aquieta el corazón.»',
    width / 2,
    980
  );

  // Trigger download
  const link = document.createElement('a');
  const slug = displayName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `diploma-taichi-${program}-dias-${slug || 'personal'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const ProgramDiplomaModal: React.FC<ProgramDiplomaModalProps> = ({
  program,
  userName,
  onChangeUserName,
  completedAtIso,
  totalMinutesPracticed,
  onClose,
}) => {
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const displayName = userName.trim() || 'Practicante de Tai Chi en Silla';
  const formattedDate = formatDiplomaDate(completedAtIso);
  const displayMinutes = Math.max(program * 7, totalMinutesPracticed);

  const handleShareDiploma = async () => {
    const text = buildDiplomaShareMessage({
      programDays: program,
      totalMinutes: displayMinutes,
      userName: userName.trim() || undefined,
    });
    const result = await shareAchievement({
      title: `Diploma de ${program} Días · Tai Chi en Silla`,
      text,
    });
    if (result === 'shared') {
      setShareFeedback('¡Diploma compartido con éxito!');
    } else if (result === 'copied') {
      setShareFeedback('¡Mensaje copiado! Listo para pegar en WhatsApp.');
    } else if (result === 'failed') {
      setShareFeedback('No se pudo copiar automáticamente en este navegador.');
    }
    if (result !== 'cancelled') {
      window.setTimeout(() => setShareFeedback(null), 4500);
    }
  };

  useEffect(() => {
    document.body.classList.add('printing-diploma-active');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.classList.remove('printing-diploma-active');
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="diploma-modal-title"
      className="diploma-print-root fixed inset-0 z-50 bg-[#1F2937]/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-8 flex items-start sm:items-center justify-center"
    >
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-[#E5E0D8] shadow-xl p-5 sm:p-8 space-y-6 my-auto">
        {/* Modal Controls Header (Hidden when printing) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E0D8]">
          <div>
            <h2 id="diploma-modal-title" className="type-h3 text-[#1F2937]">
              Tu Diploma Personalizado ({program} Días)
            </h2>
            <p className="type-meta text-[#4B5563]">
              Escribe tu nombre y descárgalo o imprímelo para conservar tu logro.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana del diploma"
            className="self-end sm:self-center min-h-[48px] min-w-[48px] px-4 rounded-xl border border-[#E5E0D8] hover:bg-[#FAF8F5] text-[#1F2937] font-semibold type-meta flex items-center gap-2 cursor-pointer"
          >
            <X className="w-5 h-5" />
            <span>Cerrar</span>
          </button>
        </div>

        {/* Simple Name Input (Hidden when printing) */}
        <div className="no-print flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="diploma-user-name"
              className="block type-meta font-semibold text-[#1F2937]"
            >
              Nombre que aparecerá en el diploma
            </label>
            <input
              id="diploma-user-name"
              type="text"
              value={userName}
              onChange={(e) => onChangeUserName(e.target.value)}
              placeholder="Ej. María Carmen López"
              maxLength={60}
              className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-[#D8D2C7] bg-[#FAF8F5] text-[#1F2937] placeholder:text-[#6B7280] type-body focus:bg-white focus:border-[#4D7C6F]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleShareDiploma()}
              className="min-h-[52px] px-5 py-3 rounded-xl border border-[#C6D8D1] bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-meta transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {shareFeedback ? (
                <Check className="w-5 h-5 text-[#4D7C6F]" />
              ) : (
                <Share2 className="w-5 h-5 text-[#4D7C6F]" />
              )}
              <span>Compartir mi logro</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadDiplomaPng({
                  displayName,
                  program,
                  dateText: formattedDate,
                  totalMinutes: displayMinutes,
                })
              }
              className="min-h-[52px] px-5 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-5 h-5" />
              <span>Descargar PNG</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[52px] px-5 py-3 rounded-xl border border-[#B68D40] bg-[#FDF9EE] hover:bg-[#F7EED7] text-[#1F2937] font-semibold type-meta transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-5 h-5 text-[#9C7631]" />
              <span>Imprimir diploma</span>
            </button>
          </div>
        </div>

        {shareFeedback && (
          <p
            role="status"
            aria-live="polite"
            className="no-print type-meta font-semibold text-[#4D7C6F]"
          >
            {shareFeedback}
          </p>
        )}

        {/* Printable Elegant Certificate Card (Cream, Sage Green, Warm Gold) */}
        <div className="diploma-card bg-[#FAF8F5] border-4 border-[#4D7C6F] rounded-2xl p-3 sm:p-4">
          <div className="border-2 border-[#B68D40] rounded-xl bg-gradient-to-b from-white via-[#FAF8F5] to-[#F4EFE4] p-6 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#EEF4F1] border-2 border-[#B68D40] text-[#4D7C6F] flex items-center justify-center mx-auto">
              <Award className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <p className="text-[14px] tracking-[0.14em] uppercase font-semibold text-[#4D7C6F]">
                Tai Chi en Silla · Plan Personal + Guía
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F2937]">
                Diploma de Finalización
              </h3>
              <div className="w-28 h-0.5 bg-[#B68D40] mx-auto mt-3" />
            </div>

            <div className="space-y-3 py-2">
              <p className="type-meta text-[#4B5563]">
                Se otorga el presente reconocimiento a
              </p>
              <p className="font-display italic text-3xl sm:text-4xl font-semibold text-[#1F2937] border-b border-[#D8CFC0] pb-3 max-w-xl mx-auto">
                {displayName}
              </p>
              <p className="type-body text-[#374151] max-w-2xl mx-auto pt-1">
                Por completar con constancia, serenidad y cuidado personal el{' '}
                <strong className="font-semibold text-[#4D7C6F]">
                  Reto Guiado de {program} Días de Tai Chi en Silla
                </strong>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 px-5 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1]">
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  Días completados
                </p>
                <p className="font-display text-xl font-semibold text-[#1F2937] mt-0.5 tabular-nums">
                  {program} de {program} días
                </p>
              </div>
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  Tiempo practicado
                </p>
                <p className="font-display text-xl font-semibold text-[#1F2937] mt-0.5 tabular-nums">
                  {displayMinutes} minutos
                </p>
              </div>
              <div>
                <p className="text-[13px] font-semibold uppercase tracking-wide text-[#4B5563]">
                  Fecha
                </p>
                <p className="font-display text-xl font-semibold text-[#1F2937] mt-0.5">
                  {formattedDate}
                </p>
              </div>
            </div>

            <p className="font-display italic text-[17px] text-[#6B7280] pt-1">
              «La suavidad constante fortalece el cuerpo y aquieta el corazón.»
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
