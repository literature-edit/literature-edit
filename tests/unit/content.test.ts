import { expect, it } from 'vitest';
import { contentDefaults, type ContentSlug } from '../../data/page-content';
import { pageMap } from '../../data/site';
import { getContent } from '../../lib/content';
import { validatePageUpdate } from '../../lib/page-validation';

const slugs = Object.keys(contentDefaults) as ContentSlug[];

it('uses the defaults until something is saved, and accepts them back from the editor', () => {
  for (const slug of slugs) {
    expect(pageMap.has(slug)).toBe(true);
    expect(getContent(slug, undefined)).toEqual(contentDefaults[slug]);
    expect(validatePageUpdate({ slug, content: contentDefaults[slug] }).update.content).toEqual(contentDefaults[slug]);
  }
});
it('keeps saved values, blanks and emptied lists, and fills in the rest', () => {
  const content = getContent('programmes', { header: { eyebrow: '' }, audience: { cards: [] }, howLearningHappens: { points: ['One', ' '] } });
  expect(content.header.eyebrow).toBe('');
  expect(content.audience.cards).toEqual([]);
  expect(content.audience.title).toBe(contentDefaults.programmes.audience.title);
  expect(content.howLearningHappens.points).toEqual(['One']);
});
it('survives malformed stored data and never returns an empty image or link', () => {
  expect(getContent('journal', 'broken')).toEqual(contentDefaults.journal);
  expect(getContent('home', { hero: { tags: 'x', primaryButtonLink: '' }, header: { menu: [{ label: 'New', link: '' }] }, studio: { image: '' } })).toMatchObject({
    hero: { tags: contentDefaults.home.hero.tags, primaryButtonLink: '/contact' },
    header: { menu: [{ label: 'New', link: '/contact' }] },
    studio: { image: '/vintage-studio.png' },
  });
  expect(getContent('resources', { resources: { resources: [{ title: 'Only a title' }] } }).resources.resources[0]).toMatchObject({ title: 'Only a title', deliverables: [], image: '/hero-books.png' });
});
const malformed: unknown[] = [
  { slug: 'resources', content: { unknown: {} } },
  { slug: 'resources', content: { header: { unknown: 'x' } } },
  { slug: 'resources', content: { header: { constructor: 'x' } } },
  { slug: 'resources', content: { header: { eyebrow: ['x'] } } },
  { slug: 'home', content: { hero: { primaryButtonLink: 'javascript:alert(1)' } } },
  { slug: 'home', content: { studio: { image: 'https://unconfigured.example/a.png' } } },
  { slug: 'journal', content: { entries: { entries: [{ title: 'x', points: 'not a list' }] } } },
  { slug: 'faq', content: { header: { eyebrow: 'x' } } },
];
it('rejects malformed content', () => {
  for (const body of malformed) expect(() => validatePageUpdate(body), JSON.stringify(body)).toThrow();
});
