'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, Hospital, Plus, Search } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { useOrganizations, useCreateOrganization } from './hooks';
import type { Organization } from './types';
import { roleMessageKeys } from './types';
import { PageHeader, QueryState, Field, ErrorMessage, Modal, SubmitButton } from '../../shared/ui';
export function OrganizationsPage() {
  const { t } = useI18n();
  const { session } = useAuth();
  const router = useRouter();
  const [filters, setFilters] = useState({ name: '', type: '' });
  const [creating, setCreating] = useState(false);
  const query = useOrganizations(filters);
  const create = useCreateOrganization();
  return (
    <>
      <PageHeader
        eyebrow={t('organizations.eyebrow')}
        title={t('nav.organizations')}
        description={t('organizations.description')}
        action={
          session?.user.accountType === 'PROVIDER' && (
            <button
              className="button"
              onClick={() => {
                create.reset();
                setCreating(true);
              }}
            >
              <Plus size={18} />
              {t('organizations.add')}
            </button>
          )
        }
      />
      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setFilters({ name: String(data.get('name')), type: String(data.get('type')) });
        }}
      >
        <Field label={t('organizations.name')}>
          <input name="name" placeholder={t('organizations.searchPlaceholder')} />
        </Field>
        <Field label={t('organizations.type')}>
          <select name="type">
            <option value="">{t('organizations.all')}</option>
            <option value="CLINIC">{t('organizations.clinic')}</option>
            <option value="HOSPITAL">{t('organizations.hospital')}</option>
          </select>
        </Field>
        <button className="button">
          <Search size={18} />
          {t('common.search')}
        </button>
      </form>
      <QueryState query={query} empty={t('organizations.empty')}>
        {(organizations) => (
          <div className="card-grid">
            {organizations.map((org) => {
              const membership = session?.memberships.find(
                (m) => m.organizationId?._id === org._id,
              );
              return (
                <article className="panel organization-card" key={org._id}>
                  <span className="tile-icon">
                    {org.type === 'HOSPITAL' ? <Hospital size={26} /> : <Building2 size={26} />}
                  </span>
                  <span className="badge neutral">
                    {org.type === 'CLINIC'
                      ? t('organizations.clinic')
                      : t('organizations.hospital')}
                  </span>
                  <h2>{org.name}</h2>
                  <p>
                    {membership
                      ? t('organizations.membership', { role: t(roleMessageKeys[membership.role]) })
                      : t('organizations.exploreDescription')}
                  </p>
                  <Link
                    className="button secondary full"
                    href={membership ? `/workspace/${org._id}` : `/doctors?organization=${org._id}`}
                  >
                    {membership
                      ? t('organizations.openWorkspace')
                      : t('organizations.browseDoctors')}
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </QueryState>
      {creating && (
        <Modal title={t('organizations.addTitle')} onClose={() => setCreating(false)}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              create.mutate(
                {
                  name: String(data.get('name')).trim(),
                  type: data.get('type') as Organization['type'],
                },
                {
                  onSuccess: (org) => {
                    setCreating(false);
                    router.push(`/workspace/${org._id}`);
                  },
                },
              );
            }}
          >
            <Field label={t('organizations.name')}>
              <input name="name" required maxLength={120} />
            </Field>
            <Field label={t('common.type')}>
              <select name="type">
                <option value="CLINIC">{t('organizations.clinic')}</option>
                <option value="HOSPITAL">{t('organizations.hospital')}</option>
              </select>
            </Field>
            <ErrorMessage error={create.error} />
            <SubmitButton pending={create.isPending}>{t('organizations.create')}</SubmitButton>
          </form>
        </Modal>
      )}
    </>
  );
}
