# Remove "Visual Style" Line from Shared Results

## What will change
- Remove the `🎨 Visual Style: Mixed` line (both the icon and text) from the bottom of the shared result message used for WhatsApp and clipboard sharing.
- Keep `⭐️ Speed Stars` and `⏱️ Peak`, along with all emoji grids, attempt breakdowns, referral link, game logic, and saved player data completely unchanged.

## Technical details
- In `src/lib/game.ts` inside `generateShareText`, remove the `if (metrics?.visualStyles)` block that appends `🎨 Visual Style: ${metrics.visualStyles}`.
- Keep the `visualStyles?: string` property in `generateShareText`'s signature and `buildShareMetrics()` in `src/pages/Index.tsx` intact so no surrounding logic or callers are disrupted.
- Update `src/test/analytics.test.ts` to assert that `generateShareText` excludes `Visual Style` and `🎨` while still outputting `⭐️ Speed Stars:` and `⏱️ Peak:`, then run the test suite.