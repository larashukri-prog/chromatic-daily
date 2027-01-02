# Muted plucked color notes and silent Speed Stars

## Requested outcome
Replace the hollow-sounding picker tone with a gentle muted plucked-string-inspired sound. Keep the current lower octave and warmth. Remove Speed Star sound entirely without changing the reward itself.

## Scope and safeguards
- Keep all nine color pitches and associations: D3, E3, F3, G3, A3, Bb3, C4, D4 and E4.
- Preserve picker-only sound during recall. Filling, overwriting and clearing circles remain silent.
- Preserve tap-to-hear on revealed observation circles before “I'm ready,” in Daily Challenge and Practice Mode.
- Keep sound OFF by default, the current on/off button, saved preference, immediate mute, shared audio context and rapid-tap voice limits.
- Preserve Speed Star eligibility, timing, animation, vibration and scoring. Only its audio is removed.
- Leave Practice Mode celebration audio unchanged.
- Do not change gameplay, daily seed, difficulty, timers, attempts, layout, copy, sharing, analytics, routing or saved results. Do not publish automatically.

## Implementation
1. Replace only the color-note synthesis settings with a soft muted pluck: a gentle onset, quiet harmonic body and a shorter smooth fade. Avoid metallic overtones, noise, pitch bending or a sharp click.
2. Remove the Speed Star playback call from the existing Ready handler. Keep surrounding reward and transition code unchanged.
3. Update sound tests for the new color-tone shape and add interaction coverage showing an earned Speed Star never calls its sound, including with sound enabled in both modes.
4. Run the existing test suite and check the latest build result. Verify picker notes, silent recall circles, observation taps, mute, repeated taps, preference persistence and silent Speed Stars in the running app.
5. Present the result in preview for listening. Automated checks can verify audio settings and triggers, but cannot confirm the subjective sound quality on the user's device.

## Technical details
The current color voice is a single sine tone with a 40 ms onset and 1.2-second fade in `src/lib/sound.ts`. The only application call to `playSuccessChime()` is in the Ready handler in `src/pages/Index.tsx`.

Use a fundamental-led pluck with low-level second and third harmonics that decay faster than the fundamental. Start with approximately a 25–40 ms onset and 0.6–0.8-second fundamental fade, keeping summed peak gain at or below the current 0.09 level. Keep the fundamental frequency exact and the existing cleanup and mute protections. This is synthesized instrument-inspired audio, not a recorded string instrument.

Limit application edits to the sound service, the single Speed Star playback line and their existing tests (`src/test/sound.test.ts` and `src/test/soundInteractions.test.tsx`). Leave the unused reward-sound service method in place to avoid unrelated cleanup; removing the application trigger makes Speed Stars silent.

## Acceptance checks
- All nine notes retain their exact fundamental pitches and mapping.
- The color note has a quiet harmonic body, smooth onset and shorter fade.
- Picker and observation taps still play once per intentional action when enabled.
- Recall-circle actions produce no color notes.
- Earning a Speed Star produces no reward sound with sound ON or OFF in either mode; visuals and vibration remain unchanged.
- Rapid taps remain bounded, mute stops playback and stored preference survives reload.
- Existing regression tests pass and no build errors remain.
- Saved history and unrelated application files remain unchanged.
