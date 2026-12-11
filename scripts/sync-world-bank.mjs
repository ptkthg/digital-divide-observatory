import { mkdir, writeFile, readFile, rename } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/data/world-bank.json', import.meta.url));
const codes = {
  internet: 'IT.NET.USER.ZS',
  broadband: 'IT.NET.BBND.P2',
  mobile: 'IT.CEL.SETS.P2',
  population: 'SP.POP.TOTL',
};
const base = 'https://api.worldbank.org/v2';
const FIRST_YEAR = 2015;
const LAST_YEAR = new Date().getUTCFullYear();
const years = `${FIRST_YEAR}:${LAST_YEAR}`;

/** GET with a few retries: the World Bank API occasionally times out or returns 5xx. */
async function fetchJson(url, attempts = 4) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.json();
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    }
  }
}

async function pages(path) {
  const all = [];
  for (let page = 1; ; page += 1) {
    const url = `${base}${path}${path.includes('?') ? '&' : '?'}format=json&per_page=20000&page=${page}`;
    const body = await fetchJson(url);
    if (!Array.isArray(body) || !Array.isArray(body[1])) throw new Error(`Invalid API response: ${url}`);
    all.push(...body[1]);
    if (page >= Number(body[0].pages)) return all;
  }
}

function finiteOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

const rawCountries = await pages('/country');
const countries = rawCountries
  .filter((c) => c.region?.id && c.region.id !== 'NA')
  .map((c) => ({ code: c.id, iso2: c.iso2Code, name: c.name.trim(), region: c.region.value.trim(), regionCode: c.region.id, income: c.incomeLevel?.value?.trim() ?? null }))
  .sort((a, b) => a.name.localeCompare(b.name));
const valid = new Set(countries.map((c) => c.code));
if (valid.size < 180) throw new Error(`Too few countries: ${valid.size}`);

const observations = [];
for (const [key, code] of Object.entries(codes)) {
  const rows = await pages(`/country/all/indicator/${code}?date=${years}`);
  for (const row of rows) {
    const country = row.countryiso3code;
    if (!valid.has(country)) continue;
    const value = finiteOrNull(row.value);
    if (value === null) continue;
    observations.push({ country, indicator: key, year: Number(row.date), value, source: 'World Development Indicators', indicatorCode: code, observed: row.obs_status || null });
  }
}
if (observations.length < 3000) throw new Error(`Too few observations: ${observations.length}`);
const keys = new Set(observations.map((o) => `${o.country}:${o.indicator}:${o.year}`));
if (keys.size !== observations.length) throw new Error('Duplicate logical observations');
const previousText = await readFile(root, 'utf8').catch(() => null);
const previous = previousText ? JSON.parse(previousText) : null;

// Guard against a partial or corrupted download replacing a good snapshot.
const MAX_DROP = 0.02;
if (previous) {
  for (const [label, now, before] of [['countries', countries.length, previous.countries.length], ['observations', observations.length, previous.observations.length]]) {
    if (now < before * (1 - MAX_DROP)) throw new Error(`Refusing to publish: ${label} dropped from ${before} to ${now} (> ${MAX_DROP * 100}%)`);
  }
}

/** Appends what changed to src/data/sync-log.json, shown on the public Updates page. */
async function appendLog(previous, snapshot) {
  const logPath = join(dirname(root), 'sync-log.json');
  const log = JSON.parse(await readFile(logPath, 'utf8').catch(() => '[]'));
  const before = new Map((previous?.observations ?? []).map((o) => [`${o.country}:${o.indicator}:${o.year}`, o.value]));
  const after = new Map(snapshot.observations.map((o) => [`${o.country}:${o.indicator}:${o.year}`, o.value]));
  let added = 0, changed = 0, removed = 0;
  for (const [key, value] of after) { if (!before.has(key)) added++; else if (before.get(key) !== value) changed++; }
  for (const key of before.keys()) if (!after.has(key)) removed++;
  log.push({ syncedAt: snapshot.syncedAt, countries: snapshot.countries.length, observations: snapshot.observations.length, added, changed, removed });
  await writeFile(logPath, JSON.stringify(log, null, 2) + '\n');
}

// Only write when the data itself changed, so the snapshot date reflects real updates
// and a daily check does not create a daily commit.
const sameData = previous && JSON.stringify({ countries: previous.countries, observations: previous.observations }) === JSON.stringify({ countries, observations });
if (sameData) {
  console.log(JSON.stringify({ changed: false, countries: countries.length, observations: observations.length, syncedAt: previous.syncedAt }));
} else {
  const snapshot = { source: 'World Bank API v2 / World Development Indicators', syncedAt: new Date().toISOString(), years: [FIRST_YEAR, LAST_YEAR], indicators: codes, countries, observations };
  await mkdir(dirname(root), { recursive: true });
  const staged = `${root}.tmp`;
  await writeFile(staged, JSON.stringify(snapshot));
  await rename(staged, root);
  await appendLog(previous, snapshot);
  console.log(JSON.stringify({ changed: true, countries: countries.length, observations: observations.length, previousObservations: previous?.observations.length ?? 0, syncedAt: snapshot.syncedAt }));
}
