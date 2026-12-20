# Lucky Draw Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Static GitHub Pages lucky draw: import Excel, one fair winner per spin, slot-reel animation, localStorage.

**Architecture:** Pure logic in `lucky.js` (classic script, also `module.exports` for Node tests). UI + styles in `index.html`. SheetJS vendored in `vendor/`.

**Tech Stack:** Vanilla HTML/CSS/JS, SheetJS (xlsx.full.min.js), Node `node:test` for logic tests.

**Spec:** `docs/superpowers/specs/2026-12-20-lucky-draw-design.md`

## Global Constraints
- No build step; opening `index.html` via file:// must also work (no ES modules).
- Randomness only via `crypto.getRandomValues` with rejection sampling.
- Do not commit any .xlsx (add `*.xlsx` to `.gitignore`).
- localStorage key: `luckydraw.v1` storing `{people:[{code,name}], noRepeat:boolean, history:[{code,name,at}]}`.

## Review Focus
- File with a header row ("Mã NV", "Họ tên") — header skipped, not imported as a person.
- Codes stored as numbers / with whitespace — coerced to trimmed strings.
- All eligible exhausted with noRepeat on — spin button disabled, message shown.
- Importing a new list while history exists — confirm before replacing; history cleared.
- Names of different length than 8-char code — reels count follows code length.

---

### Task 1: Logic module

**Files:** Create `lucky.js`, `test/lucky.test.js`

**Interfaces — Produces:**
- `randomInt(n: number) -> number` in [0,n), crypto + rejection sampling (throws if n<1).
- `parseRows(rows: any[][]) -> {people:{code,name}[], skipped:number, duplicates:string[]}`: trims, skips blank rows, skips first row if its col A has no digit, drops duplicate codes (keeps first).
- `eligible(people, history, noRepeat) -> people[]`: when noRepeat, exclude codes in history.
- `pickWinner(people, history, noRepeat) -> {code,name} | null`.

- [ ] Step 1: tests — header skipped; numbers coerced; blank skipped; duplicate reported; eligible excludes drawn only when noRepeat; pickWinner null when empty; randomInt distribution over 60000 draws of n=3 each bucket within 19000–21000; randomInt(1)===0.
- [ ] Step 2: `node --test test/` fails.
- [ ] Step 3: implement. randomInt: `limit = 2**32 - (2**32 % n)`; draw Uint32 until `< limit`; return `x % n`.
- [ ] Step 4: `node --test test/` passes.

### Task 2: UI

**Files:** Create `index.html`, `vendor/xlsx.full.min.js` (downloaded from cdn.sheetjs.com, version pinned), `.gitignore`, `README.md`

**Interfaces — Consumes:** Task 1 functions as globals.

- Main: dark/gold theme, sparkles canvas, title "YEAR END PARTY", reels (one per code character) stopping left→right on the chosen code, winner name reveal, confetti, WebAudio tick/fanfare, SPIN button + Space key, "Còn N người" counter.
- Settings drawer: import (.xlsx/.xls/.csv) with result summary, noRepeat toggle, history table with per-row delete, export history to xlsx, reset history, clear all (confirm()).
- [ ] Step 1: Open in browser via headless check: load page, import sample file, spin, verify winner in list and history persisted after reload.
- [ ] Step 2: README with GitHub Pages steps.
