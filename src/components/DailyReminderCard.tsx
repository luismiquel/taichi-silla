import React, { useState } from 'react';
import { Bell, CalendarPlus, CheckCircle2, Clock } from 'lucide-react';
import { DailyReminderPreference } from '../types/taichi';
import { downloadDailyReminderIcs } from '../utils/calendarIcs';

interface DailyReminderCardProps {
  reminder: DailyReminderPreference;
  onUpdateReminder: (next: DailyReminderPreference) => void;
}

const PRESET_TIMES = ['09:00', '10:00', '18:00', '20:30'];

export const DailyReminderCard: React.FC<DailyReminderCardProps> = ({
  reminder,
  onUpdateReminder,
}) => {
  const [icsFeedback, setIcsFeedback] = useState<string | null>(null);

  const handleDownloadIcs = () => {
    downloadDailyReminderIcs(reminder.time);
    setIcsFeedback(
      `Archivo "recordatorio-taichi.ics" descargado (${reminder.time} cada día). Ábrelo para añadirlo a Google Calendar, Apple Calendar u Outlook.`
    );
    window.setTimeout(() => setIcsFeedback(null), 7000);
  };

  return (
    <section
      aria-labelledby="daily-reminder-heading"
      className="no-print bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1.5 max-w-2xl">
        <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
          <Clock className="w-5 h-5 shrink-0" />
          <span>Constancia sin estrés · Sin servidores</span>
        </div>
        <h2 id="daily-reminder-heading" className="type-h2 text-[#1F2937]">
          Tu Recordatorio Diario
        </h2>
        <p className="type-meta text-[#4B5563]">
          Elige la hora que mejor se adapte a tu rutina para crear un evento
          diario en tu calendario o ver un aviso suave al abrir esta aplicación.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Time Picker + Quick Presets */}
        <div className="lg:col-span-5 space-y-3">
          <label
            htmlFor="daily-reminder-time"
            className="block type-meta font-semibold text-[#1F2937]"
          >
            Hora preferida de práctica
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="daily-reminder-time"
              type="time"
              value={reminder.time}
              onChange={(e) => {
                if (e.target.value) {
                  onUpdateReminder({ ...reminder, time: e.target.value });
                }
              }}
              className="min-h-[54px] px-4 py-2.5 rounded-xl border border-[#D8D2C7] bg-[#FAF8F5] text-[#1F2937] font-display text-2xl font-semibold tabular-nums focus:bg-white focus:border-[#4D7C6F]"
            />

            <div className="flex flex-wrap gap-1.5">
              {PRESET_TIMES.map((preset) => {
                const active = reminder.time === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      onUpdateReminder({ ...reminder, time: preset })
                    }
                    className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-[15px] font-semibold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4D7C6F] border-[#4D7C6F] text-white'
                        : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#1F2937] hover:bg-[#EEF4F1]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Two Server-Free Actions: Export .ics + In-App Banner Switch */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row flex-wrap gap-3 lg:justify-end">
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="min-h-[54px] px-5 py-3 rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold type-meta transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <CalendarPlus className="w-5 h-5 shrink-0" />
            <span>Añadir a mi Calendario (.ics)</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={reminder.inAppEnabled}
            onClick={() =>
              onUpdateReminder({
                ...reminder,
                inAppEnabled: !reminder.inAppEnabled,
              })
            }
            className={`min-h-[54px] px-5 py-3 rounded-xl border-2 font-semibold type-meta transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
              reminder.inAppEnabled
                ? 'bg-[#EEF4F1] border-[#4D7C6F] text-[#1F2937]'
                : 'bg-[#FAF8F5] border-[#E5E0D8] text-[#4B5563] hover:bg-[#EEF4F1]'
            }`}
          >
            <Bell
              className={`w-5 h-5 shrink-0 ${
                reminder.inAppEnabled ? 'text-[#4D7C6F]' : 'text-[#4B5563]'
              }`}
            />
            <span>
              Aviso en esta app:{' '}
              {reminder.inAppEnabled ? 'Activado' : 'Desactivado'}
            </span>
          </button>
        </div>
      </div>

      {reminder.inAppEnabled && (
        <p className="type-meta text-[#4B5563]">
          Si entras a partir de las{' '}
          <strong className="text-[#1F2937] tabular-nums">{reminder.time}</strong>{' '}
          y aún no has completado tu práctica del día, verás un aviso amable en
          la parte superior.
        </p>
      )}

      {icsFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="p-4 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] flex items-start gap-3 text-[#1F2937]"
        >
          <CheckCircle2 className="w-5 h-5 text-[#4D7C6F] shrink-0 mt-0.5" />
          <p className="type-meta font-semibold">{icsFeedback}</p>
        </div>
      )}
    </section>
  );
};
