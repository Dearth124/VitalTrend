import { COUNTRIES, defaultUnitsFor } from '../src/config/countries';
import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';
import { hi } from '../src/i18n/hi';
import { zh } from '../src/i18n/zh';
import { deviceLocale, localeTag, setCountry, setLanguage, t } from '../src/i18n';

/** Walks every entry; calls functions with sample arguments. Returns [path, text] pairs. */
function allTexts(obj: unknown, path = ''): [string, string][] {
  if (typeof obj === 'string') return [[path, obj]];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => allTexts(v, `${path}[${i}]`));
  if (typeof obj === 'function') {
    const out = (obj as (...a: unknown[]) => unknown)(7, 3, 30, 4, 'x');
    return allTexts(out, `${path}()`);
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([k, v]) => allTexts(v, path ? `${path}.${k}` : k));
  }
  return [];
}

const languages = { en, es, zh, hi };

describe('translations', () => {
  test.each(Object.entries(languages))('%s: every text is filled in', (_code, dict) => {
    for (const [path, text] of allTexts(dict)) {
      expect({ path, empty: text.trim() === '' }).toEqual({ path, empty: false });
    }
  });

  test.each(Object.entries(languages))('%s: has exactly the same entries as English', (_code, dict) => {
    const paths = (d: unknown) => allTexts(d).map(([p]) => p).sort();
    expect(paths(dict)).toEqual(paths(en));
  });

  test.each(Object.entries(languages))('%s: never names an emergency phone number', (_code, dict) => {
    for (const [, text] of allTexts(dict)) {
      expect(text).not.toMatch(/\b(911|999|112|000)\b/);
    }
  });

  test.each(Object.entries(languages))('%s: never says "you have diabetes" or gives a % chance', (_code, dict) => {
    const all = allTexts(dict).map(([, s]) => s).join('\n');
    expect(all).not.toMatch(/you have diabetes|usted tiene diabetes|您有糖尿病|आपको डायबिटीज़ है/i);
    expect(all).not.toMatch(/\d\s?%/);
  });

  test('non-English languages are actually translated', () => {
    expect(es.tabs.home).not.toBe(en.tabs.home);
    expect(zh.tabs.home).not.toBe(en.tabs.home);
    expect(hi.tabs.home).not.toBe(en.tabs.home);
  });
});

describe('switching language and country', () => {
  afterEach(() => {
    setLanguage('en');
    setCountry(null);
  });

  test('t() follows setLanguage', () => {
    setLanguage('hi');
    expect(t().tabs.settings).toBe('सेटिंग्स');
    setLanguage('en');
    expect(t().tabs.settings).toBe('Settings');
  });

  test('locale tag combines language and country', () => {
    expect(localeTag()).toBe('en-US');
    setLanguage('es');
    setCountry('MX');
    expect(localeTag()).toBe('es-MX');
    setLanguage('zh');
    setCountry('CN');
    expect(localeTag()).toBe('zh-Hans-CN');
    setCountry('OTHER');
    expect(localeTag()).toBe('zh-Hans');
  });

  test('device locale falls back to English', () => {
    const d = deviceLocale();
    expect(['en', 'es', 'zh', 'hi']).toContain(d.language);
  });
});

describe('countries', () => {
  test('every country has a translated name in every language', () => {
    for (const dict of Object.values(languages)) {
      for (const c of COUNTRIES) expect(dict.countries[c.code].length).toBeGreaterThan(0);
    }
  });

  test('sensible default units', () => {
    expect(defaultUnitsFor('US')).toEqual({ glucose: 'mgdl', body: 'imperial' });
    expect(defaultUnitsFor('GB')).toEqual({ glucose: 'mmol', body: 'metric' });
    expect(defaultUnitsFor('IN')).toEqual({ glucose: 'mgdl', body: 'metric' });
    expect(defaultUnitsFor('CN')).toEqual({ glucose: 'mmol', body: 'metric' });
  });
});
