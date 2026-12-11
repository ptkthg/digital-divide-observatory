'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { copy, formatValue, localePath, type Locale } from '@/lib/i18n';
import Icon from '@/components/Icon';

type Row = { code: string; name: string; label: string; region: string; regionLabel: string; value: number | null; year: number | null };

export default function CountryCatalog({ rows, locale }: { rows: Row[]; locale: Locale }) {
  const t = copy[locale];
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const regions = useMemo(() => {
    const seen = new Map(rows.map((r) => [r.region, r.regionLabel]));
    return [...seen].sort((a, b) => a[1].localeCompare(b[1], locale));
  }, [rows, locale]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) =>
      (!q || [r.name, r.label, r.code].some((s) => s.toLowerCase().includes(q))) && (!region || r.region === region));
  }, [rows, query, region]);

  return (
    <>
      <div className="controls">
        <label>{t.search.toUpperCase()}<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.countrySearch} /></label>
        <label>{t.region.toUpperCase()}<select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">{t.allRegions}</option>
          {regions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
      </div>
      <div className="panel table-panel">
        <div className="panel-head"><h2>{filtered.length} {t.countriesCount}</h2></div>
        <table>
          <thead><tr><th>{t.country.toUpperCase()}</th><th>{t.region.toUpperCase()}</th><th>{t.latestInternet.toUpperCase()}</th><th>{t.year.toUpperCase()}</th></tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.code}>
                <td><Link href={localePath(`/countries/${r.code}`, locale)}>{r.label} <Icon name="arrow-up-right" /></Link></td>
                <td>{r.regionLabel}</td>
                <td>{formatValue(r.value, 'internet', locale)}</td>
                <td>{r.year ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="empty">{t.noResults}</p>}
      </div>
    </>
  );
}
