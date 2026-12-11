import CountryCatalog from '@/components/CountryCatalog';
import Lines from '@/components/Lines';
import { countries, latest } from '@/lib/data';
import { copy, countryName, formatNumber, regionName } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';

export default async function Countries() {
  const locale = await getLocale();
  const t = copy[locale];
  const rows = countries.map((c) => {
    const o = latest(c.code, 'internet');
    return { code: c.code, name: c.name, label: countryName(c, locale), region: c.region, regionLabel: regionName(c.region, locale), value: o?.value ?? null, year: o?.year ?? null };
  }).sort((a, b) => a.label.localeCompare(b.label, locale));
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{locale === 'en' ? 'ATLAS / COUNTRIES' : 'ATLAS / PAÍSES'}</small>
        <h1><Lines text={t.countriesTitle} /></h1>
        <p>{formatNumber(countries.length, locale, 0)} {t.entities}. {t.countriesIntro}</p>
      </div>
      <CountryCatalog rows={rows} locale={locale} />
    </div>
  );
}
