# Add the observation sound hint

## Requested appearance
Add a small music-notes icon followed by **Tap any color to hear its sound** at the upper-left inside the game card, above the colored board, matching the attached image’s placement and subdued text styling. Use “its” rather than “it’s” for correct grammar.

## Display behavior
- Show after Start during observation, before “I'm ready,” in Daily Challenge and Practice Mode.
- Show only while sound is ON, since muted observation tiles cannot play notes.
- Hide during idle, countdown, recall, results and daily summary. The reference’s gray board is a placement guide only: recall circles must remain silent.
- Do not turn sound on automatically or make the hint interactive.

## Confirmed current structure
`src/pages/Index.tsx` renders the shared main game card and board for both modes. It already has `phase`, `countdown` and `soundEnabled` state available. Observation taps use the existing shared sound service; recall-circle actions remain silent.

## Implementation
1. Add Lucide’s `Music2` icon to the existing icon import in `src/pages/Index.tsx`.
2. Add a compact, left-aligned hint inside the card above the board, using existing muted text styling and spacing. Mark the decorative icon hidden from screen readers.
3. Gate the hint to enabled-sound observation with no countdown. Preserve board dimensions, existing board spacing, buttons and all other copy; allow only the small vertical space needed for the new line.

## Preserve unchanged
Sound tones, playback handlers, saved mute preferences, silent Speed Stars, gameplay, recall behavior, daily seed, scoring, timers, attempts, persistence, sharing, analytics, routing and all unrelated styling. Do not embed the uploaded reference image into the app.

## Verification
Check the latest build result and run the existing regression tests with capped workers. In desktop and phone-size browsers, confirm placement after Start, visibility with sound ON, disappearance when muted and after “I'm ready,” and consistency in Practice Mode. Verify the hint does not create audio or change board interactions and does not cause horizontal overflow.

## Scope
Expected application change: `src/pages/Index.tsx` only. No dependencies, gameplay changes or automatic publication. No application edits until approval.
