'use strict';

const crypto = require('crypto');
const { b64urlEncode, b64urlDecode } = require('./pro-license');

const CODE_PURPOSE = 'DEVICE_RELEASE';
const NONCE_RE = /^[A-Za-z0-9_-]{32,64}$/;
const NPSN_RE = /^\d{6,12}$/;
const RELEASE_TTL_MS = 15 * 60 * 1000;

function signReleaseCode({ npsn, expiresAt, issuedAt = Date.now(), nonce }, privateKey) {
  const schoolNumber = String(npsn || '').trim();
  const expiry = Number(expiresAt);
  const issued = Number(issuedAt);
  const codeNonce = String(nonce || '');
  if (!NPSN_RE.test(schoolNumber) || !Number.isSafeInteger(expiry) || !Number.isSafeInteger(issued) || expiry <= issued || expiry - issued > RELEASE_TTL_MS || !NONCE_RE.test(codeNonce)) {
    throw new Error('Data kode pelepasan tidak valid.');
  }
  const payload = JSON.stringify({ v: 1, purpose: CODE_PURPOSE, npsn: schoolNumber, issuedAt: issued, expiresAt: expiry, nonce: codeNonce });
  const bytes = Buffer.from(payload, 'utf8');
  const signature = crypto.sign(null, bytes, privateKey);
  return b64urlEncode(bytes) + '.' + b64urlEncode(signature);
}

module.exports = { CODE_PURPOSE, NONCE_RE, NPSN_RE, RELEASE_TTL_MS, signReleaseCode };
