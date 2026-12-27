import { test, expect, type Page } from '@playwright/test';
import { pages } from '../../data/site';

const ready = async (page: Page) => {
  await expect(page.locator('.preloader-overlay')).toHaveCount(0);
};
const login = async (page: Page) => {
  await page.goto('/admin/login');
  await ready(page);
  await page.getByPlaceholder('Enter username').fill('qa-admin');
  await page.getByPlaceholder('Enter password').fill('qa-password-only');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await ready(page);
  await expect(page.locator('h1')).toContainText('Edit:');
};
// Scope image controls to the hero block: card editors also expose image URLs.
const field = (page: Page, label: string) => {
  const scope = label === 'Image URL'
    ? page.getByRole('heading', { name: 'Hero Image & Media (Cloudinary)', exact: true }).locator('..')
    : page;
  return scope.locator('label').filter({ hasText: label }).first()
    .locator('..').locator('input:not([type=file]), textarea').first();
};

// Cards have their own upload buttons, so pick the hero one explicitly.
const heroUpload = (page: Page) => page.getByRole('heading', { name: 'Hero Image & Media (Cloudinary)', exact: true }).locator('..').locator('input[type=file]');

for (const entry of pages) {
  test(`public page renders: ${entry.slug}`, async ({ page, request, baseURL }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(entry.slug === 'home' ? '/' : `/${entry.slug}`);
    expect(response?.status()).toBe(200);
    await ready(page);
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    // Scroll through lazy-loaded images and reveal animations.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise(resolve => setTimeout(resolve, 30));
      }
    });
    const imageSources = await page.locator('img').evaluateAll(images => images.map(image => (image as HTMLImageElement).currentSrc || (image as HTMLImageElement).src));
    for (const source of [...new Set(imageSources)].filter(source => source.startsWith(baseURL!))) {
      const image = await request.get(source);
      expect.soft(image.status(), `image ${source}`).toBe(200);
    }
    expect(errors).toEqual([]);
  });
}

test('unknown route displays custom 404 and recovery links', async ({ page }) => {
  const response = await page.goto('/qa-route-that-does-not-exist');
  expect(response?.status()).toBe(404);
  await ready(page);
  await expect(page.getByText('404', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /home/i }).first()).toHaveAttribute('href', '/');
});

test('all local links on public pages resolve', async ({ request }) => {
  const links = new Set<string>();
  for (const entry of pages) {
    const response = await request.get(entry.slug === 'home' ? '/' : `/${entry.slug}`);
    for (const match of (await response.text()).matchAll(/href="(\/[^"#?]*)/g)) {
      if (!match[1].startsWith('/_next/')) links.add(match[1]);
    }
  }
  for (const link of links) expect.soft((await request.get(link)).status(), link).toBeLessThan(400);
});

test('mobile navigation opens, navigates and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await ready(page);
  await page.getByRole('button', { name: 'Toggle Menu' }).click();
  await page.locator('header nav').last().getByRole('link', { name: 'ABOUT', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('contact rejects empty input and sends a real request for a valid query', async ({ page }) => {
  await page.goto('/contact');
  await ready(page);
  await page.getByRole('button', { name: 'Submit Message' }).click();
  await expect(page.locator('#name:invalid')).toHaveCount(1);
  await page.getByLabel('Full Name').fill('QA Test');
  await page.getByLabel('Email Address').fill('qa@example.com');
  await page.getByLabel('How can we help?').fill('Automated verification; no response needed.');
  const submissions: string[] = [];
  await page.route('**/*', async route => {
    if (route.request().method() === 'POST') {
      submissions.push(route.request().url());
      // Intercept delivery so testing never sends a message to a real person.
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
    } else await route.continue();
  });
  await page.getByRole('button', { name: 'Submit Message' }).click();
  await expect(page.getByText('Message received', { exact: true })).toBeVisible();
  expect(submissions, 'Success must correspond to a delivery request').not.toHaveLength(0);
});

test('admin API rejects unauthenticated and forged sessions', async ({ request }) => {
  expect((await request.get('/api/admin/pages')).status()).toBe(401);
  expect((await request.put('/api/admin/pages', { data: { slug: 'about', title: 'Forbidden' } })).status()).toBe(401);
  expect((await request.post('/api/admin/upload')).status()).toBe(401);
  expect((await request.get('/api/admin/pages', { headers: { Cookie: 'session=forged.token.value' } })).status()).toBe(401);
});

test('unauthenticated admin redirects and invalid login shows error', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);
  await ready(page);
  await page.getByPlaceholder('Enter username').fill('qa-admin');
  await page.getByPlaceholder('Enter password').fill('incorrect');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.getByText('Invalid username or password')).toBeVisible();
});

test('admin login, all page editors, save persistence, preview and logout', async ({ page }) => {
  await login(page);
  const session = (await page.context().cookies()).find(cookie => cookie.name === 'session');
  expect(session?.httpOnly).toBe(true);
  for (const entry of pages) {
    await page.locator('aside').getByRole('button', { name: entry.label, exact: true }).click();
    await expect(page.locator('h1')).toHaveText(`Edit: ${entry.label}`);
    // About's heading is edited through its founder section.
    await expect(field(page, entry.slug === 'about' ? 'Founder Section Title' : 'Hero Title')).not.toHaveValue('');
    await expect(page.getByRole('link', { name: 'View Live Page' })).toHaveAttribute('href', entry.slug === 'home' ? '/' : `/${entry.slug}`);
  }
  await page.locator('aside').getByRole('button', { name: 'IGCSE English', exact: true }).click();
  const original = await field(page, 'Hero Title').inputValue();
  try {
    await field(page, 'Hero Title').fill('QA persisted title');
    await field(page, 'Full Article Body Paragraphs').fill('QA first paragraph.\n\nQA second paragraph.');
    await field(page, 'Article Tags').fill('Test One, Test Two');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const response = await page.request.get('/api/admin/pages?slug=igcse-english');
    expect(await response.json()).toMatchObject({ title: 'QA persisted title', articleParagraphs: ['QA first paragraph.', 'QA second paragraph.'], tags: ['Test One', 'Test Two'] });
    await page.reload();
    await ready(page);
    await page.locator('aside').getByRole('button', { name: 'IGCSE English', exact: true }).click();
    await expect(field(page, 'Hero Title')).toHaveValue('QA persisted title');
  } finally {
    const entry = pages.find(entry => entry.slug === 'igcse-english')!;
    await page.request.put('/api/admin/pages', { data: { ...entry, title: original } });
  }
  await page.locator('aside').getByRole('button', { name: 'Sign Out' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  expect((await page.request.get('/api/admin/pages')).status()).toBe(401);
});

test('production public page reflects an admin save without rebuilding', async ({ page }) => {
  await login(page);
  const entry = pages.find(entry => entry.slug === 'igcse-english')!;
  try {
    const saved = await page.request.put('/api/admin/pages', { data: { slug: entry.slug, title: 'QA fresh public title' } });
    expect(saved.status()).toBe(200);
    await page.goto(`/${entry.slug}`);
    await ready(page);
    await expect(page.locator('h1')).toHaveText('QA fresh public title');
  } finally {
    await page.request.put('/api/admin/pages', { data: entry });
  }
});

test('mobile admin editor is reachable in the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  const box = await field(page, 'Hero Title').boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeLessThan(844);
  expect(await page.locator('main').evaluate(main => main.clientHeight)).toBeGreaterThan(200);
});

test('admin home and about sections, testimonials and image URL persist', async ({ page }) => {
  await login(page);
  await page.locator('aside').getByRole('button', { name: 'Home', exact: true }).click();
  const homeOriginal = await (await page.request.get('/api/admin/pages?slug=home')).json();
  const aboutOriginal = await (await page.request.get('/api/admin/pages?slug=about')).json();
  try {
    await field(page, 'Section Title').fill('QA studio heading');
    await field(page, 'Footer Main Tagline').fill('QA footer heading');
    const add = page.getByRole('button', { name: /add.*testimonial/i });
    await add.click();
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const home = await (await page.request.get('/api/admin/pages?slug=home')).json();
    expect(home.studioTitle).toBe('QA studio heading');
    expect(home.footerTagline).toBe('QA footer heading');
    expect(home.testimonials.length).toBe(homeOriginal.testimonials.length + 1);
    await page.locator('aside').getByRole('button', { name: 'About', exact: true }).click();
    await field(page, 'Founder Section Title').fill('QA founder heading');
    await field(page, 'Founder Bio Paragraphs').fill('QA bio one.\n\nQA bio two.');
    await field(page, 'Founder Image URL').fill('/about.webp');
    await page.getByRole('button', { name: 'Save Page Content' }).click();
    await expect(page.getByText('Page content saved successfully!')).toBeVisible();
    const about = await (await page.request.get('/api/admin/pages?slug=about')).json();
    expect(about).toMatchObject({ founderTitle: 'QA founder heading', founderBio: ['QA bio one.', 'QA bio two.'], founderImage: '/about.webp' });
  } finally {
    await page.request.put('/api/admin/pages', { data: homeOriginal });
    await page.request.put('/api/admin/pages', { data: aboutOriginal });
  }
});

test('admin upload and save errors are shown and controls recover (API responses mocked)', async ({ page }) => {
  await login(page);
  await page.route('**/api/admin/upload', route => route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"QA upload unavailable"}' }));
  await heroUpload(page).setInputFiles({ name: 'qa.png', mimeType: 'image/png', buffer: Buffer.from('QA image') });
  await expect(page.getByText('QA upload unavailable')).toBeVisible();
  await expect(heroUpload(page)).toBeEnabled();
  await page.route('**/api/admin/pages', route => route.request().method() === 'PUT'
    ? route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"QA save unavailable"}' })
    : route.continue());
  await page.getByRole('button', { name: 'Save Page Content' }).click();
  await expect(page.getByText('QA save unavailable')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save Page Content' })).toBeEnabled();
});

test('admin upload URL populates the correct main and founder fields (provider mocked)', async ({ page }) => {
  await login(page);
  try {
  await page.route('**/api/admin/upload', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true,"url":"https://res.cloudinary.com/qa/image/upload/qa.png","publicId":"qa-mocked"}' }));
  await heroUpload(page).setInputFiles({ name: 'qa.png', mimeType: 'image/png', buffer: Buffer.from('QA image') });
  await expect(page.getByText('Image saved to the page successfully!')).toBeVisible();
  await expect(field(page, 'Image URL')).toHaveValue('https://res.cloudinary.com/qa/image/upload/qa.png');
  await page.locator('aside').getByRole('button', { name: 'About', exact: true }).click();
  await page.locator('input[type=file]').first().setInputFiles({ name: 'qa.png', mimeType: 'image/png', buffer: Buffer.from('QA image') });
  await expect(page.getByText('Image saved to the page successfully!')).toBeVisible();
  await expect(field(page, 'Founder Image URL')).toHaveValue('https://res.cloudinary.com/qa/image/upload/qa.png');
  } finally {
    await page.request.put('/api/admin/pages', { data: { slug: 'home', image: '/hero-books.png' } });
    await page.request.put('/api/admin/pages', { data: { slug: 'about', founderImage: '/about.webp' } });
  }
});

test('sitemap and robots include public routes and exclude admin', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const entry of pages) expect(xml).toContain(entry.slug === 'home' ? 'https://literatureedit.com</loc>' : `/${entry.slug}</loc>`);
  expect(xml).not.toContain('/admin');
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Disallow: /admin');
});

for (const path of ['/journal', '/resources', '/editorial-services', '/igcse-english']) {
  test(`newsletter submits an email to a subscription service: ${path}`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    const submissions: string[] = [];
    await page.route('**/*', async route => {
      if (route.request().method() === 'POST') {
        submissions.push(route.request().postData() || route.request().url());
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' });
      } else await route.continue();
    });
    await page.getByPlaceholder('Your email address').fill('qa@example.com');
    await page.getByRole('button', { name: 'Subscribe', exact: true }).click();
    // Allow the form navigation/submission to complete; never send real email.
    await page.waitForTimeout(500);
    expect(submissions.join(' ')).toContain('qa@example.com');
  });
}

test('real Cloudinary upload can be displayed by the public image optimizer', async ({ page }) => {
  test.skip(process.env.TEST_REAL_CLOUDINARY !== '1', 'Requires configured Cloudinary credentials; creates and deletes one tiny test image');
  process.loadEnvFile('.env.local');
  const { v2: cloudinary } = await import('cloudinary');
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
  await login(page);
  let publicId: string | undefined;
  try {
    const response = await page.request.post('/api/admin/upload', { multipart: { file: {
      name: 'qa-verification.png', mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64'),
    } } });
    expect(response.status()).toBe(200);
    const body = await response.json();
    publicId = body.publicId;
    expect(body.success).toBe(true);
    expect(publicId).toBeTruthy();
    const optimized = await page.request.get(`/_next/image?url=${encodeURIComponent(body.url)}&w=640&q=75`);
    expect(optimized.status(), 'Uploaded Cloudinary images must be allowed by next.config.ts').toBe(200);
  } finally {
    if (publicId) {
      const result = await cloudinary.uploader.destroy(publicId);
      expect(result.result, 'Temporary Cloudinary image cleanup').toBe('ok');
    }
  }
});
