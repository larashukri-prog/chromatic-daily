# Homepage-only SEO metadata

## Goal

Make the exact title and description available in the initial HTML of `/`, including on `https://chromaticdaily.com`, without applying the replacements to other pages.

**Title:** Chromatic Daily – Free Daily Color Memory & Guessing Game

**Description:** Play Chromatic Daily, a free daily color memory game. Memorize and match colors across 3 progressive stages. Enjoy daily puzzles and Practice Mode.

## Confirmed current state

- The app uses Vite and React Router with one shared `index.html`.
- `/`, `/play`, `/summary`, `/practice`, and `/practice/results` render the same game component. Unknown paths render the existing not-found page.
- The title and description currently live in the shared HTML document. A two-tag edit there would also affect the other paths.
- `src/main.tsx` initializes PostHog and referral tracking. Game state uses browser storage, and game transitions use virtual history updates.
- The existing canonical link and `og:url` point to `https://chromatic-daily.lovable.app/`. Preserve these exact values; this request does not authorize correcting them.

## Implementation order

1. **Upgrade eligibility and baseline checks.** In implementation mode, use the supported app-upgrade approval gate and confirm eligibility and a clean baseline build before modifying the app. Stop and report if either required check fails.
2. **Upgrade to server-rendered pages.** Follow the supported TanStack Start migration workflow. Preserve all existing paths, providers, game presentation, icons, fonts, design tokens, and error recovery. Keep the game's browser-dependent rendering safe without changing saved data, gameplay rules, or scoring.
3. **Preserve existing metadata.** Transfer existing head tags and structured data without changing their values. Retain existing default title and description on non-homepage paths, with the existing not-found behavior preserved. Do not alter social titles/descriptions, social images, verification tags, canonical links, sitemap, robots rules, domains, or redirects.
4. **Apply the exact homepage copy.** Define the replacement title and meta description only in the `/` page's server-rendered head metadata. Do not place the replacement copy in the shared root defaults. Ensure a single effective title and description with properly escaped ampersands in HTML.
5. **Preserve game transitions and analytics.** Carry over PostHog and referral initialization once in the browser, preserving the typed tracking path and automatic pageviews. Keep virtual game transitions, referral parameters, sharing, daily history, Practice Mode, timers, and confetti behavior intact. Ensure returning to `/` does not replace the requested homepage title with the old short title.
6. **Verify before completion.** Run the upgrade's build, type, initial-HTML, and browser checks, plus existing analytics and confetti tests. Report results and any limitations. Do not publish automatically.

## Verification checklist

- Fetch `/` without executing JavaScript: the HTML contains exactly the requested title and description once each.
- Fetch `/` with referral query parameters: the same homepage metadata is present.
- Fetch `/play`, `/summary`, `/practice`, and `/practice/results`: none receives the new homepage title or description.
- Compare all other head metadata against the baseline, including canonical and social tags.
- Check unknown-path behavior and existing page navigation.
- Exercise desktop and phone gameplay: daily progression, saved-results reload, Practice Mode, result sharing, and flawless-only three-second confetti.
- Confirm browser storage is not cleared or migrated and existing history remains unchanged.
- Confirm PostHog initializes once and tracking remains functional, without adding manual pageviews.
- Check for server errors, browser errors, and hydration mismatches.
- After the user publishes, verify the initial HTML on the custom domain. The live site remains on its current version until then.

## Technical scope

This is a framework upgrade followed by a homepage-only metadata change, not a two-line HTML edit. It necessarily changes entry points, route definitions, framework configuration, dependencies, and compatibility code. Use the migration's supported templates and checks, port styling faithfully, and preserve or restore the existing test suite. Change game files only where required for browser safety or compatible navigation; no unrelated feature work or refactoring. No database, authentication, or new game functionality is needed.
