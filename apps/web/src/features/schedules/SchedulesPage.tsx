'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import { useWorkspace } from '../organizations/Workspace';
import { useOrganizationDoctors } from '../doctors/hooks';
import { useDoctorSchedule, useCreateSlots } from './hooks';
import { buildSlotRange } from './slot-range';
import {
  QueryState,
  Field,
  ErrorMessage,
  SubmitButton,
  SuccessMessage,
  EmptyState,
} from '../../shared/ui';
export function SchedulesPage() {
  const { t, dateTime } = useI18n();
  const { organizationId, role } = useWorkspace();
  const canManage = ['ADMIN', 'DOCTOR'].includes(role);
  const doctors = useOrganizationDoctors(organizationId);
  const [selected, setSelected] = useState('');
  const doctorId = selected || doctors.data?.[0]?._id || '';
  const query = useDoctorSchedule(organizationId, doctorId, canManage);
  const create = useCreateSlots(organizationId);
  const [validation, setValidation] = useState<Error | null>(null);
  if (!canManage) return <EmptyState title={t('schedules.forbidden')} />;
  return (
    <>
      <section className="panel compact-panel">
        <QueryState query={doctors} empty={t('schedules.addDoctorFirst')}>
          {(list) => (
            <Field label={t('schedules.doctor')}>
              <select
                value={doctorId}
                onChange={(e) => {
                  setSelected(e.target.value);
                  create.reset();
                }}
              >
                <option value="" disabled>
                  {t('schedules.selectDoctor')}
                </option>
                {list.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
        </QueryState>
      </section>
      {doctorId && (
        <div className="split-layout">
          <section className="panel">
            <h2>{t('schedules.title')}</h2>
            <QueryState query={query} empty={t('schedules.empty')}>
              {(slots) => (
                <div className="simple-list">
                  {slots.map((s) => (
                    <div className="slot-row" key={s._id}>
                      <span>
                        {dateTime(s.startAt)}
                        <small>{t('common.untilTime', { time: dateTime(s.endAt) })}</small>
                      </span>
                      <span className={`badge ${s.isBooked ? 'neutral' : 'status-confirmed'}`}>
                        {s.isBooked
                          ? t('schedules.booked')
                          : new Date(s.startAt) < new Date()
                            ? t('schedules.ended')
                            : t('schedules.available')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </QueryState>
          </section>
          <section className="panel">
            <h2>{t('schedules.addTitle')}</h2>
            <p>{t('schedules.description')}</p>
            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const data = new FormData(form);
                setValidation(null);
                try {
                  const slots = buildSlotRange(
                    String(data.get('startAt')),
                    String(data.get('endAt')),
                    Number(data.get('duration')),
                  );
                  create.mutate({ doctorId, slots }, { onSuccess: () => form.reset() });
                } catch (error) {
                  setValidation(error instanceof Error ? error : new Error('Invalid time range'));
                }
              }}
            >
              <Field label={t('schedules.start')}>
                <input type="datetime-local" name="startAt" required />
              </Field>
              <Field label={t('schedules.end')}>
                <input type="datetime-local" name="endAt" required />
              </Field>
              <Field label={t('schedules.duration')}>
                <input name="duration" type="number" min="5" max="240" defaultValue="30" required />
              </Field>
              <ErrorMessage error={validation || create.error} />
              {create.isSuccess && <SuccessMessage>{t('schedules.added')}</SuccessMessage>}
              <SubmitButton pending={create.isPending}>{t('schedules.addSubmit')}</SubmitButton>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
