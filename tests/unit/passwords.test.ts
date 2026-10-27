import { expect, it } from 'vitest';
import { createPasswordHash, hashPassword, verifyPassword } from '../../lib/auth';
it('salts new password hashes and verifies the correct password', () => {
  const first = createPasswordHash('a long test password');
  const second = createPasswordHash('a long test password');
  expect(first).not.toBe(second);
  expect(first).toMatch(/^scrypt:/);
  expect(verifyPassword('a long test password', first)).toBe(true);
  expect(verifyPassword('wrong', first)).toBe(false);
});
it('keeps existing admin passwords usable during migration', () => {
  expect(verifyPassword('legacy', hashPassword('legacy'))).toBe(true);
  expect(verifyPassword('wrong', hashPassword('legacy'))).toBe(false);
});
