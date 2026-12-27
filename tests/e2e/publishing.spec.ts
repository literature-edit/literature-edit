import { test, expect, type Page } from '@playwright/test';
import { pages } from '../../data/site';

const ready = (page: Page) => expect(page.locator('.preloader-overlay')).toHaveCount(0);
async function login(page: Page) {
  // The sign-in screen has its own tests; the API sets the same cookie.
  const response = await page.request.post('/api/admin/login', { data: { username: 'qa-admin', password: 'qa-password-only' } });
  expect(response.status()).toBe(200);
  await page.goto('/admin');
  await ready(page);
  await expect(page.locator('h1')).toContainText('Edit:');
}
const openPage = async (page: Page, slug: string) => {
  const label = pages.find(entry => entry.slug === slug)!.label;
  await page.locator('aside').getByRole('button', { name: label, exact: false }).first().click();
};

// Replaces every value with a unique marker and records where each marker came from.
function markAll(value: unknown, path: string, markers: Map<string, string>): unknown {
  if (Array.isArray(value)) return (value.length ? value : ['']).map((entry, index) => markAll(entry, `${path}[${index}]`, markers));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, markAll(entry, `${path}.${key}`, markers)]));
  const marker = `qa${markers.size}z`;
  markers.set(marker, path);
  if (/image(\[|$)/i.test(path)) return `https://res.cloudinary.com/demo/${marker}.png`;
  return /link$/i.test(path) ? `/${marker}` : marker;
}

for (const { slug } of pages) {
  test(`everything the admin saves is published: ${slug}`, async ({ page }) => {
    await login(page);
    if (slug !== 'home') await openPage(page, slug);
    // The request the editor really sends defines what the admin can change.
    const [saved] = await Promise.all([
      page.waitForRequest(request => request.method() === 'PUT' && request.url().endsWith('/api/admin/pages')),
      page.getByRole('button', { name: 'Save Page Content' }).click(),
    ]);
    const original = saved.postDataJSON();
    expect(original.slug).toBe(slug);
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const markers = new Map<string, string>();
    const marked = Object.fromEntries(Object.entries(original).map(([key, value]) => [key, key === 'slug' ? value : markAll(value, key, markers)]));
    try {
      const update = await page.request.put('/api/admin/pages', { data: marked });
      expect(update.status(), await update.text()).toBe(200);
      // Home also holds the header, footer, sidebar and article page wording.
      const paths = slug === 'home' ? ['/', '/resources', '/ib-english'] : [`/${slug}`];
      // A page being rendered during the save is refreshed about two seconds later.
      await expect(async () => {
        const html = (await Promise.all(paths.map(async path => (await page.request.get(path)).text()))).join('\n').replace(/<script[\s\S]*?<\/script>/g, '');
        expect([...markers].filter(([marker]) => !html.includes(marker)).map(([, path]) => path)).toEqual([]);
      }).toPass({ timeout: 8000 });
    } finally {
      expect((await page.request.put('/api/admin/pages', { data: original })).status()).toBe(200);
    }
  });
}

test('page content cards can be edited, reordered, added and given an uploaded image', async ({ page }) => {
  await login(page);
  const original = await (await page.request.get('/api/admin/pages?slug=resources')).json();
  try {
    await openPage(page, 'resources');
    await page.locator('summary').filter({ hasText: /^Resources$/ }).click();
    const list = page.getByRole('region', { name: 'Resources', exact: true });
    const card = (index: number) => list.getByRole('group', { name: `Resources ${index}`, exact: true });
    await card(1).getByRole('button', { name: 'Move down' }).click();
    await card(1).getByLabel('Title', { exact: true }).fill('QA leading resource');
    await card(1).getByLabel('Deliverables (one per line)').fill('QA first line\nQA second line');
    await page.route('**/api/admin/upload', route => route.fulfill({ json: { url: 'https://res.cloudinary.com/demo/qa-card.png' } }));
    await card(1).getByLabel('Upload image').setInputFiles({ name: 'card.png', mimeType: 'image/png', buffer: Buffer.from('mock') });
    await expect(card(1).getByLabel('Image', { exact: true })).toHaveValue('https://res.cloudinary.com/demo/qa-card.png');
    await list.getByRole('button', { name: 'Add to resources' }).click();
    await card(5).getByLabel('Title', { exact: true }).fill('QA added resource');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    await page.goto('/resources');
    await expect(page.locator('main h3').first()).toHaveText('QA leading resource');
    await expect(page.locator('main article').first()).toContainText('QA second line');
    await expect(page.locator('main article').first().locator('img')).toHaveAttribute('src', /qa-card\.png/);
    await expect(page.locator('main article').nth(1)).toContainText('Curated Reading Lists');
    await expect(page.locator('main article').last()).toContainText('QA added resource');
  } finally {
    const { _id, ...rest } = original;
    void _id;
    await page.request.put('/api/admin/pages', { data: { slug: 'resources', content: rest.content ?? {} } });
  }
});

test('repeated failed sign-ins are paused for that username only', async ({ request }) => {
  const attempt = (username: string) => request.post('/api/admin/login', { data: { username, password: 'wrong' } });
  for (let count = 0; count < 5; count++) expect((await attempt('qa-locked')).status()).toBe(401);
  expect((await attempt('qa-locked')).status()).toBe(429);
  expect((await attempt('qa-someone-else')).status()).toBe(401);
});
