'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useWorkspace } from '../organizations/Workspace';
import { useOrganizationSpecialties, useCreateSpecialty } from './hooks';
import { NamedResource, QueryState } from '../../shared/ui';
export function SpecialtiesPage() {
  const { t } = useI18n();
  const { organizationId, role } = useWorkspace();
  const query = useOrganizationSpecialties(organizationId);
  const create = useCreateSpecialty(organizationId);
  return (
    <QueryState query={query} showEmpty={false}>
      {(items) => (
        <NamedResource
          title={t('specialties.title')}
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
