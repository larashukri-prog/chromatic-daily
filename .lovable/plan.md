# Flawless daily confetti

## Confirmed current behavior
- `canvas-confetti` and its types are already installed.
- The daily verification flow in `src/pages/Index.tsx` currently celebrates any correct terminal attempt, including repeat-tier endings. It calls `triggerMilestone`, which includes audio as well as confetti.
- The same milestone helper serves Practice Mode, so it must remain unchanged.
- The daily flow saves each attempt before showing the result card. Its saved rounds include individual correctness flags and round indices.

## Changes
1. Replace only the daily celebration condition with an explicit flawless-game check: current stage is `stage3`, the third daily attempt is correct, and the saved daily history contains exactly three attempts, one each for Stage 1, Stage 2, and Stage 3, all correct. Inspect individual attempts, not just a round's `solved` flag.
2. Use a small, isolated confetti-only helper with the installed package. Keep the burst brief and modest, above the result card, with no pointer interception and complete canvas/worker cleanup. Catch animation failures so they cannot affect gameplay. Respect reduced-motion preferences.
3. Invoke it once immediately before the existing `setShowResult(true)` for the qualifying final result, after the existing verification animation. Do not add delays or fire on mount, reload, summary viewing, Stage 1, Stage 2, or terminal repeat-tier wins. Retain a per-game duplicate guard.
4. Leave Practice Mode's existing milestone effects untouched. No edits to scoring, progression, persistence, timers, sharing text, PostHog calls, result copy, layout, or styles. Do not add audio to the new celebration.

## Technical details
- Put the isolated eligibility/animation helpers in `src/lib` and make only the necessary daily celebration call-site changes in `src/pages/Index.tsx`.
- Read the fresh `savedData.rounds` returned by the existing save, so the final attempt is included and earlier mistakes cannot be hidden by later wins.
- Add focused Vitest tests beside the existing tests for the eligibility rule and duplicate/timing behavior.

## Verification before completion
- Positive: three correct daily stages produce exactly one celebration immediately before the final Perfect Recall card opens.
- Negative: no celebration on Stage 1 or Stage 2; incorrect Stage 3; earlier Stage 1 or Stage 2 mistakes even with a correct final attempt; correct terminal repeat-tier attempts; incomplete or extra-attempt histories; Practice Mode through the new daily path.
- Browser checks at desktop and phone sizes: observe the qualifying burst and card ordering, verify a non-flawless daily produces no burst, and verify reload/summary viewing does not replay it. Confirm the overlay does not block controls or leave a canvas behind.
- Run the focused tests and existing regression suite; check the latest build result. Confirm saved results, sharing output, and existing Practice Mode behavior remain unchanged.
- Report results and any limitations. Do not publish automatically.