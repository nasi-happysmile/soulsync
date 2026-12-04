import assert from 'node:assert/strict';
import test from 'node:test';
import { signAuthToken, verifyAuthToken } from '../src/middleware/auth.js';

test('signAuthToken and verifyAuthToken round-trip payload', () => {
  const token = signAuthToken({ sub: 'usr_123', email: 'test@soulsync.app' });
  const decoded = verifyAuthToken(token);
  assert.deepEqual(decoded, { sub: 'usr_123', email: 'test@soulsync.app' });
});

test('verifyAuthToken returns null for tampered token', () => {
  const decoded = verifyAuthToken('invalid.jwt.token');
  assert.equal(decoded, null);
});
