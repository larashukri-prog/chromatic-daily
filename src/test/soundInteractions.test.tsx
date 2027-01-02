import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameGrid } from '@/components/GameGrid';
import Index from '@/pages/Index';
import { sound } from '@/lib/sound';
import { getTodayString } from '@/lib/game';

const solution = ['#EF4444', null, '#3B82F6', null, null, null, null];
const gridProps = { phase: 'observation' as const, solution, playerGrid: Array(7).fill(null), result: null, selectedColor: null, verifying: false };

beforeEach(() => {
  localStorage.clear(); localStorage.setItem('hueday_onboarded', 'true'); localStorage.setItem('chromatic-has-played', 'true');
  sound.setEnabled(false);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('audio-only observation', () => {
  it('plays the visible color once without calling recall and stays silent on rerender', () => {
    const hear = vi.fn(); const recall = vi.fn();
    const view = render(<GameGrid {...gridProps} soundEnabled onObservationColor={hear} onCircleClick={recall} />);
    fireEvent.click(screen.getByRole('button', { name: 'Hear color at position 1' }));
    expect(hear).toHaveBeenCalledExactlyOnceWith('#EF4444'); expect(recall).not.toHaveBeenCalled();
    view.rerender(<GameGrid {...gridProps} soundEnabled onObservationColor={hear} onCircleClick={recall} />);
    expect(hear).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('button').filter((b) => b.hasAttribute('disabled'))).toHaveLength(5);
  });
  it('preserves disabled observation when sound is off and never leaks solution colors during recall', () => {
    const recall = vi.fn(); const view = render(<GameGrid {...gridProps} onCircleClick={recall} />);
    expect(screen.getAllByRole('button').every((b) => b.hasAttribute('disabled'))).toBe(true);
    view.rerender(<GameGrid {...gridProps} phase="recall" soundEnabled onCircleClick={recall} />);
    expect(screen.queryByRole('button', { name: /Hear color/ })).toBeNull();
    fireEvent.click(screen.getAllByRole('button')[0]); expect(recall).toHaveBeenCalledExactlyOnceWith(0);
  });
});

describe('shared picker and recall actions', () => {
  it.each(['daily', 'practice'] as const)('starts %s with sound ON when no preference is saved and preserves mute on remount', async (mode) => {
    localStorage.removeItem('chromatic-sound-enabled'); sound.refreshPreference();
    const play = vi.spyOn(sound, 'playColor').mockImplementation(() => {});
    const chime = vi.spyOn(sound, 'playSuccessChime').mockImplementation(() => {});
    vi.spyOn(sound, 'prepare').mockResolvedValue(null);
    if (mode === 'practice') localStorage.setItem('chromatic-daily', JSON.stringify({ lastPlayed: getTodayString(), rounds: [], finished: true }));
    const saved = localStorage.getItem('chromatic-daily');
    const view = render(<Index />);
    expect(screen.getByRole('button', { name: 'Turn sound off' })).toBeTruthy();
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole('button', { name: mode === 'practice' ? '✨ Keep Playing · Practice Mode' : 'Start' }));
    const colors = await screen.findAllByRole('button', { name: /Hear color at position/ }, { timeout: 4500 });
    fireEvent.click(colors[0]); expect(play).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await screen.findByTitle('Red'); expect(chime).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTitle('Red')); expect(play).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound off' }));
    expect(sound.getSnapshot()).toBe(false);
    expect(localStorage.getItem('chromatic-sound-enabled')).toBe('false');
    expect(localStorage.getItem('chromatic-daily')).toBe(saved);
    view.unmount(); sound.refreshPreference(); render(<Index />);
    expect(screen.getByRole('button', { name: 'Turn sound on' })).toBeTruthy();
  });
  it.each([
    ['daily', true], ['daily', false], ['practice', true], ['practice', false],
  ] as const)('keeps an earned Speed Star silent in %s with sound enabled=%s', async (mode, enabled) => {
    const chime = vi.spyOn(sound, 'playSuccessChime').mockImplementation(() => {});
    const celebration = vi.spyOn(sound, 'playCelebration').mockImplementation(() => {});
    vi.spyOn(sound, 'prepare').mockResolvedValue(null);
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { vibrate }));
    if (mode === 'practice') {
      localStorage.setItem('chromatic-daily', JSON.stringify({ lastPlayed: getTodayString(), rounds: [], finished: true }));
    }
    const saved = localStorage.getItem('chromatic-daily');
    const view = render(<Index />);
    if (enabled) fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(await screen.findByRole('button', { name: mode === 'practice' ? '✨ Keep Playing · Practice Mode' : 'Start' }));
    // Practice starts with the existing three-second countdown.
    fireEvent.click(await screen.findByRole('button', { name: "I'm ready" }, { timeout: 4500 }));
    expect(view.container.querySelector('span.text-6xl')?.textContent).toBe('⭐️');
    expect(vibrate).toHaveBeenCalledExactlyOnceWith(50);
    await screen.findByTitle('Red');
    expect(chime).not.toHaveBeenCalled();
    expect(celebration).not.toHaveBeenCalled();
    expect(localStorage.getItem('chromatic-daily')).toBe(saved);
  });
  it('plays picker notes while recall placement, overwrite and removal stay silent without altering input rules', async () => {
    const play = vi.spyOn(sound, 'playColor').mockImplementation(() => {});
    const chime = vi.spyOn(sound, 'playSuccessChime').mockImplementation(() => {});
    const view = render(<Index />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(await screen.findByRole('button', { name: "I'm ready" }));
    await screen.findByTitle('Red'); expect(chime).not.toHaveBeenCalled();
    const tile = (index: number) => view.container.querySelector<HTMLButtonElement>(`[data-ph-capture-attribute-tile-index="${index}"]`)!;
    await waitFor(() => expect(tile(0)).not.toBeDisabled());
    fireEvent.click(tile(0)); expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTitle('Red')); expect(play).toHaveBeenCalledExactlyOnceWith('#EF4444');
    await screen.findByText('1/3 colors placed'); play.mockClear();
    fireEvent.click(screen.getByTitle('Blue')); expect(play).toHaveBeenCalledExactlyOnceWith('#3B82F6'); play.mockClear();
    fireEvent.click(tile(1)); expect(play).not.toHaveBeenCalled();
    fireEvent.click(tile(0)); expect(play).not.toHaveBeenCalled();
    fireEvent.click(tile(0)); expect(play).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText('1/3 colors placed')).toBeTruthy());
    fireEvent.click(tile(2)); fireEvent.click(tile(3)); play.mockClear();
    fireEvent.click(tile(4)); expect(play).not.toHaveBeenCalled();
    expect(screen.getByText('3/3 colors placed')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    fireEvent.click(tile(0));
    fireEvent.click(screen.getByTitle('Red')); expect(play).toHaveBeenCalledExactlyOnceWith('#EF4444');
    play.mockClear(); fireEvent.click(tile(0)); expect(play).not.toHaveBeenCalled();
    expect(screen.getByText('0/3 colors placed')).toBeTruthy();
  });
  it('observation taps leave the daily data and Ready control intact', async () => {
    const play = vi.spyOn(sound, 'playColor').mockImplementation(() => {});
    vi.spyOn(sound, 'prepare').mockResolvedValue(null);
    render(<Index />); fireEvent.click(screen.getByRole('button', { name: 'Turn sound on' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    const colors = await screen.findAllByRole('button', { name: /Hear color at position/ });
    expect(colors).toHaveLength(3); fireEvent.click(colors[0]);
    expect(play).toHaveBeenCalledTimes(1); expect(localStorage.getItem('chromatic-daily')).toBeNull();
    expect(screen.getByRole('button', { name: "I'm ready" })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Turn sound off' }));
    expect(screen.queryByRole('button', { name: /Hear color at position/ })).toBeNull();
  });
});