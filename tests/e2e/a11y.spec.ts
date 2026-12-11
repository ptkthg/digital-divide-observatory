import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/en', '/regions', '/regions/latin-america-and-caribbean', '/compare', '/countries', '/countries/BRA', '/data', '/reports', '/reports/reading-the-divide', '/reports/income-and-access', '/reports/fastest-gains', '/reports/who-is-missing', '/updates', '/methodology', '/about'];

for (const path of PAGES) {
  test(`WCAG 2 A/AA: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
}
