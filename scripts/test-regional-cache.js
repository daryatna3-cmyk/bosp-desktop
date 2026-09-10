'use strict';
/*
 * Unit test untuk lib/regional-cache.js.
 *
 * Menguji PERILAKU cache, bukan keberadaan string di source: loader harus
 * dipanggil sekali untuk key yang sama, TTL harus mengosongkan, invalidasi harus
 * membuang seluruh isi, dan hasil gagal (undefined) tidak boleh ikut tersimpan.
 */

const assert = require('assert');
const cache = require('../lib/regional-cache');

const cases = [];
function test(label, fn) {
  cases.push({ label, fn });
}

function busyWait(ms) {
  const until = Date.now() + ms;
  while (Date.now() < until) { /* tunggu sinkron */ }
}

test('key yang sama -> loader dipanggil sekali dan nilai diambil dari cache', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return { v: 1 }; };
  const a = await cache.wrap('k1', loader);
  const b = await cache.wrap('k1', loader);
  assert.strictEqual(calls, 1, 'loader harus dipanggil 1 kali, dapat ' + calls);
  assert.deepStrictEqual(a, { v: 1 });
  assert.strictEqual(a, b, 'panggilan kedua harus memakai nilai cache yang sama');
});

test('key berbeda -> loader dipanggil terpisah', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return calls; };
  await cache.wrap('a', loader);
  await cache.wrap('b', loader);
  assert.strictEqual(calls, 2);
});

test('TTL kedaluwarsa -> loader dipanggil lagi', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return calls; };
  await cache.wrap('ttl', loader, 5);
  busyWait(25);
  await cache.wrap('ttl', loader, 5);
  assert.strictEqual(calls, 2, 'setelah TTL habis loader harus dipanggil lagi');
});

test('invalidateRegionalCache membuang seluruh isi', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return calls; };
  await cache.wrap('x', loader);
  await cache.wrap('y', loader);
  assert.strictEqual(cache.stats().size, 2);
  cache.invalidateRegionalCache('uji');
  assert.strictEqual(cache.stats().size, 0, 'cache harus kosong setelah invalidasi');
  await cache.wrap('x', loader);
  assert.strictEqual(calls, 3, 'setelah invalidasi loader harus dipanggil lagi');
});

test('nilai undefined tidak ikut di-cache', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return undefined; };
  await cache.wrap('u', loader);
  await cache.wrap('u', loader);
  assert.strictEqual(calls, 2, 'kegagalan pembacaan tidak boleh menempel di cache');
  assert.strictEqual(cache.stats().size, 0);
});

test('nilai falsy yang sah (0 / "" / false) TETAP di-cache', async () => {
  cache.reset();
  let calls = 0;
  const loader = async () => { calls++; return 0; };
  await cache.wrap('zero', loader);
  await cache.wrap('zero', loader);
  assert.strictEqual(calls, 1, 'nilai 0 adalah hasil sah dan harus di-cache');
  assert.strictEqual(cache.get('zero'), 0);
});

test('scopeKey memisahkan identitas scope', () => {
  const a = cache.scopeKey(['regional', 'ADMIN_KECAMATAN', 'kec-1', '']);
  const b = cache.scopeKey(['regional', 'ADMIN_KECAMATAN', 'kec-2', '']);
  const c = cache.scopeKey(['regional', 'ADMIN_KABUPATEN', '', 'kab-1']);
  assert.notStrictEqual(a, b, 'kecamatan berbeda tidak boleh berbagi key');
  assert.notStrictEqual(a, c, 'role berbeda tidak boleh berbagi key');
  assert.strictEqual(a, 'regional|ADMIN_KECAMATAN|kec-1|');
});

test('scopeKey menangani nilai null/undefined tanpa tabrakan', () => {
  assert.strictEqual(cache.scopeKey([null, undefined, 0, '']), '||0|');
});

test('stats melaporkan hit, miss, dan set', async () => {
  cache.reset();
  const loader = async () => 'nilai';
  await cache.wrap('s', loader);
  await cache.wrap('s', loader);
  const s = cache.stats();
  assert.strictEqual(s.hits, 1);
  assert.strictEqual(s.misses, 1);
  assert.strictEqual(s.sets, 1);
});

(async () => {
  let passed = 0;
  const failed = [];
  for (const { label, fn } of cases) {
    try {
      await fn();
      passed++;
      console.log('  ok    ' + label);
    } catch (error) {
      failed.push(label);
      console.error('  GAGAL ' + label + '\n        ' + (error && error.message));
    }
  }
  console.log('');
  console.log('Regional cache unit tests: ' + passed + '/' + cases.length + ' PASS');
  if (failed.length) {
    console.error('Gagal: ' + failed.join(' | '));
    process.exitCode = 1;
  } else {
    process.exitCode = 0;
  }
})();
