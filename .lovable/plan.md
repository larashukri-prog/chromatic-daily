# Remove Speed Star sound only

## Requested outcome
Make Speed Star rewards silent in Daily Challenge and Practice Mode. Leave the current picker tone unchanged; do not implement the muted plucked-string proposal.

## Implementation
1. Remove only `sound.playSuccessChime()` from the existing Ready handler in `src/pages/Index.tsx`.
2. Update the existing interaction test in `src/test/soundInteractions.test.tsx` to expect no Speed Star playback. Add coverage for earning a star with sound enabled and disabled in both modes.
3. Run the existing test suite and check the latest build result. Verify in the running app that earning a Speed Star is silent while the star still appears and picker notes still play when enabled.

## Preserve unchanged
- Speed Star eligibility, reward timing, animation, vibration and scoring.
- All color-note pitches, tone settings and volume; picker-only recall playback and observation tap-to-hear behavior.
- Sound on/off control, stored preference, mute behavior and Practice Mode celebration audio.
- Gameplay, daily seed, difficulty, timers, attempts, layout, copy, sharing, analytics, routing and saved history.
- No automatic publication.

## Technical details
The Ready handler currently calls `sound.playSuccessChime()` immediately after starting the Speed Star animation. Remove that single call; leave its surrounding code and the sound service unchanged. Keep the unused sound-service method to avoid unrelated cleanup.

Limit application changes to `src/pages/Index.tsx` and its existing interaction tests. Do not modify `src/lib/sound.ts` or color-tone tests.

## Verification
- Earn a Speed Star with sound ON and OFF in both Daily Challenge and Practice Mode: no reward sound is requested.
- Star visuals still appear, and the existing vibration and reward conditions are unchanged.
- Picker taps and observation taps still play their existing notes when enabled; recall circles stay silent.
- Existing tests pass and no build errors remain.
- No saved-history changes or unrelated application edits.
