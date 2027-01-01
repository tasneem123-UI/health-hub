'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  createTranslator,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  localeConfig,
  resolveLocale,
} from './config';
import type { Locale, Translate } from './config';
import { formatDateTime, formatDay, formatNumber } from '../lib/format';

interface LocaleContextValue {
  locale: Locale;
  direction: 'ltr' | 'rtl';
  setLocale: (locale: Locale) => void;
  t: Translate;
  dateTime: (value?: string) => string;
  dayLabel: () => string;
  formatNumber: (value: number) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, updateLocale] = useState<Locale>(initialLocale);
  const setLocale = useCallback((nextLocale: Locale) => {
    const resolved = resolveLocale(nextLocale);
    document.cookie = `${LOCALE_COOKIE}=${resolved}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === 'https:' ? '; Secure' : ''}`;
    updateLocale(resolved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeConfig[locale].direction;
    document.title = createTranslator(locale)('meta.title');
  }, [locale]);

  const value = useMemo<LocaleContextValue>(() => {
    const t = createTranslator(locale);
    return {
      locale,
      direction: localeConfig[locale].direction,
      setLocale,
      t,
      dateTime: (date) => (date ? formatDateTime(date, locale) : t('common.noTime')),
      dayLabel: () => formatDay(new Date(), locale),
      formatNumber: (number) => formatNumber(number, locale),
    };
  }, [locale, setLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const context = useContext(LocaleContext);
  if (!context) throw new Error('useI18n must be used within LocaleProvider');
  return context;
}
