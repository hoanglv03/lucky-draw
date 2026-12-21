# Prize tiers + batch draw (short design)

## Intent
Client wants configurable prize tiers; small prizes drawn 20 people per press. Real list ~10,000 people, 391 slots total.

## Decided
- Prizes fully configurable in Settings: name, slots (count), people per press (perSpin). Add/delete/edit, reset to default.
- Default: Nhất 1, Nhì 2, Ba 3, Tư 5, Năm 20 (perSpin 1); Sáu 50, Bảy 80, Tám 100, Chín 130 (perSpin 20).
- Main screen: prize selector showing remaining slots. Default selection = lowest prize (last in list) with slots left; auto-advance upward when a prize is finished.
- perSpin = 1: existing 8-reel slot. perSpin > 1: grid of cards, names shuffle then lock one by one.
- Last batch draws only the remaining slots (e.g. 50 = 20+20+10).
- "No repeat" applies across all prizes. Winners within one press are always distinct.
- Deleting a history row frees the slot (remaining is derived from history).
- History + Excel export gain a "Giải" column. Old history without prize shows "—".

## Approaches
Extend the existing single-file page (picked; only sensible option — page is static, logic already isolated in lucky.js).

## Non-goals
Prize gift names/images, per-prize eligibility rules.
