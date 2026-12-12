/**
 * Safe Screen Wake Lock API wrapper so mobile and tablet screens stay awake
 * during active guided Chair Tai Chi sessions.
 */

let activeSentinel: WakeLockSentinel | null = null;

export function isWakeLockSupported(): boolean {
  if (typeof navigator === 'undefined') return false;
  return 'wakeLock' in navigator;
}

export async function requestScreenWakeLock(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false;
  try {
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      return false;
    }
    if (activeSentinel && !activeSentinel.released) {
      return true;
    }
    const sentinel = await navigator.wakeLock.request('screen');
    activeSentinel = sentinel;
    sentinel.addEventListener('release', () => {
      if (activeSentinel === sentinel) {
        activeSentinel = null;
      }
    });
    return true;
  } catch {
    return false;
  }
}

export async function releaseScreenWakeLock(): Promise<void> {
  if (!activeSentinel) return;
  const sentinel = activeSentinel;
  activeSentinel = null;
  try {
    if (!sentinel.released) {
      await sentinel.release();
    }
  } catch {
    // Ignore errors when releasing wake lock
  }
}
