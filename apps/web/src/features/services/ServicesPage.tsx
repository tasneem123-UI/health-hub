'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useWorkspace } from '../organizations/Workspace';
import { useMedicalServices, useCreateMedicalService } from './hooks';
import { NamedResource, QueryState } from '../../shared/ui';
export function ServicesPage() {
  const { t } = useI18n();
  const { organizationId, role } = useWorkspace();
  const query = useMedicalServices(organizationId);
  const create = useCreateMedicalService(organizationId);
  return (
    <QueryState query={query} showEmpty={false}>
      {(items) => (
        <NamedResource
          title={t('services.title')}
          items={items}
          canCreate={role === 'ADMIN'}
          pending={create.isPending}
          error={create.error}
          success={create.isSuccess}
          onCreate={(name) => create.mutate(name)}
        />
      )}
    </QueryState>
  );
}
