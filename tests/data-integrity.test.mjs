import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const snapshot = JSON.parse(await readFile('src/data/world-bank.json', 'utf8'));
const geo = JSON.parse(await readFile('public/data/countries.geojson', 'utf8'));
const entities = new Set(snapshot.countries.map((c) => c.code));

test('snapshot has unique country codes and excludes aggregate region NA', () => {
  assert.equal(entities.size, snapshot.countries.length);
  assert.ok(snapshot.countries.every((c) => c.regionCode !== 'NA'));
  assert.ok(entities.size > 180);
});
test('observations have unique logical keys and valid references', () => {
  const keys = new Set();
  for (const o of snapshot.observations) {
    assert.ok(entities.has(o.country), `Unknown country ${o.country}`);
    assert.ok(Object.values(snapshot.indicators).includes(o.indicatorCode));
    assert.ok(Number.isFinite(o.value));
    assert.ok(o.year >= snapshot.years[0] && o.year <= new Date().getUTCFullYear());
    keys.add(`${o.country}:${o.indicator}:${o.year}`);
  }
  assert.equal(keys.size, snapshot.observations.length);
});
test('internet use values are plausible percentages', () => {
  const rows = snapshot.observations.filter((o) => o.indicator === 'internet');
  assert.ok(rows.length > 1000);
  assert.ok(rows.every((o) => o.value >= 0 && o.value <= 100));
});
test('map joins a substantial number of WDI entities', () => {
  const mapped = geo.features.filter((f) => entities.has(f.properties.code));
  assert.ok(mapped.length > 150);
});
