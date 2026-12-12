/**
 * Synthesized Zen audio engine built purely with the native Web Audio API.
 * Zero external audio files required; designed to remain gentle and compatible
 * with Spanish speech synthesis.
 */

export type AmbientSoundMode = 'drone' | 'rain' | 'stream' | 'bamboo';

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
 * Generates a natural-sounding pink-noise AudioBuffer (Paul Kellet filter)
 * used as the organic acoustic foundation for rain, stream, and bamboo breeze.
 */
function createPinkNoiseBuffer(
  ctx: AudioContext,
  durationSeconds = 4
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const bufferSize = Math.floor(sampleRate * durationSeconds);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const output = noiseBuffer.getChannelData(0);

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
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
    b6 = white * 0.115926;
  }

  return noiseBuffer;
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

    const triggerStrike = (
      startTime: number,
      fundamental: number,
      decay: number,
      volume: number
    ) => {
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
 * Starts a subtle, continuous ambient soundscape ('drone', 'rain', 'stream', or 'bamboo')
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

    const volumeByMode: Record<AmbientSoundMode, number> = {
      drone: 0.045,
      rain: 0.055,
      stream: 0.06,
      bamboo: 0.058,
    };

    masterGain.gain.linearRampToValueAtTime(volumeByMode[mode], now + 1.4);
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
    } else if (mode === 'rain') {
      // Soft pink-noise gentle rain through a warm resonant low-pass filter
      const noiseBuffer = createPinkNoiseBuffer(ctx, 4);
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
    } else if (mode === 'stream') {
      // Gentle babbling brook: layered flowing water bed + rippling mid-band + subtle droplets
      const noiseBuffer = createPinkNoiseBuffer(ctx, 5);

      // Layer 1: Continuous smooth water current bed
      const bedSource = ctx.createBufferSource();
      bedSource.buffer = noiseBuffer;
      bedSource.loop = true;

      const bedHp = ctx.createBiquadFilter();
      bedHp.type = 'highpass';
      bedHp.frequency.setValueAtTime(170, now);

      const bedLp = ctx.createBiquadFilter();
      bedLp.type = 'lowpass';
      bedLp.frequency.setValueAtTime(720, now);
      bedLp.Q.setValueAtTime(0.7, now);

      const bedGain = ctx.createGain();
      bedGain.gain.setValueAtTime(0.72, now);

      const currentLfo = ctx.createOscillator();
      const currentDepth = ctx.createGain();
      currentLfo.type = 'sine';
      currentLfo.frequency.setValueAtTime(0.16, now);
      currentDepth.gain.setValueAtTime(170, now);
      currentLfo.connect(currentDepth);
      currentDepth.connect(bedLp.frequency);
      currentLfo.start(now);

      bedSource.connect(bedHp);
      bedHp.connect(bedLp);
      bedLp.connect(bedGain);
      bedGain.connect(masterGain);
      bedSource.start(now);

      // Layer 2: Babbling water ripple over pebbles (modulated resonant bandpass)
      const rippleSource = ctx.createBufferSource();
      rippleSource.buffer = noiseBuffer;
      rippleSource.loop = true;

      const rippleBp = ctx.createBiquadFilter();
      rippleBp.type = 'bandpass';
      rippleBp.frequency.setValueAtTime(980, now);
      rippleBp.Q.setValueAtTime(2.4, now);

      const rippleGain = ctx.createGain();
      rippleGain.gain.setValueAtTime(0.42, now);

      const rippleFreqLfo = ctx.createOscillator();
      const rippleFreqDepth = ctx.createGain();
      rippleFreqLfo.type = 'sine';
      rippleFreqLfo.frequency.setValueAtTime(0.37, now);
      rippleFreqDepth.gain.setValueAtTime(290, now);
      rippleFreqLfo.connect(rippleFreqDepth);
      rippleFreqDepth.connect(rippleBp.frequency);
      rippleFreqLfo.start(now);

      const rippleAmpLfo = ctx.createOscillator();
      const rippleAmpDepth = ctx.createGain();
      rippleAmpLfo.type = 'sine';
      rippleAmpLfo.frequency.setValueAtTime(0.26, now);
      rippleAmpDepth.gain.setValueAtTime(0.18, now);
      rippleAmpLfo.connect(rippleAmpDepth);
      rippleAmpDepth.connect(rippleGain.gain);
      rippleAmpLfo.start(now);

      rippleSource.connect(rippleBp);
      rippleBp.connect(rippleGain);
      rippleGain.connect(masterGain);
      rippleSource.start(now, 1.7);

      // Layer 3: Subtle sporadic water bubbles / soft pebble droplets
      let stopped = false;
      let dropletTimerId: number | null = null;

      const scheduleDroplet = () => {
        if (stopped || !sharedCtx || sharedCtx.state === 'closed') return;
        const delayMs = 680 + Math.random() * 1150;
        dropletTimerId = window.setTimeout(() => {
          if (stopped || !sharedCtx || sharedCtx.state === 'closed') return;
          try {
            const t = sharedCtx.currentTime;
            const osc = sharedCtx.createOscillator();
            const g = sharedCtx.createGain();
            const startFreq = 460 + Math.random() * 440;
            const endFreq = startFreq * (1.42 + Math.random() * 0.25);
            const dur = 0.055 + Math.random() * 0.04;

            osc.type = 'sine';
            osc.frequency.setValueAtTime(startFreq, t);
            osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);

            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.05, t + 0.012);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

            osc.connect(g);
            g.connect(masterGain);
            osc.start(t);
            osc.stop(t + dur + 0.02);
          } catch {
            // Ignore transient scheduling errors
          }
          scheduleDroplet();
        }, delayMs);
      };
      scheduleDroplet();

      stopCallbacks.push(() => {
        stopped = true;
        if (dropletTimerId !== null) {
          window.clearTimeout(dropletTimerId);
          dropletTimerId = null;
        }
        try {
          bedSource.stop();
          bedSource.disconnect();
          rippleSource.stop();
          rippleSource.disconnect();
          currentLfo.stop();
          currentLfo.disconnect();
          rippleFreqLfo.stop();
          rippleFreqLfo.disconnect();
          rippleAmpLfo.stop();
          rippleAmpLfo.disconnect();
        } catch {
          // Ignore
        }
      });
    } else {
      // 'bamboo': Gentle breeze rustling through bamboo leaves + hollow stalk sigh + soft woody taps
      const noiseBuffer = createPinkNoiseBuffer(ctx, 5);

      // Layer 1: Soft wind sweeping through bamboo foliage
      const leafSource = ctx.createBufferSource();
      leafSource.buffer = noiseBuffer;
      leafSource.loop = true;

      const leafHp = ctx.createBiquadFilter();
      leafHp.type = 'highpass';
      leafHp.frequency.setValueAtTime(290, now);

      const leafBp = ctx.createBiquadFilter();
      leafBp.type = 'bandpass';
      leafBp.frequency.setValueAtTime(760, now);
      leafBp.Q.setValueAtTime(1.3, now);

      const leafGain = ctx.createGain();
      leafGain.gain.setValueAtTime(0.62, now);

      const gustFreqLfo = ctx.createOscillator();
      const gustFreqDepth = ctx.createGain();
      gustFreqLfo.type = 'sine';
      gustFreqLfo.frequency.setValueAtTime(0.095, now);
      gustFreqDepth.gain.setValueAtTime(290, now);
      gustFreqLfo.connect(gustFreqDepth);
      gustFreqDepth.connect(leafBp.frequency);
      gustFreqLfo.start(now);

      const gustAmpLfo = ctx.createOscillator();
      const gustAmpDepth = ctx.createGain();
      gustAmpLfo.type = 'sine';
      gustAmpLfo.frequency.setValueAtTime(0.13, now);
      gustAmpDepth.gain.setValueAtTime(0.28, now);
      gustAmpLfo.connect(gustAmpDepth);
      gustAmpDepth.connect(leafGain.gain);
      gustAmpLfo.start(now);

      leafSource.connect(leafHp);
      leafHp.connect(leafBp);
      leafBp.connect(leafGain);
      leafGain.connect(masterGain);
      leafSource.start(now);

      // Layer 2: Airy hollow bamboo resonance (soft narrow bandpass harmonics)
      const stalkSource = ctx.createBufferSource();
      stalkSource.buffer = noiseBuffer;
      stalkSource.loop = true;

      const stalkBp1 = ctx.createBiquadFilter();
      stalkBp1.type = 'bandpass';
      stalkBp1.frequency.setValueAtTime(392, now); // G4 hollow tone
      stalkBp1.Q.setValueAtTime(7.5, now);

      const stalkBp2 = ctx.createBiquadFilter();
      stalkBp2.type = 'bandpass';
      stalkBp2.frequency.setValueAtTime(587.3, now); // D5 airy fifth
      stalkBp2.Q.setValueAtTime(8.5, now);

      const stalkGain = ctx.createGain();
      stalkGain.gain.setValueAtTime(0.32, now);

      const stalkSwellLfo = ctx.createOscillator();
      const stalkSwellDepth = ctx.createGain();
      stalkSwellLfo.type = 'sine';
      stalkSwellLfo.frequency.setValueAtTime(0.075, now);
      stalkSwellDepth.gain.setValueAtTime(0.16, now);
      stalkSwellLfo.connect(stalkSwellDepth);
      stalkSwellDepth.connect(stalkGain.gain);
      stalkSwellLfo.start(now);

      stalkSource.connect(stalkBp1);
      stalkSource.connect(stalkBp2);
      stalkBp1.connect(stalkGain);
      stalkBp2.connect(stalkGain);
      stalkGain.connect(masterGain);
      stalkSource.start(now, 2.1);

      // Layer 3: Occasional ultra-gentle hollow bamboo stalk knock in the breeze
      let stopped = false;
      let bambooTimerId: number | null = null;
      const pentatonicBambooHz = [293.66, 329.63, 392.0, 440.0, 523.25];

      const scheduleBambooKnock = () => {
        if (stopped || !sharedCtx || sharedCtx.state === 'closed') return;
        const delayMs = 2600 + Math.random() * 2900;
        bambooTimerId = window.setTimeout(() => {
          if (stopped || !sharedCtx || sharedCtx.state === 'closed') return;
          try {
            const t = sharedCtx.currentTime;
            const baseHz =
              pentatonicBambooHz[
                Math.floor(Math.random() * pentatonicBambooHz.length)
              ];

            const woodGain = sharedCtx.createGain();
            woodGain.gain.setValueAtTime(0.0001, t);
            woodGain.gain.linearRampToValueAtTime(0.14, t + 0.008);
            woodGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);

            const woodFilter = sharedCtx.createBiquadFilter();
            woodFilter.type = 'bandpass';
            woodFilter.frequency.setValueAtTime(baseHz * 1.4, t);
            woodFilter.Q.setValueAtTime(3.2, t);

            const bodyOsc = sharedCtx.createOscillator();
            bodyOsc.type = 'triangle';
            bodyOsc.frequency.setValueAtTime(baseHz, t);
            bodyOsc.frequency.exponentialRampToValueAtTime(baseHz * 0.94, t + 0.25);

            const overtoneOsc = sharedCtx.createOscillator();
            overtoneOsc.type = 'sine';
            overtoneOsc.frequency.setValueAtTime(baseHz * 2.42, t);

            const overtoneGain = sharedCtx.createGain();
            overtoneGain.gain.setValueAtTime(0.28, t);

            bodyOsc.connect(woodFilter);
            overtoneOsc.connect(overtoneGain);
            overtoneGain.connect(woodFilter);
            woodFilter.connect(woodGain);
            woodGain.connect(masterGain);

            bodyOsc.start(t);
            overtoneOsc.start(t);
            bodyOsc.stop(t + 0.38);
            overtoneOsc.stop(t + 0.38);
          } catch {
            // Ignore transient scheduling errors
          }
          scheduleBambooKnock();
        }, delayMs);
      };
      scheduleBambooKnock();

      stopCallbacks.push(() => {
        stopped = true;
        if (bambooTimerId !== null) {
          window.clearTimeout(bambooTimerId);
          bambooTimerId = null;
        }
        try {
          leafSource.stop();
          leafSource.disconnect();
          stalkSource.stop();
          stalkSource.disconnect();
          gustFreqLfo.stop();
          gustFreqLfo.disconnect();
          gustAmpLfo.stop();
          gustAmpLfo.disconnect();
          stalkSwellLfo.stop();
          stalkSwellLfo.disconnect();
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
