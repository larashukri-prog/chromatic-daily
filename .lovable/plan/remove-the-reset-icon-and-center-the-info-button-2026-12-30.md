# Remove the reset icon and center the info button

## Changes
- Remove only the bottom “Reset game” icon button next to the info button in `src/pages/Index.tsx`.
- Center the remaining info button horizontally beneath the game.
- Keep the info button opening How to Play.
- Preserve gameplay, saved results, sharing, other retry/clear controls, and the existing reset-by-URL behavior.

## Verification
- Check the game in the preview to confirm the reset icon is absent and the info button is centered.
- Click the info button and confirm How to Play still opens.
- Check for compilation errors after the change. Do not publish automatically.

## Technical details
The bottom controls currently contain an info button and a daily-only reset button. Remove the reset button block and explicitly center the remaining control using the existing layout utilities. Keep `RotateCcw` and `clearStoredProgress` where other features still use them.
