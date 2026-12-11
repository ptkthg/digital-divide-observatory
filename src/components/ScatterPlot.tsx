'use client';
import { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { copy, formatNumber, type Locale } from '@/lib/i18n';

type Row = { country: string; displayName: string; value: number };

export default function ScatterPlot({ year, locale }: { year: number; locale: Locale }) {
  const t = copy[locale];
  const [internet, setInternet] = useState<Row[]>([]);
  const [broadband, setBroadband] = useState<Row[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all(['internet', 'broadband'].map(async (indicator) => {
      const r = await fetch(`/api/observations?indicator=${indicator}&year=${year}&per_page=250&lang=${locale}`);
      if (!r.ok) throw new Error('Data request failed');
      return (await r.json()).data as Row[];
    })).then(([a, b]) => {
      if (active) { setInternet(a); setBroadband(b); setError(false); }
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [year, locale]);

  const points = useMemo(() => {
    const b = new Map(broadband.map((r) => [r.country, r.value]));
    return internet.filter((r) => b.has(r.country)).map((r) => ({ name: r.displayName, value: [r.value, b.get(r.country)!] }));
  }, [internet, broadband]);

  const internetLabel = `${t.internet} (%)`;
  const broadbandLabel = `${t.broadband} / 100`;
  const option = {
    color: ['#0644c7'],
    tooltip: {
      formatter: (p: { data: { name: string; value: number[] } }) =>
        `${p.data.name}<br/>${t.internet}: ${formatNumber(p.data.value[0], locale)}%<br/>${t.broadband}: ${formatNumber(p.data.value[1], locale)} / 100`,
    },
    grid: { left: 60, right: 30, top: 20, bottom: 55 },
    xAxis: { type: 'value', name: internetLabel, nameLocation: 'middle', nameGap: 32 },
    yAxis: { type: 'value', name: broadbandLabel, nameLocation: 'middle', nameGap: 43 },
    series: [{ type: 'scatter', data: points, symbolSize: 8 }],
  };

  return (
    <section className="panel chart-panel">
      <div className="panel-head"><h2>{t.scatter}</h2><span>{year} · {t.scatterNote.toLowerCase()}</span></div>
      {error ? <p role="alert">{t.loadError}</p> : <>
        <ReactECharts style={{ height: 360 }} option={option} />
        <details className="chart-data">
          <summary>{t.chartTable} ({points.length})</summary>
          <table>
            <thead><tr><th>{t.country.toUpperCase()}</th><th>{internetLabel.toUpperCase()}</th><th>{broadbandLabel.toUpperCase()}</th></tr></thead>
            <tbody>{points.map((p) => <tr key={p.name}><td>{p.name}</td><td>{formatNumber(p.value[0], locale)}</td><td>{formatNumber(p.value[1], locale)}</td></tr>)}</tbody>
          </table>
        </details>
        <p className="fine-print">{t.scatterDisclaimer}</p>
      </>}
    </section>
  );
}
