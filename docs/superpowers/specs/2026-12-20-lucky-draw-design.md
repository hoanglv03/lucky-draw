# Lucky Draw — Year End Party (short design)

## Intent
Static web page for the year-end party lucky draw. MC imports the employee list (Excel), presses spin, one winner shown per spin with a flashy slot-machine animation. Hosted on GitHub Pages.

## Goals
- Import Excel (col A = employee code e.g. `V4030012`, col B = full name; no header in sample file, 258 rows).
- Toggle "no repeat winners": once drawn, a code cannot be drawn again.
- One winner per spin. Fair randomness: `crypto.getRandomValues` + rejection sampling.
- Gorgeous year-end-party UI: dark + gold, sparkles, 8 character reels stopping left to right, name reveal, confetti, WebAudio sounds.
- Persist list, toggle, history in localStorage. Export history to Excel.

## Non-goals
Prize tiers/quantities, backend, login, multi-device sync.

## Constraints
- Pure static files, no build step.
- Excel file is NOT committed (public repo, personal names).
- localStorage is per-browser: export results as backup.

## Approaches
1. **Single `index.html` + vendored SheetJS** — picked. No build, no CDN dependency at venue.
2. Single HTML + SheetJS from CDN — one file less, but CDN outage breaks import.
3. Vite/React — needless build/CI for one page.

## Design
- Main screen: title, reels, winner name, SPIN button (Space key), "N eligible remaining".
- Settings panel: import, toggle, history table (#, code, name, time), export, reset history, clear all data (both confirmed).
- Import validation: skip header row if col A doesn't look like a code, skip blank rows, report duplicate codes.
- Winner chosen first, animation lands on it; "re-draw" = simply spin again (absent winner stays in history only if MC keeps it — builder call: every spin is recorded; MC can delete a history row).

## Left to builder
Exact visuals, sound design, reel timing.
