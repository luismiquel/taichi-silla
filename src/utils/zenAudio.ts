/**
 * Synthesized Zen audio engine built purely with the native Web Audio API.
 * Zero external audio files required; designed to remain gentle and compatible
 * with Spanish speech synthesis.
 */

export type AmbientSoundMode = 'drone' | 'rain';

interface AmbientNodes {
  masterGain: GainNode;
  stopCallbacks: Array<() => void>;
}

let sharedCtx: AudioContext | null = null;
let activeAmbient: AmbientNodes | null = null;
let activeAmbientMode: AmbientSoundMode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {
        // Ignore autoplay restriction until next user gesture
      });
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function isWebAudioSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
  );
}

/**
 * Plays a warm harmonic Tibetan singing bowl chime.
 * - 'start': Single peaceful strike when beginning an exercise.
 * - 'complete': Two-tone resonant chime when finishing a full session.
 */
export function playTibetanBowl(variant: 'start' | 'complete' = 'start'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const triggerStrike = (startTime: number, fundamental: number, decay: number, volume: number) => {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, startTime);
      master.gain.linearRampToValueAtTime(volume, startTime + 0.045);
      master.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);
      master.connect(ctx.destination);

      // Singing bowl harmonic ratios (warm fundamental + gentle metallic overtones)
      const partials: Array<{ ratio: number; gain: number; detune?: number }> = [
        { ratio: 1, gain: 0.65 },
        { ratio: 1, gain: 0.35, detune: 3.5 }, // Slight beating shimmer
        { ratio: 2.0, gain: 0.22 },
        { ratio: 2.756, gain: 0.14 },
        { ratio: 4.02, gain: 0.05 },
      ];

      partials.forEach((p) => {
        const osc = ctx.createOscillator();
        const partialGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fundamental * p.ratio, startTime);
        if (p.detune) {
          osc.detune.setValueAtTime(p.detune, startTime);
        }
        partialGain.gain.setValueAtTime(p.gain, startTime);
        osc.connect(partialGain);
        partialGain.connect(master);
        osc.start(startTime);
        osc.stop(startTime + decay + 0.1);
      });
    };

    if (variant === 'start') {
      triggerStrike(now, 216, 3.4, 0.13);
    } else {
      // Warm two-note closing bowl cadence
      triggerStrike(now, 216, 3.8, 0.13);
      triggerStrike(now + 0.65, 324, 4.4, 0.11);
    }
  } catch {
    // Fail gracefully if browser blocks audio
  }
}

/**
 * Starts a subtle, continuous ambient soundscape ('drone' or 'rain')
 * tuned softly so Spanish voice guidance stays completely clear.
 */
export function startAmbientSound(mode: AmbientSoundMode = 'drone'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (activeAmbient && activeAmbientMode === mode) {
    return;
  }

  stopAmbientSound();

  try {
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    const targetVolume = mode === 'drone' ? 0.045 : 0.055;
    masterGain.gain.linearRampToValueAtTime(targetVolume, now + 1.4);
    masterGain.connect(ctx.destination);

    const stopCallbacks: Array<() => void> = [];

    if (mode === 'drone') {
      // Warm low-pass filtered harmonic zen drone (136.1 Hz Om + gentle fifth + octave)
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(340, now);
      lowpass.Q.setValueAtTime(0.7, now);
      lowpass.connect(masterGain);

      // Slow breathing LFO modulating filter warmth
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, now);
      lfoGain.gain.setValueAtTime(65, now);
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);
      lfo.start(now);
      stopCallbacks.push(() => {
        try {
          lfo.stop();
          lfo.disconnect();
        } catch {
          // Ignore
        }
      });

      const freqs = [
        { hz: 136.1, vol: 0.55, type: 'sine' as OscillatorType },
        { hz: 136.6, vol: 0.35, type: 'sine' as OscillatorType },
        { hz: 204.15, vol: 0.28, type: 'triangle' as OscillatorType },
        { hz: 272.2, vol: 0.14, type: 'sine' as OscillatorType },
      ];

      freqs.forEach(({ hz, vol, type }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(hz, now);
        g.gain.setValueAtTime(vol, now);
        osc.connect(g);
        g.connect(lowpass);
        osc.start(now);
        stopCallbacks.push(() => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Ignore
          }
        });
      });
    } else {
      // Soft pink-noise gentle rain / breeze through a warm resonant low-pass filter
      const sampleRate = ctx.sampleRate;
      const bufferSize = sampleRate * 4;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Paul Kellet pink-noise approximation for natural rain/wind warmth
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.Q.setValueAtTime(0.6, now);

      const breezeLfo = ctx.createOscillator();
      const breezeDepth = ctx.createGain();
      breezeLfo.type = 'sine';
      breezeLfo.frequency.setValueAtTime(0.11, now);
      breezeDepth.gain.setValueAtTime(160, now);
      breezeLfo.connect(breezeDepth);
      breezeDepth.connect(filter.frequency);
      breezeLfo.start(now);

      source.connect(filter);
      filter.connect(masterGain);
      source.start(now);

      stopCallbacks.push(() => {
        try {
          source.stop();
          source.disconnect();
          breezeLfo.stop();
          breezeLfo.disconnect();
        } catch {
          // Ignore
        }
      });
    }

    activeAmbient = { masterGain, stopCallbacks };
    activeAmbientMode = mode;
  } catch {
    activeAmbient = null;
    activeAmbientMode = null;
  }
}

export function stopAmbientSound(): void {
  if (!activeAmbient) return;
  const current = activeAmbient;
  activeAmbient = null;
  activeAmbientMode = null;

  try {
    if (sharedCtx && sharedCtx.state !== 'closed') {
      const now = sharedCtx.currentTime;
      current.masterGain.gain.cancelScheduledValues(now);
      current.masterGain.gain.setValueAtTime(
        Math.max(0.0001, current.masterGain.gain.value),
        now
      );
      current.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      window.setTimeout(() => {
        current.stopCallbacks.forEach((fn) => fn());
        try {
          current.masterGain.disconnect();
        } catch {
          // Ignore
        }
      }, 620);
    } else {
      current.stopCallbacks.forEach((fn) => fn());
    }
  } catch {
    current.stopCallbacks.forEach((fn) => fn());
  }
}
