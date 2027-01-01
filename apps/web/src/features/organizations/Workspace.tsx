'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useAuth } from '../auth/AuthProvider';
import { useOrganization, useUpdateOrganization } from './hooks';
import { roleMessageKeys } from './types';
import type { Organization, Role } from './types';
import {
  PageHeader,
  QueryState,
  EmptyState,
  Field,
  ErrorMessage,
  SubmitButton,
  SuccessMessage,
} from '../../shared/ui';
type WorkspaceContext = { organization: Organization; role: Role; organizationId: string };
const WorkspaceContext = createContext<WorkspaceContext | null>(null);
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('Workspace is required');
  return context;
}
function WorkspaceTab({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  return (
    <Link className={pathname === href ? 'active' : ''} href={href}>
      {children}
    </Link>
  );
}
export function Workspace({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { organizationId } = useParams<{ organizationId: string }>();
  const { session } = useAuth();
  const membership = session?.memberships.find((m) => m.organizationId?._id === organizationId);
  const query = useOrganization(organizationId, !!membership);
  if (!membership)
    return (
      <EmptyState title={t('workspace.notMember')}>
        <Link href="/organizations">{t('workspace.backToFacilities')}</Link>
      </EmptyState>
    );
  const canSchedule = ['ADMIN', 'DOCTOR'].includes(membership.role);
  const canAppointments = ['ADMIN', 'DOCTOR', 'RECEPTIONIST'].includes(membership.role);
  return (
    <QueryState query={query}>
      {(organization) => (
        <>
          <PageHeader
            eyebrow={t('workspace.eyebrow', { role: t(roleMessageKeys[membership.role]) })}
            title={organization.name}
            description={t('workspace.description')}
          />
          <nav className="tabs" aria-label={t('departments.title')}>
            <WorkspaceTab href={`/workspace/${organizationId}`}>{t('nav.overview')}</WorkspaceTab>
            {[
              ['doctors', t('workspace.doctors')],
              ['departments', t('workspace.departments')],
              ['specialties', t('workspace.specialties')],
              ['services', t('workspace.services')],
              ...(canSchedule ? [['schedules', t('workspace.schedules')]] : []),
              ...(canAppointments ? [['appointments', t('workspace.bookings')]] : []),
              ...(membership.role === 'ADMIN' ? [['members', t('workspace.team')]] : []),
            ].map(([path, label]) => (
              <WorkspaceTab key={path} href={`/workspace/${organizationId}/${path}`}>
                {label}
              </WorkspaceTab>
            ))}
          </nav>
          <WorkspaceContext.Provider
            value={{ organization, organizationId, role: membership.role }}
          >
            {children}
          </WorkspaceContext.Provider>
        </>
      )}
    </QueryState>
  );
}
export function WorkspaceOverview() {
  const { t } = useI18n();
  const { organization, organizationId, role } = useWorkspace();
  const update = useUpdateOrganization(organizationId);
  return (
    <div className="split-layout">
      <section className="panel">
        <span className="eyebrow">{t('workspace.details')}</span>
        <h2>{organization.name}</h2>
        <p>
          {organization.type === 'CLINIC' ? t('organizations.clinic') : t('organizations.hospital')}
        </p>
        <dl className="details">
          <dt>{t('workspace.yourRole')}</dt>
          <dd>{t(roleMessageKeys[role])}</dd>
          <dt>{t('workspace.facilityId')}</dt>
          <dd className="mono">{organizationId}</dd>
        </dl>
        <div className="notice">{t('workspace.getStarted')}</div>
      </section>
      {role === 'ADMIN' && (
        <section className="panel">
          <h2>{t('workspace.editDetails')}</h2>
          <form
            key={organization._id}
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              update.mutate({
                name: String(data.get('name')).trim(),
                type: data.get('type') as Organization['type'],
              });
            }}
          >
            <Field label={t('organizations.name')}>
              <input name="name" defaultValue={organization.name} required />
            </Field>
            <Field label={t('common.type')}>
              <select name="type" defaultValue={organization.type}>
                <option value="CLINIC">{t('organizations.clinic')}</option>
                <option value="HOSPITAL">{t('organizations.hospital')}</option>
              </select>
            </Field>
            <ErrorMessage error={update.error} />
            {update.isSuccess && <SuccessMessage>{t('common.saved')}</SuccessMessage>}
            <SubmitButton pending={update.isPending}>{t('common.saveChanges')}</SubmitButton>
          </form>
        </section>
      )}
    </div>
  );
}
