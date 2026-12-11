import Lines from '@/components/Lines';
import { countries, observations, referenceYear, syncedAt, yearRange } from '@/lib/data';
import { copy, formatDate, formatNumber } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import syncLog from '@/data/sync-log.json';
import Icon from '@/components/Icon';

const REPO = 'https://github.com/ptkthg/digital-divide-observatory';
const ext = { target: '_blank', rel: 'noreferrer' } as const;

export default async function Updates() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const n = (value: number) => formatNumber(value, locale, 0);
  const history = [...syncLog].reverse();

  return (
    <article className="inner-page prose-page">
      <div className="page-intro">
        <small>{en ? 'DATA / UPDATES' : 'DADOS / ATUALIZAÇÕES'}</small>
        <h1><Lines text={en ? 'DATA\nUPDATES' : 'ATUALIZAÇÕES\nDOS DADOS'} /></h1>
        <p>{en ? 'When the data was last refreshed, how the daily check works, and what changed each time.' : 'Quando os dados foram atualizados pela última vez, como funciona a verificação diária e o que mudou a cada vez.'}</p>
      </div>
      <div className="article-body">
        <p className="lead">{en
          ? `The current snapshot was published on ${formatDate(syncedAt, locale)}. It holds ${n(observations.length)} observations for ${n(countries.length)} countries and territories, from ${yearRange.first} to ${yearRange.last}. Maps and rankings use ${referenceYear}, the latest year with broad coverage.`
          : `A cópia atual dos dados foi publicada em ${formatDate(syncedAt, locale)}. Ela reúne ${n(observations.length)} observações de ${n(countries.length)} países e territórios, de ${yearRange.first} a ${yearRange.last}. Mapas e rankings usam ${referenceYear}, o ano mais recente com cobertura ampla.`}</p>

        <h2>{en ? 'How the daily check works' : 'Como funciona a verificação diária'}</h2>
        <ul>
          {en ? (
            <>
              <li>Every day at 06:17 UTC an automated job asks the World Bank API for the four indicators.</li>
              <li>Nothing is published when the numbers are identical, so the date above only moves when data really changed.</li>
              <li>A download that loses more than 2% of the countries or observations is refused, so a partial response cannot replace a good snapshot.</li>
              <li>Before publishing, the job runs the data tests, type checks and a full build. If any step fails, the site keeps the previous data and an issue is opened in the repository.</li>
            </>
          ) : (
            <>
              <li>Todo dia, às 06:17 UTC, uma rotina automática consulta a API do Banco Mundial para os quatro indicadores.</li>
              <li>Nada é publicado quando os números são idênticos, então a data acima só muda quando os dados realmente mudaram.</li>
              <li>Um download que perde mais de 2% dos países ou das observações é recusado, para que uma resposta parcial não substitua uma cópia boa.</li>
              <li>Antes de publicar, a rotina roda os testes de dados, a checagem de tipos e um build completo. Se algum passo falhar, o site mantém os dados anteriores e uma issue é aberta no repositório.</li>
            </>
          )}
        </ul>
        <p><a href={`${REPO}/actions/workflows/sync.yml`} {...ext}>{en ? 'Daily runs on GitHub' : 'Execuções diárias no GitHub'} <Icon name="arrow-right" /></a> · <a href={`${REPO}/commits/main/src/data`} {...ext}>{en ? 'History of data commits' : 'Histórico de commits dos dados'} <Icon name="arrow-right" /></a></p>

        <h2>{en ? 'History of changes' : 'Histórico de mudanças'}</h2>
        <table>
          <thead><tr>
            <th>{en ? 'DATE' : 'DATA'}</th>
            <th>{en ? 'ENTITIES' : 'ENTIDADES'}</th>
            <th>{en ? 'OBSERVATIONS' : 'OBSERVAÇÕES'}</th>
            <th>{en ? 'ADDED' : 'NOVAS'}</th>
            <th>{en ? 'REVISED' : 'REVISADAS'}</th>
            <th>{en ? 'REMOVED' : 'REMOVIDAS'}</th>
          </tr></thead>
          <tbody>{history.map((entry) => (
            <tr key={entry.syncedAt}>
              <td>{formatDate(entry.syncedAt, locale)}{'initial' in entry && entry.initial ? (en ? ' (first snapshot)' : ' (primeira cópia)') : ''}</td>
              <td>{n(entry.countries)}</td>
              <td>{n(entry.observations)}</td>
              <td>{n(entry.added)}</td>
              <td>{n(entry.changed)}</td>
              <td>{n(entry.removed)}</td>
            </tr>
          ))}</tbody>
        </table>
        <p className="fine-print">{en
          ? 'Only runs that changed the data appear here. “Revised” counts values the source corrected after an earlier publication.'
          : 'Só aparecem execuções que mudaram os dados. “Revisadas” conta valores que a fonte corrigiu depois de uma publicação anterior.'} {t.source}: World Bank WDI.</p>
      </div>
    </article>
  );
}
