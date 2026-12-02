import { posthog } from './posthog';

type Primitive = string | number | boolean | null;
type Props = Record<string, Primitive | undefined>;

export type GameMode = 'daily' | 'practice';
export type ShareMethod = 'clipboard' | 'whatsapp' | 'practice_card';

export const SHARE_BASE_URL = 'https://chromatic-daily.lovable.app';
const REFERRAL_STORAGE_KEY = 'cd_referred_by_share';
const VISITED_STORAGE_KEY = 'cd_visited_before';

/** Typed schema for canonical events. Legacy events keep loose Props. See ANALYTICS.md. */
export interface AnalyticsEvents {
  homepage_viewed: { path: string; already_finished_today: boolean; referred: boolean } & Props;
  game_session_started: {
    game_mode: 'daily';
    challenge_id: string;
    puzzle_id: string;
    day_number: number;
    difficulty: string;
    referred: boolean;
  } & Props;
  game_started: {
    game_mode: GameMode;
    challenge_id?: string;
    stage_number?: number;
    attempt_number?: number;
    is_first_attempt?: boolean;
    referred?: boolean;
  } & Props;
  game_stage_started: { game_mode: GameMode; challenge_id?: string; stage_number: number } & Props;
  game_stage_completed: {
    game_mode: GameMode;
    challenge_id?: string;
    stage_number: number;
    is_correct: boolean;
    speed_star_earned: boolean;
  } & Props;
  game_completed: {
    game_mode: 'daily';
    challenge_id: string;
    puzzle_id: string;
    referred: boolean;
  } & Props;
  daily_challenge_completed: {
    game_mode: 'daily';
    challenge_id: string;
    stages_completed: number;
    completion_time_ms: number;
    speed_star_earned: boolean;
  } & Props;
  practice_mode_started: {
    game_mode: 'practice';
    difficulty: string;
    color_count: number;
    is_after_daily: boolean;
    referred: boolean;
  } & Props;
  game_replayed: {
    game_mode: GameMode;
    replay_trigger: string;
    referred: boolean;
  } & Props;
  share_clicked: { game_mode: GameMode; challenge_id?: string; share_method: ShareMethod } & Props;
  results_shared: { channel: string; share_method: ShareMethod; referred: boolean } & Props;
  shared_link_opened: { share_method: string; is_new_visitor: boolean; referred_by_share: boolean } & Props;
  practice_started: Props;
}

/** Appends referral tracking params to the canonical destination URL without changing share copy. */
export function buildShareUrl(method: ShareMethod): string {
  return `${SHARE_BASE_URL}/?ref=share&utm_source=${encodeURIComponent(method)}`;
}

/** Parses share referral query params from a URL search string. */
export function parseReferralFromSearch(search: string): { isShareRef: boolean; shareMethod: string } {
  const params = new URLSearchParams(search);
  const ref = params.get('ref');
  const utmSource = params.get('utm_source');
  const utmMedium = params.get('utm_medium');
  const isShareRef = ref === 'share' || utmSource === 'share';
  if (!isShareRef) return { isShareRef: false, shareMethod: '' };
  const shareMethod =
    (utmMedium && utmMedium !== 'share' ? utmMedium : null) ||
    (utmSource && utmSource !== 'share' ? utmSource : null) ||
    'unknown';
  return { isShareRef: true, shareMethod };
}

export function isReferredByShare(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (localStorage.getItem(REFERRAL_STORAGE_KEY)) return true;
  } catch {}
  return parseReferralFromSearch(window.location.search).isShareRef;
}

/** Captures referral landing params once per load and tags subsequent events. Never touches game data. */
export function initReferralTracking(): void {
  if (typeof window === 'undefined') return;
  try {
    let isNewVisitor = true;
    try {
      const seenBefore =
        Boolean(localStorage.getItem(VISITED_STORAGE_KEY)) ||
        Boolean(localStorage.getItem('chromatic-has-played')) ||
        Boolean(localStorage.getItem('chromatic-daily-v2')) ||
        Boolean(localStorage.getItem('chromatic_daily'));
      isNewVisitor = !seenBefore;
      localStorage.setItem(VISITED_STORAGE_KEY, '1');
    } catch {
      isNewVisitor = false;
    }

    const { isShareRef, shareMethod } = parseReferralFromSearch(window.location.search);
    if (isShareRef) {
      try {
        if (!localStorage.getItem(REFERRAL_STORAGE_KEY)) {
          localStorage.setItem(
            REFERRAL_STORAGE_KEY,
            JSON.stringify({ share_method: shareMethod, first_seen: new Date().toISOString(), is_new_visitor: isNewVisitor }),
          );
        }
      } catch {}

      if (posthog?.__loaded) {
        posthog.register({ referred_by_share: true, referral_source: shareMethod });
        posthog.setPersonProperties?.(
          { referred_by_share: true, referral_source: shareMethod },
          { initial_referred_by_share: true, initial_referral_source: shareMethod },
        );
      }
      trackOnce('shared_link_opened', 'shared_link_opened', {
        share_method: shareMethod,
        is_new_visitor: isNewVisitor,
        referred_by_share: true,
      });
    } else if (posthog?.__loaded) {
      let storedMethod: string | undefined;
      try {
        const raw = localStorage.getItem(REFERRAL_STORAGE_KEY);
        if (raw) storedMethod = (JSON.parse(raw) as { share_method?: string }).share_method;
      } catch {}
      if (storedMethod) {
        posthog.register({ referred_by_share: true, referral_source: storedMethod });
      } else {
        posthog.register({ referred_by_share: false });
      }
    }
  } catch (err) {
    console.warn('[analytics] referral tracking failed', err);
  }
}

/** Drops undefined values so PostHog never receives inconsistent types. */
export function cleanProps(props?: Props): Record<string, Primitive> | undefined {
  if (!props) return undefined;
  const out: Record<string, Primitive> = {};
  for (const [k, v] of Object.entries(props)) if (v !== undefined) out[k] = v;
  return out;
}

/** Single safe entry point for every analytics event. Never throws. */
export function track<E extends string>(
  name: E,
  props?: E extends keyof AnalyticsEvents ? AnalyticsEvents[E] : Props,
  options?: Record<string, unknown>,
): void {
  if (typeof window === 'undefined') return;
  try {
    if (!posthog?.__loaded) return;
    posthog.capture(name, cleanProps(props as Props), options as never);
  } catch (err) {
    console.warn('[analytics] capture failed', name, err);
  }
}

const memo = new Set<string>();
/** Fire an event at most once per key for this page session (guards re-renders/StrictMode). */
export function trackOnce<E extends string>(
  key: string,
  name: E,
  props?: E extends keyof AnalyticsEvents ? AnalyticsEvents[E] : Props,
): boolean {
  if (memo.has(key)) return false;
  memo.add(key);
  track(name, props);
  return true;
}

/** Fire at most once per key ever on this device (e.g. daily completion per challenge). */
export function trackOncePersistent<E extends string>(
  key: string,
  name: E,
  props?: E extends keyof AnalyticsEvents ? AnalyticsEvents[E] : Props,
): boolean {
  const storageKey = `cd_evt_${key}`;
  try {
    if (localStorage.getItem(storageKey)) return false;
    localStorage.setItem(storageKey, '1');
  } catch {
    if (memo.has(storageKey)) return false;
    memo.add(storageKey);
  }
  track(name, props);
  return true;
}

/**
 * Update the URL for a virtual screen. PostHog's history_change tracking records
 * the $pageview itself — no manual capture, no synthetic events. Existing query
 * params (UTMs) are preserved.
 */
export function trackVirtualPageview(path: string, title?: string): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(path, window.location.origin);
    if (!url.search) url.search = window.location.search;
    if (window.location.pathname + window.location.search !== url.pathname + url.search) {
      window.history.pushState({ virtual: true }, '', url.toString());
    }
    if (title) document.title = title;
  } catch (err) {
    console.warn('[analytics] virtual pageview failed', err);
  }
}

export function trackEngagement(name: string, props?: Props): void {
  if (typeof window === 'undefined') return;
  try { sessionStorage.setItem('cd_engaged', '1'); } catch {}
  track(name, props);
}
