# Lucky Draw — Year End Party

Static lucky-draw page: import an Excel list, press **QUAY** (or Space), one winner per spin with slot-reel animation.

## Use
1. Open the site, click **⚙ Cấu hình**, **Import Excel** (column A = employee code, column B = full name; header row optional).
2. Edit **Cơ cấu giải thưởng** (name, slots, people per press). Default: Nhất 1, Nhì 2, Ba 3, Tư 5, Năm 20 (1/press); Sáu 50, Bảy 80, Tám 100, Chín 130 (20/press).
3. Toggle **Không trùng người** to stop people from winning twice (applies across all prizes).
4. Pick the prize on the main screen, press **QUAY** / Space. Press **F** for fullscreen. Deleting a winner in history frees the slot for a re-draw.
5. Export results with **Xuất Excel**.

Data lives in this browser's localStorage only. Do not commit the Excel list (it is git-ignored).

Randomness: `crypto.getRandomValues` with rejection sampling, so every eligible person has exactly 1/N chance.

## Deploy (GitHub Pages)
Settings → Pages → Source: *Deploy from a branch* → `main` / `/ (root)`.

## Test
`npm test`
