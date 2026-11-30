'use strict';

/* Kode permanen admin (12 karakter) disimpan sebagai SHA-256, bukan plaintext.
 * Scope dibatasi oleh role dan wilayah akun yang sedang terikat pada perangkat. */
const crypto = require('crypto');

const ADMIN_CODES = Object.freeze([
  { label: 'Super admin', role: 'SUPER_ADMIN', digest: 'a5953d20ba1362e4e3b92f9464f8027a8a9edffa1706ade3ec8cd7c864559ac1' },
  { label: 'Kab. Subang', role: 'ADMIN_KABUPATEN', digest: '17df43c6c845d521558753db01ec21c435bf581164a0a7be621b4a920d36cdcd' },
  { label: 'Kec. Binong', role: 'ADMIN_KECAMATAN', digest: '41d54ce1844585f5accac19d588541a66dc4c7b7230386c15a13a07e873ba510' },
  { label: 'Kec. Blanakan', role: 'ADMIN_KECAMATAN', digest: '05d0e890377942aaaa470eb5fcaf1e5e50bb3d51cef71e11b300f9bb8afc250f' },
  { label: 'Kec. Ciasem', role: 'ADMIN_KECAMATAN', digest: 'b91e937550d46497a06ee6cac07376419214c10ecdd93079cb4a8428985e3547' },
  { label: 'Kec. Ciater', role: 'ADMIN_KECAMATAN', digest: '7c83a353eacb8945e4bfcc3e140a710904ec8a11c935c967132a9ebd28c61b06' },
  { label: 'Kec. Cibogo', role: 'ADMIN_KECAMATAN', digest: '5a0904666e2b45dc61413e4f4322643053f99df97ce2a01680216e3e21256223' },
  { label: 'Kec. Cijambe', role: 'ADMIN_KECAMATAN', digest: '4b78a40d2c4cd596be3e62179984b690536d32429621c96eeb20e99ba344ed8b' },
  { label: 'Kec. Cikaum', role: 'ADMIN_KECAMATAN', digest: '9553c08e4b2aa524548fd2b28956e2523293ffef0fb89773daa98a8677beadcd' },
  { label: 'Kec. Cipeundeuy', role: 'ADMIN_KECAMATAN', digest: 'c6b3353ff1d4f106641b305060146520af2a058e2837b0c387694b96db8168d3' },
  { label: 'Kec. Cipunagara', role: 'ADMIN_KECAMATAN', digest: 'bf870df9a35c4db14b8e58d43132eae87fb0899afc829857e715f7430c5dda42' },
  { label: 'Kec. Cisalak', role: 'ADMIN_KECAMATAN', digest: '565e57fc9fdf50e88f80abe8f6a376c485f987bab3c99bb2a8a905fd6fc15111' },
  { label: 'Kec. Compreng', role: 'ADMIN_KECAMATAN', digest: '23812fe4fc74b08077463bb858b9594e4252851d09d8a0b660fd0ac83442266d' },
  { label: 'Kec. Dawuan', role: 'ADMIN_KECAMATAN', digest: 'bf1cf9159a657e664fa6520b03890c2d34ede08bd3fb508776f8f0d0398494b2' },
  { label: 'Kec. Jalancagak', role: 'ADMIN_KECAMATAN', digest: 'a38697531245cc1c401a8f00852be887630101d905561e9615b0282c8fb139f4' },
  { label: 'Kec. Kalijati', role: 'ADMIN_KECAMATAN', digest: '0aa6adfeaeadab5ea5c23dba84479c799cf081b448921208e460dd12beae6402' },
  { label: 'Kec. Kasomalang', role: 'ADMIN_KECAMATAN', digest: 'ae62668d18372b8caa8b400cbc8fc72b27d1a5a3c05223df27d139248c514f15' },
  { label: 'Kec. Legon Kulon', role: 'ADMIN_KECAMATAN', digest: 'faf83b1b582883f735e650be658a0511681ba0341a796693a5455cc837fec7f3' },
  { label: 'Kec. Pabuaran', role: 'ADMIN_KECAMATAN', digest: 'b6bb0fdcb5a8d4846f3f32a0be7aefba3012b809d8a275fe62c2076af87d4bc6' },
  { label: 'Kec. Pagaden', role: 'ADMIN_KECAMATAN', digest: '440bd1d7bd1cfcd149f6994346904df22f5469a7e9609eb720dbb4f23a8469dc' },
  { label: 'Kec. Pagaden Barat', role: 'ADMIN_KECAMATAN', digest: 'b72d52b7a72137411eea1d73fcca1b316def35ed912e31e0e03598f5d768e66a' },
  { label: 'Kec. Pamanukan', role: 'ADMIN_KECAMATAN', digest: '96b39002090d4c919ff45830830f452b008c63f73a501bda5f600a86fcf40b34' },
  { label: 'Kec. Patokbeusi', role: 'ADMIN_KECAMATAN', digest: '8c64be0b8c45bca08009d284df08840e60776feaf01b69bf4572c4ff6dc17b1f' },
  { label: 'Kec. Purwadadi', role: 'ADMIN_KECAMATAN', digest: 'd166ef1cc0b9879ef65edfc25cfc68462d0dbaefd86a78642b1de3b2ad1686a9' },
  { label: 'Kec. Pusakajaya', role: 'ADMIN_KECAMATAN', digest: 'c4df4ae6d36bf31d0ad8f4827527789ab45257be5a0c71461590e8b88e9a56f0' },
  { label: 'Kec. Pusakanagara', role: 'ADMIN_KECAMATAN', digest: 'f41d55c186a09b01e5564b7a765ed45a75739c56fb3b0f82e988fcb9e1fc2c5b' },
  { label: 'Kec. Sagalaherang', role: 'ADMIN_KECAMATAN', digest: 'cce0a5865b5a0646daa2d40bae19543562764a4fffcb12ae5a9b30b176dba170' },
  { label: 'Kec. Serangpanjang', role: 'ADMIN_KECAMATAN', digest: '4161f9d6058e975f99b43e1286093c308d97c35d04a0977f125a04c06ead3ecb' },
  { label: 'Kec. Subang', role: 'ADMIN_KECAMATAN', digest: '0573d65cfebfc1e8c8fb7b194b5bd353c8b752a9b342bf888baea0e2d9ebb8d9' },
  { label: 'Kec. Sukasari', role: 'ADMIN_KECAMATAN', digest: 'e0b7eb2fd9dc99f205efa99292f0adf678fdb2edccf5b19419ad9d6700755333' },
  { label: 'Kec. Tambakdahan', role: 'ADMIN_KECAMATAN', digest: '6e3969b2ad31eea7b44487badf2310471ffc7c5dcce1897c6a1b23284946bc61' },
  { label: 'Kec. Tanjungsiang', role: 'ADMIN_KECAMATAN', digest: '565506099d2a92af21ccbef7453a2f0303ad178147d27be0c68994620e3c9ea5' }
]);

function normalizeRegion(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('id-ID')
    .replace(/^kecamatan\s+/, '').replace(/^kec\.?\s*/, '')
    .replace(/^kabupaten\s+/, '').replace(/^kab\.?\s*/, '')
    .replace(/\s+/g, ' ');
}

function recordForAdmin(user, regions = {}) {
  if (!user || !user.active || !['SUPER_ADMIN', 'ADMIN_KABUPATEN', 'ADMIN_KECAMATAN'].includes(user.role)) return null;
  if (user.role === 'SUPER_ADMIN') return ADMIN_CODES.find(item => item.role === 'SUPER_ADMIN') || null;
  if (user.role === 'ADMIN_KABUPATEN' && normalizeRegion(regions.kabupaten) === 'subang') {
    return ADMIN_CODES.find(item => item.role === 'ADMIN_KABUPATEN') || null;
  }
  if (user.role === 'ADMIN_KECAMATAN' && normalizeRegion(regions.kabupaten) === 'subang') {
    const kecamatan = normalizeRegion(regions.kecamatan);
    return ADMIN_CODES.find(item => item.role === 'ADMIN_KECAMATAN' && normalizeRegion(item.label) === kecamatan) || null;
  }
  return null;
}

function digestMatches(code, expectedHex) {
  const candidate = crypto.createHash('sha256').update(String(code || '').trim().toUpperCase(), 'utf8').digest();
  const expected = Buffer.from(expectedHex, 'hex');
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function verifyAdminReleaseCodeForSchool(code, regions = {}) {
  if (!/^\d{6,12}$/.test(String(regions.npsn || '').trim())) return { ok: false, reason: 'SCHOOL_IDENTITY_UNAVAILABLE' };
  const kecamatan = normalizeRegion(regions.kecamatan);
  const kabupaten = normalizeRegion(regions.kabupaten);
  const candidates = ADMIN_CODES.map(record => {
    const accessible = record.role === 'SUPER_ADMIN'
      || (kabupaten === 'subang' && record.role === 'ADMIN_KABUPATEN')
      || (kabupaten === 'subang' && record.role === 'ADMIN_KECAMATAN' && normalizeRegion(record.label) === kecamatan);
    return { record, matches: digestMatches(code, record.digest) && accessible };
  });
  const record = candidates.find(candidate => candidate.matches)?.record;
  return record ? { ok: true, scope: record.label, key: 'admin:' + record.digest } : { ok: false, reason: 'ADMIN_CODE_MISMATCH' };
}

function verifyAdminReleaseCode(code, user, regions) {
  const record = recordForAdmin(user, regions);
  if (!record) return { ok: false, reason: 'ADMIN_SCOPE_UNAVAILABLE' };
  if (!digestMatches(code, record.digest)) return { ok: false, reason: 'ADMIN_CODE_MISMATCH', scope: record.label };
  return { ok: true, scope: record.label, key: 'admin:' + record.digest };
}

module.exports = { ADMIN_CODES, normalizeRegion, recordForAdmin, verifyAdminReleaseCode, verifyAdminReleaseCodeForSchool };
