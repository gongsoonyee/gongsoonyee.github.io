const { test } = require('node:test');
const assert = require('node:assert/strict');
const V = require('../assets/js/vcard-engine.js');
const Q = require('../assets/js/qr-engine.js');

test('builds a vCard 3.0 with Korean name order and escaped values', () => {
  const card = V.buildVCard({ family: '홍', given: '길동', org: 'KAIST; CCS', title: '연구원', phone: '+82 10-1234-5678', email: 'a@b.com', website: 'https://x.dev', linkedin: '' });
  assert.equal(card, [
    'BEGIN:VCARD', 'VERSION:3.0', 'N:홍;길동;;;', 'FN:홍길동', 'ORG:KAIST\\; CCS', 'TITLE:연구원',
    'TEL;TYPE=CELL:+821012345678', 'EMAIL;TYPE=INTERNET:a@b.com', 'URL:https://x.dev', 'END:VCARD', ''
  ].join('\r\n'));
});

test('Latin names read given name first, empty fields are omitted, name is required', () => {
  const card = V.buildVCard({ family: 'Doe', given: 'Jane', linkedin: 'https://linkedin.com/in/jd' });
  assert.match(card, /\r\nFN:Jane Doe\r\n/);
  assert.match(card, /URL;TYPE=LinkedIn:https:\/\/linkedin.com\/in\/jd/);
  assert.doesNotMatch(card, /ORG|TEL|EMAIL/);
  assert.throws(() => V.buildVCard({ family: ' ', given: '' }), RangeError);
  assert.equal(V.escapeValue('a,b\\c\nd'), 'a\\,b\\\\c\\nd');
});

test('QR picks the smallest version that fits and grows with error correction', () => {
  const card = V.buildVCard({ family: '홍', given: '길동', email: 'hong@example.com' });
  const m = Q.encode(card, { ecc: 'M' }), h = Q.encode(card, { ecc: 'H' });
  assert.equal(m.size, m.version * 4 + 17);
  assert.ok(h.version >= m.version);
  assert.equal(Q.encode('hello', { ecc: 'L' }).version, 1);
  assert.throws(() => Q.encode('x'.repeat(3000), { ecc: 'H' }), RangeError);
  assert.throws(() => Q.encode('hello', { version: 1, mask: 9 }), RangeError);
});

test('QR keeps fixed patterns: finders, timing, dark module', () => {
  const qr = Q.encode('https://seungah.is-a.dev', { ecc: 'M', mask: 3 });
  const n = qr.size, m = qr.modules;
  for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    for (let i = 0; i < 7; i++) assert.ok(m[y][x + i] && m[y + 6][x + i] && m[y + i][x] && m[y + i][x + 6]);
    assert.ok(m[y + 3][x + 3]);
    assert.ok(!m[y + 1][x + 1]);
  }
  for (let i = 8; i < n - 8; i++) assert.equal(m[6][i], i % 2 === 0);
  assert.ok(m[n - 8][8]);
  assert.match(Q.toSvg(qr), /^<svg[^>]+viewBox="0 0 33 33"/);
});

test('UTF-8 ECI marker is added automatically only for non-ASCII text', () => {
  assert.equal(Q.encode('hello@example.com').eci, false);
  assert.equal(Q.encode('홍길동').eci, true);
  assert.equal(Q.encode('hello', { eci: true }).eci, true);
  assert.equal(Q.encode('홍길동', { eci: false }).eci, false);
  // the 12-bit ECI header can push data into the next version
  const text = 'a'.repeat(15) + '가';
  assert.ok(Q.encode(text, { ecc: 'H', eci: true }).version >= Q.encode(text, { ecc: 'H', eci: false }).version);
  assert.throws(() => Q.encode('x', { eci: 'yes' }), TypeError);
});
