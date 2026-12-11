import snapshot from '@/data/world-bank.json';

export type Indicator = 'internet' | 'broadband' | 'mobile' | 'population';
export type Country = (typeof snapshot.countries)[number];
export type Observation = (typeof snapshot.observations)[number];
export const indicators: Record<Indicator, { name: string; short: string; unit: string; code: string; precision: number }> = {
  internet: { name: 'Individuals using the Internet', short: 'Internet use', unit: '% of population', code: 'IT.NET.USER.ZS', precision: 1 },
  broadband: { name: 'Fixed broadband subscriptions', short: 'Fixed broadband', unit: 'per 100 people', code: 'IT.NET.BBND.P2', precision: 1 },
  mobile: { name: 'Mobile cellular subscriptions', short: 'Mobile subscriptions', unit: 'per 100 people', code: 'IT.CEL.SETS.P2', precision: 1 },
  population: { name: 'Population', short: 'Population', unit: 'people', code: 'SP.POP.TOTL', precision: 0 },
};
export const countries = snapshot.countries;
export const observations = snapshot.observations;
export const syncedAt = snapshot.syncedAt;
const index = new Map(observations.map((o) => [`${o.country}:${o.indicator}:${o.year}`, o]));
export function getObservation(country: string, indicator: Indicator, year: number): Observation | undefined {
  return index.get(`${country}:${indicator}:${year}`);
}

// Years are derived from the snapshot so the daily sync can add new years without code changes.
const internetCoverage = new Map<number, number>();
for (const o of observations) {
  if (o.indicator === 'internet') internetCoverage.set(o.year, (internetCoverage.get(o.year) ?? 0) + 1);
}
const peakCoverage = Math.max(...internetCoverage.values());
export const yearRange = { first: Math.min(...observations.map((o) => o.year)), last: Math.max(...observations.map((o) => o.year)) };
/** Latest year with at least 80% of the best year's internet-use coverage (a year with a handful of countries is not comparable). */
export const referenceYear = Math.max(...[...internetCoverage].filter(([, n]) => n >= peakCoverage * 0.8).map(([year]) => year));
/** Years worth offering in pickers: at least half of the best coverage, newest first. */
export const selectableYears = [...internetCoverage].filter(([, n]) => n >= peakCoverage * 0.5).map(([year]) => year).sort((a, b) => b - a);

export function latest(country: string, indicator: Indicator, maxYear = yearRange.last): Observation | undefined {
  for (let year = maxYear; year >= yearRange.first; year--) {
    const observation = getObservation(country, indicator, year);
    if (observation) return observation;
  }
}
export function series(country: string, indicator: Indicator) {
  return observations.filter((o) => o.country === country && o.indicator === indicator).sort((a, b) => a.year - b.year);
}
export function country(code: string) { return countries.find((c) => c.code === code.toUpperCase()); }
export function regions() { return [...new Set(countries.map((c) => c.region))].sort(); }
export function fmt(value: number | null | undefined, indicator: Indicator = 'internet') {
  if (value == null) return 'No data';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: indicators[indicator].precision }).format(value) + (indicator === 'internet' ? '%' : '');
}
export function internetForYear(year: number) {
  return countries.map((c) => ({ ...c, observation: getObservation(c.code, 'internet', year) })).filter((c) => c.observation);
}
