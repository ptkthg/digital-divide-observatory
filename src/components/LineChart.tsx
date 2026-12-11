'use client';
import ReactECharts from 'echarts-for-react';
import { copy, formatNumber, type Locale } from '@/lib/i18n';

type Series = { name: string; values: [number, number][] };

export default function LineChart({ series, unit, locale }: { series: Series[]; unit: string; locale: Locale }) {
  const t = copy[locale];
  const years = series.flatMap((s) => s.values.map(([year]) => year));
  const option = {
    color: ['#0644c7', '#22a7c7', '#df742e', '#111111'],
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0 },
    grid: { left: 55, right: 20, top: 20, bottom: 55 },
    xAxis: { type: 'value', min: years.length ? Math.min(...years) : undefined, max: years.length ? Math.max(...years) : undefined, interval: 1, axisLabel: { formatter: '{value}' } },
    yAxis: { type: 'value', name: unit, nameTextStyle: { align: 'left' } },
    series: series.map((s) => ({ name: s.name, type: 'line', showSymbol: true, connectNulls: false, data: s.values })),
  };
  return (
    <div>
      <ReactECharts style={{ height: 320 }} option={option} />
      <div className="chart-data">
        <details>
          <summary>{t.chartTable}</summary>
          <table>
            <thead><tr><th>{t.country}</th><th>{t.year}</th><th>{t.value} ({unit})</th></tr></thead>
            <tbody>
              {series.flatMap((s) => s.values.map(([year, value]) => (
                <tr key={`${s.name}-${year}`}><td>{s.name}</td><td>{year}</td><td>{formatNumber(value, locale)}</td></tr>
              )))}
            </tbody>
          </table>
        </details>
      </div>
    </div>
  );
}
