import Link from 'next/link';
import LineChart from '@/components/LazyLineChart';
import ReportShell from '@/components/ReportShell';
import { copy, formatNumber, incomeName, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { baseYear, compareYear, incomeSeries, incomeSummary } from '@/lib/insights';
import Icon from '@/components/Icon';

export default async function IncomeReport() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const n = (value: number | null) => (value == null ? '—' : formatNumber(value, locale, 1));
  const signed = (value: number) => `${value >= 0 ? '+' : '−'}${formatNumber(Math.abs(value), locale, 1)}`;
  const rows = incomeSummary();
  const low = rows[0];
  const high = rows[rows.length - 1];
  const series = incomeSeries().map((s) => ({ name: incomeName(s.group, locale), values: s.values }));
  const gapBase = high.medianBase! - low.medianBase!;
  const gapNow = high.medianNow! - low.medianNow!;
  const ratioBase = high.medianBase! / low.medianBase!;
  const ratioNow = high.medianNow! / low.medianNow!;
  const gapWider = gapNow > gapBase;
  const lowMissing = low.entities - low.withValue;

  return (
    <ReportShell
      locale={locale}
      figure={{
        src: '/photos/classroom-hands.webp',
        alt: en ? 'Students\' hands on keyboards beside a tube monitor in a school computer room' : 'Mãos de estudantes em teclados, ao lado de um monitor de tubo, em uma sala de informática escolar',
        caption: en ? 'School computer room in Zambia, 2007. Photo: Peace Corps (public domain), cropped.' : 'Sala de informática de uma escola na Zâmbia, 2007. Foto: Peace Corps (domínio público), recortada.',
      }}
      shortTitle={en ? 'Income and access' : 'Renda e acesso'}
      title={en ? 'INCOME &\nACCESS' : 'RENDA E\nACESSO'}
      summary={en ? 'How internet use differs across World Bank income groups, and how that gap has moved.' : 'Como o uso da internet varia entre os grupos de renda do Banco Mundial e como essa distância mudou.'}
    >
      <p className="lead">{en
        ? `Between ${baseYear} and ${compareYear}, median internet use in low-income countries went from ${n(low.medianBase)}% to ${n(low.medianNow)}% of the population. In high-income countries it went from ${n(high.medianBase)}% to ${n(high.medianNow)}%.`
        : `Entre ${baseYear} e ${compareYear}, a mediana de uso da internet nos países de renda baixa passou de ${n(low.medianBase)}% para ${n(low.medianNow)}% da população. Nos países de renda alta, de ${n(high.medianBase)}% para ${n(high.medianNow)}%.`}</p>
      <p>{en
        ? `In relative terms the gap narrowed: high-income countries were ${n(ratioBase)} times the low-income median in ${baseYear} and ${n(ratioNow)} times in ${compareYear}. In percentage points, though, the distance ${gapWider ? 'grew' : 'shrank'} from ${n(gapBase)} to ${n(gapNow)} points. Both readings are true; which one matters depends on the question.`
        : `Em termos relativos, a distância diminuiu: os países de renda alta tinham ${n(ratioBase)} vezes a mediana dos de renda baixa em ${baseYear} e ${n(ratioNow)} vezes em ${compareYear}. Em pontos percentuais, porém, a distância ${gapWider ? 'aumentou' : 'diminuiu'} de ${n(gapBase)} para ${n(gapNow)} pontos. As duas leituras são verdadeiras; qual importa depende da pergunta.`}</p>

      <h2>{en ? 'Median internet use by income group' : 'Mediana de uso da internet por grupo de renda'}</h2>
      <section className="panel chart-panel" aria-label={en ? 'Line chart of median internet use by income group' : 'Gráfico de linhas da mediana de uso da internet por grupo de renda'}>
        <LineChart series={series} unit={t.internetUnit} locale={locale} />
      </section>
      <p className="fine-print">{en
        ? 'Each year’s median uses the countries that reported a value that year, so the group of countries can change slightly from one year to the next.'
        : 'A mediana de cada ano usa os países que reportaram valor naquele ano, então o conjunto de países pode variar um pouco de um ano para outro.'}</p>

      <h2>{en ? `Same countries, ${baseYear} and ${compareYear}` : `Os mesmos países, ${baseYear} e ${compareYear}`}</h2>
      <table>
        <thead><tr>
          <th>{en ? 'INCOME GROUP' : 'GRUPO DE RENDA'}</th>
          <th>{en ? `WITH ${compareYear} VALUE` : `COM VALOR EM ${compareYear}`}</th>
          <th>{en ? `MEDIAN ${baseYear}` : `MEDIANA ${baseYear}`}</th>
          <th>{en ? `MEDIAN ${compareYear}` : `MEDIANA ${compareYear}`}</th>
          <th>{en ? 'CHANGE (PP)' : 'VARIAÇÃO (P.P.)'}</th>
        </tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.group}>
            <td>{incomeName(r.group, locale)}</td>
            <td>{r.withValue} / {r.entities}</td>
            <td>{n(r.medianBase)}%</td>
            <td>{n(r.medianNow)}%</td>
            <td>{signed(r.medianNow! - r.medianBase!)}</td>
          </tr>
        ))}</tbody>
      </table>
      <p className="fine-print">{en
        ? 'Medians use only countries with a value in both years, so the two columns describe the same set of countries.'
        : 'As medianas usam apenas países com valor nos dois anos, então as duas colunas descrevem o mesmo conjunto de países.'}</p>

      <h2>{en ? 'How to read this' : 'Como ler'}</h2>
      <p>{en
        ? 'Every country counts once, whatever its population, so these medians describe countries, not people. The income group is the World Bank classification in the current catalog and is applied to every year. Income and internet use move together, but this note does not claim that one causes the other.'
        : 'Cada país conta uma vez, qualquer que seja a população, então estas medianas descrevem países, não pessoas. O grupo de renda é a classificação do Banco Mundial no catálogo atual e vale para todos os anos. Renda e uso da internet andam juntos, mas esta nota não afirma que um causa o outro.'}</p>
      {lowMissing > 0 && (
        <p>{en
          ? `Data gaps matter here too: in the low-income group, ${lowMissing} of ${low.entities} entities have no ${compareYear} value. `
          : `As lacunas de dados também pesam aqui: no grupo de renda baixa, ${lowMissing} de ${low.entities} entidades não têm valor em ${compareYear}. `}
          <Link href={localePath('/reports/who-is-missing', locale)}>{en ? 'See who is missing' : 'Ver quem ficou sem dado'} <Icon name="arrow-right" /></Link></p>
      )}
    </ReportShell>
  );
}
