import confetti from 'canvas-confetti';
import { MAX_ROUNDS, type RoundData, type StageKey } from './game';

/** Use individual attempts: a later solve must never hide an earlier mistake. */
export function shouldCelebratePerfectDaily(
  mode: 'daily' | 'freeplay',
  stage: StageKey,
  correct: boolean,
  attemptsUsed: number,
  rounds: RoundData[],
): boolean {
  if (mode !== 'daily' || stage !== 'stage3' || !correct || attemptsUsed !== MAX_ROUNDS) return false;
  const attempts = rounds.flatMap(round => round.attempts);
  return attempts.length === MAX_ROUNDS && attempts.every(attempt => attempt.isCorrect) &&
    [0, 1, 2].every(index => {
      const stageRounds = rounds.filter(round => round.roundIndex === index);
      return stageRounds.length === 1 && stageRounds[0].attempts.length === 1;
    });
}

/** Confetti only; failures and reduced motion must never interrupt a result. */
export function fireDailyConfetti(): () => void {
  let canvas: HTMLCanvasElement | undefined;
  let burst: ReturnType<typeof confetti.create> | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (timeout) clearTimeout(timeout);
    try { burst?.reset(); } catch { /* optional effect */ }
    canvas?.remove();
  };
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return cleanup;
    canvas = document.createElement('canvas');
    canvas.dataset.testid = 'daily-confetti';
    Object.assign(canvas.style, {
      position: 'fixed', inset: '0', width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: '2147483647',
    });
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    burst = confetti.create(canvas, { resize: true, useWorker: true });
    timeout = setTimeout(cleanup, 2500);
    const animation = burst({
      particleCount: 100, spread: 85, startVelocity: 35, ticks: 90,
      origin: { x: 0.5, y: 0.6 }, disableForReducedMotion: true,
    });
    animation?.then(cleanup, cleanup);
  } catch { cleanup(); }
  return cleanup;
}