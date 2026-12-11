import { Suspense } from 'react';
import DataExplorer from '@/components/DataExplorer';
import Lines from '@/components/Lines';
import { referenceYear, regions, selectableYears } from '@/lib/data';
import { copy } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';

export default async function DataPage() {
  const locale = await getLocale();
  const t = copy[locale];
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{locale === 'en' ? 'TOOLS / DATA EXPLORER' : 'FERRAMENTAS / EXPLORADOR DE DADOS'}</small>
        <h1><Lines text={t.dataTitle} /></h1>
        <p>{t.dataIntro}</p>
      </div>
      <Suspense fallback={<p>{t.loading}</p>}><DataExplorer regions={regions()} locale={locale} years={selectableYears} defaultYear={referenceYear} /></Suspense>
    </div>
  );
}
