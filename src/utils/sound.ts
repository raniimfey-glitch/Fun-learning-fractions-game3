let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, startDelay: number, volume = 0.08, type: OscillatorType = 'sine') {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + startDelay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSuccessSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 0, 0.08, 'triangle');
  playTone(659.25, 0.18, 0.09, 0.08, 'triangle');
  playTone(783.99, 0.24, 0.18, 0.07, 'triangle');
}

export function playErrorSound(enabled: boolean) {
  if (!enabled) return;
  playTone(260, 0.14, 0, 0.06, 'sine');
  playTone(220, 0.18, 0.09, 0.05, 'sine');
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.05, 0, 0.035, 'sine');
}

export function playCompleteSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 0, 0.08, 'triangle');
  playTone(659.25, 0.14, 0.11, 0.08, 'triangle');
  playTone(783.99, 0.14, 0.22, 0.08, 'triangle');
  playTone(1046.5, 0.36, 0.33, 0.09, 'triangle');
}
