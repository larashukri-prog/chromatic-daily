/** Optional sound: fixed color identities, independent of daily shapes and seeds. */
export const SOUND_STORAGE_KEY = 'chromatic-sound-enabled';
export const COLOR_NOTES = [
  { hex: '#EF4444', note: 'D3', midi: 50 },
  { hex: '#FD9349', note: 'E3', midi: 52 },
  { hex: '#FDE047', note: 'F3', midi: 53 },
  { hex: '#2DD4D4', note: 'G3', midi: 55 },
  { hex: '#8B5CF6', note: 'A3', midi: 57 },
  { hex: '#7AC00F', note: 'Bb3', midi: 58 },
  { hex: '#EC4899', note: 'C4', midi: 60 },
  { hex: '#3B82F6', note: 'D4', midi: 62 },
  { hex: '#8B5C33', note: 'E4', midi: 64 },
] as const;

export function noteForColor(hex: string | null) {
  return COLOR_NOTES.find((color) => color.hex === hex?.toUpperCase());
}

export const noteFrequency = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

type Voice = { releasing: boolean; stop: (immediate?: boolean) => void };
type SoundOptions = {
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
  createContext?: () => AudioContext;
  createClip?: () => HTMLAudioElement;
};

/** Shared lifecycle for notes and existing rewards. Methods are called from gestures only. */
export class SoundService {
  private enabled = false;
  private context: AudioContext | null = null;
  private clip: HTMLAudioElement | null = null;
  private voices = new Set<Voice>();
  private listeners = new Set<() => void>();
  private generation = 0;
  private options: SoundOptions;

  constructor(options: SoundOptions = {}) {
    this.options = options;
    try { this.enabled = this.storage()?.getItem(SOUND_STORAGE_KEY) === 'true'; } catch { /* optional storage */ }
  }

  private storage() {
    return this.options.storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  }

  getSnapshot = () => this.enabled;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  refreshPreference() {
    try {
      this.enabled = this.storage()?.getItem(SOUND_STORAGE_KEY) === 'true';
      if (!this.enabled) this.stop();
      this.listeners.forEach((listener) => listener());
    } catch { /* optional storage */ }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    try { this.storage()?.setItem(SOUND_STORAGE_KEY, String(enabled)); } catch { /* play without persistence */ }
    if (!enabled) this.stop();
    this.listeners.forEach((listener) => listener());
    if (enabled) void this.prepare();
  }

  /** Called on the first fresh gesture, including when ON was restored from storage. */
  prepare = async (): Promise<AudioContext | null> => {
    if (!this.enabled) return null;
    // Prepare the existing reward clip after a gesture, not at initial page load.
    this.prepareCelebration();
    const generation = this.generation;
    try {
      if (!this.context) {
        if (this.options.createContext) this.context = this.options.createContext();
        else {
          const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Context) return null;
          this.context = new Context();
        }
      }
      const context = this.context;
      if (context.state === 'suspended') await context.resume();
      if (!this.enabled || generation !== this.generation) {
        // A late resume must not undo a newer mute or lifecycle stop.
        if (!this.enabled) void context.suspend().catch(() => {});
        return null;
      }
      return context.state === 'running' ? context : null;
    } catch { return null; }
  };

  /** Replace this synthesis implementation with licensed buffers later; callers stay unchanged. */
  playColor(hex: string | null) {
    const note = noteForColor(hex);
    if (!note || !this.enabled) return;
    const generation = this.generation;
    void this.prepare().then((context) => {
      if (!context || !this.enabled || generation !== this.generation) return;
      this.createVoice(context, noteFrequency(note.midi), false);
    }).catch(() => {});
  }

  playSuccessChime() {
    if (!this.enabled) return;
    const generation = this.generation;
    void this.prepare().then((context) => {
      if (context && this.enabled && generation === this.generation) this.createVoice(context, 220, true);
    }).catch(() => {});
  }

  private createVoice(context: AudioContext, frequency: number, chime: boolean) {
    // Limit tails during rapid taps without suppressing valid intentional actions.
    const active = [...this.voices].filter((voice) => !voice.releasing);
    if (active.length >= 4) active[0].stop();
    const oscillators: OscillatorNode[] = [];
    const gains: GainNode[] = [];
    let stopped = false;
    const disconnect = () => {
      if (stopped) return;
      stopped = true;
      oscillators.forEach((oscillator) => oscillator.disconnect());
      gains.forEach((gain) => gain.disconnect());
      this.voices.delete(voice);
    };
    const voice: Voice = {
      releasing: false,
      stop: (immediate = false) => {
        if (stopped) return;
        if (voice.releasing && !immediate) return;
        voice.releasing = true;
        if (!immediate) gains.forEach((gain) => {
          gain.gain.cancelScheduledValues(context.currentTime);
          gain.gain.setTargetAtTime(0.0001, context.currentTime, 0.008);
        });
        oscillators.forEach((oscillator) => {
          try { oscillator.stop(immediate ? undefined : context.currentTime + 0.04); } catch { /* already ended */ }
        });
        if (immediate) disconnect();
      },
    };
    this.voices.add(voice);
    try {
      const now = context.currentTime;
      // Muted pluck: restrained harmonics lose brightness before the fundamental fades.
      const partials = chime ? [[1, 0.09, 0.6]] : [[1, 0.065, 0.7], [2, 0.016, 0.35], [3, 0.006, 0.2]];
      partials.forEach(([ratio, volume, decay]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillators.push(oscillator);
        gains.push(gain);
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency * ratio;
        oscillator.connect(gain);
        gain.connect(context.destination);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(volume, now + (chime ? 0.04 : 0.025));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
        oscillator.start(now);
        oscillator.stop(now + decay + (chime ? 0 : 0.04));
      });
      // The longest-lived fundamental owns cleanup for the entire voice.
      oscillators[0].onended = disconnect;
    } catch { voice.stop(true); }
  }

  private prepareCelebration() {
    try {
      if (!this.clip) {
        this.clip = this.options.createClip?.() ?? new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_d1718ab41b.mp3');
        this.clip.preload = 'auto';
        this.clip.volume = 0.5;
      }
      return this.clip;
    } catch { return null; }
  }

  playCelebration() {
    if (!this.enabled) return;
    const generation = this.generation;
    try {
      const clip = this.prepareCelebration();
      if (!clip) return;
      clip.currentTime = 0;
      void clip.play().then(() => {
        if (!this.enabled || generation !== this.generation) clip.pause();
      }).catch(() => {});
    } catch { /* reward visuals do not depend on audio */ }
  }

  /** Mute, hidden-tab and unmount cleanup also invalidate pending async playback. */
  stop = () => {
    this.generation += 1;
    this.voices.forEach((voice) => voice.stop(true));
    try { this.clip?.pause(); } catch { /* unavailable media */ }
    try { if (this.context) void this.context.suspend().catch(() => {}); } catch { /* unavailable audio */ }
  };
}

export const sound = new SoundService();