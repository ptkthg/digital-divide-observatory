import Link from 'next/link';
import Lines from '@/components/Lines';
import { countries, observations, referenceYear, syncedAt, yearRange } from '@/lib/data';
import { copy, formatDate, formatNumber, localePath } from '@/lib/i18n';
import { getLocale } from '@/lib/i18n-server';
import Icon from '@/components/Icon';

const ext = { target: '_blank', rel: 'noreferrer' } as const;

export default async function Methodology() {
  const locale = await getLocale();
  const t = copy[locale];
  const en = locale === 'en';
  const synced = formatDate(syncedAt, locale);
  const total = formatNumber(observations.length, locale, 0);
  const cta = <Link className="primary-button" href={localePath('/data', locale)}>{t.exploreData} <Icon name="arrow-right" /></Link>;

  return (
    <div className="inner-page prose-page">
      <div className="page-intro">
        <small>{en ? 'TRANSPARENCY / METHODOLOGY' : 'TRANSPARÊNCIA / METODOLOGIA'}</small>
        <h1><Lines text={t.methodologyTitle} /></h1>
        <p>{t.methodologyIntro}</p>
      </div>
      {en ? (
        <div className="prose-grid">
          <section><h2>01 / SOURCE</h2>
            <p>The current dataset is a snapshot of the <a href="https://data.worldbank.org/" {...ext}>World Bank World Development Indicators</a>, retrieved through API v2 on {synced}. The underlying source for the internet and subscription indicators is the International Telecommunication Union (ITU), as identified in the World Bank indicator metadata. The dataset contains {total} numeric observations across {countries.length} countries and territories for {yearRange.first}–{yearRange.last}.</p>
            <p>Source data and country classifications may be revised. The date of an observation is its reference year, while the synchronization date records when this copy was obtained.</p></section>
          <section><h2>02 / INDICATORS</h2>
            <ul>
              <li><strong>Internet use</strong> — <code>IT.NET.USER.ZS</code>; individuals using the internet, percentage of population. The World Bank definition refers to use in the last three months.</li>
              <li><strong>Fixed broadband</strong> — <code>IT.NET.BBND.P2</code>; subscriptions per 100 people, not a percentage of people.</li>
              <li><strong>Mobile cellular</strong> — <code>IT.CEL.SETS.P2</code>; subscriptions per 100 people. Values can exceed 100.</li>
              <li><strong>Population</strong> — <code>SP.POP.TOTL</code>; total population estimate.</li>
            </ul>
            <p>Indicator definitions and source organizations should be checked against the linked <a href="https://api.worldbank.org/v2/indicator/IT.NET.USER.ZS?format=json" {...ext}>World Bank metadata</a> before reuse.</p></section>
          <section><h2>03 / COVERAGE</h2>
            <p>A blank observation remains blank. We do not replace missing years with zero or interpolate them. The homepage uses {referenceYear} for internet use: it is the latest year with coverage close to the best year in this snapshot, while the newest years are still sparsely reported. Country summary cards independently show the latest available year for each metric. This can differ between metrics.</p>
            <p>Country rankings include only entities with an observation in the chosen year. The median on the homepage is the unweighted median of the reporting entities, not a global population estimate. Regional pages list constituent observations without creating an undocumented regional average.</p></section>
          <section><h2>04 / GEOGRAPHY &amp; RIGHTS</h2>
            <p>Country and region definitions follow World Bank API metadata. The map uses a simplified world geometry from Natural Earth via the world-atlas package. Some small territories cannot be shown at this scale; the tables provide an accessible equivalent. Political boundaries in this atlas do not imply a position on territorial disputes.</p>
            <p>World Bank datasets are generally offered under CC BY 4.0 with indicator-specific exceptions and attribution requirements. ITU DataHub publishes its data under CC BY-NC-SA 3.0 IGO, subject to separate third-party conditions. Reuse must follow the terms of the particular source and distribution channel. See <a href="https://data.worldbank.org/summary-terms-of-use" {...ext}>World Bank terms</a>, <a href="https://datahub.itu.int/about/" {...ext}>ITU DataHub terms</a> and <a href="https://www.naturalearthdata.com/about/terms-of-use/" {...ext}>Natural Earth terms</a>.</p></section>
          <section><h2>05 / EXPERIMENTAL METRICS</h2>
            <p>The visual reference includes a “Digital Opportunity Index.” It is not published here. A composite index would require documented input measures, normalization, weights, coverage thresholds and sensitivity analysis. The reference image’s figures and report titles are not treated as evidence.</p></section>
          <section><h2>06 / REPRODUCTION</h2>
            <p>An automated job checks the World Bank API every day. The World Bank revises these indicators only a few times a year, so most checks find nothing new; the snapshot date above changes only when the data does. A download whose size drops sharply is rejected and the last valid snapshot stays published. Run <code>npm run data:sync</code> to retrieve the selected WDI series. The sync validates a minimum country and observation count and duplicate logical keys before replacing the snapshot. For analytical work, filter by indicator code, entity and observation year. The Data Explorer exports the selected rows as CSV with unit, source and synchronization date.</p>
            {cta}</section>
        </div>
      ) : (
        <div className="prose-grid">
          <section><h2>01 / FONTE</h2>
            <p>O conjunto atual é uma cópia dos <a href="https://data.worldbank.org/" {...ext}>Indicadores de Desenvolvimento Mundial (WDI) do Banco Mundial</a>, obtida pela API v2 em {synced}. Os metadados do Banco Mundial indicam a União Internacional de Telecomunicações (UIT) como fonte subjacente dos indicadores de internet e de assinaturas. Há {total} observações numéricas de {countries.length} países e territórios entre {yearRange.first} e {yearRange.last}.</p>
            <p>Os dados de origem e as classificações de países podem ser revistos. A data de uma observação é o seu ano de referência; a data de sincronização registra quando esta cópia foi obtida.</p></section>
          <section><h2>02 / INDICADORES</h2>
            <ul>
              <li><strong>Uso da internet</strong> — <code>IT.NET.USER.ZS</code>; indivíduos que usam a internet, em % da população. A definição do Banco Mundial considera o uso nos últimos três meses.</li>
              <li><strong>Banda larga fixa</strong> — <code>IT.NET.BBND.P2</code>; assinaturas por 100 pessoas, não percentual de pessoas.</li>
              <li><strong>Telefonia móvel</strong> — <code>IT.CEL.SETS.P2</code>; assinaturas por 100 pessoas. O valor pode ultrapassar 100.</li>
              <li><strong>População</strong> — <code>SP.POP.TOTL</code>; estimativa do total de habitantes.</li>
            </ul>
            <p>Confira as definições e as organizações de origem nos <a href="https://api.worldbank.org/v2/indicator/IT.NET.USER.ZS?format=json" {...ext}>metadados do Banco Mundial</a> antes de reutilizar os dados.</p></section>
          <section><h2>03 / COBERTURA</h2>
            <p>Uma observação em branco continua em branco. Não substituímos anos ausentes por zero nem os interpolamos. A página inicial usa {referenceYear} para o uso da internet: é o ano mais recente com cobertura próxima da melhor desta cópia, enquanto os anos mais novos ainda têm poucos países reportando. Os cartões dos perfis mostram, de forma independente, o ano mais recente de cada medida, que pode diferir entre elas.</p>
            <p>Os rankings incluem apenas entidades com observação no ano escolhido. A mediana da página inicial é a mediana simples das entidades com dados, não uma estimativa da população mundial conectada. As páginas regionais listam as observações dos países sem criar uma média regional não documentada.</p></section>
          <section><h2>04 / GEOGRAFIA E DIREITOS</h2>
            <p>As definições de países e regiões seguem os metadados da API do Banco Mundial. O mapa usa uma geometria simplificada do Natural Earth, distribuída pelo pacote world-atlas. Alguns territórios pequenos não aparecem nessa escala; as tabelas oferecem um equivalente acessível. As fronteiras deste atlas não expressam posição sobre disputas territoriais.</p>
            <p>Os conjuntos do Banco Mundial costumam ser oferecidos sob CC BY 4.0, com exceções e requisitos de atribuição por indicador. O DataHub da UIT publica seus dados sob CC BY-NC-SA 3.0 IGO, com condições próprias de terceiros. A reutilização deve seguir os termos da fonte e do canal de distribuição. Consulte os <a href="https://data.worldbank.org/summary-terms-of-use" {...ext}>termos do Banco Mundial</a>, os <a href="https://datahub.itu.int/about/" {...ext}>termos do DataHub da UIT</a> e os <a href="https://www.naturalearthdata.com/about/terms-of-use/" {...ext}>termos do Natural Earth</a>.</p></section>
          <section><h2>05 / MÉTRICAS EXPERIMENTAIS</h2>
            <p>A referência visual inclui um “Digital Opportunity Index”, que não é publicado aqui. Um índice composto exigiria medidas de entrada documentadas, normalização, pesos, limites de cobertura e análise de sensibilidade. Os números e os títulos de relatórios da imagem de referência não são tratados como evidência.</p></section>
          <section><h2>06 / REPRODUÇÃO</h2>
            <p>Uma rotina automática consulta a API do Banco Mundial todos os dias. O Banco Mundial revisa esses indicadores poucas vezes por ano, então a maioria das consultas não encontra novidade; a data da cópia acima só muda quando os dados mudam. Um download com queda brusca de tamanho é rejeitado e a última cópia válida continua publicada. Execute <code>npm run data:sync</code> para baixar as séries WDI selecionadas. A sincronização valida a contagem mínima de países e observações e as chaves lógicas duplicadas antes de substituir a cópia. Para análises, filtre por código do indicador, entidade e ano. O explorador de dados exporta as linhas selecionadas em CSV, com unidade, fonte e data de sincronização.</p>
            {cta}</section>
        </div>
      )}
    </div>
  );
}
