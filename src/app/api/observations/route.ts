import { NextRequest, NextResponse } from 'next/server';
import { observations, countries, indicators, referenceYear, syncedAt, yearRange, type Indicator } from '@/lib/data';
import { countryName, INCOME_GROUPS } from '@/lib/i18n';
const byCode = new Map(countries.map((c) => [c.code, c]));
// The snapshot changes a few times a year, so successful responses can be cached for a day at the CDN.
const CACHE = 'public, s-maxage=86400, stale-while-revalidate=604800';
export function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const indicator = p.get('indicator') ?? 'internet';
  if (!(indicator in indicators)) return NextResponse.json({ error: 'Unknown indicator' }, { status: 400 });
  const year = p.get('year') ?? String(referenceYear);
  if (year !== 'all' && (!/^\d{4}$/.test(year) || Number(year) < yearRange.first || Number(year) > yearRange.last)) return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
  const country = p.get('country')?.toUpperCase();
  if (country && !byCode.has(country)) return NextResponse.json({ error: 'Unknown country' }, { status: 400 });
  const region = p.get('region') ?? '';
  const income = p.get('income') ?? '';
  if (income && !(INCOME_GROUPS as readonly string[]).includes(income)) return NextResponse.json({ error: 'Unknown income group' }, { status: 400 });
  const query = (p.get('q') ?? '').trim().toLowerCase();
  const page = Number(p.get('page') ?? 1);
  const perPage = Number(p.get('per_page') ?? 100);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(perPage) || perPage < 1 || perPage > 250) return NextResponse.json({ error: 'Invalid pagination' }, { status: 400 });
  const order = p.get('order') === 'asc' ? 'asc' : 'desc';
  const rows = observations.filter((o) => o.indicator === indicator && (year === 'all' || o.year === Number(year)) && (!country || o.country === country)).map((o) => ({ ...o, name: byCode.get(o.country)!.name, region: byCode.get(o.country)!.region, income: byCode.get(o.country)!.income })).filter((o) => (!region || o.region === region) && (!income || o.income === income) && (!query || o.name.toLowerCase().includes(query) || o.country.toLowerCase().includes(query) || countryName(byCode.get(o.country)!, 'pt-BR').toLowerCase().includes(query))).sort((a, b) => year === 'all' ? a.year - b.year : order === 'asc' ? a.value - b.value : b.value - a.value);
  if (p.get('format') === 'csv') {
    const unit = indicators[indicator as Indicator].unit;
    const esc = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const csv = ['country_code,country,region,indicator_code,year,value,unit,source,synced_at', ...rows.map((r) => [r.country, r.name, r.region, r.indicatorCode, r.year, r.value, unit, r.source, syncedAt].map(esc).join(','))].join('\r\n');
    return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="digital-divide-${indicator}-${year}.csv"`, 'Cache-Control': CACHE } });
  }
  const offset = (page - 1) * perPage;
  const locale = p.get('lang') === 'en' ? 'en' : 'pt-BR';
  const data = rows.slice(offset, offset + perPage).map((r) => ({ ...r, displayName: countryName(byCode.get(r.country)!, locale) }));
  return NextResponse.json({ indicator, metadata: indicators[indicator as Indicator], year, page, perPage, total: rows.length, syncedAt, data }, { headers: { 'Cache-Control': CACHE } });
}
