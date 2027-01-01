'use client';
import { useI18n } from '../shared/i18n/LocaleProvider';
import Link from 'next/link';
export default function NotFound() {
  const { t } = useI18n();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-8 text-center">
      <span className="eyebrow">{t('errors.notFoundCode')}</span>
      <h1>{t('errors.notFoundTitle')}</h1>
      <p>{t('errors.notFoundDescription')}</p>
      <Link href="/" className="button">
        {t('common.backHome')}
      </Link>
    </main>
  );
}
