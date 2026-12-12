/**
 * Generates and downloads a standard RFC 5545 .ics daily recurring calendar file
 * compatible with Google Calendar, Apple Calendar, and Outlook—zero backend required.
 */

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatFloatingDateTime(date: Date, hours: number, minutes: number): string {
  const y = date.getFullYear();
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  return `${y}${m}${d}T${pad2(hours)}${pad2(minutes)}00`;
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

export function parseTimeHHMM(time: string): { hours: number; minutes: number } {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return { hours: 10, minutes: 0 };
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const minutes = Math.min(59, Math.max(0, Number(match[2])));
  return { hours, minutes };
}

export function buildDailyReminderIcsContent(timeHHMM: string): string {
  const { hours, minutes } = parseTimeHHMM(timeHHMM);
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // If chosen time already passed today, start the recurring series tomorrow
  if (hours * 60 + minutes <= now.getHours() * 60 + now.getMinutes()) {
    startDate.setDate(startDate.getDate() + 1);
  }

  const endDate = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
    hours,
    minutes + 15
  );

  const dtStart = formatFloatingDateTime(startDate, hours, minutes);
  const dtEnd = formatFloatingDateTime(
    endDate,
    endDate.getHours(),
    endDate.getMinutes()
  );
  const dtStamp = formatUtcStamp(now);
  const uid = `recordatorio-taichi-${hours}${pad2(minutes)}@taichiensilla.local`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tai Chi en Silla//Plan Personal + Guia//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    'RRULE:FREQ=DAILY',
    'SUMMARY:Práctica diaria de Tai Chi en Silla',
    'DESCRIPTION:Dedica unos minutos sentado a cuidar tus articulaciones\\, tu postura y tu respiración con calma en Tai Chi en Silla.',
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Tu sesión diaria de Tai Chi en Silla comienza en 5 minutos.',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n') + '\r\n';
}

export function downloadDailyReminderIcs(timeHHMM: string): void {
  const content = buildDailyReminderIcsContent(timeHHMM);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'recordatorio-taichi.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
