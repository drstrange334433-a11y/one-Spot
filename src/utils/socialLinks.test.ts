import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSocialProfileUrl } from './socialLinks';

test('builds supported social profile URLs from usernames', () => {
  assert.equal(buildSocialProfileUrl('instagram', '@one_spot'), 'https://www.instagram.com/one_spot/');
  assert.equal(buildSocialProfileUrl('messenger', 'onespot.page'), 'https://m.me/onespot.page');
  assert.equal(buildSocialProfileUrl('facebook', 'onespot'), 'https://www.facebook.com/onespot');
  assert.equal(buildSocialProfileUrl('tiktok', 'onespot'), 'https://www.tiktok.com/@onespot');
  assert.equal(buildSocialProfileUrl('youtube', 'onespot'), 'https://www.youtube.com/@onespot');
  assert.equal(buildSocialProfileUrl('telegram', 'onespot'), 'https://t.me/onespot');
  assert.equal(buildSocialProfileUrl('linkedin', 'onespot'), 'https://www.linkedin.com/in/onespot');
});

test('preserves a supplied full social profile URL', () => {
  assert.equal(buildSocialProfileUrl('instagram', 'https://instagram.com/onespot/?ref=profile'), 'https://instagram.com/onespot/?ref=profile');
});

test('rejects empty and malformed usernames', () => {
  assert.throws(() => buildSocialProfileUrl('instagram', ''), /Enter a username/);
  assert.throws(() => buildSocialProfileUrl('messenger', 'two words'), /without spaces/);
});
