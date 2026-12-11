import type { Country, Indicator } from './data';

export type Locale = 'pt-BR' | 'en';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://digital-divide-observatory.vercel.app').replace(/\/$/, '');
/** Search engines may index only the production deployment; previews and local runs stay out. */
export const INDEXABLE = process.env.INDEX_PUBLIC_SITE === 'true' || process.env.VERCEL_ENV === 'production';
export const INDICATOR_KEYS: Indicator[] = ['internet', 'broadband', 'mobile', 'population'];

const regionsPt: Record<string, string> = {
  'Middle East, North Africa, Afghanistan & Pakistan': 'Oriente Médio, Norte da África, Afeganistão e Paquistão',
  'Europe & Central Asia': 'Europa e Ásia Central',
  'East Asia & Pacific': 'Leste Asiático e Pacífico',
  'Sub-Saharan Africa': 'África Subsaariana',
  'Latin America & Caribbean': 'América Latina e Caribe',
  'South Asia': 'Sul da Ásia',
  'North America': 'América do Norte',
};

export const copy = {
  'pt-BR': {
    nav: ['Panorama', 'Regiões', 'Comparar', 'Dados', 'Análises', 'Metodologia'],
    side: ['Panorama global', 'Regiões e perfis', 'Comparar países', 'Explorar dados', 'Relatórios e análises', 'Metodologia e definições'],
    tagline: 'PESSOAS. ACESSO. OPORTUNIDADE.\nUM ATLAS DA DESIGUALDADE DIGITAL',
    searchCountries: 'Buscar países', searchPlaceholder: 'Buscar país, região ou análise ( / )', searchNoResults: 'Nada encontrado', searchResults: 'resultados', note: 'DADOS PARA UM MUNDO DIGITAL MAIS INCLUSIVO.',
    sourceLimitations: 'Fontes e limitações', about: 'Sobre', language: 'English',
    noData: 'Sem dados', noObservation: 'sem observação', country: 'País', region: 'Região', year: 'Ano', value: 'Valor',
    indicator: 'Indicador', search: 'Busca', allRegions: 'Todas as regiões', loading: 'Carregando dados…',
    internet: 'Uso da internet', broadband: 'Banda larga fixa', mobile: 'Assinaturas móveis', population: 'População',
    internetUnit: '% da população', subscriptionsUnit: 'assinaturas por 100 pessoas', broadbandUnit: 'por 100 pessoas', peopleUnit: 'pessoas',
    overview: 'PANORAMA GLOBAL', hero: 'UM RETRATO\nMAIS CLARO DA\nDESIGUALDADE\nDIGITAL',
    heroDescription: 'Dados e ferramentas visuais para compreender como o uso da internet varia entre países e regiões.',
    exploreData: 'Explorar dados', snapshot: 'RETRATO GLOBAL', entities: 'países e territórios',
    withValue: 'com valor publicado de uso da internet', median: 'mediana dos países com dados',
    missing: 'entidades sem observação neste ano', highest: 'maior valor publicado entre países',
    methodMatters: 'MÉTODO\nIMPORTA', understand: 'Entenda os dados do atlas',
    coverageSource: 'Cobertura, fonte e limitações', ranking: 'PAÍSES COM DADOS',
    allCountries: 'Ver todos os países', compareCountries: 'COMPARAR PAÍSES',
    openCompare: 'Abrir comparador', latestAnalysis: 'ANÁLISES RECENTES', viewAll: 'Ver todas',
    sameYear: 'Mesmo indicador e ano; valores ausentes não são substituídos.',
    rankNote: 'Ranking apenas de países com observação no ano indicado.',
    reportTitle: 'Entendendo a desigualdade digital',
    reportSummary: 'Por que ano, cobertura e unidades importam nas comparações.',
    readNote: 'Ler análise', whereNumbers: 'De onde vêm os números', regionalProfiles: 'Explorar regiões',
    source: 'Fonte', observationYear: 'Ano da observação', synchronized: 'Sincronização', readMethod: 'Ler metodologia',
    mapNote: 'OBSERVAÇÕES NACIONAIS · COR INDICA VALOR PUBLICADO', mapData: 'Explorar dados do mapa',
    mapFilters: 'Filtros do mapa', lower: 'Menor', higher: 'Maior', mapError: 'Não foi possível carregar os dados do mapa.',
    mapLoading: 'Carregando mapa…', mapTable: 'As observações também estão na tabela acessível de dados.',
    viewProfile: 'Ver perfil', closeSelection: 'Fechar seleção',
    countriesTitle: 'PERFIS DE\nPAÍSES', countriesIntro: 'Explore as observações mais recentes de países e territórios.',
    latestInternet: 'Último uso da internet', noResults: 'Nenhum país corresponde à busca.',
    countrySearch: 'Nome ou código do país', countriesCount: 'PAÍSES E TERRITÓRIOS',
    countryIntro: 'Indicadores de conectividade do Banco Mundial. Cada medida mostra seu próprio ano de referência.',
    internetHistory: 'USO DA INTERNET AO LONGO DO TEMPO', observations: 'OBSERVAÇÕES', published: 'Observação publicada',
    fullData: 'Ver dados completos', definitions: 'Definições e limites',
    regionsTitle: 'PERFIS\nREGIONAIS', regionsIntro: 'Regiões segundo o Banco Mundial. A cobertura varia por ano e indicador.',
    exploreRegion: 'Explorar região', regionProfile: 'PERFIL REGIONAL', regionCoverage: 'COBERTURA REGIONAL',
    regionIntro: 'países e territórios. Valores abaixo são observações nacionais, não uma média regional.',
    internetByCountry: 'USO DA INTERNET POR PAÍS', observation: 'Ano da observação',
    compareTitle: 'COMPARAR\nPAÍSES', compareIntro: 'Compare até quatro países pelo mesmo indicador e ano. A tabela também mostra a última observação disponível.',
    addCountry: 'Adicionar país', selectCountry: 'Selecione um país', historical: 'COMPARAÇÃO HISTÓRICA',
    latestValues: 'ÚLTIMOS VALORES DISPONÍVEIS', sameYearValues: 'VALORES DO MESMO ANO',
    removeCountry: 'Remover país', loadingObservations: 'Carregando observações…',
    chartTable: 'Ver valores do gráfico em tabela', chartLoading: 'Carregando gráfico…',
    dataTitle: 'EXPLORE\nOS DADOS', dataIntro: 'Filtre observações nacionais e exporte os resultados com fonte e unidade.',
    observationsCount: 'OBSERVAÇÕES', csv: 'Baixar CSV', loadError: 'Não foi possível carregar os dados. Tente novamente.',
    noObservations: 'Nenhuma observação corresponde aos filtros.', previous: 'Anterior', next: 'Próxima', page: 'Página', of: 'de',
    scatter: 'USO DA INTERNET × BANDA LARGA FIXA', scatterNote: 'Observações do mesmo ano',
    scatterDisclaimer: 'Associação não demonstra causalidade. Países sem ambas as observações foram omitidos.',
    reportsTitle: 'RELATÓRIOS E\nANÁLISES', reportsIntro: 'Notas analíticas fundamentadas nos dados e em suas limitações.',
    dataNote: 'NOTA DE DADOS', coverageTitle: 'Cobertura e comparabilidade',
    coverageSummary: 'Quantos países têm observação de uso da internet no mesmo ano?',
    methodologyTitle: 'COMO LER\nO ATLAS', methodologyIntro: 'Definições, origem e limites das comparações apresentadas.',
    aboutTitle: 'DADOS MELHORES.\nPERGUNTAS MAIS CLARAS.',
    aboutIntro: 'Um observatório independente de análise transparente sobre conectividade global.',
    illustrative: 'Fotografia ilustrativa', readMore: 'Ler análise',
  },
  en: {
    nav: ['Overview', 'Regions', 'Compare', 'Data', 'Reports', 'Methodology'],
    side: ['Global overview', 'Regions and profiles', 'Compare countries', 'Data explorer', 'Reports and insights', 'Methodology and definitions'],
    tagline: 'PEOPLE. ACCESS. OPPORTUNITY.\nA GLOBAL ATLAS OF DIGITAL INEQUALITY',
    searchCountries: 'Search countries', searchPlaceholder: 'Search country, region or note ( / )', searchNoResults: 'Nothing found', searchResults: 'results', note: 'EVIDENCE FOR A MORE INCLUSIVE DIGITAL WORLD.',
    sourceLimitations: 'Sources and limitations', about: 'About', language: 'Português',
    noData: 'No data', noObservation: 'no observation', country: 'Country', region: 'Region', year: 'Year', value: 'Value',
    indicator: 'Indicator', search: 'Search', allRegions: 'All regions', loading: 'Loading data…',
    internet: 'Internet use', broadband: 'Fixed broadband', mobile: 'Mobile subscriptions', population: 'Population',
    internetUnit: '% of population', subscriptionsUnit: 'subscriptions per 100 people', broadbandUnit: 'per 100 people', peopleUnit: 'people',
    overview: 'GLOBAL OVERVIEW', hero: 'A CLEARER\nPICTURE OF A\nMORE EQUAL\nDIGITAL WORLD',
    heroDescription: 'Independent data and visual tools to understand inequalities in internet use across countries and regions.',
    exploreData: 'Explore data', snapshot: 'GLOBAL SNAPSHOT', entities: 'countries and territories',
    withValue: 'with a reported internet use value', median: 'median across reporting countries',
    missing: 'entities without an observation this year', highest: 'highest reported country value',
    methodMatters: 'METHOD\nMATTERS', understand: 'Understand the data behind the atlas',
    coverageSource: 'Coverage, source and limitations', ranking: 'REPORTING COUNTRIES',
    allCountries: 'View all countries', compareCountries: 'COMPARE COUNTRIES',
    openCompare: 'Open comparator', latestAnalysis: 'LATEST ANALYSIS', viewAll: 'View all',
    sameYear: 'Same indicator and year; missing values remain missing.',
    rankNote: 'Ranking includes only countries with an observation in the stated year.',
    reportTitle: 'Reading the global digital divide',
    reportSummary: 'Why year, coverage and units matter when countries are compared.',
    readNote: 'Read the note', whereNumbers: 'Where the numbers come from', regionalProfiles: 'Explore regions',
    source: 'Source', observationYear: 'Observation year', synchronized: 'Synchronized', readMethod: 'Read methodology',
    mapNote: 'COUNTRY OBSERVATIONS · COLOR SHOWS REPORTED VALUE', mapData: 'Explore map data',
    mapFilters: 'Map filters', lower: 'Lower', higher: 'Higher', mapError: 'Map data could not be loaded.',
    mapLoading: 'Loading map…', mapTable: 'Country observations are also in the accessible data table.',
    viewProfile: 'View profile', closeSelection: 'Close selection',
    countriesTitle: 'COUNTRY\nPROFILES', countriesIntro: 'Explore the latest available observations for countries and territories.',
    latestInternet: 'Latest internet use', noResults: 'No countries match the search.',
    countrySearch: 'Country name or code', countriesCount: 'COUNTRIES AND TERRITORIES',
    countryIntro: 'World Bank connectivity indicators. Each measure shows its own reference year.',
    internetHistory: 'INTERNET USE OVER TIME', observations: 'OBSERVATIONS', published: 'Published observation',
    fullData: 'Explore full data', definitions: 'Definitions and limitations',
    regionsTitle: 'REGIONAL\nPROFILES', regionsIntro: 'World Bank regions. Coverage varies by year and indicator.',
    exploreRegion: 'Explore region', regionProfile: 'REGIONAL PROFILE', regionCoverage: 'REGIONAL COVERAGE',
    regionIntro: 'countries and territories. Values below are country observations, not a regional average.',
    internetByCountry: 'INTERNET USE BY COUNTRY', observation: 'Observation year',
    compareTitle: 'COMPARE\nCOUNTRIES', compareIntro: 'Compare up to four countries using the same indicator and year. The table also shows each latest available observation.',
    addCountry: 'Add country', selectCountry: 'Select a country', historical: 'HISTORICAL COMPARISON',
    latestValues: 'LATEST AVAILABLE VALUES', sameYearValues: 'SAME-YEAR VALUES',
    removeCountry: 'Remove country', loadingObservations: 'Loading observations…',
    chartTable: 'View chart values as table', chartLoading: 'Loading chart…',
    dataTitle: 'EXPLORE\nTHE DATA', dataIntro: 'Filter country observations and export results with source and unit.',
    observationsCount: 'OBSERVATIONS', csv: 'Download CSV', loadError: 'Data could not be loaded. Please try again.',
    noObservations: 'No observations match these filters.', previous: 'Previous', next: 'Next', page: 'Page', of: 'of',
    scatter: 'INTERNET USE × FIXED BROADBAND', scatterNote: 'Same-year observations',
    scatterDisclaimer: 'Association does not establish causation. Countries without both observations are omitted.',
    reportsTitle: 'REPORTS &\nINSIGHTS', reportsIntro: 'Short analytical notes grounded in the data and its limitations.',
    dataNote: 'DATA NOTE', coverageTitle: 'Coverage and comparability',
    coverageSummary: 'How many countries have a same-year internet use observation?',
    methodologyTitle: 'HOW TO READ\nTHE ATLAS', methodologyIntro: 'Definitions, provenance and limits for comparisons in this atlas.',
    aboutTitle: 'BETTER DATA.\nCLEARER QUESTIONS.',
    aboutIntro: 'An independent observatory of transparent analysis of global connectivity.',
    illustrative: 'Illustrative photograph', readMore: 'Read the note',
  },
} as const;

export const isEnglish = (locale: Locale) => locale === 'en';
export const localePath = (path: string, locale: Locale) =>
  locale === 'en' ? `/en${path === '/' ? '' : path}` : path;
export const regionSlug = (name: string) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const regionName = (name: string, locale: Locale) => locale === 'pt-BR' ? regionsPt[name] ?? name : name;
export const INCOME_GROUPS = ['Low income', 'Lower middle income', 'Upper middle income', 'High income'] as const;
const incomePt: Record<string, string> = { 'Low income': 'Renda baixa', 'Lower middle income': 'Renda média-baixa', 'Upper middle income': 'Renda média-alta', 'High income': 'Renda alta' };
export const incomeName = (group: string, locale: Locale) => locale === 'pt-BR' ? incomePt[group] ?? group : group;
export function countryName(country: Country, locale: Locale) {
  if (locale === 'en') return country.name;
  const translated = new Intl.DisplayNames(['pt-BR'], { type: 'region' }).of(country.iso2);
  return translated && translated !== country.iso2 ? translated : country.name;
}
export function formatNumber(value: number, locale: Locale, maximumFractionDigits = 1) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(value);
}
/** e.g. "OCTOBER 2026" / "OUTUBRO DE 2026": the month of the last data sync, for report labels. */
export function formatMonthYear(date: string, locale: Locale) {
  return new Date(date).toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).toUpperCase();
}
export function formatDate(date: string, locale: Locale) {
  return new Date(date).toLocaleDateString(locale, { timeZone: 'UTC' });
}
export function formatValue(value: number | null | undefined, indicator: Indicator, locale: Locale) {
  if (value == null) return copy[locale].noData;
  return formatNumber(value, locale, indicator === 'population' ? 0 : 1) + (indicator === 'internet' ? '%' : '');
}
export function indicatorName(indicator: Indicator, locale: Locale) { return copy[locale][indicator]; }
export function indicatorUnit(indicator: Indicator, locale: Locale) {
  if (indicator === 'internet') return copy[locale].internetUnit;
  if (indicator === 'population') return copy[locale].peopleUnit;
  return copy[locale].broadbandUnit;
}
