'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { copy, formatNumber, localePath, type Locale } from '@/lib/i18n';
import { COMPARE_PRESETS } from '@/lib/presets';
import Icon from '@/components/Icon';

const LineChart = dynamic(() => import('./LineChart'), { ssr: false, loading: () => <div aria-busy="true" style={{ minHeight: 320 }} /> });
type Country = { code: string; name: string };
type Obs = { country: string; indicator: string; year: number; value: number };
const MAX = 4;

export default function CompareClient({ countries, locale }: { countries: Country[]; locale: Locale }) {
  const t = copy[locale];
  const search = useSearchParams();
  const known = (code: string) => countries.some((x) => x.code === code);
  const initial = search.get('countries')?.split(',').filter(known).slice(0, MAX) ?? ['NOR', 'BRA', 'IND'];
  const [selected, setSelected] = useState(initial);
  const [indicator, setIndicator] = useState(search.get('indicator') ?? 'internet');
  const [observations, setObservations] = useState<Obs[]>([]);
  const [loading, setLoading] = useState(false);
  const nameOf = (code: string) => countries.find((c) => c.code === code)?.name ?? code;

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all(selected.map(async (code) => {
      const r = await fetch(`/api/observations?indicator=${indicator}&year=all&country=${code}&per_page=100`);
      if (!r.ok) throw new Error('Data request failed');
      return (await r.json()).data as Obs[];
    }))
      .then((chunks) => { if (active) setObservations(chunks.flat()); })
      .catch(() => { if (active) setObservations([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [selected, indicator]);

  // Keep the shareable URL in sync with the selection.
  useEffect(() => {
    const url = new URLSearchParams({ countries: selected.join(',') });
    if (indicator !== 'internet') url.set('indicator', indicator);
    window.history.replaceState(null, '', `${localePath('/compare', locale)}?${url}`);
  }, [selected, indicator, locale]);

  const series = useMemo(() => selected.map((code) => ({
    name: nameOf(code),
    values: observations.filter((o) => o.country === code && o.indicator === indicator)
      .sort((a, b) => a.year - b.year).map((o) => [o.year, o.value] as [number, number]),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [selected, indicator, countries, observations]);

  const unit = indicator === 'internet' ? t.internetUnit : t.subscriptionsUnit;
  const allYears = series.flatMap((s) => s.values.map(([year]) => year));
  const period = allYears.length ? `${Math.min(...allYears)}–${Math.max(...allYears)}` : '';
  return (
    <>
      <div className="controls">
        <label>{t.addCountry.toUpperCase()} <select value="" disabled={selected.length >= MAX}
          onChange={(e) => { if (e.target.value && selected.length < MAX) setSelected([...selected, e.target.value]); }}>
          <option value="">{t.selectCountry}</option>
          {countries.filter((c) => !selected.includes(c.code)).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select></label>
        <label>{t.indicator.toUpperCase()} <select value={indicator} onChange={(e) => setIndicator(e.target.value)}>
          <option value="internet">{t.internet} ({t.internetUnit})</option>
          <option value="broadband">{t.broadband} ({t.broadbandUnit})</option>
          <option value="mobile">{t.mobile} ({t.broadbandUnit})</option>
        </select></label>
      </div>
      <div className="presets" role="group" aria-label={locale === 'en' ? 'Ready-made comparisons' : 'Comparações prontas'}>
        <span>{locale === 'en' ? 'READY-MADE' : 'COMPARAÇÕES PRONTAS'}</span>
        {COMPARE_PRESETS.map((preset) => {
          const codes = preset.codes.filter(known);
          const active = codes.length === selected.length && codes.every((c) => selected.includes(c));
          return (
            <button key={preset.id} type="button" title={preset.hint[locale]} aria-pressed={active} onClick={() => setSelected(codes)}>
              {preset.label[locale]}
            </button>
          );
        })}
      </div>
      <div className="chips">
        {selected.map((code) => (
          <button key={code} aria-label={`${t.removeCountry}: ${nameOf(code)}`} onClick={() => setSelected(selected.filter((c) => c !== code))}>{nameOf(code)} <Icon name="close" /></button>
        ))}
      </div>
      {loading && <p role="status">{t.loadingObservations}</p>}
      <div className="panel chart-panel">
        <div className="panel-head"><h2>{t.historical}</h2><span>{period}</span></div>
        <LineChart series={series} unit={unit} locale={locale} />
      </div>
      <div className="panel">
        <div className="panel-head"><h2>{t.latestValues}</h2></div>
        <table>
          <thead><tr><th>{t.country.toUpperCase()}</th><th>{t.value.toUpperCase()}</th><th>{t.year.toUpperCase()}</th></tr></thead>
          <tbody>
            {series.map((s) => {
              const last = s.values.at(-1);
              return <tr key={s.name}><td>{s.name}</td><td>{last ? formatNumber(last[1], locale) : t.noData}</td><td>{last?.[0] ?? '—'}</td></tr>;
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
