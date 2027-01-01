'use client';
import { useI18n } from '../../shared/i18n/LocaleProvider';
import { useState } from 'react';
import { CalendarDays, Building2, UserRound } from 'lucide-react';
import {
  useMyAppointments,
  useCancelAppointment,
  useOrganizationAppointments,
  useUpdateAppointmentStatus,
} from './hooks';
import { useAuth } from '../auth/AuthProvider';
import { useWorkspace } from '../organizations/Workspace';
import type { Appointment, AppointmentStatus } from './types';
import {
  PageHeader,
  QueryState,
  ErrorMessage,
  StatusBadge,
  Modal,
  EmptyState,
} from '../../shared/ui';
export function AppointmentSummary({ appointment }: { appointment: Appointment }) {
  const { t, dateTime } = useI18n();
  const patient =
    typeof appointment.patientId === 'object' ? appointment.patientId?.userId?.name : null;
  return (
    <>
      <div className="appointment-main">
        <span className="tile-icon">
          <CalendarDays size={24} />
        </span>
        <div>
          <h3>
            {appointment.doctorId
              ? t('common.doctorName', { name: appointment.doctorId.name })
              : t('appointments.doctorUnavailable')}
          </h3>
          <p>{dateTime(appointment.scheduleId?.startAt)}</p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>
      <div className="appointment-meta">
        <span>
          <Building2 size={16} />
          {appointment.organizationId?.name || t('appointments.facilityUnavailable')}
        </span>
        {patient && (
          <span>
            <UserRound size={16} />
            {patient}
          </span>
        )}
      </div>
    </>
  );
}
export function AppointmentsPage() {
  const { t } = useI18n();
  const { session } = useAuth();
  const isPatient = session?.user.accountType === 'PATIENT';
  const query = useMyAppointments(isPatient);
  const cancel = useCancelAppointment();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  if (!isPatient) return <EmptyState title={t('appointments.patientsOnly')} />;
  return (
    <>
      <PageHeader
        eyebrow={t('appointments.eyebrow')}
        title={t('nav.appointments')}
        description={t('appointments.description')}
      />
      <div className="tabs">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
          {t('appointments.all')}
        </button>
        <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>
          {t('appointments.active')}
        </button>
        <button className={filter === 'past' ? 'active' : ''} onClick={() => setFilter('past')}>
          {t('appointments.history')}
        </button>
      </div>
      <QueryState query={query} empty={t('appointments.empty')}>
        {(list) => {
          const filtered = list.filter(
            (a) =>
              filter === 'all' ||
              (filter === 'active') === ['REQUESTED', 'CONFIRMED'].includes(a.status),
          );
          return filtered.length ? (
            <div className="appointment-list">
              {filtered.map((appointment) => (
                <article className="panel" key={appointment._id}>
                  <AppointmentSummary appointment={appointment} />
                  {['REQUESTED', 'CONFIRMED'].includes(appointment.status) && (
                    <div className="card-actions">
                      <button
                        className="text-button danger"
                        onClick={() => {
                          cancel.reset();
                          setConfirm(appointment._id);
                        }}
                      >
                        {t('appointments.cancel')}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title={t('appointments.filteredEmpty')} />
          );
        }}
      </QueryState>
      {confirm && (
        <Modal title={t('appointments.cancelTitle')} onClose={() => setConfirm(null)}>
          <p>{t('appointments.cancelDescription')}</p>
          <ErrorMessage error={cancel.error} />
          <div className="button-row">
            <button
              className="button danger-button"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(confirm, { onSuccess: () => setConfirm(null) })}
            >
              {cancel.isPending ? t('appointments.cancelling') : t('appointments.confirmCancel')}
            </button>
            <button className="button secondary" onClick={() => setConfirm(null)}>
              {t('appointments.keep')}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function StaffAppointment({
  appointment,
  organizationId,
}: {
  appointment: Appointment;
  organizationId: string;
}) {
  const { t } = useI18n();
  const update = useUpdateAppointmentStatus(organizationId);
  const [status, setStatus] = useState<AppointmentStatus>('CONFIRMED');
  const options: { value: AppointmentStatus; label: string }[] =
    appointment.status === 'REQUESTED'
      ? [
          { value: 'CONFIRMED', label: t('appointments.confirm') },
          { value: 'CANCELLED', label: t('appointments.cancel') },
        ]
      : appointment.status === 'CONFIRMED'
        ? [
            { value: 'COMPLETED', label: t('appointments.complete') },
            { value: 'NO_SHOW', label: t('status.noShow') },
            { value: 'CANCELLED', label: t('appointments.cancel') },
          ]
        : [];
  const selected = options.some((o) => o.value === status) ? status : options[0]?.value;
  return (
    <article className="panel">
      <AppointmentSummary appointment={appointment} />
      <ErrorMessage error={update.error} />
      {options.length > 0 && (
        <form
          className="card-actions"
          onSubmit={(e) => {
            e.preventDefault();
            update.mutate({ id: appointment._id, status: selected });
          }}
        >
          <select
            aria-label={t('appointments.updateStatus')}
            value={selected}
            onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button className="button secondary" disabled={update.isPending}>
            {update.isPending ? t('common.updating') : t('appointments.applyStatus')}
          </button>
        </form>
      )}
    </article>
  );
}
export function OrganizationAppointments() {
  const { t } = useI18n();
  const { organizationId, role } = useWorkspace();
  const allowed = ['ADMIN', 'DOCTOR', 'RECEPTIONIST'].includes(role);
  const query = useOrganizationAppointments(organizationId, allowed);
  if (!allowed) return <EmptyState title={t('appointments.forbidden')} />;
  return (
    <QueryState query={query} empty={t('appointments.organizationEmpty')}>
      {(list) => (
        <div className="appointment-list">
          {list.map((a) => (
            <StaffAppointment key={a._id} appointment={a} organizationId={organizationId} />
          ))}
        </div>
      )}
    </QueryState>
  );
}
