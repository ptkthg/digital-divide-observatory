import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import Link from 'next/link';
import BrandMark from '@/components/BrandMark';
import LanguageLink from '@/components/LanguageLink';
import GlobalSearch, { type SearchItem } from '@/components/GlobalSearch';
import { countries, country, regions } from '@/lib/data';
import { copy, countryName, INDEXABLE, localePath, regionName, regionSlug, SITE_URL } from '@/lib/i18n';
import { getLocale, getOriginalPath } from '@/lib/i18n-server';
import './globals.css';

// Variable width axis: country names stretch or squeeze with the data (see CountryWord).
const display = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-display', display: 'swap' });

const sections = ['/', '/regions', '/compare', '/data', '/reports', '/methodology'];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const path = await getOriginalPath();
  const t = copy[locale];
  const names: Record<string, string> = {
    '/': locale === 'en' ? 'Global overview' : 'Panorama global',
    '/regions': locale === 'en' ? 'Regions' : 'Regiões',
    '/countries': locale === 'en' ? 'Countries' : 'Países',
    '/compare': locale === 'en' ? 'Compare countries' : 'Comparar países',
    '/data': locale === 'en' ? 'Data explorer' : 'Explorador de dados',
    '/reports': locale === 'en' ? 'Reports and insights' : 'Relatórios e análises',
    '/reports/reading-the-divide': t.reportTitle,
    '/reports/coverage-and-comparability': t.coverageTitle,
    '/reports/income-and-access': locale === 'en' ? 'Income and access' : 'Renda e acesso',
    '/reports/fastest-gains': locale === 'en' ? 'Fastest gains' : 'Quem mais avançou',
    '/reports/who-is-missing': locale === 'en' ? 'Who is missing' : 'Quem ficou sem dado',
    '/updates': locale === 'en' ? 'Data updates' : 'Atualizações dos dados',
    '/methodology': locale === 'en' ? 'Methodology' : 'Metodologia',
    '/about': t.about,
  };
  let title = names[path];
  if (path.startsWith('/countries/')) {
    const found = country(path.split('/')[2]);
    if (found) title = `${countryName(found, locale)} · ${locale === 'en' ? 'Country profile' : 'Perfil do país'}`;
  }
  if (path.startsWith('/regions/')) {
    const found = regions().find((r) => regionSlug(r) === path.split('/')[2]);
    if (found) title = `${regionName(found, locale)} · ${locale === 'en' ? 'Regional profile' : 'Perfil regional'}`;
  }
  title ??= locale === 'en' ? 'Page not found' : 'Página não encontrada';
  const canonicalPath = localePath(path, locale);
  const description = path === '/'
    ? t.heroDescription
    : `${title}. ${locale === 'en' ? 'Explore documented connectivity indicators and their limitations.' : 'Explore indicadores documentados de conectividade e suas limitações.'}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: `${title} | Digital Divide Observatory`,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: { 'pt-BR': localePath(path, 'pt-BR'), en: localePath(path, 'en'), 'x-default': localePath(path, 'pt-BR') },
    },
    openGraph: { type: 'website', locale: locale === 'en' ? 'en_US' : 'pt_BR', siteName: 'Digital Divide Observatory', title, description, url: canonicalPath },
    robots: { index: INDEXABLE, follow: INDEXABLE },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  const path = await getOriginalPath();
  const t = copy[locale];
  const nav = sections.map((href, index) => ({ href: localePath(href, locale), short: t.nav[index], active: href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`) }));
  const en = locale === 'en';
  const searchItems: SearchItem[] = [
    ...countries.map((c) => ({ href: localePath(`/countries/${c.code}`, locale), label: countryName(c, locale), kind: en ? 'Country' : 'País', alt: `${c.name} ${c.code}` })),
    ...regions().map((r) => ({ href: localePath(`/regions/${regionSlug(r)}`, locale), label: regionName(r, locale), kind: en ? 'Region' : 'Região', alt: r })),
    ...[
      ['/compare', en ? 'Compare countries' : 'Comparar países'], ['/data', en ? 'Data explorer' : 'Explorador de dados'],
      ['/reports/income-and-access', en ? 'Income and access' : 'Renda e acesso'], ['/reports/fastest-gains', en ? 'Fastest gains' : 'Quem mais avançou'],
      ['/reports/who-is-missing', en ? 'Who is missing' : 'Quem ficou sem dado'], ['/reports/coverage-and-comparability', t.coverageTitle],
      ['/reports/reading-the-divide', t.reportTitle], ['/updates', en ? 'Data updates' : 'Atualizações dos dados'], ['/methodology', en ? 'Methodology' : 'Metodologia'],
    ].map(([href, label]) => ({ href: localePath(href, locale), label, kind: en ? 'Page' : 'Página' })),
  ];
  return <html lang={locale} className={display.variable}><body><div className="site-shell">
    <a className="skip-link" href="#content">{locale === 'en' ? 'Skip to content' : 'Ir para o conteúdo'}</a>
    <header className="header">
      <Link href={localePath('/', locale)} className="brand" aria-label="Digital Divide Observatory"><BrandMark /><span>Digital Divide<br/>Observatory</span></Link>
      <nav className="top-nav" aria-label={locale === 'en' ? 'Primary' : 'Principal'}>{nav.map((item) => <Link key={item.href} href={item.href} aria-current={item.active ? 'page' : undefined}>{item.short}</Link>)}</nav>
      <GlobalSearch items={searchItems} placeholder={t.searchPlaceholder} noResults={t.searchNoResults} resultsLabel={t.searchResults} />
      <LanguageLink locale={locale} path={path}/>
    </header>
    <details className="mobile-menu"><summary>Menu</summary><nav aria-label={locale === 'en' ? 'Sections' : 'Seções'}>{nav.map((item) => <Link key={item.href} href={item.href} aria-current={item.active ? 'page' : undefined}>{item.short}</Link>)}<LanguageLink locale={locale} path={path} /></nav></details>
    <div className="body-shell"><main id="content">{children}</main></div>
    <footer className="footer"><span>© Digital Divide Observatory</span><span>{t.source}: World Bank WDI · <Link href={localePath('/methodology', locale)}>{t.sourceLimitations}</Link></span><span><Link href={localePath('/updates', locale)}>{locale === 'en' ? 'Data updates' : 'Atualizações'}</Link> · <Link href={localePath('/about', locale)}>{t.about}</Link></span></footer>
  </div></body></html>;
}
