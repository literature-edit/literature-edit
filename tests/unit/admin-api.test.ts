import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  get: vi.fn(), set: vi.fn(), delete: vi.fn(), findOne: vi.fn(), updateOne: vi.fn(),
  toArray: vi.fn(), upload: vi.fn(), attempt: vi.fn(), recordAttempt: vi.fn(), clearAttempts: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/server', async original => ({ ...await original<typeof import('next/server')>(), after: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => mocks }));
vi.mock('../../lib/mongodb', () => ({ default: async () => ({ db: () => ({ collection: (name: string) => name === 'login_attempts'
  ? { findOne: mocks.attempt, updateOne: mocks.recordAttempt, deleteOne: mocks.clearAttempts, createIndex: async () => '' }
  : { findOne: mocks.findOne, updateOne: mocks.updateOne, find: () => ({ toArray: mocks.toArray }) },
}) }) }));
vi.mock('../../lib/seed', () => ({ seedDatabase: vi.fn() }));
vi.mock('cloudinary', () => ({ v2: { config: vi.fn(), uploader: { upload: mocks.upload } } }));
import { revalidatePath } from 'next/cache';
import { GET, PUT } from '../../app/api/admin/pages/route';
import { POST as login } from '../../app/api/admin/login/route';
import { POST as logout } from '../../app/api/admin/logout/route';
import { POST as upload } from '../../app/api/admin/upload/route';
import { createSessionToken, hashPassword } from '../../lib/auth';
import { pages } from '../../data/site';

const request = (path: string, body: unknown) => new Request(`http://localhost${path}`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.get.mockReturnValue({ value: createSessionToken({ userId: '123', username: 'tester' }) });
  process.env.MONGODB_URI = 'mongodb://test-only';
});
it('rejects unauthenticated reads, writes and uploads', async () => {
  mocks.get.mockReturnValue(undefined);
  expect((await GET(new Request('http://localhost/api/admin/pages'))).status).toBe(401);
  expect((await PUT(request('/api/admin/pages', { slug: 'about' }))).status).toBe(401);
  expect((await upload(request('/api/admin/upload', {}))).status).toBe(401);
  expect(mocks.updateOne).not.toHaveBeenCalled();
});
it('merges static and database pages', async () => {
  mocks.toArray.mockResolvedValue([{ _id: 'private', slug: 'about', title: 'Changed' }]);
  const result = await GET(new Request('http://localhost/api/admin/pages'));
  const body = await result.json();
  expect(body).toHaveLength(pages.length);
  expect(body.find((p: { slug: string }) => p.slug === 'about')).toMatchObject({ title: 'Changed' });
  expect(body.find((p: { slug: string }) => p.slug === 'about')).not.toHaveProperty('_id');
});
it('returns 404 for an unknown page', async () => {
  mocks.findOne.mockResolvedValue(null);
  expect((await GET(new Request('http://localhost/api/admin/pages?slug=missing'))).status).toBe(404);
});
it('requires a slug on saves', async () => {
  expect((await PUT(request('/api/admin/pages', { title: 'Changed' }))).status).toBe(400);
  expect(mocks.updateOne).not.toHaveBeenCalled();
});
it('saves page content without overwriting MongoDB identifiers', async () => {
  mocks.updateOne.mockResolvedValue({ acknowledged: true });
  expect((await PUT(request('/api/admin/pages', { slug: 'about', _id: 'ignored', title: 'Changed' }))).status).toBe(200);
  expect(mocks.updateOne).toHaveBeenCalledWith({ slug: 'about' }, { $set: { title: 'Changed' } }, { upsert: true });
});
it('rejects invalid field types on saves', async () => {
  expect((await PUT(request('/api/admin/pages', { slug: 'about', title: { invalid: true } }))).status).toBe(400);
});
it('requires login credentials', async () => {
  expect((await login(request('/api/admin/login', {}))).status).toBe(400);
});
it('rejects incorrect login credentials', async () => {
  mocks.findOne.mockResolvedValue({ _id: '123', username: 'tester', password: hashPassword('correct') });
  expect((await login(request('/api/admin/login', { username: 'tester', password: 'wrong' }))).status).toBe(401);
});
it('sets an HTTP-only session cookie on successful login', async () => {
  mocks.findOne.mockResolvedValue({ _id: '123', username: 'tester', password: hashPassword('correct') });
  expect((await login(request('/api/admin/login', { username: 'tester', password: 'correct' }))).status).toBe(200);
  expect(mocks.set).toHaveBeenCalledWith('session', expect.any(String), expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/' }));
});
it('blocks sign-in after repeated failures, even with the right password', async () => {
  mocks.findOne.mockResolvedValue({ _id: '123', username: 'tester', password: hashPassword('correct') });
  mocks.attempt.mockResolvedValueOnce({ count: 5, expiresAt: new Date(Date.now() + 60_000) });
  expect((await login(request('/api/admin/login', { username: 'tester', password: 'correct' }))).status).toBe(429);
  mocks.attempt.mockResolvedValueOnce({ count: 5, expiresAt: new Date(Date.now() - 1) });
  expect((await login(request('/api/admin/login', { username: 'tester', password: 'correct' }))).status).toBe(200);
  expect(mocks.clearAttempts).toHaveBeenCalled();
});
it('deletes the session on logout', async () => {
  expect((await logout()).status).toBe(200);
  expect(mocks.delete).toHaveBeenCalledWith('session');
});
it('requires an upload file', async () => {
  expect((await upload(new Request('http://localhost/api/admin/upload', { method: 'POST', body: new FormData() }))).status).toBe(400);
});
it('returns the Cloudinary URL (provider mocked)', async () => {
  mocks.upload.mockResolvedValue({ secure_url: 'https://example.com/image.png', public_id: 'test-image' });
  const form = new FormData();
  form.append('file', new File([Buffer.from([137,80,78,71,13,10,26,10])], 'test.png', { type: 'image/png' }));
  const result = await upload(new Request('http://localhost/api/admin/upload', { method: 'POST', body: form }));
  expect(await result.json()).toMatchObject({ success: true, url: 'https://example.com/image.png' });
});
it('rejects non-image uploads before contacting Cloudinary', async () => {
  const form = new FormData();
  form.append('file', new File(['plain text'], 'test.txt', { type: 'text/plain' }));
  expect((await upload(new Request('http://localhost/api/admin/upload', { method: 'POST', body: form }))).status).toBe(400);
  expect(mocks.upload).not.toHaveBeenCalled();
});

it('saves successive hero replacements without overwriting other page content', async () => {
  mocks.updateOne.mockResolvedValue({ acknowledged: true });
  const images = [
    'https://res.cloudinary.com/studio/image/upload/v1/first.png',
    'https://res.cloudinary.com/studio/image/upload/v2/second.png',
  ];
  for (const image of images) {
    const response = await PUT(request('/api/admin/pages', { slug: 'home', image }));
    expect(response.status).toBe(200);
    expect(mocks.updateOne).toHaveBeenLastCalledWith(
      { slug: 'home' }, { $set: { image } }, { upsert: true },
    );
  }
  expect(revalidatePath).toHaveBeenCalledTimes(2);
  expect(revalidatePath).toHaveBeenLastCalledWith('/', 'layout');
  mocks.findOne.mockResolvedValue({ slug: 'home', image: images[1] });
  const response = await GET(new Request('http://localhost/api/admin/pages?slug=home'));
  expect(await response.json()).toMatchObject({ image: images[1] });
});

it('accepts JPEG content named PNG and sends the detected MIME type to Cloudinary', async () => {
  mocks.upload.mockResolvedValue({ secure_url: 'https://res.cloudinary.com/studio/image/upload/hero.jpg', public_id: 'hero' });
  const form = new FormData();
  form.append('file', new File([Buffer.from([255,216,255,224])], 'hero-book.png', { type: 'image/png' }));
  const response = await upload(new Request('http://localhost/api/admin/upload', { method: 'POST', body: form }));
  expect(response.status).toBe(200);
  expect(mocks.upload).toHaveBeenCalledWith(expect.stringMatching(/^data:image\/jpeg;base64,/), expect.any(Object));
});
