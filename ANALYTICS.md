# Analytics schema (PostHog)

Super-properties on every event:
- `environment`: `'production' | 'development'`
- `is_internal`: `boolean` (`true` on localhost/preview or any browser that visited `/?internal=1`; reset with `/?internal=0`)
- `device_type`: `'mobile' | 'tablet' | 'desktop'`
- `referred_by_share`: `boolean`
- `referral_source`: `'whatsapp' | 'clipboard' | 'practice_card' | 'unknown'` (present when referred)
- `app_version`: `'1.0.0'`

Pageviews: automatic via `defaults: '2025-05-24'` (history_change). Never capture `$pageview` manually.

## Measurement Definitions (avoid mislabeling device counts as people)

| Concept | What it actually measures | Recommended label |
|---|---|---|
| Anonymous users | PostHog persistent anonymous `distinct_id` (localStorage + cookie). One person on phone + laptop counts as 2. | **Anonymous users (per browser)** |
| Devices | Breakdown by super-property `device_type` (`mobile`, `tablet`, `desktop`). | **Device type** |
| Daily sessions | `game_session_started` — fired at most once per calendar day per browser. | **Daily sessions (per browser)** |
| Game attempts | `game_started` — fired on every individual attempt (`attempt_number` 1–3, `is_first_attempt`). | **Game attempts** |

## Event Schema

| Event | Properties |
|---|---|
| homepage_viewed | path, already_finished_today, referred (once per visit on `/`) |
| game_session_started | game_mode='daily', challenge_id, puzzle_id, day_number, difficulty, referred (once per day per browser) |
| game_started | game_mode, challenge_id?, attempt_number, is_first_attempt, round_number, day_number, difficulty, puzzle_id, mode, referred |
| game_stage_started | game_mode, challenge_id?, stage_number |
| game_stage_completed | game_mode, challenge_id, stage_number, is_correct, speed_star_earned |
| game_completed | game_mode='daily', challenge_id, puzzle_id, total_time_seconds, current_streak, max_streak, day, difficulty, result, stars_earned, rounds_solved, attempts_used, referred (once per day per browser) |
| daily_challenge_completed | game_mode='daily', challenge_id, stages_completed, completion_time_ms, speed_star_earned (once per challenge per device) |
| practice_mode_started | game_mode='practice', difficulty, color_count, is_after_daily, referred |
| practice_results_viewed | rounds_played, reflex_avg_seconds, consistency, tiles_decoded, peak_complexity_tiles, peak_complexity_seconds, longest_streak |
| game_replayed | game_mode, replay_trigger ('post_daily_practice' / 'practice_next_round' / 'practice_retry' / 'practice_restart'), referred |
| share_clicked | game_mode, challenge_id?, share_method ('clipboard' / 'whatsapp' / 'practice_card') |
| results_shared | channel, share_method, puzzle_id?, stars_earned?, rounds_solved?, rounds_played?, longest_streak?, referred |
| shared_link_opened | share_method, is_new_visitor, referred_by_share=true (once per referral landing) |

Legacy events kept for continuity: `practice_started`, `guess_submitted`, `round_verified`, `daily_streak_updated`, `game_abandoned`, `practice_next_level`, `practice_card_shared`, `onboarding_completed`, `ready_clicked`, `color_selected`.

## PostHog Dashboard Configuration (Manual Steps)

Apply this global filter on every insight (or at the Dashboard filter level):
- `is_internal` is not `true`
- `environment` equals `production`

To exclude your own phone/laptop from production metrics, open `https://chromatic-daily.lovable.app/?internal=1` once on each device.

### 1. Engagement Funnel
- Insight type: **Funnels**
- Steps (in order):
  1. `homepage_viewed`
  2. `game_session_started`
  3. `game_completed`
  4. `results_shared`
- Aggregation: **Unique anonymous users** (per browser)
- Conversion window: `1 day`
- Optional breakdown: `device_type` or `referred_by_share`

### 2. Retention Insight (fixing 0 cohort / 0% retention)
Common causes of a 0 cohort: filtering on `environment = production` before that property existed, or filtering on an event name that wasn't being sent.
- Insight type: **Retention**
- Cohort (Starting) event: `game_completed` (First time for user, or Recurring)
- Returning event: `game_completed`
- Retention interval: **Daily**
- Date range: **Last 30 days** (or **Last 60 days** once data accumulates)
- Read **Day 1 (D1)**, **Day 7 (D7)**, and **Day 30 (D30)** columns.
- Note: `game_completed` is now deduplicated per calendar day per browser, so repeat summary views on the same day never inflate Day 0.

### 3. Simple Growth Dashboard Tiles
Create a dashboard named **Chromatic Daily — Growth** with these tiles (all filtered `is_internal != true` and `environment = production`):
1. **Unique anonymous visitors (per browser):** Trends → `homepage_viewed` (or `$pageview`) → Unique users.
2. **Unique anonymous players (per browser):** Trends → `game_session_started` → Unique users.
3. **Daily active anonymous players:** Trends → `game_session_started` → Daily Active Users (DAU), breakdown optional by `device_type`.
4. **Daily sessions vs. individual attempts:** Trends → Series A: `game_session_started` (Total count = daily sessions per browser), Series B: `game_started` (Total count = individual attempts).
5. **Game completions:** Trends → `game_completed` → Total count.
6. **Completion rate:** Trends formula `B / A * 100` where A = `game_session_started` (Total count) and B = `game_completed` (Total count).
7. **D1 / D7 / D30 Retention:** Pin the Retention insight configured above.
8. **Results shared:** Trends → `results_shared` → Total count, broken down by `share_method`.
9. **Referred anonymous visitors:** Trends → `shared_link_opened` → Unique users (add a second series filtered `is_new_visitor = true` for brand-new referred visitors).
10. **Referred visitors who start playing:** Funnel (1-day window) → Step 1: `shared_link_opened` → Step 2: `game_session_started` (or Trends → `game_session_started` filtered `referred_by_share = true`, Unique users).
