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
  const emissions: ReturnType<typeof setTimeout>[] = [];
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (timeout) clearTimeout(timeout);
    emissions.forEach(clearTimeout);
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
    timeout = setTimeout(cleanup, 3000);
    const launch = (options: confetti.Options) => {
      if (cleaned) return;
      try {
        const animation = burst!({
          colors: ['#EF4444', '#FD9349', '#FDE047', '#2DD4D4', '#8B5CF6', '#7AC00F'],
          scalar: 1.5, gravity: 0.8, drift: 0, ticks: 130,
          disableForReducedMotion: true, ...options,
        });
        // A finished opening burst must not cancel the scheduled falling shower.
        animation?.then(undefined, cleanup);
      } catch { cleanup(); }
    };
    launch({ particleCount: 55, angle: 60, spread: 90, startVelocity: 42, origin: { x: 0.15, y: 0.65 } });
    launch({ particleCount: 55, angle: 120, spread: 90, startVelocity: 42, origin: { x: 0.85, y: 0.65 } });
    for (let batch = 1; batch <= 8 && !cleaned; batch++) {
      emissions.push(setTimeout(() => launch({
        particleCount: 14, angle: 270, spread: 100, startVelocity: 8, ticks: 100,
        origin: { x: 0.1 + Math.random() * 0.8, y: 0.02 },
      }), batch * 150));
    }
  } catch { cleanup(); }
  return cleanup;
}