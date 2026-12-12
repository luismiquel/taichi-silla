/**
 * Shares an achievement using the native Web Share API on mobile devices,
 * falling back cleanly to copying a ready-to-paste WhatsApp message to clipboard.
 */
export async function shareAchievement(params: {
  title: string;
  text: string;
}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const { title, text } = params;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if share fails (e.g. desktop iframe restriction)
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return 'copied';
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}

export function buildSessionShareMessage(params: {
  streakDays: number;
  practicedMinutes: number;
  planTitle: string;
}): string {
  const days = Math.max(1, params.streakDays);
  const dayLabel = days === 1 ? '1 día' : `${days} días`;
  return `¡Acabo de completar mi sesión de Tai Chi en Silla (${params.practicedMinutes} min · ${params.planTitle})! Llevo ${dayLabel} cuidando mi movilidad, postura y bienestar.`;
}

export function buildDiplomaShareMessage(params: {
  programDays: 7 | 21;
  totalMinutes: number;
  userName?: string;
}): string {
  const who = params.userName?.trim()
    ? `Soy ${params.userName.trim()} y acabo`
    : 'Acabo';
  return `¡Lo logré! ${who} de completar el Reto Guiado de ${params.programDays} Días de Tai Chi en Silla sumando ${params.totalMinutes} minutos de calma, postura y movilidad.`;
}
