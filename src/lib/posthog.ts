import posthog from 'posthog-js';

const FALLBACK_KEY = 'phc_NOyFABo6QGDLHMzbRdk2gdSSLUCfpxMNevZYfW5oDwi';
const FALLBACK_HOST = 'https://us.i.posthog.com';
export const APP_VERSION = '1.0.0';
const INTERNAL_STORAGE_KEY = 'cd_internal_tester';

function getEnvironment(): 'production' | 'development' {
  if (import.meta.env.DEV) return 'development';
  const h = typeof window !== 'undefined' ? window.location.hostname : '';
  // Lovable preview hosts (id-preview--*) are not production traffic.
  if (h === 'localhost' || h.startsWith('id-preview--') || h.includes('lovableproject.com')) return 'development';
  return 'production';
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const maxTouch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0;
  if (
    /iPad|Tablet|PlayBook|Silk/i.test(ua) ||
    (/Macintosh/i.test(ua) && maxTouch > 1) ||
    (/Android/i.test(ua) && !/Mobile/i.test(ua))
  ) {
    return 'tablet';
  }
  if (/iPhone|iPod|Android.*Mobile|Windows Phone|Mobile/i.test(ua) || window.innerWidth < 768) {
    return 'mobile';
  }
  return 'desktop';
}

export function resolveInternalFlag(): boolean {
  if (getEnvironment() === 'development') return true;
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('internal');
    if (param === '1' || param === 'true') {
      localStorage.setItem(INTERNAL_STORAGE_KEY, '1');
      return true;
    }
    if (param === '0' || param === 'false') {
      localStorage.removeItem(INTERNAL_STORAGE_KEY);
      return false;
    }
    return localStorage.getItem(INTERNAL_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function initPostHog() {
  if (typeof window === 'undefined' || posthog.__loaded) return;
  const key = import.meta.env.VITE_POSTHOG_KEY || FALLBACK_KEY;
  let host = import.meta.env.VITE_POSTHOG_HOST || FALLBACK_HOST;
  // Legacy app host still works but ingest hosts are the supported endpoint.
  if (host.includes('app.posthog.com')) host = FALLBACK_HOST;

  if (!key) {
    console.warn('[analytics] VITE_POSTHOG_KEY missing — PostHog disabled');
    return;
  }

  try {
    posthog.init(key, {
      api_host: host,
      defaults: '2025-05-24',
      persistence: 'localStorage+cookie',
      autocapture: true,
      capture_pageleave: true,
    });
    posthog.register({
      environment: getEnvironment(),
      is_internal: resolveInternalFlag(),
      device_type: detectDeviceType(),
      app_version: APP_VERSION,
      project_language: 'English',
      ui_direction: 'LTR',
    });
  } catch (err) {
    console.warn('[analytics] PostHog init failed', err);
  }
}

export { posthog };
