// Pure draw logic. Loaded as a classic <script> in the browser (globals) and via require() in Node tests.
(function (root) {
  const cryptoObj = root.crypto || require('node:crypto').webcrypto;

  // Unbiased integer in [0, n): reject values in the uneven tail of the 2^32 range.
  function randomInt(n) {
    if (!Number.isInteger(n) || n < 1) throw new RangeError('n must be a positive integer');
    const limit = 2 ** 32 - (2 ** 32 % n);
    const buf = new Uint32Array(1);
    do cryptoObj.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }

  function parseRows(rows) {
    const people = [], duplicates = [], seen = new Set();
    let skipped = 0;
    rows.forEach(row => {
      const code = String((row && row[0]) ?? '').trim();
      const name = String((row && row[1]) ?? '').trim();
      // Rows before the first data row whose code has no digit are titles/headers like "Mã NV".
      if (!code || (!people.length && !/\d/.test(code))) { skipped++; return; }
      if (seen.has(code)) { duplicates.push(code); return; }
      seen.add(code);
      people.push({ code, name });
    });
    return { people, skipped, duplicates };
  }

  function eligible(people, history, noRepeat) {
    if (!noRepeat) return people;
    const drawn = new Set(history.map(h => h.code));
    return people.filter(p => !drawn.has(p.code));
  }

  function pickWinner(people, history, noRepeat) {
    const pool = eligible(people, history, noRepeat);
    return pool.length ? pool[randomInt(pool.length)] : null;
  }

  // k distinct winners via partial Fisher-Yates over the eligible pool.
  function pickWinners(people, history, noRepeat, k) {
    const pool = eligible(people, history, noRepeat).slice();
    const n = Math.min(k, pool.length);
    for (let i = 0; i < n; i++) {
      const j = i + randomInt(pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, n);
  }

  function prizeRemaining(prize, history) {
    return Math.max(0, prize.count - history.filter(h => h.prizeId === prize.id).length);
  }

  // Draws usually go from the smallest prize (listed last) up to the top prize.
  function nextPrize(prizes, history) {
    for (let i = prizes.length - 1; i >= 0; i--) if (prizeRemaining(prizes[i], history) > 0) return prizes[i];
    return null;
  }

  const DEFAULT_PRIZES = [
    ['Giải Nhất', 1, 1], ['Giải Nhì', 2, 1], ['Giải Ba', 3, 1], ['Giải Tư', 5, 1], ['Giải Năm', 20, 1],
    ['Giải Sáu', 50, 20], ['Giải Bảy', 80, 20], ['Giải Tám', 100, 20], ['Giải Chín', 130, 20],
  ].map(([name, count, perSpin], i) => ({ id: 'p' + (i + 1), name, count, perSpin }));

  const api = { randomInt, parseRows, eligible, pickWinner, pickWinners, prizeRemaining, nextPrize, DEFAULT_PRIZES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
