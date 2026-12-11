import Link from 'next/link';
import Lines from '@/components/Lines';
import WorldMap from '@/components/LazyWorldMap';
import { countries, getObservation, internetForYear, referenceYear, selectableYears, syncedAt } from '@/lib/data';
import { copy, countryName, formatDate, formatMonthYear, formatValue, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

const YEAR = referenceYear;

export default async function Home() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const href = (path: string) => localePath(path, locale);
  const rows = internetForYear(YEAR).sort((a, b) => (b.observation?.value ?? 0) - (a.observation?.value ?? 0));
  const median = rows[Math.floor(rows.length / 2)]?.observation?.value ?? 0;
  const mapped = rows.map((r) => ({ code: r.code, name: r.name, label: countryName(r, locale), value: r.observation!.value }));
  const featured = [...rows.slice(0, 5), ...rows.slice(-5)];
  const comparisons = ['NOR', 'BRA', 'IND'].map((code) => ({
    country: countries.find((c) => c.code === code)!,
    internet: getObservation(code, 'internet', YEAR),
    broadband: getObservation(code, 'broadband', YEAR),
  }));

  return <>
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">{t.overview} / {YEAR}</div>
        <h1><Lines text={t.hero} /></h1>
        <p>{t.heroDescription}</p>
        <Link className="primary-button" href={href('/data')}>{t.exploreData} <Icon name="arrow-right" /></Link>
      </div>
      <WorldMap items={mapped} label={`${t.internet} · ${YEAR}`} locale={locale} years={selectableYears} defaultYear={YEAR} />
    </section>

    <section className="snapshot" aria-label={t.snapshot}>
      <div className="snapshot-primary"><small>{t.snapshot} ({YEAR})</small><strong>{rows.length} <em>{en ? 'countries' : 'países'}</em></strong><span>{t.withValue}</span></div>
      <div className="snapshot-stat"><strong>{formatValue(median, 'internet', locale)}</strong><span>{t.median}</span></div>
      <div className="snapshot-stat"><strong>{countries.length - rows.length}</strong><span>{t.missing}</span></div>
      <div className="snapshot-stat"><strong>{formatValue(rows[0]?.observation?.value, 'internet', locale)}</strong><span>{t.highest}</span></div>
      <Link className="snapshot-callout" href={href('/methodology')}><span>{t.understand}</span><strong><Lines text={t.methodMatters} /></strong><small>{t.coverageSource} <Icon name="arrow-right" /></small></Link>
    </section>

    <section className="dashboard-grid">
      <div className="panel">
        <div className="panel-head"><h2>{t.ranking}</h2><Link href={href('/countries')}>{t.allCountries} <Icon name="arrow-right" /></Link></div>
        <table>
          <thead><tr><th>#</th><th>{t.country.toUpperCase()}</th><th>{t.internet.toUpperCase()}</th><th>{t.year.toUpperCase()}</th></tr></thead>
          <tbody>{featured.map((r, i) => (
            <tr key={r.code}>
              <td>{i < 5 ? i + 1 : rows.length - (10 - i) + 1}</td>
              <td><Link href={href(`/countries/${r.code}`)}>{countryName(r, locale)}</Link></td>
              <td>{formatValue(r.observation?.value, 'internet', locale)}</td><td>{YEAR}</td>
            </tr>
          ))}</tbody>
        </table>
        <p className="fine-print">{t.rankNote}</p>
      </div>

      <div className="panel">
        <div className="panel-head"><h2>{t.compareCountries}</h2><Link href={href('/compare')}>{t.openCompare} <Icon name="arrow-right" /></Link></div>
        <div className="comparison-mini">{comparisons.map((c) => (
          <div key={c.country.code}>
            <b>{countryName(c.country, locale)}</b>
            <span>{t.internet}</span><strong>{formatValue(c.internet?.value, 'internet', locale)}</strong>
            <div className="bar"><i style={{ width: `${c.internet?.value ?? 0}%` }} /></div>
            <span>{t.broadband} / 100</span><strong>{formatValue(c.broadband?.value, 'broadband', locale)}</strong>
          </div>
        ))}</div>
        <p className="fine-print">{t.sameYear}</p>
      </div>

      <div className="panel reports-panel">
        <div className="panel-head"><h2>{t.latestAnalysis}</h2><Link href={href('/reports')}>{t.viewAll} <Icon name="arrow-right" /></Link></div>
        <div className="report-tile">
          <small>{t.dataNote} · {formatMonthYear(syncedAt, locale)}</small>
          <h3>{t.reportTitle}</h3><p>{t.reportSummary}</p>
          <Link href={href('/reports/reading-the-divide')}>{t.readNote} <Icon name="arrow-right" /></Link>
        </div>
        <div className="report-link"><Link href={href('/methodology')}>{t.whereNumbers} <Icon name="arrow-right" /></Link></div>
        <div className="report-link"><Link href={href('/regions')}>{t.regionalProfiles} <Icon name="arrow-right" /></Link></div>
      </div>
    </section>

    <div className="source-strip">
      {t.source}: {en ? 'World Bank, World Development Indicators' : 'Banco Mundial, World Development Indicators'} · {t.internet} (<code>IT.NET.USER.ZS</code>).
      {' '}{t.observationYear}: {YEAR}. {t.synchronized} {formatDate(syncedAt, locale)}.{' '}
      <Link href={href('/methodology')}>{t.readMethod} <Icon name="arrow-right" /></Link>
    </div>
  </>;
}
