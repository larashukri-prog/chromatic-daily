# Stop repeated notes during color placement

## Requested behavior
- During recall, play a color note only when the user taps the color picker.
- Filling, overwriting, clearing, or tapping recall circles must not play color notes.
- During observation, before “I'm ready,” tapping a revealed colored circle may still play its note when sound is enabled.
- Apply the same behavior to Daily Challenge and Practice Mode.

## Confirmed current behavior
`src/pages/Index.tsx` plays notes from the color picker and from three recall-circle actions: placement/overwrite, clearing a same-color circle, and clearing a filled circle with no color selected. Observation has its own tap-to-hear callback in `GameGrid`. Existing interaction tests currently expect recall-circle notes.

## Changes
1. Remove only the three `sound.playColor` calls from the recall-circle handler in `src/pages/Index.tsx`.
2. Preserve the picker note call and the observation tap-to-hear callback unchanged.
3. Update `src/test/soundInteractions.test.tsx` to assert that picker selections play one note and subsequent recall placement, overwrite, and removal remain silent. Preserve assertions for grid changes and input limits.
4. Keep observation tests verifying one note per tap, no game-state changes, and silence when sound is disabled.

## Preserve
No changes to the softer tone, nine pitches, sound toggle, preference persistence, reward audio, visuals, copy, timers, “I'm ready” behavior, daily seed, scoring, attempts, progression, analytics, sharing, confetti, or saved history. No new dependencies or publishing.

## Verification
- Run the full existing test suite and check the latest build result.
- In the running app, verify picker-then-circle and circle-then-picker each produce only the picker note; verify overwrites and removals are silent.
- Verify observation tap-to-hear before “I'm ready” and mute in both Daily Challenge and Practice Mode.
- Confirm normal placement and clearing still update the grid, with daily saved results unchanged by audio interactions.
- Report results and any checks not performed.
