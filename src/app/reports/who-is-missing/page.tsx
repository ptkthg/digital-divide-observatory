import Link from 'next/link';
import ReportShell from '@/components/ReportShell';
import { copy, countryName, formatNumber, incomeName, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { compareYear, coverageByYear, reportingGaps } from '@/lib/insights';
import Icon from '@/components/Icon';

export default async function WhoIsMissing() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const n = (value: number, digits = 1) => formatNumber(value, locale, digits);
  const gaps = reportingGaps();
  const coverage = coverageByYear();
  const share = (missing: number, entities: number) => (entities ? missing / entities : 0);
  const worst = [...gaps.byIncome].sort((a, b) => share(b.missing, b.entities) - share(a.missing, a.entities))[0];
  const profile = (code: string) => localePath(`/countries/${code}`, locale);

  return (
    <ReportShell
      locale={locale}
      shortTitle={en ? 'Who is missing' : 'Quem ficou sem dado'}
      title={en ? 'WHO IS\nMISSING' : 'QUEM FICOU\nSEM DADO'}
      summary={en ? `Which entities have no internet use value for ${compareYear}, and which ones stopped reporting.` : `Quais entidades não têm valor de uso da internet em ${compareYear} e quais pararam de reportar.`}
    >
      <p className="lead">{en
        ? `${gaps.total} entities in the catalog have no internet use value for ${compareYear}: ${gaps.stoppedReporting.length} reported in an earlier year and then stopped, and ${gaps.neverReported.length} have no value in any year.`
        : `${gaps.total} entidades do catálogo não têm valor de uso da internet em ${compareYear}: ${gaps.stoppedReporting.length} reportaram em algum ano anterior e depois pararam, e ${gaps.neverReported.length} não têm valor em nenhum ano.`}</p>
      <p>{en
        ? 'A missing value says nothing about how connected a place is. It only means that no figure is published in this source. Leaving these places out of a ranking is the honest choice; filling them in with a guess is not.'
        : 'Um valor ausente não diz nada sobre quão conectado um lugar é. Significa apenas que esta fonte não publica um número. Deixar esses lugares fora de um ranking é a escolha honesta; preenchê-los com um palpite não é.'}</p>

      <h2>{en ? 'By income group' : 'Por grupo de renda'}</h2>
      <table>
        <thead><tr>
          <th>{en ? 'INCOME GROUP' : 'GRUPO DE RENDA'}</th>
          <th>{en ? 'ENTITIES' : 'ENTIDADES'}</th>
          <th>{en ? `WITHOUT ${compareYear} VALUE` : `SEM VALOR EM ${compareYear}`}</th>
          <th>{en ? 'SHARE' : 'PARTE'}</th>
        </tr></thead>
        <tbody>{gaps.byIncome.map((r) => (
          <tr key={r.group}>
            <td>{incomeName(r.group, locale)}</td>
            <td>{r.entities}</td>
            <td>{r.missing}</td>
            <td>{n(share(r.missing, r.entities) * 100, 0)}%</td>
          </tr>
        ))}</tbody>
      </table>
      <p>{en
        ? `The largest share without a value is in the ${incomeName(worst.group, locale).toLowerCase()} group (${n(share(worst.missing, worst.entities) * 100, 0)}%).`
        : `A maior parte sem valor está no grupo de ${incomeName(worst.group, locale).toLowerCase()} (${n(share(worst.missing, worst.entities) * 100, 0)}%).`}</p>

      <h2>{en ? 'Reported before, not in the reference year' : 'Já reportaram, mas não em ' + compareYear}</h2>
      <table>
        <thead><tr>
          <th>{t.country.toUpperCase()}</th>
          <th>{en ? 'INCOME GROUP' : 'GRUPO DE RENDA'}</th>
          <th>{en ? 'LAST YEAR WITH A VALUE' : 'ÚLTIMO ANO COM VALOR'}</th>
          <th>{en ? 'LAST VALUE' : 'ÚLTIMO VALOR'}</th>
        </tr></thead>
        <tbody>{gaps.stoppedReporting.map((g) => (
          <tr key={g.country.code}>
            <td><Link href={profile(g.country.code)}>{countryName(g.country, locale)}</Link></td>
            <td>{incomeName(g.country.income, locale)}</td>
            <td>{g.lastYear}</td>
            <td>{n(g.lastValue!)}%</td>
          </tr>
        ))}</tbody>
      </table>

      {gaps.neverReported.length > 0 && (
        <>
          <h2>{en ? 'No value in any year' : 'Sem valor em nenhum ano'}</h2>
          <p>{gaps.neverReported.map((g, i) => (
            <span key={g.country.code}>{i > 0 && ', '}<Link href={profile(g.country.code)}>{countryName(g.country, locale)}</Link></span>
          ))}.</p>
        </>
      )}

      <h2>{en ? 'Countries with a value, by year' : 'Países com valor, por ano'}</h2>
      <table>
        <thead><tr><th>{t.year.toUpperCase()}</th><th>{en ? 'ENTITIES WITH A VALUE' : 'ENTIDADES COM VALOR'}</th></tr></thead>
        <tbody>{coverage.map((c) => <tr key={c.year}><td>{c.year}</td><td>{c.count}</td></tr>)}</tbody>
      </table>
      <p className="fine-print">{en
        ? 'Only years with enough coverage to compare are listed; years with very few reporting entities (currently the newest) are left out.'
        : 'Só aparecem anos com cobertura suficiente para comparação; anos com pouquíssimas entidades reportando (hoje, o mais recente) ficam de fora.'}</p>
      <p><Link href={localePath('/reports/coverage-and-comparability', locale)}>{en ? 'Coverage by region' : 'Cobertura por região'} <Icon name="arrow-right" /></Link></p>
    </ReportShell>
  );
}
