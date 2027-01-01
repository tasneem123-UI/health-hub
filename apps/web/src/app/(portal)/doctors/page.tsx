import { DoctorsPage } from '../../../features/doctors/DoctorsPage';
import { Suspense } from 'react';
import { LoadingState } from '../../../shared/ui';
export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DoctorsPage />
    </Suspense>
  );
}
