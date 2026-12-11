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
export const years = Array.from({ length: 11 }, (_, i) => 2025 - i);
const index = new Map(observations.map((o) => [`${o.country}:${o.indicator}:${o.year}`, o]));
export function getObservation(country: string, indicator: Indicator, year: number): Observation | undefined {
  return index.get(`${country}:${indicator}:${year}`);
}
export function latest(country: string, indicator: Indicator, maxYear = 2025): Observation | undefined {
  for (let year = maxYear; year >= 2015; year--) {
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
