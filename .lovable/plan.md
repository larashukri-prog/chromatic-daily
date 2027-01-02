# Sound ON by default

## Outcome
Sound is enabled when a player starts without a saved sound preference, in Daily Challenge and Practice Mode. The speaker button still allows immediate muting, and an explicitly saved mute choice remains respected on later visits.

No application changes or publishing until approval.

## Confirmed current behavior
- `src/lib/sound.ts` starts disabled and enables sound only when the saved value is `true`.
- The constructor and cross-tab preference refresh both treat a missing preference as OFF.
- `src/hooks/use-sound.ts` prepares audio after pointer or keyboard interaction; its fallback snapshot is OFF.
- The current sound tests explicitly assert OFF by default.

## Implementation
1. Make a missing sound preference resolve to ON. Continue restoring explicit saved `true` and `false` values, using the existing storage key without resetting or migrating player data.
2. Apply the same default during cross-tab refresh when the preference is removed. Use ON as the safe initial preference when storage cannot be read, while preserving failure-safe playback.
3. Align the sound hook fallback with the new default. Keep audio initialization gesture-driven: enabling sound by default must not play anything automatically when the page loads.
4. Update sound tests for default ON, saved ON/OFF restoration, unavailable storage, and preference removal. Keep explicit muted-playback coverage.
5. Add interaction coverage for starting Daily and Practice with no sound preference, muting and reloading, unchanged observation/picker playback, and silent Speed Stars.

## Preserve unchanged
- Current pitches, tone, volume, sound control and playback timing.
- Picker-only recall notes and observation tap-to-hear behavior; recall circles remain silent.
- Speed Star silence, visuals, eligibility and vibration.
- Practice celebration audio and immediate mute behavior.
- Gameplay, timers, attempts, scoring, daily seed, saved results, sharing, analytics, layout and copy.

## Verification
Run the existing test suite with capped workers and check the latest build result. Exercise Daily and Practice in an isolated browser: no saved preference starts ON, intentional color taps play, mute takes effect immediately, saved mute survives reload, and Speed Stars remain silent. Confirm no automatic audio at page load and no changes to daily-history storage.

## Technical scope
Expected application edits: `src/lib/sound.ts`, `src/hooks/use-sound.ts`, `src/test/sound.test.ts`, and `src/test/soundInteractions.test.tsx`. No new dependencies, stored-data migration or automatic publication.
