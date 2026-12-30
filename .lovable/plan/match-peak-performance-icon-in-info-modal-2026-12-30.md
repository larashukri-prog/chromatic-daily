# Match Peak Performance Icon in Info Modal

## What Changes
- In the How to Play / Info modal under **Performance Metrics**, replace the crown icon next to **Peak Performance** with the stopwatch/timer icon used for **Peak** in the WhatsApp share message.
- Keep all other modal copy, icons, layout, gameplay, and WhatsApp sharing text unchanged.

## Technical Details
- File: `src/pages/Index.tsx` (line 1641)
- Update the **Peak Performance** heading text inside the Info modal to use the same stopwatch/timer character (`\u23F1\uFE0F`) used in `generateShareText` in `src/lib/game.ts` (line 635).
- Verify in the live preview that the Info modal opens cleanly and displays the updated icon next to **Peak Performance** without layout or build issues.