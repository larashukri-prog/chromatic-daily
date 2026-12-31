# Correct three primary-domain URL values

## Scope

Update only these three existing values in index.html to https://chromaticdaily.com/:

1. Line 10: canonical link href.
2. Line 32: og:url content.
3. Line 46: existing WebApplication structured-data url, including the trailing slash.

The current file confirms all three still reference the old Lovable domain. This narrow task replaces the cancelled SEO-generation proposal; it does not revive it.

## Implementation

- Replace only the three URL strings. Preserve every other byte in index.html.
- Do not change title, description, other metadata, other structured-data properties, sitemap.xml, robots.txt, redirects, domain settings, application code, gameplay, routing, PostHog, referrals, browser storage, or sharing.
- Add no scripts, prerendering, nested documents, dependencies, or framework migration.

## Verification

1. Inspect the diff: only the three requested URL replacements in the application source.
2. Run the existing production command, bun run build (package.json build = vite build), without modifying build configuration.
3. Inspect the production HTML: exactly one canonical and one og:url, and the existing WebApplication.url all equal https://chromaticdaily.com/. Confirm the title, description, all other metadata and structured-data properties remain unchanged.
4. Read the current live homepage HTTP status and HTML, reporting deployed values separately from local production output.
5. Do not publish automatically. Source changes reach the live site only on the next publish; verification of the corrected live HTML must wait for that publication. A successful local build is not evidence that the live metadata changed.
6. After publication is separately authorized or completed by the owner, recheck https://chromaticdaily.com/ for HTTP 200 and verify all three URL values in its served HTML. Report any fetch limitation rather than claiming a pass.

## Completion report

List the exact three changed lines, production-build result, built-HTML checks, and live HTTP/metadata results. If the live site still serves the previous publication, explicitly mark updated live-HTML verification as pending publication. No redirect or domain-setting change is needed for this task.
