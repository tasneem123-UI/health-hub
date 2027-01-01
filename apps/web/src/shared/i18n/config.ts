import { en } from './messages/en';
import { ar } from './messages/ar';

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'health-hub.locale';
export type MessageKey = keyof typeof en;
export const localeConfig = {
  en: { direction: 'ltr', intlLocale: 'en-GB', label: 'English' },
  ar: { direction: 'rtl', intlLocale: 'ar-EG', label: 'العربية' },
} as const;
export const messages = { en, ar };

export function resolveLocale(value?: string): Locale {
  return value === 'ar' || value === 'en' ? value : DEFAULT_LOCALE;
}

type ParametersIn<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | ParametersIn<Rest>
  : never;
type TranslationArguments<Key extends MessageKey> = [ParametersIn<(typeof en)[Key]>] extends [never]
  ? [values?: never]
  : [values: Record<ParametersIn<(typeof en)[Key]>, string | number>];
export type Translate = <Key extends MessageKey>(
  key: Key,
  ...args: TranslationArguments<Key>
) => string;

export function createTranslator(locale: Locale): Translate {
  return ((key: MessageKey, values?: Record<string, string | number>) => {
    const message: string = messages[locale][key];
    return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
      values?.[name] !== undefined ? String(values[name]) : placeholder,
    );
  }) as Translate;
}
