const test = require('node:test');
const assert = require('node:assert/strict');
const { randomInt, parseRows, eligible, pickWinner, pickWinners, prizeRemaining, nextPrize, DEFAULT_PRIZES } = require('../lucky.js');

test('parseRows skips header row and blank rows, trims, coerces numbers', () => {
  const r = parseRows([
    ['Mã NV', 'Họ tên'],
    [' V4030012 ', ' Phạm Đức Tùng '],
    [],
    ['', ''],
    [12345, 'Số Thuần'],
  ]);
  assert.deepEqual(r.people, [
    { code: 'V4030012', name: 'Phạm Đức Tùng' },
    { code: '12345', name: 'Số Thuần' },
  ]);
  assert.equal(r.skipped, 3);
});

test('parseRows keeps first row when it is data (no header)', () => {
  const r = parseRows([['V4020000', 'Phạm Thị Hằng'], ['V4030000', 'Trần Thị Hồng Nhung']]);
  assert.equal(r.people.length, 2);
  assert.equal(r.skipped, 0);
});

test('parseRows reports duplicate codes and keeps first', () => {
  const r = parseRows([['V1', 'A'], ['V1', 'B'], ['V2', 'C']]);
  assert.deepEqual(r.people.map(p => p.name), ['A', 'C']);
  assert.deepEqual(r.duplicates, ['V1']);
});

test('eligible excludes drawn codes only when noRepeat', () => {
  const people = [{ code: 'A', name: 'a' }, { code: 'B', name: 'b' }];
  const history = [{ code: 'A', name: 'a', at: 1 }];
  assert.deepEqual(eligible(people, history, true).map(p => p.code), ['B']);
  assert.equal(eligible(people, history, false).length, 2);
});

test('pickWinner returns null when no one eligible', () => {
  assert.equal(pickWinner([], [], true), null);
  assert.equal(pickWinner([{ code: 'A', name: 'a' }], [{ code: 'A' }], true), null);
  assert.deepEqual(pickWinner([{ code: 'A', name: 'a' }], [{ code: 'A' }], false), { code: 'A', name: 'a' });
});

test('randomInt is uniform and in range', () => {
  assert.equal(randomInt(1), 0);
  assert.throws(() => randomInt(0));
  const counts = [0, 0, 0];
  for (let i = 0; i < 60000; i++) counts[randomInt(3)]++;
  for (const c of counts) assert.ok(c > 19000 && c < 21000, `bucket ${c}`);
});

test('parseRows skips title/header rows above the first data row', () => {
  const r = parseRows([['DANH SÁCH NHÂN VIÊN'], [], ['Mã NV', 'Họ tên'], ['V1', 'A'], ['Ghi chú', 'x']]);
  assert.deepEqual(r.people.map(p => p.code), ['V1', 'Ghi chú']);
});

test('parseRows keeps long numeric codes exact', () => {
  const r = parseRows([[1234567890123, 'A'], [1234567890124, 'B']]);
  assert.deepEqual(r.people.map(p => p.code), ['1234567890123', '1234567890124']);
});

const mk = n => Array.from({ length: n }, (_, i) => ({ code: 'C' + i, name: 'N' + i }));

test('pickWinners returns k distinct eligible people', () => {
  const people = mk(100), history = [{ code: 'C0' }, { code: 'C1' }];
  const w = pickWinners(people, history, true, 20);
  assert.equal(w.length, 20);
  assert.equal(new Set(w.map(x => x.code)).size, 20);
  assert.ok(w.every(x => x.code !== 'C0' && x.code !== 'C1'));
});

test('pickWinners caps at pool size and is distinct even with noRepeat off', () => {
  const w = pickWinners(mk(5), [], false, 20);
  assert.equal(w.length, 5);
  assert.equal(new Set(w.map(x => x.code)).size, 5);
  assert.deepEqual(pickWinners([], [], true, 3), []);
});

test('pickWinners is uniform: every person picked about equally', () => {
  const people = mk(10), counts = Object.fromEntries(people.map(p => [p.code, 0]));
  for (let i = 0; i < 20000; i++) for (const w of pickWinners(people, [], true, 3)) counts[w.code]++;
  for (const c of Object.values(counts)) assert.ok(c > 5600 && c < 6400, `count ${c}`);
});

test('prizeRemaining derives from history and never goes negative', () => {
  const prize = { id: 'p6', name: 'Giải Sáu', count: 50, perSpin: 20 };
  const history = Array.from({ length: 40 }, () => ({ code: 'x', prizeId: 'p6' })).concat([{ code: 'y', prizeId: 'p1' }]);
  assert.equal(prizeRemaining(prize, history), 10);
  assert.equal(prizeRemaining({ ...prize, count: 30 }, history), 0);
});

test('nextPrize picks the lowest (last listed) prize with slots left', () => {
  const prizes = [{ id: 'a', count: 1 }, { id: 'b', count: 2 }, { id: 'c', count: 1 }];
  assert.equal(nextPrize(prizes, []).id, 'c');
  assert.equal(nextPrize(prizes, [{ prizeId: 'c' }]).id, 'b');
  assert.equal(nextPrize(prizes, [{ prizeId: 'a' }, { prizeId: 'b' }, { prizeId: 'b' }, { prizeId: 'c' }]), null);
});

test('DEFAULT_PRIZES match the requested tiers', () => {
  assert.deepEqual(DEFAULT_PRIZES.map(p => [p.name, p.count, p.perSpin]), [
    ['Giải Nhất', 1, 1], ['Giải Nhì', 2, 1], ['Giải Ba', 3, 1], ['Giải Tư', 5, 1], ['Giải Năm', 20, 1],
    ['Giải Sáu', 50, 20], ['Giải Bảy', 80, 20], ['Giải Tám', 100, 20], ['Giải Chín', 130, 20]]);
  assert.equal(new Set(DEFAULT_PRIZES.map(p => p.id)).size, 9);
});
