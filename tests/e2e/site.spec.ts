import { expect, test, type Page } from '@playwright/test';

/** Fails the test if the page logs a console error or throws. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()} ${r.url()}`); });
  return errors;
}

test('home renders in Portuguese with the map and no console errors', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('menos da metade das pessoas usa a internet');
  await expect(page.locator('.map-wrap canvas').first()).toBeVisible({ timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('English version and language switch', async ({ page }) => {
  await page.goto('/en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('fewer than half of people use the internet');
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(/localhost:\d+\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

test('old /pt URLs redirect to the main routes', async ({ page }) => {
  await page.goto('/pt/metodologia');
  await expect(page).toHaveURL(/\/methodology$/);
});

test('compare: selection is kept in the URL and chips can be removed', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/compare?countries=BRA,DEU');
  await expect(page.locator('.chips button')).toHaveCount(2);
  await expect(page.locator('.chart-panel canvas').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('.chips button').first().click();
  await expect(page.locator('.chips button')).toHaveCount(1);
  await expect(page).toHaveURL(/countries=DEU/);
  expect(errors).toEqual([]);
});

test('data explorer: filters come from the URL, sort and pagination work', async ({ page }) => {
  await page.goto('/data?indicator=broadband&region=Latin%20America%20%26%20Caribbean');
  await expect(page.locator('tbody tr').first()).toBeVisible();
  await expect(page.locator('.table-panel h2')).toContainText('24');
  await expect(page.getByRole('link', { name: /Baixar CSV/ })).toHaveAttribute('href', /format=csv/);
  await page.goto('/data');
  await expect(page.getByText(/Página 1 de 4/)).toBeVisible();
  await page.getByRole('button', { name: /Próxima/ }).click();
  await expect(page.getByText(/Página 2 de 4/)).toBeVisible();
});

test('country page shows the profile and chart; unknown country is 404', async ({ page }) => {
  await page.goto('/countries/BRA');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BRASIL');
  await expect(page.locator('.chart-panel canvas').first()).toBeVisible({ timeout: 20_000 });
  const res = await page.goto('/countries/XXX');
  expect(res?.status()).toBe(404);
});

test('API validates input and exports CSV', async ({ request }) => {
  expect((await request.get('/api/observations?indicator=nope')).status()).toBe(400);
  expect((await request.get('/api/observations?year=1999')).status()).toBe(400);
  const csv = await request.get('/api/observations?indicator=internet&year=2024&format=csv');
  expect(csv.headers()['content-type']).toContain('text/csv');
  expect((await csv.text()).startsWith('country_code,country,region')).toBe(true);
});

test('reference year is consistent across home, explorer and API, and responses are cacheable', async ({ page, request }) => {
  const res = await request.get('/api/observations?perPage=1');
  expect(res.headers()['cache-control']).toContain('s-maxage');
  const { year } = await res.json();
  await page.goto('/');
  await expect(page.locator('main')).toContainText(String(year));
  await page.goto('/data');
  await expect(page.locator('select').filter({ hasText: String(year) }).first()).toHaveValue(String(year));
  // Sparse years (the newest ones are only partially reported) must not be offered.
  const options = await page.locator('select').filter({ hasText: String(year) }).first().locator('option').allTextContents();
  expect(options).not.toContain(String(Number(year) + 1));
});

test('robots and sitemap use the real site address and keep non-production out of search', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /'); // local/preview runs are not production
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('https://digital-divide-observatory.vercel.app/');
  expect(sitemap).not.toContain('example.invalid');
});
