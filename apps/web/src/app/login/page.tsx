import { AuthPage } from '../../features/auth/AuthPage';
import { Suspense } from 'react';
import { LoadingState } from '../../shared/ui';
export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <AuthPage />
    </Suspense>
  );
}
