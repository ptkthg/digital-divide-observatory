import Link from 'next/link';
import ReportShell from '@/components/ReportShell';
import { copy, countryName, formatNumber, localePath, regionName } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import { baseYear, changes, compareYear, median, type Change } from '@/lib/insights';
import Icon from '@/components/Icon';

const TOP = 10;
const BOTTOM = 5;

export default async function FastestGains() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const n = (value: number) => formatNumber(value, locale, 1);
  const signed = (value: number) => `${value >= 0 ? '+' : '−'}${n(Math.abs(value))}`;
  const all = changes();
  const top = all.slice(0, TOP);
  const bottom = all.slice(-BOTTOM).reverse();
  const typical = median(all.map((c) => c.delta))!;
  const rise = all.filter((c) => c.delta > 0).length;

  const table = (rows: Change[]) => (
    <table>
      <thead><tr>
        <th>{t.country.toUpperCase()}</th>
        <th>{t.region.toUpperCase()}</th>
        <th>{baseYear}</th>
        <th>{compareYear}</th>
        <th>{en ? 'CHANGE (PP)' : 'VARIAÇÃO (P.P.)'}</th>
      </tr></thead>
      <tbody>{rows.map((r) => (
        <tr key={r.country.code}>
          <td><Link href={localePath(`/countries/${r.country.code}`, locale)}>{countryName(r.country, locale)}</Link></td>
          <td>{regionName(r.country.region, locale)}</td>
          <td>{n(r.from)}%</td>
          <td>{n(r.to)}%</td>
          <td>{signed(r.delta)}</td>
        </tr>
      ))}</tbody>
    </table>
  );

  return (
    <ReportShell
      locale={locale}
      shortTitle={en ? 'Fastest gains' : 'Quem mais avançou'}
      title={en ? 'FASTEST\nGAINS' : 'QUEM MAIS\nAVANÇOU'}
      summary={en ? `Which countries added the most internet users, in percentage points, between ${baseYear} and ${compareYear}.` : `Quais países mais ganharam pontos de uso da internet entre ${baseYear} e ${compareYear}.`}
    >
      <p className="lead">{en
        ? `${rise} of the ${all.length} countries with a value in both ${baseYear} and ${compareYear} show a higher share of internet users. The typical country gained ${n(typical)} percentage points. The largest gain was ${n(top[0].delta)} points, in ${countryName(top[0].country, locale)}.`
        : `${rise} dos ${all.length} países com valor em ${baseYear} e em ${compareYear} têm uma parcela maior de usuários de internet. O país típico ganhou ${n(typical)} pontos percentuais. O maior ganho foi de ${n(top[0].delta)} pontos, em ${countryName(top[0].country, locale)}.`}</p>

      <h2>{en ? `Top ${TOP} gains` : `${TOP} maiores avanços`}</h2>
      {table(top)}

      <h2>{en ? 'Smallest changes' : 'Menores variações'}</h2>
      {table(bottom)}

      <h2>{en ? 'How to read this' : 'Como ler'}</h2>
      <p>{en
        ? 'The measure is the difference in percentage points between two years, not relative growth. A country that starts low has more room to gain than one that is already near the ceiling, so a large gain does not mean the country is now ahead. Countries near 100% cannot gain much by definition.'
        : 'A medida é a diferença em pontos percentuais entre dois anos, não crescimento relativo. Um país que começa baixo tem mais espaço para avançar do que um que já está perto do teto, então um grande avanço não significa que o país esteja à frente. Países perto de 100% não conseguem avançar muito por definição.'}</p>
      <p>{en
        ? 'Small or negative changes should be read with care: survey timing, definitions and revisions also move these numbers, and the atlas does not identify the cause of a fall.'
        : 'Variações pequenas ou negativas pedem cautela: o calendário das pesquisas, as definições e as revisões também mexem nesses números, e o atlas não identifica a causa de uma queda.'}</p>
      <p><Link href={localePath('/compare', locale)}>{en ? 'Compare any countries' : 'Comparar países'} <Icon name="arrow-right" /></Link></p>
    </ReportShell>
  );
}
