# Optional handpan audio for Chromatic Daily

## Goal and approved choices

Add an optional sound identification layer without redesigning the game or changing its mechanics.

- Preserve all nine existing colors and assign nine distinct notes.
- Keep the simultaneous observation reveal. Tapping a visible colored observation tile plays its note; no automatic sequence, chord, or arpeggio.
- One global toggle controls handpan notes, the existing Speed Star chime, and Practice Mode celebration audio.
- Sound is OFF for first-time visitors, with a persistent preference across sessions and game modes.
- No application changes or publishing until this plan is approved.

## Confirmed current state

The inspected code uses React, Vite, and React Router. All five game routes render `Index`.

- `src/lib/game.ts` defines a nine-color palette and a seven-slot radial board. Daily success advances through 3, 5, and 7 elements within three attempts; failures follow the existing adaptive paths.
- `GameGrid` displays all target colors together during observation. Its tile buttons are currently disabled outside recall; there is no sequential color presentation to synchronize with.
- Daily and Practice Mode share the board, picker, and recall handlers in `Index`. Practice generation remains separate in `src/lib/freeplay.ts`.
- The Speed Star chime currently creates its own audio context. Practice celebration uses an existing audio clip. Both paths must respect the new global preference.
- Onboarding is static instruction text, not an interactive color demonstration. No separate color exploration screen or Arabic localization was found; `index.html` declares English. Do not invent those features in this task.

## Permanent note mapping

Use equal-tempered tuning with A4 = 440 Hz. The first seven notes occupy the D4–C5 register; the extra two extend the same scale upward.

| Existing color | Existing hex | Note |
|---|---|---|
| Red | #EF4444 | D4 |
| Orange | #FD9349 | E4 |
| Yellow | #FDE047 | F4 |
| Teal | #2DD4D4 | G4 |
| Purple | #8B5CF6 | A4 |
| Lime | #7AC00F | Bb4 |
| Pink | #EC4899 | C5 |
| Blue | #3B82F6 | D5 |
| Brown | #8B5C33 | E5 |

Use a fixed, centralized association, not today's shuffled shape or pattern assignment. Neutral gray and unknown colors are silent. Do not alter the palette or saved historical colors.

## Implementation order

### 1. Establish a regression baseline

Run the existing tests and inspect the current build result before implementation. Capture seeded daily solutions, observation durations, progression paths, saved-results fixtures, and sharing output for comparison. Use isolated browser test profiles; never reset a real player's data.

### 2. Add the shared sound service

Create a small audio module with one mapping and one lazily initialized audio context. Use warm handpan-inspired synthesis initially: soft attack, rounded fundamental and restrained harmonics, gentle decay, balanced volume, and bounded overlapping voices. Do not describe synthesis as authentic recorded handpan audio.

The brief permits synthesis as an interim solution. No licensed recording set has been selected or verified, so do not download arbitrary samples or add a new external audio dependency. Keep the playback interface replaceable with licensed samples later without changing callers or mapping.

Prepare audio only after an explicit user interaction, without blocking a game action or initial page loading. If a saved preference is ON after reload, still wait for a fresh interaction before initializing or resuming audio. Failed initialization or playback must remain silent and never interrupt gameplay.

Use a dedicated sound-preference storage key, separate from daily progress. Handle unavailable storage gracefully. Do not add Lovable Cloud for this device-local preference.

Muting cancels active voices and pending playback, stops any playing celebration clip, and prevents new playback immediately. Guard asynchronous resume and clip playback so a completed promise cannot restart sound after mute. Release completed nodes and suspend resources when appropriate; do not create a context per note or reward.

### 3. Add the unobtrusive global control

Add one small sound icon button available throughout the game, daily summary, and Practice Mode. Use existing button styling and clear enabled/disabled icon states, an accessible name, keyboard activation, and `aria-pressed`.

Keep the existing info button centered; position the new control separately so it does not shift the board, action buttons, or info button. Do not restore the removed reset control. Add no unrelated copy, layout changes, or settings screens.

### 4. Wire intentional color interactions

- **Observation:** only when sound is ON, allow tapping a visible non-neutral tile to hear its solution color. This audio-only action must not call the recall handler, select a slot, change the grid, restart a timer, or affect Ready or Speed Stars. With sound OFF, preserve existing disabled observation tile behavior.
- **Picker:** each intentional color tap plays that color once. Keep both slot-then-color and color-then-slot interactions and placement limits unchanged. A picker tap that also places a color must not emit a second note through the placement path.
- **Recall board:** an accepted placement or overwrite plays the placed color once. Interacting with a filled tile to clear it plays the color being removed once. Empty-slot selection, neutral clearing, and rejected placements produce no board note.
- **Daily and Practice:** reuse the same handlers and service, including practice starts, retries, and subsequent rounds. No separate practice mapping.
- **Other screens:** passive summary colors, result rendering, onboarding text, animations, and rerenders remain silent. Do not create previews or interactive tutorials merely to add sound.

Never play solution colors from recall interactions or expose hidden answers in accessible labels. Deduplicate within each intentional action, not by suppressing valid repeated user taps.

### 5. Gate existing reward audio

Route the existing Speed Star chime through the shared context while preserving its sound and trigger when enabled. Gate the existing Practice celebration clip through the same preference and cleanup lifecycle. Preserve all visual celebration effects, confetti conditions, reward calculations, and timing.

Sound OFF intentionally silences the pre-existing reward audio too, as requested. All non-audio behavior remains unchanged.

### 6. Validate and report

Add focused tests beside the existing Vitest tests for:

- All nine exact color-to-note associations, case-insensitive hex lookup, and silent neutral/unknown colors.
- OFF by default, stored preference restoration, and shared preference across modes.
- Lazy single-context initialization, mute cancellation, failed playback, and pending resume after mute.
- One note per picker action and per accepted board action; no extra note from rerenders or animation callbacks.
- Observation taps producing only audio, with unchanged game state and timers.
- Both reward paths obeying the toggle without changing visual rewards.

Run the existing complete test suite with capped workers and check the latest build result. Exercise desktop and phone-size browsers for daily success and mistake paths, three-attempt counting including double Verify taps, observation and recall input modes, reload persistence, Practice Mode progression and retries, sharing, and flawless confetti.

Compare baseline and changed seeded puzzles, scoring, progression, timer values, analytics calls, share strings, and existing saved-data fixtures. Verify no gameplay storage keys are reset or migrated. Test absent audio support and rejected playback; the game must remain usable.

Confirm the English interface and keyboard operation. Check the new control under an RTL test layout without adding translations; Arabic-language functionality cannot be verified because none was found in this project. Test actual mobile audio on available browser environments and explicitly report any Safari/iOS or physical-device checks not performed.

Browser automation verifies event counts and lifecycle, not handpan sound quality. Include a listening review of all nine notes and rapid interactions, and report any subjective audio-quality review still needed.

## Technical scope

Expected app changes: a centralized sound module, a small shared sound-preference hook/control, minimal additions to `Index` and `GameGrid`, and focused audio tests. Record the shared-audio architecture rule in `AGENTS.md` during implementation. Do not refactor unrelated components.

Leave daily seed generation, palette values, pattern/shape permutations, scoring, stage progression, observation durations, recall timing, Verify locking, attempts, game persistence, analytics initialization and events, referral tracking, share content, routing, SEO metadata, deployment settings, and confetti logic untouched.

Do not publish automatically. Report tests, browser checks, sound-quality limitations, and exact changed files after implementation.