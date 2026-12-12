import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from 'lucide-react';
import { CompletedSession } from '../types/taichi';
import { formatMinutes } from '../utils/routineEngine';

interface MonthlyConsistencyCalendarProps {
  sessions: CompletedSession[];
}

interface DaySummary {
  key: string;
  date: Date;
  sessions: CompletedSession[];
  totalSeconds: number;
  totalExercises: number;
}

const WEEKDAYS_ES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const MonthlyConsistencyCalendar: React.FC<
  MonthlyConsistencyCalendarProps
> = ({ sessions }) => {
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(12, 0, 0, 0);
    return now;
  }, []);

  const todayKey = useMemo(() => toLocalDateKey(today), [today]);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  // Group all completed sessions by local calendar day key
  const sessionsByDay = useMemo(() => {
    const map = new Map<string, DaySummary>();
    for (const session of sessions) {
      const parsed = new Date(session.completedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = toLocalDateKey(parsed);
      const existing = map.get(key);
      if (existing) {
        existing.sessions.push(session);
        existing.totalSeconds += session.durationSeconds;
        existing.totalExercises += session.exercisesCompleted;
      } else {
        const cleanDate = new Date(
          parsed.getFullYear(),
          parsed.getMonth(),
          parsed.getDate(),
          12,
          0,
          0
        );
        map.set(key, {
          key,
          date: cleanDate,
          sessions: [session],
          totalSeconds: session.durationSeconds,
          totalExercises: session.exercisesCompleted,
        });
      }
    }
    return map;
  }, [sessions]);

  // Build calendar grid starting on Monday (ISO Spanish calendar)
  const calendarData = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1, 12, 0, 0);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat -> Convert to Mon = 0 ... Sun = 6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{
      type: 'empty' | 'day';
      key: string;
      dayNum?: number;
      dateKey?: string;
      summary?: DaySummary;
      isToday?: boolean;
      isFuture?: boolean;
    }> = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }

    let practicedDaysCount = 0;
    let monthTotalSeconds = 0;
    let monthTotalSessions = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(viewYear, viewMonth, day, 12, 0, 0);
      const dateKey = toLocalDateKey(cellDate);
      const summary = sessionsByDay.get(dateKey);
      const isToday = dateKey === todayKey;
      const isFuture = cellDate.getTime() > today.getTime();

      if (summary) {
        practicedDaysCount += 1;
        monthTotalSeconds += summary.totalSeconds;
        monthTotalSessions += summary.sessions.length;
      }

      cells.push({
        type: 'day',
        key: dateKey,
        dayNum: day,
        dateKey,
        summary,
        isToday,
        isFuture,
      });
    }

    const monthTitleRaw = new Intl.DateTimeFormat('es-ES', {
      month: 'long',
      year: 'numeric',
    }).format(firstOfMonth);
    const monthTitle =
      monthTitleRaw.charAt(0).toUpperCase() + monthTitleRaw.slice(1);

    return {
      cells,
      monthTitle,
      practicedDaysCount,
      monthTotalMinutes: Math.round(monthTotalSeconds / 60),
      monthTotalSessions,
    };
  }, [viewYear, viewMonth, sessionsByDay, today, todayKey]);

  const selectedSummary = selectedDayKey
    ? sessionsByDay.get(selectedDayKey) ?? null
    : null;

  const handlePrevMonth = () => {
    setSelectedDayKey(null);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isCurrentMonth) return;
    setSelectedDayKey(null);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const formatSelectedFullDate = (date: Date) => {
    const raw = new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  const formatSessionTime = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  return (
    <div
      className="no-print pt-6 border-t border-[#E5E0D8] space-y-5"
      aria-labelledby="monthly-calendar-title"
    >
      {/* Header & Month Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#4D7C6F] font-semibold type-meta">
            <CalendarDays className="w-5 h-5 shrink-0" />
            <span>Constancia mensual</span>
          </div>
          <h2
            id="monthly-calendar-title"
            className="type-h3 text-[#1F2937]"
          >
            {calendarData.monthTitle}
          </h2>
          <p className="type-meta text-[#4B5563] tabular-nums">
            {calendarData.practicedDaysCount === 0
              ? 'Completa una sesión para iluminar el día en verde salvia.'
              : `${calendarData.practicedDaysCount} ${
                  calendarData.practicedDaysCount === 1 ? 'día practicado' : 'días practicados'
                } · ${calendarData.monthTotalSessions} ${
                  calendarData.monthTotalSessions === 1 ? 'sesión' : 'sesiones'
                } · ${calendarData.monthTotalMinutes} min`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mes anterior"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
                setSelectedDayKey(null);
              }}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#C6D8D1] bg-[#EEF4F1] hover:bg-[#DFECE7] text-[#1F2937] font-semibold text-[14px] whitespace-nowrap transition-colors cursor-pointer"
            >
              Mes actual
            </button>
          )}

          <button
            type="button"
            onClick={handleNextMonth}
            disabled={isCurrentMonth}
            aria-label="Mes siguiente"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-[#FAF8F5] border border-[#E5E0D8] rounded-2xl p-3 sm:p-5 space-y-2.5">
        <div
          className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center"
          aria-hidden="true"
        >
          {WEEKDAYS_ES.map((wd) => (
            <div
              key={wd}
              className="text-[13px] sm:text-[14px] font-semibold text-[#4B5563] py-1"
            >
              {wd}
            </div>
          ))}
        </div>

        <div
          role="grid"
          aria-label={`Calendario de constancia de ${calendarData.monthTitle}`}
          className="grid grid-cols-7 gap-1.5 sm:gap-2"
        >
          {calendarData.cells.map((cell) => {
            if (cell.type === 'empty') {
              return (
                <div
                  key={cell.key}
                  className="min-h-[44px] sm:min-h-[50px]"
                  aria-hidden="true"
                />
              );
            }

            const practiced = Boolean(cell.summary);
            const isSelected = selectedDayKey === cell.dateKey;

            if (practiced && cell.summary) {
              const sessionCount = cell.summary.sessions.length;
              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() =>
                    setSelectedDayKey((prev) =>
                      prev === cell.dateKey ? null : cell.dateKey!
                    )
                  }
                  aria-pressed={isSelected}
                  aria-label={`Día ${cell.dayNum}: ${sessionCount} ${
                    sessionCount === 1 ? 'sesión completada' : 'sesiones completadas'
                  }. Pulsa para ver el resumen.`}
                  className={`min-h-[44px] sm:min-h-[50px] rounded-xl bg-[#4D7C6F] hover:bg-[#3D655A] text-white font-semibold transition-all flex flex-col items-center justify-center gap-0.5 tabular-nums cursor-pointer ${
                    isSelected
                      ? 'ring-3 ring-[#C26D53] ring-offset-2 ring-offset-[#FAF8F5]'
                      : cell.isToday
                        ? 'ring-2 ring-[#1F2937] ring-offset-1 ring-offset-[#FAF8F5]'
                        : ''
                  }`}
                >
                  <span className="text-[15px] sm:text-[16px] leading-none">
                    {cell.dayNum}
                  </span>
                  <span className="flex items-center gap-0.5 text-[11px] leading-none opacity-95">
                    <Check className="w-3 h-3" strokeWidth={3} />
                    {sessionCount > 1 && <span>×{sessionCount}</span>}
                  </span>
                </button>
              );
            }

            return (
              <div
                key={cell.key}
                aria-label={`Día ${cell.dayNum}${cell.isToday ? ' (hoy)' : ''}, sin sesiones registradas`}
                className={`min-h-[44px] sm:min-h-[50px] rounded-xl border flex flex-col items-center justify-center tabular-nums select-none ${
                  cell.isToday
                    ? 'bg-[#FBF1ED] border-[#C26D53] text-[#1F2937] font-semibold'
                    : cell.isFuture
                      ? 'bg-transparent border-transparent text-[#6B7280] opacity-55'
                      : 'bg-white border-[#E5E0D8] text-[#4B5563]'
                }`}
              >
                <span className="text-[15px] sm:text-[16px] leading-none">
                  {cell.dayNum}
                </span>
                {cell.isToday && (
                  <span className="text-[10px] font-semibold text-[#A34E36] mt-0.5 leading-none">
                    Hoy
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Concise Legend */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#4B5563]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-sm bg-[#4D7C6F] inline-block"
                aria-hidden="true"
              />
              <span>Día practicado (pulsa para ver resumen)</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-sm bg-[#FBF1ED] border border-[#C26D53] inline-block"
                aria-hidden="true"
              />
              <span>Hoy</span>
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Day Summary Panel (Shown when user clicks any practiced day) */}
      {selectedSummary && (
        <div
          role="region"
          aria-live="polite"
          aria-label={`Resumen del ${formatSelectedFullDate(selectedSummary.date)}`}
          className="p-5 rounded-2xl bg-[#EEF4F1] border border-[#C6D8D1] space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="type-meta font-semibold text-[#4D7C6F]">
                Resumen del día practicado
              </p>
              <h3 className="type-h3 text-[#1F2937]">
                {formatSelectedFullDate(selectedSummary.date)}
              </h3>
              <p className="type-meta text-[#4B5563] tabular-nums">
                {selectedSummary.sessions.length}{' '}
                {selectedSummary.sessions.length === 1
                  ? 'sesión completada'
                  : 'sesiones completadas'}{' '}
                · {formatMinutes(selectedSummary.totalSeconds)} ·{' '}
                {selectedSummary.totalExercises} ejercicios
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedDayKey(null)}
              aria-label="Cerrar resumen del día"
              className="min-h-[44px] min-w-[44px] rounded-xl border border-[#C6D8D1] bg-white hover:bg-[#FAF8F5] text-[#1F2937] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <ul className="space-y-2.5">
            {selectedSummary.sessions.map((item) => (
              <li
                key={item.id}
                className="p-3.5 rounded-xl bg-white border border-[#E5E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <p className="type-body font-semibold text-[#1F2937]">
                    {item.planTitle}
                  </p>
                  <p className="text-[14px] text-[#4B5563] flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-4 h-4 text-[#4D7C6F] shrink-0" />
                    <span>{formatSessionTime(item.completedAt)}</span>
                  </p>
                </div>
                <div className="type-meta text-[#4B5563] tabular-nums shrink-0">
                  <span className="font-semibold text-[#4D7C6F]">
                    {formatMinutes(item.durationSeconds)}
                  </span>{' '}
                  · {item.exercisesCompleted} ejercicios
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
