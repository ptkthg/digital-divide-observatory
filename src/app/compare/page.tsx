import { Suspense } from 'react';
import Lines from '@/components/Lines';
import CompareClient from '@/components/CompareClient';
import { countries } from '@/lib/data';
import { copy, countryName } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';

export default async function ComparePage() {
  const locale = await getLocale();
  const t = copy[locale];
  const options = countries
    .map((c) => ({ code: c.code, name: countryName(c, locale) }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{locale === 'en' ? 'TOOLS / COMPARE' : 'FERRAMENTAS / COMPARAR'}</small>
        <h1><Lines text={t.compareTitle} /></h1>
        <p>{t.compareIntro}</p>
      </div>
      <Suspense fallback={<p>{t.loadingObservations}</p>}><CompareClient countries={options} locale={locale} /></Suspense>
    </div>
  );
}
