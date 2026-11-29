export type Locale = 'en' | 'es';

export const LOCALE_STORAGE_KEY = 'portfolio-language';

export const resolveLocale = (
  savedLocale: string | null,
  preferredLanguages: readonly string[],
): Locale => {
  if (savedLocale === 'en' || savedLocale === 'es') return savedLocale;
  return preferredLanguages[0]?.toLowerCase().split('-')[0] === 'es'
    ? 'es'
    : 'en';
};
