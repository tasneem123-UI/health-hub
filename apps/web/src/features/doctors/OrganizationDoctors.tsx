'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useWorkspace } from '../organizations/Workspace';
import { useCreateDoctor, useOrganizationDoctors } from './hooks';
import { QueryState, Field, ErrorMessage, SubmitButton, SuccessMessage } from '../../shared/ui';
import { Stethoscope } from 'lucide-react';
export function OrganizationDoctors() {
  const { t } = useI18n();
  const { organizationId, role } = useWorkspace();
  const query = useOrganizationDoctors(organizationId);
  const create = useCreateDoctor(organizationId);
  return (
    <div className="split-layout">
      <section className="panel">
        <h2>{t('doctors.organizationTitle')}</h2>
        <QueryState query={query} empty={t('doctors.notAdded')}>
          {(doctors) => (
            <div className="simple-list">
              {doctors.map((d) => (
                <div key={d._id}>
                  <span className="tile-icon small">
                    <Stethoscope size={20} />
                  </span>
                  <span>
                    <strong>{t('common.doctorName', { name: d.name })}</strong>
                    <small>{d.specialty}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </QueryState>
      </section>
      {role === 'ADMIN' && (
        <section className="panel">
          <h2>{t('doctors.addTitle')}</h2>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              create.mutate(
                {
                  name: String(data.get('name')).trim(),
                  specialty: String(data.get('specialty')).trim(),
                },
                { onSuccess: () => form.reset() },
              );
            }}
          >
            <Field label={t('doctors.name')}>
              <input name="name" required />
            </Field>
            <Field label={t('doctors.specialty')}>
              <input name="specialty" required placeholder={t('doctors.specialtyPlaceholder')} />
            </Field>
            <ErrorMessage error={create.error} />
            {create.isSuccess && <SuccessMessage>{t('doctors.added')}</SuccessMessage>}
            <SubmitButton pending={create.isPending}>{t('doctors.addSubmit')}</SubmitButton>
          </form>
        </section>
      )}
    </div>
  );
}
