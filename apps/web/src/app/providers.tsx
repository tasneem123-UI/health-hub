'use client';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApiError } from '../shared/lib/api';
import { AuthProvider } from '../features/auth/AuthProvider';
import { LocaleProvider } from '../shared/i18n/LocaleProvider';
import type { Locale } from '../shared/i18n/config';
export function Providers({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) =>
              !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
              count < 1,
          },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <QueryClientProvider client={client}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    </LocaleProvider>
  );
}
