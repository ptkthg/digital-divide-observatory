'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { copy, formatNumber, incomeName, INCOME_GROUPS, localePath, regionName, type Locale } from '@/lib/i18n';
import Icon from '@/components/Icon';

const ScatterPlot = dynamic(() => import('./ScatterPlot'), { ssr: false, loading: () => <div aria-busy="true" style={{ minHeight: 360 }} /> });
type Row = { country: string; displayName: string; region: string; year: number; value: number };
type Response = { total: number; data: Row[] };
const PER_PAGE = 50;

export default function DataExplorer({ regions, locale, years, defaultYear }: { regions: string[]; locale: Locale; years: number[]; defaultYear: number }) {
  const t = copy[locale];
  const search = useSearchParams();
  const [indicator, setIndicator] = useState(search.get('indicator') ?? 'internet');
  const [year, setYear] = useState(Number(search.get('year')) || defaultYear);
  const [region, setRegion] = useState(search.get('region') ?? '');
  const [income, setIncome] = useState(INCOME_GROUPS.find((g) => g === search.get('income')) ?? '');
  const [query, setQuery] = useState(search.get('country') ?? '');
  const [descending, setDescending] = useState(true);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Response | null>(null);
  const [error, setError] = useState(false);

  const params = useMemo(() => new URLSearchParams({
    indicator, year: String(year), region, income, q: query, order: descending ? 'desc' : 'asc', page: String(page), per_page: String(PER_PAGE), lang: locale,
  }), [indicator, year, region, income, query, descending, page, locale]);

  useEffect(() => {
    let active = true;
    fetch(`/api/observations?${params}`)
      .then((r) => { if (!r.ok) throw new Error('Data request failed'); return r.json(); })
      .then((data) => { if (active) { setResult(data); setError(false); } })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [params]);

  // Keep the shareable URL in sync with the active filters.
  useEffect(() => {
    const url = new URLSearchParams();
    if (indicator !== 'internet') url.set('indicator', indicator);
    if (year !== defaultYear) url.set('year', String(year));
    if (region) url.set('region', region);
    if (income) url.set('income', income);
    if (query) url.set('country', query);
    const qs = url.toString();
    window.history.replaceState(null, '', `${localePath('/data', locale)}${qs ? `?${qs}` : ''}`);
  }, [indicator, year, region, income, query, locale, defaultYear]);

  function resetPage(setter: () => void) { setter(); setPage(1); }
  const csvParams = new URLSearchParams(params);
  csvParams.delete('page'); csvParams.delete('per_page'); csvParams.delete('lang'); csvParams.set('format', 'csv');
  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / PER_PAGE));

  return (
    <>
      <div className="controls">
        <label>{t.indicator.toUpperCase()}<select value={indicator} onChange={(e) => resetPage(() => setIndicator(e.target.value))}>
          <option value="internet">{t.internet}</option><option value="broadband">{t.broadband}</option>
          <option value="mobile">{t.mobile}</option><option value="population">{t.population}</option>
        </select></label>
        <label>{t.year.toUpperCase()}<select value={year} onChange={(e) => resetPage(() => setYear(Number(e.target.value)))}>
          {(years.includes(year) ? years : [year, ...years]).map((y) => <option key={y}>{y}</option>)}
        </select></label>
        <label>{t.region.toUpperCase()}<select value={region} onChange={(e) => resetPage(() => setRegion(e.target.value))}>
          <option value="">{t.allRegions}</option>
          {regions.map((r) => <option key={r} value={r}>{regionName(r, locale)}</option>)}
        </select></label>
        <label>{locale === 'en' ? 'INCOME GROUP' : 'GRUPO DE RENDA'}<select value={income} onChange={(e) => resetPage(() => setIncome(e.target.value))}>
          <option value="">{locale === 'en' ? 'All income groups' : 'Todos os grupos'}</option>
          {INCOME_GROUPS.map((g) => <option key={g} value={g}>{incomeName(g, locale)}</option>)}
        </select></label>
        <label>{t.search.toUpperCase()}<input value={query} onChange={(e) => resetPage(() => setQuery(e.target.value))} placeholder={t.countrySearch} /></label>
      </div>
      <div className="panel table-panel">
        <div className="panel-head"><h2>{result?.total ?? '…'} {t.observationsCount}</h2><a className="text-button" href={`/api/observations?${csvParams}`}>{t.csv} <Icon name="arrow-down" /></a></div>
        {error && <p role="alert" className="empty">{t.loadError}</p>}
        <table>
          <thead><tr>
            <th>{t.country.toUpperCase()}</th><th>{t.region.toUpperCase()}</th>
            <th><button className="sort-button" onClick={() => resetPage(() => setDescending(!descending))}>{t.value.toUpperCase()} {descending ? <Icon name="arrow-down" /> : <Icon name="arrow-up" />}<span className="sr-only"> {locale === 'en' ? (descending ? 'descending' : 'ascending') : (descending ? 'decrescente' : 'crescente')}</span></button></th>
            <th>{t.year.toUpperCase()}</th>
          </tr></thead>
          <tbody>
            {result?.data.map((r) => (
              <tr key={r.country}>
                <td><a href={localePath(`/countries/${r.country}`, locale)}>{r.displayName} <Icon name="arrow-up-right" /></a></td>
                <td>{regionName(r.region, locale)}</td>
                <td>{formatNumber(r.value, locale, 2)}</td>
                <td>{r.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {result?.total === 0 && <p className="empty">{t.noObservations}</p>}
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}><Icon name="arrow-left" /> {t.previous}</button>
          <span>{t.page} {page} {t.of} {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>{t.next} <Icon name="arrow-right" /></button>
        </div>
      </div>
      <ScatterPlot year={year} locale={locale} />
    </>
  );
}
