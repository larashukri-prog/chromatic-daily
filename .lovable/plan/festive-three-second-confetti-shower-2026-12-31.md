# Festive three-second confetti shower

## Requested outcome
Replace the short single burst with a festive shower lasting three seconds: larger colorful pieces, wider opening bursts, and gently falling confetti across the screen.

## Preserve
- Start at the existing moment immediately before the final Perfect Recall card, without delaying the card.
- Celebrate only a flawless three-stage daily game, once per completed game.
- Keep Practice Mode, progression, timers, saved history, sharing, analytics, copy, layout, and all other styling unchanged.
- Respect reduced-motion preferences and keep the overlay non-interactive.
- Do not publish automatically.

## Implementation
1. Update only the isolated daily animation helper and its animation tests.
2. Start with wider paired bursts using larger pieces in the game's colorful palette, then emit modest batches from across the upper edge for a gentle falling shower.
3. Budget emission and particle lifetime within a three-second total effect, tapering emissions before the end so the last pieces can fall. Remove the overlay at three seconds.
4. Cancel every scheduled emission and cleanup timer on cleanup or unmount. Keep cleanup idempotent and failures harmless. A completed early burst must not prematurely end the remaining shower.

## Technical details
- Continue using the installed canvas-confetti package, one overlay canvas, and its existing worker setup.
- Adjust particle size, spread, velocity, gravity, and lifetime only inside src/lib/dailyConfetti.ts.
- Leave shouldCelebratePerfectDaily and the Index call site unchanged.
- Keep emissions bounded for lightweight desktop and phone playback.
- Update src/test/dailyConfetti.test.ts to verify immediate start, sustained emission, three-second cleanup, cancellation, reduced motion, and failure handling; retain all eligibility tests.

## Verification
- Run the focused tests and check the latest build result.
- Exercise flawless daily completion on desktop and phone: confirm the wider shower begins before the card, lasts three seconds, and does not block controls.
- Recheck mistake paths, no replay on reload, unchanged saved results, and Practice Mode isolation.
- Report results without publishing.