import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

type Obs = { country: string; indicator: string; year: number; value: number };
type Country = { code: string; iso2: string; name: string; region: string; income: string };
const snapshot = JSON.parse(readFileSync(join(process.cwd(), 'src/data/world-bank.json'), 'utf8')) as { countries: Country[]; observations: Obs[] };

const internet = new Map<string, number>();
const perYear = new Map<number, number>();
for (const o of snapshot.observations) {
  if (o.indicator !== 'internet') continue;
  internet.set(`${o.country}:${o.year}`, o.value);
  perYear.set(o.year, (perYear.get(o.year) ?? 0) + 1);
}
const peak = Math.max(...perYear.values());
const refYear = Math.max(...[...perYear].filter(([, n]) => n >= peak * 0.8).map(([y]) => y));

test('global search: autocomplete, keyboard navigation and "/" shortcut', async ({ page }) => {
  await page.goto('/');
  const box = page.getByRole('combobox', { name: /Buscar|Search/ });
  // The shortcut only works once the page has hydrated, so retry the key press until the focus lands.
  await expect(async () => {
    await page.keyboard.press('/');
    await expect(box).toBeFocused({ timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  await box.fill('braz');
  const options = page.getByRole('option');
  await expect(options.first()).toContainText('Brasil');
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/countries\/BRA$/, { timeout: 15_000 });
  // accents and English names also match
  await page.goto('/');
  await page.getByRole('combobox', { name: /Buscar|Search/ }).fill('colombia');
  await expect(page.getByRole('option').first()).toContainText('Colômbia');
  await page.getByRole('combobox', { name: /Buscar|Search/ }).fill('zzzz');
  await expect(page.getByRole('status').filter({ hasText: 'Nada encontrado' })).toBeVisible();
  await page.getByRole('combobox', { name: /Buscar|Search/ }).press('Escape');
  await expect(page.getByRole('combobox', { name: /Buscar|Search/ })).toHaveValue('');
});

test('global search finds notes and works in English', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('combobox', { name: /Buscar|Search/ }).fill('income');
  await expect(page.getByRole('option').filter({ hasText: 'Income and access' })).toBeVisible();
  await page.getByRole('option').filter({ hasText: 'Income and access' }).click();
  await expect(page).toHaveURL(/\/en\/reports\/income-and-access$/);
});

test('map timeline: slider changes the year, play advances and pauses', async ({ page }) => {
  await page.goto('/');
  const slider = page.getByRole('slider');
  await expect(slider).toBeVisible({ timeout: 20_000 });
  const max = Number(await slider.getAttribute('max'));
  await expect(slider).toHaveValue(String(max)); // starts on the reference year (the newest selectable one)
  await slider.fill('0');
  const first = await page.locator('.map-timeline output').textContent();
  await expect(page.locator('.map-wrap h2')).toContainText(first!);
  await page.getByRole('button', { name: /Reproduzir/ }).click();
  await expect(page.getByRole('button', { name: /Pausar/ })).toBeVisible();
  await expect(slider).not.toHaveValue('0', { timeout: 8_000 });
  await page.getByRole('button', { name: /Pausar/ }).click();
  await expect(page.getByRole('button', { name: /Reproduzir/ })).toBeVisible();
  // numeric legend
  await expect(page.locator('.legend')).toContainText('100%');
});

test('compare presets set the selection and the URL', async ({ page }) => {
  await page.goto('/compare');
  await page.getByRole('button', { name: 'Brasil e vizinhos' }).click();
  await expect(page).toHaveURL(/countries=BRA,ARG,URY,COL|countries=BRA%2CARG%2CURY%2CCOL/);
  await expect(page.getByRole('button', { name: 'Brasil e vizinhos' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.chips button')).toHaveCount(4);
  await page.getByRole('button', { name: 'BRIC originais' }).click();
  await expect(page.locator('.chips')).toContainText('Rússia');
});

test('compare presets only reference countries that exist in the snapshot', () => {
  const codes = new Set(snapshot.countries.map((c) => c.code));
  const source = readFileSync(join(process.cwd(), 'src/lib/presets.ts'), 'utf8');
  const used = [...source.matchAll(/codes: \[([^\]]+)\]/g)].flatMap((m) => m[1].match(/[A-Z]{3}/g) ?? []);
  expect(used.length).toBeGreaterThanOrEqual(16);
  for (const code of used) expect(codes.has(code), code).toBe(true);
  for (const group of source.matchAll(/codes: \[([^\]]+)\]/g)) expect((group[1].match(/[A-Z]{3}/g) ?? []).length).toBeLessThanOrEqual(4);
});

test('country profile shows rank and medians computed from the snapshot', async ({ page }) => {
  const ranking = snapshot.countries.flatMap((c) => (internet.has(`${c.code}:${refYear}`) ? [{ c, v: internet.get(`${c.code}:${refYear}`)! }] : []));
  const bra = ranking.find((r) => r.c.code === 'BRA')!;
  const rank = ranking.filter((r) => r.v > bra.v).length + 1;
  await page.goto('/countries/BRA');
  await expect(page.locator('.context-list li').first()).toContainText(`posição ${rank} entre ${ranking.length} entidades`);
  await expect(page.locator('.context-list')).toContainText('Mediana da região');
  await expect(page.locator('.context-list')).toContainText('Mediana do grupo de renda média-alta');
  await expect(page.getByRole('link', { name: /países vizinhos no ranking/ })).toHaveAttribute('href', /\/compare\?countries=BRA,/);
  // a country without a reference-year value is handled
  const missing = snapshot.countries.find((c) => !internet.has(`${c.code}:${refYear}`))!;
  await page.goto(`/countries/${missing.code}`);
  await expect(page.locator('.context-list li').first()).toContainText('fica fora do ranking');
});
