# Replace App Icon with New Radial Icon

## What will change

- Replace the browser tab icon (favicon) with your uploaded 7-circle radial icon, properly sized for crisp display in browser tabs.
- Replace the home-screen / touch icon (`apple-touch-icon.png`) with the same new icon so saving Chromatic Daily to a phone home screen shows the updated design.
- Replace the leftover `share-logo.png` file in `public/` with the new icon so no copy of the old 3x3 grid icon remains in the app's public assets.
- Remove the legacy `favicon.ico` file so browsers always pick up the new PNG icon instead of falling back to the old `.ico`.
- Keep all gameplay, layout, social preview tags, and saved player data untouched.

## Technical details

- Source file: `/mnt/user-uploads/projects/a15626f9-32bd-4e21-8459-466989aad284/Chromatic_Daily_icon.png` (1254x1254 PNG).
- Use ImageMagick (`magick`) to generate properly sized square PNGs without stretching:
  - `public/favicon.png` at 64x64 (`-resize 64x64 -background none -gravity center -extent 64x64`)
  - `public/apple-touch-icon.png` at 180x180 (`-resize 180x180 -background none -gravity center -extent 180x180`)
  - `public/share-logo.png` at 512x512 (`-resize 512x512 -background none -gravity center -extent 512x512`)
- Update `index.html`:
  - Keep `<link rel="apple-touch-icon" href="/apple-touch-icon.png" />`
  - Change `<link rel="icon" type="image/png" href="/apple-touch-icon.png" />` to `<link rel="icon" href="/favicon.png" type="image/png" />`
- Delete `public/favicon.ico` so browsers do not override `/favicon.png` with the default `/favicon.ico` request.
- Verify the generated icons visually, confirm `index.html` references and HTTP responses in the live preview, and check `build-errors.log`.