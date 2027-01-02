# Match the Speed Star sound to the rounded color notes

## Goal
Replace only the Speed Star chime with a calm, rounded reward tone that fits the current color sounds.

## Confirmed current behavior
- Color sounds are pure sine tones spanning D3–E4, with a 40ms onset, peak gain of 0.09 and a 1.2-second fade.
- The Speed Star chime is a single 880Hz sine tone with an immediate peak gain of 0.3 and a 0.3-second fade.
- The existing reward handler controls star eligibility, animation and vibration separately from the sound service.

## Proposed sound
- Use one warm A3 tone at 220Hz, within the current color-note range, rather than the old 880Hz chime.
- Match the color sounds' quiet peak gain of 0.09 and gentle 40ms onset.
- Use a shorter 0.6-second fade so it remains a brief reward cue rather than lingering over the next picker action.
- No chord, repeated notes, metallic harmonics or added background sound.

This is a starting point for listening approval; perceived warmth varies by speaker.

## Scope and safeguards
- Update the Speed Star pitch and reward-only envelope in `src/lib/sound.ts`.
- Update the explicit chime expectations in `src/test/sound.test.ts`.
- Preserve all current color-note pitches and envelopes, picker-only recall audio, observation taps, global mute and preference persistence.
- Leave Practice Mode celebration audio unchanged.
- Do not change Speed Star eligibility, reward timing, animation, vibration, observation or recall timers, gameplay, scoring, daily seed, attempts, progression, analytics, sharing, confetti, controls, layout, copy or saved history.
- No dependencies, recordings or publishing.

## Verification
1. Test one 220Hz reward tone, quiet gain, 40ms onset, 0.6-second fade and cleanup.
2. Run the full regression suite and check the latest build result, retaining mute, async-resume and fixed-color tests.
3. In Daily Challenge and Practice Mode, earn the existing Speed Star through “I'm ready” and verify exactly one lower reward tone, while picker notes retain their existing pitches and circle actions stay silent.
4. Verify muted rewards do not play and audio interactions do not alter saved results.
5. Report checks and listening limitations; let the user judge the new sound in preview.
