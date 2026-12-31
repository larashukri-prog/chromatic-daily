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

## Alternatives and trade-offs

### A. Targeted build-time HTML generation (preferred candidate, conditional)

Keep Vite, React Router, the existing game bundle, and the existing hosting configuration. A small post-build step could retain the original built HTML for each known game route and put the new title and description in the homepage `dist/index.html` only. All documents would load the same SPA scripts and styles; this would generate HTML shells, not render the stateful game during the build.

Candidate outputs: `dist/index.html`, `dist/play/index.html`, `dist/summary/index.html`, `dist/practice/index.html`, and `dist/practice/results/index.html`. Preserve all other HTML tags and asset references. Cap generation at these five documents; do not generate pages from data or query strings.

**Benefits:** no framework migration, no new rendering architecture, no gameplay prerendering, and a narrowly scoped HTML transformation.

**Limitations:** official hosting documentation confirms real-file lookup and SPA fallback, but does not establish that extensionless `/play` requests resolve to `play/index.html` before fallback. Local Vite success would not prove published-host compatibility. Unknown paths would still fall back to the changed homepage HTML; thus this candidate cannot guarantee unchanged initial metadata for every unknown route. Trailing-slash handling and any resulting redirects must also be checked. Do not claim this approach meets all requirements until the hosting behavior is verified.

**Acceptance gate:** use this candidate only if an agreed non-production hosting test verifies exact-path delivery without redirects, unchanged metadata on every existing game route, and acceptable unknown-path handling. No test deployment or application edit is authorized by this document revision. If there is no safe way to verify this on the existing host without publishing, report that limitation instead of changing hosting or publishing automatically.

### B. Homepage browser metadata with Lovable crawler prerendering

Keep the shared source HTML unchanged and set the exact title and description only while `/` is active. Restore prior metadata on game paths and handle the existing virtual history transitions without changing their behavior.

Lovable's SEO documentation says older Vite pages are prerendered on request for verified crawlers, while ordinary visitors receive the SPA. This may expose the updated homepage metadata to supported crawlers without a framework upgrade.

**Trade-off:** this is the smallest code change, but it does not put the new tags into the ordinary initial HTML response. Supported-crawler output, timing, and refresh behavior must be checked; it is not a guaranteed replacement for the user's strict initial-HTML requirement. Adopt it only if the user explicitly accepts that narrower guarantee.

### C. Framework migration (deferred, not approved for implementation)

Server-rendered route metadata remains an alternative if neither smaller approach can satisfy the agreed requirements. It is broader work affecting framework files, dependencies, and routing integration. Do not start a migration or introduce a new rendering architecture under this plan without separate agreement.

Sources: [Lovable hosting](https://docs.lovable.dev/features/hosting), [SEO and crawler prerendering](https://docs.lovable.dev/features/seo-aeo).

## Implementation order

1. **Agree on the targeted approach first.** Present the alternatives and limitations above. No application files, deployment settings, or live content change until the approach and its acceptance criteria are agreed. Do not initiate the migration approval gate.
2. **Verify hosting compatibility before adopting build-time output.** For candidate A, establish whether the existing host supports the proposed extensionless route-to-file mapping, unchanged URLs, referral query strings, and existing fallback behavior. A local build is insufficient evidence. If these conditions cannot be verified, stop this candidate and report the gap rather than substituting a framework migration.
3. **Preserve existing metadata.** Keep the original title and description on all other game routes, and preserve the existing not-found behavior. Do not alter social titles/descriptions, social images, structured data, verification tags, canonical links, sitemap, robots rules, domains, or redirects.
4. **Apply the exact homepage copy only after agreement.** With candidate A, transform only the homepage build output's title and description, retaining original metadata in the game-route HTML shells. With candidate B, update only homepage browser metadata and report the narrower crawler guarantee. Ensure a single effective title and description with properly escaped ampersands in HTML. Do not add the replacement copy as shared defaults.
5. **Preserve game transitions and analytics.** Keep PostHog and referral initialization unchanged, preserving the typed tracking path and automatic pageviews. Keep virtual game transitions, referral parameters, sharing, daily history, Practice Mode, timers, and confetti behavior intact. Ensure returning to `/` does not replace the requested homepage title with the old short title.
6. **Verify before completion.** Run the agreed approach's build, type, initial-HTML, and browser checks, plus existing analytics and confetti tests. Treat any unmet initial-HTML requirement as an open limitation, not a pass. Report results and any limitations. Do not publish automatically.

## Verification checklist

For candidate A, all initial-HTML checks are mandatory. Candidate B cannot pass the ordinary initial-HTML checks; report this explicitly and separately verify supported-crawler responses.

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

Keep the existing Vite + React Router architecture and deployment configuration. Candidate A would add only a bounded build-time HTML transformation and its focused tests; candidate B would add only path-aware metadata handling and its focused tests. Neither should alter the game bundle's business rules, storage keys, scoring, styling, PostHog setup, referral tracking, or virtual navigation. Any minimal metadata integration needed on virtual return to `/` must preserve navigation behavior. No database, authentication, framework migration, or unrelated refactoring is authorized.

## Separate future SEO correction

The canonical link currently points to `https://chromatic-daily.lovable.app/`, despite the primary custom domain being `https://chromaticdaily.com`. Flag this for a separate future SEO correction. Leave the canonical link, `og:url`, structured-data URLs, and redirects unchanged in this task.


## Proposed heading wording — approval first

These are proposed words, not approved application changes:

- **H1:** Chromatic Daily – Free Daily Color Memory Game
- **H2:** How to Play Chromatic Daily
- **H3:** Memorize the Color Pattern
- **H3:** Recall and Match the Colors
- **H3:** Complete 3 Progressive Daily Stages
- **H2:** Keep Playing in Practice Mode

The H1 is intentionally shorter than the requested SEO title. The SEO title remains exactly **Chromatic Daily – Free Daily Color Memory & Guessing Game**. The requested meta description remains unchanged.

### Placement and visibility constraints

Approve wording separately from placement. Do not replace the visible game title, add visible sections, or change existing modal or summary headings under this approval. The proposed headings are a content outline, not a requirement to insert every heading.

Headings are page content, not head metadata. They cannot deliver a sound behind-the-scenes-only optimization simply by inserting keyword-rich text hidden from visitors. The current game component contains a visually hidden, aria-hidden section with an additional H1 and neuroplasticity/cognitive-benefit wording. Recommend retiring that search-only block rather than replacing it with another hidden keyword block, subject to explicit approval. Keep the existing visible game heading and all game-state-dependent labels unchanged unless separately authorized.

If the owner requires zero visible text changes, prioritize homepage title and meta description delivery; defer this heading outline. Do not serve different heading content only to crawlers. A single clear primary heading is a clarity recommendation, not a claim that multiple H1s automatically incur a search penalty.

### Recommended SEO optimization order

1. Agree how to deliver the already requested homepage title and description in the initial HTML. Retain the smaller-solution investigation and hosting acceptance gates above; do not migrate frameworks automatically or claim browser updates satisfy ordinary initial-HTML requirements.
2. With separate approval, remove the redundant hidden SEO section and its unsupported cognitive-training claims. Do not alter the visible interface. If the proposed heading wording is later used, place it only in genuine explanatory content available to visitors, with a separately approved presentation.
3. Review the existing WebApplication structured description for factual consistency: describe a free daily color memory game, 3 progressive stages, and Practice Mode rather than unsupported neuroplasticity benefits. Any structured-data copy edit needs separate approval; preserve its URL and all social-preview metadata in this task.

The canonical link still points to https://chromatic-daily.lovable.app/. Correcting it remains a separate future task; no canonical, domain, redirect, or shared-results URL changes are authorized here.

### Strict preservation and acceptance checks

No changes to daily seed generation, pattern generation, scoring, recall, timers, stage progression, stored results, storage keys, sharing text or images, referral handling, PostHog, virtual navigation, Practice Mode, confetti, layout, colors, or styles. No application edits or publishing before agreement.

For any later approved implementation, verify homepage-only metadata delivery and unchanged metadata on other paths, compare protected files and all other head tags against baseline, run relevant existing tests, and exercise daily gameplay, saved-results reload, Practice Mode, sharing, and flawless-only confetti. Do not execute the game at build time to generate SEO content or introduce a second game initialization. Google indexing or ranking improvements cannot be guaranteed; Search Console verification would be a separate check after publication.


## Option A confirmation gate — latest request

Option A is authorized only if the hosting and automatic-deployment checks pass. This phase is investigation only: no application-file edits, production build, publication, configuration changes, alternative architecture, or framework migration. Candidates B and C are not approved substitutes. Heading changes, hidden-section removal, and structured-data edits remain deferred.

### Investigation results and required evidence

1. **Exact extensionless route delivery: UNVERIFIED — BLOCKING.** Lovable documents real-file lookup followed by SPA fallback, but the official documentation lookup did not establish whether /play, /summary, /practice, and /practice/results resolve to nested index.html documents before fallback, or whether directory-index resolution introduces redirects. Do not interpret general real-file support as confirmation of directory-index precedence. There is no documented read-only test that proves this with the proposed documents absent. A valid proof would require an existing hosted artifact containing distinguishable nested documents, or separately authorized non-production deployment of such a fixture in the same hosting environment. No such fixture or test deployment has been established here.
2. **Automatic Vite build-only hook execution: UNVERIFIED — BLOCKING.** The inspected package.json runs vite build, and the inspected vite.config.ts contains no output-generation hook. A build-only hook is a candidate integration, not an established deployment guarantee. Official Lovable documentation does not specify enough about production build invocation and custom hook execution to confirm that it runs on every deployment. Verification requires authoritative pipeline documentation or actual production-pipeline logs and artifacts showing execution. A local build or successful package-manager postbuild run would not establish this. No hook has been added or executed.
3. **Actual deployed-response verification: ATTEMPTED, NOT PASSED.** Read-only requests to https://chromaticdaily.com/, /play, /summary, /practice, and /practice/results each returned HTTP 403 from this environment. No initial title or description could be verified. This is a limitation of these requests, not proof that visitors cannot use the site. If accessible responses become available, record each route's status, redirect chain, final URL, raw HTML title and description counts/values, canonical and social tags, and asset references without executing JavaScript. Test the exact extensionless route and referral-query variant. Compare against the original built document and separately exercise browser refreshes. Existing deployed responses alone cannot prove future nested-document precedence unless the corresponding nested documents are known to be deployed. Do not treat an ordinary crawler user-agent string as verified-crawler access.
4. **Preservation: REQUIRED BY DESIGN, NOT IMPLEMENTATION-VERIFIED.** Option A must copy the original built HTML unchanged to the four game-route documents before replacing only the homepage title and description. Preserve canonical tags, social metadata, original scripts and styles, asset references, root mount, public files, routing, and all application functionality. Verify these with byte comparisons, resource checks from every route, and gameplay regression checks only after implementation is separately authorized by passing gates. No preservation claim about generated output is a test pass today.

### Current verification status

1. **Existing hosting, direct navigation, and refresh on five routes: NOT CONFIRMED.** Both nested-document precedence and redirect behavior remain blocking uncertainties. Current live requests were rejected; local SPA behavior would not settle them.
2. **Homepage initial HTML with one title and description: feasible by generation, NOT TESTED.** Transform the original built homepage HTML in place, replacing exactly one existing title and one description. Do not append duplicate tags. Preserve social metadata exactly; it will retain its old wording by request, even though it differs from the new SEO title and description.
3. **Other four routes retain metadata and behavior: generation design only, NOT VERIFIED ON HOSTING.** Copy the original built HTML unchanged to their route documents before transforming the homepage. These files must actually be served at the exact requested routes; otherwise SPA fallback would supply the new homepage metadata.
4. **Automatic execution on every production deployment: NOT CONFIRMED.** Neither the inspected project configuration nor the official documentation establishes custom output-hook execution on every Lovable production deployment. No hook or script has been added. Stop rather than relying on an unverified build assumption.
5. **Scripts, PostHog, referrals, storage, and virtual navigation: proposed unchanged, NOT REGRESSION-TESTED.** src/main.tsx initializes PostHog and referral tracking before rendering. Leave it and the game code untouched. Existing virtual navigation also updates document.title, including setting Chromatic Daily on return to /. Preserve that behavior; Option A guarantees only the initial document metadata, not persistence of the new title after virtual navigation.
6. **Original Vite output and asset references: preservation design only, NOT BUILD-VERIFIED.** Read the original built index.html once; copy it byte-for-byte to the four route outputs; replace only title and description in the homepage output. Preserve the generated assets directory, root mount, script tags, stylesheet links, public files, and all other head tags. Verify every script, stylesheet, icon, and other local resource resolves from all five documents. If relative asset URLs would break, stop and report rather than silently changing deployment configuration.

### Implementation and reporting once gates are satisfied

- First establish a safe existing-host test for exact-path file delivery and the actual production build invocation. Do not publish the production app automatically. Local Vite preview alone cannot prove hosting compatibility.
- Only after those blocking checks pass, implement Option A with the smallest build-only change and focused output tests. Do not change source index.html metadata globally, gameplay code, canonical URLs, redirects, or framework.
- Run a production build in implementation mode, then verify the generated initial HTML, assets, and direct navigation/refresh for /, /play, /summary, /practice, and /practice/results. Report local checks separately from hosted checks.
- Compare the four route documents against the original Vite HTML and compare homepage metadata excluding only title and description. Check single tags, referral-query requests, saved results, gameplay, sharing, PostHog initialization, virtual navigation, and Practice Mode.
- Report each route's initial title, description, canonical/social preservation, navigation/refresh result, and asset-loading result. Never label an untested hosted route as passed.

**Decision:** Not all checks have passed. The user's conditional implementation authorization has not been activated. No application edits, production build, deployment, or migration have been performed. In plan mode, record these tasks here; roadmap.md updates and implementation wait for build approval.
