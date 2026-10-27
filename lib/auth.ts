import crypto from 'node:crypto';

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 16) throw new Error('JWT_SECRET must contain at least 16 characters');
  return value;
}

// Retained for verifying existing accounts; new passwords use salted scrypt.
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function createPasswordHash(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  return `scrypt:${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [algorithm, salt, digest] = stored.split(':');
  const candidate = algorithm === 'scrypt' && salt && digest
    ? crypto.scryptSync(password, salt, 64).toString('hex') : hashPassword(password);
  const expected = algorithm === 'scrypt' ? digest : stored;
  if (!expected || candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

type Identity = { userId: string; username?: string };
export type SessionPayload = Identity & { exp: number };
export function createSessionToken(payload: Identity): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 86400000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret()).update(`${header}.${data}`).digest('base64url');
  return `${header}.${data}.${signature}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, data, signature] = parts;
    const parsedHeader = JSON.parse(Buffer.from(header, 'base64url').toString('utf8'));
    if (parsedHeader.alg !== 'HS256' || parsedHeader.typ !== 'JWT') return null;
    const expected = crypto.createHmac('sha256', secret()).update(`${header}.${data}`).digest('base64url');
    if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const payload: unknown = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !('exp' in payload) || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp) || payload.exp <= Date.now() || !('userId' in payload) || typeof payload.userId !== 'string' || !payload.userId) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}
