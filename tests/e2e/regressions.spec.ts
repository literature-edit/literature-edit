import { test, expect, type Page } from '@playwright/test';
const ready = (page: Page) => expect(page.locator('.preloader-overlay')).toHaveCount(0);
async function login(page: Page) {
  await page.goto('/admin/login');
  await ready(page);
  await page.getByLabel('Username', { exact: true }).fill('qa-admin');
  await page.getByLabel('Password', { exact: true }).fill('qa-password-only');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await ready(page);
  await expect(page.locator('h1')).toContainText('Edit:');
}

test('real inquiries and deduplicated newsletter signups reach the admin inbox', async ({ page }) => {
  await login(page);
  await page.goto('/contact');
  await page.getByLabel('Full Name').fill('QA inbox reader');
  await page.getByLabel('Email Address', { exact: true }).fill('inbox-reader@example.com');
  await page.getByLabel('How can we help?').fill('QA stored inquiry for the studio.');
  await page.getByRole('button', { name: 'Submit Message' }).click();
  await expect(page.getByText('Message received', { exact: true })).toBeVisible();
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.goto('/journal');
    await page.getByLabel('Newsletter email address').fill('Inbox-Subscriber@Example.com');
    await page.getByRole('button', { name: 'Subscribe', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Thank you for subscribing');
  }
  const response = await page.request.get('/api/admin/submissions');
  expect(response.status()).toBe(200);
  const stored = await response.json();
  expect(stored.inquiries).toEqual(expect.arrayContaining([expect.objectContaining({ name: 'QA inbox reader', email: 'inbox-reader@example.com', message: 'QA stored inquiry for the studio.' })]));
  expect(stored.subscribers.filter((entry: { email: string }) => entry.email === 'inbox-subscriber@example.com')).toHaveLength(1);
  await page.goto('/admin');
  await page.locator('aside').getByRole('button', { name: 'Inquiries & subscribers' }).click();
  await expect(page.locator('main')).toContainText('QA stored inquiry for the studio.');
  await expect(page.locator('main')).toContainText('inbox-subscriber@example.com');
});

test('failed public submissions show an error and preserve input for retry', async ({ page }) => {
  await page.goto('/contact');
  await ready(page);
  await page.route('**/api/contact', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"QA inquiry service unavailable"}' }));
  await page.getByLabel('Full Name').fill('QA retry');
  await page.getByLabel('Email Address', { exact: true }).fill('retry@example.com');
  await page.getByLabel('How can we help?').fill('Preserve this inquiry.');
  await page.getByRole('button', { name: 'Submit Message' }).click();
  await expect(page.locator('form').getByRole('alert')).toContainText('QA inquiry service unavailable');
  await expect(page.getByLabel('How can we help?')).toHaveValue('Preserve this inquiry.');
  await expect(page.getByRole('button', { name: 'Submit Message' })).toBeEnabled();
  await expect(page.getByText('Message received', { exact: true })).toHaveCount(0);
  await page.goto('/journal');
  await page.route('**/api/newsletter', route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"QA subscription service unavailable"}' }));
  await page.getByLabel('Newsletter email address').fill('retry@example.com');
  await page.getByRole('button', { name: 'Subscribe', exact: true }).click();
  await expect(page.locator('form').getByRole('alert')).toContainText('QA subscription service unavailable');
  await expect(page.getByRole('button', { name: 'Subscribe', exact: true })).toBeEnabled();
});

test('footer settings publish across pages and newly exposed editors persist', async ({ page }) => {
  await login(page);
  const original = await (await page.request.get('/api/admin/pages?slug=home')).json();
  const aboutOriginal = await (await page.request.get('/api/admin/pages?slug=about')).json();
  try {
    await page.getByLabel('Footer Main Tagline', { exact: true }).fill('QA shared footer tagline');
    await page.getByRole('button', { name: 'Add Desk cards', exact: true }).click();
    const card = page.getByRole('group', { name: `Desk cards ${(original.deskCards || []).length + 1}`, exact: true });
    await card.getByLabel('Label', { exact: true }).fill('QA');
    await card.getByLabel('Title', { exact: true }).fill('QA newly edited desk card');
    await card.getByLabel('Excerpt', { exact: true }).fill('QA desk excerpt');
    await card.getByLabel('Image URL', { exact: true }).fill('/about.webp');
    await card.getByLabel('Link', { exact: true }).fill('/journal');
    await page.getByRole('button', { name: 'Add Highlights', exact: true }).click();
    const highlight = page.getByRole('group', { name: `Highlights ${original.highlights.length + 1}`, exact: true });
    await highlight.getByLabel('Title', { exact: true }).fill('QA added highlight');
    await highlight.getByLabel('Eyebrow', { exact: true }).fill('QA eyebrow');
    await highlight.getByLabel('Description', { exact: true }).fill('QA highlight description');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const home = await (await page.request.get('/api/admin/pages?slug=home')).json();
    expect(home.deskCards.at(-1)).toMatchObject({ title: 'QA newly edited desk card', link: '/journal' });
    expect(home.highlights.at(-1)).toMatchObject({ title: 'QA added highlight' });
    await page.goto('/about');
    await expect(page.locator('footer')).toContainText('QA shared footer tagline');
    await page.goto('/');
    await expect(page.locator('main')).toContainText('QA newly edited desk card');
    await page.goto('/admin');
    await page.locator('aside').getByRole('button', { name: 'About', exact: true }).click();
    await page.getByLabel('Approach points (one per line)', { exact: true }).fill('QA first approach point\nQA second approach point');
    await page.getByRole('button', { name: 'Add Audience cards', exact: true }).click();
    const audience = page.getByRole('group', { name: `Audience cards ${(aboutOriginal.audienceCards || []).length + 1}`, exact: true });
    await audience.getByLabel('Title', { exact: true }).fill('QA audience');
    await audience.getByLabel('Subtitle', { exact: true }).fill('QA audience subtitle');
    await audience.getByLabel('Description', { exact: true }).fill('QA audience description');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const about = await (await page.request.get('/api/admin/pages?slug=about')).json();
    expect(about.approachPoints).toEqual(['QA first approach point', 'QA second approach point']);
    expect(about.audienceCards.at(-1)).toMatchObject({ title: 'QA audience' });
  } finally {
    expect((await page.request.put('/api/admin/pages', { data: original })).ok()).toBe(true);
    expect((await page.request.put('/api/admin/pages', { data: aboutOriginal })).ok()).toBe(true);
  }
});

test('mobile admin can select a page, edit and sign out', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await page.getByRole('button', { name: 'Choose a page', exact: true }).click();
  await page.locator('aside').getByRole('button', { name: 'Contact', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Edit: Contact');
  const title = page.getByLabel('Hero Title', { exact: true });
  await title.scrollIntoViewIfNeeded();
  await expect(title).toBeInViewport();
  await page.getByRole('button', { name: 'Sign Out', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test('author avatar upload targets the author field and persists', async ({ page }) => {
  await login(page);
  const original = await (await page.request.get('/api/admin/pages?slug=igcse-english')).json();
  try {
    await page.locator('aside').getByRole('button', { name: 'IGCSE English', exact: true }).click();
    await page.route('**/api/admin/upload', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true,"url":"/about.webp","publicId":"qa-mocked"}' }));
    await page.getByLabel('Upload author avatar', { exact: true }).setInputFiles({ name: 'avatar.png', mimeType: 'image/png', buffer: Buffer.from('mocked provider image') });
    await expect(page.getByLabel('Author Avatar Image Path / URL', { exact: true })).toHaveValue('/about.webp');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const updated = await (await page.request.get('/api/admin/pages?slug=igcse-english')).json();
    expect(updated.authorImage).toBe('/about.webp');
    expect(updated.image).toBe(original.image);
  } finally {
    expect((await page.request.put('/api/admin/pages', { data: original })).ok()).toBe(true);
  }
});

test('inquiries and subscriber details require authentication', async ({ request }) => {
  expect((await request.get('/api/admin/submissions')).status()).toBe(401);
});
