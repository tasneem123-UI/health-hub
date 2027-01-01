import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { Providers } from './providers';
import {
  createTranslator,
  LOCALE_COOKIE,
  localeConfig,
  resolveLocale,
} from '../shared/i18n/config';
import './globals.css';
async function getLocale() {
  return resolveLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}
export async function generateMetadata(): Promise<Metadata> {
  const t = createTranslator(await getLocale());
  return {
    title: { default: t('meta.title'), template: '%s | Health Hub' },
    description: t('meta.description'),
  };
}
export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} dir={localeConfig[locale].direction}>
      <body>
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
