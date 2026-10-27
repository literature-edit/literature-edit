import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ insertOne: vi.fn(), updateOne: vi.fn(), createIndex: vi.fn() }));
vi.mock('../../lib/mongodb', () => ({ default: Promise.resolve({ db: () => ({ collection: () => mocks }) }) }));
import { POST as contact } from '../../app/api/contact/route';
import { POST as newsletter } from '../../app/api/newsletter/route';
const request = (data: unknown) => new Request('http://localhost/api/forms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
beforeEach(() => { vi.resetAllMocks(); });
it('receives inquiries only after they are stored', async () => {
  const response = await contact(request({ name: ' Reader ', email: 'QA@example.com', subject: 'general', message: 'Please contact me.' }));
  expect(response.status).toBe(201);
  expect(mocks.insertOne).toHaveBeenCalledWith(expect.objectContaining({ name: 'Reader', email: 'qa@example.com', message: 'Please contact me.' }));
});
it.each([{ name: ' ', email: 'bad' }, { name: 'Reader', email: 'valid@example.com', subject: 'invalid', message: 'Hello' }])('rejects invalid inquiries', async data => {
  expect((await contact(request(data))).status).toBe(400);
  expect(mocks.insertOne).not.toHaveBeenCalled();
});
it('does not report success if inquiry storage fails', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.insertOne.mockRejectedValue(new Error('offline'));
  expect((await contact(request({ name: 'Reader', email: 'qa@example.com', subject: 'general', message: 'Hello' }))).status).toBe(503);
  log.mockRestore();
});
it('subscribes with normalized email and idempotent upsert', async () => {
  expect((await newsletter(request({ email: ' QA@Example.com ' }))).status).toBe(200);
  expect(mocks.updateOne).toHaveBeenCalledWith({ email: 'qa@example.com' }, { $setOnInsert: expect.objectContaining({ email: 'qa@example.com' }) }, { upsert: true });
});
it('rejects invalid subscriber addresses', async () => {
  expect((await newsletter(request({ email: 'invalid' }))).status).toBe(400);
  expect(mocks.updateOne).not.toHaveBeenCalled();
});
it('does not report success if subscription storage fails', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.updateOne.mockRejectedValue(new Error('offline'));
  expect((await newsletter(request({ email: 'qa@example.com' }))).status).toBe(503);
  log.mockRestore();
});
