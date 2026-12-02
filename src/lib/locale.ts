import * as m from '@/locale/paraglide/messages';

export type AppLocale = 'en' | 'zh';

type StaticMessageKey = {
  [Key in keyof typeof m]: (typeof m)[Key] extends (
    ...args: infer Args
  ) => string
    ? Record<string, never> extends Args[0]
      ? Key
      : never
    : never;
}[keyof typeof m];

export function message(key: StaticMessageKey, locale: AppLocale): string {
  const value = m[key];
  if (typeof value !== 'function') {
    return key;
  }
  return value({}, { locale });
}

export function localizedPath(locale: AppLocale, hash = '') {
  return `${locale === 'en' ? '/en' : '/'}${hash}`;
}

export const localeMeta = {
  en: { hreflang: 'en', label: 'EN', messageKey: 'language_english' },
  zh: { hreflang: 'zh-CN', label: '中', messageKey: 'language_chinese' },
} as const;
