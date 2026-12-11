import Link from 'next/link';
import CountryWord from '@/components/CountryWord';
import WorldMap from '@/components/LazyWorldMap';
import { internetForYear, referenceYear, selectableYears, syncedAt } from '@/lib/data';
import { copy, countryName, formatDate, formatMonthYear, formatValue, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

const YEAR = referenceYear;
const SHOWN = 3;
const sentence = (text: string) => text.charAt(0) + text.slice(1).toLowerCase();

export default async function Home() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const href = (path: string) => localePath(path, locale);
  const rows = internetForYear(YEAR).sort((a, b) => (b.observation?.value ?? 0) - (a.observation?.value ?? 0));
  const mapped = rows.map((r) => ({ code: r.code, name: r.name, label: countryName(r, locale), value: r.observation!.value }));
  const belowHalf = rows.filter((r) => (r.observation?.value ?? 0) < 50).length;
  const extremes = [...rows.slice(0, SHOWN), ...rows.slice(-SHOWN)];

  return <>
    <section className="hero">
      <div className="hero-copy">
        <h1>{en ? `In ${belowHalf} countries, fewer than half of people use the internet` : `Em ${belowHalf} países, menos da metade das pessoas usa a internet`}</h1>
        <p>{en
          ? `World Bank data for ${YEAR}, ${rows.length} countries with a published value. The more people online, the wider the letters.`
          : `Dados do Banco Mundial para ${YEAR}, ${rows.length} países com valor publicado. Quanto mais gente conectada, mais larga a letra.`}</p>
        <ol className="word-list">{extremes.map((r) => (
          <li key={r.code}>
            <Link href={href(`/countries/${r.code}`)}><CountryWord text={countryName(r, locale)} value={r.observation?.value} /></Link>
            <span>{formatValue(r.observation?.value, 'internet', locale)}</span>
          </li>
        ))}</ol>
        <Link className="primary-button" href={href('/data')}>{t.exploreData} <Icon name="arrow-right" /></Link>
      </div>
      <WorldMap items={mapped} label={`${t.internet} · ${YEAR}`} locale={locale} years={selectableYears} defaultYear={YEAR} height={470} />
    </section>

    <section className="feature">
      <p>{sentence(t.dataNote)} · {sentence(formatMonthYear(syncedAt, locale))}</p>
      <h2>{t.reportTitle}</h2>
      <p>{t.reportSummary}</p>
      <Link href={href('/reports/reading-the-divide')}>{t.readNote} <Icon name="arrow-right" /></Link>
      <Link href={href('/reports')}>{t.viewAll} <Icon name="arrow-right" /></Link>
    </section>

    <div className="source-strip">
      {t.source}: {en ? 'World Bank, World Development Indicators' : 'Banco Mundial, World Development Indicators'} · {t.internet} (<code>IT.NET.USER.ZS</code>).
      {' '}{t.observationYear}: {YEAR}. {t.synchronized} {formatDate(syncedAt, locale)}.{' '}
      <Link href={href('/methodology')}>{t.readMethod} <Icon name="arrow-right" /></Link>
    </div>
  </>;
}
