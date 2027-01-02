# Muted plucked color notes

## Goal
Replace the hollow-sounding color tone with a warm, muted plucked-string-inspired sound. Keep the current lower octave and all nine color-to-note relationships.

## Sound direction
- A rounded, gentle pluck with subtle harmonic texture instead of the current pure tone.
- A shorter, smooth fade to reduce overlapping tails during picker taps.
- No metallic ringing, bright click, detuning, background audio or sound-style selector.
- This is a synthesized interpretation, not an authentic instrument recording. Listening in preview is necessary to judge whether it meets the desired character.

## Implementation
1. Adjust only the color-note synthesis in the existing shared sound service.
2. Keep the fundamental prominent; add quiet second and third harmonics that fade faster than the fundamental.
3. Use a soft pluck envelope with a brief, click-free onset and a fundamental tail around 0.7 seconds, replacing the current 1.2-second tail. Keep perceived loudness at or below the current level.
4. Update sound tests for the harmonic frequencies, envelope, shorter decay and complete voice cleanup.

## Preservation requirements
- Keep D3, E3, F3, G3, A3, Bb3, C4, D4 and E4 mapped to the same colors.
- Keep recall audio picker-only. Filled-circle placement, overwrite, removal and recall taps remain silent.
- Keep tap-to-hear on observation circles before “I'm ready,” in both Daily Challenge and Practice Mode.
- Preserve the sound toggle, OFF default, stored preference, gesture-only playback, single audio context, voice limits and immediate mute.
- Leave Speed Star and Practice celebration audio unchanged in this task.
- Do not change gameplay, daily seed, scoring, timers, attempts, progression, recall, UI, animations, analytics, sharing or saved results.
- No new dependencies, recordings, framework changes or publishing.

## Technical scope
Only `src/lib/sound.ts` color-note parameters and corresponding expectations in `src/test/sound.test.ts` need application changes. Keep the reward branch at its existing 220 Hz, 40 ms onset and 0.6-second fade.

## Verification
- Run the existing test suite, including sound interaction tests.
- Check the latest build result and resolve any errors.
- In Daily Challenge and Practice Mode, verify observation taps and picker taps play the updated notes, while recall-circle actions remain silent.
- Verify rapid taps retain bounded voices, mute stops playback, preference persists after reload, and saved game history is unchanged by sound interactions.
- Confirm all nine fundamental frequencies and unchanged reward playback.
- Report automated results separately from subjective listening. Physical-device and Safari listening must not be claimed unless performed.

## Trade-offs
Subtle harmonics should give more body than a pure sine wave, while faster harmonic decay keeps the pluck muted. Too much harmonic content could restore sharpness; keep it restrained and review the sound in preview. The shorter tail reduces overlap but makes each note less sustained.
