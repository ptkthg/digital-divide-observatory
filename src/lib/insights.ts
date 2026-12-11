import { countries, country as findCountry, getObservation, observations, referenceYear, selectableYears, yearRange, type Country } from './data';
import { INCOME_GROUPS } from './i18n';

/** All figures below are computed from the snapshot, so the notes stay correct after each daily sync. */
export const baseYear = yearRange.first;
export const compareYear = referenceYear;

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const internet = (code: string, year: number) => getObservation(code, 'internet', year)?.value;

export type IncomeRow = {
  group: (typeof INCOME_GROUPS)[number];
  entities: number;
  withValue: number;
  medianBase: number | null;
  medianNow: number | null;
};

/** Median internet use per income group, using only countries with a value in both years so the two medians are comparable. */
export function incomeSummary(): IncomeRow[] {
  return INCOME_GROUPS.map((group) => {
    const members = countries.filter((c) => c.income === group);
    const paired = members.filter((c) => internet(c.code, baseYear) != null && internet(c.code, compareYear) != null);
    return {
      group,
      entities: members.length,
      withValue: members.filter((c) => internet(c.code, compareYear) != null).length,
      medianBase: median(paired.map((c) => internet(c.code, baseYear)!)),
      medianNow: median(paired.map((c) => internet(c.code, compareYear)!)),
    };
  });
}

/** Median per group for every year worth plotting (countries reporting that year only). */
export function incomeSeries() {
  const years = [...selectableYears].sort((a, b) => a - b);
  return INCOME_GROUPS.map((group) => ({
    group,
    values: years.flatMap((year) => {
      const m = median(countries.filter((c) => c.income === group).flatMap((c) => internet(c.code, year) ?? []));
      return m == null ? [] : [[year, Math.round(m * 10) / 10] as [number, number]];
    }),
  }));
}

export type Change = { country: Country; from: number; to: number; delta: number };

/** Percentage-point change between the first and the reference year, for countries with both values. */
export function changes(): Change[] {
  return countries
    .flatMap((country) => {
      const from = internet(country.code, baseYear);
      const to = internet(country.code, compareYear);
      return from == null || to == null ? [] : [{ country, from, to, delta: to - from }];
    })
    .sort((a, b) => b.delta - a.delta);
}

export type Gap = { country: Country; lastYear: number | null; lastValue: number | null };

/** Entities with no internet-use value in the reference year, with the last year they did report (if ever). */
export function reportingGaps() {
  const missing: Gap[] = countries
    .filter((c) => internet(c.code, compareYear) == null)
    .map((country) => {
      const seen = observations
        .filter((o) => o.country === country.code && o.indicator === 'internet')
        .sort((a, b) => b.year - a.year)[0];
      return { country, lastYear: seen?.year ?? null, lastValue: seen?.value ?? null };
    });
  const stoppedReporting = missing.filter((g) => g.lastYear != null).sort((a, b) => (a.lastYear! - b.lastYear!) || a.country.name.localeCompare(b.country.name));
  const neverReported = missing.filter((g) => g.lastYear == null).sort((a, b) => a.country.name.localeCompare(b.country.name));
  const byIncome = INCOME_GROUPS.map((group) => ({
    group,
    entities: countries.filter((c) => c.income === group).length,
    missing: missing.filter((g) => g.country.income === group).length,
  }));
  return { stoppedReporting, neverReported, byIncome, total: missing.length };
}

/** How many entities have an internet-use value, per year. */
export function coverageByYear() {
  return [...selectableYears].sort((a, b) => a - b).map((year) => ({
    year,
    count: countries.filter((c) => internet(c.code, year) != null).length,
  }));
}

/** Where one country stands in the reference year: rank, and medians of its region and income group. */
export function countryContext(code: string) {
  const c = findCountry(code)!;
  const ranking = countries
    .flatMap((x) => { const v = internet(x.code, compareYear); return v == null ? [] : [{ country: x, value: v }]; })
    .sort((a, b) => b.value - a.value);
  const index = ranking.findIndex((r) => r.country.code === c.code);
  const value = index >= 0 ? ranking[index].value : null;
  const peers = (pick: (x: Country) => boolean) => ranking.filter((r) => pick(r.country));
  const region = peers((x) => x.region === c.region);
  const income = peers((x) => x.income === c.income);
  // Up to three entries next to it in the ranking, for a "compare with similar" link.
  const nearby = index < 0 ? [] : [index - 1, index + 1, index - 2, index + 2].flatMap((i) => ranking[i] ? [ranking[i].country.code] : []).slice(0, 3);
  return {
    year: compareYear,
    value,
    rank: value == null ? null : ranking.filter((r) => r.value > value).length + 1,
    total: ranking.length,
    regionMedian: median(region.map((r) => r.value)), regionCount: region.length,
    incomeMedian: median(income.map((r) => r.value)), incomeCount: income.length,
    nearby,
  };
}
