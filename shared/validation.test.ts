import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAlias, validateShortenUrl, validateEmail, validateFileUpload } from './validation';
import { TOOLS, searchTools } from './tools';

test('tool registry has exactly 21 v1 tools', () => {
  assert.equal(TOOLS.length, 21);
});

test('searchTools finds PDF tools cleanly', () => {
  const matches = searchTools('pdf');
  assert.equal(matches.length, 6);
  assert.ok(matches.every((t) => t.category === 'pdf'));
});

test('validateShortenUrl blocks unsafe protocols and invalid domains', () => {
  assert.equal(validateShortenUrl('javascript:alert(1)').valid, false);
  assert.equal(validateShortenUrl('data:text/html,hi').valid, false);
  assert.equal(validateShortenUrl('').valid, false);
  assert.equal(validateShortenUrl('example.com/docs').normalized, 'https://example.com/docs');
  assert.equal(
    validateShortenUrl('https://evil.example', { blockedDomains: ['evil.example'] }).valid,
    false
  );
  assert.equal(
    validateShortenUrl('https://onespot.local/abc', { selfHost: 'onespot.local' }).valid,
    false
  );
});

test('validateAlias rejects reserved words and invalid characters', () => {
  assert.equal(validateAlias('').valid, true);
  assert.equal(validateAlias('admin').valid, false);
  assert.equal(validateAlias('tools').valid, false);
  assert.equal(validateAlias('ab').valid, false);
  assert.equal(validateAlias('bad alias!').valid, false);
  assert.equal(validateAlias('launch-26').valid, true);
});

test('validateEmail and validateFileUpload check constraints', () => {
  assert.equal(validateEmail('user@example.com').valid, true);
  assert.equal(validateEmail('bad-email').valid, false);
  assert.equal(
    validateFileUpload({ name: 'doc.pdf', size: 1000, type: 'application/pdf' }, 'pdf').valid,
    true
  );
  assert.equal(
    validateFileUpload({ name: 'doc.exe', size: 1000, type: 'application/octet-stream' }, 'pdf').valid,
    false
  );
  assert.equal(
    validateFileUpload({ name: 'big.png', size: 6 * 1024 * 1024, type: 'image/png' }, 'image-upload')
      .valid,
    false
  );
});
