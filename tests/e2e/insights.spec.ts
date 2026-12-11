import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

// The expected figures are recomputed here straight from the snapshot, independently of src/lib/insights.ts.
type Obs = { country: string; indicator: string; year: number; value: number };
type Country = { code: string; iso2: string; name: string; income: string };
const root = process.cwd();
const snapshot = JSON.parse(readFileSync(join(root, 'src/data/world-bank.json'), 'utf8')) as { countries: Country[]; observations: Obs[]; syncedAt: string };
const syncLog = JSON.parse(readFileSync(join(root, 'src/data/sync-log.json'), 'utf8')) as { syncedAt: string; observations: number }[];

const internet = new Map<string, number>();
const perYear = new Map<number, number>();
for (const o of snapshot.observations) {
  if (o.indicator !== 'internet') continue;
  internet.set(`${o.country}:${o.year}`, o.value);
  perYear.set(o.year, (perYear.get(o.year) ?? 0) + 1);
}
const peak = Math.max(...perYear.values());
const firstYear = Math.min(...snapshot.observations.map((o) => o.year));
const refYear = Math.max(...[...perYear].filter(([, n]) => n >= peak * 0.8).map(([y]) => y));
const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pt1 = (v: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(v);

test('income note: medians shown in the table match the snapshot', async ({ page }) => {
  await page.goto('/reports/income-and-access');
  const groups: [string, string][] = [['Low income', 'Renda baixa'], ['High income', 'Renda alta']];
  for (const [group, label] of groups) {
    const paired = snapshot.countries.filter((c) => c.income === group && internet.has(`${c.code}:${firstYear}`) && internet.has(`${c.code}:${refYear}`));
    const row = page.locator('tbody tr', { has: page.locator('td', { hasText: new RegExp(`^${label}$`) }) });
    await expect(row).toContainText(`${pt1(median(paired.map((c) => internet.get(`${c.code}:${firstYear}`)!)))}%`);
    await expect(row).toContainText(`${pt1(median(paired.map((c) => internet.get(`${c.code}:${refYear}`)!)))}%`);
  }
  await expect(page.locator('.chart-panel canvas').first()).toBeVisible({ timeout: 20_000 });
});

test('fastest gains: the top row is the largest change in the snapshot', async ({ page }) => {
  await page.goto('/reports/fastest-gains');
  const best = snapshot.countries
    .filter((c) => internet.has(`${c.code}:${firstYear}`) && internet.has(`${c.code}:${refYear}`))
    .map((c) => ({ c, delta: internet.get(`${c.code}:${refYear}`)! - internet.get(`${c.code}:${firstYear}`)! }))
    .sort((a, b) => b.delta - a.delta)[0];
  const expectedName = new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(best.c.iso2) ?? best.c.name;
  await expect(page.locator('tbody tr').first()).toContainText(expectedName);
  await expect(page.locator('tbody tr').first()).toContainText(`+${pt1(best.delta)}`);
});

test('who is missing: the count in the lead matches the snapshot', async ({ page }) => {
  await page.goto('/reports/who-is-missing');
  const missing = snapshot.countries.filter((c) => !internet.has(`${c.code}:${refYear}`)).length;
  await expect(page.locator('.lead')).toContainText(`${missing} entidades do catálogo não têm valor`);
  await page.goto('/en/reports/who-is-missing');
  await expect(page.locator('.lead')).toContainText(`${missing} entities in the catalog have no internet use value`);
});

test('updates page lists the sync history and the current snapshot date', async ({ page }) => {
  await page.goto('/updates');
  await expect(page.locator('tbody tr')).toHaveCount(syncLog.length);
  const last = new Date(syncLog.at(-1)!.syncedAt).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
  await expect(page.locator('.lead')).toContainText(last);
  // The log must describe the snapshot that is actually published.
  expect(syncLog.at(-1)!.syncedAt).toBe(snapshot.syncedAt);
  expect(syncLog.at(-1)!.observations).toBe(snapshot.observations.length);
});

test('API income filter works and validates input', async ({ request }) => {
  const low = snapshot.countries.filter((c) => c.income === 'Low income').map((c) => c.code);
  const expected = low.filter((code) => internet.has(`${code}:${refYear}`)).length;
  const res = await request.get('/api/observations?income=Low%20income');
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.total).toBe(expected);
  expect(body.data.every((r: { income: string }) => r.income === 'Low income')).toBe(true);
  expect((await request.get('/api/observations?income=Rich')).status()).toBe(400);
});

test('data explorer: income filter is kept in the URL', async ({ page }) => {
  await page.goto('/data');
  await page.getByLabel('GRUPO DE RENDA').selectOption('Low income');
  await expect(page).toHaveURL(/income=Low\+income/);
  await expect(page.getByRole('heading', { level: 2 }).filter({ hasText: /observações/i }).first()).toContainText(/^\d+/);
});

test('reports index links to every note and sitemap lists them', async ({ page, request }) => {
  await page.goto('/reports');
  for (const slug of ['income-and-access', 'fastest-gains', 'who-is-missing', 'coverage-and-comparability']) {
    await expect(page.locator(`a[href="/reports/${slug}"]`)).toHaveCount(1);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/reports/income-and-access', '/reports/fastest-gains', '/reports/who-is-missing', '/updates']) {
    expect(sitemap).toContain(path);
  }
});

test('income report shows the credited photo with alt text', async ({ page }) => {
  await page.goto('/reports/income-and-access');
  const photo = page.locator('figure.report-figure img');
  await expect(photo).toHaveAttribute('alt', /.{20,}/);
  await expect(page.locator('figure.report-figure figcaption')).toContainText('Peace Corps');
  expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
