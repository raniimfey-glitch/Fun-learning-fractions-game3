export const SOUND_STORAGE_KEY = 'raniimfey-fractions-sound';

let audioCtx: AudioContext | null = null;

export function loadSoundPref(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundPref(on: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Ignore storage errors
  }
}

export function unlockAudio(): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  } catch {
    // Ignore audio errors
  }
}

function tones(notes: number[], step: number, type: OscillatorType, soundOn: boolean): void {
  if (!soundOn) return;
  unlockAudio();
  if (!audioCtx) return;
  const ctx = audioCtx;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime + i * step;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + step * 1.8);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + step * 2);
  });
}

function say(text: string, soundOn: boolean): void {
  if (!soundOn || typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    const voice = window.speechSynthesis
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (!voice) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  } catch {
    // Ignore speech errors
  }
}

export function cancelSpeech(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function playOk(soundOn: boolean): void {
  tones([523, 659, 784], 0.11, 'sine', soundOn);
  say(pick(['أحسنت', 'ممتاز', 'رائع', 'أنت بطل']), soundOn);
}

export function playRetry(soundOn: boolean): void {
  tones([330, 262], 0.16, 'triangle', soundOn);
  say(pick(['حاول مرة أخرى', 'لا بأس، حاول من جديد']), soundOn);
}

export function playWin(soundOn: boolean): void {
  tones([523, 659, 784, 1047, 784, 1047], 0.13, 'sine', soundOn);
  say('مبروك، أنهيت المرحلة', soundOn);
}
