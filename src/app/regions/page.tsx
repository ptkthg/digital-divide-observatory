import Link from 'next/link';
import Lines from '@/components/Lines';
import { countries, getObservation, referenceYear, regions } from '@/lib/data';
import { copy, localePath, regionName, regionSlug } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

export default async function Regions() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const list = regions();
  return (
    <div className="inner-page">
      <div className="page-intro">
        <small>{en ? 'ATLAS / REGIONS' : 'ATLAS / REGIÕES'}</small>
        <h1><Lines text={t.regionsTitle} /></h1>
        <p>{t.regionsIntro}</p>
      </div>
      <div className="region-grid">
        {list.map((r, index) => {
          const members = countries.filter((c) => c.region === r);
          const covered = members.filter((c) => getObservation(c.code, 'internet', referenceYear)).length;
          return (
            <Link className="region-card" href={localePath(`/regions/${regionSlug(r)}`, locale)} key={r}>
              <small>{en ? 'REGION' : 'REGIÃO'} / {String(index + 1).padStart(2, '0')}</small>
              <h2>{regionName(r, locale)}</h2>
              <span>{members.length} {en ? 'entities' : 'entidades'} · {covered} {en ? `with ${referenceYear} internet use data` : `com dados de uso da internet em ${referenceYear}`}</span>
              <b>{t.exploreRegion} <Icon name="arrow-up-right" /></b>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
