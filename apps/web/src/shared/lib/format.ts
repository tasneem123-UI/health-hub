import { localeConfig } from '../i18n/config';
import type { Locale } from '../i18n/config';

export function formatDateTime(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(localeConfig[locale].intlLocale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function formatDay(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(localeConfig[locale].intlLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(localeConfig[locale].intlLocale).format(value);
}
