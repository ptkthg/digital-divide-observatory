import { notFound } from 'next/navigation';
import Link from 'next/link';
import Lines from '@/components/Lines';
import { countries, getObservation, referenceYear, syncedAt } from '@/lib/data';
import { copy, formatDate, formatMonthYear, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

export function generateStaticParams() { return [{ slug: 'reading-the-divide' }]; }

export default async function Report({ params }: { params: Promise<{ slug: string }> }) {
  if ((await params).slug !== 'reading-the-divide') notFound();
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const reporting = countries.filter((c) => getObservation(c.code, 'internet', referenceYear)).length;
  const without = countries.length - reporting;
  const methodology = <Link href={localePath('/methodology', locale)}>{en ? 'Full methodology' : 'Metodologia completa'} <Icon name="arrow-right" /></Link>;

  return (
    <article className="inner-page prose-page">
      <div className="breadcrumbs"><Link href={localePath('/reports', locale)}>{en ? 'Reports' : 'Relatórios'}</Link> / {en ? 'Reading the divide' : 'Entendendo a desigualdade'}</div>
      <div className="page-intro">
        <small>{t.dataNote} / {formatMonthYear(syncedAt, locale)}</small>
        <h1><Lines text={en ? 'READING THE\nGLOBAL DIGITAL\nDIVIDE' : 'ENTENDENDO A\nDESIGUALDADE\nDIGITAL GLOBAL'} /></h1>
        <p>{en ? 'A guide to interpreting comparable internet use observations.' : 'Um guia para interpretar comparações de uso da internet entre países.'}</p>
      </div>
      {en ? (
        <div className="article-body">
          <p className="lead">Internet use is not a single global experience. The indicator used here reports the percentage of individuals who used the internet within a recent reference period, but availability and measurement differ between countries.</p>
          <h2>Coverage first</h2>
          <p>In the current snapshot, {reporting} of {countries.length} entities have a numeric {referenceYear} internet use observation. The remaining {without} should not be read as having zero access. Missing data can reflect different survey schedules and reporting processes.</p>
          <h2>Compare like with like</h2>
          <p>A country&apos;s {referenceYear} value should be compared with another {referenceYear} value when making a same-year claim. The country profile also shows the latest available value for each metric; those years may differ. Broadband subscriptions count subscriptions per 100 people, while internet use refers to people. The two measures cannot be exchanged.</p>
          <h2>What comes next</h2>
          <p>The current atlas describes observed country series. It does not estimate a global offline population, rank countries with a composite opportunity score, or infer that a particular policy caused a change. Those conclusions require additional methods and evidence.</p>
          <p className="fine-print">World Bank World Development Indicators, indicator IT.NET.USER.ZS, snapshot synchronized {formatDate(syncedAt, locale)}. Underlying source: ITU. {methodology}</p>
        </div>
      ) : (
        <div className="article-body">
          <p className="lead">O uso da internet não descreve uma experiência global única. O indicador usado aqui mede o percentual de indivíduos que usaram a internet em um período recente de referência, mas a disponibilidade e a medição variam entre países.</p>
          <h2>Primeiro, a cobertura</h2>
          <p>Nesta cópia dos dados, {reporting} de {countries.length} países e territórios têm um valor numérico de uso da internet para {referenceYear}. Os {without} restantes não devem ser lidos como tendo acesso zero: a falta de observação pode refletir calendários distintos de pesquisa e de publicação.</p>
          <h2>Compare medidas equivalentes</h2>
          <p>Para uma afirmação sobre o mesmo ano, compare valores de {referenceYear} com valores de {referenceYear}. O perfil de cada país também mostra o valor mais recente de cada medida, e esses anos podem diferir. Assinaturas de banda larga são contadas por 100 pessoas; o uso da internet se refere a indivíduos. As duas medidas não são intercambiáveis.</p>
          <h2>Limites da análise</h2>
          <p>O atlas descreve séries nacionais observadas. Ele não estima a população mundial desconectada, não ordena países por um índice composto de oportunidade e não atribui a uma política específica a causa de uma mudança. Essas conclusões exigem métodos e evidências adicionais.</p>
          <p className="fine-print">Banco Mundial, World Development Indicators, indicador IT.NET.USER.ZS, cópia sincronizada em {formatDate(syncedAt, locale)}. Fonte subjacente: UIT. {methodology}</p>
        </div>
      )}
    </article>
  );
}
