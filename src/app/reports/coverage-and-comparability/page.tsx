import Link from 'next/link';
import Lines from '@/components/Lines';
import { countries, getObservation, referenceYear, regions, syncedAt } from '@/lib/data';
import { copy, formatDate, formatMonthYear, localePath, regionName } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

const YEAR = referenceYear;

export default async function CoverageReport() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const rows = regions().map((region) => {
    const members = countries.filter((c) => c.region === region);
    return { region, total: members.length, covered: members.filter((c) => getObservation(c.code, 'internet', YEAR)).length };
  });
  const covered = rows.reduce((sum, r) => sum + r.covered, 0);
  const methodology = <Link href={localePath('/methodology', locale)}>{en ? 'Methodology' : 'Metodologia'} <Icon name="arrow-right" /></Link>;

  return (
    <article className="inner-page prose-page">
      <div className="breadcrumbs"><Link href={localePath('/reports', locale)}>{en ? 'Reports' : 'Relatórios'}</Link> / {t.coverageTitle}</div>
      <div className="page-intro">
        <small>{t.dataNote} / {formatMonthYear(syncedAt, locale)}</small>
        <h1><Lines text={en ? 'COVERAGE &\nCOMPARABILITY' : 'COBERTURA E\nCOMPARABILIDADE'} /></h1>
        <p>{t.coverageSummary}</p>
      </div>
      <div className="article-body">
        <p className="lead">{en
          ? `A country ranking is only as complete as the observations behind it. For ${YEAR}, ${covered} of ${countries.length} countries and territories in the catalog have an internet use value.`
          : `Um ranking de países é tão completo quanto as observações que o sustentam. Em ${YEAR}, ${covered} de ${countries.length} países e territórios do catálogo têm valor de uso da internet.`}</p>
        <h2>{t.regionCoverage.charAt(0) + t.regionCoverage.slice(1).toLowerCase()}</h2>
        <table>
          <thead><tr><th>{en ? 'WORLD BANK REGION' : 'REGIÃO DO BANCO MUNDIAL'}</th><th>{en ? `WITH ${YEAR} VALUE` : `COM VALOR EM ${YEAR}`}</th><th>{en ? 'ENTITIES' : 'ENTIDADES'}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.region}><td>{regionName(r.region, locale)}</td><td>{r.covered}</td><td>{r.total}</td></tr>)}</tbody>
        </table>
        <h2>{en ? 'What this means' : 'O que isso significa'}</h2>
        <p>{en
          ? 'These counts describe availability, not connectivity. An entity without a published value should remain out of a same-year ranking. Differences in survey timing, definitions and revisions also matter when interpreting series over time.'
          : 'Estas contagens descrevem disponibilidade de dados, não conectividade. Uma entidade sem valor publicado deve ficar fora de um ranking do mesmo ano. Diferenças de calendário das pesquisas, de definições e de revisões também importam ao interpretar séries ao longo do tempo.'}</p>
        <p className="fine-print">{en ? 'World Bank WDI' : 'Banco Mundial (WDI)'}, IT.NET.USER.ZS. {t.synchronized} {formatDate(syncedAt, locale)}. {methodology}</p>
      </div>
    </article>
  );
}
