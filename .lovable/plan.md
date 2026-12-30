# Update Favicon with Latest Radial Icon

## What will change

- Replace the browser tab icon (`favicon.png`) with your latest uploaded 7-circle radial icon.
- Update the phone home-screen icon (`apple-touch-icon.png`) and `share-logo.png` to match so all icon copies stay in sync.
- Keep `index.html`, gameplay, layout, and saved player data unchanged (the HTML links already point to `/favicon.png` and `/apple-touch-icon.png`, and `favicon.ico` is already removed).

## Technical details

- Source file: `/mnt/user-uploads/projects/a15626f9-32bd-4e21-8459-466989aad284/Gemini_Generated_Image_fd986a491977245c.jpeg` (1024x1024 JPEG).
- Convert and resize with ImageMagick (`magick`) to PNG without stretching:
  - `public/favicon.png` at 64x64 (`-resize 64x64 -background none -gravity center -extent 64x64`)
  - `public/apple-touch-icon.png` at 180x180 (`-resize 180x180 -background none -gravity center -extent 180x180`)
  - `public/share-logo.png` at 512x512 (`-resize 512x512 -background none -gravity center -extent 512x512`)
- Visually inspect the generated icons, confirm `/favicon.png` and `/apple-touch-icon.png` return 200 `image/png` from the preview, and verify `build-errors.log`.