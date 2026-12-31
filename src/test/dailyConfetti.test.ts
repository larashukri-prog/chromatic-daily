import { afterEach, describe, expect, it, vi } from 'vitest';
import confetti from 'canvas-confetti';
import { fireDailyConfetti, shouldCelebratePerfectDaily } from '@/lib/dailyConfetti';
import type { RoundData, StageKey } from '@/lib/game';

vi.mock('canvas-confetti', () => ({ default: { create: vi.fn() } }));

const rounds = (correctness = [true, true, true]): RoundData[] => correctness.map((isCorrect, roundIndex) => ({
  roundIndex, solved: isCorrect, solution: [],
  attempts: [{ isCorrect, grid: [], solution: [] }],
}));

afterEach(() => { vi.restoreAllMocks(); vi.clearAllMocks(); vi.useRealTimers(); document.body.innerHTML = ''; });

describe('flawless daily eligibility', () => {
  it('celebrates exactly three correct stages on the final daily stage', () => {
    expect(shouldCelebratePerfectDaily('daily', 'stage3', true, 3, rounds())).toBe(true);
  });
  it.each<StageKey>(['stage1', 'stage2', 'stage1b', 'stage1c', 'stage2r'])('never celebrates %s', stage => {
    expect(shouldCelebratePerfectDaily('daily', stage, true, 3, rounds())).toBe(false);
  });
  it.each([[false, true, true], [true, false, true], [true, true, false]])('rejects mistakes in %j', (...correctness) => {
    expect(shouldCelebratePerfectDaily('daily', 'stage3', correctness[2], 3, rounds(correctness))).toBe(false);
  });
  it('does not treat solved rounds as proof of zero mistakes', () => {
    const history = rounds();
    history[0].attempts.unshift({ isCorrect: false, grid: [], solution: [] });
    expect(shouldCelebratePerfectDaily('daily', 'stage3', true, 3, history)).toBe(false);
  });
  it('rejects incomplete, extra, and duplicate-stage histories', () => {
    expect(shouldCelebratePerfectDaily('daily', 'stage3', true, 2, rounds().slice(0, 2))).toBe(false);
    expect(shouldCelebratePerfectDaily('daily', 'stage3', true, 4, rounds([true, true, true, true]))).toBe(false);
    const history = rounds();
    history[2].roundIndex = 1;
    expect(shouldCelebratePerfectDaily('daily', 'stage3', true, 3, history)).toBe(false);
  });
  it('never celebrates Practice Mode through the daily path', () => {
    expect(shouldCelebratePerfectDaily('freeplay', 'stage3', true, 3, rounds())).toBe(false);
  });
});

describe('isolated animation', () => {
  it('starts synchronously and cleans up its non-interactive overlay', () => {
    vi.useFakeTimers();
    const burst = Object.assign(vi.fn(() => null), { reset: vi.fn() });
    vi.mocked(confetti.create).mockReturnValue(burst);
    const cleanup = fireDailyConfetti();
    expect(burst).toHaveBeenCalledTimes(2);
    expect(burst).toHaveBeenCalledWith(expect.objectContaining({ scalar: 1.5, particleCount: 55, spread: 90 }));
    const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="daily-confetti"]');
    expect(canvas?.style.pointerEvents).toBe('none');
    vi.advanceTimersByTime(1200);
    expect(burst).toHaveBeenCalledTimes(10);
    expect(burst).toHaveBeenLastCalledWith(expect.objectContaining({ particleCount: 14, angle: 270 }));
    vi.advanceTimersByTime(1799);
    expect(document.querySelector('canvas')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.querySelector('canvas')).toBeNull();
    expect(burst.reset).toHaveBeenCalled();
    expect(() => cleanup()).not.toThrow();
    expect(burst.reset).toHaveBeenCalledTimes(1);
  });
  it('skips motion for visitors who request reduced motion', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    fireDailyConfetti();
    expect(confetti.create).not.toHaveBeenCalled();
    expect(document.querySelector('canvas')).toBeNull();
  });
  it('does not end the shower when an opening burst finishes', async () => {
    vi.useFakeTimers();
    const burst = Object.assign(vi.fn(() => Promise.resolve(null)), { reset: vi.fn() });
    vi.mocked(confetti.create).mockReturnValue(burst);
    fireDailyConfetti();
    expect(document.querySelector('canvas')).not.toBeNull();
    await Promise.resolve();
    expect(document.querySelector('canvas')).not.toBeNull();
    vi.advanceTimersByTime(150);
    expect(burst).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(2850);
    expect(document.querySelector('canvas')).toBeNull();
    expect(burst.reset).toHaveBeenCalled();
  });
  it('cancels pending shower batches on early cleanup', () => {
    vi.useFakeTimers();
    const burst = Object.assign(vi.fn(() => null), { reset: vi.fn() });
    vi.mocked(confetti.create).mockReturnValue(burst);
    const cleanup = fireDailyConfetti();
    cleanup();
    vi.advanceTimersByTime(3000);
    expect(burst).toHaveBeenCalledTimes(2);
    expect(burst.reset).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('stops scheduled emissions if a later batch throws', () => {
    vi.useFakeTimers();
    const burst = Object.assign(vi.fn(() => null), { reset: vi.fn() });
    burst.mockImplementationOnce(() => null).mockImplementationOnce(() => null)
      .mockImplementationOnce(() => { throw new Error('Animation failed'); });
    vi.mocked(confetti.create).mockReturnValue(burst);
    fireDailyConfetti();
    expect(() => vi.advanceTimersByTime(3000)).not.toThrow();
    expect(burst).toHaveBeenCalledTimes(3);
    expect(document.querySelector('canvas')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('cannot block the result if canvas creation fails', () => {
    vi.mocked(confetti.create).mockImplementation(() => { throw new Error('Canvas unavailable'); });
    expect(() => fireDailyConfetti()).not.toThrow();
    expect(document.querySelector('canvas')).toBeNull();
  });
  it('handles a rejected animation without leaving an overlay', async () => {
    const burst = Object.assign(vi.fn(() => Promise.reject(new Error('Animation failed'))), { reset: vi.fn() });
    vi.mocked(confetti.create).mockReturnValue(burst);
    expect(() => fireDailyConfetti()).not.toThrow();
    await Promise.resolve();
    expect(document.querySelector('canvas')).toBeNull();
  });
});