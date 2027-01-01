import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_ROUNDS, getCurrentRoundInfo, saveRoundAttempt } from '@/lib/game';

const grid = (c: string) => [c, c, c, null, null, null, null];
const total = () => getCurrentRoundInfo().totalAttemptsUsed;

describe('daily attempt counting', () => {
  beforeEach(() => localStorage.clear());

  it('records one attempt when the same answer is verified twice in a row', () => {
    saveRoundAttempt(0, false, grid('#111111'), grid('#222222'));
    const again = saveRoundAttempt(0, false, grid('#111111'), grid('#222222'));
    expect(total()).toBe(1);
    expect(again.finished).toBe(false);
  });

  it('still ends the day after three separate rounds', () => {
    saveRoundAttempt(0, true, grid('#AAAAAA'), grid('#AAAAAA'));
    expect(getCurrentRoundInfo().finished).toBe(false);
    saveRoundAttempt(1, true, grid('#BBBBBB'), grid('#BBBBBB'));
    expect(getCurrentRoundInfo().finished).toBe(false);
    const last = saveRoundAttempt(2, false, grid('#CCCCCC'), grid('#DDDDDD'));
    expect(total()).toBe(MAX_ROUNDS);
    expect(last.finished).toBe(true);
  });

  it('a double tap on round one does not end the day after round two', () => {
    saveRoundAttempt(0, false, grid('#111111'), grid('#222222'));
    saveRoundAttempt(0, false, grid('#111111'), grid('#222222'));
    saveRoundAttempt(1, false, grid('#333333'), grid('#444444'));
    expect(total()).toBe(2);
    expect(getCurrentRoundInfo().finished).toBe(false);
  });
});
