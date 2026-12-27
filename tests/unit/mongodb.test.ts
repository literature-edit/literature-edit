import { beforeEach, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ connect: vi.fn(), close: vi.fn(async () => {}), created: 0 }));
vi.mock('mongodb', () => ({ MongoClient: class { constructor() { mocks.created++; } connect = () => mocks.connect(this); close = mocks.close; } }));

beforeEach(() => {
  process.env.MONGODB_URI = 'mongodb://test-only';
  delete (globalThis as { _mongoClientPromise?: unknown })._mongoClientPromise;
});

it('reconnects with a new client after a failed attempt, then reuses it', async () => {
  mocks.connect.mockRejectedValueOnce(new Error('database down')).mockImplementation(async client => client);
  const { default: getClient } = await import('../../lib/mongodb');
  expect(mocks.created).toBe(0);
  await expect(getClient()).rejects.toThrow('database down');
  const client = await getClient();
  expect(await getClient()).toBe(client);
  expect(mocks.created).toBe(2);
});
