import { notFound } from 'next/navigation';
import Link from 'next/link';
import { countries, country, indicators, latest, series, type Indicator } from '@/lib/data';
import LineChart from '@/components/LazyLineChart';
import { copy, countryName, formatNumber, formatValue, incomeName, indicatorName, indicatorUnit, localePath, regionName } from '@/lib/i18n';
import { countryContext } from '@/lib/insights';
import { getLocale } from '@/lib/i18n-server';
import CountryWord from '@/components/CountryWord';
import Icon from '@/components/Icon';

export function generateStaticParams() { return countries.map((c) => ({ code: c.code })); }

const KEYS: Indicator[] = ['internet', 'broadband', 'mobile', 'population'];

export default async function CountryPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = country(code);
  if (!c) notFound();
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const name = countryName(c, locale);
  const history = series(c.code, 'internet');
  const ctx = countryContext(c.code);
  const n = (v: number) => formatNumber(v, locale, 1);
  const versus = (median: number | null) => {
    if (ctx.value == null || median == null) return '';
    const d = ctx.value - median;
    if (Math.abs(d) < 0.05) return en ? ' (about the same)' : ' (praticamente igual)';
    return en ? ` (this country is ${n(Math.abs(d))} points ${d > 0 ? 'above' : 'below'})` : ` (este país está ${n(Math.abs(d))} p.p. ${d > 0 ? 'acima' : 'abaixo'})`;
  };
  return (
    <div className="inner-page">
      <div className="breadcrumbs"><Link href={localePath('/countries', locale)}>{en ? 'Countries' : 'Países'}</Link> / {name}</div>
      <div className="page-intro">
        <small>{regionName(c.region, locale).toUpperCase()} · {c.code}</small>
        <h1><CountryWord text={name.toUpperCase()} value={ctx.value} /></h1>
        <p>{en
          ? 'Connectivity indicators from World Development Indicators. Each card shows its own latest available observation.'
          : 'Indicadores de conectividade dos World Development Indicators. Cada cartão mostra a própria observação mais recente disponível.'}</p>
      </div>
      <div className="stat-cards">
        {KEYS.map((key) => {
          const o = latest(c.code, key);
          return (
            <div className="stat-card" key={key}>
              <small>{indicatorName(key, locale)}</small>
              <strong>{formatValue(o?.value, key, locale)}</strong>
              <span>{indicatorUnit(key, locale)} · {o?.year ?? t.noObservation}</span>
            </div>
          );
        })}
      </div>
      <section className="panel">
        <div className="panel-head"><h2>{en ? `In context · ${ctx.year}` : `Em contexto · ${ctx.year}`}</h2></div>
        <ul className="context-list">
          <li>{ctx.rank != null
            ? (en ? `Internet use ranks ${ctx.rank} of ${ctx.total} entities with a ${ctx.year} value (${n(ctx.value!)}%).` : `Uso da internet: posição ${ctx.rank} entre ${ctx.total} entidades com valor em ${ctx.year} (${n(ctx.value!)}%).`)
            : (en ? `No ${ctx.year} internet use value, so it is left out of the ranking.` : `Sem valor de uso da internet em ${ctx.year}, então fica fora do ranking.`)}</li>
          <li>{en ? `Median of its region (${ctx.regionCount} entities): ` : `Mediana da região (${ctx.regionCount} entidades): `}{ctx.regionMedian == null ? '—' : `${n(ctx.regionMedian)}%`}{versus(ctx.regionMedian)}</li>
          <li>{en ? `Median of the ${incomeName(c.income, locale).toLowerCase()} group (${ctx.incomeCount} entities): ` : `Mediana do grupo de ${incomeName(c.income, locale).toLowerCase()} (${ctx.incomeCount} entidades): `}{ctx.incomeMedian == null ? '—' : `${n(ctx.incomeMedian)}%`}{versus(ctx.incomeMedian)}</li>
        </ul>
        {ctx.nearby.length > 0 && (
          <p><Link href={localePath(`/compare?countries=${[c.code, ...ctx.nearby].join(',')}`, locale)}>{en ? 'Compare with countries next to it in the ranking' : 'Comparar com países vizinhos no ranking'} <Icon name="arrow-right" /></Link></p>
        )}
      </section>
      <section className="panel chart-panel">
        <div className="panel-head"><h2>{t.internetHistory}</h2><Link href={localePath(`/compare?countries=${c.code}`, locale)}>{en ? 'Compare' : 'Comparar'} <Icon name="arrow-right" /></Link></div>
        <LineChart series={[{ name, values: history.map((o) => [o.year, o.value]) }]} unit={t.internetUnit} locale={locale} />
      </section>
      <section className="panel">
        <div className="panel-head"><h2>{t.observations}</h2><Link href={localePath(`/data?country=${c.code}`, locale)}>{t.fullData} <Icon name="arrow-right" /></Link></div>
        <table>
          <thead><tr><th>{t.year.toUpperCase()}</th><th>{t.internet.toUpperCase()}</th><th>STATUS</th></tr></thead>
          <tbody>{[...history].reverse().map((o) => <tr key={o.year}><td>{o.year}</td><td>{formatValue(o.value, 'internet', locale)}</td><td>{t.published}</td></tr>)}</tbody>
        </table>
      </section>
      <p className="source-strip">
        {t.source}: {en ? 'World Bank WDI; underlying source for internet use: ITU.' : 'Banco Mundial (WDI); fonte subjacente do uso da internet: UIT.'}{' '}
        <Link href={localePath('/methodology', locale)}>{t.definitions} <Icon name="arrow-right" /></Link>
      </p>
    </div>
  );
}
