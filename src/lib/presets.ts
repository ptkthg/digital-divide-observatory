import type { Locale } from './i18n';

/** Ready-made comparisons. The chart holds at most four series, so groups are curated, not exhaustive. */
export const COMPARE_PRESETS = [
  { id: 'neighbours', codes: ['BRA', 'ARG', 'URY', 'COL'], label: { 'pt-BR': 'Brasil e vizinhos', en: 'Brazil and neighbours' }, hint: { 'pt-BR': 'Brasil, Argentina, Uruguai e Colômbia', en: 'Brazil, Argentina, Uruguay and Colombia' } },
  { id: 'bric', codes: ['BRA', 'RUS', 'IND', 'CHN'], label: { 'pt-BR': 'BRIC originais', en: 'Original BRIC' }, hint: { 'pt-BR': 'Brasil, Rússia, Índia e China', en: 'Brazil, Russia, India and China' } },
  { id: 'portuguese', codes: ['BRA', 'PRT', 'AGO', 'MOZ'], label: { 'pt-BR': 'Língua portuguesa', en: 'Portuguese-speaking' }, hint: { 'pt-BR': 'Brasil, Portugal, Angola e Moçambique', en: 'Brazil, Portugal, Angola and Mozambique' } },
  { id: 'income', codes: ['NOR', 'BRA', 'IND', 'MOZ'], label: { 'pt-BR': 'Uma por faixa de renda', en: 'One per income group' }, hint: { 'pt-BR': 'Noruega (alta), Brasil (média-alta), Índia (média-baixa) e Moçambique (baixa)', en: 'Norway (high), Brazil (upper-middle), India (lower-middle) and Mozambique (low)' } },
] as const satisfies readonly { id: string; codes: readonly string[]; label: Record<Locale, string>; hint: Record<Locale, string> }[];
