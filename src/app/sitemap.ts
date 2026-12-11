import type { MetadataRoute } from 'next';
import { countries, regions } from '@/lib/data';
import { localePath, regionSlug } from '@/lib/i18n';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.invalid';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/methodology', '/countries', '/regions', '/compare', '/data', '/reports',
    '/reports/reading-the-divide', '/reports/coverage-and-comparability', '/about',
    ...countries.map((c) => `/countries/${c.code}`),
    ...regions().map((r) => `/regions/${regionSlug(r)}`),
  ];
  return paths.map((path) => ({
    url: `${base}${localePath(path, 'pt-BR')}`,
    alternates: { languages: { 'pt-BR': `${base}${localePath(path, 'pt-BR')}`, en: `${base}${localePath(path, 'en')}` } },
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.5,
  }));
}
