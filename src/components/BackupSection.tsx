import React, { useRef, useState } from 'react';
import { CheckCircle2, Download, ShieldCheck, Upload } from 'lucide-react';

interface BackupSectionProps {
  onExportBackup: () => void;
  onRestoreBackup: (rawJsonText: string) => { ok: boolean; message: string };
}

export const BackupSection: React.FC<BackupSectionProps> = ({
  onExportBackup,
  onRestoreBackup,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleExport = () => {
    onExportBackup();
    setStatus({
      type: 'success',
      message:
        'Copia descargada como "mi-progreso-taichi.json". Guárdala en un lugar seguro.',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again triggers onChange
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = onRestoreBackup(text);
      setStatus({
        type: result.ok ? 'success' : 'error',
        message: result.message,
      });
    } catch {
      setStatus({
        type: 'error',
        message:
          'No se pudo leer el archivo seleccionado. Verifica que sea un archivo .json válido.',
      });
    }
  };

  return (
    <section
      aria-labelledby="backup-section-title"
      className="no-print bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <span>Privacidad local sin registro</span>
          </div>
          <h2 id="backup-section-title" className="type-h3 text-[#1F2937]">
            Tus datos y copia de seguridad
          </h2>
          <p className="type-meta text-[#4B5563]">
            Guarda una copia de tu plan activo, favoritos, historial, racha y
            avance del reto de 7/21 días para restaurarlos al instante si
            cambias de teléfono u ordenador.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[50px] px-5 py-3 rounded-xl border border-[#C6D8D1] bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold type-meta transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-5 h-5 text-[#4D7C6F] shrink-0" />
            <span>Exportar progreso</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[50px] px-5 py-3 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] font-semibold type-meta transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-5 h-5 text-[#4D7C6F] shrink-0" />
            <span>Restaurar progreso</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="Seleccionar archivo de copia de seguridad mi-progreso-taichi.json"
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>
      </div>

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`p-4 rounded-xl border flex items-start gap-3 ${
            status.type === 'success'
              ? 'bg-[#EEF4F1] border-[#C6D8D1] text-[#1F2937]'
              : 'bg-[#FBF1ED] border-[#EBD5CC] text-[#A34E36]'
          }`}
        >
          {status.type === 'success' && (
            <CheckCircle2 className="w-5 h-5 text-[#4D7C6F] shrink-0 mt-0.5" />
          )}
          <p className="type-meta font-semibold">{status.message}</p>
        </div>
      )}
    </section>
  );
};
