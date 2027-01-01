# Fix: a quick double tap on Verify uses up two daily attempts

## What is happening

The daily game allows 3 attempts. When a player taps Verify twice in quick succession (an easy thing to do on a phone), the same answer is saved twice, so one played round counts as two attempts. After their second round the saved total reaches 3 and the game shows the Daily Summary, even though they only played two rounds.

Confirmed in the preview: one round played with a double tap on Verify saved 2 attempts instead of 1.

Why it happens: Verify stays tappable for about 1.5 seconds while the check animation plays, and nothing stops a second tap from being recorded during that time.

## Changes

1. Ignore extra taps on Verify while an answer is already being checked, and show the button as disabled during the check animation. This applies to the daily game and Practice Mode (where a double tap currently counts a round twice in the session stats).
2. Add a safety net in the save step: if the exact same answer for the same stage is saved again within the check window, it is not recorded a second time.
3. Make the on-screen attempt count always follow what was actually saved, so the two can never disagree.
4. Add a small automated test: verifying one answer twice in a row records exactly one attempt; three separate rounds still end the day.

## What stays the same

- 3 attempts per day, stage progression, difficulty, scoring, Speed Stars, confetti, sharing text, Practice Mode rules and analytics events.
- No saved player data is reset, migrated or deleted.

## Limits

- The player who reported this cannot get today's lost attempt back automatically; their browser already saved the duplicate. They will have a normal 3 attempts from tomorrow. If you want them to replay today, they can open the site address with `?reset` at the end.
- I could not see that player's device, so the double tap is the confirmed way to reproduce what they described, not a recording of their session.

## Checks after building

- Double tap on Verify in a daily round saves 1 attempt (desktop and phone size).
- A full normal game still ends after exactly 3 rounds, with the summary and share text unchanged.
- Reloading mid-game resumes on the right stage.
- Practice Mode counts one round per Verify.
- Existing tests still pass. Nothing is published automatically.

## Technical details

- `src/pages/Index.tsx`: `verify()` returns early when `verifying` is true (plus a ref guard so two taps in the same render are caught); Verify button `disabled={!canVerify || verifying}`; `setTotalAttemptsUsed` uses the total computed from `savedData.rounds` rather than `totalAttemptsUsed + 1`, and the `done` check uses the same value.
- `src/lib/game.ts`: `saveRoundAttempt` skips pushing an attempt when the last attempt in that round has an identical grid, solution, substage and regenIndex; returns the existing data unchanged in that case.
- `src/test/`: new vitest for the duplicate-save guard and the 3-attempt end condition.
