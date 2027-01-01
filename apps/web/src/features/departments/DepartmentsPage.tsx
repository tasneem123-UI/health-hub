'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useWorkspace } from '../organizations/Workspace';
import { useDepartments, useCreateDepartment } from './hooks';
import { NamedResource, QueryState } from '../../shared/ui';
export function DepartmentsPage() {
  const { t } = useI18n();
  const { organizationId, role } = useWorkspace();
  const query = useDepartments(organizationId);
  const create = useCreateDepartment(organizationId);
  return (
    <QueryState query={query} showEmpty={false}>
      {(items) => (
        <NamedResource
          title={t('departments.title')}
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
