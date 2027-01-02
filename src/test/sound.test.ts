import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COLOR_NOTES, noteForColor, noteFrequency, SoundService, SOUND_STORAGE_KEY } from '@/lib/sound';

function audioMock(state = 'running') {
  const oscillators: any[] = [];
  const gains: any[] = [];
  const context = {
    state, currentTime: 1, destination: {},
    resume: vi.fn(async () => { context.state = 'running'; }),
    suspend: vi.fn(async () => { context.state = 'suspended'; }),
    createOscillator: vi.fn(() => {
      const oscillator = { frequency: { value: 0 }, connect: vi.fn(), disconnect: vi.fn(), start: vi.fn(), stop: vi.fn(), onended: null };
      oscillators.push(oscillator);
      return oscillator;
    }),
    createGain: vi.fn(() => {
      const gain = { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() }, connect: vi.fn(), disconnect: vi.fn() };
      gains.push(gain);
      return gain;
    }),
  };
  const factory = vi.fn(() => context as unknown as AudioContext);
  const clip = { play: vi.fn(async () => {}), pause: vi.fn(), currentTime: 0, volume: 0 };
  const clipFactory = vi.fn(() => clip as unknown as HTMLAudioElement);
  const service = new SoundService({ storage: localStorage, createContext: factory, createClip: clipFactory });
  return { service, context, factory, oscillators, gains, clip, clipFactory };
}
const flush = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };

beforeEach(() => localStorage.clear());

describe('fixed color notes', () => {
  it.each([
    ['#EF4444', 'D3', 50], ['#FD9349', 'E3', 52], ['#FDE047', 'F3', 53],
    ['#2DD4D4', 'G3', 55], ['#8B5CF6', 'A3', 57], ['#7AC00F', 'Bb3', 58],
    ['#EC4899', 'C4', 60], ['#3B82F6', 'D4', 62], ['#8B5C33', 'E4', 64],
  ])('maps %s permanently to %s', (hex, note, midi) => {
    expect(noteForColor(String(hex).toLowerCase())).toEqual({ hex, note, midi });
  });
  it('uses nine distinct pitches with A4 at 440 Hz', () => {
    expect(new Set(COLOR_NOTES.map((n) => n.midi)).size).toBe(9);
    expect(noteFrequency(69)).toBe(440);
    expect(noteFrequency(74) / noteFrequency(62)).toBeCloseTo(2);
  });
  it('lowers every color exactly one octave while retaining distinct intervals', () => {
    const previousMidi = [62, 64, 65, 67, 69, 70, 72, 74, 76];
    COLOR_NOTES.forEach((note, index) => {
      expect(note.midi).toBe(previousMidi[index] - 12);
      expect(noteFrequency(note.midi)).toBeCloseTo(noteFrequency(previousMidi[index]) / 2);
    });
  });
  it.each([null, '#D1D5DB', '#000000', '#FFFFFF', '#NOTREAL'])('keeps neutral or unknown %s silent', (hex) => {
    expect(noteForColor(hex)).toBeUndefined();
  });
});

describe('warm rounded color-note sound', () => {
  it('uses one pure sine tone with a gentle 40ms onset', async () => {
    const { service, gains, oscillators } = audioMock(); service.setEnabled(true);
    service.playColor('#EF4444'); await flush();
    expect(gains).toHaveLength(1);
    expect(oscillators).toHaveLength(1);
    expect(oscillators[0].type).toBe('sine');
    [0.09].forEach((volume, index) => {
      expect(gains[index].gain.setValueAtTime).toHaveBeenCalledWith(0.0001, 1);
      expect(gains[index].gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(1, volume, 1.04);
    });
  });
  it('fades smoothly over 1.2 seconds and cleans up the tone', async () => {
    const { service, gains, oscillators } = audioMock(); service.setEnabled(true);
    service.playColor('#EF4444'); await flush();
    [1.2].forEach((decay, index) => {
      expect(gains[index].gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(2, 0.0001, 1 + decay);
      expect(oscillators[index].stop).toHaveBeenCalledWith(1 + decay + 0.04);
    });
    oscillators[0].onended();
    expect(oscillators.every((oscillator) => oscillator.disconnect.mock.calls.length === 1)).toBe(true);
  });
  it('matches the reward to a quiet rounded A3 tone with a soft onset and short fade', async () => {
    const { service, gains, oscillators } = audioMock(); service.setEnabled(true);
    service.playSuccessChime(); await flush();
    expect(oscillators).toHaveLength(1);
    expect(oscillators[0].frequency.value).toBe(220);
    expect(oscillators[0].type).toBe('sine');
    expect(gains[0].gain.setValueAtTime).toHaveBeenCalledWith(0.0001, 1);
    expect(gains[0].gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(1, 0.09, 1.04);
    expect(gains[0].gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(2, 0.0001, 1.6);
    expect(oscillators[0].stop).toHaveBeenCalledWith(1.6);
    oscillators[0].onended();
    expect(oscillators[0].disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('sound lifecycle', () => {
  it('defaults ON without initializing audio or changing storage', () => {
    const { service, factory, clipFactory, oscillators, clip } = audioMock();
    expect(service.getSnapshot()).toBe(true);
    expect(factory).not.toHaveBeenCalled(); expect(clipFactory).not.toHaveBeenCalled();
    expect(oscillators).toHaveLength(0); expect(clip.play).not.toHaveBeenCalled();
    expect(localStorage.getItem(SOUND_STORAGE_KEY)).toBeNull();
  });
  it('restores saved OFF and creates no context or media while muted', async () => {
    localStorage.setItem(SOUND_STORAGE_KEY, 'false');
    const { service, factory, clipFactory } = audioMock();
    expect(service.getSnapshot()).toBe(false);
    service.playColor('#EF4444'); service.playSuccessChime(); service.playCelebration();
    await service.prepare();
    expect(factory).not.toHaveBeenCalled(); expect(clipFactory).not.toHaveBeenCalled();
  });
  it('restores ON lazily and shares one context across all notes and the chime', async () => {
    localStorage.setItem(SOUND_STORAGE_KEY, 'true');
    const { service, factory, oscillators } = audioMock();
    expect(service.getSnapshot()).toBe(true); expect(factory).not.toHaveBeenCalled();
    for (const color of COLOR_NOTES) { service.playColor(color.hex); await flush(); }
    service.playSuccessChime(); await flush();
    expect(factory).toHaveBeenCalledTimes(1);
    expect(oscillators.slice(0, 9).map((o) => o.frequency.value))
      .toEqual(COLOR_NOTES.map((n) => noteFrequency(n.midi)));
    expect(oscillators.at(-1).frequency.value).toBe(220);
  });
  it('persists only the sound key and notifies all subscribers', () => {
    localStorage.setItem('chromatic-daily', 'historical-results');
    const { service } = audioMock(); const listener = vi.fn(); const unsubscribe = service.subscribe(listener);
    service.setEnabled(true); service.setEnabled(false);
    expect(localStorage.getItem(SOUND_STORAGE_KEY)).toBe('false');
    expect(localStorage.getItem('chromatic-daily')).toBe('historical-results');
    expect(listener).toHaveBeenCalledTimes(2); unsubscribe();
    service.setEnabled(false); expect(listener).toHaveBeenCalledTimes(2);
  });
  it('plays once per intentional request, including repeated taps, and never on preference updates', async () => {
    const { service, oscillators } = audioMock(); service.setEnabled(true); await flush();
    expect(oscillators).toHaveLength(0);
    service.playColor('#EF4444'); service.playColor('#EF4444'); await flush();
    expect(oscillators).toHaveLength(2);
    service.playColor(null); service.playColor('#D1D5DB'); await flush(); expect(oscillators).toHaveLength(2);
  });
  it('immediately stops notes and the celebration clip when muted, preventing new rewards', async () => {
    const { service, oscillators, clip, context } = audioMock(); service.setEnabled(true);
    service.playColor('#EF4444'); service.playCelebration(); await flush();
    expect(clip.play).toHaveBeenCalledTimes(1); service.setEnabled(false);
    expect(clip.pause).toHaveBeenCalled(); expect(context.suspend).toHaveBeenCalled();
    expect(oscillators.every((o) => o.disconnect.mock.calls.length === 1)).toBe(true);
    service.playSuccessChime(); service.playCelebration(); service.playColor('#EF4444'); await flush();
    expect(oscillators).toHaveLength(1); expect(clip.play).toHaveBeenCalledTimes(1);
  });
  it('never starts a delayed note or chime after mute during resume', async () => {
    localStorage.setItem(SOUND_STORAGE_KEY, 'true');
    const { service, context, oscillators } = audioMock('suspended'); let resume!: () => void;
    context.resume.mockImplementation(() => new Promise<void>((resolve) => { resume = () => { context.state = 'running'; resolve(); }; }));
    service.playColor('#EF4444'); service.setEnabled(false); resume(); await flush();
    expect(oscillators).toHaveLength(0); expect(context.state).toBe('suspended');
  });
  it('pauses a late celebration play completion after mute', async () => {
    const { service, clip } = audioMock(); let finish!: () => void;
    clip.play.mockImplementation(() => new Promise<void>((resolve) => { finish = resolve; }));
    service.setEnabled(true); service.playCelebration(); service.setEnabled(false);
    clip.pause.mockClear(); finish(); await flush(); expect(clip.pause).toHaveBeenCalledTimes(1);
  });
  it('releases completed voices and bounds overlapping note tails', async () => {
    const { service, oscillators, gains } = audioMock(); service.setEnabled(true);
    for (let i = 0; i < 5; i++) { service.playColor('#EF4444'); await flush(); }
    expect(gains[0].gain.setTargetAtTime).toHaveBeenCalledWith(0.0001, 1, 0.008);
    expect(oscillators[0].stop).toHaveBeenLastCalledWith(1.04);
    oscillators[0].onended();
    expect(oscillators[0].disconnect).toHaveBeenCalledTimes(1);
    oscillators[4].onended(); expect(oscillators[4].disconnect).toHaveBeenCalledTimes(1);
    service.stop(); expect(oscillators.every((o) => o.disconnect.mock.calls.length === 1)).toBe(true);
  });
  it('synchronizes another tab without autoplay', () => {
    const { service, factory } = audioMock(); localStorage.setItem(SOUND_STORAGE_KEY, 'true');
    service.refreshPreference(); expect(service.getSnapshot()).toBe(true); expect(factory).not.toHaveBeenCalled();
    localStorage.setItem(SOUND_STORAGE_KEY, 'false'); service.refreshPreference(); expect(service.getSnapshot()).toBe(false);
    localStorage.removeItem(SOUND_STORAGE_KEY); service.refreshPreference(); expect(service.getSnapshot()).toBe(true);
    expect(factory).not.toHaveBeenCalled();
  });
  it('defaults ON lazily when storage cannot be read', () => {
    const createContext = vi.fn(); const createClip = vi.fn();
    const service = new SoundService({ storage: { getItem: () => { throw Error('blocked'); }, setItem: vi.fn() }, createContext, createClip });
    expect(service.getSnapshot()).toBe(true);
    expect(createContext).not.toHaveBeenCalled(); expect(createClip).not.toHaveBeenCalled();
  });
  it('tolerates unavailable audio, denied resume and blocked storage or media', async () => {
    const service = new SoundService({ storage: { getItem: () => { throw Error(); }, setItem: () => { throw Error(); } }, createContext: () => { throw Error(); }, createClip: () => { throw Error(); } });
    expect(() => { service.setEnabled(true); service.playColor('#EF4444'); service.playSuccessChime(); service.playCelebration(); service.stop(); }).not.toThrow();
    expect(await service.prepare()).toBeNull();
    const mock = audioMock('suspended'); mock.context.resume.mockRejectedValue(Error('blocked'));
    mock.service.setEnabled(true); mock.service.playColor('#EF4444'); await flush();
    expect(mock.oscillators).toHaveLength(0);
  });
});