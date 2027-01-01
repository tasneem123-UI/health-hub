'use client';
import { useI18n } from '../shared/i18n/LocaleProvider';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useI18n();
  return (
    <main className="mx-auto max-w-xl space-y-5 p-8">
      <h1>{t('errors.pageTitle')}</h1>
      <p>{t('errors.pageDescription')}</p>
      <button className="button" onClick={reset}>
        {t('common.retry')}
      </button>
    </main>
  );
}
