# Warm rounded color notes

## Goal
Replace the current handpan-inspired color sound with warm, rounded, non-metallic notes one octave lower and a short smooth fade. Keep the existing on/off control; do not add sound choices.

## Confirmed current implementation
- The nine color notes span D4–E5.
- The color sound uses a sine-wave fundamental plus two higher harmonics, a 40ms onset and a two-second fundamental fade.
- Color notes are triggered only by picker taps during recall and revealed-circle taps during observation.
- Reward audio has separate settings within the shared sound service.

## Replacement
1. Lower every color note exactly one octave, preserving its note name, color association and relative intervals:

| Color | New note |
|---|---|
| Red | D3 |
| Orange | E3 |
| Yellow | F3 |
| Teal | G3 |
| Purple | A3 |
| Lime | Bb3 |
| Pink | C4 |
| Blue | D4 |
| Brown | E4 |

2. Use a pure, rounded sine tone without the two higher harmonics, removing the metallic coloration.
3. Keep a gentle 40ms onset and moderate volume. Shorten the fade to approximately 1.2 seconds to reduce lingering overlap.
4. Preserve voice limits, cleanup, immediate mute, gesture-driven playback and the existing stored preference.
5. Leave Speed Star and Practice Mode reward audio unchanged.

The replacement is synthesized, not an instrument recording. Perceived warmth and audibility on phone speakers require listening approval.

## Scope and safeguards
- Update only `src/lib/sound.ts` and the relevant audio tests in `src/test/sound.test.ts`, plus work records.
- Keep nine distinct notes in both Daily Challenge and Practice Mode.
- Preserve picker-only recall notes and observation tap-to-hear before “I'm ready.” Filling, overwriting and clearing recall circles stay silent.
- No changes to controls, layout, copy, timers, scoring, daily seed, attempts, progression, recall rules, sharing, confetti, analytics, routing or saved history.
- No new dependencies, media downloads, soundtrack or publishing.

## Verification
- Update explicit pitch expectations for all nine colors and test that each new frequency is half its previous value.
- Test one oscillator per color note, the gentle onset, shorter fade and cleanup. Adjust oscillator-count expectations in existing lifecycle tests without weakening mute, concurrency or reward assertions.
- Run the full existing test suite and check the latest build result.
- Check actual playback frequencies and note counts in the running app, picker-only recall, observation taps, mute and preference persistence in both modes.
- Make the replacement available in preview for user listening approval; disclose physical-device or Safari checks not performed.
