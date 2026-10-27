import { afterEach, describe, expect, it, vi } from 'vitest';
import crypto from 'node:crypto';
import { createSessionToken, hashPassword, verifySessionToken } from '../../lib/auth';

afterEach(() => vi.useRealTimers());

describe('admin sessions', () => {
  it('hashes passwords deterministically without storing plaintext', () => {
    expect(hashPassword('sample')).toMatch(/^[a-f0-9]{64}$/);
    expect(hashPassword('sample')).toBe(hashPassword('sample'));
    expect(hashPassword('different')).not.toBe(hashPassword('sample'));
  });
  it('round trips the authenticated identity', () => {
    expect(verifySessionToken(createSessionToken({ userId: '123', username: 'tester' })))
      .toMatchObject({ userId: '123', username: 'tester' });
  });
  it.each(['', 'invalid', 'a.b.c', 'a.b', 'a.b.c.d'])('rejects malformed token %j', token => {
    expect(verifySessionToken(token)).toBeNull();
  });
  it('rejects tampering', () => {
    const token = createSessionToken({ userId: '123' });
    const [header, , signature] = token.split('.');
    const payload = Buffer.from(JSON.stringify({ userId: 'attacker' })).toString('base64url');
    expect(verifySessionToken(`${header}.${payload}.${signature}`)).toBeNull();
  });
  it('expires after 24 hours', () => {
    vi.useFakeTimers();
    const token = createSessionToken({ userId: '123' });
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1);
    expect(verifySessionToken(token)).toBeNull();
  });
  it('rejects signed tokens with no expiry', () => {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ userId: '123', username: 'tester' })).toString('base64url');
    const signature = crypto.createHmac('sha256', process.env.JWT_SECRET!)
      .update(`${header}.${payload}`).digest('base64url');
    expect(verifySessionToken(`${header}.${payload}.${signature}`)).toBeNull();
  });
});

it('rejects a session at its exact expiry time', () => {
  vi.useFakeTimers();
  const token = createSessionToken({ userId: '123' });
  vi.advanceTimersByTime(86400000);
  expect(verifySessionToken(token)).toBeNull();
});
