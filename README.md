# Lucky Draw — Year End Party

Static lucky-draw page: import an Excel list, press **QUAY** (or Space), one winner per spin with slot-reel animation.

## Use
1. Open the site, click **⚙ Cấu hình**, **Import Excel** (column A = employee code, column B = full name; header row optional).
2. Toggle **Không trùng người** to stop people from winning twice.
3. Press **QUAY** / Space. Press **F** for fullscreen.
4. Export results with **Xuất Excel**.

Data lives in this browser's localStorage only. Do not commit the Excel list (it is git-ignored).

Randomness: `crypto.getRandomValues` with rejection sampling, so every eligible person has exactly 1/N chance.

## Deploy (GitHub Pages)
Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.

## Test
`npm test`
