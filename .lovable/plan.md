# Match Top Spacing in the Info Modal

## What will change
- Increase the vertical space between the "How to Play" title and the "Analyze the Colors" item in the Info modal so it matches the 32px spacing above "Performance Metrics" (currently 16px).
- Keep all other spacing, copy, dividers, and scrolling behavior in the Info modal unchanged.

## Technical details
- In `src/pages/Index.tsx`, inside the "How to Play" `Dialog`, add `pt-4` (16px) to the content wrapper right inside `ScrollArea` (which already sits 16px below `DialogHeader` via `DialogContent`'s `gap-4`).
- Combined with `gap-4`, the gap from "How to Play" to "Analyze the Colors" becomes 32px — matching the `space-y-4` (16px) + `pt-4` (16px) separation before "Performance Metrics" without modifying the shared `Dialog` component.
- After applying the edit, verify the measured pixel spacing and layout in the browser on desktop and mobile.