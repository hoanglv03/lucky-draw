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

  const api = { randomInt, parseRows, eligible, pickWinner };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== 'undefined' ? window : globalThis);
