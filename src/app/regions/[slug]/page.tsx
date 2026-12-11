import { notFound } from 'next/navigation';
import Link from 'next/link';
import { countries, getObservation, referenceYear, regions } from '@/lib/data';
import { copy, countryName, formatValue, localePath, regionName, regionSlug } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

export function generateStaticParams() { return regions().map((r) => ({ slug: regionSlug(r) })); }

export default async function RegionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const region = regions().find((r) => regionSlug(r) === slug);
  if (!region) notFound();
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const members = countries.filter((c) => c.region === region);
  const rows = members
    .map((c) => ({ ...c, obs: getObservation(c.code, 'internet', referenceYear) }))
    .sort((a, b) => (b.obs?.value ?? -1) - (a.obs?.value ?? -1));
  const covered = rows.filter((r) => r.obs).length;
  const label = regionName(region, locale);
  return (
    <div className="inner-page">
      <div className="breadcrumbs"><Link href={localePath('/regions', locale)}>{en ? 'Regions' : 'Regiões'}</Link> / {label}</div>
      <div className="page-intro">
        <small>{t.regionProfile} / {referenceYear}</small>
        <h1>{label.toUpperCase()}</h1>
        <p>{members.length} {t.regionIntro}{' '}
          {en ? `${covered} have a ${referenceYear} internet use observation.` : `${covered} têm observação de uso da internet em ${referenceYear}.`}</p>
      </div>
      <div className="panel table-panel">
        <div className="panel-head"><h2>{t.internetByCountry}</h2><Link href={localePath('/methodology', locale)}>{en ? 'Methodology' : 'Metodologia'} <Icon name="arrow-right" /></Link></div>
        <table>
          <thead><tr><th>{t.country.toUpperCase()}</th><th>{t.internet.toUpperCase()}</th><th>{t.observation.toUpperCase()}</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.code}>
              <td><Link href={localePath(`/countries/${r.code}`, locale)}>{countryName(r, locale)} <Icon name="arrow-up-right" /></Link></td>
              <td>{formatValue(r.obs?.value, 'internet', locale)}</td><td>{r.obs?.year ?? '—'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
