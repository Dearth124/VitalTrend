import { isCountryCode, type CountryCode } from '../config/countries';
import { en, type Strings } from './en';
import { es } from './es';
import { hi } from './hi';
import { zh } from './zh';

// ---------------------------------------------------------------------------
// Translations. Call t() to get the words in the user's language:
//   t().home.trends   →  "Your trends" / "Sus tendencias" / "您的趋势" / "आपके रुझान"
// The preferences (PrefsContext) call setLanguage()/setCountry() whenever the
// user changes them. Screens use useT() so they redraw at the same moment.
// ---------------------------------------------------------------------------

export type Language = 'en' | 'es' | 'zh' | 'hi';

/** Shown in each language's own words, so people can find theirs. */
export const LANGUAGES: { code: Language; nativeName: string }[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'es', nativeName: 'Español' },
  { code: 'zh', nativeName: '中文（简体）' },
  { code: 'hi', nativeName: 'हिन्दी' },
];

const DICTIONARIES: Record<Language, Strings> = { en, es, zh, hi };

let language: Language = 'en';
let country: CountryCode | null = null;

export function setLanguage(l: Language): void {
  language = l;
}
export function getLanguage(): Language {
  return language;
}
export function setCountry(c: CountryCode | null): void {
  country = c;
}

export function isLanguage(x: unknown): x is Language {
  return LANGUAGES.some((l) => l.code === x);
}

/** The words for the current language. */
export function t(): Strings {
  return DICTIONARIES[language];
}

/** For date/time formatting, e.g. "es-MX" or "zh-Hans-CN". */
export function localeTag(): string {
  const base = language === 'zh' ? 'zh-Hans' : language;
  if (country && country !== 'OTHER') return `${base}-${country}`;
  return language === 'en' ? 'en-US' : base;
}

/** The phone's own language and country, used to pre-fill the first-launch choices. */
export function deviceLocale(): { language: Language; country: CountryCode | null } {
  let tag = 'en-US';
  try {
    tag = Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    // keep the default
  }
  const parts = tag.split('-');
  const lang = parts[0].toLowerCase();
  const region = parts.slice(1).find((p) => /^[A-Za-z]{2}$/.test(p))?.toUpperCase();
  return {
    language: isLanguage(lang) ? lang : 'en',
    country: isCountryCode(region) ? region : null,
  };
}
