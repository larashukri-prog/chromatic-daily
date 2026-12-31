# Use https://chromaticdaily.com/?ref=share for All Shared Results

## Goal
Update the shared-results URL string across all share buttons (copy-to-clipboard, WhatsApp, and Practice Mode) from `https://chromaticdaily.com/?ref=share&utm_source=...` to `https://chromaticdaily.com/?ref=share`, leaving all share card copy, layout, confetti behavior, redirects, PostHog setup, and unrelated files untouched.

## Changes
1. **Share URL builder (`src/lib/analytics.ts`, lines 72-74)**
   - Update `buildShareUrl` to return `` `${SHARE_BASE_URL}/?ref=share` `` (preserving its `ShareMethod` parameter signature so no callers need edits).
   - Because copy-to-clipboard, WhatsApp, and Practice Mode all call `buildShareUrl`, all three automatically output `https://chromaticdaily.com/?ref=share`.
2. **Share URL tests (`src/test/analytics.test.ts`, lines 18-20 and 65)**
   - Update the expected URLs in the `buildShareUrl` and `generateShareText` assertions to `https://chromaticdaily.com/?ref=share`.

## Out of Scope (Unchanged)
- No changes to `src/lib/game.ts`, `src/pages/Index.tsx`, `src/components/SessionReport.tsx`, `src/lib/posthog.ts`, `parseReferralFromSearch`, or any other file.
- No changes to share card copy, emojis, layout, confetti behavior, redirects, or PostHog configuration.

## Verification
- Run `src/test/analytics.test.ts` with Vitest and confirm all tests pass.
- Check `/tmp/observability/build-errors.log` for a clean build.