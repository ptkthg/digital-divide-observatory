import { copy, localePath, type Locale } from '@/lib/i18n';

/**
 * Plain anchor on purpose: `/en/x` is rewritten to `/x`, so the client router sees identical
 * segments and would keep the old locale's layout on a soft navigation. A full load avoids that.
 */
export default function LanguageLink({ locale, path }: { locale: Locale; path: string }) {
  const target: Locale = locale === 'en' ? 'pt-BR' : 'en';
  return <a className="language" href={localePath(path, target)} hrefLang={target}>{copy[locale].language}</a>;
}
