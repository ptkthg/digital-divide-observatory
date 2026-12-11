import Link from 'next/link';
import type { ReactNode } from 'react';
import Lines from './Lines';
import { syncedAt } from '@/lib/data';
import { copy, formatDate, formatMonthYear, localePath, type Locale } from '@/lib/i18n';
import Icon from '@/components/Icon';

/** Common frame for the data-generated notes: breadcrumbs, intro, article body and source line. */
export default function ReportShell({ locale, title, shortTitle, summary, figure, children }: {
  locale: Locale; title: string; shortTitle: string; summary: string; figure?: { src: string; alt: string; caption: string }; children: ReactNode;
}) {
  const t = copy[locale];
  const en = locale === 'en';
  return (
    <article className="inner-page prose-page">
      <div className="breadcrumbs"><Link href={localePath('/reports', locale)}>{en ? 'Reports' : 'Relatórios'}</Link> / {shortTitle}</div>
      <div className="page-intro">
        <small>{t.dataNote} / {formatMonthYear(syncedAt, locale)}</small>
        <h1><Lines text={title} /></h1>
        <p>{summary}</p>
      </div>
      <div className="article-body">
        {figure && (
          <figure className="report-figure">
            <img src={figure.src} alt={figure.alt} width={1100} height={464} />
            <figcaption>{figure.caption}</figcaption>
          </figure>
        )}
        {children}
        <p className="fine-print">
          {en ? 'World Bank WDI' : 'Banco Mundial (WDI)'}, IT.NET.USER.ZS. {t.synchronized} {formatDate(syncedAt, locale)}.{' '}
          <Link href={localePath('/methodology', locale)}>{en ? 'Methodology' : 'Metodologia'} <Icon name="arrow-right" /></Link>
        </p>
      </div>
    </article>
  );
}
