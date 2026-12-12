/**
 * Native Spanish Web Speech API helper (es-ES, rate 0.92) for hands-free Chair Tai Chi guidance.
 */

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getBestSpanishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const preferredLangs = ['es-ES', 'es-MX', 'es-US', 'es-419', 'es'];
  for (const lang of preferredLangs) {
    const exactLocal = voices.find(
      (v) => v.lang.toLowerCase() === lang.toLowerCase() && v.localService
    );
    if (exactLocal) return exactLocal;

    const anyMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.toLowerCase())
    );
    if (anyMatch) return anyMatch;
  }

  return voices.find((v) => v.lang.toLowerCase().includes('es')) ?? null;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis cancellation errors
  }
}

export function speakSpanish(text: string, onEnd?: () => void): void {
  if (!isSpeechSupported() || !text.trim()) return;

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.92;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const voice = getBestSpanishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    if (onEnd) {
      utterance.onend = onEnd;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore synthesis errors in restricted environments
  }
}
