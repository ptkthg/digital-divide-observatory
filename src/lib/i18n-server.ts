import { headers } from 'next/headers';
import type { Locale } from './i18n';

export async function getLocale(): Promise<Locale> {
  return (await headers()).get('x-observatory-locale') === 'en' ? 'en' : 'pt-BR';
}
export async function getOriginalPath() {
  return (await headers()).get('x-observatory-path') || '/';
}
