import Link from 'next/link';
import Lines from '@/components/Lines';
import { syncedAt } from '@/lib/data';
import { copy, formatMonthYear, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';

export default async function Reports() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{en ? 'EDITORIAL / REPORTS' : 'EDITORIAL / RELATÓRIOS'}</small>
        <h1><Lines text={t.reportsTitle} /></h1>
        <p>{t.reportsIntro}</p>
      </div>
      <div className="report-feature">
        <small>{t.dataNote} / {formatMonthYear(syncedAt, locale)}</small>
        <h2>{t.reportTitle}</h2>
        <p>{en ? 'What the atlas can and cannot tell us about internet access across countries.' : 'O que o atlas pode e o que não pode nos dizer sobre o acesso à internet entre países.'}</p>
        <Link href={localePath('/reports/reading-the-divide', locale)}>{t.readNote} →</Link>
      </div>
      <div className="report-link"><Link href={localePath('/reports/coverage-and-comparability', locale)}>{t.coverageTitle}: {en ? 'a data note' : 'uma nota de dados'} →</Link></div>
    </div>
  );
}
