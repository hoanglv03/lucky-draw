const test = require('node:test');
const assert = require('node:assert/strict');
const { randomInt, parseRows, eligible, pickWinner } = require('../lucky.js');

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
