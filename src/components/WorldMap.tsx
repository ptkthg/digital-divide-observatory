'use client';
import { useEffect, useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts/core';
import Link from 'next/link';
import { copy, formatNumber, localePath, type Locale } from '@/lib/i18n';
import Icon from '@/components/Icon';

/** `name` is the English name used to match the map geometry; `label` is shown to the reader. */
type Item = { code: string; name: string; label: string; value: number };
type Indicator = 'internet' | 'broadband' | 'mobile';
type Props = { items: Item[]; label: string; locale: Locale; years: number[]; defaultYear: number; height?: number };

export default function WorldMap({ items, label, locale, years, defaultYear, height = 320 }: Props) {
  const t = copy[locale];
  const labels: Record<Indicator, string> = { internet: t.internet, broadband: t.broadband, mobile: t.mobile };
  const units: Record<Indicator, string> = { internet: t.internetUnit, broadband: t.broadbandUnit, mobile: t.broadbandUnit };
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const [indicator, setIndicator] = useState<Indicator>('internet');
  const [year, setYear] = useState(defaultYear);
  const [current, setCurrent] = useState(items);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const ascending = useMemo(() => [...years].sort((a, b) => a - b), [years]);
  const en = locale === 'en';

  // Timeline playback: one year every 1.4 s, stopping on the last year.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setYear((y) => ascending[Math.min(ascending.indexOf(y) + 1, ascending.length - 1)] ?? y);
    }, 1400);
    return () => clearInterval(id);
  }, [playing, ascending]);
  useEffect(() => { if (playing && year === ascending[ascending.length - 1]) setPlaying(false); }, [playing, year, ascending]);
  useEffect(() => { setSelected(null); }, [year, indicator]);
  const togglePlay = () => {
    if (playing) { setPlaying(false); return; }
    if (year === ascending[ascending.length - 1]) setYear(ascending[0]);
    setPlaying(true);
  };

  useEffect(() => {
    fetch('/data/countries.geojson')
      .then((r) => { if (!r.ok) throw new Error('Map data failed'); return r.json(); })
      .then((geo) => { echarts.registerMap('world', geo); setReady(true); })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (indicator === 'internet' && year === defaultYear) { setCurrent(items); return; }
    let active = true;
    fetch(`/api/observations?indicator=${indicator}&year=${year}&per_page=250&lang=${locale}`)
      .then((r) => { if (!r.ok) throw new Error('Observations failed'); return r.json(); })
      .then((body: { data: { country: string; name: string; displayName: string; value: number }[] }) => {
        if (active) { setCurrent(body.data.map((r) => ({ code: r.country, name: r.name, label: r.displayName, value: r.value }))); setError(false); }
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [indicator, year, items, locale, defaultYear]);

  const byCode = useMemo(() => new Map(current.map((i) => [i.code, i])), [current]);
  const upper = indicator === 'internet' ? 100 : indicator === 'broadband' ? 50 : 200;
  const option = useMemo(() => {
    const unit = indicator === 'internet' ? t.internetUnit : t.broadbandUnit;
    return {
      backgroundColor: '#fff',
      animation: false,
      tooltip: {
        trigger: 'item',
        formatter: (p: { name: string; value: number; data?: { label?: string } }) =>
          `${p.data?.label ?? p.name}<br/><strong>${Number.isFinite(p.value) ? `${formatNumber(p.value, locale)} ${unit}` : t.noData}</strong>`,
      },
      visualMap: { show: false, min: 0, max: upper, inRange: { color: ['#e87933', '#e9d8b9', '#91d2dc', '#319fbe', '#0743bc'] } },
      series: [{
        type: 'map', map: 'world', roam: true, scaleLimit: { min: 1, max: 8 }, nameProperty: 'name',
        itemStyle: { areaColor: '#e6e8e8', borderColor: '#ffffff', borderWidth: 0.55 },
        emphasis: { itemStyle: { areaColor: '#ffca55' }, label: { show: false } },
        data: current.map((i) => ({ name: i.name, value: i.value, code: i.code, label: i.label })),
      }],
    };
  }, [current, indicator, upper, locale, t]);

  const title = indicator === 'internet' && year === defaultYear ? label : `${labels[indicator]} · ${year}`;
  return (
    <div className="map-wrap">
      <div className="map-title">
        <div><h2>{title.toUpperCase()}</h2><small>{t.mapNote}</small></div>
        <Link href={localePath('/data', locale)}>{t.mapData} <Icon name="arrow-up-right" /></Link>
      </div>
      <div className="map-controls" aria-label={t.mapFilters}>
        <label>{t.indicator} <select value={indicator} onChange={(e) => setIndicator(e.target.value as Indicator)}>
          <option value="internet">{t.internet}</option><option value="broadband">{t.broadband}</option><option value="mobile">{t.mobile}</option>
        </select></label>
        <label>{t.year} <select value={year} onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)); }}>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select></label>
      </div>
      <div className="map-timeline">
        <button type="button" className="text-button" onClick={togglePlay} aria-pressed={playing}>
          {playing ? <><Icon name="pause" /> {en ? 'Pause' : 'Pausar'}</> : <><Icon name="play" /> {en ? 'Play' : 'Reproduzir'}</>}
        </button>
        <input
          type="range" min={0} max={ascending.length - 1} step={1} value={Math.max(0, ascending.indexOf(year))}
          onChange={(e) => { setPlaying(false); setYear(ascending[Number(e.target.value)]); }}
          aria-label={t.year} aria-valuetext={String(year)}
        />
        <output aria-live="off">{year}</output>
      </div>
      {error && <p className="map-error" role="alert">{t.mapError}</p>}
      {ready
        ? <ReactECharts option={option} style={{ height, width: '100%' }} onEvents={{ click: (p: { data?: { code?: string } }) => setSelected(p.data?.code ? byCode.get(p.data.code) ?? null : null) }} />
        : <div className="map-loading">{t.mapLoading}</div>}
      {selected && (
        <div className="map-selection">
          <strong>{selected.label}</strong> · {formatNumber(selected.value, locale)} {units[indicator]}{' '}
          <Link href={localePath(`/countries/${selected.code}`, locale)}>{t.viewProfile} <Icon name="arrow-right" /></Link>
          <button onClick={() => setSelected(null)} aria-label={t.closeSelection}><Icon name="close" /></button>
        </div>
      )}
      <div className="legend">
        {['#e87933', '#e9d8b9', '#91d2dc', '#319fbe', '#0743bc'].map((color, i) => (
          <span key={color}><i style={{ background: color }} /> {formatNumber((upper * i) / 4, locale, 0)}{indicator === 'internet' ? '%' : ''}</span>
        ))}
        <span><i style={{ background: '#e6e8e8' }} /> {t.noData}</span>
      </div>
      <p className="map-access">{t.mapTable} <Link href={localePath('/data', locale)}>{t.exploreData} <Icon name="arrow-right" /></Link></p>
    </div>
  );
}
