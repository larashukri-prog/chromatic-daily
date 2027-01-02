# Softer handpan color notes

## Goal
Replace the current color-note sound with a calmer, less sharp handpan-inspired sound. Keep the existing on/off button; do not add a sound-style selector.

## Confirmed current implementation
- Color notes are synthesized with a fundamental tone and two higher harmonics.
- Notes rise to their peak in 12 milliseconds, and the fundamental fades over 1.7 seconds.
- Color notes and the Speed Star chime share a sound service but use separate settings.
- Existing tests cover nine fixed pitches, optional audio, persistence, mute, and playback lifecycle.

## Proposed change
1. Give color notes a gentler onset, targeting about 40 milliseconds rather than 12 milliseconds.
2. Reduce the higher harmonics substantially and slightly reduce overall note volume, keeping the fundamental dominant.
3. Give color notes a smoother, slightly longer fade, targeting about 2 seconds, while retaining the existing overlap limit and immediate mute behavior.
4. Keep all nine pitches and their permanent color associations unchanged in Daily Challenge and Practice Mode.
5. Leave the Speed Star chime and Practice Mode celebration audio unchanged. The existing global toggle will still control them.

These settings are a starting point for listening approval, not a guarantee of perceived calmness on every speaker. The sound remains synthesized rather than an authentic handpan recording.

## Scope and safeguards
- Change only the color-note synthesis settings in `src/lib/sound.ts` and relevant tests in `src/test/sound.test.ts`.
- No changes to controls, layout, copy, note triggers, gameplay, observation or recall timing, progression, scoring, daily seed, attempts, sharing, confetti, analytics, routing, or saved game history.
- Preserve sound OFF by default, the existing preference key, gesture-driven playback, one shared audio context, and immediate global mute.
- No new dependencies, recordings, background audio, or publishing.

## Verification
- Add tests for the gentler onset, reduced harmonic levels, and new fade duration; verify reward-chime settings remain unchanged.
- Run the existing test suite and check the latest build result.
- Check observation taps, picker and recall interactions in Daily Challenge and Practice Mode, including rapid taps, mute, and preference persistence.
- Make the softer sound available in preview for the user to judge by listening; report any device checks not performed.

## Technical details
Keep the existing synthesis architecture and oscillator count. Adjust only the non-chime branch's gains, attack duration, and decay durations. Retain existing voice cleanup and concurrency protections.
