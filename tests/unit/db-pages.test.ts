import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ findOne: vi.fn() }));
vi.mock('../../lib/mongodb', () => ({ default: Promise.resolve({ db: () => ({ collection: () => mocks }) }) }));
import { getPageData } from '../../lib/db-pages';
import { pageMap } from '../../data/site';

beforeEach(() => vi.clearAllMocks());
it('uses static content when no database document exists', async () => {
  mocks.findOne.mockResolvedValue(null);
  expect(await getPageData('about')).toEqual(pageMap.get('about'));
});
it('merges database overrides and removes the MongoDB identifier', async () => {
  mocks.findOne.mockResolvedValue({ _id: 'private', slug: 'about', title: 'Edited title' });
  const result = await getPageData('about');
  expect(result?.title).toBe('Edited title');
  expect(result?.intro).toBe(pageMap.get('about')?.intro);
  expect(result).not.toHaveProperty('_id');
});
it('falls back on database failure', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.findOne.mockRejectedValue(new Error('offline'));
  expect(await getPageData('about')).toEqual(pageMap.get('about'));
  log.mockRestore();
});
it('returns null for unknown slugs', async () => {
  mocks.findOne.mockResolvedValue(null);
  expect(await getPageData('missing')).toBeNull();
});
