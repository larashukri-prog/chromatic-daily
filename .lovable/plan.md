# PostHog Analytics Improvements

## What I found
- `game_started` fires on every attempt (up to 3x per day), so "players who started" is inflated. `game_completed` fires once per day per visit; `daily_challenge_completed` once per device.
- `practice_mode_started` and `game_replayed` do not exist. Practice uses `practice_started`; there is no replay event.
- Share links are a bare `https://chromatic-daily.lovable.app` with no referral tag, so shared traffic looks like direct traffic.
- No homepage view event beyond PostHog's automatic page view; no internal-traffic flag.
- Players stay anonymous (stored ID per browser). Cross-device matching is not possible without a login, which the app does not have.
- Retention showing 0 is most likely because the insight uses an event or filter that never fires (e.g. `environment = production` before tagging existed, or a renamed event). I can't open the PostHog dashboard from here, so this is unconfirmed.

## Changes in the app
1. **Events**
   - Keep `game_started` per attempt, add `is_first_attempt`; add `game_session_started` fired once per day per device (funnel stage).
   - Add `practice_mode_started` alongside `practice_started` (history kept).
   - Add `game_replayed` when a player starts another practice round or replays after the daily game ends.
   - Add `homepage_viewed` once per visit on `/`.
   - `game_completed` and `results_shared` keep current properties; add `referred: true/false`.
2. **Identity**: keep PostHog's persistent anonymous ID (localStorage+cookie). Register `is_internal` = true on preview/localhost or when `?internal=1` is opened once (remembered on that device), so you can filter yourself out.
3. **Referrals**
   - The only change to shared messages: the link at the end gains a short tag, e.g. `https://chromatic-daily.lovable.app/?ref=share&utm_source=whatsapp`. Message wording, score, emojis, board and result card stay byte-for-byte the same. Without this tag, shared visits cannot be told apart from direct ones. If you'd rather leave the link untouched, say so and referrals are dropped from the plan.
   - On load with `ref=share`: fire `shared_link_opened` with `share_method` and `is_new_visitor`; store `referred_by_share` as a person property and super-property so later `game_started` / `game_completed` carry it.
4. **Test**: small vitest for share-link building and referral detection.
5. Update `ANALYTICS.md`.

## Measurement labels
- Anonymous users: PostHog's stored ID per browser. One person on two devices counts as two, so it's labeled "anonymous users", never "people".
- Devices: add a `device_type` property (mobile, tablet, desktop).
- Daily sessions: `game_session_started`, at most once per day per browser, labeled "daily sessions (per browser)".
- Game attempts: every `game_started`, with `attempt_number`.
The dashboard guide uses these exact labels.

## Safety rules (from your second note)
- No changes to scoring, difficulty, daily results, saved history, summary screen or practice mode.
- Analytics calls only get added next to existing ones; each stays wrapped so a failure can never stop a game, summary or share.
- No saved player data is reset, migrated or deleted.
- The link preview card when shared to WhatsApp stays the same: page title, description and image tags are left alone, and the tagged link points to the same page. I'll confirm the tagged link returns the same preview tags.
- Regression check before finishing: same score for a played game, summary shows the same results, saved history unchanged, WhatsApp/clipboard text identical apart from the link tag, link opens the game, events fire, checked at phone and desktop sizes.

## Done by you in PostHog (step-by-step guide included)
Dashboards, funnels and retention live in PostHog and need a personal API key that this project can't safely hold. I'll write exact setup steps in `ANALYTICS.md`:
- Funnel: `homepage_viewed` -> `game_session_started` -> `game_completed` -> `results_shared`, filtered `is_internal != true`.
- Retention: `game_completed` -> `game_completed`, daily, last 30+ days; read D1/D7/D30.
- Growth dashboard tiles: unique visitors, unique players, daily active players, starts, completions, completion rate, retention, shares, referred visitors (`shared_link_opened`, new), referred players (`game_started` where `referred_by_share = true`).

## Verification
I'll report the regression results to you and won't publish; publishing stays your call.
Run tests, then play once in the browser and confirm the events fire locally. Live arrival in PostHog needs a check on the published site after publishing.
