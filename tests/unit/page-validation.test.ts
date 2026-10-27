import { expect, it } from 'vitest';
import { validatePageUpdate } from '../../lib/page-validation';
import { pages } from '../../data/site';
it('accepts every default page and preserves nested content', () => {
  for (const page of pages) expect(validatePageUpdate(page)).toEqual({ slug: page.slug, update: Object.fromEntries(Object.entries(page).filter(([key]) => key !== 'slug')) });
});
it.each([
  { slug: 'missing', title: 'Test' },
  { slug: 'about', title: { invalid: true } },
  { slug: 'about', title: '   ' },
  { slug: 'about', unexpected: 'field' },
  { slug: 'about', tags: ['tag', 123] },
  { slug: 'about', founderImage: 'https://unconfigured.example/image.png' },
  { slug: 'home', offerItems: [{ title: 'Bad', description: 'Bad', link: 'javascript:alert(1)' }] },
  { slug: 'about', audienceCards: [{ title: 'Missing required fields' }] },
])('rejects malformed page update %#', body => expect(() => validatePageUpdate(body)).toThrow());
