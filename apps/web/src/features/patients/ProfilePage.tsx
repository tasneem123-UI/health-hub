'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { UserRound } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { usePatientProfile, useUpdatePatientProfile } from './hooks';
import type { PatientInput } from './types';
import {
  PageHeader,
  QueryState,
  Field,
  ErrorMessage,
  SuccessMessage,
  SubmitButton,
} from '../../shared/ui';
export function ProfilePage() {
  const { t } = useI18n();
  const { session } = useAuth();
  const user = session!.user;
  const isPatient = user.accountType === 'PATIENT';
  const query = usePatientProfile(isPatient);
  const update = useUpdatePatientProfile();
  return (
    <>
      <PageHeader
        eyebrow={t('profile.eyebrow')}
        title={t('profile.title')}
        description={t('profile.description')}
      />
      <div className="split-layout">
        <section className="panel">
          <span className="profile-avatar">
            <UserRound size={38} />
          </span>
          <h2>{user.name}</h2>
          <p>{isPatient ? t('auth.patientAccount') : t('auth.providerAccount')}</p>
          <dl className="details">
            <dt>{t('auth.email')}</dt>
            <dd dir="ltr">{user.email}</dd>
            <dt>{t('profile.phone')}</dt>
            <dd dir="ltr">{user.phone || t('profile.notProvided')}</dd>
            <dt>{t('profile.accountId')}</dt>
            <dd className="mono">{user._id}</dd>
          </dl>
          <p className="muted">{t('profile.accountIdHint')}</p>
        </section>
        {isPatient && (
          <section className="panel">
            <h2>{t('profile.healthDetails')}</h2>
            <QueryState query={query}>
              {(patient) => (
                <form
                  className="form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = new FormData(e.currentTarget);
                    const body = Object.fromEntries(data.entries()) as PatientInput;
                    update.mutate(body);
                  }}
                >
                  <Field label={t('profile.dateOfBirth')}>
                    <input
                      name="dateOfBirth"
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      defaultValue={patient.dateOfBirth?.slice(0, 10)}
                    />
                  </Field>
                  <Field label={t('profile.gender')}>
                    <select name="gender" defaultValue={patient.gender || ''}>
                      <option value="">{t('profile.selectGender')}</option>
                      <option value="MALE">{t('profile.male')}</option>
                      <option value="FEMALE">{t('profile.female')}</option>
                    </select>
                  </Field>
                  <Field label={t('profile.address')}>
                    <input name="address" defaultValue={patient.address} />
                  </Field>
                  <Field label={t('profile.bloodType')}>
                    <select name="bloodType" defaultValue={patient.bloodType || ''}>
                      <option value="">{t('profile.unspecified')}</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Field>
                  <ErrorMessage error={update.error} />
                  {update.isSuccess && <SuccessMessage>{t('profile.saved')}</SuccessMessage>}
                  <SubmitButton pending={update.isPending}>{t('profile.save')}</SubmitButton>
                </form>
              )}
            </QueryState>
          </section>
        )}
      </div>
    </>
  );
}
