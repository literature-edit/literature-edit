import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ bulkWrite: vi.fn(), createIndex: vi.fn(), updateOne: vi.fn() }));
vi.mock('../../lib/mongodb', () => ({ default: Promise.resolve({ db: () => ({ collection: () => mocks }) }) }));
import { seedDatabase } from '../../lib/seed';
import { pages } from '../../data/site';
beforeEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });
it('seeds each page slug exactly once using idempotent upserts', async () => {
  await seedDatabase();
  const operations = mocks.bulkWrite.mock.calls[0][0] as { updateOne: { filter: { slug: string }; update: object; upsert: boolean } }[];
  const slugs = operations.map(operation => operation.updateOne.filter.slug);
  expect(operations).toHaveLength(pages.length);
  expect(new Set(slugs).size).toBe(slugs.length);
  expect(mocks.createIndex).toHaveBeenCalledWith({ slug: 1 }, { unique: true });
  expect(operations.every(operation => operation.updateOne.upsert && '$setOnInsert' in operation.updateOne.update)).toBe(true);
});
it('does not create an admin with a hard-coded password', async () => {
  vi.stubEnv('ADMIN_USERNAME', '');
  vi.stubEnv('ADMIN_PASSWORD', '');
  await seedDatabase();
  expect(mocks.updateOne).not.toHaveBeenCalled();
});
